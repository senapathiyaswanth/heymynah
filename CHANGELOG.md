# Changelog

All notable changes to HeyMynah are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/).

## [Unreleased]

### Security

- The engine refuses to start on a network address without an access token, and without a
  token it accepts connections only from this computer (`HEYMYNAH_ALLOW_NO_TOKEN=1` for Docker
  Compose, which publishes on 127.0.0.1 only).
- Desktop *Allow network access* creates a random access token automatically and never opens the
  engine without one (previously it listened on the network with no token).
- Host check against DNS rebinding, and an Origin check that rejects state-changing requests
  from other websites; a `*` in `HEYMYNAH_CORS_ORIGINS` is ignored.
- `?token=` is accepted only for GET/HEAD, is removed from the request log, and a malformed
  token gives 401 instead of 500.
- Rate limiting is keyed on the client IP address, not a header the client chooses.
- Cloning a voice (create or import) requires confirming permission on the server; the time is
  recorded (`clone_consent_at`) and exported. Deleting a voice also deletes its cached voice
  fingerprints.
- MCP `audio_path`: audio files only, inside HeyMynah's data folder or `HEYMYNAH_MCP_AUDIO_DIRS`,
  with one generic error.
- Moving the model cache works only from this computer, only to local folders, and never deletes
  existing folders.
- Upload limits are checked while reading; history import gained the archive-size check.
- The custom LLM endpoint no longer follows redirects to other servers; cloud login sends a
  generic device label instead of the computer's name; Hugging Face hub telemetry is off.
- `--no-docs` also hides `/openapi.json`.
- Automatic desktop update checks run only in builds marked as signed (`VITE_UPDATER_ENABLED=true`);
  other builds never contact GitHub for updates and say so in Settings → General.
- Not yet verified: the Docker setup was not tested end to end for this release (unit and
  startup tests only). Localhost port isolation relies on Docker Engine 28.0.0 or newer.
- Desktop: Content-Security-Policy, no global Tauri object, no shell execute/spawn permission,
  file writes only to files picked in a save dialog, links only http(s)/mailto, folders opened
  only if they are existing local directories, debug commands only in development builds.

### Added

- `bun run dev:all` starts the engine and the web app together, linked, with one
  command (and one Ctrl+C stops both).
- Three themes — Evergreen, Rose Quartz and Sandstone (18 total).
- Commercial build switch (`HEYMYNAH_COMMERCIAL=1`) that hides OmniVoice (non-commercial
  weights) and, as a conservative default, HumeAI TADA (Llama 3.2 Community License, which
  adds conditions) from the model list, the API and the backend.
- Opt-in hardening for an exposed engine: `HEYMYNAH_RATE_LIMIT=<N>` caps requests
  per minute per client IP address (HTTP 429), and `HEYMYNAH_ACCESS_LOG=1` records every
  request. Both are off by default.
- Docker image published to the GitHub Container Registry on each release, and a
  `DEPLOYMENT.md` covering the local, web (Vercel) and cloud (Docker) run modes.
- Optional engine access token (`HEYMYNAH_ACCESS_TOKEN`, `--access-token`). The app
  asks for it when the engine is locked and keeps it in Settings.
- Settings > Privacy page describing what stays local and each model's license.
- Voice cloning asks you to confirm you have permission to use the voice.
- Error and "page not found" screens instead of a blank page.
- `HEYMYNAH_API_DOCS=0` / `--no-docs` hides the API docs.
- Cancel button on model download notifications; cancelling now stops the transfer.
- Export and Delete on the Voices page, with a confirmation step.
- Approximate download size on each model's Download button.
- Listen shows what is missing before you can dictate, with a "Skip refinement" option.
- Ctrl/Cmd+Enter sends text from the composer.
- Every notification is translated; all nine languages now cover every string.
- Automated checks on every pull request: Biome, TypeScript, Vitest (102 tests),
  Ruff, pytest (501 tests), rustfmt, clippy and `cargo test`, plus the web and
  docs builds.
- Code of Conduct, issue and pull request templates, CODEOWNERS and `.editorconfig`.
- The docs site's API reference covers all 101 engine API paths (125 operations; it had 17), grouped
  into 16 documented areas that also organise `/docs`; a test keeps every new route
  in a group.

### Changed

- Faster first load: each page and each language other than English is
  downloaded on demand (main bundle 917 KB -> 306 KB; 85 KB gzipped). Pages are
  fetched in the background afterwards, so navigation stays instant and every
  page works offline.
- Every page passes an automated accessibility audit (axe-core, WCAG 2.2 AA):
  named controls everywhere, one heading per page, no buttons inside buttons,
  keyboard-scrollable panels, readable contrast for small text and icons.
