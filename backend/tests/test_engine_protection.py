"""Protections added after the security review.

Covers the Host check (DNS rebinding), the Origin check (cross-site requests), the
narrowed ``?token=``, token redaction in logs, the CORS wildcard guard, the model-cache
migration guard, the MCP ``audio_path`` rule, history-import zip bombs, deleting voice
fingerprints with their voice, and server-side clone consent.
"""

import asyncio
import io
import logging
import sys
import zipfile
from pathlib import Path

import numpy as np
import pytest
import soundfile as sf
from fastapi import FastAPI, HTTPException
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from starlette.requests import Request
from starlette.testclient import TestClient

sys.path.insert(0, str(Path(__file__).parent.parent.parent))

from backend import config
from backend.database import Base, ProfileSample
from backend.models import VoiceProfileCreate
from backend.utils import access
from backend.utils.access import AccessTokenMiddleware, HostGuardMiddleware

# --- helpers -----------------------------------------------------------------


def _client(host: str = "127.0.0.1:17493", peer: str = "127.0.0.1") -> TestClient:
    app = FastAPI()
    app.add_middleware(AccessTokenMiddleware)
    app.add_middleware(HostGuardMiddleware)

    @app.get("/ping")
    def ping():
        return {"ok": True}

    @app.post("/act")
    def act():
        return {"ok": True}

    return TestClient(app, base_url=f"http://{host}", client=(peer, 50000))


@pytest.fixture(autouse=True)
def _clean_env(monkeypatch):
    for name in ("HEYMYNAH_ACCESS_TOKEN", "HEYMYNAH_ALLOWED_HOSTS", "HEYMYNAH_CORS_ORIGINS", "HEYMYNAH_ALLOW_NO_TOKEN"):
        monkeypatch.delenv(name, raising=False)


# --- Host check ----------------------------------------------------------------


@pytest.mark.parametrize("host", ["127.0.0.1:17493", "localhost:17493", "[::1]:17493", "tauri.localhost"])
def test_loopback_hosts_are_allowed_without_a_token(host):
    assert _client(host).get("/ping").status_code == 200


def test_other_hosts_are_refused_without_a_token():
    # A page that rebinds evil.example to 127.0.0.1 still sends Host: evil.example.
    response = _client("evil.example").get("/ping")
    assert response.status_code == 403
    assert "access token" in response.json()["detail"]


def test_other_devices_are_refused_without_a_token_even_with_a_faked_host():
    # A program on another device can send "Host: 127.0.0.1"; the connection itself still isn't local.
    response = _client("127.0.0.1:17493", peer="192.168.1.50").get("/ping")
    assert response.status_code == 403
    assert "only accepts connections from this computer" in response.json()["detail"]


def test_ipv6_loopback_and_mapped_peers_count_as_this_computer():
    assert _client(peer="::1").get("/ping").status_code == 200
    assert _client(peer="::ffff:127.0.0.1").get("/ping").status_code == 200


def test_allow_no_token_skips_the_peer_check_but_keeps_the_host_check(monkeypatch):
    # Docker Compose: the browser reaches the container through the bridge network.
    monkeypatch.setenv("HEYMYNAH_ALLOW_NO_TOKEN", "1")
    assert _client("127.0.0.1:17600", peer="172.17.0.1").get("/ping").status_code == 200
    assert _client("evil.example", peer="172.17.0.1").get("/ping").status_code == 403


def test_other_hosts_work_with_a_token(monkeypatch):
    monkeypatch.setenv("HEYMYNAH_ACCESS_TOKEN", "s3cret")
    client = _client("192.168.1.20:17493", peer="192.168.1.50")
    assert client.get("/ping").status_code == 401
    assert client.get("/ping", headers={"Authorization": "Bearer s3cret"}).status_code == 200


def test_allowed_hosts_can_be_extended(monkeypatch):
    monkeypatch.setenv("HEYMYNAH_ALLOWED_HOSTS", "studio.lan")
    assert _client("studio.lan:17493").get("/ping").status_code == 200


