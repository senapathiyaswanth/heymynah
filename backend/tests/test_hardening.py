"""Opt-in hardening for an exposed engine: access logging and rate limiting.

Both are off unless their environment variable is set, so a default local
engine is never affected — that "off by default" contract is what these tests
pin down, along with the limiter's per-client window.
"""

import logging
import sys
from pathlib import Path

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).parent.parent.parent))

from backend.utils.hardening import AccessLogMiddleware, RateLimitMiddleware


def _app() -> FastAPI:
    app = FastAPI()
    app.add_middleware(RateLimitMiddleware)
    app.add_middleware(AccessLogMiddleware)

    @app.get("/ping")
    def ping():
        return {"ok": True}

    return app


@pytest.fixture
def client():
    with TestClient(_app()) as c:
        yield c


# --- off by default ----------------------------------------------------------


def test_everything_is_a_no_op_by_default(client, monkeypatch, caplog):
    monkeypatch.delenv("HEYMYNAH_RATE_LIMIT", raising=False)
    monkeypatch.delenv("HEYMYNAH_ACCESS_LOG", raising=False)
    with caplog.at_level(logging.INFO, logger="heymynah.access"):
        for _ in range(50):
            assert client.get("/ping").status_code == 200
    assert caplog.records == []


# --- access log --------------------------------------------------------------


def test_access_log_records_requests_when_enabled(client, monkeypatch, caplog):
    monkeypatch.setenv("HEYMYNAH_ACCESS_LOG", "1")
    with caplog.at_level(logging.INFO, logger="heymynah.access"):
        client.get("/ping")
    line = " ".join(r.getMessage() for r in caplog.records)
    assert "/ping" in line and "GET" in line and "200" in line


# --- rate limit --------------------------------------------------------------


def test_rate_limit_blocks_above_the_threshold(client, monkeypatch):
    monkeypatch.setenv("HEYMYNAH_RATE_LIMIT", "5")
    codes = [client.get("/ping").status_code for _ in range(7)]
    assert codes.count(200) == 5
    assert codes[-1] == 429
    blocked = client.get("/ping")
    assert blocked.status_code == 429
    assert int(blocked.headers["retry-after"]) >= 1


def test_rate_limit_is_per_ip_and_ignores_the_client_id_header(monkeypatch):
    monkeypatch.setenv("HEYMYNAH_RATE_LIMIT", "3")
    app = _app()
    with TestClient(app, client=("10.0.0.1", 5000)) as first, TestClient(app, client=("10.0.0.2", 5000)) as second:
        for i in range(3):
            assert first.get("/ping", headers={"X-HeyMynah-Client-Id": f"a{i}"}).status_code == 200
        # A new client id from the same address does not get a fresh budget.
        assert first.get("/ping", headers={"X-HeyMynah-Client-Id": "fresh"}).status_code == 429
        # A different address has its own budget.
        assert second.get("/ping").status_code == 200


def test_invalid_rate_limit_value_disables_it(client, monkeypatch):
    monkeypatch.setenv("HEYMYNAH_RATE_LIMIT", "not-a-number")
    assert all(client.get("/ping").status_code == 200 for _ in range(30))
