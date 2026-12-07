<p align="center">
  <img src=".github/assets/icon-dark.webp" alt="HeyMynah logo" width="96" height="96" />
</p>

<h1 align="center">HeyMynah</h1>

<p align="center">AI that listens, understands, and speaks.</p>

<p align="center">
  <a href="https://github.com/senapathiyaswanth/heymynah/actions/workflows/ci.yml"><img src="https://github.com/senapathiyaswanth/heymynah/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-2563eb" alt="MIT license" /></a>
  <img src="https://img.shields.io/badge/python-3.12-2563eb" alt="Python 3.12" />
  <img src="https://img.shields.io/badge/runs%20on-Windows%20%7C%20macOS%20%7C%20Web%20%7C%20Docker-2563eb" alt="Runs on Windows, macOS, the web and Docker" />
</p>

<p align="center">
  <img src=".github/assets/desktop-nebula.webp" alt="HeyMynah on desktop: voice strip, composer and timeline" width="820" />
</p>

HeyMynah is a voice studio that runs on your own computer. You can generate speech from text,
clone a voice from a short recording, transcribe audio, and give your scripts or AI agents a
voice through a small API. Recordings, voices and transcripts stay on the machine running the
engine.

The name comes from the *mynah*, India's talking bird, famous for copying the voices it hears.

## Features

- **Speak.** Type text, pick a voice, press Speak. Long text is split and joined automatically.
  Every take is kept on a timeline where you can replay, version, favorite and export it.
- **Voices.** Clone a voice from a few seconds of audio, describe one in words, or use one of
  the 50+ built-in voices. Cloning asks you to confirm you have permission to use the voice.
- **Effects.** Pitch, reverb, delay, chorus, compression and filters, saved as presets.
- **Stories.** Put several voices on one timeline for dialogues, podcasts and audiobooks.
- **Listen.** Record or upload audio and transcribe it with Whisper. The desktop app adds
  push-to-talk dictation into any app.
- **API and MCP.** REST endpoints, an OpenAI-compatible `/v1/audio/speech` endpoint and an MCP
  server for AI coding agents such as Cursor and Windsurf.

Speech engines: Qwen3-TTS (Base, CustomVoice, VoiceDesign), LuxTTS, Chatterbox (Multilingual and
Turbo), HumeAI TADA, Kokoro and OmniVoice, covering 23 languages. The interface is available in
English, Spanish, French, Italian, Japanese, Korean, Portuguese and Chinese (Simplified and
Traditional).

Hardware: NVIDIA (CUDA), AMD (ROCm), Intel Arc, Apple Silicon (MLX), or CPU only.

## Ways to run it

| | Web app | Desktop app | Docker |
| --- | --- | --- | --- |
| Good for | Any browser, phones, tablets | Windows and macOS | Servers and home labs |
| Engine | Runs on your computer; the site connects to it | Bundled and started for you | Inside the container |
| Install | Open the site or install it (PWA) | `.msi` / `.exe` / `.dmg` | `docker compose up` |

## Getting started