# --- Origin check ----------------------------------------------------------------


def test_cross_site_post_is_refused():
    response = _client().post("/act", headers={"Origin": "https://evil.example"})
    assert response.status_code == 403


def test_null_origin_post_is_refused():
    assert _client().post("/act", headers={"Origin": "null"}).status_code == 403


def test_post_without_origin_is_allowed():
    # curl, scripts and MCP clients send no Origin header.
    assert _client().post("/act").status_code == 200


def test_post_from_the_studio_origin_is_allowed():
    assert _client().post("/act", headers={"Origin": "http://localhost:5173"}).status_code == 200


def test_same_origin_post_is_allowed():
    # Docker serves the studio and the engine from one origin, e.g. 127.0.0.1:17600.
    client = _client("127.0.0.1:17600")
    assert client.post("/act", headers={"Origin": "http://127.0.0.1:17600"}).status_code == 200


def test_cross_site_get_is_not_blocked_by_the_origin_check():
    assert _client().get("/ping", headers={"Origin": "https://evil.example"}).status_code == 200


def test_cors_wildcard_is_ignored(monkeypatch):
    monkeypatch.setenv("HEYMYNAH_CORS_ORIGINS", "*, https://studio.example.app/")
    origins = access.get_cors_origins()
    assert "*" not in origins
    assert "https://studio.example.app" in origins


# --- access token ------------------------------------------------------------------


def test_query_token_only_works_for_get(monkeypatch):
    monkeypatch.setenv("HEYMYNAH_ACCESS_TOKEN", "s3cret")
    client = _client()
    assert client.get("/ping?token=s3cret").status_code == 200
    assert client.post("/act?token=s3cret").status_code == 401
    assert client.post("/act", headers={"X-HeyMynah-Token": "s3cret"}).status_code == 200


def test_non_ascii_token_is_a_401_not_a_500(monkeypatch):
    monkeypatch.setenv("HEYMYNAH_ACCESS_TOKEN", "s3cret")
    response = _client().get("/ping?token=%C3%A9t%C3%A9")
    assert response.status_code == 401


def test_tokens_are_redacted_from_the_access_log():
    access.install_token_log_redaction()
    access.install_token_log_redaction()  # idempotent
    log = logging.getLogger("uvicorn.access")
    assert sum(isinstance(f, access._RedactTokenFilter) for f in log.filters) == 1
    record = logging.LogRecord(
        "uvicorn.access",
        logging.INFO,
        __file__,
        1,
        '%s - "%s %s HTTP/%s" %d',
        ("127.0.0.1:5000", "GET", "/audio/abc?token=s3cret&x=1", "1.1", 200),
        None,
    )
    for f in log.filters:
        f.filter(record)
    assert "s3cret" not in record.getMessage()
    assert "token=[redacted]&x=1" in record.getMessage()


def test_engine_refuses_to_listen_on_the_network_without_a_token(monkeypatch, caplog):
    access.require_token_for_network("127.0.0.1")  # fine
    with pytest.raises(access.NetworkExposureError, match="without an access token"):
        access.require_token_for_network("0.0.0.0")

    monkeypatch.setenv("HEYMYNAH_ACCESS_TOKEN", "s3cret")
    access.require_token_for_network("0.0.0.0")  # fine with a token

    monkeypatch.delenv("HEYMYNAH_ACCESS_TOKEN")
    monkeypatch.setenv("HEYMYNAH_ALLOW_NO_TOKEN", "1")
    with caplog.at_level(logging.WARNING, logger="backend.utils.access"):
        access.require_token_for_network("0.0.0.0")  # explicit opt-out: warns, starts
    assert any("HEYMYNAH_ALLOW_NO_TOKEN" in r.getMessage() for r in caplog.records)


# --- model cache migration ------------------------------------------------------------


def _request(client_host: str) -> Request:
    return Request({"type": "http", "method": "POST", "headers": [], "client": (client_host, 5000)})


