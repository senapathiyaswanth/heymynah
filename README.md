<p align="center">
  <img src=".github/assets/icon-dark.webp" alt="HeyMynah logo" width="96" height="96" />
</p>

<h1 align="center">HeyMynah</h1>

<p align="center"><b>AI that listens, understands, and speaks.</b><br/>
A free, open-source voice studio that runs on your own computer.</p>

<p align="center">
  <a href="https://github.com/senapathiyaswanth/heymynah/actions/workflows/ci.yml"><img src="https://github.com/senapathiyaswanth/heymynah/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-2563eb" alt="MIT license" /></a>
  <img src="https://img.shields.io/badge/open%20source-yes-2563eb" alt="Open source" />
  <img src="https://img.shields.io/badge/python-3.12-2563eb" alt="Python 3.12" />
  <img src="https://img.shields.io/badge/runs%20on-Windows%20%7C%20macOS%20%7C%20Linux%20%7C%20Web%20%7C%20Docker-2563eb" alt="Runs on Windows, macOS, Linux, the web and Docker" />
</p>

<p align="center">
  <img src="docs/screenshots/01-speak.webp" alt="HeyMynah Speak screen: voice cards, the text box and the timeline of takes" width="900" />
</p>

## What is HeyMynah?

HeyMynah turns text into natural speech, copies (clones) a voice from a short recording, and
turns speech back into text. Everything runs on **your** computer: your voices, recordings and
scripts never leave it, and there is no account, no subscription and no tracking.

You use it from a clean studio window (in a browser, as a desktop app, or on your phone), and your
own scripts or AI agents can use it too through a simple API.

The name comes from the **mynah**, India's talking bird, famous for copying the voices it hears.

