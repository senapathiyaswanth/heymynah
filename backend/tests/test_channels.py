"""Audio channels: CRUD, the protected default channel, and voice<->channel
mappings. Pure database logic (no models), and it was one of the least-covered
services. Channels route audio for Stories, so a broken mapping sends a take to
the wrong output.
"""

import asyncio
import sys
import uuid
from datetime import UTC, datetime
from pathlib import Path

import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

sys.path.insert(0, str(Path(__file__).parent.parent.parent))

from backend.database import (
    AudioChannel,
    Base,
    ProfileChannelMapping,
    VoiceProfile,
)
from backend.models import (
    AudioChannelCreate,
    AudioChannelUpdate,
    ChannelVoiceAssignment,
    ProfileChannelAssignment,
)
from backend.services import channels


def _run(coro):
    return asyncio.run(coro)


@pytest.fixture
def db():
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False})
    Base.metadata.create_all(bind=engine)
    session = sessionmaker(autocommit=False, autoflush=False, bind=engine)()
    yield session
    session.close()


def _default_channel(db) -> AudioChannel:
    row = AudioChannel(id="default", name="Default", is_default=True, created_at=datetime.now(UTC))
    db.add(row)
    db.commit()
    return row


def _profile(db, name: str) -> VoiceProfile:
    row = VoiceProfile(id=str(uuid.uuid4()), name=name, language="en", voice_type="cloned")
    db.add(row)
    db.commit()
    return row


def test_create_list_get_with_devices(db):
    created = _run(channels.create_channel(AudioChannelCreate(name="Studio", device_ids=["d1", "d2"]), db))
    assert created.is_default is False
    assert created.device_ids == ["d1", "d2"]

    listed = _run(channels.list_channels(db))
    assert [c.name for c in listed] == ["Studio"]
    assert _run(channels.get_channel(created.id, db)).device_ids == ["d1", "d2"]
    assert _run(channels.get_channel("nope", db)) is None


def test_duplicate_name_rejected(db):
    _run(channels.create_channel(AudioChannelCreate(name="Studio", device_ids=[]), db))
    with pytest.raises(ValueError, match="already exists"):
        _run(channels.create_channel(AudioChannelCreate(name="Studio", device_ids=[]), db))


def test_update_renames_and_replaces_devices(db):
    c = _run(channels.create_channel(AudioChannelCreate(name="A", device_ids=["d1"]), db))
    updated = _run(channels.update_channel(c.id, AudioChannelUpdate(name="B", device_ids=["d2", "d3"]), db))
    assert updated.name == "B"
    assert updated.device_ids == ["d2", "d3"]
    assert _run(channels.update_channel("missing", AudioChannelUpdate(name="X"), db)) is None


def test_delete_channel(db):
    c = _run(channels.create_channel(AudioChannelCreate(name="Temp", device_ids=[]), db))
    assert _run(channels.delete_channel(c.id, db)) is True
    assert _run(channels.get_channel(c.id, db)) is None
    assert _run(channels.delete_channel(c.id, db)) is False


def test_default_channel_cannot_be_modified_or_deleted(db):
    default = _default_channel(db)
    with pytest.raises(ValueError, match="default channel"):
        _run(channels.update_channel(default.id, AudioChannelUpdate(name="New"), db))
    with pytest.raises(ValueError, match="default channel"):
        _run(channels.delete_channel(default.id, db))


def test_voice_and_channel_mappings_round_trip(db):
    channel = _run(channels.create_channel(AudioChannelCreate(name="Pod", device_ids=[]), db))
    ava = _profile(db, "Ava")
    kai = _profile(db, "Kai")

    _run(channels.set_channel_voices(channel.id, ChannelVoiceAssignment(profile_ids=[ava.id, kai.id]), db))
    assert set(_run(channels.get_channel_voices(channel.id, db))) == {ava.id, kai.id}

    # Setting again replaces, not appends.
    _run(channels.set_channel_voices(channel.id, ChannelVoiceAssignment(profile_ids=[ava.id]), db))
    assert _run(channels.get_channel_voices(channel.id, db)) == [ava.id]

    # The reverse direction stays consistent.
    assert _run(channels.get_profile_channels(ava.id, db)) == [channel.id]
    assert _run(channels.get_profile_channels(kai.id, db)) == []


def test_mappings_validate_their_targets(db):
    channel = _run(channels.create_channel(AudioChannelCreate(name="Pod", device_ids=[]), db))
    ava = _profile(db, "Ava")
    with pytest.raises(ValueError, match="not found"):
        _run(channels.set_channel_voices(channel.id, ChannelVoiceAssignment(profile_ids=["ghost"]), db))
    with pytest.raises(ValueError, match="not found"):
        _run(channels.set_channel_voices("ghost", ChannelVoiceAssignment(profile_ids=[ava.id]), db))
    with pytest.raises(ValueError, match="not found"):
        _run(channels.set_profile_channels(ava.id, ProfileChannelAssignment(channel_ids=["ghost"]), db))
    with pytest.raises(ValueError, match="not found"):
        _run(channels.set_profile_channels("ghost", ProfileChannelAssignment(channel_ids=[channel.id]), db))


def test_deleting_a_channel_clears_its_voice_mappings(db):
    channel = _run(channels.create_channel(AudioChannelCreate(name="Pod", device_ids=[]), db))
    ava = _profile(db, "Ava")
    _run(channels.set_channel_voices(channel.id, ChannelVoiceAssignment(profile_ids=[ava.id]), db))
    _run(channels.delete_channel(channel.id, db))
    assert db.query(ProfileChannelMapping).filter_by(channel_id=channel.id).count() == 0
