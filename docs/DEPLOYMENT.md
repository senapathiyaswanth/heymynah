# Deploying HeyMynah

HeyMynah has three ways to run. Pick the one that matches where the speech engine
should live. The engine needs Python, and for real-time speech a GPU — it is the
heavy part; the interface is just static files.

| Mode | Interface runs on | Engine runs on | Use it for |
| --- | --- | --- | --- |
| **Local dev** | your machine (Vite) | your machine | developing and trying it out |
| **Web (Vercel) + your engine** | Vercel (static) | each user's own computer | sharing a link; users bring their own engine |
| **Docker all-in-one** | inside the container | inside the container | one cloud box that serves everything |

---

## 1. Local development

One command starts the engine, waits for it, then starts the web app already
pointed at it:

```bash
bun run dev:all
```

Open http://localhost:5173. Stopping the command (Ctrl+C) stops both. If an
engine is already running on port 17493 it is reused. (`just dev-web` does the
same thing when you use `just`; `bun run dev` builds the desktop app instead.)

---

## 2. Web on Vercel

The interface is static files, so Vercel hosts it directly. Everything Vercel
needs is in [`vercel.json`](../vercel.json) (build command, output directory, SPA
routing, caching and a strict Content-Security-Policy).

**Deploy:**

1. Push the repository to GitHub.
2. In Vercel, **Add New → Project → Import** the repository.
3. Leave the build settings as detected (they come from `vercel.json`) and deploy.

Vercel then redeploys on every push to the default branch automatically — no
GitHub Action required.

**Connecting the hosted page to an engine.** The hosted page has no engine of its
own, so on first visit it shows a **Connect your engine** screen. Each user runs
the engine on their own computer and allows the site's origin:

```bash
./scripts/start-engine.sh --allow-origin https://your-site.vercel.app
.\scripts\start-engine.ps1 -AllowOrigin https://your-site.vercel.app
```

`--allow-origin` adds the site to the engine's CORS allowlist. The build already
sets `VITE_SERVER_URL=http://127.0.0.1:17493` (see
[`web/.env.vercel`](../web/.env.vercel)), so the page looks for the user's local
engine. To point the hosted page at **one shared remote engine** instead, set
`VITE_SERVER_URL` to its HTTPS address in the Vercel project's Environment
Variables and redeploy. Browsers block plain `http://` from an `https://` page,
so a shared engine needs HTTPS (for example via
[Tailscale Serve](https://tailscale.com/kb/1312/serve)) and an access token — see
[SECURITY.md](SECURITY.md).

---

## 3. Docker all-in-one (cloud, no separate engine)

The container serves the engine **and** the interface on the same origin, so the
page finds the engine with no configuration. This is the "runs in the cloud on
its own" option.

Build and run locally:

```bash
docker compose up --build
```

It listens on http://127.0.0.1:17600. For AMD GPUs, add the overlay:

```bash
docker compose -f docker-compose.yml -f docker-compose.rocm.yml up --build
```

**Prebuilt image.** Every GitHub release publishes a CPU image to the GitHub
Container Registry (see
[`.github/workflows/docker.yml`](../.github/workflows/docker.yml)):

```bash
# This computer only (the port is published on 127.0.0.1):
docker run -p 127.0.0.1:17493:17493 -e HEYMYNAH_ALLOW_NO_TOKEN=1 \
  ghcr.io/senapathiyaswanth/heymynah:latest
```

Without `HEYMYNAH_ALLOW_NO_TOKEN=1` or an access token the engine refuses to start, because inside
the container it listens on all interfaces. Publishing on `127.0.0.1` keeps other machines out only with Docker Engine 28.0.0 or newer;
older versions could, in some network setups, let other devices on the same local network reach
a port published on localhost. On older Docker, set an access token instead of
`HEYMYNAH_ALLOW_NO_TOKEN=1`.

**On a cloud host.** Run that image (or `docker compose up`) on any machine with
Docker. For usable speed give it a GPU; CPU works but is slow. Put it behind a
TLS reverse proxy and set an access token when it is reachable from the internet:

```bash
docker run -p 17493:17493 -e HEYMYNAH_ACCESS_TOKEN="$(openssl rand -hex 32)" \
  ghcr.io/senapathiyaswanth/heymynah:latest
```

Your recordings, voices and generated audio are then stored on that server, not on your own
computer: HeyMynah keeps data on whichever machine runs the engine.

---

## GitHub setup

- **CI** ([`.github/workflows/ci.yml`](../.github/workflows/ci.yml)) runs on every
  push and pull request: lint, type-check, tests and builds. No secrets needed.
- **Releases** ([`.github/workflows/release.yml`](../.github/workflows/release.yml))
  build the desktop installers when you push a `v*` tag. They build unsigned if
  no signing secrets are set. For auto-updating desktop builds, add
  `TAURI_SIGNING_PRIVATE_KEY` and `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`; for
  notarised macOS builds, add the `APPLE_*` secrets the workflow lists.
- **Docker image** ([`.github/workflows/docker.yml`](../.github/workflows/docker.yml))
  publishes to GHCR on each release using the built-in `GITHUB_TOKEN` — no extra
  secret needed.

## Environment variables

Engine (set where the engine runs):

| Variable | Default | Meaning |
| --- | --- | --- |
| `HEYMYNAH_HOST` | `127.0.0.1` | bind address (`0.0.0.0` to expose; then an access token is required) |
| `HEYMYNAH_PORT` | `17493` | engine port |
| `HEYMYNAH_ACCESS_TOKEN` | — | require this token on every request |
| `HEYMYNAH_CORS_ORIGINS` | — | extra allowed browser origins (comma-separated) |
| `HEYMYNAH_API_DOCS` | `1` | `0` hides `/docs`, `/redoc` and `/openapi.json` |
| `HEYMYNAH_ALLOW_NO_TOKEN` | off | `1` lets a token-less engine listen on `0.0.0.0` when the port is published on 127.0.0.1 only (Docker Compose) |
| `HEYMYNAH_ALLOWED_HOSTS` | — | extra `Host` names a token-less engine answers to (e.g. a local reverse proxy) |
| `HEYMYNAH_MCP_AUDIO_DIRS` | — | extra folders the MCP `audio_path` may read audio from |
| `HEYMYNAH_MODELS_DIR` | HF cache | where downloaded models are stored |
| `HEYMYNAH_COMMERCIAL` | off | `1` hides OmniVoice (non-commercial weights) and, as a conservative default, HumeAI TADA (Llama 3.2 Community License) |
| `HEYMYNAH_RATE_LIMIT` | off | max requests per minute per client IP address; rejects bursts with HTTP 429 |
| `HEYMYNAH_ACCESS_LOG` | off | `1` logs every request (method, path, client, status) as an audit trail |

Web build (set in Vercel, or `web/.env*`):

| Variable | Default | Meaning |
| --- | --- | --- |
| `VITE_SERVER_URL` | page origin (prod) / `http://127.0.0.1:17493` (dev) | engine the page connects to |
