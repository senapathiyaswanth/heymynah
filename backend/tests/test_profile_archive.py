"""Voice profile export and import (Voices -> Export / Import).

Every voice card offers Export, so every kind of voice must survive the round
trip: preset and designed voices used to fail ("has no samples"), and every
export silently dropped the engine, preset voice, design prompt, effects and
personality. An import that failed half way left a broken voice behind.
"""

import asyncio
import io
import json
import sys
import zipfile
from pathlib import Path

import numpy as np
import pytest
import soundfile as sf
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

sys.path.insert(0, str(Path(__file__).parent.parent.parent))

from backend import config
from backend.database import Base, ProfileSample, VoiceProfile
from backend.models import VoiceProfileCreate
from backend.services import export_import, profiles

ROBOTIC = [{"type": "chorus", "enabled": True, "params": {"rate_hz": 0.2, "depth": 1.0}}]


@pytest.fixture
def db(tmp_path, monkeypatch):
    monkeypatch.setattr(config, "_data_dir", tmp_path)
    engine = create_engine(f"sqlite:///{tmp_path / 'test.db'}")
    Base.metadata.create_all(bind=engine)
    session = sessionmaker(autocommit=False, autoflush=False, bind=engine)()
    yield session
    session.close()


def _run(coro):
    return asyncio.run(coro)


def _wav(path: Path, seconds: float = 3.0) -> Path:
    sr = 24000
    t = np.arange(int(sr * seconds)) / sr
    sf.write(path, (0.2 * np.sin(2 * np.pi * 220 * t)).astype(np.float32), sr)
    return path


def _set_effects(db, profile_id: str, chain) -> None:
    row = db.query(VoiceProfile).filter_by(id=profile_id).one()
    row.effects_chain = json.dumps(chain)
    db.commit()


def _round_trip(db, profile_id: str):
    archive = export_import.export_profile_to_zip(profile_id, db)
    return archive, _run(export_import.import_profile_from_zip(archive, db, clone_consent=True))


def test_preset_voice_round_trips_with_all_settings(db):
    ava = _run(
        profiles.create_profile(
            VoiceProfileCreate(
                name="Ava",
                language="en",
                voice_type="preset",
                preset_engine="kokoro",
                preset_voice_id="af_heart",
                personality="Warm, clear narrator",
            ),
            db,
        ),
    )
    _set_effects(db, ava.id, ROBOTIC)

    archive, copy = _round_trip(db, ava.id)

    manifest = json.loads(zipfile.ZipFile(io.BytesIO(archive)).read("manifest.json"))
    assert manifest["version"] == "1.1"
    assert copy.name == "Ava (1)"
    assert copy.voice_type == "preset"
    assert (copy.preset_engine, copy.preset_voice_id, copy.default_engine) == ("kokoro", "af_heart", "kokoro")
    assert copy.personality == "Warm, clear narrator"
    assert [e.model_dump() for e in copy.effects_chain] == ROBOTIC


def test_designed_voice_round_trips(db):
    narrator = _run(
        profiles.create_profile(
            VoiceProfileCreate(
                name="Narrator",
                voice_type="designed",
                design_prompt="A calm older man with a low, warm voice",
            ),
            db,
        ),
    )
    _, copy = _round_trip(db, narrator.id)
    assert copy.voice_type == "designed"
    assert copy.design_prompt == "A calm older man with a low, warm voice"
    assert copy.default_engine == narrator.default_engine


def test_cloned_voice_round_trips_with_samples(db, tmp_path):
    me = _run(profiles.create_profile(VoiceProfileCreate(name="Me", language="en", clone_consent=True), db))
    _run(profiles.add_profile_sample(me.id, str(_wav(tmp_path / "a.wav")), "Hello there.", db))
    _run(profiles.add_profile_sample(me.id, str(_wav(tmp_path / "b.wav")), "Second take.", db))

    _, copy = _round_trip(db, me.id)

    assert copy.voice_type == "cloned"
    texts = sorted(s.reference_text for s in db.query(ProfileSample).filter_by(profile_id=copy.id))
    assert texts == ["Hello there.", "Second take."]


