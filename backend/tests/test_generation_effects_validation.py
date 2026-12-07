"""A bad effects chain on a generate request is a 400 before any work starts.

``/generate`` used to accept it and let the background job skip the effects
with a log line, so the take came back without what the caller asked for.
``/generate/stream`` loaded the model and synthesised the whole text before
applying an unvalidated chain, which then failed with a 500.
"""

import sys
from pathlib import Path

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

sys.path.insert(0, str(Path(__file__).parent.parent.parent))

import backend.backends as backends
from backend.database import Base, Generation, VoiceProfile, get_db
from backend.routes import generations

BAD_CHAINS = [
    [{"type": "flanger"}],
    [{"type": "gain", "params": {"gain_db": 99}}],
    [{"type": "gain", "params": {"gain_db": True}}],
]


@pytest.fixture
def client(monkeypatch):
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(bind=engine)
    session_factory = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    with session_factory() as db:
        db.add(
            VoiceProfile(
                id="ava",
                name="Ava",
                language="en",
                voice_type="preset",
                preset_engine="kokoro",
                preset_voice_id="af_heart",
                default_engine="kokoro",
            ),
        )
        db.commit()

    def _db():
        with session_factory() as db:
            yield db

    # Reaching any of these means the request got past validation.
    def _forbidden(*_args, **_kwargs):
        raise AssertionError("generation work started for an invalid request")

    monkeypatch.setattr(backends, "ensure_model_cached_or_raise", _forbidden)
    monkeypatch.setattr(backends, "get_tts_backend_for_engine", _forbidden)
    monkeypatch.setattr(generations, "enqueue_generation", _forbidden)

    app = FastAPI()
    app.include_router(generations.router)
    app.dependency_overrides[get_db] = _db
    with TestClient(app) as test_client:
        test_client.session_factory = session_factory
        yield test_client


@pytest.mark.parametrize("chain", BAD_CHAINS)
def test_generate_rejects_a_bad_chain_before_creating_the_take(client, chain):
    response = client.post(
        "/generate",
        json={"profile_id": "ava", "text": "Hello", "engine": "kokoro", "effects_chain": chain},
    )
    assert response.status_code == 400
    assert "index 0" in response.json()["detail"]
    with client.session_factory() as db:
        assert db.query(Generation).count() == 0


@pytest.mark.parametrize("chain", BAD_CHAINS)
def test_stream_rejects_a_bad_chain_before_loading_a_model(client, chain):
    response = client.post(
        "/generate/stream",
        json={"profile_id": "ava", "text": "Hello", "engine": "kokoro", "effects_chain": chain},
    )
    assert response.status_code == 400
    assert "index 0" in response.json()["detail"]
