"""Schema migrations: an old database upgrades in place, a current one is untouched.

init_db runs ``run_migrations`` and then ``create_all`` on every start, so a
migration that fails on someone's older database stops the engine from
starting at all.
"""

import sys
from pathlib import Path

import pytest
from sqlalchemy import create_engine, inspect, text
from sqlalchemy.orm import sessionmaker

sys.path.insert(0, str(Path(__file__).parent.parent.parent))

from backend.database import Base, Generation, Story, StoryItem, VoiceProfile
from backend.database.migrations import run_migrations

# The oldest layout the migrations handle: story items ordered by position,
# and none of the columns later releases added.
LEGACY_SCHEMA = [
    """CREATE TABLE profiles (
        id VARCHAR PRIMARY KEY, name VARCHAR NOT NULL UNIQUE, description TEXT,
        language VARCHAR DEFAULT 'en', created_at DATETIME, updated_at DATETIME)""",
    """CREATE TABLE profile_samples (
        id VARCHAR PRIMARY KEY, profile_id VARCHAR NOT NULL,
        audio_path VARCHAR NOT NULL, reference_text TEXT NOT NULL)""",
    """CREATE TABLE generations (
        id VARCHAR PRIMARY KEY, profile_id VARCHAR NOT NULL, text TEXT NOT NULL,
        language VARCHAR DEFAULT 'en', audio_path VARCHAR, duration FLOAT,
        seed INTEGER, instruct TEXT, created_at DATETIME)""",
    """CREATE TABLE stories (
        id VARCHAR PRIMARY KEY, name VARCHAR NOT NULL, description TEXT,
        created_at DATETIME, updated_at DATETIME)""",
    """CREATE TABLE story_items (
        id VARCHAR PRIMARY KEY, story_id VARCHAR NOT NULL, generation_id VARCHAR NOT NULL,
        position INTEGER NOT NULL, created_at DATETIME)""",
    """CREATE TABLE effect_presets (
        id VARCHAR PRIMARY KEY, name VARCHAR NOT NULL UNIQUE, description TEXT,
        effects_chain TEXT NOT NULL, is_builtin BOOLEAN DEFAULT 0, created_at DATETIME)""",
    """CREATE TABLE mcp_client_bindings (
        client_id VARCHAR PRIMARY KEY, label VARCHAR, profile_id VARCHAR,
        default_engine VARCHAR, default_intent VARCHAR, last_seen_at DATETIME,
        created_at DATETIME, updated_at DATETIME)""",
]


def _init(engine) -> None:
    """What init_db does to the schema on every start."""
    run_migrations(engine)
    Base.metadata.create_all(bind=engine)


def _columns(engine) -> dict[str, set[str]]:
    insp = inspect(engine)
    return {t: {c["name"] for c in insp.get_columns(t)} for t in insp.get_table_names()}


@pytest.fixture
def legacy_engine(tmp_path, monkeypatch):
    from backend import config

    monkeypatch.setattr(config, "_data_dir", tmp_path)
    engine = create_engine(f"sqlite:///{tmp_path / 'legacy.db'}")
    with engine.begin() as conn:
        for ddl in LEGACY_SCHEMA:
            conn.execute(text(ddl))
        conn.execute(text("INSERT INTO profiles (id, name) VALUES ('p1', 'Ava')"))
        # Three takes on one story, stored out of order by position.
        for gen_id, duration in [("g0", 1.0), ("g1", 2.5), ("g2", 0.5)]:
            conn.execute(
                text("INSERT INTO generations (id, profile_id, text, duration) VALUES (:id, 'p1', 'hi', :d)"),
                {"id": gen_id, "d": duration},
            )
        conn.execute(text("INSERT INTO stories (id, name) VALUES ('s1', 'Pilot')"))
        for item_id, gen_id, position in [("i2", "g2", 2), ("i0", "g0", 0), ("i1", "g1", 1)]:
            conn.execute(
                text("INSERT INTO story_items (id, story_id, generation_id, position) VALUES (:i, 's1', :g, :p)"),
                {"i": item_id, "g": gen_id, "p": position},
            )
        conn.execute(text("INSERT INTO mcp_client_bindings (client_id, default_intent) VALUES ('cc', 'respond')"))
    return engine


def test_fresh_database_is_left_as_created(tmp_path):
    engine = create_engine(f"sqlite:///{tmp_path / 'fresh.db'}")
    Base.metadata.create_all(bind=engine)
    before = _columns(engine)
    _init(engine)
    _init(engine)
    assert _columns(engine) == before


def test_oldest_database_upgrades_to_the_current_schema(legacy_engine):
    _init(legacy_engine)

    columns = _columns(legacy_engine)
    for table in Base.metadata.sorted_tables:
        expected = {c.name for c in table.columns}
        assert expected <= columns[table.name], (table.name, expected - columns[table.name])
    assert "position" not in columns["story_items"]
    assert "default_intent" not in columns["mcp_client_bindings"]


def test_story_order_becomes_timecodes(legacy_engine):
    _init(legacy_engine)
    with legacy_engine.connect() as conn:
        rows = conn.execute(
            text("SELECT id, start_time_ms, track, trim_start_ms, trim_end_ms, volume FROM story_items ORDER BY id"),
        ).fetchall()
    # Back to back in position order, with the 200 ms gap the editor used.
    assert [tuple(r) for r in rows] == [
        ("i0", 0, 0, 0, 0, 1.0),
        ("i1", 1200, 0, 0, 0, 1.0),
        ("i2", 3900, 0, 0, 0, 1.0),
    ]


def test_upgraded_rows_load_through_the_orm_with_defaults(legacy_engine):
    _init(legacy_engine)
    with sessionmaker(bind=legacy_engine)() as db:
        ava = db.query(VoiceProfile).one()
        assert ava.voice_type == "cloned"
        take = db.get(Generation, "g0")
        assert (take.status, take.engine, take.source, bool(take.is_favorited)) == (
            "completed",
            "qwen",
            "manual",
            False,
        )
        assert db.query(StoryItem).count() == 3
        assert db.get(Story, "s1").name == "Pilot"


def test_upgrade_is_idempotent(legacy_engine):
    _init(legacy_engine)
    after_first = _columns(legacy_engine)
    _init(legacy_engine)
    assert _columns(legacy_engine) == after_first