def test_cloned_voice_without_samples_cannot_be_exported(db):
    empty = _run(profiles.create_profile(VoiceProfileCreate(name="Empty", clone_consent=True), db))
    with pytest.raises(ValueError, match="no samples"):
        export_import.export_profile_to_zip(empty.id, db)


def _archive(manifest: dict, samples: dict, files: dict[str, bytes] | None = None) -> bytes:
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w") as z:
        z.writestr("manifest.json", json.dumps(manifest))
        z.writestr("samples.json", json.dumps(samples))
        for name, data in (files or {}).items():
            z.writestr(name, data)
    return buf.getvalue()


def test_imports_archives_made_by_1_0(db, tmp_path):
    wav = _wav(tmp_path / "s.wav").read_bytes()
    archive = _archive(
        {"version": "1.0", "profile": {"name": "Old", "description": None, "language": "en"}},
        {"s.wav": "An older export."},
        {"samples/s.wav": wav},
    )
    imported = _run(export_import.import_profile_from_zip(archive, db, clone_consent=True))
    assert imported.voice_type == "cloned"
    assert db.query(ProfileSample).filter_by(profile_id=imported.id).count() == 1


def test_an_effects_chain_this_release_cannot_use_is_dropped_not_fatal(db):
    archive = _archive(
        {
            "version": "1.1",
            "profile": {
                "name": "Future",
                "language": "en",
                "voice_type": "preset",
                "preset_engine": "kokoro",
                "preset_voice_id": "af_heart",
                "effects_chain": [{"type": "vocoder", "params": {}}],
            },
        },
        {},
    )
    imported = _run(export_import.import_profile_from_zip(archive, db, clone_consent=True))
    assert imported.name == "Future"
    assert imported.effects_chain is None


def test_failed_import_leaves_nothing_behind(db, tmp_path):
    archive = _archive(
        {"version": "1.0", "profile": {"name": "Broken", "language": "en"}},
        {"missing.wav": "This file is not in the archive."},
    )
    with pytest.raises(ValueError, match="not found in ZIP"):
        _run(export_import.import_profile_from_zip(archive, db, clone_consent=True))
    assert db.query(VoiceProfile).filter_by(name="Broken").count() == 0
    assert list(config.get_profiles_dir().iterdir()) == []


@pytest.mark.parametrize(
    ("manifest", "samples", "message"),
    [
        ({"profile": {"name": "x"}}, {}, "missing version"),
        ({"version": "1.1"}, {}, "missing profile"),
        ({"version": "1.1", "profile": {"name": "x"}}, [], "must be a dictionary"),
        ({"version": "1.1", "profile": {"name": "x"}}, {}, "cloned voice but no samples"),
        ({"version": "1.1", "profile": {"name": "x"}}, {"a.mp3": "t"}, "must be .wav"),
    ],
)
def test_rejects_malformed_archives(db, manifest, samples, message):
    with pytest.raises(ValueError, match=message):
        _run(export_import.import_profile_from_zip(_archive(manifest, samples), db, clone_consent=True))
    assert db.query(VoiceProfile).count() == 0


def test_rejects_non_zip_and_oversized_archives(db, monkeypatch):
    with pytest.raises(ValueError, match="Invalid ZIP"):
        _run(export_import.import_profile_from_zip(b"not a zip", db, clone_consent=True))

    monkeypatch.setattr(export_import, "MAX_ARCHIVE_UNCOMPRESSED_BYTES", 1024)
    big = _archive({"version": "1.1", "profile": {"name": "x"}}, {}, {"padding.bin": b"\0" * 4096})
    with pytest.raises(ValueError, match="expands to"):
        _run(export_import.import_profile_from_zip(big, db, clone_consent=True))
