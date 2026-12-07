"""A commercial build (HEYMYNAH_COMMERCIAL=1) hides engines whose model licenses
forbid commercial use: OmniVoice (CC-BY-NC) and HumeAI TADA (Llama 3.2
Community License). They must disappear from the model lists and the backend
factory must refuse to build them, so a paid product never offers or loads them.
"""

import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).parent.parent.parent))

from backend import config
from backend.backends import (
    NON_COMMERCIAL_ENGINES,
    get_all_model_configs,
    get_tts_backend_for_engine,
    get_tts_model_configs,
)

NON_COMMERCIAL = sorted(NON_COMMERCIAL_ENGINES)


def _engines(configs):
    return {c.engine for c in configs}


def test_non_commercial_engines_are_listed_by_default(monkeypatch):
    monkeypatch.delenv("HEYMYNAH_COMMERCIAL", raising=False)
    assert config.is_commercial_build() is False
    tts = _engines(get_tts_model_configs())
    for engine in NON_COMMERCIAL:
        assert engine in tts, engine


@pytest.mark.parametrize("value", ["1", "true", "yes", "on", "ON", "True"])
def test_commercial_build_hides_them_from_every_model_list(monkeypatch, value):
    monkeypatch.setenv("HEYMYNAH_COMMERCIAL", value)
    assert config.is_commercial_build() is True
    for configs in (get_tts_model_configs(), get_all_model_configs()):
        engines = _engines(configs)
        for engine in NON_COMMERCIAL:
            assert engine not in engines, engine
    # The commercial build still ships the rest.
    assert "kokoro" in _engines(get_tts_model_configs())


@pytest.mark.parametrize("engine", NON_COMMERCIAL)
def test_commercial_build_refuses_to_build_them(monkeypatch, engine):
    monkeypatch.setenv("HEYMYNAH_COMMERCIAL", "1")
    with pytest.raises(ValueError, match="commercial build"):
        get_tts_backend_for_engine(engine)


@pytest.mark.parametrize("falsy", ["", "0", "false", "no", "off"])
def test_falsy_values_keep_the_engines(monkeypatch, falsy):
    monkeypatch.setenv("HEYMYNAH_COMMERCIAL", falsy)
    assert config.is_commercial_build() is False
    assert _engines(get_tts_model_configs()) >= set(NON_COMMERCIAL)
