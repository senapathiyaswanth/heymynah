# HeyMynah — Project Report

**AI that listens, understands, and speaks.**

| | |
| --- | --- |
| Project | HeyMynah, a local-first AI voice studio |
| Version | 1.0.0 |
| Authors | Senapathi Yaswanth and Iragavarapu Naga Atchuta Neelima |
| License | MIT (free and open source) |
| Repository | https://github.com/senapathiyaswanth/heymynah |
| Runs on | Windows, macOS and Linux (engine and web studio), Windows and macOS desktop releases, phones (installable web app), Docker |

---

## How to read this report

This report is written for two kinds of readers at once.

- **In simple words** paragraphs explain each idea with everyday examples. A school student
  should be able to follow them.
- **Technically** paragraphs describe the real implementation: the architecture, protocols,
  data structures, algorithms and the trade-offs behind them. They are meant for engineers,
  researchers and postgraduate readers.

Every statement describes code that exists in this repository. Things that are only planned
are labelled as plans, and limits are listed openly in [chapter 23](#23-limitations-and-future-work).
Numbers in this report (tests, endpoints, models) were measured on the current code.

## Contents

1. [Introduction](#1-introduction)
2. [Existing systems and the proposed system](#2-existing-systems-and-the-proposed-system)
3. [System requirements](#3-system-requirements)
4. [Technology stack](#4-technology-stack)
5. [Screen-by-screen guide](#5-screen-by-screen-guide)
6. [System architecture](#6-system-architecture)
7. [Methodology](#7-methodology)
8. [Text-to-speech workflow](#8-text-to-speech-workflow)
9. [Voice cloning workflow](#9-voice-cloning-workflow)
10. [Speech-to-text and dictation workflow](#10-speech-to-text-and-dictation-workflow)
11. [Voice design, personalities and multi-voice stories](#11-voice-design-personalities-and-multi-voice-stories)
12. [AI and machine-learning models](#12-ai-and-machine-learning-models)
13. [Engine (backend) architecture](#13-engine-backend-architecture)
14. [Studio (frontend) architecture](#14-studio-frontend-architecture)
15. [Desktop application architecture](#15-desktop-application-architecture)
16. [Database and storage](#16-database-and-storage)
17. [API and MCP integration](#17-api-and-mcp-integration)
18. [Security and privacy](#18-security-and-privacy)
19. [Data flow and external connections](#19-data-flow-and-external-connections)
20. [Testing and quality assurance](#20-testing-and-quality-assurance)
21. [Build, packaging and deployment](#21-build-packaging-and-deployment)
22. [Results and discussion](#22-results-and-discussion)
23. [Limitations and future work](#23-limitations-and-future-work)
24. [Responsible use](#24-responsible-use)
25. [Conclusion](#25-conclusion)
26. [Team](#26-team)
- Appendices:
  - [A: Repository structure](#appendix-a-repository-structure)
  - [B: Environment variables and options](#appendix-b-environment-variables-and-options)
  - [C: API reference](#appendix-c-api-reference)
  - [D: Models and licenses](#appendix-d-models-and-licenses)
  - [E: Configuration examples](#appendix-e-configuration-examples)
  - [F: Troubleshooting](#appendix-f-troubleshooting)
  - [G: Glossary](#appendix-g-glossary)
  - [H: References](#appendix-h-references)
  - [I: License, credit and third-party notices](#appendix-i-license-credit-and-third-party-notices)

---

## 1. Introduction

### 1.1 Overview

**In simple words:** HeyMynah is a computer program that can read text out loud in many voices,
copy a person's voice from a short recording, and write down what people say. It is like having
a recording studio, a voice actor and a typist inside your own computer.

**Technically:** HeyMynah is a local-first AI voice studio made of three parts:
- a Python **engine** that runs the speech and language models and exposes an HTTP API;
- a React **studio** that is the user interface;
- a Rust/Tauri **desktop shell** that packages the studio and the engine into one native app.

It integrates nine text-to-speech (TTS) engines, OpenAI's Whisper for speech-to-text (STT), and
small Qwen3 language models for transcript clean-up and "personalities". Other programs and AI
agents use it through a REST API, an OpenAI-compatible endpoint and an MCP server.

### 1.2 Background

Neural text-to-speech has improved quickly: modern models can produce natural speech and imitate
a voice from a few seconds of reference audio ("zero-shot voice cloning"). Most products that
offer this run in the cloud. Open-weight models (models whose trained weights are published),
such as Qwen3-TTS, Chatterbox, Kokoro and Whisper, make it possible to run the same kind of
technology on a personal computer, especially one with a GPU.

### 1.3 Problem statement

**In simple words:** to use most AI voice tools you have to send your voice and your words to a
company's computer, pay for it, and be online.

**Technically:** cloud voice services require uploading biometric data (voice recordings) and
text to a third party, usually charge per character or per month, depend on network
availability, and tie the user to one vendor's models and terms. Open models exist, but each
has its own installation, API and hardware needs, so using several of them is hard for
non-experts.

### 1.4 Motivation

- Keep voice recordings and generated audio on hardware the user controls.
- Make several state-of-the-art open models usable through one consistent studio.
- Let developers and AI agents use the same voices through standard interfaces.
- Keep it free and open source, so it can be inspected, improved and reused.

### 1.5 Objectives

1. Text-to-speech with multiple engines, languages and voice types (cloned, preset, designed).
2. Voice cloning from a short sample, with a consent step.
3. Speech-to-text for files and live dictation, with optional clean-up.
4. Production features: a timeline of takes, effects, multi-voice stories and exports.
5. Integration: REST API, OpenAI-compatible endpoint and MCP server.
6. Runs on Windows, macOS and Linux, on GPUs or CPU only.
7. Safe by default: local-only unless the user deliberately shares the engine with a token.

### 1.6 Scope

**Included:**
- the engine;
- the web studio (also installable on phones);
- the desktop app (Windows and macOS releases; Linux builds from source);
- Docker packaging;
- the documentation website.

**Not included:**
- user accounts or multi-user permissions;
- hosted cloud inference;
- training new models (HeyMynah uses existing models; it does not train them).

### 1.7 Intended users and applications

| User | Application |
| --- | --- |
| Content creators | Narration and voice-overs in their own voice |
| Podcasters | Multi-host episodes on the Stories timeline |
| Authors and teachers | Audiobooks (M4B with chapters) and lesson audio |
| Developers | Speech and transcription inside their own apps via the API |
| AI agent users | Coding agents that speak through MCP |
| Accessibility users | Reading text aloud; dictation into any app |
| Privacy-sensitive teams | Voice work that must stay on their own machines |
| Students and researchers | Comparing nine speech engines with one interface |

### 1.8 Expected outcomes

A working, documented and tested application in which the user can install the software,
download a model, create or clone a voice, generate and edit speech, transcribe audio, and
integrate it with other tools, without sending voices or audio to an outside service.

---

## 2. Existing systems and the proposed system

### 2.1 Existing approaches

| Approach | How it works | Limitations |
| --- | --- | --- |
| Cloud voice services | Text and voice samples are uploaded to the provider, which runs the model | Privacy of voice data, recurring cost, needs internet, vendor lock-in |
| Operating-system voices | Built-in system TTS voices | Limited quality, no cloning, few voices |
| Running open models by hand | Install each model's code and call it from scripts | Different setup and API for every model, no interface, hard for non-experts |

### 2.2 The proposed system: HeyMynah

**In simple words:** HeyMynah puts many good voice models behind one friendly studio that runs
on your own machine.

**Technically:**
- **Uniform interface:** every engine is wrapped in a common backend interface
  (`TTSBackend`/`STTBackend` protocols in `backend/backends/`).
- **One request model:** every engine is reached through the same REST and MCP API.
- **Local storage:** results are stored in a local SQLite database and plain audio files.
- **Local by default:** the engine listens on `127.0.0.1`; sharing it requires an access token.

### 2.3 Comparison

| Aspect | Cloud voice services | HeyMynah |
| --- | --- | --- |
| Where voices and audio are processed | Provider's servers | The machine that runs the engine |
| Cost | Subscription or per character | Free (MIT); you provide the hardware |
| Works offline | No | Yes, after models are downloaded |
| Choice of models | One vendor | Nine TTS engines, five Whisper sizes |
| Interfaces | Vendor API | REST, OpenAI-compatible, MCP |
| Accounts | Required | None |

### 2.4 Trade-offs

- **Hardware:** the user needs enough memory and disk; a GPU makes generation much faster.
- **Downloads:** models are large (0.3–8.3 GB each).
- **Maintenance:** the user, not a provider, keeps the software and models up to date.
- **Quality and licensing:** these vary by model, so HeyMynah shows each model's license.

---

## 3. System requirements

### 3.1 Functional requirements

| # | The system shall… |
| --- | --- |
| F1 | Generate speech from text with a chosen engine, voice and language |
| F2 | Create voices by cloning (with a consent attestation), from presets, or from a description |
| F3 | Keep every generated take with replay, favourite, retry, regenerate, versions and export |
| F4 | Apply effect chains and save them as presets |
| F5 | Build multi-voice stories on a multi-track timeline and export them as one file |
| F6 | Transcribe uploaded or recorded audio, optionally refine the transcript |
| F7 | Offer global push-to-talk dictation in the desktop app |
| F8 | Download, load, unload and delete models |
| F9 | Expose a REST API, an OpenAI-compatible speech endpoint and an MCP server |
| F10 | Provide 9 interface languages and 18 themes |

### 3.2 Non-functional requirements

| # | Requirement | How it is met |
| --- | --- | --- |
| N1 | Privacy | Local storage, no telemetry, local-only by default |
| N2 | Security | Token for remote use, Host/Origin checks, upload limits, minimal desktop permissions ([chapter 18](#18-security-and-privacy)) |
| N3 | Portability | Windows, macOS, Linux; CUDA, ROCm, Intel Arc, MLX or CPU |
| N4 | Reliability | One generation at a time (serial queue), retry of failed takes, cancel |
| N5 | Maintainability | Layered engine (routes, services, backends), typed studio, automated tests |
| N6 | Accessibility | Keyboard-reachable components (Radix UI), labelled controls, light and dark themes |
| N7 | Openness | MIT license, documented API (OpenAPI) |

### 3.3 Hardware

| | Minimum | Recommended |
| --- | --- | --- |
| Memory | 8 GB RAM | 16 GB RAM or more |
| Disk | 5 GB free (one small engine) | 50 GB+ for every engine |
| Processor / GPU | A modern multi-core CPU | An NVIDIA GPU with CUDA; AMD (ROCm), Intel Arc (XPU) and Apple Silicon (MLX) are also supported |

These figures come from the project's installation guide. Generation speed was not benchmarked
for this report, so no speed figures are claimed.

### 3.4 Software

| Need | Version / note |
| --- | --- |
| Python | 3.12 |
| Bun | Package manager and script runner for the studio |
| Rust | For building the desktop app |
| Tauri prerequisites | Platform libraries for the desktop app (WebView2 on Windows, WebKit on Linux) |
| ffmpeg | Optional; MP3/M4B export |
| just | Optional; one-word setup and build commands |
| Docker | Optional; container deployment |

### 3.5 Operating systems

| Component | Windows | macOS | Linux |
| --- | --- | --- | --- |
| Engine from source | Yes | Yes (MLX on Apple Silicon) | Yes |
| Web studio | Yes | Yes | Yes |
| Desktop release builds | Yes | Yes (Apple Silicon and Intel) | Build from source |
| Docker image | Via Docker Desktop | Via Docker Desktop | Yes |

### 3.6 Network

- **Required only for:** the initial model downloads (Hugging Face) and optional GPU runtime
  downloads.
- **After that:** the studio and engine work offline.
- **Sharing:** other devices can use the engine only with an access token.

### 3.7 Performance and hardware tips

- **First use of a model is slower:** it downloads and loads once, and is cached afterwards.
- **No GPU?** Use **Kokoro** or **LuxTTS**; both are small models that suit a CPU.
- **Little GPU memory?** Use the 0.6B Qwen models, Kokoro or LuxTTS. Unload models you aren't
  using in **Models**.
- **Long text:** a lower *auto-chunking limit* (for example 400–600) can improve quality; a
  longer *crossfade* smooths the joins.
- **Disk space:** keep only the engines you use; delete others from **Models**.
- **Apple Silicon:** Qwen3-TTS and Whisper use MLX automatically for speed.

---

## 4. Technology stack

For each technology: what it is, where HeyMynah uses it, and why.

### 4.1 Programming languages

| Language | Where | Why |
| --- | --- | --- |
| Python 3.12 | `backend/` (engine) | The AI/ML ecosystem (PyTorch, Transformers) is Python-first |
| TypeScript | `app/`, `web/`, `tauri/src/`, `docs/` | Typed JavaScript catches mistakes before runtime |
| Rust | `tauri/src-tauri/` | Small, fast, memory-safe native shell; required by Tauri |

### 4.2 Engine (backend)

| Technology | Purpose in HeyMynah | Notes and trade-offs |
| --- | --- | --- |
| **FastAPI** | HTTP API framework; generates the OpenAPI schema and `/docs` | Async, typed; very common in ML services |
| **Uvicorn** | ASGI web server that runs the FastAPI app | Standard for FastAPI |
| **Pydantic v2** | Request and response models with validation | Invalid input is rejected before any work starts |
| **SQLAlchemy 2 + SQLite** | Local database `heymynah.db` | Zero-setup, single file; not meant for many simultaneous writers |
| **PyTorch** | Runs most models on CUDA, ROCm, Intel XPU or CPU | Large install; GPU builds are platform-specific |
| **Transformers / huggingface_hub** | Loads Whisper, Qwen3 and other models; downloads weights | Held at 4.57.x because several engines depend on its internals |
| **MLX** (Apple Silicon) | Apple-optimised versions of Qwen3-TTS, Chatterbox, Whisper and Qwen3 | Only on Apple Silicon Macs |
| **librosa, soundfile, NumPy** | Load, resample, analyse and save audio | NumPy is held below 2.0 for compatibility |
| **Pedalboard** | Audio effects (pitch, reverb, delay, chorus, compressor, filters, gain) | Fast native effects |
| **ffmpeg** (external) | Transcoding uploads, MP3 and M4B export | Called with fixed argument lists, never through a shell |
| **FastMCP** | The Model Context Protocol server at `/mcp` | Streamable HTTP transport |
| **httpx** | Outgoing HTTP for the optional custom LLM endpoint, GPU runtime downloads and cloud login | Only used for the opt-in features listed in [chapter 19](#19-data-flow-and-external-connections) |
| **PyInstaller** | Packs the engine into stand-alone executables for the desktop app | Large binaries (the CPU engine is about 0.5 GB) |

### 4.3 Studio (frontend)

| Technology | Purpose in HeyMynah |
| --- | --- |
| **React 18** | Component-based user interface |
| **Vite** | Development server and production bundler |
| **Tailwind CSS** | Utility-first styling; themes are CSS variables |
| **Radix UI** | Accessible primitives: dialogs, menus, selects, sliders, tabs, toasts |
| **TanStack Query** | Fetching and caching engine data (profiles, history, models) |
| **TanStack Router** | Page routing (`/`, `/voices`, `/stories`, `/captures`, `/effects`, `/models`, `/settings/...`) |
| **Zustand** | Small app-state stores (server, player, generation, stories, effects, UI, logs) |
| **react-hook-form + zod** | Forms with validation (for example Create Voice) |
| **i18next** | 9 interface languages |
| **wavesurfer.js** | Waveform display and playback |
| **dnd-kit** | Drag and drop on the stories timeline and lists |
| **framer-motion / motion** | Animations |
| **lucide-react** | Icons |
| **Fontsource** | Fonts (Fraunces, Manrope, Plus Jakarta Sans, Space Grotesk, JetBrains Mono) bundled and served by the application itself, not requested from a third-party font service |

### 4.4 Desktop

| Technology | Purpose |
| --- | --- |
| **Tauri 2** | Native window using the system web view; much smaller than bundling a browser |
| Tauri plugins | `dialog` (open/save dialogs), `fs` (writing exported files), `shell` (starting the engine, opening web links), `updater`, `process` |
| Rust modules | Global hotkey monitor, audio capture, clipboard and synthetic paste for dictation, focus tracking, speech-event monitor |
| **reqwest** | The shell's own health checks and shutdown requests to the local engine |

### 4.5 Web, documentation and tooling

| Technology | Purpose |
| --- | --- |
| Progressive web app (`web/`) | Installable studio for phones and tablets; a service worker caches only the app's own files |
| Vercel configuration (`vercel.json`) | Static hosting of the studio with a strict Content-Security-Policy |
| **Next.js + Fumadocs + MDX** | The documentation website (`docs/`), including API pages generated from OpenAPI |
| **Bun** | Installs JavaScript packages and runs scripts |
| **just** | Cross-platform task runner (`just setup`, `just dev`, `just build`, `just test`) |
| **Biome** | Lint and format for TypeScript/JSON |
| **Ruff** | Lint and format for Python |
| **pytest** (+ pytest-asyncio) | Engine tests |
| **Vitest** | Studio unit tests |
| **cargo, rustfmt, clippy** | Rust build, format and lint |
| **GitHub Actions** | CI on every push and pull request; release and Docker publishing workflows |
| **Docker** | CPU image and an AMD ROCm overlay |

## 5. Screen-by-screen guide

The top bar is the same on every screen:

- **HeyMynah logo:** returns to Speak.
- **Section tabs:** Speak, Voices, Stories, Listen, Effects and Models.
- **Engine badge:** the green dot means the engine is connected. The label shows what it runs on
  (for example *Engine · CUDA*). Clicking it opens Settings.
- **Palette button:** opens the theme picker.
- **Sliders button:** opens Settings.

### 5.1 Speak — make speech from text

![Speak screen](screenshots/01-speak.webp)

**What you see**

1. **"What should HeyMynah say?"**: the page title, with **Import Voice** (load a voice file
   someone shared) and **Create Voice** buttons.
2. **Voices:** a row of voice cards. Each card shows the name, a short description, its
   language and engine. The small icons export, edit or delete the voice. The selected card has
   a blue border. Cards that the chosen model can't use are faded out.
3. **The text box:** type what you want spoken. The blue **arrow** starts the generation.
4. **Three menus under the text box:**
   - **Language:** the language of the text.
   - **Voice engine and model:** for example *Kokoro 82M* or *Qwen3-TTS 1.7B*.
   - **Effects:** apply a preset like *Radio* to the result.
5. **Timeline (right side):** every take, newest first. Each row shows the voice, language,
   model, length and age.
   - Click the wave icon to play it. The text is shown next to it.
   - The **star** marks a favorite.
   - The **⋯** menu offers Play, Export Audio (WAV or MP3), Export Package, Apply Effects,
     Regenerate and Delete.

**How to use it**

1. Pick a model in the middle menu.
2. Click a voice card that the model supports.
3. Type your text and press the arrow.
4. The take appears at the top of the timeline. It plays automatically if *Autoplay* is on in
   Settings.

**Good to know**

- Long text is split at sentence boundaries into chunks of about 800 characters, and the chunks
  are joined with a 50 ms crossfade. Both values can be changed in **Settings → Generation**.
- A take that failed shows a red *Failed* label with a **Retry** button. **Clear failed**
  removes all failed takes at once.

### 5.2 Voices — your voice library

![Voices screen](screenshots/02-voices.webp)

**What you see**

1. A table of every voice with these columns:
   - **Name** and description
   - **Language**
   - **Generations:** how many takes use the voice
   - **Samples:** how many reference recordings it has
   - **Effects**
   - **Channels:** where its audio is played
2. **Search voices** and **New Voice** at the top.
3. **Details panel (right):** click a voice to edit it here.
   - Edit its name, description and language.
   - Set **default effects**, which are applied to every new take in this voice.
   - **Export profile** saves the voice as a file you can share.
   - **Delete profile** removes it.

**Channels** are named groups of audio output devices. You can send a voice's audio to specific
speakers or headsets.

### 5.3 Create Voice — three ways to make a voice

#### a) Clone from audio

![Create Voice: clone from audio](screenshots/03-create-voice.webp)

1. Choose **Upload** to pick an audio file (WAV, MP3, M4A, OGG, FLAC, AAC, WebM or Opus). Or
   choose **Record** and press **Start Recording**; the maximum is 30 seconds.
2. Type the **Reference Text**: the exact words spoken in the recording. This helps the engine
   learn the voice.
3. Give the voice a **Name**. Optionally add a **Description** and a **Personality** (for example
   *"a cheerful radio host"*); the personality drives the *Compose* button and the in-character
   rewrite option.
4. Choose the **Language**.
5. Tick **"I have permission from the person whose voice this is to clone it."** This is
   required.
6. Press **Create Profile**.

Tips for a good clone:
- Use 10–30 seconds of clear speech from one person.
- Avoid background music and noise.
- Make sure the reference text matches the audio exactly.
- You can add more samples later; this often improves quality.

#### b) Built-in voice

![Create Voice: built-in voice](screenshots/17-builtin-voice.webp)

Pick an **Engine** (for example *Kokoro 82M*) and click one of its ready-made voices (Alloy,
Aoede, Bella, Heart, Jessica and many more). Each voice is labeled with its gender and language.
No recording is needed.

#### c) Describe a voice

![Create Voice: describe a voice](screenshots/18-describe-voice.webp)

Write what the voice should sound like, for example:

> *"A warm, gravelly older man with a slow Scottish lilt and a hint of amusement."*

The **Qwen3-TTS VoiceDesign** engine creates a new voice from that description. Up to 500
characters are allowed.

### 5.4 Stories — multi-voice timeline

![Stories editor](screenshots/04-stories.webp)

**What you see**

1. **Story list (left):** every story, with search and **New Story**.
2. **Script view (center):** the lines of the story in order. Each line shows the voice, the
   language, the start time and the text. Drag the handle to reorder lines; the **⋯** menu
   holds more actions.
3. **Generate in place:** a text box under the script with voice, language, model and effects
   menus. Type a new line, and it is generated and added to the story directly.
4. **Add** inserts existing takes from your timeline. **Export Audio** saves the whole story as
   one file.
5. **Multi-track timeline (bottom):**
   - Each colored block is one line, labeled with its voice.
   - Drag blocks to move them in time, or put them on different tracks to overlap voices.
   - Trim the start and end, split, duplicate, or change the volume.
   - Use the play button, zoom, and the time ruler to navigate.

**Typical uses:** podcasts with two or more hosts, radio plays, audiobooks with character voices,
and dialogues for games.

### 5.5 Listen — recordings and transcripts

![Listen screen](screenshots/05-listen.webp)

**What you see**

1. **Capture list (left):** every recording and dictation, searchable, with date and length.
2. **Player:** the waveform of the selected recording, with play/pause.
3. **Transcript:** the text Whisper heard. Switch between **Raw** and **Refined**; refined text
   is cleaned up by a local language model.
4. **Actions:**
   - **Play as …:** read the transcript aloud in any of your voices.
   - **Copy:** copy the text.
   - **Refine:** run the clean-up.
   - **Export:** save the text or audio.
   - **Delete:** remove the capture.
5. **Configure** (top right): choose the transcription and refinement models.

In the example above, a generated clip saying *"Introducing Hey Mynah, the studio that listens,
understands, and speaks"* was uploaded. Whisper Turbo transcribed it back correctly.

### 5.6 Effects — sound presets

![Effects screen](screenshots/06-effects.webp)

**What you see**

1. **Presets (left):** four built-in presets:
   - **Robotic:** a metallic flanger.
   - **Radio:** an AM-radio sound: band-pass filter and compression.
   - **Echo Chamber:** spacious reverb with a trailing echo.
   - **Deep Voice:** lower pitch with added warmth.

   Your own presets appear here too. **New Preset** creates one.
2. **Effect chain (right):** the effects in the selected preset, in order. For example, *Radio*
   is High-Pass Filter → Low-Pass Filter → Compressor → Gain.
   - Expand an effect to change its settings.
   - Drag effects to reorder them, or delete them.
   - **Add effect** appends a new one.
3. **Preview:** pick a take and press **Preview** to hear the effect without saving anything.
   **Save as Custom** stores your changes as a new preset.

Available effects: pitch shift, reverb, delay, chorus/flanger, compressor, high-pass filter,
low-pass filter and gain. Applying effects to a take creates a new **version**; the original is
always kept.

### 5.7 Models — download and manage AI models

![Models screen](screenshots/07-models.webp)

The list is grouped into **Voice generation**, **Transcription** and **Language models**. Each
row shows the model name, a check mark if it is downloaded, and its size on disk. Click a row
to see details and to **download**, **load**, **unload** or **delete** it. Downloads show a
progress bar and can be cancelled.

On Windows and Linux, a CPU-only copy of the engine can also download the **GPU runtime** (CUDA
or ROCm) from here, to speed up generation.

### 5.8 Settings

Settings has seven tabs.

#### General

![Settings: General](screenshots/08-settings.webp)

- **Read the Docs** and **Get Support:** links to the documentation and GitHub issues.
- **Server URL:** the address of the engine (default `http://127.0.0.1:17493`), with an
  *Online* indicator.
- **Access token:** only needed if the engine was started with a token (for example to use it
  from another device).
- **Language:** the interface language (9 languages).
- **Theme:** pick from 18 themes grouped as Vibrant, Glossy, Classy, Professional and Bold.

#### Generation

![Settings: Generation](screenshots/13-settings-generation.webp)

- **Auto-chunking limit** (default 800 characters): how long each chunk of long text can be.
- **Chunk crossfade** (default 50 ms): how smoothly chunks are joined; 0 means a hard cut.
- **Normalize audio:** keeps the volume consistent across takes.
- **Autoplay on generate:** plays each new take automatically.
- **Generations folder:** where audio files are saved, with an **Open** button. (In this
  screenshot the folder row is hidden because it showed a temporary demo path.)

#### Captures (dictation and transcription)

![Settings: Captures](screenshots/14-settings-captures.webp)

- **Global shortcut** (desktop app):
  - Hold **Right Ctrl + Right Shift** (Windows) or **Right ⌘ + Right ⌥** (macOS) to record from
    any app; release it to transcribe.
  - Add **Space** to switch to hands-free toggle mode.
  - Both shortcuts can be changed.
- **Auto-paste into focused text field:** the transcript is typed into the app you were using.
  Your clipboard is saved and restored.
- **Transcription model:** Whisper Base, Small, Medium, Large or Turbo. Turbo is the
  recommended balance of speed and accuracy.
- **Language:** auto-detect, or lock to one language.
- **Refinement:** optionally clean transcripts with a local Qwen3 model (0.6B, 1.7B or 4B):
  - **Smart cleanup:** removes filler words like "um" and "uh", and fixes punctuation and
    capitals.
  - **Remove self-corrections:** keeps only what you finally meant.
  - **Preserve technical terms:** keeps code names and acronyms exactly as spoken.

#### MCP (AI agents)

![Settings: AI agents](screenshots/09-ai-agents.webp)

- **Install into your agent:** ready-to-copy configuration snippets.
  - **HTTP** (recommended): for Cursor, Windsurf, VS Code and other MCP clients.
  - **Stdio** (fallback): uses the `heymynah-mcp` helper that ships with the desktop app.
- **Default voice:** used when an agent asks to speak without naming a voice.
- **Per-agent bindings:** give each agent its own voice, engine and personality. HeyMynah
  recognises each agent by its client ID.
- **Available tools:** `heymynah_speak`, `heymynah_transcribe`, `heymynah_list_captures` and
  `heymynah_list_profiles`.

#### Changelog

Shows what changed in each version. It is read from `CHANGELOG.md`.

#### Privacy

![Settings: Privacy](screenshots/15-settings-privacy.webp)

- Explains in plain words what is stored and where (on your own machine), and the few things
  that go online: model downloads, update checks (only in builds with signed updates), and the
  optional custom LLM endpoint.
- Lists every model's license, so you know what you can do with generated audio.

#### About

![Settings: About](screenshots/16-settings-about.webp)

Shows the version (v1.0.0), the tagline, the creators (Senapathi Yaswanth and Iragavarapu Naga
Atchuta Neelima), a GitHub link and the license (MIT).

### 5.9 Themes

![Theme picker](screenshots/10-themes.webp)

The palette button in the top bar opens the theme picker. There are 18 themes in five groups:

| Group | Themes |
| --- | --- |
| Vibrant | Nebula, Sunset, Tropic, Evergreen |
| Glossy | Liquid Glass, Aurora, Rose Quartz |
| Classy | Graphite, Ivory, **Porcelain Blue** (default), Monochrome Print |
| Professional | Slate, Daylight, Sandstone |
| Bold | Synthwave, Acid, Terminal, Bubblegum |

Light themes are marked *LIGHT*. All screenshots in this report use **Porcelain Blue**, which
is white with cobalt blue.

### 5.10 Phone layout

<img src="screenshots/11-mobile.webp" alt="HeyMynah on a phone" width="300" />

On phones the same studio adapts automatically:
- The section tabs move to a **bottom dock** (Speak, Voices, Stories, More).
- A large **microphone button** sits in the middle of the dock.
- Voice cards scroll sideways.

Install it from the browser menu with *Add to Home Screen* (iOS) or *Install app* (Android).
Tablets get the desktop-style top bar.

### 5.11 Interactive API documentation

![API docs](screenshots/12-api-docs.webp)

While the engine runs, **http://127.0.0.1:17493/docs** shows every API endpoint, grouped by
area. You can try each one directly in the browser. The raw schema is at `/openapi.json`. To
hide this page on a shared engine, start it with `--no-docs`.

### 5.12 Step-by-step tutorials

#### 5.12.1 Your first take in two minutes

1. Start HeyMynah (see the [README](../README.md#installation)).
2. Open **Models**, click **Kokoro 82M** and press **Download** (0.3 GB).
3. Open **Voices** → **New Voice** → **Built-in voice**.
4. Choose *Kokoro 82M*, pick **Heart**, name it *Ava* and press **Create Profile**.
5. Go to **Speak**, choose *Kokoro 82M* in the model menu, and click the **Ava** card.
6. Type: *"Hello! This voice was made on my own computer."* and press the **arrow**.
7. Your take appears on the timeline. Press play, star it, or export it from the **⋯** menu.

#### 5.12.2 Clone your own voice

1. Record 10–30 seconds of yourself reading a paragraph in a quiet room.
2. **Create Voice** → **Clone from audio** → **Upload** the file, or **Record** directly.
3. Type exactly what you said into **Reference Text**.
4. Name the voice, tick the permission box and press **Create Profile**.
5. On **Speak**, choose a cloning model (for example *Qwen3-TTS 1.7B* or *Chatterbox*), select
   your voice and generate.
6. If the result doesn't sound right, add a second sample in **Voices**, or try another cloning
   engine.

#### 5.12.3 Build a two-host podcast

1. Create two voices, for example *Mira* and *Kai*.
2. **Stories** → **New Story** → name it *"Episode 1"*.
3. In the box under the script, choose *Mira* and type her first line; it is generated and added
   to the story.
4. Switch to *Kai* and type his reply. Repeat for the whole conversation.
5. On the timeline, drag lines to adjust the timing, trim pauses, and lower the volume of any
   line that is too loud.
6. Press **Export Audio** to save the episode as one file.

#### 5.12.4 Transcribe a meeting recording

1. **Models** → download **Whisper Turbo**.
2. **Listen** → upload the recording.
3. Read the transcript.
   - Press **Refine** to clean it up (this needs a Qwen3 model).
   - Use **Copy** or **Export** to take the text with you.
4. Optional: **Play as …** reads the transcript aloud in any voice.

#### 5.12.5 Dictate into any app (desktop app)

1. **Settings → Captures**: turn on **Global shortcut** and **Auto-paste**.
2. Click into any text field in any app (email, chat, document).
3. Hold **Right Ctrl + Right Shift** (Windows) or **Right ⌘ + Right ⌥** (macOS), speak, then
   release.
4. The text is typed in for you. It is also saved under **Listen**.

#### 5.12.6 Apply an effect to a take

1. On the Speak timeline, open a take's **⋯** menu → **Apply Effects**. Or choose an effect preset in
   the **Effects** menu before generating.
2. Pick a preset such as **Radio** or **Deep Voice**, and preview it.
3. Apply it. A new **version** of the take is created; the original stays available.

#### 5.12.7 Let an AI coding agent speak

1. **Settings → MCP** → copy the **HTTP** snippet.
2. Paste it into your agent's MCP settings (Cursor, Windsurf, VS Code or similar).
3. Ask the agent to "say *build finished* using HeyMynah". The agent calls `heymynah_speak`.
4. Optional: in **Settings → MCP**, bind the agent's client ID to a specific voice.

#### 5.12.8 Use HeyMynah from your own code

```bash
curl -X POST http://127.0.0.1:17493/speak \
  -H "Content-Type: application/json" \
  -d '{"text": "Your report is ready.", "profile": "Ava"}'
```

Or use any OpenAI SDK by pointing it at HeyMynah:

```python
from openai import OpenAI

client = OpenAI(base_url="http://127.0.0.1:17493/v1", api_key="not-needed")
audio = client.audio.speech.create(model="kokoro", voice="Ava", input="Hello from HeyMynah")
audio.write_to_file("hello.mp3")
```

---

## 6. System architecture

### 6.1 The big picture

**In simple words:** think of a restaurant. The **studio** is the dining room where you order.
The **engine** is the kitchen where the food (the speech) is made. The **desktop shell** is the
building that holds both and opens and closes the kitchen. Other programs can also phone in
orders (the API).

```mermaid
flowchart LR
  subgraph Screen["On your screen"]
    Studio["Studio<br/>React app in a browser,<br/>the desktop window or a phone"]
  end
  subgraph DesktopShell["Desktop app only"]
    Shell["Desktop shell<br/>Rust + Tauri 2"]
  end
  subgraph EngineBox["Engine: Python, port 17493"]
    MW["Middleware<br/>access, host, origin, rate limit, CORS"]
    Routes["Routes<br/>21 modules"]
    Services["Services<br/>19 modules"]
    Queue["Serial generation queue"]
    Backends["Model backends<br/>TTS, Whisper, Qwen3"]
    DB[("SQLite<br/>heymynah.db")]
    Files[("Audio files<br/>data folder")]
    MCP["MCP server /mcp"]
  end
  HF[("Hugging Face")]
  Agents["Scripts, apps,<br/>AI agents"]

  Studio -->|HTTP JSON, SSE| MW
  Agents -->|REST, /v1, MCP| MW
  Shell -->|start, health, shutdown| MW
  Shell --- Studio
  MW --> Routes --> Services
  MW --> MCP --> Services
  Services --> Queue --> Backends
  Services --> DB
  Services --> Files
  Backends -.->|first use| HF
```

**Technically:**
- The engine is an ASGI application: FastAPI served by Uvicorn.
- **Middleware** checks every request, in a fixed order (see [13.3](#133-request-lifecycle-and-middleware)).
- **Route modules** turn HTTP requests into calls to **services**, which hold the logic.
- **Backends** wrap each model behind a common protocol.
- Generation jobs go through a **serial queue**, so only one TTS inference uses the GPU at a time.
- **Data:** structured data lives in SQLite; audio lives as files in the data folder.
- **The studio** talks to the engine only over HTTP: JSON requests, plus Server-Sent Events (SSE)
  for live status.
- **The desktop shell** is a separate native process. It starts the engine as a child process
  and hosts the studio in a system web view.

### 6.2 Engine layers

```mermaid
flowchart TB
  A["HTTP request"] --> B["Middleware stack"]
  B --> C["Route function<br/>validates input with Pydantic"]
  C --> D["Service<br/>business logic"]
  D --> E["Database session<br/>SQLAlchemy"]
  D --> F["Task queue<br/>one generation at a time"]
  F --> G["Backend<br/>TTSBackend / STTBackend / LLM"]
  G --> H["Model<br/>PyTorch or MLX"]
  D --> I["Audio utilities<br/>load, clean, effects, save"]
```

### 6.3 How the parts talk

| From → to | How | What travels |
| --- | --- | --- |
| Studio → engine | HTTP (`fetch`), JSON | Requests such as "generate", "list voices"; audio files are downloaded as WAV |
| Engine → studio | SSE (`/generate/{id}/status`, `/events/speak`) | Live status of a take; "agent is speaking" events |
| Desktop shell → engine | Starts the engine process; `GET /health`, `POST /shutdown`, `POST /watchdog/disable`; listens to `/events/speak` (SSE) | Lifecycle and health requests, plus "agent is speaking" events. Dictation audio does not go this way: the shell records it and hands it to the studio, which uploads it |
| Desktop shell ↔ studio | Tauri IPC (commands and events) | Start/stop engine, dictation events, file dialogs, folder opening |
| Agents → engine | MCP over Streamable HTTP at `/mcp` | Tool calls (speak, transcribe, list) |
| Scripts → engine | REST or `/v1/audio/speech` | Text in, audio out |

---

## 7. Methodology

### 7.1 Development methodology

**In simple words:** the project was built in steps: decide what it should do, design the
parts, build each part, connect them, test everything, and package it.

**Technically:** the repository does not record a formal process such as Scrum, so none is
claimed. The structure of the code and history shows these phases:

1. **Requirements:** the features in [chapter 3](#3-system-requirements).
2. **Architecture:** a strict separation into engine, studio and desktop shell, connected only
   through HTTP and a typed API. The studio's API types are generated from the engine's OpenAPI
   schema (`bun run generate:api`).
3. **Component development:**
   - the engine in layers (routes, services, backends, utilities);
   - the studio as React components, stores and hooks;
   - the desktop shell as Rust modules.
4. **Model integration:** each model gets a backend class implementing the same protocol, plus
   a `ModelConfig` entry (repository, size, languages, license) in `backend/backends/__init__.py`.
5. **Testing:** automated engine, studio and Rust tests ([chapter 20](#20-testing-and-quality-assurance)),
   plus manual end-to-end checks.
6. **Packaging:** PyInstaller binaries for the engine, Tauri installers for the desktop, and a
   Docker image.
7. **Continuous integration:** GitHub Actions runs all checks on every push.

### 7.2 Runtime methodology (what happens every time)

- Requests are validated before any work starts.
- Heavy work (model loading, generation) runs in the background so the API stays responsive.
- Models are loaded lazily (on first use), kept in memory, and can be unloaded to free memory.
- If a model is already cached, it is loaded with Hugging Face offline mode forced on, so no
  network request is made.
- Every result is stored before it is shown, so nothing is lost if the studio is closed.

---

## 8. Text-to-speech workflow

**In simple words:** you type a sentence and choose a voice. The studio sends it to the engine.
The engine waits its turn, wakes up the right voice model, splits long text into
sentence-sized pieces, speaks each piece, glues the pieces together smoothly, saves the audio
file, and tells the studio it is ready.

```mermaid
flowchart TD
  A["User types text,<br/>picks voice, model, language"] --> B["Studio: POST /generate"]
  B --> C{"Valid request?<br/>profile exists, engine fits voice type"}
  C -- no --> X["400 or 404 with a message"]
  C -- yes --> D["Engine creates a take<br/>status: loading_model"]
  D --> E["Job enters the serial queue"]
  E --> F["Load model if needed<br/>offline if cached, download if not"]
  F --> G{"Personality rewrite on?"}
  G -- yes --> H["Qwen3 rewrites text in character"]
  G -- no --> I["Prepare voice<br/>cloned: voice prompt<br/>preset: voice id<br/>designed: description"]
  H --> I
  I --> J["status: generating<br/>split text at sentence ends,<br/>max 800 characters per chunk"]
  J --> K["Generate each chunk<br/>trim and retry runaway output"]
  K --> L["Join chunks with 50 ms crossfade"]
  L --> M["Normalize volume (setting)"]
  M --> N["Save clean WAV version"]
  N --> O{"Effects chosen?"}
  O -- yes --> P["Apply effect chain,<br/>save processed version"]
  O -- no --> Q["status: completed"]
  P --> Q
  Q --> R["Studio receives status via SSE,<br/>shows the take, optional autoplay"]
```

**Technically:**
- `POST /generate` (`backend/routes/generations.py`) loads the profile and resolves the engine
  (explicit, profile default, or model setting). It checks the voice type against the engine,
  then creates a `generations` row and schedules `run_generation` (`backend/services/generation.py`)
  on the serial queue (`backend/services/task_queue.py`).
- **Voice preparation depends on the voice type:**
  - *cloned:* the backend builds a voice prompt from the samples and caches it as
    `cache/<key>.prompt`, keyed by an MD5 hash of the audio bytes plus the reference text;
    several samples are first joined into one reference;
  - *preset:* the engine's own voice id is used;
  - *designed:* the profile's description is passed to Qwen3-TTS VoiceDesign.
- **Chunking:** `generate_chunked` (`backend/utils/chunked_tts.py`) splits text at sentence
  boundaries up to `max_chunk_chars`. Short text takes a single-shot fast path. Chunks are
  concatenated with a `crossfade_ms` overlap.
- **Per-engine safety:** some engines get output trimming, and some get a "runaway" detector
  that retries a chunk whose output is abnormally long.
- **Modes:** *generate* (full pipeline), *retry* (same seed, no new version) and *regenerate*
  (new seed, new "take-N" version).
- **Cancel:** `POST /generate/{id}/cancel` stops a queued or running job; the take is marked
  failed with "Generation cancelled".
- **Different models, different internals.** Every engine is called through the same
  `generate(text, voice_prompt, language, seed, instruct)` interface, but they work differently
  inside. For example:
  - *Kokoro* uses fixed voice vectors;
  - *Qwen3-TTS* conditions on reference audio and text;
  - *Chatterbox Turbo* understands paralinguistic tags like `[laugh]`;
  - *CustomVoice* accepts an `instruct` style prompt.

---

## 9. Voice cloning workflow

**In simple words:** you give HeyMynah a short recording of a voice and tell it exactly what was
said. It cleans the recording, checks it is long and loud enough, and saves it. When you later
generate speech, the voice model "listens" to that recording to copy the voice.

```mermaid
flowchart TD
  A["User: Create Voice → Clone from audio"] --> B["Tick: I have permission<br/>from the person whose voice this is"]
  B --> C["POST /profiles<br/>voice_type cloned, clone_consent true"]
  C --> D{"Consent given?"}
  D -- no --> X["400: cloning needs consent"]
  D -- yes --> E["Profile saved with clone_consent_at timestamp"]
  E --> F["POST /profiles/{id}/samples<br/>audio file + exact reference text"]
  F --> G["Read in 1 MB chunks, max 50 MB"]
  G --> H["Clean: remove DC offset, trim silence,<br/>cap peaks at 0.95"]
  H --> I{"2–30 s long and not too quiet?"}
  I -- no --> Y["400 with the reason"]
  I -- yes --> J["Save as WAV in profiles/{id}/"]
  J --> K["Later, at generation:<br/>backend computes voice prompt,<br/>caches cache/{key}.prompt"]
  K --> L["Speech in the cloned voice"]
```

**Technically:**
- **Sample checks:** `validate_and_load_reference_audio` (`backend/utils/audio.py`) loads the
  audio at 24 kHz mono and runs `preprocess_reference_audio`. It then rejects clips shorter
  than 2 s, longer than 30 s, or with RMS below 0.01. The studio recommends 10–30 s.
- **Several samples:** they are concatenated into one combined reference,
  `cache/combined_<profile>_<hash>.wav`, and its joined text is saved next to it.
- **Consent attestation:** creating or importing a cloned voice requires `clone_consent: true`.
  The server stores `clone_consent_at`, and exports include it. This records an *assertion* by
  the user. It does **not** independently verify that the voice owner agreed.
- **Deletion:** deleting a voice removes, from the data folder:
  - its samples, avatar, takes and story items;
  - the cached voice prompts ("fingerprints") derived from its samples, on disk and in memory.

  Exported files, backups and copies are outside the app's reach ([18.3](#183-documented-limitations)).

---

## 10. Speech-to-text and dictation workflow

**In simple words:** you give HeyMynah a recording (or talk while holding a shortcut). Whisper
listens and writes down the words. If you like, a small language model then tidies the text:
removes "um", fixes punctuation, and keeps only what you finally meant.

```mermaid
flowchart TD
  A["Upload a file in Listen,<br/>POST /transcribe or /captures"] --> C["Read in chunks, max 100 MB"]
  B["Desktop dictation:<br/>hold the shortcut, speak, release"] --> C
  C --> D["Decode; transcode formats the<br/>decoder can't read via ffmpeg"]
  D --> E["Whisper model<br/>base, small, medium, large, turbo"]
  E --> F["Long audio: sequential 30 s windows"]
  F --> G["Raw transcript"]
  G --> H{"Refinement on?"}
  H -- yes --> I["Qwen3 cleans the text:<br/>smart cleanup, self-corrections,<br/>keep technical terms"]
  H -- no --> J["Save capture:<br/>audio + raw (+ refined) text"]
  I --> J
  J --> K["Desktop: auto-paste into the focused app<br/>clipboard saved and restored"]
  J --> L["Listen: copy, export, Play as any voice"]
```

**Technically:**
- **Whisper:** runs through Transformers (`WhisperForConditionalGeneration`) on PyTorch, or an
  MLX version on Apple Silicon. Audio longer than Whisper's 30-second window uses sequential
  long-form decoding.
- **Refinement:** `backend/services/refinement.py` builds a system prompt from three toggles and
  runs the local Qwen3 model (or the user's custom LLM endpoint, if one is configured).
- **Dictation pipeline:**
  - the desktop shell's Rust hotkey monitor detects the chord;
  - its audio-capture module records;
  - the studio uploads the recording to the engine (`POST /captures`), which transcribes it;
  - the shell pastes the text using synthetic key presses, saving and restoring the clipboard.
- **Dictation shortcuts:**
  - push-to-talk: Right Ctrl + Right Shift on Windows, Right ⌘ + Right ⌥ on macOS;
  - adding Space switches to hands-free toggle mode.

---

## 11. Voice design, personalities and multi-voice stories

### 11.1 Voice design

**In simple words:** instead of recording a voice, you describe it ("a calm older man with a deep
voice"), and the model invents a voice that matches.

**Technically:** a profile with `voice_type: designed` stores `design_prompt` (up to 2,000
characters; the studio limits input to 500). Only the Qwen3-TTS VoiceDesign engine accepts it.
The description is passed to the model at every generation, rather than a reference recording.

```mermaid
flowchart TD
    A["Create Voice → Design:<br/>type a description"] --> B["POST /profiles<br/>voice_type = designed, design_prompt"]
    B --> C{"Description present?"}
    C -- no --> X["Request rejected"]
    C -- yes --> D["Profile saved<br/>default engine: Qwen3-TTS VoiceDesign"]
    D --> E["Generate with this voice"]
    E --> F{"Engine supports<br/>designed voices?"}
    F -- no --> X
    F -- yes --> G["Description + optional per-take instruction<br/>joined into one instruction"]
    G --> H["Qwen3-TTS VoiceDesign creates the speech"]
    H --> I["Same post-processing and saving<br/>as any other take (chapter 8)"]
```

**In simple words:** the description is the voice's "recipe". It is saved once, and every time
you make a take the model cooks a fresh voice from that recipe.

**Technically:** `validate_profile_engine` (in `backend/services/profiles.py`) allows a designed
profile only on engines in `DESIGN_ENGINES`. Inside `qwen_voice_design_backend.py`, a per-request
`instruct` is appended to the stored `design_prompt` rather than replacing it. Because no
reference audio is involved, no voice-prompt cache file is created for a designed voice.

### 11.2 Personalities

A profile can have a `personality` text ("a cheerful radio host"). The local Qwen3 model then:
- **composes** a new line in character (`POST /profiles/{id}/compose`, temperature 0.9), or
- **rewrites** your text in character before it is spoken (`personality: true` on `/generate` or
  `/speak`, temperature 0.3).

### 11.3 Multi-voice stories

**In simple words:** a story is like a music-editing timeline. Each line is a coloured block
spoken by one voice; you move, trim and overlap blocks, then export the whole thing as one file.

```mermaid
flowchart LR
  A["Create story"] --> B["Add lines:<br/>existing takes or new text in a chosen voice"]
  B --> C["Arrange on tracks:<br/>move, trim, split, duplicate, volume"]
  C --> D["Pick a version per line<br/>clean or with effects"]
  D --> E["Export: GET /stories/{id}/export-audio"]
  E --> F["WAV, MP3 or M4B audiobook with chapters"]
```

**Technically:**
- **Story items:** each row in `story_items` links to a take (`generation_id`) and optionally a
  specific version. It also stores `start_time_ms`, `track`, `trim_start_ms`, `trim_end_ms` and
  `volume`.
- **Export:** mixes all items onto one timeline and encodes:
  - WAV (default);
  - MP3 (needs ffmpeg);
  - M4B (needs ffmpeg), with one chapter per item titled from its text.

---

## 12. AI and machine-learning models

**In simple words:** a "model" is a large file of numbers learned from lots of examples. HeyMynah
uses three kinds:
- **voice models** that turn text into speech;
- **listening models** that turn speech into text;
- **small language models** that rewrite text.

**Technically:** models are described by `ModelConfig` entries in `backend/backends/__init__.py`
and downloaded from Hugging Face on first use. Architectures are described below only where the
model's publisher documents them. HeyMynah does not modify or retrain any model.

### 12.1 Text-to-speech models

| Model | Developer / source repository | Voice types | Languages | Notes | License |
| --- | --- | --- | --- | --- | --- |
| Qwen3-TTS 1.7B / 0.6B Base | Qwen team (Alibaba), `Qwen/Qwen3-TTS-12Hz-*-Base` (MLX: `mlx-community/...-bf16`) | Cloned | 10 | High-quality multilingual cloning | Apache-2.0 |
| Qwen3-TTS CustomVoice 1.7B / 0.6B | Qwen team, `Qwen/Qwen3-TTS-12Hz-*-CustomVoice` | Preset (9) | 10 | Accepts a natural-language `instruct` for tone, emotion and pace | Apache-2.0 |
| Qwen3-TTS VoiceDesign 1.7B | Qwen team, `Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign` | Designed | 10 | Voice from a written description | Apache-2.0 |
| Chatterbox (multilingual) | Resemble AI, `ResembleAI/chatterbox` (MLX variant available) | Cloned | 23 | Widest language coverage for cloning | MIT |
| Chatterbox Turbo | Resemble AI, `ResembleAI/chatterbox-turbo` | Cloned | English | Paralinguistic tags such as `[laugh]` | MIT |
| LuxTTS | `YatharthS/LuxTTS` | Cloned | English | Lightweight; 48 kHz output | Apache-2.0 |
| HumeAI TADA 1B | Hume AI, `HumeAI/tada-1b` | Cloned | English | Expressive, long coherent speech; about 4 GB | Llama 3.2 Community License |
| HumeAI TADA 3B Multilingual | Hume AI, `HumeAI/tada-3b-ml` | Cloned | 10 (en, ar, zh, de, es, fr, it, ja, pl, pt) | Expressive, long coherent speech; about 8 GB | Llama 3.2 Community License |
| Kokoro 82M | hexgrad, `hexgrad/Kokoro-82M` | Preset (50+) | 8 | 82 million parameters, the smallest model here | Apache-2.0 |
| OmniVoice | k2-fsa, `k2-fsa/OmniVoice` | Cloned | 23 | Multilingual cloning; weights CC-BY-NC | Non-commercial |

### 12.2 Speech-to-text models

| Model | Source repository | Size on disk |
| --- | --- | --- |
| Whisper Base / Small / Medium | `openai/whisper-base`, `-small`, `-medium` | 0.3 GB (Base) |
| Whisper Large | `openai/whisper-large-v3` | — |
| Whisper Turbo | `openai/whisper-large-v3-turbo` | 1.5 GB |

Whisper, from OpenAI, is a published encoder–decoder transformer trained for multilingual
speech recognition ([paper](https://arxiv.org/abs/2212.04356)). Two licenses apply to different
things: OpenAI's original Whisper source code ([github.com/openai/whisper](https://github.com/openai/whisper))
is MIT, and the model weights HeyMynah downloads (the `openai/whisper-*` repositories on
Hugging Face) are published under Apache-2.0. HeyMynah runs the weights through Transformers (or
mlx-audio on Apple Silicon); it does not use OpenAI's source code.

### 12.3 Language models

| Model | Source repository | Used for |
| --- | --- | --- |
| Qwen3 0.6B / 1.7B / 4B | `Qwen/Qwen3-*` (MLX: `mlx-community/Qwen3-*-4bit`) | Transcript refinement, personality compose and rewrite, `/llm/generate` |

### 12.4 How a model is loaded

```mermaid
flowchart TD
  A["First request that needs model X"] --> B{"Files already in the cache?"}
  B -- yes --> C["Load with Hugging Face offline mode forced on<br/>no network request"]
  B -- no --> D["Download from Hugging Face<br/>progress shown in Models"]
  D --> C
  C --> E["Choose device<br/>CUDA, ROCm, Intel XPU, MLX or CPU<br/>HEYMYNAH_FORCE_CPU overrides"]
  E --> F["Model stays in memory"]
  F --> G["Unload on request<br/>Models screen or API"]
```

Device selection lives in `backend/backends/base.py`. The model cache is the standard Hugging
Face cache, or `HEYMYNAH_MODELS_DIR`.

---

## 13. Engine (backend) architecture

### 13.1 Structure

| Folder | Contents |
| --- | --- |
| `backend/app.py` | Builds the FastAPI app, middleware, CORS, routers, the MCP mount and (in Docker) the static studio |
| `backend/main.py`, `backend/server.py` | Start-up entry points (development and packaged binaries); refuse to listen on a network address without a token |
| `backend/routes/` (21 modules) | `audio`, `captures`, `channels`, `cloud`, `cuda`, `effects`, `events`, `generations`, `health`, `history`, `llm`, `mcp_bindings`, `models`, `openai_compat`, `profiles`, `rocm`, `settings`, `speak`, `stories`, `tasks`, `transcription` |
| `backend/services/` (19 modules) | Generation, history, versions, profiles, stories, captures, refinement, personality, effects, export/import, settings, channels, GPU runtimes, cloud, task queue |
| `backend/backends/` | One adapter per engine plus Whisper and Qwen3; `ModelConfig` registry |
| `backend/database/` | SQLAlchemy models, migrations, session |
| `backend/mcp_server/`, `backend/mcp_shim/` | MCP tools; a stdio-to-HTTP helper for agents that can't use HTTP |
| `backend/utils/` | Audio, chunked generation, cache, effects, ffmpeg, access control, hardening, progress, platform detection |
| `backend/tests/` | 501 automated tests |

### 13.2 Design principles

- **Thin routes, thick services:** routes validate and translate HTTP; services hold the logic,
  so the REST API, the OpenAI-compatible endpoint and MCP all reuse the same code.
- **Backends behind protocols:** a new engine needs one adapter class and one `ModelConfig`.
- **Background work:** generation runs as background tasks on a serial queue. Status moves
  through `loading_model` → `generating` → `completed` / `failed` and is streamed by SSE.
- **Errors:** validation problems return 400/422 with a `detail` message, missing items 404,
  refused requests 401/403, oversized uploads 413. Failed generations keep their error text so
  the studio can show it and offer **Retry**.
- **Logging:** Uvicorn's request log, with `token=` values replaced by `[redacted]`, plus an
  optional audit log (`HEYMYNAH_ACCESS_LOG=1`) of method, path and status.

### 13.3 Request lifecycle and middleware

Every request passes through the same middleware, from outside to inside:

```mermaid
flowchart LR
  R["Request"] --> L["Access log<br/>optional"]
  L --> C["Client id<br/>which agent is calling"]
  C --> K["CORS<br/>allowed websites, preflights"]
  K --> H["Host guard<br/>local-only rules, Origin check"]
  H --> T["Rate limit<br/>optional, per IP"]
  T --> A["Access token<br/>when one is set"]
  A --> X["Route or /mcp"]
```

| Layer | What it does |
| --- | --- |
| Access log | Records method, path, status and duration when `HEYMYNAH_ACCESS_LOG=1` |
| Client id | Reads `X-HeyMynah-Client-Id` so MCP bindings can give each agent its own voice |
| CORS | Lets only allowed websites (studio, desktop, `--allow-origin`) read responses; answers preflights |
| Host guard | Without a token: only connections from this computer, only `Host` names of this computer. Always: state-changing requests from other websites get 403 |
| Rate limit | Caps requests per minute per client IP (`HEYMYNAH_RATE_LIMIT`) |
| Access token | When `HEYMYNAH_ACCESS_TOKEN` is set, requires it (header, or `?token=` on GET) |

---

## 14. Studio (frontend) architecture

**In simple words:** the studio is a web page made of reusable building blocks (buttons, cards,
dialogs). It asks the engine for data, shows it, and sends your actions back.

**Technically:**
- **Shared code:** the studio lives in `app/` and is shared by two "platforms":
  - `web/` for the browser and phone app;
  - `tauri/src/` for the desktop app.
- **Platform layer:** each platform implements a small interface (`app/src/platform/types.ts`)
  for lifecycle, files, audio, updates and metadata. Everything else is identical.

```mermaid
flowchart TD
  UI["React components<br/>Speak, Voices, Stories, Listen, Effects, Models, Settings"] --> Hooks["Hooks + TanStack Query<br/>fetch, cache, refetch"]
  UI --> Stores["Zustand stores<br/>server, player, generation, story, effects, ui, log"]
  Hooks --> Client["API client<br/>types generated from OpenAPI"]
  Client --> Auth["Engine auth wrapper<br/>adds the token to engine requests only"]
  Auth --> Engine["Engine HTTP API"]
  UI --> Platform["Platform layer<br/>web or Tauri"]
```

| Concern | How it is done |
| --- | --- |
| Navigation | TanStack Router: `/`, `/voices`, `/stories`, `/captures`, `/effects`, `/models`, `/settings/*` |
| Server data | TanStack Query caches profiles, history, models and settings, and refetches after changes |
| App state | Zustand stores; engine address, token and theme are saved in the browser's local storage |
| Audio | wavesurfer.js waveforms and an audio player for takes, samples and captures |
| Live status | `EventSource` on the engine's SSE endpoints |
| Forms | react-hook-form with zod validation |
| Themes | 18 themes defined in `app/src/lib/themes.ts` as CSS variables; default Porcelain Blue |
| Languages | i18next with 9 locale files; a test checks every key exists in every language |
| Errors | Error and "page not found" screens; toasts for failed actions; engine-unreachable banner |
| Layouts | Desktop top bar; phone bottom dock; tablets use the desktop layout |

---

## 15. Desktop application architecture

**In simple words:** the desktop app opens a window with the studio inside and quietly starts the
engine in the background. When you close the app, it stops the engine (unless you chose to keep
it running).

```mermaid
flowchart TD
  A["App starts"] --> B["Studio loads in the system web view"]
  B --> C["Studio calls the start_server command<br/>with network mode, models folder, token"]
  C --> D{"An engine already answering on 17493?"}
  D -- "yes, HeyMynah" --> E["Reuse it"]
  D -- "port taken by something else" --> F["Show an error"]
  D -- no --> G["Pick binary: forced CPU, ROCm,<br/>CUDA in app data, or bundled CPU engine"]
  G --> H{"Network access on AND token present?"}
  H -- yes --> I["Start engine with --host 0.0.0.0<br/>and HEYMYNAH_ACCESS_TOKEN"]
  H -- no --> J["Start engine on 127.0.0.1"]
  I --> K["Wait for 'Application startup complete'"]
  J --> K
  K --> L["Studio connects; engine badge turns green"]
  E --> L
```

**Technically:**
- **Engine process:** the engine runs as a child process with `--data-dir`, `--port` and
  `--parent-pid`. A parent-PID watchdog makes it exit if the app dies.
- **Keep running:** an option writes a sentinel file and calls `/watchdog/disable`.
- **Dictation:** Rust modules provide the global chord monitor, audio capture, focus tracking,
  clipboard handling and synthetic paste. A small "dictate" window shows the recording pill.
- **Security settings** (details in [18.2](#182-implemented-protections)):
  - a Content-Security-Policy, with scripts only from the app itself;
  - no global Tauri object;
  - no permission to run programs;
  - file writes only to paths chosen in a save dialog;
  - links only for `http(s)` and `mailto`;
  - folders opened only if they are existing local directories;
  - debug commands only in development builds.
- **Updates:** automatic update checks run only in builds made with `VITE_UPDATER_ENABLED=true`,
  which a release sets once its signing key exists. Updates must be signed with the configured
  key. Other builds show "Automatic updates are off".
- **Network mode:** turning on *Allow network access* creates a random 32-character token. The
  token is passed to the engine, and the shell sends it on its own requests (health, shutdown,
  events). Without a token, the shell refuses to open the engine to the network.

---

## 16. Database and storage

### 16.1 Entity-relationship diagram

```mermaid
erDiagram
  profiles ||--o{ profile_samples : "has"
  profiles ||--o{ generations : "speaks"
  generations ||--o{ generation_versions : "has versions"
  generation_versions ||--o{ generation_versions : "derived from"
  stories ||--o{ story_items : "contains"
  generations ||--o{ story_items : "used in"
  generation_versions ||--o{ story_items : "chosen version"
  profiles ||--o{ profile_channel_mappings : "routed to"
  audio_channels ||--o{ profile_channel_mappings : "receives"
  audio_channels ||--o{ channel_device_mappings : "plays on"
  profiles ||--o{ mcp_client_bindings : "default voice for"

  profiles {
    string id PK
    string name
    string voice_type
    string preset_engine
    string preset_voice_id
    text design_prompt
    text personality
    datetime clone_consent_at
  }
  profile_samples {
    string id PK
    string profile_id FK
    string audio_path
    text reference_text
  }
  generations {
    string id PK
    string profile_id FK
    text text
    string engine
    string status
    float duration
    bool is_favorited
  }
  generation_versions {
    string id PK
    string generation_id FK
    string label
    text effects_chain
    bool is_default
  }
  stories {
    string id PK
    string name
  }
  story_items {
    string id PK
    string story_id FK
    string generation_id FK
    int start_time_ms
    int track
    float volume
  }
```

### 16.2 All tables

| Table | Purpose |
| --- | --- |
| `profiles` | Voices: name, language, type (cloned / preset / designed), engine, personality, default effects, consent time |
| `profile_samples` | Reference recordings and their exact text for cloned voices |
| `generations` | Every take: text, voice, engine, seed, status, error, duration, favourite |
| `generation_versions` | Clean and processed versions of a take, with their effect chains |
| `stories`, `story_items` | Multi-voice timelines and their placed lines |
| `captures` | Recordings and dictations with raw and refined transcripts |
| `effect_presets` | Built-in and custom effect chains |
| `audio_channels`, `channel_device_mappings`, `profile_channel_mappings` | Named output-device groups and which voices use them |
| `mcp_client_bindings` | Per-agent voice, engine and personality defaults |
| `capture_settings`, `generation_settings` | Settings for dictation, transcription, refinement and generation |
| `cloud_settings` | Optional cloud link (empty unless the cloud feature is enabled and used) |
| `projects` | A JSON store for audio-studio projects, kept for compatibility |

### 16.3 Files on disk

| What | Where (inside the data folder) |
| --- | --- |
| Database | `heymynah.db` |
| Takes and versions | `generations/` |
| Voice samples and avatars | `profiles/<id>/` |
| Recordings and dictations | `captures/` |
| Voice prompts and combined samples | `cache/` |
| Downloaded GPU runtimes (desktop) | `backends/` |
| Models | the Hugging Face cache, or `HEYMYNAH_MODELS_DIR` |

The data folder is `data/` when running from source, the app's data folder for the desktop app
(for example `%APPDATA%\app.heymynah.desktop` on Windows), or `--data-dir`. Everything is stored
on the machine that runs the engine. Schema changes are applied automatically at start-up by
`backend/database/migrations.py`.

### 16.4 Import and export

- **Voices** export as a `.heymynah.zip`. It contains a manifest (settings, effects, consent
  time), the samples and the avatar.
- **Takes** export as audio (WAV/MP3) or a package.
- **Imports** are checked (archive size and file-count limits, file names never used as paths),
  and importing a cloned voice requires consent.
- **Take archives** are matched to a local voice by name. If no voice has that name, the take is
  attached to the first voice in the library, and importing fails only when the library is empty.

---

## 17. API and MCP integration

### 17.1 REST API

**In simple words:** an API is a way for two programs to talk. **Technically,** HeyMynah exposes
HTTP endpoints that accept and return JSON (and audio files), described by an OpenAPI schema at
`/openapi.json` and browsable at `/docs`.

| Group | Operations | Covers |
| --- | --- | --- |
| engine | 9 | Health, tasks, cache, live events, shutdown |
| voices | 19 | Profiles, samples, avatars, import/export, channels, compose |
| generation | 11 | Generate, retry, regenerate, cancel, status (SSE), stream, import, audio, `/speak` |
| history | 9 | Takes: list, search, favourite, export, delete |
| transcription | 1 | `/transcribe` |
| captures | 8 | Recordings and dictations, refine, re-transcribe |
| stories | 16 | Stories, items, timing, trim, volume, export |
| effects | 11 | Presets, previews, versions |
| channels | 7 | Output channels |
| models | 11 | Download, load, unload, delete, progress, cache folder, migrate |
| llm | 1 | Local text generation |
| gpu | 8 | CUDA/ROCm runtime status and downloads |
| settings | 4 | Capture and generation settings |
| mcp | 3 | Per-agent voice bindings |
| openai-compatible | 3 | `/v1/audio/speech`, `/v1/models` |
| cloud | 4 | Optional cloud link (404 unless enabled) |
| **Total** | **125 operations on 101 paths** | |

### 17.2 REST request lifecycle

```mermaid
sequenceDiagram
  participant C as Client (studio or script)
  participant M as Middleware
  participant R as Route
  participant S as Service
  participant Q as Queue + model
  C->>M: POST /generate {profile_id, text, language}
  M->>M: host, origin, rate limit, token
  M->>R: allowed request
  R->>R: validate with Pydantic
  R->>S: create take
  S-->>C: 200 {id, status: "loading_model"}
  S->>Q: background job
  C->>R: GET /generate/{id}/status (SSE)
  Q-->>S: audio ready, saved
  S-->>C: event: completed
  C->>R: GET /audio/{id}
  R-->>C: WAV file
```

### 17.3 OpenAI-compatible API

`POST /v1/audio/speech` accepts the OpenAI fields (`model`, `voice`, `input`, `response_format`).
The `voice` is a HeyMynah voice name, so OpenAI SDKs and tools can use HeyMynah by changing only
their base URL to `http://127.0.0.1:17493/v1`.

### 17.4 MCP (for AI agents)

**In simple words:** MCP is a standard way for AI assistants to use tools. HeyMynah offers four
tools, so an AI coding agent can speak results aloud or read a transcript.

| Tool | Does | Limits |
| --- | --- | --- |
| `heymynah_speak` | Speaks text in a voice; returns an id | Uses the agent's bound voice if none is named |
| `heymynah_transcribe` | Transcribes audio | `audio_base64` (max 200 MB), or `audio_path`: a file on the engine host (the machine running the engine, not the agent's computer), read by the engine, only audio files inside its data folder or `HEYMYNAH_MCP_AUDIO_DIRS` |
| `heymynah_list_captures` | Recent recordings with transcripts | — |
| `heymynah_list_profiles` | Available voices | — |

```mermaid
sequenceDiagram
  participant A as AI agent
  participant E as Engine /mcp
  participant S as Speak service
  A->>E: tools/call heymynah_speak {text}
  E->>E: identify agent by X-HeyMynah-Client-Id
  E->>S: voice = named, else agent binding, else global default
  S-->>E: generation id
  E-->>A: result {generation_id}
  E-->>E: /events/speak notifies the studio and desktop pill
```

**API clients vs MCP clients:**
- API clients call HTTP endpoints directly.
- MCP clients (AI agents) discover and call *tools* through the MCP protocol.

Both use the same services and the same security checks.

---

## 18. Security and privacy

### 18.1 Threat model

| Threat | Protection | Remaining risk |
| --- | --- | --- |
| Another device on the network | Without a token: refuses to start on a network address, accepts only local connections. With a token: token required | Anyone holding the token has full access |
| A malicious website in your browser | CORS allowlist; Origin check on state-changing requests; Host check against DNS rebinding | Sites you add with `--allow-origin` are trusted |
| An AI agent tricked by text it reads | MCP `audio_path` restricted to allowed folders; one generic error | The agent can use every tool you expose to it |
| Malicious uploads and archives | Size limits while reading; decoding; archive limits; archive names never used as paths | Many large uploads at once can still load the machine |
| Malicious model files | Fixed repositories; `trust_remote_code` never enabled | Repository contents can change between downloads |
| Someone with access to your files | — | No encryption at rest; use disk encryption |

### 18.2 Implemented protections

| Protection | Details |
| --- | --- |
| Local-only by default | Binds `127.0.0.1`; without a token: refuses network binding, accepts only loopback connections (`HEYMYNAH_ALLOW_NO_TOKEN=1` for Docker Compose published on 127.0.0.1) |
| Access token | `Authorization: Bearer` or `X-HeyMynah-Token`; `?token=` only for GET/HEAD; constant-time comparison; malformed tokens get 401; redacted from logs |
| Host check | Without a token, only `Host` names of this computer (plus `HEYMYNAH_ALLOWED_HOSTS`) |
| Origin check | POST/PUT/PATCH/DELETE from websites not on the allowlist get 403 |
| CORS | Allowlist only; a `*` wildcard is ignored |
| Rate limit | Optional, per client IP |
| Uploads | Size-checked while reading: 100 MB audio and voice archives, 50 MB take archives and samples, 5 MB avatars |
| Archives | At most 512 MB unpacked and 1,000 files |
| File paths | Model-cache moves: this computer only, local folders only, never overwrites |
| Voice consent | Server-side attestation with timestamp |
| Deletion | Voice deletion removes samples, takes and cached voice prompts |
| Custom LLM | Redirects followed only within the same server |
| Cloud (off by default) | 404 unless enabled; sends a login code and a generic device label |
| Telemetry | None; Hugging Face hub telemetry switched off |
| API docs | `--no-docs` hides `/docs`, `/redoc` and `/openapi.json` |
| Desktop | Content-Security-Policy, minimal permissions, folder-only opener, signed-only updates |

**How an uploaded file is checked:**

```mermaid
flowchart TD
    U["File arrives<br/>(voice sample, archive or picture)"] --> M{"Token, Host and<br/>Origin checks pass?"}
    M -- no --> R1["401 / 403"]
    M -- yes --> S["Read in 1 MB pieces,<br/>counting bytes"]
    S --> L{"Over the size limit?"}
    L -- yes --> R2["413 File too large<br/>(reading stops at once)"]
    L -- no --> K{"What kind of file?"}
    K -- voice sample --> V["Decode audio, then check:<br/>2–30 seconds, not silent"]
    K -- ".zip archive" --> Z["Check: ≤ 1,000 entries, ≤ 512 MB unpacked;<br/>read only expected names; copy to new temp files"]
    K -- picture --> P["Open as an image, resize,<br/>save as avatar.png / .jpg / .webp"]
    V --> OK["Stored in the data folder<br/>under names the engine chooses"]
    Z --> OK
    P --> OK
    V -- fails --> R3["400 with the reason"]
    Z -- fails --> R3
    P -- fails --> R3
```

**In simple words:** a file is weighed while it is still arriving and turned away the moment it
is too heavy. Then it is opened and checked for what it claims to be. It is saved under a name
the engine picks, never the name the sender chose.

**Technically:** `read_upload_capped` (in `backend/utils/http.py`) and the chunk loop in
`POST /profiles/{id}/samples` stop reading at the limit, so an oversized upload is never held in
full. Archive members are looked up by exact expected names (`manifest.json`, `samples/*.wav`,
`audio/*.wav`) and copied into fresh temporary files. Nothing is extracted by its stored path, so
a crafted name such as `../../x` cannot write outside the data folder. Samples go through
`validate_and_load_reference_audio` (in `backend/utils/audio.py`) and pictures through
`validate_image` / `process_avatar` (in `backend/utils/images.py`).

### 18.3 Documented limitations

- **One shared token:** it gives full access. There are no user accounts, scopes or expiry, and
  rotating it means restarting the engine.
- **Tokens in URLs:** they can appear in proxy logs or browser history. Use HTTPS, and prefer
  headers.
- **No encryption at rest:** HeyMynah doesn't encrypt its files. Use BitLocker, FileVault or LUKS.
- **Deletion scope:** exports, backups, snapshots and unerased SSD blocks are outside the app's
  control.
- **Unpinned models:** models are downloaded at their latest revision and aren't checked against
  HeyMynah's own checksums.
- **Per-file limits:** upload limits apply per file; there is no global quota.
- **Consent:** the consent record is a self-attestation, not verified consent.

### 18.4 Planned improvements

- Per-client tokens with scopes and expiry.
- Pinned model revisions.
- Dependency scanning and a Windows/macOS test matrix in CI.
- A release signing key for automatic updates.

Full policy and reporting: [SECURITY.md](SECURITY.md).

---

## 19. Data flow and external connections

```mermaid
flowchart LR
  subgraph Clients["Client side (same computer or another device)"]
    Studio["Studio<br/>browser, phone or desktop window"]
    Desktop["Desktop shell"]
    Agent["API scripts and<br/>MCP agents"]
  end
  subgraph Host["Engine host (the machine running the engine)"]
    Engine["Engine"] <--> Data[("Database, audio,<br/>voice samples, models, caches")]
  end
  Desktop -->|"dictation audio (IPC)"| Studio
  Studio <-->|"HTTP: text, settings,<br/>audio uploads and downloads"| Engine
  Desktop <-->|"lifecycle, health,<br/>speaking events"| Engine
  Agent <-->|"REST / MCP calls"| Engine
  Engine -.->|"model file names<br/>(first use)"| HF[("Hugging Face")]
  Engine -.->|"GPU runtime download<br/>(user action)"| GH[("GitHub releases")]
  Desktop -.->|"update check<br/>(signed builds only)"| GH
  Engine -.->|"transcripts, texts<br/>(only if configured)"| LLM[("Your custom LLM endpoint")]
  Engine -.->|"login code, device label<br/>(only if enabled)"| Cloud[("HeyMynah Cloud")]
```

| Connection | When | Content sent | Metadata |
| --- | --- | --- | --- |
| Hugging Face downloads | First use of a model or voice file | Model file names | IP address, time |
| Hugging Face model info | Opening a model's details | Public model name | IP address, time |
| GitHub releases | GPU runtime download you start; update checks only in signed builds | Download request | IP address, time |
| Custom LLM endpoint | Only if configured (off by default) | Transcripts to refine, texts to rewrite, the API key you set | IP address, time |
| HeyMynah Cloud | Only if enabled and you log in | One-time code, generic device label | IP address, time |

In the default desktop setup, the client side and the engine host are the same computer, so
nothing in the client-to-engine arrows leaves it. With a browser, phone or agent on another
device, those arrows are network connections: use a token, and HTTPS beyond your own network.

**Not sent to any third-party AI provider by default:** voices, voice samples, recordings,
generated audio, voice prompts and the database. They are stored on the engine host. A client
on another device transmits audio to that host when it needs to (for example to clone a voice
or transcribe a recording). The optional custom LLM endpoint receives text, never audio.

---

## 20. Testing and quality assurance

| Suite | Count | Runs where |
| --- | --- | --- |
| Engine tests (pytest) | 501 passed, 15 skipped (optional suites that need models, GPUs or symlink rights) | CI (Ubuntu) and locally |
| Studio tests (Vitest) | 102 | CI and locally |
| Rust tests (`cargo test`) | 5 (plus 1 ignored) | CI and locally |
| Static checks | Biome, TypeScript (app, tests, web, desktop), Ruff, rustfmt, clippy `-D warnings` | CI |
| Builds | Web app, docs website | CI |

**Security regression tests:**
- Host, peer and Origin checks; token rules and redaction; startup refusal.
- Rate-limit keying.
- Model-cache move rules; MCP folder, symlink and junction rules.
- Zip-bomb limits; consent requirement; voice-prompt deletion.
- Custom-LLM redirect refusal.

**Optional suite:** `backend/tests/test_all_models_e2e.py` downloads every model and generates
with each engine.

**Platform testing limits:**
- CI runs on Ubuntu. Windows was runtime-tested manually for this release (engine, studio and
  desktop app).
- macOS and Linux desktop builds were not runtime-tested.
- GPU back ends other than NVIDIA CUDA (AMD ROCm, Intel Arc, Apple MLX) are in the code but were
  not tested on that hardware for this release.
- The Docker setup was not tested end to end.

```mermaid
flowchart LR
  P["Push or pull request"] --> F["Frontend job<br/>Biome, TypeScript, Vitest, web build"]
  P --> L["Engine lint<br/>Ruff"]
  P --> T["Engine tests<br/>pytest, CPU PyTorch, ffmpeg"]
  P --> D["Desktop job<br/>rustfmt, clippy, cargo test"]
  P --> S["Docs build<br/>Next.js"]
```

---

## 21. Build, packaging and deployment

### 21.1 Builds

| Artifact | How | Output |
| --- | --- | --- |
| CPU engine | `backend/build_binary.py` (PyInstaller) in `backend/venv-cpu` | `backend/dist/heymynah-server.exe` |
| MCP helper | `build_binary.py --shim` | `backend/dist/heymynah-mcp.exe` |
| CUDA engine | `build_binary.py --cuda` in `backend/venv` | `backend/dist/heymynah-server-cuda/` (downloaded by the desktop app into its data folder) |
| Desktop installers | `just build-local` / `just build` (`tauri build`) | `.msi` and setup `.exe` (Windows), `.dmg` (macOS) |
| Web app | `bun run build:web` | Static files for any web host |
| Docker image | `docker compose up --build`; published by `docker.yml` on releases | CPU image; ROCm overlay |

### 21.2 Release pipeline

```mermaid
flowchart LR
  Tag["Version tag pushed"] --> Rel["release.yml"]
  Rel --> Mac1["macOS Apple Silicon build"]
  Rel --> Mac2["macOS Intel build"]
  Rel --> Win["Windows build"]
  Mac1 --> Notes["Release notes<br/>from CHANGELOG.md"]
  Mac2 --> Notes
  Win --> Notes
  Notes --> GH["GitHub release"]
  GH --> Docker["docker.yml publishes<br/>the CPU image to GHCR"]
```

**Signing status:**
- Installers and updates are signed only when the release has the signing secrets.
- No updater signing key is configured yet, so automatic updates are off.

### 21.3 Deployment modes

| Mode | Engine on | Data stored on | Security notes |
| --- | --- | --- | --- |
| Local (source or desktop) | Your computer | Your computer | Local-only by default |
| Desktop with network access | Your computer | Your computer | Token created automatically |
| Web studio + your engine | Each user's computer | Each user's computer | `--allow-origin` for the site |
| Docker Compose | The Docker host | The Docker host | Published on 127.0.0.1; isolation needs Docker Engine 28.0.0+; not tested end to end in this version |
| Self-hosted server | Your server | Your server | Token, TLS proxy, rate limit recommended |

Step-by-step: [DEPLOYMENT.md](DEPLOYMENT.md).

---

## 22. Results and discussion

Only results verified on the current code are listed here; no benchmarks were run.

| Area | Verified result |
| --- | --- |
| Speech generation | Kokoro and Qwen3-TTS takes generated on an NVIDIA RTX 4060 laptop GPU; the OpenAI-compatible endpoint returned valid WAV audio |
| Cloning | A cloned voice generated speech; its cached voice prompt was removed when the voice was deleted |
| Transcription | Whisper Turbo transcribed a generated clip back to its text |
| Studio | Every screen opened without console errors (browser and desktop window) |
| Security | Live: foreign `Host` → 403; cross-site POST → 403; cloning without consent → 400; network-path model move → 400; engine on `0.0.0.0` without a token refused to start; token in a URL appeared as `[redacted]` in the log |
| Desktop network mode | A 32-character token was created; the network address answered 401 without it and 200 with it |
| Desktop CSP | The policy was active and blocked a remote script |
| Automated tests | 501 engine, 102 studio and 5 Rust tests pass; lint, type checks and the docs build pass |

**Discussion:**
- **Modularity:** the layered engine and the shared backend protocol made it possible to
  integrate nine different TTS engines behind one API.
- **Safety by default:** in this version, the engine itself enforces local-only operation instead
  of relying on documentation.
- **Main practical constraint:** memory. Large models (3–8 GB) need enough RAM or virtual
  memory, and loading one while another is in memory can fail on smaller machines (see
  [Appendix F](#appendix-f-troubleshooting)).

---

## 23. Limitations and future work

| Limitation | Effect | Possible future work |
| --- | --- | --- |
| One shared token | Anyone with it has full access | Per-client tokens with scopes and expiry |
| URL tokens | Can appear in proxy logs and browser history | Short-lived, single-purpose download tickets |
| No encryption at rest | Files are readable by anyone with disk access | Optional encrypted storage; for now use disk encryption |
| Unpinned model revisions | Two users may download different model files | Pin Hugging Face commit hashes and record them |
| Per-file upload limits | Many simultaneous uploads can load the machine | Global concurrency and storage quotas |
| Reverse proxies | Rate limits see the proxy's address | Documented trusted-proxy settings |
| Dependency scanning | Not automated in CI | `pip-audit`, `cargo audit`, `bun audit` jobs |
| Cross-platform CI | Tests run on Ubuntu only | A Windows and macOS test matrix |
| Updater signing | Automatic updates are off | Configure a release signing key |
| Docker | Not tested end to end in this version | Automated container tests |

Other ideas, which are not promises:
- real-time voice conversion;
- speaker separation in transcripts;
- subtitle (SRT/VTT) export;
- batch generation from a script file;
- more interface languages.

---

## 24. Responsible use

Voice cloning is powerful and can be misused.
- **Only clone voices you have permission to use.** HeyMynah asks you to confirm this every
  time you create or import a cloned voice, and records when you did. This is a
  self-attestation; it can't prove the voice owner agreed.
- **Label synthetic audio as synthetic** when you publish it.
- **Never** use HeyMynah to impersonate, defraud, harass or mislead people, or to bypass voice
  authentication.
- Follow the law where you live and the license of each model.

Full policy: [RESPONSIBLE_USE.md](RESPONSIBLE_USE.md). Community rules:
[CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).

---

## 25. Conclusion

HeyMynah shows that a full AI voice studio can run on the user's own machine:
- nine speech engines, Whisper transcription, cloning, design, stories and effects;
- behind one studio and one documented API;
- local-only by default;
- open source under MIT.

The architecture separates concerns cleanly:
- a Python engine with layered routes, services and model backends;
- a React studio shared by web and desktop;
- a small Rust shell.

This separation made it possible to add security controls centrally and to test them
automatically. The remaining limits are documented openly and are the natural next steps:
- the single shared token;
- no encryption at rest;
- unpinned models;
- the platform coverage of CI.

---

## 26. Team

| Name | Role | GitHub |
| --- | --- | --- |
| **Senapathi Yaswanth** | Co-founder: design and engineering across the engine, studio, apps and docs | [@senapathiyaswanth](https://github.com/senapathiyaswanth) |
| **Iragavarapu Naga Atchuta Neelima** | Co-founder: design and engineering across the engine, studio, apps and docs | [@iragavarapunagaatchutaneelima](https://github.com/iragavarapunagaatchutaneelima) |

---

## Appendix A: Repository structure

```
heymynah/
├── app/                 the studio (shared by web and desktop)
│   ├── src/components/  screens and building blocks
│   ├── src/lib/         API client, themes, hooks, helpers
│   ├── src/stores/      Zustand stores
│   ├── src/platform/    platform interface (web / desktop)
│   └── src/i18n/        9 interface languages
├── web/                 web and installable phone app
├── tauri/               desktop app: Rust shell (src-tauri/) and its web entry (src/)
├── backend/             the engine
│   ├── routes/          API endpoints (21 modules)
│   ├── services/        logic (19 modules)
│   ├── backends/        model adapters and the ModelConfig registry
│   ├── database/        models, migrations, session
│   ├── mcp_server/      MCP tools
│   ├── mcp_shim/        stdio helper for MCP
│   ├── utils/           audio, chunking, cache, effects, access control
│   └── tests/           501 automated tests
├── docs/                documents, screenshots and the documentation website
├── scripts/             start, build and release scripts
├── .github/             CI workflows, templates, CODEOWNERS
├── Dockerfile, docker-compose*.yml
├── justfile, package.json, bun.lock, biome.json, vercel.json
├── CHANGELOG.md         version history (also shown in the app)
├── LICENSE              MIT
└── README.md
```

## Appendix B: Environment variables and options

**Start-engine options** (`scripts/start-engine.sh` / `.ps1`):

| Option | Meaning |
| --- | --- |
| `--host` | Address to listen on (default `127.0.0.1`; a network address needs a token) |
| `--port` | Port (default 17493) |
| `--data-dir` | Data folder |
| `--access-token` | Require this token |
| `--allow-origin` | Allow a website to use the engine |
| `--no-docs` | Hide `/docs`, `/redoc` and `/openapi.json` |

**Environment variables:**

| Variable | Meaning |
| --- | --- |
| `HEYMYNAH_ACCESS_TOKEN` | Access token |
| `HEYMYNAH_ALLOW_NO_TOKEN=1` | Allow a token-less engine on `0.0.0.0` when the port is published on 127.0.0.1 only (Docker Compose) |
| `HEYMYNAH_ALLOWED_HOSTS` | Extra `Host` names a token-less engine answers to |
| `HEYMYNAH_CORS_ORIGINS` | Extra allowed website origins (`*` ignored) |
| `HEYMYNAH_API_DOCS=0` | Hide the API docs |
| `HEYMYNAH_RATE_LIMIT` | Requests per minute per client IP |
| `HEYMYNAH_ACCESS_LOG=1` | Audit log of requests |
| `HEYMYNAH_MCP_AUDIO_DIRS` | Extra folders MCP `audio_path` may read |
| `HEYMYNAH_MODELS_DIR` | Model cache folder |
| `HEYMYNAH_FORCE_CPU=1` | Never use the GPU |
| `HEYMYNAH_COMMERCIAL=1` | Hide OmniVoice and, conservatively, TADA |
| `HEYMYNAH_FFMPEG_DIR` | ffmpeg location |
| `HEYMYNAH_CLOUD_ENABLED=1` | Turn on the optional cloud link |
| `HEYMYNAH_CLIENT_ID`, `HEYMYNAH_HOST`, `HEYMYNAH_PORT` | Settings for the stdio MCP helper |
| `HEYMYNAH_WEB_PORT` | Studio port for `bun run dev:all` |
| `VITE_SERVER_URL` | Studio build: engine address |
| `VITE_UPDATER_ENABLED=true` | Desktop build: turn on automatic update checks (only with a signing key) |

## Appendix C: API reference

The complete, always-current reference is the engine's own `/docs` page and the documentation
website's API section. The most used operations:

| Operation | Purpose |
| --- | --- |
| `GET /health` | Status, GPU, loaded model |
| `GET /profiles`, `POST /profiles` | List / create voices (`clone_consent` for cloned voices) |
| `POST /profiles/{id}/samples` | Add a sample (`file`, `reference_text`) |
| `POST /profiles/import`, `GET /profiles/{id}/export` | Voice files |
| `POST /generate` | Make a take (`profile_id`, `text`, `language`, optional `engine`, `model_size`, `seed`, `instruct`, `personality`) |
| `GET /generate/{id}/status` | Live status (SSE) |
| `POST /generate/{id}/retry`, `/regenerate`, `/cancel` | Manage a take |
| `GET /history`, `GET /audio/{id}` | Takes and their audio |
| `POST /speak` | One call: speak text by voice name |
| `POST /transcribe` | Speech to text (`file`, optional `model`, `language`) |
| `POST /captures`, `POST /captures/{id}/refine` | Recordings and refinement |
| `POST /stories`, `GET /stories/{id}/export-audio?format=wav\|mp3\|m4b` | Stories |
| `GET /effects/presets`, `POST /effects/preview/{id}` | Effects |
| `GET /models/status`, `POST /models/download` | Models |
| `POST /v1/audio/speech` | OpenAI-compatible speech |
| `/mcp` | MCP server |

## Appendix D: Models and licenses

| Model | License | Commercial use |
| --- | --- | --- |
| Qwen3-TTS (Base, CustomVoice, VoiceDesign), Qwen3 | Apache-2.0 | Yes |
| LuxTTS | Apache-2.0 | Yes |
| Chatterbox, Chatterbox Turbo | MIT | Yes |
| Kokoro 82M | Apache-2.0 | Yes |
| Whisper | Weights (`openai/whisper-*` on Hugging Face): Apache-2.0. Original source code (not used by HeyMynah): MIT | Yes |
| HumeAI TADA | Llama 3.2 Community License | Yes, under its terms ("Built with Llama" credit, Meta's acceptable use policy, separate license above 700 million monthly users); hidden by `HEYMYNAH_COMMERCIAL=1` as a conservative default |
| OmniVoice | CC-BY-NC weights | No |

Always check each model's own license before commercial use. The studio lists them in
**Settings → Privacy**.

## Appendix E: Configuration examples

**Share the engine with your phone over Tailscale:**

```bash
./scripts/start-engine.sh --access-token "$(openssl rand -hex 32)"
tailscale serve 17493
```

**Host the studio on Vercel and let each visitor use their own engine:**

```bash
./scripts/start-engine.sh --allow-origin https://your-site.vercel.app
```

**An engine for a team server, with hardening:**

```bash
HEYMYNAH_RATE_LIMIT=60 HEYMYNAH_ACCESS_LOG=1 \
  ./scripts/start-engine.sh --host 0.0.0.0 --access-token "$(openssl rand -hex 32)" --no-docs
```

**Docker on this computer only:**

```bash
docker run -p 127.0.0.1:17493:17493 -e HEYMYNAH_ALLOW_NO_TOKEN=1 ghcr.io/senapathiyaswanth/heymynah:latest
```

## Appendix F: Troubleshooting

| Problem | Fix |
| --- | --- |
| The engine badge isn't green | Start the engine; check **Settings → General → Server URL** is `http://127.0.0.1:17493` |
| A voice card is faded | The selected model can't use that voice type; pick a matching model |
| The first take is slow | The model is downloading or loading; watch **Models** |
| A take failed | Open it and press **Retry**; check disk space and GPU memory, or use a lighter model |
| *The paging file is too small* (Windows) or a crash while loading a model | Not enough memory: unload other models, close other apps, or enlarge the Windows page file |
| The cloned voice sounds wrong | 10–30 s of clean speech, exact reference text, more samples, or another engine |
| *Refusing to listen … without an access token* | You started the engine on a network address: add `--access-token` (Docker on 127.0.0.1: `HEYMYNAH_ALLOW_NO_TOKEN=1`) |
| *403 … only accepts connections from this computer* or *… addressed to this computer* | You reached the engine from another device or address without a token |
| *403 … requests from this website are not allowed* | Add the site with `--allow-origin` |
| A hosted site can't reach my engine | `--allow-origin https://your-site`; allow local network access if Chrome asks |
| The phone can't connect | Phones need HTTPS (for example Tailscale Serve) and an access token |
| Port 17493 is busy | Another engine is running; stop it or use `--port` |
| Dictation doesn't work on Windows | It doesn't fire while an app running as administrator is focused |
| MP3/M4B export fails | Install ffmpeg or set `HEYMYNAH_FFMPEG_DIR` |

## Appendix G: Glossary

| Term | Simple meaning | Technical meaning |
| --- | --- | --- |
| Engine | The part that makes the voices | Python FastAPI application that runs models and serves the API |
| Studio | The window you use | React single-page application |
| Take | One generated clip | A `generations` row plus its audio versions |
| Voice profile | A saved voice | `profiles` row: cloned, preset or designed |
| Cloning | Copying a voice | Zero-shot conditioning of a TTS model on reference audio and text |
| Voice prompt | What the model "remembers" about a cloned voice | Engine-specific conditioning tensors, cached as `.prompt` files |
| TTS / STT | Text to speech / speech to text | Speech synthesis / automatic speech recognition |
| Model | A trained AI "brain" file | Neural-network weights loaded by PyTorch or MLX |
| API | A way for programs to talk | HTTP interface described by OpenAPI |
| MCP | A standard way for AI agents to use tools | Model Context Protocol over Streamable HTTP |
| SSE | Live updates from the engine | Server-Sent Events, a one-way HTTP stream |
| CORS | Which websites may read the engine's answers | Cross-Origin Resource Sharing headers |
| DNS rebinding | A trick where a website pretends to be your computer | An attack that points a domain at 127.0.0.1 to reach local services |
| CSP | Rules for what a page may load | Content-Security-Policy header |
| CUDA / ROCm / MLX | Ways to use a graphics card | NVIDIA / AMD / Apple GPU compute stacks |
| PWA | A website you can install like an app | Progressive web app with a service worker |

## Appendix H: References

- [FastAPI](https://fastapi.tiangolo.com), [Uvicorn](https://www.uvicorn.org),
  [SQLAlchemy](https://www.sqlalchemy.org), [PyTorch](https://pytorch.org)
- [Hugging Face Transformers and Hub](https://huggingface.co/docs)
- [Model Context Protocol](https://modelcontextprotocol.io), [FastMCP](https://gofastmcp.com)
- [React](https://react.dev), [Vite](https://vite.dev), [Tailwind CSS](https://tailwindcss.com),
  [TanStack](https://tanstack.com), [Tauri](https://tauri.app)
- Model cards for the exact repositories HeyMynah downloads (`backend/backends/__init__.py`).
  Each card states the model's license and links its paper or technical report where one exists;
  the model facts in chapter 12 come from these cards.
  - Qwen3-TTS: [1.7B Base](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-Base),
    [0.6B Base](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-0.6B-Base),
    [1.7B CustomVoice](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice),
    [0.6B CustomVoice](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice),
    [1.7B VoiceDesign](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign)
  - Qwen3 language models: [0.6B](https://huggingface.co/Qwen/Qwen3-0.6B),
    [1.7B](https://huggingface.co/Qwen/Qwen3-1.7B), [4B](https://huggingface.co/Qwen/Qwen3-4B)
  - Chatterbox: [multilingual](https://huggingface.co/ResembleAI/chatterbox),
    [Turbo](https://huggingface.co/ResembleAI/chatterbox-turbo)
  - TADA: [1B](https://huggingface.co/HumeAI/tada-1b),
    [3B Multilingual](https://huggingface.co/HumeAI/tada-3b-ml)
  - [Kokoro 82M](https://huggingface.co/hexgrad/Kokoro-82M)
  - [OmniVoice](https://huggingface.co/k2-fsa/OmniVoice)
  - [LuxTTS](https://huggingface.co/YatharthS/LuxTTS)
  - Whisper: [base](https://huggingface.co/openai/whisper-base),
    [small](https://huggingface.co/openai/whisper-small),
    [medium](https://huggingface.co/openai/whisper-medium),
    [large-v3](https://huggingface.co/openai/whisper-large-v3),
    [large-v3-turbo](https://huggingface.co/openai/whisper-large-v3-turbo); paper: Radford et al.,
    "Robust Speech Recognition via Large-Scale Weak Supervision", 2022,
    [arXiv:2212.04356](https://arxiv.org/abs/2212.04356)
  - On Apple Silicon, MLX conversions from [mlx-community](https://huggingface.co/mlx-community) are
    used for Qwen3-TTS, Chatterbox and the Qwen3 language models.
- [Docker port publishing](https://docs.docker.com/engine/network/port-publishing/)
  (localhost isolation and Docker Engine 28.0.0)

## Appendix I: License, credit and third-party notices

**HeyMynah is free and open-source software under the MIT License.**

> Copyright (c) 2026 Senapathi Yaswanth and Iragavarapu Naga Atchuta Neelima

**You may:**
- use HeyMynah for any purpose, including commercial products;
- change it;
- share copies.

**You must:** include this copyright notice and the [LICENSE](../LICENSE) text in all copies or
substantial portions.

**We kindly ask you to also:**
- credit the project visibly: *"Based on [HeyMynah](https://github.com/senapathiyaswanth/heymynah)
  by Senapathi Yaswanth and Iragavarapu Naga Atchuta Neelima."*;
- link back to this repository;
- send improvements back as pull requests.

**Third-party code and models:**
- HeyMynah builds on other open-source projects; their notices are in
  [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) and must stay with any copy.
- Models keep their own licenses ([Appendix D](#appendix-d-models-and-licenses)).

**No warranty:** like all MIT software, HeyMynah is provided "as is", without warranty of any
kind.
