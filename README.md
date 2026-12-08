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

> **Open source.** HeyMynah is free and open source under the [MIT License](LICENSE). You may use,
> change and share it, also commercially, as long as you keep our copyright notice. See
> [Credit and attribution](#credit-and-attribution).
>
> **Want every detail?** The [Project Report](docs/PROJECT-REPORT.md) explains HeyMynah chapter by
> chapter, from the simple idea to the exact architecture, with diagrams for every workflow.

## Contents

1. [What is HeyMynah?](#what-is-heymynah)
2. [Features](#features)
3. [Screenshots](#screenshots)
4. [How it is built](#how-it-is-built)
5. [Technology stack](#technology-stack)
6. [Speech engines and languages](#speech-engines-and-languages)
7. [Installation](#installation)
8. [Your first take](#your-first-take)
9. [Ways to run it](#ways-to-run-it)
10. [Privacy and security](#privacy-and-security)
11. [API and AI agents](#api-and-ai-agents)
12. [Development](#development)
13. [Troubleshooting](#troubleshooting)
14. [Limitations and roadmap](#limitations-and-roadmap)
15. [Contributing](#contributing)
16. [Credit and attribution](#credit-and-attribution)
17. [License, third-party notices and authors](#license-third-party-notices-and-authors)

## What is HeyMynah?

**In simple words:** HeyMynah is like a talking parrot that lives inside your computer. You type
something, and it reads it out loud in the voice you pick. You can teach it a new voice by letting
it listen to a short recording, and it can also listen to you and write down what you say.
Because the "parrot" lives on your own computer, your voice recordings don't have to be sent to
a company's servers.

**More precisely:** HeyMynah is a local-first AI voice studio. "Local-first" means the AI models
run on the machine that runs HeyMynah's engine (your own computer, or a server you host
yourself), not in someone else's cloud. It does:

- **Text to speech (TTS):** turns text into natural speech with nine speech engines.
- **Voice cloning:** copies a voice from 10–30 seconds of clear speech.
- **Voice design:** creates a new voice from a written description.
- **Speech to text (STT):** transcribes recordings and live dictation with Whisper.
- **Production tools:** multi-voice stories, audio effects, version history and exports.
- **Integration:** a REST API, an OpenAI-compatible endpoint and an MCP server, so scripts and AI
  agents can use the same voices.

**Why it exists:** most AI voice tools upload your voice and text to a cloud service, charge per
character or per month, and stop working offline. HeyMynah keeps the voices and audio on the
machine you control, works offline once its models are downloaded, and is free.

**Who it's for:** creators and podcasters, authors and teachers, developers who need speech in
their apps, people who want their AI coding agent to speak, accessibility users, and teams whose
voice data must not leave their machines.

The name comes from the **mynah**, India's talking bird, famous for copying the voices it hears.

## Features

| Feature | What it does | How you use it | What happens inside |
| --- | --- | --- | --- |
| **Speak** | Turns text into speech | Pick a model and a voice, type, press the arrow | The engine queues the job, loads the model, splits long text at sentence ends (about 800 characters per chunk), generates each chunk, joins them with a 50 ms crossfade, normalises the volume and saves a WAV file |
| **Timeline of takes** | Keeps every result | Play, favourite, retry, regenerate, apply effects, export (WAV, MP3 or a package) | Each take is a database row; effect results are stored as extra *versions*, the original is kept |
| **Voice cloning** | Copies a real voice | Upload or record 10–30 s of speech and type its exact words; confirm you have permission | The sample is cleaned (DC offset removed, silence trimmed, peaks capped), checked (2–30 s, not too quiet) and saved; the engine computes a cached "voice prompt" from it when you generate |
| **Built-in voices** | 50+ ready-made voices | Create Voice → Built-in voice | Uses the preset voices that ship with Kokoro and Qwen3-TTS CustomVoice |
| **Voice design** | Invents a voice from words | Create Voice → Describe a voice | Qwen3-TTS VoiceDesign generates speech from your description |
| **Personalities** | Makes a voice "talk in character" | Give the voice a personality; use Compose or the rewrite toggle | A small local language model (Qwen3) writes or rewrites the text before it is spoken |
| **Stories** | Multi-voice audio (podcasts, audiobooks, dialogues) | Add takes or type new lines, arrange them on tracks | Each line references a take and has a start time, track, trim and volume; export mixes everything into WAV, MP3 or an M4B audiobook with chapters |
| **Listen** | Transcribes recordings | Upload or record audio | Whisper turns speech into text; an optional local language model cleans the transcript (filler words, punctuation, self-corrections) |
| **Dictation** (desktop) | Types what you say into any app | Hold Right Ctrl + Right Shift (Windows) or Right ⌘ + Right ⌥ (macOS) | The desktop shell records audio, the engine transcribes it, and the text is pasted into the focused field |
| **Effects** | Changes how a take sounds | Pick a preset (Robotic, Radio, Echo Chamber, Deep Voice) or build your own | A chain of audio effects (pitch shift, reverb, delay, chorus, compressor, filters, gain) runs on the audio |
| **Models** | Manages the AI models | Download, load, unload or delete in **Models** | Models come from Hugging Face and are cached on disk |
| **API, OpenAI-compatible and MCP** | Lets other programs use HeyMynah | See [API and AI agents](#api-and-ai-agents) | 125 API operations on 101 paths, `/v1/audio/speech`, and four MCP tools |
| **Themes and languages** | Looks and speaks your way | Palette button / Settings | 18 themes (default Porcelain Blue); the interface is in 9 languages |

## Screenshots

| | |
| --- | --- |
| ![Voices](docs/screenshots/02-voices.webp) | ![Create Voice](docs/screenshots/03-create-voice.webp) |
| **Voices:** your voice library | **Create Voice:** clone, pick a built-in voice or describe one |
| ![Stories](docs/screenshots/04-stories.webp) | ![Listen](docs/screenshots/05-listen.webp) |
| **Stories:** multi-voice timeline | **Listen:** recordings and transcripts |
| ![Effects](docs/screenshots/06-effects.webp) | ![Models](docs/screenshots/07-models.webp) |
| **Effects:** presets and effect chains | **Models:** download and manage models |

All 18 screenshots are explained one by one in the [Project Report](docs/PROJECT-REPORT.md#5-screen-by-screen-guide).

## How it is built

HeyMynah has three parts. The **engine** does the AI work; the **studio** is what you see; the
**desktop shell** packages both into one app.

```mermaid
flowchart LR
  subgraph You["On your screen"]
    Studio["Studio<br/>React web app<br/>(browser, desktop window or phone)"]
  end
  subgraph Desktop["Desktop app only"]
    Shell["Desktop shell<br/>Rust + Tauri 2<br/>starts the engine, global shortcut, files"]
  end
  subgraph Engine["Engine (Python, port 17493)"]
    API["FastAPI routes<br/>REST, /v1, /mcp"]
    Services["Services<br/>generation, stories, captures, effects"]
    Backends["Model backends<br/>9 TTS engines, Whisper, Qwen3"]
    Store[("SQLite database<br/>+ audio files")]
  end
  HF[("Hugging Face<br/>model downloads")]
  Agents["Scripts and AI agents"]

  Studio -- "HTTP + JSON" --> API
  Shell -- "starts / stops, health checks" --> API
  Shell --- Studio
  Agents -- "REST, /v1/audio/speech, MCP" --> API
  API --> Services --> Backends
  Services --> Store
  Backends -. "first use of a model" .-> HF
```

1. The **studio** sends requests (for example "say this in Ava's voice") to the engine over HTTP.
2. The **engine** checks the request, puts generation jobs in a queue (one at a time, so the
   GPU isn't overloaded), runs the right model and saves the result.
3. The **desktop shell** starts the engine for you, adds the global dictation shortcut and file
   dialogs, and stops the engine when you quit.

Every workflow (text to speech, cloning, transcription, stories, startup, security checks) has its
own diagram in the [Project Report](docs/PROJECT-REPORT.md).

## Technology stack

| Area | Technology | What it does in HeyMynah |
| --- | --- | --- |
| Languages | Python 3.12, TypeScript, Rust | Engine, studio and desktop shell |
| Engine web framework | FastAPI, Uvicorn, Pydantic | HTTP API, request validation, OpenAPI docs |
| Database | SQLite with SQLAlchemy 2 | Voices, takes, stories, captures, settings |
| AI runtime | PyTorch, Hugging Face Transformers and Hub; MLX on Apple Silicon | Loads and runs the speech, transcription and language models |
| Audio | librosa, soundfile, NumPy, Pedalboard, ffmpeg | Loading, cleaning, effects, MP3/M4B export |
| AI-agent protocol | FastMCP (Model Context Protocol) | The `/mcp` server and its tools |
| Studio | React 18, Vite, Tailwind CSS, Radix UI | Interface, build tool, styling, accessible components |
| Studio data | TanStack Query and Router, Zustand, react-hook-form + zod | Server data, navigation, app state, forms |
| Studio extras | i18next, wavesurfer.js, dnd-kit | 9 interface languages, waveforms, drag and drop |
| Desktop | Tauri 2 (Rust) with dialog, fs, shell, updater and process plugins | Native window, starting the engine, dictation, file dialogs |
| Web / phone | Progressive web app, Vercel config | Installable web version |
| Documentation site | Next.js, Fumadocs, MDX | The docs website in `docs/` |
| Tooling | Bun, just, Biome, Ruff, pytest, Vitest, cargo (rustfmt, clippy) | Install, run, lint, format and test |
| Packaging and CI | PyInstaller, Docker, GitHub Actions | Engine binaries, container image, automated checks and releases |

## Speech engines and languages

| Engine (developer) | Best for | Languages | Voices | Download |
| --- | --- | --- | --- | --- |
| Qwen3-TTS 1.7B / 0.6B (Qwen, Alibaba) | High-quality cloning | 10 | Cloned | 3.6 / 2.3 GB |
| Qwen3-TTS CustomVoice | Preset voices with style instructions | 10 | 9 presets | 3.6 / 1.7 GB |
| Qwen3-TTS VoiceDesign | A voice from a text description | 10 | Designed | 3.6 GB |
| Chatterbox (Resemble AI) | Cloning in many languages | 23 | Cloned | 3.0 GB |
| Chatterbox Turbo (Resemble AI) | English with tags like `[laugh]` | English | Cloned | 3.8 GB |
| LuxTTS | Lightweight English cloning | English | Cloned | 1.0 GB |
| HumeAI TADA 1B (Hume AI) | Expressive long-form speech | English | Cloned | 3.7 GB |
| HumeAI TADA 3B Multilingual (Hume AI) | Expressive long-form speech | 10 | Cloned | 8.3 GB |
| Kokoro 82M (hexgrad) | Smallest model (82 million parameters), many preset voices | 8 | 50+ presets | 0.3 GB |
| OmniVoice (k2-fsa) | Multilingual cloning, **non-commercial** | 23 | Cloned | 3.0 GB |

**Transcription:** OpenAI Whisper (Base, Small, Medium, Large v3, Large v3 Turbo).
**Text helpers:** Qwen3 0.6B, 1.7B or 4B language models for transcript clean-up and personalities.
On Apple Silicon, Qwen3-TTS, Chatterbox and the Qwen3 language models use MLX versions.

Speech languages (up to 23, depending on the engine): Arabic, Chinese, Danish, Dutch, English,
Finnish, French, German, Greek, Hebrew, Hindi, Italian, Japanese, Korean, Malay, Norwegian, Polish,
Portuguese, Russian, Spanish, Swahili, Swedish and Turkish.

## Installation

### What you need

| | Minimum | Recommended |
| --- | --- | --- |
| System | Windows 10+, macOS 11+ or Linux | Same |
| Memory | 8 GB RAM | 16 GB RAM or more |
| Disk | 5 GB free (one small engine) | 50 GB or more to install several large models or most of them (each model's size is listed below and in the app) |
| Graphics | CPU only works | NVIDIA GPU (CUDA); AMD (ROCm), Intel Arc and Apple Silicon (MLX) are also supported |

Software: [Python 3.12](https://www.python.org/downloads/), [Bun](https://bun.sh),
[just](https://github.com/casey/just) (optional but easiest), and for the desktop app
[Rust](https://rustup.rs) plus Tauri's system prerequisites
([tauri.app/start/prerequisites](https://tauri.app/start/prerequisites/)).
[ffmpeg](https://ffmpeg.org) is needed only for MP3 and M4B export.

### Windows, macOS and Linux

```bash
git clone https://github.com/senapathiyaswanth/heymynah.git
cd heymynah
just setup
```

`just setup` creates the Python environment in `backend/venv`, installs PyTorch for your hardware
(CUDA on Windows/Linux with an NVIDIA GPU, MLX packages on Apple Silicon), installs the engine's
packages and installs the studio's packages with Bun.

<details>
<summary>Windows without <code>just</code></summary>

```powershell
uv python install 3.12
uv venv backend/venv --python 3.12 --seed
backend\venv\Scripts\python -m pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu128
backend\venv\Scripts\python -m pip install -r backend/requirements.txt
backend\venv\Scripts\python -m pip install --no-deps chatterbox-tts hume-tada omnivoice
backend\venv\Scripts\python -m pip install git+https://github.com/QwenLM/Qwen3-TTS.git
bun install
```

Without an NVIDIA GPU, use `https://download.pytorch.org/whl/cpu` instead of the `cu128` address.
</details>

### Start it

```bash
bun run dev:all
```

This starts the **engine** on port `17493`, waits until it answers, then opens the **studio** at
**http://localhost:5173**, already connected. Ctrl+C stops both.

Other ways to start the parts:

```bash
./scripts/start-engine.sh     # engine only (macOS / Linux)
.\scripts\start-engine.ps1    # engine only (Windows)
bun run dev:web               # studio only
just dev                      # desktop app (engine + Tauri window)
```

## Your first take

1. Open **Models** and download **Kokoro 82M** (0.3 GB, small and fast).
2. Open **Voices → New Voice → Built-in voice**, choose *Kokoro 82M*, pick **Heart**, name it
   *Ava* and press **Create Profile**.
3. Go to **Speak**, choose *Kokoro 82M* in the model menu and click the **Ava** card.
4. Type *"Hello! This voice was made on my own computer."* and press the **arrow**.
5. Your take appears on the timeline: play it, star it, or export it from its **⋯** menu.

To clone your own voice, use **Create Voice → Clone from audio** with 10–30 seconds of clear
speech, type exactly what you said, and tick the permission box.

## Ways to run it

| | Local (from source) | Desktop app | Web (e.g. Vercel) | Docker |
| --- | --- | --- | --- | --- |
| Studio runs in | your browser | the app window | a hosted page | the container |
| Engine runs on | your computer | your computer (started by the app) | each visitor's own computer | the container's host |
| Best for | trying and developing | everyday use | sharing a link | servers and home labs |

- **Desktop app:** `just build-local` (Windows) or `just build` (macOS / Linux). Installers are
  written to `tauri/src-tauri/target/release/bundle/`. Release builds are made for Windows and
  macOS; on Linux you build the desktop app yourself.
- **Docker:** `docker compose up --build` serves the engine and studio at
  `http://127.0.0.1:17600`. The port is published on 127.0.0.1 only, which keeps it off your
  network with Docker Engine 28.0.0 or newer. AMD GPUs: add `-f docker-compose.rocm.yml`. The
  Docker setup in this version was not tested end to end.
- **Web:** import the repository in Vercel ([`vercel.json`](vercel.json) holds the configuration);
  each visitor runs the engine on their own computer and connects to it.
- **Phone:** install the studio from the browser and connect it to your engine over HTTPS (for
  example with Tailscale) using an access token.

Step-by-step instructions: [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Privacy and security

- **Where your data lives:** on the machine that runs the engine (your own computer, or the server
  you host it on). Nothing is stored by us.
- **No telemetry.** No accounts, no analytics, no crash reporting. Voices, samples, recordings and
  generated audio are not sent to any third-party AI provider. They are stored on the machine
  running the engine. If you use an engine hosted on another computer or a server, your audio
  travels to that machine and is stored there. The optional custom LLM endpoint receives text,
  never audio.
- **What goes online, and when:**

  | Connection | When | What is sent |
  | --- | --- | --- |
  | Hugging Face | First use of a model or voice file | The file name (a download request) |
  | Hugging Face model info | You open a model's details | The public model name |
  | GitHub releases | A GPU runtime download you start; update checks only in builds with signed updates (builds from source never check) | A download request |
  | Your custom LLM endpoint | Only if you set one (off by default) | Transcripts to refine, texts to rewrite, and the API key you set (for authentication) |
  | HeyMynah Cloud | Only with `HEYMYNAH_CLOUD_ENABLED=1` and after you click *Log in* | A one-time login code and a generic device label |

- **This computer only, by default.** The engine listens on `127.0.0.1`. Without an access token
  it refuses to start on a network address, accepts connections only from this computer, and
  rejects state-changing requests (POST, PUT, PATCH, DELETE) from websites that are not on the
  allowlist. CORS also limits which websites can read its responses in a browser.
- **Sharing on a network needs a token:** `--host 0.0.0.0 --access-token "a-long-random-string"`.
  In the desktop app, *Allow network access* creates a token for you.
- **Use HTTPS beyond your own network.** Over an untrusted network or the internet, put the
  engine behind HTTPS/TLS (for example a reverse proxy). Never send the access token over plain
  HTTP there.
- **Voice consent:** cloning a voice requires confirming you have permission. This is a
  self-attestation (the app records when you confirmed; it can't verify the voice owner agreed).
  Deleting a voice deletes its samples, takes and cached voice data.
- **Know the limits:** one shared token, no encryption at rest (use BitLocker, FileVault or LUKS),
  and model downloads aren't pinned to fixed versions.

Details, the threat model and known limits: [docs/SECURITY.md](docs/SECURITY.md). Rules for
cloning: [docs/RESPONSIBLE_USE.md](docs/RESPONSIBLE_USE.md).

## API and AI agents

Interactive API docs: **http://127.0.0.1:17493/docs** while the engine runs.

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

With an access token, add `-H "Authorization: Bearer <token>"`. Errors come back as JSON with a
`detail` message and a normal HTTP status (400 bad input, 401 missing token, 403 refused, 404 not
found, 413 too large).

**AI agents (MCP):** add this to your agent's MCP settings. The agent can then call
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

The client id only names the agent; it is not a password. If the engine has an access token,
add it as well:

```json
"headers": {
  "X-HeyMynah-Client-Id": "my-agent",
  "Authorization": "Bearer YOUR_ACCESS_TOKEN"
}
```

Tip: write "Hey Mynah" (two words) in text you want spoken, so engines pronounce it correctly.

## Development

```
app/        the studio (React + TypeScript), shared by web and desktop
web/        web / installable phone app build
tauri/      desktop shell (Rust + Tauri) and installers
backend/    the engine: routes, services, model backends, database, MCP server, tests
docs/       documents, screenshots and the documentation website
scripts/    start scripts, build and release tools
.github/    CI workflows, issue and pull request templates
```

| Part | Checks | Command |
| --- | --- | --- |
| Studio | Biome lint and format, TypeScript, Vitest (102 tests), web build | `bun run ci` |
| Engine | Ruff lint and format, pytest (501 tests, no model downloads) | `just check-python` and `just test` |
| Desktop shell | rustfmt, clippy, cargo test | `cargo fmt --check`, `cargo clippy`, `cargo test` in `tauri/src-tauri` |
| Docs website | Next.js build | `cd docs && bun run build` |

GitHub Actions runs these checks on Ubuntu for every push and pull request. Release builds are
produced for Windows and macOS. Read [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md) before sending a
pull request.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| The engine badge isn't green | Start the engine; check **Settings → General → Server URL** is `http://127.0.0.1:17493` |
| A voice card is faded | The selected model can't use that voice type; pick a matching model |
| The first take is slow | The model is downloading and loading; watch **Models** |
| A take failed | Open it and press **Retry**; check disk space and GPU memory, or use a lighter model |
| *Refusing to listen … without an access token* | You started the engine on a network address; add `--access-token` |
| *403 … only accepts connections from this computer* | Use an access token for other devices |
| *The paging file is too small* (Windows) | Not enough memory for the model; unload other models or enlarge the page file |
| MP3 export fails | Install ffmpeg or set `HEYMYNAH_FFMPEG_DIR` |

More: the [Project Report](docs/PROJECT-REPORT.md#appendix-f-troubleshooting).

## Limitations and roadmap

**Current limitations** (documented, not hidden):
- One shared access token with full access; no user accounts or read-only tokens.
- No encryption at rest; use disk encryption.
- Models are downloaded at their latest revision (not pinned).
- Upload limits are per file, not global quotas.
- Automatic desktop updates are off until a release signing key is configured.
- CI runs on Ubuntu; Windows and macOS are covered by release builds, not automated runtime tests.
  The Docker setup was not tested end to end in this version.
- Hand-tested on Windows (CPU and NVIDIA CUDA). The macOS and Linux desktop apps and the AMD,
  Intel Arc and Apple Silicon back ends are in the code but were not tested on that hardware.

**Ideas for the future** (not promises): per-client tokens, pinned model revisions, dependency
scanning and a Windows/macOS test matrix in CI, subtitle export, speaker separation, batch
generation.

## Contributing

Contributions are welcome under the MIT License. Read [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md),
follow the [Code of Conduct](docs/CODE_OF_CONDUCT.md), and report security problems privately as
described in [docs/SECURITY.md](docs/SECURITY.md).

## Credit and attribution

If you use, copy, change or redistribute HeyMynah, or build a product from it:

1. **Required by the MIT License:** keep the [LICENSE](LICENSE) file and the line
   `Copyright (c) 2026 Senapathi Yaswanth and Iragavarapu Naga Atchuta Neelima`.
2. **Please also credit us visibly:** *"Based on [HeyMynah](https://github.com/senapathiyaswanth/heymynah)
   by Senapathi Yaswanth and Iragavarapu Naga Atchuta Neelima."*
3. **Keep the third-party notices:** [docs/THIRD_PARTY_NOTICES.md](docs/THIRD_PARTY_NOTICES.md).
4. **Check model licenses:** OmniVoice weights are for non-commercial use only. HumeAI TADA uses the
   Llama 3.2 Community License, which allows commercial use under its terms ("Built with Llama"
   credit, Meta's acceptable use policy, and a separate license above 700 million monthly users).
   `HEYMYNAH_COMMERCIAL=1` hides OmniVoice and, as a conservative default, TADA.

## License, third-party notices and authors

[MIT](LICENSE) © 2026 Senapathi Yaswanth and Iragavarapu Naga Atchuta Neelima. Third-party code
and models keep their own licenses; see [docs/THIRD_PARTY_NOTICES.md](docs/THIRD_PARTY_NOTICES.md).
Version history: [CHANGELOG.md](CHANGELOG.md).

| Author | GitHub |
| --- | --- |
| **Senapathi Yaswanth**, co-founder | [@senapathiyaswanth](https://github.com/senapathiyaswanth) |
| **Iragavarapu Naga Atchuta Neelima**, co-founder | [@iragavarapunagaatchutaneelima](https://github.com/iragavarapunagaatchutaneelima) |

HeyMynah builds on the work of the open-source projects and model authors listed in the
third-party notices: thank you.
