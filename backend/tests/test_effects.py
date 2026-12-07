"""Effects chain: registry, validation, DSP and the preset service.

The chain arrives as JSON from the app, the API and MCP, is stored on
profiles and presets, and is applied to every take that uses it, so a value
that slips through validation ends up baked into saved audio.
"""

import json
import math
import sys
from pathlib import Path

import numpy as np
import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

sys.path.insert(0, str(Path(__file__).parent.parent.parent))

from backend.database import Base, EffectPreset as DBEffectPreset
from backend.models import EffectConfig, EffectPresetCreate, EffectPresetUpdate
from backend.services import effects as presets
from backend.utils.effects import (
    BUILTIN_PRESETS,
    EFFECT_REGISTRY,
    apply_effects,
    build_pedalboard,
    get_available_effects,
    validate_effects_chain,
)

SR = 24000


def _sine(freq_hz: float, seconds: float = 0.5, amplitude: float = 0.25) -> np.ndarray:
    t = np.arange(int(SR * seconds)) / SR
    return (amplitude * np.sin(2 * np.pi * freq_hz * t)).astype(np.float32)


def _rms(x: np.ndarray) -> float:
    return float(np.sqrt(np.mean(np.square(x, dtype=np.float64))))


# --- registry ---------------------------------------------------------------


@pytest.mark.parametrize("effect_type", sorted(EFFECT_REGISTRY))
def test_registry_defaults_are_in_range_and_constructible(effect_type):
    info = EFFECT_REGISTRY[effect_type]
    for name, pdef in info["params"].items():
        assert pdef["min"] <= pdef["default"] <= pdef["max"], name
        assert pdef["step"] > 0, name
    # Every effect builds with defaults only.
    assert len(build_pedalboard([{"type": effect_type}])) == 1


def test_available_effects_mirror_the_registry():
    listed = {e["type"]: e for e in get_available_effects()}
    assert set(listed) == set(EFFECT_REGISTRY)
    for effect_type, entry in listed.items():
        assert set(entry["params"]) == set(EFFECT_REGISTRY[effect_type]["params"])
        assert "cls" not in entry  # the pedalboard class never leaks into the API


@pytest.mark.parametrize("preset_id", sorted(BUILTIN_PRESETS))
def test_builtin_presets_are_valid_and_process_audio(preset_id):
    chain = BUILTIN_PRESETS[preset_id]["effects_chain"]
    assert validate_effects_chain(chain) is None
    out = apply_effects(_sine(220), SR, chain)
    assert out.shape == (int(SR * 0.5),)
    assert np.all(np.isfinite(out))


# --- validation -------------------------------------------------------------


@pytest.mark.parametrize(
    ("chain", "message"),
    [
        ({"type": "gain"}, "must be a list"),
        (["gain"], "index 0 must be a dict"),
        ([{"type": "flanger"}], "Unknown effect type 'flanger' at index 0"),
        ([{"type": "gain", "params": [1]}], "params must be a dict"),
        ([{"type": "gain", "params": {"volume": 1}}], "unknown param 'volume'"),
        ([{"type": "gain", "params": {"gain_db": "6"}}], "must be a number"),
        ([{"type": "gain", "params": {"gain_db": 41}}], "between -40.0 and 40.0"),
        ([{"type": "gain", "params": {"gain_db": -41}}], "between -40.0 and 40.0"),
        ([{"type": "gain"}, {"type": "lowpass", "params": {"cutoff_frequency_hz": 10}}], "at index 1"),
    ],
)
def test_validation_rejects_bad_chains(chain, message):
    error = validate_effects_chain(chain)
    assert error is not None
    assert message in error


@pytest.mark.parametrize("value", [True, False])
def test_validation_rejects_booleans(value):
    # bool is an int subclass in Python; true must not mean "1 dB".
    assert "must be a number" in validate_effects_chain([{"type": "gain", "params": {"gain_db": value}}])


@pytest.mark.parametrize("value", [math.nan, math.inf, -math.inf])
def test_validation_rejects_non_finite_numbers(value):
    # NaN passes every < and > comparison, and Python's JSON parser accepts it.
    assert "finite" in validate_effects_chain([{"type": "gain", "params": {"gain_db": value}}])


def test_validation_accepts_bounds_and_missing_params():
    assert validate_effects_chain([]) is None
    assert validate_effects_chain([{"type": "gain", "params": {"gain_db": -40}}]) is None
    assert validate_effects_chain([{"type": "gain", "params": {"gain_db": 40.0}}]) is None
    assert validate_effects_chain([{"type": "reverb"}]) is None


