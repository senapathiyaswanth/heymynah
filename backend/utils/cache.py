"""
Voice prompt caching utilities.
"""

import hashlib
import logging
from pathlib import Path
from typing import Any, Union

import torch

from .. import config

logger = logging.getLogger(__name__)


def _get_cache_dir() -> Path:
    """Get cache directory from config."""
    return config.get_cache_dir()


# In-memory cache - can store dict (voice prompt) or tensor (legacy)
_memory_cache: dict[str, Union[torch.Tensor, dict[str, Any]]] = {}


def get_cache_key(audio_path: str, reference_text: str) -> str:
    """
    Generate cache key from audio file and reference text.

    Args:
        audio_path: Path to audio file
        reference_text: Reference text

    Returns:
        Cache key (MD5 hash)
    """
    # Read audio file
    with open(audio_path, "rb") as f:
        audio_bytes = f.read()

    # Combine audio bytes and text
    combined = audio_bytes + reference_text.encode("utf-8")

    # Generate hash
    return hashlib.md5(combined).hexdigest()


def get_cached_voice_prompt(
    cache_key: str,
) -> Union[torch.Tensor, dict[str, Any]] | None:
    """
    Get cached voice prompt if available.

    Args:
        cache_key: Cache key

    Returns:
        Cached voice prompt (dict or tensor) or None
    """
    # Check in-memory cache
    if cache_key in _memory_cache:
        return _memory_cache[cache_key]

    # Check disk cache
    cache_file = _get_cache_dir() / f"{cache_key}.prompt"
    if cache_file.exists():
        try:
            prompt = torch.load(cache_file, weights_only=True)
            _memory_cache[cache_key] = prompt
            return prompt
        except Exception:
            # Cache file corrupted, delete it
            cache_file.unlink()

    return None


def cache_voice_prompt(
    cache_key: str,
    voice_prompt: Union[torch.Tensor, dict[str, Any]],
) -> None:
    """
    Cache voice prompt to memory and disk.

    Args:
        cache_key: Cache key
        voice_prompt: Voice prompt (dict or tensor)
    """
    # Store in memory
    _memory_cache[cache_key] = voice_prompt

    # Store on disk (torch.save can handle both dicts and tensors)
    cache_file = _get_cache_dir() / f"{cache_key}.prompt"
    torch.save(voice_prompt, cache_file)


def clear_voice_prompt_memory_cache() -> None:
    """
    Drop the in-memory voice prompt cache without touching the disk cache.

    Backends call this when a TTS model unloads: the cached prompts (tensors
    or device-backed dicts produced by that model) would otherwise keep
    referencing memory forever, since nothing else ever clears this
    process-lifetime dict. The disk cache is left alone, so the next
    generation just reloads the prompt from disk instead of recomputing it.
    """
    _memory_cache.clear()


def clear_voice_prompt_cache() -> int:
    """
    Clear all voice prompt caches (memory and disk).

    Returns:
        Number of cache files deleted
    """
    # Clear memory cache
    _memory_cache.clear()

    # Clear disk cache
    cache_dir = _get_cache_dir()
    deleted_count = 0

    if cache_dir.exists():
        # Delete prompt cache files
        for cache_file in cache_dir.glob("*.prompt"):
            try:
                cache_file.unlink()
                deleted_count += 1
            except Exception as e:
                logger.warning("Failed to delete cache file %s: %s", cache_file, e)

        # Delete combined audio files
        for audio_file in cache_dir.glob("combined_*.wav"):
            try:
                audio_file.unlink()
                deleted_count += 1
            except Exception as e:
                logger.warning("Failed to delete combined audio file %s: %s", audio_file, e)

    return deleted_count


# Prefixes the backends put in front of get_cache_key() (see the create_voice_prompt
# implementations in backend/backends/): plain for Qwen/MLX, then TADA, LuxTTS, OmniVoice.
VOICE_PROMPT_KEY_PREFIXES = ("", "tada_", "luxtts_", "omnivoice_")


def forget_voice_prompts(audio_text_pairs) -> int:
    """
    Delete the cached voice prompts ("voice fingerprints") made from these recordings.

    Each pair is ``(audio_path, reference_text)``, exactly as passed to the backend's
    ``create_voice_prompt``. Call this *before* the audio files are deleted, because the
    cache key is computed from the audio bytes.

    Returns:
        Number of cache files deleted
    """
    cache_dir = _get_cache_dir()
    deleted = 0
    for audio_path, reference_text in audio_text_pairs:
        try:
            key = get_cache_key(str(audio_path), reference_text)
        except OSError:
            continue
        for prefix in VOICE_PROMPT_KEY_PREFIXES:
            full_key = prefix + key
            _memory_cache.pop(full_key, None)
            cache_file = cache_dir / f"{full_key}.prompt"
            if cache_file.exists():
                try:
                    cache_file.unlink()
                    deleted += 1
                except Exception as e:
                    logger.warning("Failed to delete voice prompt cache %s: %s", cache_file, e)
    return deleted


def combined_prompt_sources(profile_id: str, fallback_texts: list[str]) -> list[tuple[str, str]]:
    """``(combined_audio_path, combined_text)`` for every combined-sample cache file of a profile."""
    cache_dir = _get_cache_dir()
    if not cache_dir.exists():
        return []
    sources = []
    for audio_file in cache_dir.glob(f"combined_{profile_id}_*.wav"):
        text_file = audio_file.with_suffix(".txt")
        if text_file.exists():
            text = text_file.read_text(encoding="utf-8")
        else:
            text = " ".join(fallback_texts)
        sources.append((str(audio_file), text))
    return sources


def clear_profile_cache(profile_id: str) -> int:
    """
    Clear cache files for a specific profile.

    Args:
        profile_id: Profile ID

    Returns:
        Number of cache files deleted
    """
    cache_dir = _get_cache_dir()
    deleted_count = 0

    if cache_dir.exists():
        # Delete combined audio files (and their saved texts) for this profile
        pattern = f"combined_{profile_id}_*"
        for audio_file in cache_dir.glob(pattern):
            try:
                audio_file.unlink()
                deleted_count += 1
            except Exception as e:
                logger.warning("Failed to delete combined audio file %s: %s", audio_file, e)

    return deleted_count
