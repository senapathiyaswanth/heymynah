# Backend tests

Unit and integration tests for the HeyMynah engine (FastAPI backend).

```bash
# from the repository root
backend/venv/Scripts/python -m pytest backend/tests --ignore=backend/tests/test_all_models_e2e.py   # Windows
backend/venv/bin/python -m pytest backend/tests --ignore=backend/tests/test_all_models_e2e.py       # macOS / Linux
```

Most tests run in seconds with no models downloaded. Some are opt-in because they
are slow or change the environment:

| Test | Enable with | Why it's opt-in |
| --- | --- | --- |
| `test_all_models_e2e.py` | run the file directly | Downloads every model and builds a frozen binary (see `E2E_MODEL_TEST_DESIGN.md`) |
| `test_rocm_build.py::TestRocmBuildE2E` | `HEYMYNAH_TEST_ROCM_BUILD=1` | Swaps PyTorch in the active venv for the ROCm build |
| `test_rocm_requirements.py` install test | `HEYMYNAH_TEST_ROCM_INSTALL=1` | Installs ROCm PyTorch into a temporary venv |
| `test_openai_compat_integration.py` | `HEYMYNAH_TEST_OPENAI_COMPAT_URL` + `_MODEL` | Needs an external OpenAI-compatible server |

Platform-gated tests (Apple Silicon MLX, Python 3.13 `audioop`) skip themselves elsewhere.
