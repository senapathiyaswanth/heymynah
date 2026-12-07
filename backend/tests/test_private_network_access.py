"""
Tests for the Private Network Access opt-in on CORS preflights.

The hosted web app (public origin) calls the engine on 127.0.0.1; browsers
then require ``Access-Control-Allow-Private-Network: true`` on the preflight.
It must only be granted to origins already on the CORS allowlist.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from starlette.testclient import TestClient

ALLOWED = ["http://localhost:5173", "https://heymynah.example.app"]


def _client() -> TestClient:
    app = FastAPI()
    app.add_middleware(
        CORSMiddleware,
        allow_origins=ALLOWED,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
        allow_private_network=True,  # mirrors backend/app.py _configure_cors
    )

    @app.get("/health")
    def health():
        return {"status": "healthy"}

    return TestClient(app)


def _preflight(client: TestClient, origin: str, pna: bool = True):
    headers = {"Origin": origin, "Access-Control-Request-Method": "GET"}
    if pna:
        headers["Access-Control-Request-Private-Network"] = "true"
    return client.options("/health", headers=headers)


def test_allowed_origin_gets_private_network_grant():
    res = _preflight(_client(), "https://heymynah.example.app")
    assert res.status_code == 200
    assert res.headers.get("access-control-allow-private-network") == "true"
    assert res.headers.get("access-control-allow-origin") == "https://heymynah.example.app"


def test_unlisted_origin_is_rejected():
    # The preflight fails and carries no Allow-Origin, so the browser blocks the call.
    res = _preflight(_client(), "https://evil.example.com")
    assert res.status_code == 400
    assert "access-control-allow-origin" not in res.headers


def test_no_grant_without_private_network_request():
    res = _preflight(_client(), "https://heymynah.example.app", pna=False)
    assert "access-control-allow-private-network" not in res.headers


def test_simple_requests_are_untouched():
    res = _client().get("/health", headers={"Origin": "https://heymynah.example.app"})
    assert res.status_code == 200
    assert "access-control-allow-private-network" not in res.headers