> **Open source.** HeyMynah is free and open source under the [MIT License](LICENSE). You may
> use it, change it and share it, also in commercial products, as long as you keep our copyright
> notice. See [Credit and attribution](#credit-and-attribution).

**Full details:** the [Project Report](docs/PROJECT-REPORT.md) explains every screen and feature
step by step, with screenshots.

## What you can do

| Area | What it does |
| --- | --- |
| **Speak** | Type text, pick a voice, press the arrow. Long text is split into parts and joined smoothly. Every result (a *take*) is saved on a timeline where you can play, favorite, retry, add effects and export it. |
| **Voices** | Clone a voice from 10–30 seconds of clear speech (upload or record), pick one of 50+ ready-made voices, or describe a new voice in words ("a calm older man with a deep voice"). |
| **Stories** | Put several voices on one multi-track timeline to build dialogues, podcasts and audiobooks, then export the whole thing as one audio file. |
| **Listen** | Record or upload audio and get a transcript with Whisper. Optionally clean it up with a local AI model, then replay it in any voice. The desktop app adds push-to-talk dictation that types into any app. |
| **Effects** | Pitch shift, reverb, delay, chorus, compressor, filters and gain, saved as reusable presets (four are built in: Robotic, Radio, Echo Chamber, Deep Voice). |
| **Models** | Download, load and remove speech and transcription models with one click. |
| **API and AI agents** | 125 REST endpoints, an OpenAI-compatible `/v1/audio/speech` endpoint, and an MCP server so AI coding agents (Cursor, Windsurf, VS Code and others) can speak in your voices. |
| **Themes and languages** | 18 color themes (default: **Porcelain Blue**, white and cobalt blue). The interface is in 9 languages: English, Spanish, French, Italian, Japanese, Korean, Portuguese, and Simplified and Traditional Chinese. |

<p align="center">
  <img src="docs/screenshots/02-voices.webp" alt="Voices screen" width="290" />
  <img src="docs/screenshots/04-stories.webp" alt="Stories editor" width="290" />
  <img src="docs/screenshots/05-listen.webp" alt="Listen screen with a transcript" width="290" />
</p>

## Speech engines and languages

HeyMynah includes nine speech engines. Pick the one that fits the job; models download the first
time you use them.

| Engine | Best for | Languages | Voice cloning | Download |
| --- | --- | --- | --- | --- |
| Qwen3-TTS (1.7B / 0.6B) | High-quality cloning | 10 | Yes | 3.6 / 2.3 GB |
| Qwen3-TTS CustomVoice | Ready-made voices with style instructions | 10 | Preset voices | 3.6 / 1.7 GB |
| Qwen3-TTS VoiceDesign | Creating a voice from a text description | 10 | Describe a voice | 3.6 GB |
| Chatterbox | Cloning in many languages | 23 | Yes | 3.0 GB |
| Chatterbox Turbo | Fast English with tags like `[laugh]` | English | Yes | 3.8 GB |
| LuxTTS | Fast cloning, runs well on a CPU | English | Yes | 1.0 GB |
| HumeAI TADA (1B / 3B) | Expressive long-form speech | English / 10 | Yes | 3.7 / 8.3 GB |
| Kokoro 82M | Very fast and light, 50+ preset voices | 8 | Preset voices | 0.3 GB |
| OmniVoice | Cloning in many languages (non-commercial use only) | 23 | Yes | 3.0 GB |

Transcription uses **Whisper** (Base, Small, Medium, Large, Turbo). Optional text clean-up and
"personality" rewrites use a small local **Qwen3** language model (0.6B, 1.7B or 4B).

Up to 23 languages: Arabic, Chinese, Danish, Dutch, English, Finnish, French, German, Greek,
Hebrew, Hindi, Italian, Japanese, Korean, Malay, Norwegian, Polish, Portuguese, Russian, Spanish,
Swahili, Swedish and Turkish.

## What you need

| | Minimum | Recommended |
| --- | --- | --- |
| System | Windows 10+, macOS 11+ or Linux | Same |
| Memory | 8 GB RAM | 16 GB RAM or more |
| Disk | 5 GB free (one small engine) | 50 GB+ if you want every engine |
| Graphics | Works on CPU only | NVIDIA GPU (CUDA), AMD (ROCm), Intel Arc, or Apple Silicon (MLX) |

To build from source you also need [Python 3.12](https://www.python.org/downloads/),
[Bun](https://bun.sh), and for the desktop app [Rust](https://rustup.rs).
[`just`](https://github.com/casey/just) (optional) runs the setup for you.

## Quick start

**1. Get the code and install everything**

```bash
git clone https://github.com/senapathiyaswanth/heymynah.git
cd heymynah
just setup
```

<details>
<summary>Windows without <code>just</code> (manual setup)</summary>

```powershell
uv python install 3.12
uv venv backend/venv --python 3.12 --seed
backend\venv\Scripts\python -m pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu128
backend\venv\Scripts\python -m pip install -r backend/requirements.txt
backend\venv\Scripts\python -m pip install --no-deps chatterbox-tts hume-tada omnivoice
backend\venv\Scripts\python -m pip install git+https://github.com/QwenLM/Qwen3-TTS.git
bun install
```

On a computer without an NVIDIA GPU, use `https://download.pytorch.org/whl/cpu` instead of the
`cu128` address.
</details>

**2. Start it**

```bash
bun run dev:all
```

This starts the **engine** (the part that makes the speech, on port `17493`), waits until it is
ready, then opens the **studio** at **http://localhost:5173**, already connected.

**3. Make your first take**

1. Open **Models** and download **Kokoro 82M** (small and fast, 0.3 GB).
2. Go back to **Speak**, choose *Kokoro 82M* in the model menu, and click a voice card (for
   example *Ava*).
3. Type a sentence and press the **arrow**. Your take appears on the timeline on the right.

Other ways to start the pieces:

```bash
./scripts/start-engine.sh     # engine only (macOS / Linux)
.\scripts\start-engine.ps1    # engine only (Windows)
bun run dev:web               # studio only
just dev                      # desktop app (engine + Tauri window)
```

## Ways to run it

| | Web app | Desktop app | Docker |
| --- | --- | --- | --- |
| Good for | Any browser, phones and tablets | Windows and macOS | Servers and home labs |
| Where the engine runs | On your computer; the page connects to it | Bundled and started for you | Inside the container |
| How to get it | Host it (for example on Vercel) or run it locally | Build the `.msi` / `.exe` / `.dmg` installer | `docker compose up --build` |

- **Desktop app:** `just build-local` (Windows) or `just build` (macOS / Linux). Installers are
  written to `tauri/src-tauri/target/release/bundle/`.
- **Docker:** `docker compose up --build` serves the engine and studio at
  `http://127.0.0.1:17600`. For AMD GPUs use
  `docker compose -f docker-compose.yml -f docker-compose.rocm.yml up --build`.
- **Web on Vercel:** import the repository in Vercel; [`vercel.json`](vercel.json) holds the whole
  configuration. Each visitor runs the engine on their own computer and connects to it.
- **Phone:** open the studio in Chrome or Safari and choose *Install app* / *Add to Home Screen*.
  Give the engine an HTTPS address on your private network (for example with Tailscale) and an
  access token.

Step-by-step instructions for each mode: [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Use it from code and AI agents

Interactive API docs: **http://127.0.0.1:17493/docs** (while the engine runs).

```bash
# Speak with a saved voice
curl -X POST http://127.0.0.1:17493/speak \
  -H "Content-Type: application/json" \
  -d '{"text": "Build finished.", "profile": "Ava"}'

# OpenAI-compatible text to speech, saved as a WAV file
curl -X POST http://127.0.0.1:17493/v1/audio/speech \
  -H "Content-Type: application/json" \
  -d '{"model": "kokoro", "voice": "Ava", "input": "Hello from HeyMynah", "response_format": "wav"}' \
  -o hello.wav

# Speech to text
curl -X POST http://127.0.0.1:17493/transcribe -F "file=@meeting.wav" -F "model=turbo"
```

If the engine has an access token, add `-H "Authorization: Bearer <token>"`.

**AI agents (MCP):** add this to your agent's MCP settings, then the agent can call
`heymynah_speak`, `heymynah_transcribe`, `heymynah_list_captures` and `heymynah_list_profiles`:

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

Tip: write "Hey Mynah" (two words) in text you want spoken, so engines pronounce it correctly.

## Privacy and security

- **Private by default.** No accounts, no analytics. The engine listens only on `127.0.0.1`, so
  only your computer can reach it.
- **Sharing on a network** needs an access token: start the engine with
  `--host 0.0.0.0 --access-token "a-long-random-string"`. Every request must then carry it.
- **Extra protection:** uploads are limited to 100 MB; optional rate limit
  (`HEYMYNAH_RATE_LIMIT`) and audit log (`HEYMYNAH_ACCESS_LOG=1`).
- **Responsible use:** only clone voices you have permission to use, and label synthetic audio.
  The app asks you to confirm permission before cloning.

Details: [docs/SECURITY.md](docs/SECURITY.md) and [docs/RESPONSIBLE_USE.md](docs/RESPONSIBLE_USE.md).

## Project structure

```
app/        the studio interface (React + TypeScript), shared by web and desktop
web/        web / installable phone app (PWA) build
tauri/      desktop app (Rust + Tauri) and installers
backend/    the engine: Python, FastAPI, speech engines, API, MCP server and tests
docs/       documents, screenshots and the documentation website
scripts/    start scripts and build tools
.github/    CI workflows, issue and pull request templates
```

## Development and tests

Every change runs the same checks on GitHub (CI). You can run them yourself:

| Part | Checks | Command |
| --- | --- | --- |
| Studio (app, web, desktop UI) | Lint and format, types, unit tests, web build | `bun run ci` |
| Engine | Ruff lint and format, 480+ tests (no model downloads needed) | `just check-python` and `just test` |
| Desktop shell | rustfmt, clippy, cargo test | in `tauri/src-tauri`: `cargo fmt --check`, `cargo clippy`, `cargo test` |
| Docs website | Next.js build | `cd docs && bun run build` |

Read [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md) before sending a pull request.

## Documents

| Document | About |
| --- | --- |
| [Project Report](docs/PROJECT-REPORT.md) | Everything in detail, with screenshots |
| [Deployment](docs/DEPLOYMENT.md) | Local, web (Vercel) and Docker setup |
| [Contributing](docs/CONTRIBUTING.md) | Development setup and how to contribute |
| [Security](docs/SECURITY.md) | Protections and how to report a problem |
| [Responsible use](docs/RESPONSIBLE_USE.md) | Rules for voice cloning |
| [Code of conduct](docs/CODE_OF_CONDUCT.md) | Community rules |
| [Third-party notices](docs/THIRD_PARTY_NOTICES.md) | Licenses of the code we build on |
| [Changelog](CHANGELOG.md) | What changed in each version |

## Credit and attribution

HeyMynah is open source, and you are welcome to build on it. If you use, copy, change or
redistribute HeyMynah, or build a new product from it:

1. **Required by the MIT License:** keep the [LICENSE](LICENSE) file and the line
   `Copyright (c) 2026 Senapathi Yaswanth and Iragavarapu Naga Atchuta Neelima` in your copy or
   in the notices of your product.
2. **Please also credit us visibly** (for example in your README, About page or credits):
   *"Based on [HeyMynah](https://github.com/senapathiyaswanth/heymynah) by Senapathi Yaswanth and
   Iragavarapu Naga Atchuta Neelima."*
3. **Keep the third-party notices:** HeyMynah itself builds on other open-source code; keep
   [docs/THIRD_PARTY_NOTICES.md](docs/THIRD_PARTY_NOTICES.md) with your copy.
4. **Check model licenses:** the AI models have their own licenses. HumeAI TADA uses the Llama
   3.2 Community License and OmniVoice is for non-commercial use only. Set
   `HEYMYNAH_COMMERCIAL=1` to hide engines that don't allow commercial use.

Improvements are welcome back here as pull requests.

## Team

HeyMynah is created and maintained by:

| | |
| --- | --- |
| **Senapathi Yaswanth** ([@senapathiyaswanth](https://github.com/senapathiyaswanth)) | Co-founder |
| **Iragavarapu Naga Atchuta Neelima** ([@iragavarapunagaatchutaneelima](https://github.com/iragavarapunagaatchutaneelima)) | Co-founder |

## License

[MIT](LICENSE) © 2026 Senapathi Yaswanth and Iragavarapu Naga Atchuta Neelima. Third-party code
and models keep their own licenses; see [docs/THIRD_PARTY_NOTICES.md](docs/THIRD_PARTY_NOTICES.md).
