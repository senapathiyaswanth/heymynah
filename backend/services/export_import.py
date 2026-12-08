"""
Voice profile export/import module.

Handles exporting profiles to ZIP archives and importing them back.
Also handles exporting individual generations.
"""

import io
import json
import logging
import zipfile
from pathlib import Path

from sqlalchemy.orm import Session

from .. import config
from ..database import (
    Generation as DBGeneration,
    GenerationVersion as DBGenerationVersion,
    ProfileSample as DBProfileSample,
    VoiceProfile as DBVoiceProfile,
)
from ..models import VoiceProfileCreate, VoiceProfileResponse
from ..utils.effects import validate_effects_chain
from .profiles import add_profile_sample, create_profile, delete_profile

logger = logging.getLogger(__name__)

# 1.0 archives held name, description and language only (cloned voices).
# 1.1 adds what a preset, designed or tuned voice needs to come back intact.
PROFILE_ARCHIVE_VERSION = "1.1"

# Imports are read into memory, so cap what an archive may expand to. The
# upload itself is already capped at 100 MB; this stops a small, highly
# compressed archive from inflating far beyond it.
MAX_ARCHIVE_UNCOMPRESSED_BYTES = 512 * 1024 * 1024
MAX_ARCHIVE_ENTRIES = 1000


def _check_archive_size(zip_file: zipfile.ZipFile) -> None:
    entries = zip_file.infolist()
    if len(entries) > MAX_ARCHIVE_ENTRIES:
        raise ValueError(f"Archive has too many files ({len(entries)}; the limit is {MAX_ARCHIVE_ENTRIES})")
    total = sum(entry.file_size for entry in entries)
    if total > MAX_ARCHIVE_UNCOMPRESSED_BYTES:
        raise ValueError(
            f"Archive expands to {total // (1024 * 1024)} MB; the limit is "
            f"{MAX_ARCHIVE_UNCOMPRESSED_BYTES // (1024 * 1024)} MB"
        )


def _get_unique_profile_name(name: str, db: Session) -> str:
    """
    Get a unique profile name by appending a number if needed.

    Args:
        name: Original profile name
        db: Database session

    Returns:
        Unique profile name
    """
    base_name = name
    counter = 1

    while True:
        existing = db.query(DBVoiceProfile).filter_by(name=name).first()
        if not existing:
            return name

        name = f"{base_name} ({counter})"
        counter += 1


def export_profile_to_zip(profile_id: str, db: Session) -> bytes:
    """
    Export a voice profile to a ZIP archive.

    Args:
        profile_id: Profile ID to export
        db: Database session

    Returns:
        ZIP file contents as bytes

    Raises:
        ValueError: If the profile is missing, or is a cloned voice without samples
    """
    # Get profile
    profile = db.query(DBVoiceProfile).filter_by(id=profile_id).first()
    if not profile:
        raise ValueError(f"Profile {profile_id} not found")

    voice_type = profile.voice_type or "cloned"

    # Preset and designed voices are fully described by their settings; a
    # cloned voice is nothing without the recordings it was cloned from.
    samples = db.query(DBProfileSample).filter_by(profile_id=profile_id).all()
    if voice_type == "cloned" and not samples:
        raise ValueError(f"Profile {profile_id} has no samples to export")

    # Create ZIP in memory
    zip_buffer = io.BytesIO()

    with zipfile.ZipFile(zip_buffer, "w", zipfile.ZIP_DEFLATED) as zip_file:
        # Check if profile has avatar
        has_avatar = False
        if profile.avatar_path:
            avatar_path = config.resolve_storage_path(profile.avatar_path)
            if avatar_path is not None and avatar_path.exists():
                has_avatar = True
                # Add avatar to ZIP root with original extension
                avatar_ext = avatar_path.suffix
                zip_file.write(avatar_path, f"avatar{avatar_ext}")

        # Create manifest.json
        manifest = {
            "version": PROFILE_ARCHIVE_VERSION,
            "profile": {
                "name": profile.name,
                "description": profile.description,
                "language": profile.language,
                "voice_type": voice_type,
                "preset_engine": profile.preset_engine,
                "preset_voice_id": profile.preset_voice_id,
                "design_prompt": profile.design_prompt,
                "default_engine": profile.default_engine,
                "personality": profile.personality,
                "effects_chain": json.loads(profile.effects_chain) if profile.effects_chain else None,
                "clone_consent_at": profile.clone_consent_at.isoformat() if profile.clone_consent_at else None,
            },
            "has_avatar": has_avatar,
        }
        zip_file.writestr("manifest.json", json.dumps(manifest, indent=2))

        # Create samples.json mapping
        samples_data = {}
        for sample in samples:
            # Get filename from audio_path (should be {sample_id}.wav)
            audio_path = config.resolve_storage_path(sample.audio_path)
            if audio_path is None:
                raise ValueError(f"Audio file not found: {sample.audio_path}")
            filename = audio_path.name

            # Read audio file
            if not audio_path.exists():
                raise ValueError(f"Audio file not found: {audio_path}")

            # Add to samples directory in ZIP
            zip_path = f"samples/{filename}"
            zip_file.write(audio_path, zip_path)

            # Map filename to reference text
            samples_data[filename] = sample.reference_text

        zip_file.writestr("samples.json", json.dumps(samples_data, indent=2))

    zip_buffer.seek(0)
    return zip_buffer.read()