def test_migration_is_refused_from_other_computers(tmp_path):
    from backend.routes.models import _validate_migration_destination

    with pytest.raises(HTTPException) as err:
        _validate_migration_destination(_request("192.168.1.9"), str(tmp_path))
    assert err.value.status_code == 403


@pytest.mark.parametrize("destination", ["\\\\attacker\\share\\models", "//attacker/share", "relative/models"])
def test_migration_refuses_network_and_relative_paths(destination):
    from backend.routes.models import _validate_migration_destination

    with pytest.raises(HTTPException) as err:
        _validate_migration_destination(_request("127.0.0.1"), destination)
    assert err.value.status_code == 400


def test_migration_refuses_a_destination_that_already_holds_models(tmp_path, monkeypatch):
    from huggingface_hub import constants as hf_constants

    from backend.models import ModelMigrateRequest
    from backend.routes.models import migrate_models

    source = tmp_path / "source"
    (source / "models--org--voice").mkdir(parents=True)
    destination = tmp_path / "destination"
    (destination / "models--org--voice").mkdir(parents=True)
    (destination / "models--org--voice" / "keep.bin").write_bytes(b"user data")
    monkeypatch.setattr(hf_constants, "HF_HUB_CACHE", str(source))

    with pytest.raises(HTTPException) as err:
        asyncio.run(migrate_models(ModelMigrateRequest(destination=str(destination)), _request("127.0.0.1")))
    assert err.value.status_code == 409
    assert (destination / "models--org--voice" / "keep.bin").exists()


# --- MCP audio_path -------------------------------------------------------------------


def test_mcp_audio_path_accepts_only_audio_in_allowed_folders(tmp_path, monkeypatch):
    from backend.mcp_server.tools import validate_transcribe_path

    data_dir = tmp_path / "data"
    elsewhere = tmp_path / "private"
    data_dir.mkdir()
    elsewhere.mkdir()
    monkeypatch.setattr(config, "_data_dir", data_dir)
    monkeypatch.delenv("HEYMYNAH_MCP_AUDIO_DIRS", raising=False)

    capture = data_dir / "capture.wav"
    capture.write_bytes(b"RIFF")
    assert validate_transcribe_path(str(capture)) == capture.resolve()

    private_recording = elsewhere / "voicemail.wav"
    private_recording.write_bytes(b"RIFF")
    secret = data_dir / "secret.txt"
    secret.write_text("password")
    messages = set()
    for path in (private_recording, secret, data_dir / "missing.wav", data_dir):
        with pytest.raises(ValueError) as err:
            validate_transcribe_path(str(path))
        messages.add(str(err.value))
    # One generic message: the tool can't be used to probe which files exist.
    assert len(messages) == 1

    # The user can opt a folder in.
    monkeypatch.setenv("HEYMYNAH_MCP_AUDIO_DIRS", str(elsewhere))
    assert validate_transcribe_path(str(private_recording)) == private_recording.resolve()


def test_mcp_audio_path_symlink_escaping_the_allowed_folder_is_refused(tmp_path, monkeypatch):
    from backend.mcp_server.tools import validate_transcribe_path

    data_dir = tmp_path / "data"
    elsewhere = tmp_path / "private"
    data_dir.mkdir()
    elsewhere.mkdir()
    monkeypatch.setattr(config, "_data_dir", data_dir)
    monkeypatch.delenv("HEYMYNAH_MCP_AUDIO_DIRS", raising=False)
    target = elsewhere / "voicemail.wav"
    target.write_bytes(b"RIFF")
    link = data_dir / "innocent.wav"
    try:
        link.symlink_to(target)
    except (OSError, NotImplementedError):
        pytest.skip("creating symlinks is not permitted here")
    # The link sits inside the data folder, but its real target does not.
    with pytest.raises(ValueError):
        validate_transcribe_path(str(link))