- Requests that don't name a model size use one that is already downloaded,
  so a take never starts a multi-gigabyte download unasked (app, `/speak`,
  MCP and the OpenAI-compatible endpoint).
- The microphone is only requested when you start recording.
- Connection, language and theme settings, Privacy and About open without an engine.
- Simpler default look: flat logo and app icons, plain headings, no animated glow.
- Shorter, plainer README.
- Vite 7 for the app, web and desktop builds; `bun audit` went from 49 advisories
  (1 critical) to none.
- SECURITY.md describes the engine's actual protections: localhost bind, access
  token, CORS allowlist, fixed model sources.
- Tagged releases build unsigned installers when signing keys are not configured,
  instead of failing.

### Fixed

- Unreadable audio uploads return 400 instead of 500.
- Uploads over 100 MB are rejected with 413.
- The service-worker registration moved out of an inline script so the strict
  Content-Security-Policy works.
- Listen page: export works in the browser, no desktop-only calls on the web,
  and the header no longer covers the first line.
- Waveform stays visible after closing and reopening the player.
- Dialogs fit short screens, and closing a notification no longer closes the dialog behind it.
- The Connect screen is no longer cut off at the top on short windows.
- Empty text can't be sent; voice search says when nothing matches.
- Story avatars no longer request pictures that don't exist (404s).
- About shows the real version; the changelog keeps wrapped lines together.
- Accessible names for icon-only buttons; keyboard focus uses the theme colour.
- Button text on the Aurora and Sunset themes was below readable contrast.
- Desktop update notifications never appeared: a stub file shadowed the
  updater hook that shows them.
- The About page's license link was empty, with "MIT" printed beside it.
- About 75 labels and messages were still English-only in other languages
  (story editor, audio player, history, sample dialog, errors).
- Screen readers now pronounce text in the selected language.
- Exporting a preset or designed voice failed ("has no samples"), and every
  export dropped the voice's engine, preset, design prompt, effects and
  personality. Archives now carry all of it (format 1.1; 1.0 archives still
  import), and a failed import no longer leaves a half-made voice behind.
- Effect settings rejected `true`/`false` and `NaN` only by accident (or not
  at all); a bad effects chain on a generate request is now a clear 400 before
  any audio is made, instead of a silently untreated take or a 500.
- Upgrading from the oldest database layout crashed on start ("no such column:
  track"); story timings carry over intact.
- Relative dates were English-only in Italian, Korean and Portuguese.
- History rows work with the keyboard; the story editor no longer re-registers
  its key listener on every render.
- Stopping system-audio capture on the desktop now sends the stop signal
  instead of relying on the channel closing.
- Engine errors keep the original cause (`raise ... from`), and a background
  shutdown task can no longer be garbage-collected before it runs.

## [1.0.0] - 2026-10-07

First release of HeyMynah — AI that listens, understands, and speaks.

### Added

- **Studio Dock layout.** Top bar with section tabs, an in-page composer, a
  horizontally scrolling voice strip and a timeline of every take.
- **Phone and tablet support.** Bottom dock with a raised Listen button, a "More"
  sheet, and full-screen detail views with back navigation on Voices, Stories,
  Listen and Effects.
- **15 themes in five families** (Vibrant, Glossy, Classy, Professional, Bold),
  including the classic Porcelain Blue (blue and white) and Monochrome Print (black and white).
  Each theme sets its own surfaces, button finish, corner shapes, typeface and
  background effects. Porcelain Blue is the default; "Match system" switches
  between Nebula (dark) and Daylight (light).
- **Installable web app (PWA)** with icons, offline app shell and phone meta tags.
- **Vercel deployment** via `vercel.json` and a dedicated `build:vercel` mode.
- **Connect your engine** onboarding for the web app, with copy-ready start
  commands and automatic connection once the engine answers.
- `scripts/start-engine.ps1` / `scripts/start-engine.sh`, which start the engine and
  allow a hosted site's origin.
- Live engine status indicator showing the compute device.
- New HeyMynah logo and app icons.

### Changed

- The engine grants Private Network Access to allow-listed origins, so a hosted
  copy of the web app can reach the engine on the user's computer.
- The web bundle is split into cached vendor chunks (main bundle 1.7 MB → 745 KB).

### Fixed

- Preset voices that had never been downloaded failed with HTTP 500 after a
  cached model loaded, because an offline-only HTTP session was reused.
- The composer stayed disabled after deleting the selected voice.
- A ROCm build test reinstalled PyTorch in the active environment when run by
  default on Windows; it's now opt-in.

[Unreleased]: https://github.com/senapathiyaswanth/heymynah/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/senapathiyaswanth/heymynah/releases/tag/v1.0.0
