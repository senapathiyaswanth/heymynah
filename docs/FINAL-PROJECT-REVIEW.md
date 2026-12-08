# HeyMynah — Final Project Review

Release candidate review, 8 December 2026. This is the project team's own assessment. Every
"verified" statement below is backed by a check that was actually run, listed in
[section 9](#9-testing-and-validation-evidence). Anything not run is marked as not verified.

## 1. Executive summary

HeyMynah is a local-first voice studio: text-to-speech with nine engines, voice cloning and
design, speech-to-text and dictation, multi-voice stories, effects, a REST / OpenAI-compatible /
MCP API, a web studio and a Windows/macOS/Linux desktop app.

This final pass found **no critical or high-severity issues**. Earlier security work (access
token, Host and Origin checks, upload limits, consent, desktop permissions) is intact and covered
by regression tests. This pass made one small maintainability change (deprecated library APIs)
and the documentation corrections from the independent review. Nothing was rebuilt and no model
was downloaded.

**Final score: 83.8 / 100 (8.4 / 10).** The score is held back by testing breadth, not by
known defects. Only Windows was hand-tested; Docker, macOS, Linux and non-NVIDIA GPUs were not
run; only one engine was exercised live in this cycle. The score is a little below the
independent documentation review (8.7 / 10) because this rubric also weighs AI/ML verification and
release readiness, where evidence is thinner.

**Recommendation: approve for publication** as an open-source release with its limitations
disclosed (they are, in the README, report and SECURITY.md).

## 2. Feature inventory

Status key:
- **Verified:** exercised live in this release cycle and covered by automated tests.
- **Tested:** automated tests only.
- **Partly verified:** implemented, but only some paths or platforms were exercised.
- **Not verified:** implemented, never run in this cycle.

| Feature | Where it lives | Status | Evidence |
| --- | --- | --- | --- |
| Text-to-speech, queue, progress (SSE), versions | `backend/routes/generations.py`, `services/generation.py`, `services/task_queue.py` | Verified | Live take with Qwen3-TTS 0.6B on Windows (CUDA); `test_progress`, `test_task_queue_cancellation`, `test_audio_failed_generation` |
| Nine TTS engines | `backend/backends/*` | Partly verified | Live: Qwen3-TTS 0.6B. Others: adapter unit tests (`test_kokoro_trim`, `test_omnivoice_compat`, `test_hume_encode_inference_mode`, `test_qwen_runaway_retry`, …). The all-models end-to-end suite was not run |
| Voice cloning with consent | `services/profiles.py`, `routes/profiles.py` | Verified | Live today: no consent → refused, consent → saved with timestamp; `test_designed_profiles`, `test_profile_archive` |
| Voice deletion (samples, takes, cached voice prompts) | `services/profiles.py`, `utils/cache.py` | Verified | Live earlier in the cycle (prompt files removed); `test_profile_delete_cascade`, `test_engine_protection` |
| Preset voices (Kokoro, Qwen CustomVoice) | `backends/kokoro_backend.py`, `qwen_custom_voice_backend.py` | Tested | Engine-resolution tests |
| Voice design | `backends/qwen_voice_design_backend.py` | Tested | `test_designed_profiles` |
| Personalities / text rewriting | `services/personality.py`, `backends/qwen_llm_backend.py` | Tested | `test_personality_samples` |
| Speech-to-text, refinement | `routes/transcription.py`, `services/transcribe.py`, `services/refinement.py` | Tested | `test_whisper_download`, `test_refinement_collapse`, `test_refinement_samples` |
| Desktop dictation (hotkey, capture, paste) | `tauri/src-tauri/src/*`, `useCaptureRecordingSession.ts` | Not verified | Code reviewed; Rust tests cover key codes; not hand-tested this cycle |
| History, takes, export (WAV/MP3, archives) | `routes/history.py`, `services/export_import.py` | Tested | `test_generation_download`, `test_generation_export_mp3`, `test_profile_archive` |
| Effects and presets | `utils/effects.py` | Tested | `test_effects`, `test_generation_effects_validation` |
| Multi-voice stories and export | `routes/stories.py` | Tested | `test_story_export` |
| Model management (download, cancel, unload, cache move) | `routes/models.py`, `services/*` | Tested | `test_download_cancel`, `test_is_model_cached`, `test_voice_prompt_cache_unload`, migrate guards in `test_engine_protection` |
| REST API (125 operations, 101 paths) | `backend/routes/*` | Tested | `test_openapi_tags`; route tests above |
| OpenAI-compatible `/v1/audio/speech` | `routes/openai_compat.py` | Tested | `test_openai_compat`, `test_openai_compat_integration` |
| MCP server (`/mcp`) | `backend/mcp_server/*` | Tested | `test_mcp_speak`, path rules in `test_engine_protection` |
| Desktop app (Windows) | `tauri/` | Verified | Earlier in the cycle: installer built, all screens load under CSP, network mode creates a token, LAN request without token → 401 |
| Desktop app (macOS, Linux) | `tauri/` | Not verified | Builds exist in CI release workflow; never run |
| Phone / PWA | `web/`, `app/` | Not verified | Responsive layout screenshot only |
| Themes and 9 languages | `app/src/i18n`, themes | Tested | `i18n.test.ts`, `locales.test.ts`, `themes.test.ts`; key parity: 0 missing keys in all 8 non-English locales (checked today) |
| Docker | `Dockerfile`, `docker-compose*.yml` | Not verified | Unit tests for the startup guard; Docker could not be run on the test machine |
| HeyMynah Cloud | `routes/cloud.py` | Tested (off by default) | `test_cloud_gate` |

## 3. Architecture summary

Three parts:
- **Engine:** Python 3.12, FastAPI, SQLAlchemy with SQLite, PyTorch / Transformers / MLX. It
  owns the models, data and all APIs. Middleware, outside in: access log → client id → CORS →
  Host guard → rate limit → access token.
- **Studio:** React 18, TypeScript, Vite, Tailwind, TanStack Query and Router, Zustand,
  i18next. It talks to the engine over HTTP and SSE only.
- **Desktop shell:** Tauri 2 (Rust). It starts the engine on 127.0.0.1 with a per-launch token
  and handles hotkeys, audio capture and paste. Its CSP and capabilities are minimal.

Full diagrams: [PROJECT-REPORT.md, chapter 6](PROJECT-REPORT.md#6-system-architecture).

No circular dependencies or duplicated layers were found that would justify a refactor. The
architecture was left unchanged.

## 4. Findings

| ID | Area | Severity | Evidence | Decision |
| --- | --- | --- | --- | --- |
| F1 | Maintainability | Low | 14 Pydantic `class Config` blocks (`backend/models.py`), `sqlalchemy.ext.declarative` import, an unregistered `slow` pytest mark. Together they caused 16 of the 19 test warnings | **Fixed** (mechanical; behaviour unchanged) |
| F2 | Data integrity | Informational | History import attaches a take to the first voice when no voice name matches (`services/export_import.py`) | **Left unchanged:** the UI success message names the voice it was assigned to, and the report documents it |
| F3 | Docs accuracy | Medium | Fifteen documentation corrections from the independent review (privacy wording, data-flow diagram, licences, references) | **Fixed** |
| F4 | Testing | Medium (limitation) | CI runs on Ubuntu only; one engine live-tested this cycle | **Documented:** needs hardware and a workflow change |
| F5 | Deployment | Medium (limitation) | Docker not run end to end | **Documented,** with the Docker Engine 28.0.0+ requirement |
| F6 | Security | Low (limitation) | One shared token, no encryption at rest, unpinned model revisions | **Documented** in SECURITY.md "Known limits" |
| F7 | Robustness | Informational | Silent `except Exception: pass` when reading saved effect settings | **Left unchanged:** deliberate fallback to "no effects" for old or bad data |

## 5. Changes implemented in this pass

- `backend/models.py`: `class Config` → `model_config = ConfigDict(from_attributes=True)` (14 models).
- `backend/database/models.py`: `declarative_base` imported from `sqlalchemy.orm`.
- `backend/pyproject.toml`: registered the `slow` pytest marker.
- Documentation corrections in:
  - `README.md` and `docs/PROJECT-REPORT.md`;
  - `docs/SECURITY.md` and `docs/THIRD_PARTY_NOTICES.md`;
  - the Docker page of the docs site.
- Two new report diagrams: voice design and upload validation.
- This file.

## 6. Changes intentionally not implemented

- **CI test matrix on Windows/macOS:** this needs a workflow change, and workflows are out of
  scope for this push.
- **Per-client tokens, encryption at rest, pinned model revisions:** each is an architectural
  change, so they stay on the roadmap.
- **History-import fallback (F2):** a behaviour change that would break existing archives, and
  the current behaviour is disclosed.
- **Any rebuild:** none of the changes needed one (see section 10).

## 7. Security assessment

Regression tests cover every control and pass:
- access token: header only, `?token=` for GET/HEAD only, redacted from logs;
- Host and Origin checks; CORS allowlist; per-IP rate limit;
- refusing to start on a network address without a token;
- upload size caps while reading; archive size and file-count caps; safe archive member handling;
- MCP path allowlist, including junction and symlink escapes; model-cache move guards;
- clone consent; prompt-cache deletion; same-server-only redirects for the custom LLM.

Live check today: a request with a foreign `Host` → 403.

There are **no known critical or high-severity vulnerabilities.** The remaining limits are
documented: one shared token, no encryption at rest, unpinned downloads, per-file (not global)
upload quotas, and TLS left to a reverse proxy.

## 8. AI/ML assessment

- **Model handling:**
  - one model loaded per engine, with explicit unload;
  - voice prompts cached per sample;
  - long text split into 800-character chunks with a 50 ms crossfade;
  - output loudness-normalised;
  - progress reported over SSE.
- **Engine compatibility** is enforced per voice type (cloned / preset / designed).
- **Model metadata** (repositories and languages) in the docs was checked against the model
  registry in `backend/backends/__init__.py`.
- **Not done:** no benchmarks, and no quality or speed comparisons. Only Qwen3-TTS 0.6B was run
  live in this cycle. Larger models depend on available memory; Qwen3-TTS 1.7B failed on the
  test laptop because Windows ran out of virtual memory, which is documented in Troubleshooting.

## 9. Testing and validation evidence

| Check | Result | Evidence |
| --- | --- | --- |
| Engine tests (pytest) | Pass | 501 passed, 15 skipped (need models, GPUs or symlink rights); 3 warnings, all from a third-party library |
| Python lint / format (Ruff) | Pass | "All checks passed!", "164 files already formatted" |
| Studio tests (Vitest) | Pass | 102 passed (9 files) |
| Type checks (app, web, tauri) | Pass | `bun run typecheck` exit 0 |
| Frontend lint (Biome) | Pass | 256 files, no issues |
| Rust (fmt, clippy, tests) | Pass | fmt clean, clippy clean, 5 passed, 1 ignored |
| Docs site build | Pass | Next.js build exit 0 |
| Mermaid diagrams | Pass | 19 of 19 render (mermaid 11) |
| Links and anchors | Pass | 0 broken in README, report, SECURITY.md, notices |
| Live engine smoke test (from source) | Pass | health 200; clone without consent refused; with consent saved with timestamp; foreign Host 403 |
| Translation key parity | Pass | 0 missing or extra keys in 8 locales |
| Platform checks | Windows only | macOS, Linux, Docker, AMD/Intel/Apple GPUs not run |
| All-models end-to-end suite | Not run | Would download every model |

## 10. Build and rebuild operations avoided

No engine rebuild, no PyInstaller run, no model downloads (0), no GPU runtime downloads, no
Docker builds. The installers and engine binaries built earlier in this release cycle predate
this pass. The only code changes since then are the deprecation clean-ups in F1, which don't
change behaviour.

## 11. Remaining limitations

- Windows is the only hand-tested platform, and CI runs on Ubuntu.
- Docker has not been run end to end.
- One engine was live-tested in this cycle.
- There are no benchmarks.
- One shared access token, and no encryption at rest.
- Model revisions are not pinned.
- Automatic updates stay off until a release signing key exists.

## 12. Repository cleanup

- **Removed:**
  - the temporary review-handoff folder;
  - a duplicate readme in the docs-site content folder;
  - stale `.gitignore` entries;
  - a trailing blank line in `.gitignore`.
- **Kept:**
  - all source, tests, workflows, licences, notices, screenshots (all 18 are referenced) and lockfiles;
  - local-only folders, ignored by git and never committed: `data/`, `videos/`, virtual
    environments, build outputs.

## 13. Score

| Dimension | Weight | Score /10 | Weighted | Why |
| --- | --- | --- | --- | --- |
| Concept and originality | 10 | 9.0 | 90.0 | Local-first studio combining TTS, cloning, STT, stories, API and MCP |
| Architecture and engineering | 15 | 8.5 | 127.5 | Clear engine / studio / shell split, typed APIs, migrations; some large modules |
| Features and completeness | 15 | 9.0 | 135.0 | Broad, working feature set; a few features not exercised live |
| AI/ML implementation | 15 | 8.0 | 120.0 | Nine engines, caching, chunking; only one engine live-tested, no benchmarks |
| User experience and accessibility | 10 | 8.0 | 80.0 | Polished, 9 languages, themes; no formal accessibility audit |
| Security and privacy | 15 | 8.5 | 127.5 | Strong defaults with regression tests; shared token, no encryption at rest |
| Reliability and testing | 10 | 7.5 | 75.0 | 600+ automated tests; single-OS CI and hand testing |
| Documentation and developer experience | 5 | 9.5 | 47.5 | Two-level README and report, 19 diagrams, consistent figures |
| Deployment and release readiness | 5 | 7.0 | 35.0 | Installers built; Docker and non-Windows builds not run; updates off |
| **Total** | **100** | | **837.5 / 1000 = 83.8 / 100 = 8.4 / 10** | |

**Confidence:** high for the evidence listed; the score would rise mainly through testing on
other platforms and Docker, not through more code changes.

## 14. Owner approval

Recommended. There are no critical or high-severity issues, and the limitations are disclosed.
The commit and push happen only after the owners approve.
