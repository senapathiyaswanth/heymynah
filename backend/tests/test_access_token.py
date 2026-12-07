"""Tests for the optional HEYMYNAH_ACCESS_TOKEN guard."""

import sys
from pathlib import Path

import pytest
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from starlette.testclient import TestClient

sys.path.insert(0, str(Path(__file__).parent.parent))

from utils.access import AccessTokenMiddleware

ORIGIN = "https://heymynah.example.app"


def _client() -> TestClient:
    app = FastAPI()
    app.add_middleware(AccessTokenMiddleware)  # inside CORS, as in backend/app.py
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[ORIGIN],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.get("/health")
    def health():
        return {"status": "healthy"}

    return TestClient(app)


@pytest.fixture
def token(monkeypatch):
    monkeypatch.setenv("HEYMYNAH_ACCESS_TOKEN", "s3cret")
    return "s3cret"


def test_open_when_no_token_configured(monkeypatch):
    monkeypatch.delenv("HEYMYNAH_ACCESS_TOKEN", raising=False)
    assert _client().get("/health").status_code == 200


def test_missing_token_is_401_with_cors_headers(token):
    res = _client().get("/health", headers={"Origin": ORIGIN})
    assert res.status_code == 401
    assert res.headers.get("access-control-allow-origin") == ORIGIN


@pytest.mark.parametrize(
    "kwargs",
    [
        {"headers": {"Authorization": "Bearer s3cret"}},
        {"headers": {"X-HeyMynah-Token": "s3cret"}},
        {"params": {"token": "s3cret"}},
    ],
)
def test_token_accepted_in_header_or_query(token, kwargs):
    assert _client().get("/health", **kwargs).status_code == 200


def test_wrong_token_rejected(token):
    assert _client().get("/health", headers={"Authorization": "Bearer nope"}).status_code == 401


def test_preflight_passes_without_token(token):
    res = _client().options(
        "/health",
        headers={
            "Origin": ORIGIN,
            "Access-Control-Request-Method": "GET",
            "Access-Control-Request-Headers": "authorization",
        },
    )
    assert res.status_code == 200