# --- DSP --------------------------------------------------------------------


def test_empty_chain_returns_the_input_untouched():
    audio = _sine(440)
    assert apply_effects(audio, SR, []) is audio


def test_disabled_effects_are_skipped():
    board = build_pedalboard(
        [{"type": "gain", "enabled": False, "params": {"gain_db": 20}}, {"type": "reverb"}],
    )
    assert len(board) == 1


def test_gain_scales_amplitude():
    audio = _sine(440)
    louder = apply_effects(audio, SR, [{"type": "gain", "params": {"gain_db": 6.0}}])
    assert _rms(louder) / _rms(audio) == pytest.approx(10 ** (6 / 20), rel=0.01)


def test_highpass_removes_low_frequencies_and_keeps_high_ones():
    chain = [{"type": "highpass", "params": {"cutoff_frequency_hz": 2000.0}}]
    low = apply_effects(_sine(100), SR, chain)
    high = apply_effects(_sine(6000), SR, chain)
    assert _rms(low) < 0.05 * _rms(_sine(100))
    assert _rms(high) > 0.8 * _rms(_sine(6000))


def test_shape_and_dtype_are_preserved():
    mono = _sine(440)
    stereo = np.stack([mono, mono])
    chain = [{"type": "gain", "params": {"gain_db": -3.0}}]
    assert apply_effects(mono, SR, chain).shape == mono.shape
    out = apply_effects(stereo, SR, chain)
    assert out.shape == stereo.shape
    assert out.dtype == np.float32


# --- preset service -----------------------------------------------------------


@pytest.fixture
def db(tmp_path):
    engine = create_engine(f"sqlite:///{tmp_path / 'test.db'}")
    Base.metadata.create_all(bind=engine)
    session = sessionmaker(autocommit=False, autoflush=False, bind=engine)()
    yield session
    session.close()


def _chain(**gain):
    return [EffectConfig(type="gain", params={"gain_db": gain.get("gain_db", 3.0)})]


def test_preset_crud_round_trip(db):
    created = presets.create_preset(EffectPresetCreate(name="Warm", effects_chain=_chain()), db)
    assert created.is_builtin is False
    assert presets.get_preset(created.id, db).name == "Warm"
    assert presets.get_preset_by_name("Warm", db).id == created.id

    updated = presets.update_preset(
        created.id,
        EffectPresetUpdate(name="Warmer", effects_chain=_chain(gain_db=4.0)),
        db,
    )
    assert updated.name == "Warmer"
    assert updated.effects_chain[0].params == {"gain_db": 4.0}
    assert [p.name for p in presets.list_presets(db)] == ["Warmer"]

    assert presets.delete_preset(created.id, db) is True
    assert presets.get_preset(created.id, db) is None
    assert presets.delete_preset(created.id, db) is False
    assert presets.update_preset(created.id, EffectPresetUpdate(name="x"), db) is None


def test_preset_names_are_unique(db):
    presets.create_preset(EffectPresetCreate(name="Warm", effects_chain=_chain()), db)
    with pytest.raises(ValueError, match="already exists"):
        presets.create_preset(EffectPresetCreate(name="Warm", effects_chain=_chain()), db)


def test_invalid_chains_are_never_stored(db):
    bad = [EffectConfig(type="gain", params={"gain_db": 99})]
    with pytest.raises(ValueError, match="between"):
        presets.create_preset(EffectPresetCreate(name="Loud", effects_chain=bad), db)
    assert presets.list_presets(db) == []

    ok = presets.create_preset(EffectPresetCreate(name="Ok", effects_chain=_chain()), db)
    with pytest.raises(ValueError, match="between"):
        presets.update_preset(ok.id, EffectPresetUpdate(effects_chain=bad), db)
    assert presets.get_preset(ok.id, db).effects_chain[0].params == {"gain_db": 3.0}


def test_builtin_presets_are_read_only(db):
    db.add(
        DBEffectPreset(
            id="robotic",
            name="Robotic",
            effects_chain=json.dumps(BUILTIN_PRESETS["robotic"]["effects_chain"]),
            is_builtin=True,
        ),
    )
    db.commit()
    with pytest.raises(ValueError, match="built-in"):
        presets.update_preset("robotic", EffectPresetUpdate(name="Mine"), db)
    with pytest.raises(ValueError, match="built-in"):
        presets.delete_preset("robotic", db)
    assert presets.get_preset("robotic", db).is_builtin is True