async def import_profile_from_zip(file_bytes: bytes, db: Session, clone_consent: bool = False) -> VoiceProfileResponse:
    """
    Import a voice profile from a ZIP archive.

    Args:
        file_bytes: ZIP file contents
        db: Database session

    Returns:
        Created profile

    Raises:
        ValueError: If ZIP is invalid or missing required files
    """
    zip_buffer = io.BytesIO(file_bytes)
    profile = None

    try:
        with zipfile.ZipFile(zip_buffer, "r") as zip_file:
            _check_archive_size(zip_file)

            # Validate ZIP structure
            namelist = zip_file.namelist()

            if "manifest.json" not in namelist:
                raise ValueError("ZIP archive missing manifest.json")

            if "samples.json" not in namelist:
                raise ValueError("ZIP archive missing samples.json")

            # Read manifest
            manifest_data = json.loads(zip_file.read("manifest.json"))

            if "version" not in manifest_data:
                raise ValueError("Invalid manifest.json: missing version")

            if "profile" not in manifest_data:
                raise ValueError("Invalid manifest.json: missing profile")

            profile_data = manifest_data["profile"]
            if not isinstance(profile_data, dict):
                raise ValueError("Invalid manifest.json: profile must be an object")

            # Read samples mapping
            samples_data = json.loads(zip_file.read("samples.json"))

            if not isinstance(samples_data, dict):
                raise ValueError("Invalid samples.json: must be a dictionary")

            # Archives from 1.0 carry no voice type: they are cloned voices.
            voice_type = profile_data.get("voice_type") or "cloned"
            if voice_type == "cloned" and not samples_data:
                raise ValueError("Archive holds a cloned voice but no samples")
            if voice_type == "cloned" and not clone_consent:
                raise ValueError(
                    "This archive holds a cloned voice. Confirm you have permission from the person "
                    "whose voice this is before importing it."
                )

            # Get unique profile name
            original_name = profile_data.get("name", "Imported Profile")
            unique_name = _get_unique_profile_name(original_name, db)

            # Create profile
            profile_create = VoiceProfileCreate(
                name=unique_name,
                description=profile_data.get("description"),
                language=profile_data.get("language", "en"),
                voice_type=voice_type,
                preset_engine=profile_data.get("preset_engine"),
                preset_voice_id=profile_data.get("preset_voice_id"),
                design_prompt=profile_data.get("design_prompt"),
                default_engine=profile_data.get("default_engine"),
                personality=profile_data.get("personality"),
                clone_consent=clone_consent,
            )

            profile = await create_profile(profile_create, db)

            # Effects are optional: an archive made by a release whose effects
            # differ from this one still brings the voice back, just untreated.
            effects_chain = profile_data.get("effects_chain")
            if effects_chain:
                error = validate_effects_chain(effects_chain)
                if error:
                    logger.warning("Imported profile %s: dropping effects chain (%s)", profile.id, error)
                else:
                    db_profile = db.query(DBVoiceProfile).filter_by(id=profile.id).one()
                    db_profile.effects_chain = json.dumps(effects_chain)
                    db.commit()

            # Extract and add samples
            profile_dir = config.get_profiles_dir() / profile.id
            profile_dir.mkdir(parents=True, exist_ok=True)

            # Handle avatar if present
            avatar_files = [f for f in namelist if f.startswith("avatar.")]
            if avatar_files:
                try:
                    avatar_file = avatar_files[0]
                    # Extract to temporary file
                    import tempfile

                    with tempfile.NamedTemporaryFile(suffix=Path(avatar_file).suffix, delete=False) as tmp:
                        tmp.write(zip_file.read(avatar_file))
                        tmp_path = tmp.name

                    try:
                        from .profiles import upload_avatar

                        await upload_avatar(profile.id, tmp_path, db)
                    finally:
                        Path(tmp_path).unlink(missing_ok=True)
                except Exception:
                    # Avatar import is optional - continue even if it fails
                    pass

            for filename, reference_text in samples_data.items():
                # Validate filename
                if not filename.endswith(".wav"):
                    raise ValueError(f"Invalid sample filename: {filename} (must be .wav)")

                # Extract audio file to temp location
                zip_path = f"samples/{filename}"

                if zip_path not in namelist:
                    raise ValueError(f"Sample file not found in ZIP: {zip_path}")

                # Extract to temporary file
                import tempfile

                with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
                    tmp.write(zip_file.read(zip_path))
                    tmp_path = tmp.name

                try:
                    # Add sample to profile
                    await add_profile_sample(
                        profile.id,
                        tmp_path,
                        reference_text,
                        db,
                    )
                finally:
                    # Clean up temp file
                    Path(tmp_path).unlink(missing_ok=True)

            from .profiles import get_profile

            return await get_profile(profile.id, db) or profile

    except Exception as e:
        # Never leave a half-imported voice behind.
        if profile is not None:
            db.rollback()
            await delete_profile(profile.id, db)
        if isinstance(e, zipfile.BadZipFile):
            raise ValueError("Invalid ZIP file") from None
        if isinstance(e, json.JSONDecodeError):
            raise ValueError(f"Invalid JSON in archive: {e}") from e
        if isinstance(e, ValueError):
            raise
        raise ValueError(f"Error importing profile: {e!s}") from e