@pytest.mark.skipif(sys.platform != "win32", reason="directory junctions are a Windows feature")
def test_mcp_audio_path_junction_escaping_the_allowed_folder_is_refused(tmp_path, monkeypatch):
    import _winapi

    from backend.mcp_server.tools import validate_transcribe_path

    data_dir = tmp_path / "data"
    elsewhere = tmp_path / "private"
    data_dir.mkdir()
    elsewhere.mkdir()
    monkeypatch.setattr(config, "_data_dir", data_dir)
    monkeypatch.delenv("HEYMYNAH_MCP_AUDIO_DIRS", raising=False)
    (elsewhere / "voicemail.wav").write_bytes(b"RIFF")
    _winapi.CreateJunction(str(elsewhere), str(data_dir / "linked"))
    with pytest.raises(ValueError):
        validate_transcribe_path(str(data_dir / "linked" / "voicemail.wav"))


# --- history import zip bomb ----------------------------------------------------------


@pytest.fixture
def db(tmp_path, monkeypatch):
    monkeypatch.setattr(config, "_data_dir", tmp_path)
    engine = create_engine(f"sqlite:///{tmp_path / 'test.db'}")
    Base.metadata.create_all(bind=engine)
    session = sessionmaker(autocommit=False, autoflush=False, bind=engine)()
    yield session
    session.close()


def test_history_import_rejects_a_zip_bomb(db, monkeypatch):
    from backend.services import export_import

    # Same check as profile import; a small limit keeps the test light.
    monkeypatch.setattr(export_import, "MAX_ARCHIVE_UNCOMPRESSED_BYTES", 64 * 1024)
    buffer = io.BytesIO()
    with zipfile.ZipFile(buffer, "w", zipfile.ZIP_DEFLATED) as archive:
        archive.writestr("manifest.json", "{}")
        archive.writestr("audio.wav", b"\0" * (1024 * 1024))
    with pytest.raises(ValueError, match="expands"):
        asyncio.run(export_import.import_generation_from_zip(buffer.getvalue(), db))


# --- voice fingerprints and consent -----------------------------------------------------


def _wav(path: Path) -> Path:
    sr = 24000
    t = np.arange(sr * 3) / sr
    sf.write(path, (0.2 * np.sin(2 * np.pi * 220 * t)).astype(np.float32), sr)
    return path


def test_cloning_requires_consent_and_records_it(db):
    from backend.services import profiles

    with pytest.raises(ValueError, match="consent"):
        asyncio.run(profiles.create_profile(VoiceProfileCreate(name="No consent"), db))

    profile = asyncio.run(profiles.create_profile(VoiceProfileCreate(name="Me", clone_consent=True), db))
    assert profile.clone_consent_at is not None

    preset = asyncio.run(
        profiles.create_profile(
            VoiceProfileCreate(name="Ava", voice_type="preset", preset_engine="kokoro", preset_voice_id="af_heart"),
            db,
        )
    )
    assert preset.clone_consent_at is None


def test_deleting_a_voice_deletes_its_fingerprints(db, tmp_path):
    import torch

    from backend.services import profiles
    from backend.utils import cache

    profile = asyncio.run(profiles.create_profile(VoiceProfileCreate(name="Me", clone_consent=True), db))
    sample = asyncio.run(profiles.add_profile_sample(profile.id, str(_wav(tmp_path / "in.wav")), "Hello there.", db))
    stored = config.resolve_storage_path(db.query(ProfileSample).filter_by(id=sample.id).one().audio_path)
    key = cache.get_cache_key(str(stored), "Hello there.")
    for prefix in cache.VOICE_PROMPT_KEY_PREFIXES:
        cache.cache_voice_prompt(prefix + key, torch.zeros(4))
    files = [cache._get_cache_dir() / f"{p}{key}.prompt" for p in cache.VOICE_PROMPT_KEY_PREFIXES]
    assert all(f.exists() for f in files)

    assert asyncio.run(profiles.delete_profile(profile.id, db))

    assert not any(f.exists() for f in files)
    assert not any((p + key) in cache._memory_cache for p in cache.VOICE_PROMPT_KEY_PREFIXES)
