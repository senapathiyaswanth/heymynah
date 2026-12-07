# HeyMynah — Project Report

**AI that listens, understands, and speaks.**

| | |
| --- | --- |
| Project | HeyMynah, a local-first AI voice studio |
| Version | 1.0.0 |
| Authors | Senapathi Yaswanth and Iragavarapu Naga Atchuta Neelima |
| License | MIT (free and open source) |
| Repository | https://github.com/senapathiyaswanth/heymynah |
| Runs on | Windows, macOS, Linux, any modern browser, phones (as an installable web app), Docker |

---

## Contents

1. [Summary](#1-summary)
2. [The problem and our answer](#2-the-problem-and-our-answer)
3. [Who it is for](#3-who-it-is-for)
4. [Features at a glance](#4-features-at-a-glance)
5. [Screen-by-screen guide](#5-screen-by-screen-guide)
6. [Step-by-step tutorials](#6-step-by-step-tutorials)
7. [Speech engines, models and languages](#7-speech-engines-models-and-languages)
8. [How HeyMynah works inside](#8-how-heymynah-works-inside)
9. [Project structure](#9-project-structure)
10. [Installation and setup](#10-installation-and-setup)
11. [Ways to run it](#11-ways-to-run-it)
12. [The API, OpenAI compatibility and AI agents (MCP)](#12-the-api-openai-compatibility-and-ai-agents-mcp)
13. [Configuration reference](#13-configuration-reference)
14. [Privacy and security](#14-privacy-and-security)
15. [Quality: tests and continuous integration](#15-quality-tests-and-continuous-integration)
16. [Performance and hardware tips](#16-performance-and-hardware-tips)
17. [Troubleshooting](#17-troubleshooting)
18. [Open source, license, credit and attribution](#18-open-source-license-credit-and-attribution)
19. [Responsible use](#19-responsible-use)
20. [Future development ideas](#20-future-development-ideas)
21. [Team](#21-team)
22. [Glossary](#22-glossary)

---

## 1. Summary

HeyMynah is a **voice studio that runs on your own computer**. It can:

- **Speak:** turn any text into natural speech in many voices and languages.
- **Clone:** copy a voice from 10–30 seconds of clear recording.
- **Design:** create a brand-new voice from a written description.
- **Listen:** turn recordings and live dictation into text (speech to text).
- **Produce:** build multi-voice stories, podcasts and audiobooks on a timeline.
- **Connect:** give scripts, apps and AI agents a voice through a REST API, an
  OpenAI-compatible endpoint and an MCP server.

Everything runs locally. Voices, recordings, generated audio and transcripts stay on the machine
that runs the engine. There are no accounts, no subscriptions, no analytics and no tracking.

HeyMynah has three parts that work together:

| Part | What it is | Built with |
| --- | --- | --- |
| **Engine** | The "brain": runs the AI models, stores data, serves the API | Python 3.12, FastAPI, PyTorch, SQLite |
| **Studio** | The window you work in | React, TypeScript, Vite, Tailwind CSS |
| **Desktop app** | Packs the studio and the engine into one installable app | Rust, Tauri 2 |

The name comes from the **mynah**, India's talking bird, famous for copying the voices it hears.

---

## 2. The problem and our answer

**The problem.** Most AI voice tools live in the cloud. You upload your voice and your scripts
to someone else's server, you pay per character or per month, you need an internet connection,
and you have little control over where your voice data ends up.

**Our answer.** HeyMynah brings the whole voice studio to your own computer:

| Cloud voice tools | HeyMynah |
| --- | --- |
| Your voice and text are uploaded | Everything stays on your machine |
| Monthly fees or per-character pricing | Free and open source |
| Needs internet for every request | Works offline once models are downloaded |
| One vendor's models | Nine engines; pick the best for each job |
| Closed API | Open REST API, OpenAI-compatible endpoint and MCP server |
| Account and tracking | No account, no analytics |

---

## 3. Who it is for

| User | How they use HeyMynah |
| --- | --- |
| **Content creators and YouTubers** | Narration, voice-overs and intros in their own cloned voice |
| **Podcasters** | Multi-host episodes on the Stories timeline |
| **Authors and educators** | Audiobooks and lesson audio in many languages |
| **Developers** | Speech and transcription for their apps through the API |
| **AI agent users** | Coding agents that speak results aloud through MCP |
| **Accessibility users** | Reading text aloud; dictation into any app |
| **Privacy-sensitive teams** | Voice work that must never leave the company's machines |
| **Researchers and students** | Comparing nine speech engines side by side |

---

## 4. Features at a glance

| Area | Highlights |
| --- | --- |
| **Speak** | Text to speech; long text split into chunks and joined with a crossfade; per-take language, model and effects; timeline of every take with play, favorite, retry, versions and export |
| **Voices** | Three ways to make a voice: clone from audio, pick a built-in voice, or describe one in words; import and export voice files; personality prompts; default effects per voice; output channels |
| **Stories** | Multi-track timeline; drag, trim, split, duplicate, change volume; add takes or generate new ones in place; export the whole story as one audio file |
| **Listen** | Upload or record audio; Whisper transcription; optional clean-up by a local language model; replay any transcript in any voice; copy or export |
| **Dictation** (desktop) | Global push-to-talk shortcut from any app; auto-paste into the focused text field |
| **Effects** | Pitch shift, reverb, delay, chorus/flanger, compressor, high-pass/low-pass filters, gain; save as presets; preview before applying; four built-in presets |
| **Models** | One-click download, load, unload and delete; progress bars; disk sizes; GPU runtime downloads |
| **API** | 125 REST endpoints in 16 groups; interactive docs at `/docs`; OpenAI-compatible `/v1/audio/speech` |
| **AI agents** | MCP server with four tools; a different voice per agent |
| **Look and feel** | 18 themes (default: Porcelain Blue); desktop, tablet and phone layouts |
| **Languages** | Up to 23 speech languages; interface in 9 languages |
| **Hardware** | NVIDIA (CUDA), AMD (ROCm), Intel Arc, Apple Silicon (MLX), or CPU only |

---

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

- Explains in plain words what is stored and where: everything on your own machine.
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

---

## 6. Step-by-step tutorials

### 6.1 Your first take in two minutes

1. Start HeyMynah (see [section 10](#10-installation-and-setup)).
2. Open **Models**, click **Kokoro 82M** and press **Download** (0.3 GB).
3. Open **Voices** → **New Voice** → **Built-in voice**.
4. Choose *Kokoro 82M*, pick **Heart**, name it *Ava* and press **Create Profile**.
5. Go to **Speak**, choose *Kokoro 82M* in the model menu, and click the **Ava** card.
6. Type: *"Hello! This voice was made on my own computer."* and press the **arrow**.
7. Your take appears on the timeline. Press play, star it, or export it from the **⋯** menu.

### 6.2 Clone your own voice

1. Record 10–30 seconds of yourself reading a paragraph in a quiet room.
2. **Create Voice** → **Clone from audio** → **Upload** the file, or **Record** directly.
3. Type exactly what you said into **Reference Text**.
4. Name the voice, tick the permission box and press **Create Profile**.
5. On **Speak**, choose a cloning model (for example *Qwen3-TTS 1.7B* or *Chatterbox*), select
   your voice and generate.
6. If the result doesn't sound right, add a second sample in **Voices**, or try another cloning
   engine.

### 6.3 Build a two-host podcast

1. Create two voices, for example *Mira* and *Kai*.
2. **Stories** → **New Story** → name it *"Episode 1"*.
3. In the box under the script, choose *Mira* and type her first line; it is generated and added
   to the story.
4. Switch to *Kai* and type his reply. Repeat for the whole conversation.
5. On the timeline, drag lines to adjust the timing, trim pauses, and lower the volume of any
   line that is too loud.
6. Press **Export Audio** to save the episode as one file.

### 6.4 Transcribe a meeting recording

1. **Models** → download **Whisper Turbo**.
2. **Listen** → upload the recording.
3. Read the transcript.
   - Press **Refine** to clean it up (this needs a Qwen3 model).
   - Use **Copy** or **Export** to take the text with you.
4. Optional: **Play as …** reads the transcript aloud in any voice.

### 6.5 Dictate into any app (desktop app)

1. **Settings → Captures**: turn on **Global shortcut** and **Auto-paste**.
2. Click into any text field in any app (email, chat, document).
3. Hold **Right Ctrl + Right Shift** (Windows) or **Right ⌘ + Right ⌥** (macOS), speak, then
   release.
4. The text is typed in for you. It is also saved under **Listen**.

### 6.6 Apply an effect to a take

1. On the Speak timeline, open a take's **⋯** menu → **Apply Effects**. Or choose an effect preset in
   the **Effects** menu before generating.
2. Pick a preset such as **Radio** or **Deep Voice**, and preview it.
3. Apply it. A new **version** of the take is created; the original stays available.

### 6.7 Let an AI coding agent speak

1. **Settings → MCP** → copy the **HTTP** snippet.
2. Paste it into your agent's MCP settings (Cursor, Windsurf, VS Code or similar).
3. Ask the agent to "say *build finished* using HeyMynah". The agent calls `heymynah_speak`.
4. Optional: in **Settings → MCP**, bind the agent's client ID to a specific voice.

### 6.8 Use HeyMynah from your own code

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

## 7. Speech engines, models and languages

### 7.1 Text-to-speech engines

| Engine | Model sizes (download) | Languages | Voice types | Best for | License |
| --- | --- | --- | --- | --- | --- |
| **Qwen3-TTS** | 1.7B (3.6 GB), 0.6B (2.3 GB) | 10 | Cloned | High-quality multilingual cloning | Apache-2.0 |
| **Qwen3-TTS CustomVoice** | 1.7B (3.6 GB), 0.6B (1.7 GB) | 10 | Preset (9 voices) | Natural-language delivery control: tone, emotion, pace | Apache-2.0 |
| **Qwen3-TTS VoiceDesign** | 1.7B (3.6 GB) | 10 | Designed | Making a voice from a written description | Apache-2.0 |
| **Chatterbox** | 3.0 GB | 23 | Cloned | Widest language coverage for cloning | MIT |
| **Chatterbox Turbo** | 3.8 GB | English | Cloned | Fast English with tags like `[laugh]`, `[sigh]` | MIT |
| **LuxTTS** | 1.0 GB | English | Cloned | Light and fast; works well on CPU; 48 kHz output | Apache-2.0 |
| **HumeAI TADA** | 1B (3.7 GB), 3B multilingual (8.3 GB) | English / 10 | Cloned | Expressive, very long coherent speech | Llama 3.2 Community License |
| **Kokoro** | 82M (0.3 GB) | 8 | Preset (50+ voices) | Fastest and lightest; real-time on CPU | Apache-2.0 |
| **OmniVoice** | 3.0 GB | 23 | Cloned | Multilingual cloning (non-commercial use only) | Non-commercial |

**Which engine should I use?**

| Situation | Engine |
| --- | --- |
| Fast results on any computer | Kokoro |
| Best quality clone of your voice | Qwen3-TTS 1.7B |
| Clone in a less common language | Chatterbox (23 languages) |
| A brand-new voice without any recording | Qwen3-TTS VoiceDesign |
| No GPU | Kokoro or LuxTTS |
| Selling the audio commercially | Avoid OmniVoice; TADA needs "Built with Llama" credit |

### 7.2 Speech-to-text and language models

| Model | Sizes | Used for | License |
| --- | --- | --- | --- |
| **Whisper** | Base (0.3 GB), Small, Medium, Large, Turbo (1.5 GB) | Transcription in Listen, dictation and the API | Apache-2.0 / MIT |
| **Qwen3** | 0.6B, 1.7B, 4B | Transcript clean-up, voice personalities, `/llm/generate` | Apache-2.0 |

### 7.3 Languages

**Speech** (depending on the engine, up to 23): Arabic, Chinese, Danish, Dutch, English, Finnish,
French, German, Greek, Hebrew, Hindi, Italian, Japanese, Korean, Malay, Norwegian, Polish,
Portuguese, Russian, Spanish, Swahili, Swedish, Turkish.

**Interface** (9): English, Spanish, French, Italian, Japanese, Korean, Portuguese (Brazil),
Chinese (Simplified), Chinese (Traditional).

---

## 8. How HeyMynah works inside

### 8.1 The big picture

```
 ┌──────────────────────────┐        HTTP / JSON         ┌──────────────────────────────────┐
 │  Studio (React app)      │ ─────────────────────────▶ │  Engine (Python, FastAPI)        │
 │  browser / desktop / PWA │ ◀───────────────────────── │  port 17493                       │
 └──────────────────────────┘   audio, events (SSE)      │                                    │
            ▲                                            │  routes ─▶ services ─▶ backends    │
            │ starts the engine,                         │    │          │           │        │
            │ global shortcut, files                     │    ▼          ▼           ▼        │
 ┌──────────────────────────┐                            │  SQLite   audio files   AI models  │
 │  Desktop shell (Tauri)   │                            │  (heymynah.db) (data/)  (Hugging    │
 └──────────────────────────┘                            │                          Face cache)│
                                                         │  /mcp  ◀── AI agents (MCP)         │
 Scripts / apps ── REST or /v1/audio/speech ───────────▶ │  /v1   ◀── OpenAI SDKs             │
                                                         └──────────────────────────────────┘
```

### 8.2 What happens when you press "Speak"

1. The studio sends `POST /generate` with the text, voice, language and model.
2. The engine saves a take with the status *generating* and starts a background task.
3. The right **backend** (Kokoro, Qwen, Chatterbox and so on) loads its model, downloading it
   first if needed.
4. Long text is split into chunks; each chunk is generated, and the chunks are joined with a
   crossfade.
5. The audio is normalized (if enabled), effects are applied (if chosen), and it is saved as a
   WAV file in the data folder.
6. The take's status becomes *completed*. The studio sees the change and shows the take on the
   timeline.

### 8.3 Where data is stored

| What | Where |
| --- | --- |
| Database (voices, takes, stories, captures, settings) | `heymynah.db` (SQLite) in the data folder |
| Generated audio | `generations/` in the data folder |
| Voice samples | `profiles/` in the data folder |
| Recordings and dictation | `captures/` |
| AI models | the standard Hugging Face cache (or `HEYMYNAH_MODELS_DIR`) |
| Studio settings (theme, language, engine address, token) | the browser's local storage |

The data folder is `data/` when you run from source, or the app's data folder when you use the
desktop app (for example `%APPDATA%\app.heymynah.desktop` on Windows). You can choose another
one with `--data-dir`.

### 8.4 Technology stack

| Layer | Technologies |
| --- | --- |
| Studio | React 18, TypeScript, Vite, Tailwind CSS, Radix UI, TanStack Query and Router, Zustand, i18next, wavesurfer.js, dnd-kit |
| Engine | Python 3.12, FastAPI, Uvicorn, Pydantic, SQLAlchemy + SQLite, PyTorch, Transformers, librosa, soundfile, Pedalboard (effects), FastMCP |
| Desktop | Rust, Tauri 2 (dialog, file system, shell, updater and process plugins) |
| Docs website | Next.js, Fumadocs, MDX |
| Tooling | Bun, `just`, Biome, Ruff, pytest, Vitest, cargo (rustfmt, clippy), GitHub Actions, Docker |

---

## 9. Project structure

```
heymynah/
├── app/                 the studio interface (shared by web and desktop)
│   ├── src/components/  screens and building blocks (Speak, Voices, Stories, Settings, …)
│   ├── src/lib/         API client, themes, hooks and helpers
│   ├── src/stores/      app state (Zustand)
│   └── src/i18n/        translations for 9 languages
├── web/                 web and installable phone app (PWA) build
├── tauri/               desktop app: Rust shell (src-tauri/) and installers
├── backend/             the engine
│   ├── routes/          API endpoints, one file per area
│   ├── services/        the work behind the endpoints (generation, stories, captures, …)
│   ├── backends/        one adapter per speech engine, plus Whisper and Qwen3
│   ├── database/        SQLAlchemy models and migrations
│   ├── mcp_server/      the MCP server for AI agents
│   ├── mcp_shim/        stdio helper for agents that can't use HTTP
│   ├── utils/           audio, effects, ffmpeg and other helpers
│   └── tests/           480+ automated tests
├── docs/                documents, screenshots and the documentation website
├── scripts/             start-engine scripts, build and release tools
├── .github/             CI workflows, issue and pull request templates
├── Dockerfile, docker-compose*.yml   container setup
├── justfile             one-word commands for setup, dev, build and tests
├── vercel.json          web hosting configuration
├── CHANGELOG.md         version history (also shown in the app)
├── LICENSE              MIT license
└── README.md            project overview
```

---

## 10. Installation and setup

### 10.1 Requirements

| | Minimum | Recommended |
| --- | --- | --- |
| Operating system | Windows 10+, macOS 11+, Linux | Same |
| Memory | 8 GB RAM | 16 GB RAM or more |
| Disk | 5 GB free (one small engine) | 50 GB+ for every engine |
| Graphics | CPU only works | NVIDIA GPU with CUDA; AMD (ROCm), Intel Arc and Apple Silicon (MLX) are also supported |

To build from source: **Python 3.12**, **Bun**, **Rust** (desktop app only) and optionally
**just**.

### 10.2 Install (all systems)

```bash
git clone https://github.com/senapathiyaswanth/heymynah.git
cd heymynah
just setup
```

`just setup` does four things:
- creates the Python environment in `backend/venv`;
- installs PyTorch for your hardware;
- installs the engine's packages;
- installs the studio's packages with Bun.

### 10.3 Install on Windows without `just`

```powershell
uv python install 3.12
uv venv backend/venv --python 3.12 --seed
backend\venv\Scripts\python -m pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu128
backend\venv\Scripts\python -m pip install -r backend/requirements.txt
backend\venv\Scripts\python -m pip install --no-deps chatterbox-tts hume-tada omnivoice
backend\venv\Scripts\python -m pip install git+https://github.com/QwenLM/Qwen3-TTS.git
bun install
```

Without an NVIDIA GPU, replace `cu128` with `cpu`.

### 10.4 Start it

```bash
bun run dev:all
```

- The engine starts on **port 17493**.
- The studio opens at **http://localhost:5173**, already connected to it.
- If an engine is already running, it is reused.
- Press **Ctrl+C** to stop both.

### 10.5 Ports used

| Port | What |
| --- | --- |
| 17493 | Engine (API, MCP, `/docs`) |
| 5173 | Studio in development mode |
| 4173 | Studio production preview |
| 17600 | Docker (engine and studio together) |
| 3000 | Docs website in development mode |

---

## 11. Ways to run it

| Mode | Studio runs on | Engine runs on | Best for |
| --- | --- | --- | --- |
| **Local** | your computer | your computer | trying it out and development |
| **Desktop app** | the app window | bundled inside the app | everyday use on Windows and macOS |
| **Web (Vercel) + your engine** | Vercel (static files) | each user's own computer | sharing a link |
| **Docker** | inside the container | inside the container | servers and home labs |
| **Phone** | installed web app | your computer, reached over HTTPS | using it on the go |

**Desktop app**
- Build it with `just build-local` (Windows) or `just build` (macOS/Linux).
- The installers (`.msi`, `.exe`, `.dmg`) are written to
  `tauri/src-tauri/target/release/bundle/`.
- The app starts and stops the engine for you.
- Before publishing auto-updates, create a signing key with `bun run generate:keys` and put the
  public key in `tauri/src-tauri/tauri.conf.json`.

**Docker**

```bash
docker compose up --build
docker compose -f docker-compose.yml -f docker-compose.rocm.yml up --build   # AMD GPUs
```

Open `http://127.0.0.1:17600`.

**Web on Vercel**
1. Import the repository in Vercel; `vercel.json` holds the whole configuration.
2. Each visitor runs the engine on their own computer and allows the site:
   `./scripts/start-engine.sh --allow-origin https://your-site.vercel.app`.
3. On first visit the site shows a *Connect your engine* screen with this command.

**Phone**
- Install the studio from the browser.
- Give the engine an HTTPS address on your private network (for example
  `tailscale serve 17493`) and start it with an access token.
- Enter that address and the token on the Connect screen.

Full instructions: [DEPLOYMENT.md](DEPLOYMENT.md).

---

## 12. The API, OpenAI compatibility and AI agents (MCP)

### 12.1 API overview

The engine has **125 endpoints** in 16 groups. Interactive documentation is at
`http://127.0.0.1:17493/docs`.

| Group | Endpoints | What it covers |
| --- | --- | --- |
| engine | 9 | Health, background tasks, cache control, live event stream |
| voices | 19 | Voice profiles (cloned, preset, designed), samples, avatars, import/export |
| generation | 11 | Text to speech, `/speak` shortcut, streaming, retry, audio files |
| history | 9 | Every take: list, search, favorite, export, delete |
| transcription | 1 | Speech to text with Whisper |
| captures | 8 | Recordings and dictation: capture, transcribe, refine |
| stories | 16 | Multi-voice timelines and audio export |
| effects | 11 | Effect presets, previews and take versions |
| channels | 7 | Audio output channels |
| models | 11 | Download, load, unload, inspect models |
| llm | 1 | Local language model text generation |
| gpu | 8 | Optional CUDA and ROCm runtime downloads |
| settings | 4 | Capture and generation defaults |
| mcp | 3 | Per-agent voice bindings |
| openai-compatible | 3 | `/v1/audio/speech` and `/v1/models` |
| cloud | 4 | Optional cloud link (off unless `HEYMYNAH_CLOUD_ENABLED=1`) |

### 12.2 Most used endpoints

| Endpoint | Does |
| --- | --- |
| `GET /health` | Engine status, GPU type, model loaded |
| `GET /profiles` / `POST /profiles` | List / create voices |
| `POST /profiles/{id}/samples` | Add a recording to a cloned voice (`file` + `reference_text`) |
| `POST /generate` | Make a take (`profile_id`, `text`, `language`, optional `engine`, `seed`, `instruct`) |
| `GET /history/{id}` | Status and details of a take |
| `GET /audio/{id}` | Download a take's audio |
| `POST /speak` | One-call speech by voice name (`text`, `profile`) |
| `POST /transcribe` | Speech to text (`file`, optional `model`: base, small, medium, large, turbo) |
| `POST /stories` / `GET /stories/{id}/export-audio` | Create / export a story |
| `POST /v1/audio/speech` | OpenAI-compatible text to speech |

### 12.3 Examples

```bash
# Speak by voice name
curl -X POST http://127.0.0.1:17493/speak \
  -H "Content-Type: application/json" \
  -d '{"text": "Build finished.", "profile": "Ava"}'

# OpenAI-compatible, save as WAV
curl -X POST http://127.0.0.1:17493/v1/audio/speech \
  -H "Content-Type: application/json" \
  -d '{"model": "kokoro", "voice": "Ava", "input": "Hello from HeyMynah", "response_format": "wav"}' \
  -o hello.wav

# Transcribe
curl -X POST http://127.0.0.1:17493/transcribe -F "file=@meeting.wav" -F "model=turbo"
```

If the engine uses an access token, add `-H "Authorization: Bearer <token>"` (or
`X-HeyMynah-Token: <token>`).

### 12.4 AI agents (MCP)

HeyMynah has a built-in MCP (Model Context Protocol) server at `http://127.0.0.1:17493/mcp`.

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

| Tool | Does |
| --- | --- |
| `heymynah_speak` | Speak text in a voice; returns an ID you can check |
| `heymynah_transcribe` | Transcribe audio (base64 or a local file path) |
| `heymynah_list_captures` | Recent recordings and dictations with transcripts |
| `heymynah_list_profiles` | Available voices |

When an agent speaks, HeyMynah chooses the voice in this order:
1. The voice the agent names.
2. The voice bound to that agent's client ID.
3. The global default voice.

Agents that only support *stdio* can use the `heymynah-mcp` helper that ships with the desktop
app.

---

## 13. Configuration reference

### 13.1 Start-engine options

`scripts/start-engine.sh` (macOS/Linux) and `scripts/start-engine.ps1` (Windows):

| Option | Meaning |
| --- | --- |
| `--host <address>` | Where to listen (default `127.0.0.1`; `0.0.0.0` for other devices) |
| `--port <number>` | Port (default 17493) |
| `--data-dir <folder>` | Where to keep the database and audio |
| `--access-token <secret>` | Require this token on every request |
| `--allow-origin <url>` | Allow a website (for example your Vercel site) to use the engine |
| `--no-docs` | Hide the `/docs` page |

### 13.2 Environment variables

| Variable | Meaning |
| --- | --- |
| `HEYMYNAH_ACCESS_TOKEN` | Access token (same as `--access-token`) |
| `HEYMYNAH_CORS_ORIGINS` | Extra allowed website origins, comma-separated |
| `HEYMYNAH_API_DOCS=0` | Hide `/docs` |
| `HEYMYNAH_RATE_LIMIT=<N>` | Maximum requests per minute per client |
| `HEYMYNAH_ACCESS_LOG=1` | Write an audit log of requests |
| `HEYMYNAH_MODELS_DIR` | Store models in this folder instead of the Hugging Face cache |
| `HEYMYNAH_FORCE_CPU=1` | Never use the GPU |
| `HEYMYNAH_COMMERCIAL=1` | Hide engines whose licenses forbid commercial use |
| `HEYMYNAH_FFMPEG_DIR` | Use ffmpeg from this folder (for MP3 export) |
| `HEYMYNAH_CLOUD_ENABLED=1` | Turn on the optional cloud link (off by default) |
| `HEYMYNAH_CLIENT_ID`, `HEYMYNAH_HOST`, `HEYMYNAH_PORT` | Settings for the stdio MCP helper |
| `HEYMYNAH_WEB_PORT` | Studio port for `bun run dev:all` (default 5173) |
| `VITE_SERVER_URL` | Studio build: the engine address to connect to |

---

## 14. Privacy and security

**Privacy**
- No accounts, no analytics, no ads, no tracking cookies.
- Voices, recordings, audio and transcripts are stored only by the engine, on the machine that
  runs it.
- Studio settings live in the browser's local storage.
- The only outside request is the one-time model download from Hugging Face.

**Security protections in the engine**

| Protection | Details |
| --- | --- |
| Local-only by default | Listens on `127.0.0.1`; other devices can't reach it |
| Access token | Required when you open it to a network; accepted as `Authorization: Bearer`, `X-HeyMynah-Token` or `?token=` |
| Website allowlist (CORS) | Only the studio and sites you allow with `--allow-origin` can call it |
| Upload limit | 100 MB per upload |
| Rate limit | Optional, per client (`HEYMYNAH_RATE_LIMIT`) |
| Audit log | Optional (`HEYMYNAH_ACCESS_LOG=1`) |
| API docs switch | `--no-docs` hides `/docs` on shared engines |
| Signed updates | Desktop auto-updates are verified with your signing key |

Report security problems privately: see [SECURITY.md](SECURITY.md).

---

## 15. Quality: tests and continuous integration

Every change pushed to GitHub runs five automatic checks (GitHub Actions, `ci.yml`):

| Job | What it checks |
| --- | --- |
| **Frontend** | Biome lint and format, TypeScript types (app, tests, web, desktop UI), Vitest unit tests, web build |
| **Engine lint** | Ruff lint and Ruff format |
| **Engine tests** | 480+ pytest tests on Python 3.12, with CPU PyTorch and ffmpeg |
| **Desktop** | `cargo fmt --check`, `cargo clippy -D warnings`, `cargo test` |
| **Docs site** | Full Next.js build |

Run the same checks locally:

```bash
bun run ci                       # studio
just check-python && just test   # engine
cd tauri/src-tauri && cargo fmt --check && cargo clippy --all-targets -- -D warnings && cargo test
cd docs && bun run build         # docs website
```

The engine tests don't download any models, so they run in a couple of minutes. An optional
end-to-end suite (`backend/tests/test_all_models_e2e.py`) downloads every model and generates
with each engine.

---

## 16. Performance and hardware tips

- **First use of a model is slower:** it downloads and loads once, and is cached afterwards.
- **No GPU?** Use **Kokoro** or **LuxTTS**; both are fast on a CPU.
- **Little GPU memory?** Use the 0.6B Qwen models, Kokoro or LuxTTS. Unload models you aren't
  using in **Models**.
- **Long text:** a lower *auto-chunking limit* (for example 400–600) can improve quality; a
  longer *crossfade* smooths the joins.
- **Disk space:** keep only the engines you use; delete others from **Models**.
- **Apple Silicon:** Qwen3-TTS and Whisper use MLX automatically for speed.

---

## 17. Troubleshooting

| Problem | Fix |
| --- | --- |
| The engine badge isn't green / "can't connect" | Start the engine (`bun run dev:all` or `start-engine`). Check **Settings → General → Server URL** is `http://127.0.0.1:17493` |
| A voice card is faded out | The selected model can't use that voice type. Pick a model that supports it (for example Kokoro for Kokoro voices) |
| The first take is very slow | The model is downloading; watch **Models** for progress |
| The take failed | Open the take's error and press **Retry**. Check you have enough disk space and GPU memory, or switch to a lighter model |
| The cloned voice sounds wrong | Use 10–30 s of clean speech, make sure the reference text matches exactly, add more samples, or try another engine |
| A hosted site can't reach my engine | Start the engine with `--allow-origin https://your-site`; allow "local network access" if Chrome asks |
| The phone can't connect | Phones need an HTTPS address (for example Tailscale Serve) and an access token |
| Port 17493 is busy | Another engine is running: stop it, or start with `--port` |
| Dictation shortcut doesn't work on Windows | It won't fire while an app running as administrator is focused |
| MP3 export fails | Install ffmpeg or set `HEYMYNAH_FFMPEG_DIR` |

More: the *Troubleshooting* page of the documentation website.

---

## 18. Open source, license, credit and attribution

**HeyMynah is free and open-source software**, released under the **MIT License**:

> Copyright (c) 2026 Senapathi Yaswanth and Iragavarapu Naga Atchuta Neelima

**You may:**
- use HeyMynah for any purpose, including commercial products;
- study and change the source code;
- share copies of it, original or changed.

**You must (MIT license condition):**
- include the copyright notice above and the full [LICENSE](../LICENSE) text in all copies or
  substantial parts of the software.

**We kindly ask you to also (credit for further development):**
- credit the project visibly in your README, About page or credits:
  *"Based on [HeyMynah](https://github.com/senapathiyaswanth/heymynah) by Senapathi Yaswanth and
  Iragavarapu Naga Atchuta Neelima."*;
- link back to this repository;
- send improvements back as pull requests, so everyone benefits.

**Third-party code and models**
- HeyMynah builds on other open-source projects. Their notices are in
  [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) and must stay with any copy.
- AI models keep their own licenses (listed in **Settings → Privacy** and in
  [section 7](#7-speech-engines-models-and-languages)).
  - HumeAI TADA requires "Built with Llama" credit and Meta's acceptable use policy.
  - OmniVoice weights are for **non-commercial use only**.
  - `HEYMYNAH_COMMERCIAL=1` hides engines that don't allow commercial use.

**No warranty:** like all MIT software, HeyMynah is provided "as is", without warranty of any
kind.

---

## 19. Responsible use

Voice cloning is powerful and can be misused. Before cloning or publishing audio:

- **Only clone voices you have permission to use.** The app asks you to confirm this every
  time.
- **Label synthetic audio as synthetic** when you publish it.
- **Never** use HeyMynah to impersonate, defraud, harass or mislead people, or to bypass voice
  authentication.
- Follow the law where you live, and the license of each model.

Full policy: [RESPONSIBLE_USE.md](RESPONSIBLE_USE.md). Community rules:
[CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).

---

## 20. Future development ideas

These are ideas for future versions, not promises:

- Real-time voice conversion (speak in one voice, hear another).
- Speaker separation in transcripts ("who said what").
- Subtitle export (SRT/VTT) from captures and stories.
- Batch generation from a script file or spreadsheet.
- More built-in effect presets and a visual effect editor.
- Signed and notarized desktop releases with automatic updates.
- More interface languages.

Contributions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md), open an issue to discuss the
idea, then send a pull request. Contributions are accepted under the MIT License.

---

## 21. Team

| Name | Role | GitHub |
| --- | --- | --- |
| **Senapathi Yaswanth** | Co-founder: design and engineering across the engine, studio, apps and docs | [@senapathiyaswanth](https://github.com/senapathiyaswanth) |
| **Iragavarapu Naga Atchuta Neelima** | Co-founder: design and engineering across the engine, studio, apps and docs | [@iragavarapunagaatchutaneelima](https://github.com/iragavarapunagaatchutaneelima) |

---

## 22. Glossary

| Term | Meaning |
| --- | --- |
| **Engine** | The Python program that runs the AI models and the API |
| **Studio** | The HeyMynah window (web, desktop or phone) |
| **Take** | One generated audio clip |
| **Voice profile** | A saved voice: cloned, built-in (preset) or designed |
| **Cloning** | Copying a voice from a short recording |
| **Reference text** | The exact words spoken in a cloning recording |
| **Capture** | A recording or dictation, with its transcript |
| **Story** | A multi-voice timeline of takes |
| **Effect preset** | A saved chain of audio effects |
| **Version** | A processed copy of a take (for example with effects); the original is kept |
| **TTS / STT** | Text to speech / speech to text |
| **MCP** | Model Context Protocol, the standard way AI agents call tools |
| **CUDA / ROCm / MLX** | GPU acceleration for NVIDIA / AMD / Apple Silicon |
| **PWA** | Progressive web app, a website you can install like an app |