def export_generation_to_zip(generation_id: str, db: Session) -> bytes:
    """
    Export a generation to a ZIP archive.

    Args:
        generation_id: Generation ID to export
        db: Database session

    Returns:
        ZIP file contents as bytes

    Raises:
        ValueError: If generation not found
    """
    # Get generation
    generation = db.query(DBGeneration).filter_by(id=generation_id).first()
    if not generation:
        raise ValueError(f"Generation {generation_id} not found")

    # Get profile info
    profile = db.query(DBVoiceProfile).filter_by(id=generation.profile_id).first()
    if not profile:
        raise ValueError(f"Profile {generation.profile_id} not found")

    # Get all versions for this generation
    versions = (
        db.query(DBGenerationVersion)
        .filter_by(generation_id=generation_id)
        .order_by(DBGenerationVersion.created_at)
        .all()
    )

    # Create ZIP in memory
    zip_buffer = io.BytesIO()

    with zipfile.ZipFile(zip_buffer, "w", zipfile.ZIP_DEFLATED) as zip_file:
        # Build version manifest entries
        version_entries = []
        for v in versions:
            v_path = config.resolve_storage_path(v.audio_path)
            effects_chain = None
            if v.effects_chain:
                effects_chain = json.loads(v.effects_chain)
            version_entries.append(
                {
                    "id": v.id,
                    "label": v.label,
                    "is_default": v.is_default,
                    "effects_chain": effects_chain,
                    "filename": v_path.name,
                }
            )

        manifest = {
            "version": "1.0",
            "generation": {
                "id": generation.id,
                "text": generation.text,
                "language": generation.language,
                "duration": generation.duration,
                "seed": generation.seed,
                "instruct": generation.instruct,
                "created_at": generation.created_at.isoformat(),
            },
            "profile": {
                "id": profile.id,
                "name": profile.name,
                "description": profile.description,
                "language": profile.language,
            },
            "versions": version_entries,
        }
        zip_file.writestr("manifest.json", json.dumps(manifest, indent=2))

        # Add all version audio files
        for v in versions:
            v_path = config.resolve_storage_path(v.audio_path)
            if v_path is not None and v_path.exists():
                zip_file.write(v_path, f"audio/{v_path.name}")

        # Fallback: if no versions exist, include the generation's main audio
        if not versions:
            audio_path = config.resolve_storage_path(generation.audio_path)
            if audio_path is not None and audio_path.exists():
                zip_file.write(audio_path, f"audio/{audio_path.name}")

    zip_buffer.seek(0)
    return zip_buffer.read()