You need Python 3.12 and [Bun](https://bun.sh). The desktop app also needs
[Rust](https://rustup.rs). [`just`](https://github.com/casey/just) runs the setup:

```bash
git clone https://github.com/senapathiyaswanth/heymynah.git
cd heymynah
just setup
```

<details>
<summary>Manual setup on Windows (without <code>just</code>)</summary>

```powershell
uv python install 3.12
uv venv backend/venv --python 3.12 --seed
backend\venv\Scripts\python -m pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu128
backend\venv\Scripts\python -m pip install -r backend/requirements.txt
backend\venv\Scripts\python -m pip install --no-deps chatterbox-tts hume-tada omnivoice
backend\venv\Scripts\python -m pip install git+https://github.com/QwenLM/Qwen3-TTS.git
bun install
```

Use the `cpu` index instead of `cu128` on machines without an NVIDIA GPU.
</details>

Start the engine and the web app together with one command — it launches the
engine, waits for it, then opens the web app already connected to it:

```bash
bun run dev:all                  # engine + web app at http://localhost:5173
```

Or run the pieces separately:

```bash
./scripts/start-engine.sh        # engine only (macOS / Linux)
.\scripts\start-engine.ps1       # engine only (Windows)
bun run dev:web                  # web app only
just dev                         # the desktop app (engine + Tauri)
```

Models download the first time you use them, so the first take with a new engine is slower.

## Deploying the web app

See **[DEPLOYMENT.md](DEPLOYMENT.md)** for the three run modes (local, web on Vercel, and
Docker all-in-one for the cloud) in one place. In short:

[`vercel.json`](vercel.json) holds the whole configuration. Import the repository in Vercel,
keep the root directory and build settings as they are, and deploy.

Vercel only serves the interface. The engine needs a GPU and several gigabytes of models, so
each person runs it on their own computer. On first visit the site shows a **Connect your
engine** screen with the command to run, for example:

```bash
./scripts/start-engine.sh --allow-origin https://your-site.vercel.app
.\scripts\start-engine.ps1 -AllowOrigin https://your-site.vercel.app
```

`--allow-origin` adds your site to the engine's CORS allowlist, so other websites can't use it.
Chrome may ask to let the site access devices on your local network; allow it so the page
can reach the engine.

### Protecting the engine

By default the engine listens on `127.0.0.1` and only this computer can reach it. If you make it
reachable from other devices, set an access token:

```bash
./scripts/start-engine.sh --host 0.0.0.0 --access-token "a-long-random-string" --no-docs
```

Every request must then carry the token (`Authorization: Bearer …`, `X-HeyMynah-Token: …` or
`?token=…`). The app asks for it on the Connect screen and in **Settings → General**. `--no-docs`
hides the interactive API docs at `/docs`. Uploads are limited to 100 MB. For an engine exposed
to a network you can also set `HEYMYNAH_RATE_LIMIT=<N>` (requests per minute per client) and
`HEYMYNAH_ACCESS_LOG=1` (an audit log); both are off by default. A paid product can set
`HEYMYNAH_COMMERCIAL=1` to hide the engines whose licenses forbid commercial use.

### Phones and tablets

Open the site in Chrome (Android) or Safari (iOS) and choose *Install app* or *Add to Home
Screen*. Phones get a bottom dock; tablets get the top-bar layout.

A phone can't reach `127.0.0.1` on your computer, and browsers block plain `http://` from an
`https://` page. Give the engine an HTTPS address on your private network, for example with
[Tailscale Serve](https://tailscale.com/kb/1312/serve) (`tailscale serve 17493`), start it with
an access token, and enter that address on the Connect screen.

## Themes

There are 18 themes. **Porcelain Blue** (white with cobalt blue) is the default; the others
range from quiet ones like Monochrome Print, Graphite, Ivory, Slate, Daylight and Sandstone to
brighter ones like Nebula, Aurora, Evergreen, Rose Quartz and Synthwave. Change it in
**Settings → General → Theme** or from the palette button in the top bar. Each theme is one
object in [`app/src/lib/themes.ts`](app/src/lib/themes.ts).

## Desktop app

```bash
just build-local        # Windows
just build              # macOS / Linux
```

Installers are written to `tauri/src-tauri/target/release/bundle/`. Before publishing updates,
create your own signing key with `bun run generate:keys` and put the public key in
`tauri/src-tauri/tauri.conf.json`.

## Docker

```bash
docker compose up --build
docker compose -f docker-compose.yml -f docker-compose.rocm.yml up --build    # AMD
```

The container serves the engine and the web app on `http://127.0.0.1:17600`.

## API and MCP

API docs are at `http://127.0.0.1:17493/docs` unless you turned them off.

```bash
curl -X POST http://127.0.0.1:17493/speak \
  -H "Content-Type: application/json" \
  -d '{"text": "Build finished.", "profile": "Ava"}'

curl -X POST http://127.0.0.1:17493/v1/audio/speech \
  -H "Content-Type: application/json" \
  -d '{"model": "kokoro", "voice": "Ava", "input": "Hello from HeyMynah", "response_format": "wav"}' \
  -o hello.wav

curl -X POST http://127.0.0.1:17493/transcribe -F "audio=@meeting.wav" -F "model=whisper-turbo"
```

Add `-H "Authorization: Bearer <token>"` if the engine has an access token.

MCP agents connect to `http://127.0.0.1:17493/mcp`. Add this to your agent's MCP config:

```json
{
  "mcpServers": {
    "heymynah": {
      "url": "http://127.0.0.1:17493/mcp",
      "headers": { "X-HeyMynah-Client-Id": "my-agent" }
    }
  }
}
```

Tools: `heymynah_speak`, `heymynah_transcribe`, `heymynah_list_captures`, `heymynah_list_profiles`.

**Pronunciation tip:** some engines read run-together words oddly, so write "Hey Mynah"
rather than "HeyMynah" in text you want spoken.

## Project layout

```
app/       shared React interface
web/       web / PWA build
tauri/     desktop shell and installers
backend/   Python engine, API, MCP server and tests
docs/      documentation site
scripts/   start scripts and build tools
```

## Development

Every pull request runs the same checks in CI:

| Part | Checks | Locally |
| --- | --- | --- |
| Interface (app, web, desktop UI) | Biome lint and format, TypeScript, Vitest, web build | `bun run ci` |
| Engine | Ruff lint and format, pytest | `just check-python` and `just test` |
| Desktop shell | rustfmt, clippy, `cargo test` | `cargo fmt --check`, `cargo clippy`, `cargo test` in `tauri/src-tauri` |
| Docs | Next.js build | `cd docs && bun run build` |

The engine tests run in seconds without downloading models; see
[`backend/tests/README.md`](backend/tests/README.md) for the optional suites. Start with
[CONTRIBUTING.md](CONTRIBUTING.md).

## Privacy and responsible use

HeyMynah has no accounts and no analytics. The web app stores its settings in your browser and
talks only to the engine you connect it to. Models are downloaded from Hugging Face. The
**Settings → Privacy** page explains this in the app and lists each model's license. HumeAI TADA
uses the Llama 3.2 Community License and OmniVoice is for non-commercial use only.

Only clone voices you have permission to use, and label synthetic audio as synthetic. See
[RESPONSIBLE_USE.md](RESPONSIBLE_USE.md) and report security issues as described in
[SECURITY.md](SECURITY.md).

## Team

| | |
| --- | --- |
| **Senapathi Yaswanth** ([@senapathiyaswanth](https://github.com/senapathiyaswanth)) | Co-founder |
| **Iragavarapu Naga Atchuta Neelima** ([@iragavarapunagaatchutaneelima](https://github.com/iragavarapunagaatchutaneelima)) | Co-founder |

See [AUTHORS.md](AUTHORS.md) and [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT, © 2026 Senapathi Yaswanth and Iragavarapu Naga Atchuta Neelima. See [LICENSE](LICENSE). Third-party components and models keep
their own licenses; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
