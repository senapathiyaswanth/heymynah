# Contributing to HeyMynah

Thank you for your interest in contributing to HeyMynah! This document provides guidelines and instructions for contributing.

## Code of Conduct

Everyone taking part in HeyMynah is expected to follow the
[Code of Conduct](CODE_OF_CONDUCT.md). Voice cloning has real potential for harm, so
please also read [RESPONSIBLE_USE.md](RESPONSIBLE_USE.md) before working on the
cloning features.

## Getting Started

### Prerequisites

- **[Bun](https://bun.sh)** - Fast JavaScript runtime and package manager
  ```bash
  curl -fsSL https://bun.sh/install | bash
  ```

- **[Python 3.12](https://python.org)** - For backend development. HeyMynah pins its
  virtual environment to 3.12 to match CI, because some dependencies have no 3.13
  release yet. On Debian/Ubuntu also install `python3.12-venv`.
  ```bash
  python3.12 --version  # Should be 3.12.x
  ```

- **[Rust](https://rustup.rs)** - For Tauri desktop app (installed automatically by Tauri CLI)
  ```bash
  rustc --version  # Check if installed
  ```
- **[Tauri Prerequisites](https://v2.tauri.app/start/prerequisites)** - Tauri-specific system dependencies (varies by OS).

- **Git** - Version control

### Development Setup

Install [just](https://github.com/casey/just) (`brew install just`, `cargo install just`, or `winget install Casey.Just`), then:

```bash
git clone https://github.com/YOUR_USERNAME/heymynah.git
cd heymynah

just setup   # creates venv, installs Python + JS deps
just dev     # starts backend + desktop app
```

`just setup` handles everything automatically, including:
- Creating a Python virtual environment pinned to 3.12 (recreating it if an existing venv is on the wrong version)
- Installing Python dependencies (with CUDA PyTorch on Windows if an NVIDIA GPU is detected)
- Installing MLX dependencies on Apple Silicon
- Installing JavaScript dependencies

`just dev` starts the backend and desktop app together. If a backend is already running (e.g. from `just dev-backend` in another terminal), it detects it and only starts the frontend.

Other useful commands:

```bash
just dev-web       # backend + web app (no Tauri/Rust build)
just dev-backend   # backend only
just dev-frontend  # Tauri app only (backend must be running)
just kill          # stop all dev processes
just clean-all     # nuke everything and start fresh
just --list        # see all available commands
```

> **Note:** In dev mode, the app connects to a manually-started Python server.
> The bundled server binary is only used in production builds.

#### Windows Notes

The justfile works natively on Windows via PowerShell. No WSL or Git Bash required. On Windows with an NVIDIA GPU, `just setup` automatically installs CUDA-enabled PyTorch for GPU acceleration. Python 3.12 is located via the `py -3.12` launcher; install it with `winget install -e --id Python.Python.3.12` if it's missing.

### Model Downloads

Models are automatically downloaded from HuggingFace Hub on first use:
- **Whisper** (transcription): Auto-downloads on first transcription
- **Qwen3-TTS** (voice cloning): Auto-downloads on first generation (~2-4GB)

First-time usage will be slower due to model downloads, but subsequent runs will use cached models.

### Building

**Build production app:**

```bash
just build        # Build CPU server binary + Tauri installer
```

On Windows, to build with CUDA support for local testing:

```bash
just build-local  # Build CPU + CUDA server binaries + Tauri installer
```

This builds the CPU sidecar (bundled with the app), the CUDA binary (placed in `%APPDATA%/app.heymynah.desktop/backends/` for runtime GPU switching), and the installable Tauri app.

Creates platform-specific installers (`.dmg`, `.msi`, `.AppImage`) in `tauri/src-tauri/target/release/bundle/`.

**Individual build targets:**

```bash
just build-server       # CPU server binary only
just build-server-cuda  # CUDA server binary only (Windows)
just build-tauri        # Tauri desktop app only
just build-web          # Web app only
```

**Building with local Qwen3-TTS development version:**

If you're actively developing or modifying the Qwen3-TTS library, set the `QWEN_TTS_PATH` environment variable to point to your local clone:

```bash
export QWEN_TTS_PATH=~/path/to/your/Qwen3-TTS
just build-server
```

This makes PyInstaller use your local qwen-tts version instead of the pip-installed package.

### Generate OpenAPI Client

After starting the backend server:
```bash
./scripts/generate-api.sh
```
This downloads the OpenAPI schema and generates the TypeScript client in `app/src/lib/api/`

### Convert Assets to Web Formats

To optimize images and videos for the web, run:
```bash
bun run convert:assets
```

This script:
- Converts PNG → WebP (better compression, same quality)
- Converts MOV → WebM (VP9 codec, smaller file size)
- Processes files in `docs/public/`
- **Deletes original files** after successful conversion

**Requirements:** Install `webp` and `ffmpeg`:
```bash
brew install webp ffmpeg
```

> **Note:** Run this before committing new images or videos to keep the repository size small.

## Development Workflow

### 1. Create a Branch

```bash
git checkout -b feature/your-feature-name
# or
git checkout -b fix/your-bug-fix
```

### 2. Make Your Changes

- Write clean, readable code
- Follow existing code style
- Add comments for complex logic
- Update documentation as needed

### 3. Test Your Changes

Run the same checks CI runs before you push:

```bash
bun run ci             # Biome lint + format, type-check (app, tests, web, desktop), Vitest, web build
just check-python      # Ruff lint + format check for the engine
just test              # engine tests (pytest)
```

Without `just`, the engine checks are:

```bash
backend/venv/bin/python -m ruff check backend
backend/venv/bin/python -m ruff format --check backend
backend/venv/bin/python -m pytest backend/tests --ignore=backend/tests/test_all_models_e2e.py
```

(On Windows use `backend/venv/Scripts/python`.) If you touched the desktop shell, also run
`cargo fmt --check`, `cargo clippy --all-targets -- -D warnings` and `cargo test` in
`tauri/src-tauri`. For UI changes, try the flow in the app as well, in light and dark themes.

### 4. Commit Your Changes

Write clear, descriptive commit messages:

```bash
git commit -m "Add feature: voice profile export"
git commit -m "Fix: audio playback stops after 30 seconds"
```

### 5. Push and Create Pull Request

```bash
git push origin feature/your-feature-name
```

Then create a pull request on GitHub with:
- Clear description of changes
- Screenshots (for UI changes)
- Reference to related issues

## Code Style

### TypeScript/React

- Use TypeScript strict mode
- Follow React best practices
- Use functional components with hooks
- Prefer named exports
- Lint and format with Biome: `bun run lint` checks, `bun run lint:fix` fixes
- Put user-facing text in `app/src/i18n/locales/*/translation.json` (all nine languages;
  `locales.test.ts` fails if a key or `{{placeholder}}` is missing). Outside components use
  `i18n.t()` from `@/i18n`

```typescript
// Good
export function ProfileCard({ profile }: { profile: Profile }) {
  return <div>{profile.name}</div>;
}

// Avoid
export const ProfileCard = (props) => { ... }
```

### Python

- Use type hints
- Use async/await for I/O operations
- Lint and format with Ruff (configured in `backend/pyproject.toml`); CI fails on any finding
- Re-raise with `raise ... from e` so the original traceback survives

```python
# Good
async def create_profile(name: str, language: str) -> Profile:
    """Create a new voice profile."""
    ...

# Avoid
def create_profile(name, language):
    ...
```

### Rust

- Follow Rust conventions
- Use meaningful variable names
- Handle errors explicitly
- Format with `cargo fmt`; CI runs `cargo clippy -- -D warnings`

## Project Structure

```
heymynah/
├── app/              # Shared React frontend
│   └── src/
│       ├── components/   # UI components
│       ├── lib/          # Utilities and API client
│       └── hooks/        # React hooks
├── backend/          # Python FastAPI server
│   ├── main.py       # API routes
│   ├── tts.py        # Voice synthesis
│   └── ...
├── tauri/            # Desktop app wrapper
│   └── src-tauri/    # Rust backend
└── scripts/          # Build scripts
```

## Areas for Contribution

### 🐛 Bug Fixes

- Check existing issues for bugs to fix
- Test your fix thoroughly
- Add tests if possible

### ✨ New Features

- Check the roadmap in README.md and open GitHub issues before proposing work.
- Discuss major features in an issue first
- Keep features focused and well-scoped

### 📚 Documentation

- Improve README clarity
- Add code comments
- Write API documentation
- Create tutorials or guides

### 🎨 UI/UX Improvements

- Improve accessibility
- Enhance visual design
- Optimize performance
- Add animations/transitions

### 🔧 Infrastructure

- Improve build process
- Add CI/CD improvements
- Optimize bundle size
- Add testing infrastructure

## API Development

When adding new API endpoints:

1. **Add the route** to the matching module in `backend/routes/` (register new modules in
   `backend/routes/__init__.py`)
2. **Create Pydantic models in `backend/models.py`**
3. **Implement business logic** in `backend/services/`
4. **Add tests** in `backend/tests/` (FastAPI `TestClient`; see `test_access_token.py`)
5. **Update OpenAPI schema** (automatic with FastAPI)
6. **Regenerate TypeScript client:**
   ```bash
   bun run generate:api
   ```
7. **Update `backend/README.md`** with endpoint documentation

## Testing

| Area | Tool | Where | Run |
| --- | --- | --- | --- |
| Engine | pytest | `backend/tests/` | `just test` |
| App logic, themes, translations | Vitest + happy-dom | `app/src/**/*.test.ts` | `bun run test` |
| Components and their accessibility | Testing Library + axe-core | `app/src/**/*.test.tsx` (helpers in `app/src/test/`) | `bun run test` |
| Desktop shell | `cargo test` | `tauri/src-tauri` | `cargo test` |
| Every TTS model end to end | script | `backend/tests/test_all_models_e2e.py` | `just test-models` |

Engine tests run in seconds without downloading models; the few that are slow or change
your environment are opt-in, see [backend/tests/README.md](../backend/tests/README.md). New
code should come with tests, and a bug fix with a test that fails without it.

## Pull Request Process

1. **Update documentation** if needed
2. **Ensure code follows style guidelines**
3. **Test your changes thoroughly**
4. **Update CHANGELOG.md** with your changes
5. **Request review** from maintainers

### PR Checklist

- [ ] `bun run ci` passes (and the engine and Rust checks, if you touched them)
- [ ] Tests added or updated
- [ ] Documentation updated
- [ ] No breaking changes (or documented)
- [ ] CHANGELOG.md updated

## Release Process

Releases are managed by maintainers:

1. **Bump version using bumpversion:**
   ```bash
   # Install bumpversion (if not already installed)
   pip install bumpversion
   
   # Bump patch version (0.1.0 -> 0.1.1)
   bumpversion patch
   
   # Or bump minor version (0.1.0 -> 0.2.0)
   bumpversion minor
   
   # Or bump major version (0.1.0 -> 1.0.0)
   bumpversion major
   ```
   
   This automatically:
   - Updates version numbers in all files (`tauri.conf.json`, `Cargo.toml`, the `package.json` files, `backend/__init__.py`, `backend/pyproject.toml`)
   - Creates a git commit with the version bump
   - Creates a git tag (e.g., `v0.1.1`, `v0.2.0`)

2. **Update CHANGELOG.md** with release notes

3. **Push commits and tags:**
   ```bash
   git push
   git push --tags
   ```

4. **GitHub Actions builds and releases** automatically when tags are pushed

## Troubleshooting

See [docs/content/docs/overview/troubleshooting.mdx](../docs/content/docs/overview/troubleshooting.mdx) for common issues and solutions.

**Quick fixes:**

- **Backend won't start:** Check Python version (must be 3.12), ensure venv is activated, install dependencies
- **Tauri build fails:** Ensure Rust is installed, clean build with `cd tauri/src-tauri && cargo clean`
- **OpenAPI client generation fails:** Ensure backend is running, check `curl http://localhost:17493/openapi.json`

## Questions?

- Open an issue for bugs or feature requests (the templates ask for what we need)
- Report security problems privately, as described in [SECURITY.md](SECURITY.md)
- Check existing issues and discussions
- Review the codebase to understand patterns
- See [docs/content/docs/overview/troubleshooting.mdx](../docs/content/docs/overview/troubleshooting.mdx) for common issues

## Additional Resources

- [README.md](../README.md) - Project overview
- [backend/README.md](../backend/README.md) - API documentation
- [SECURITY.md](SECURITY.md) - Security policy
- [CHANGELOG.md](../CHANGELOG.md) - Version history

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing to HeyMynah! 🎉