async def import_generation_from_zip(file_bytes: bytes, db: Session) -> dict:
    """
    Import a generation from a ZIP archive.

    Args:
        file_bytes: ZIP file contents
        db: Database session

    Returns:
        Dictionary with generation ID and profile info

    Raises:
        ValueError: If ZIP is invalid or missing required files
    """
    import shutil
    import tempfile
    from datetime import UTC, datetime
    from pathlib import Path

    from .. import config

    zip_buffer = io.BytesIO(file_bytes)

    try:
        with zipfile.ZipFile(zip_buffer, "r") as zip_file:
            _check_archive_size(zip_file)
            # Validate ZIP structure
            namelist = zip_file.namelist()

            if "manifest.json" not in namelist:
                raise ValueError("ZIP archive missing manifest.json")

            # Read manifest
            manifest_data = json.loads(zip_file.read("manifest.json"))

            if "version" not in manifest_data:
                raise ValueError("Invalid manifest.json: missing version")

            if "generation" not in manifest_data:
                raise ValueError("Invalid manifest.json: missing generation data")

            generation_data = manifest_data["generation"]
            profile_data = manifest_data.get("profile", {})

            # Validate required fields
            required_fields = ["text", "language", "duration"]
            for field in required_fields:
                if field not in generation_data:
                    raise ValueError(f"Invalid manifest.json: missing generation.{field}")

            # Find audio file in archive
            audio_files = [f for f in namelist if f.startswith("audio/") and f.endswith(".wav")]
            if not audio_files:
                raise ValueError("No audio file found in ZIP archive")

            audio_file_path = audio_files[0]

            # Check if we should match an existing profile or create metadata
            profile_id = None
            profile_name = profile_data.get("name", "Unknown Profile")

            # Try to find matching profile by name
            if profile_name and profile_name != "Unknown Profile":
                existing_profile = db.query(DBVoiceProfile).filter_by(name=profile_name).first()
                if existing_profile:
                    profile_id = existing_profile.id

            # If no matching profile, use a placeholder or the first available profile
            if not profile_id:
                # Get any profile, or None if no profiles exist
                any_profile = db.query(DBVoiceProfile).first()
                if any_profile:
                    profile_id = any_profile.id
                    profile_name = any_profile.name
                else:
                    raise ValueError("No voice profiles found. Please create a profile before importing generations.")

            # Extract audio file to temporary location
            with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
                tmp.write(zip_file.read(audio_file_path))
                tmp_path = tmp.name

            try:
                # Create generations directory
                generations_dir = config.get_generations_dir()
                generations_dir.mkdir(parents=True, exist_ok=True)

                # Generate new ID for this generation
                new_generation_id = str(__import__("uuid").uuid4())

                # Copy audio to generations directory
                audio_dest = generations_dir / f"{new_generation_id}.wav"
                shutil.copy(tmp_path, audio_dest)

                # Create generation record
                db_generation = DBGeneration(
                    id=new_generation_id,
                    profile_id=profile_id,
                    text=generation_data["text"],
                    language=generation_data["language"],
                    audio_path=config.to_storage_path(audio_dest),
                    duration=generation_data["duration"],
                    seed=generation_data.get("seed"),
                    instruct=generation_data.get("instruct"),
                    created_at=datetime.now(UTC),
                )

                db.add(db_generation)
                db.commit()
                db.refresh(db_generation)

                return {
                    "id": db_generation.id,
                    "profile_id": profile_id,
                    "profile_name": profile_name,
                    "text": db_generation.text,
                    "message": f"Generation imported successfully (assigned to profile: {profile_name})",
                }

            finally:
                # Clean up temp file
                Path(tmp_path).unlink(missing_ok=True)

    except zipfile.BadZipFile:
        raise ValueError("Invalid ZIP file") from None
    except json.JSONDecodeError as e:
        raise ValueError(f"Invalid JSON in archive: {e}") from e
    except Exception as e:
        if isinstance(e, ValueError):
            raise
        raise ValueError(f"Error importing generation: {e!s}") from e
