"""Route registration for the HeyMynah API."""

from fastapi import FastAPI

# Groups for /docs and the docs site's API reference, in reading order. Every
# router in this package declares one of these tags (test_openapi_tags.py).
OPENAPI_TAGS = [
    {"name": "engine", "description": "Health, background tasks, cache control and the live event stream."},
    {"name": "voices", "description": "Voice profiles: cloned, preset and designed voices, and their samples."},
    {"name": "generation", "description": "Text to speech, the `/speak` shortcut and generated audio files."},
    {"name": "history", "description": "Every take: list, search, favorite, export and delete."},
    {"name": "transcription", "description": "Speech to text with Whisper."},
    {"name": "captures", "description": "Recordings and dictation: capture, transcribe and refine with an LLM."},
    {"name": "stories", "description": "Multi-voice timelines and their audio export."},
    {"name": "effects", "description": "Effect presets, previews and processed versions of a take."},
    {"name": "channels", "description": "Audio channels: named sets of output devices that voices are routed to."},
    {"name": "models", "description": "Download, load, unload and inspect TTS, Whisper and LLM models."},
    {"name": "llm", "description": "Local LLM text generation."},
    {"name": "gpu", "description": "Optional CUDA and ROCm runtime downloads."},
    {"name": "settings", "description": "Capture and generation defaults."},
    {"name": "mcp", "description": "Per-agent voice bindings for MCP clients."},
    {"name": "openai-compatible", "description": "Drop-in `/v1/audio/speech` and `/v1/models` endpoints."},
    {"name": "cloud", "description": "HeyMynah Cloud (off unless `HEYMYNAH_CLOUD_ENABLED=1`)."},
]


def register_routers(app: FastAPI) -> None:
    """Include all domain routers on the application."""
    from .audio import router as audio_router
    from .captures import router as captures_router
    from .channels import router as channels_router
    from .cloud import router as cloud_router
    from .cuda import router as cuda_router
    from .effects import router as effects_router
    from .events import router as events_router
    from .generations import router as generations_router
    from .health import router as health_router
    from .history import router as history_router
    from .llm import router as llm_router
    from .mcp_bindings import router as mcp_bindings_router
    from .models import router as models_router
    from .openai_compat import router as openai_compat_router
    from .profiles import router as profiles_router
    from .rocm import router as rocm_router
    from .settings import router as settings_router
    from .speak import router as speak_router
    from .stories import router as stories_router
    from .tasks import router as tasks_router
    from .transcription import router as transcription_router

    app.include_router(health_router)
    app.include_router(profiles_router)
    app.include_router(channels_router)
    app.include_router(generations_router)
    app.include_router(history_router)
    app.include_router(transcription_router)
    app.include_router(llm_router)
    app.include_router(captures_router)
    app.include_router(stories_router)
    app.include_router(effects_router)
    app.include_router(audio_router)
    app.include_router(models_router)
    app.include_router(settings_router)
    app.include_router(tasks_router)
    app.include_router(cuda_router)
    app.include_router(rocm_router)
    app.include_router(speak_router)
    app.include_router(mcp_bindings_router)
    app.include_router(events_router)
    app.include_router(cloud_router)
    app.include_router(openai_compat_router)
