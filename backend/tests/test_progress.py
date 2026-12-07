"""Model download progress: ProgressManager state, SSE streaming and tqdm capture."""

import asyncio
import json

import pytest
import tqdm

from backend.utils.hf_progress import HFProgressTracker, create_hf_progress_callback
from backend.utils.progress import ProgressManager

MB = 1024 * 1024


def test_progress_manager_tracks_and_completes():
    pm = ProgressManager()
    pm.update_progress(model_name="m", current=50, total=100, filename="test.bin", status="downloading")

    progress = pm.get_progress("m")
    assert progress is not None
    assert progress["progress"] == 50.0
    assert progress["filename"] == "test.bin"
    assert progress["status"] == "downloading"

    pm.mark_complete("m")
    progress = pm.get_progress("m")
    assert progress["status"] == "complete"
    assert progress["progress"] == 100.0


async def _collect_until_done(pm: ProgressManager, model_name: str) -> list[dict]:
    events: list[dict] = []
    async for event in pm.subscribe(model_name):
        if event.startswith("data: "):
            data = json.loads(event[6:])
            events.append(data)
            if data.get("status") in ("complete", "error"):
                break
    return events


async def test_progress_manager_streams_updates_until_complete():
    pm = ProgressManager()

    async def download():
        await asyncio.sleep(0.1)  # let the subscriber attach first
        for pct in range(0, 101, 25):
            pm.update_progress(model_name="sse", current=pct, total=100, filename=f"f{pct}.bin", status="downloading")
            await asyncio.sleep(0.02)
        pm.mark_complete("sse")

    events, _ = await asyncio.wait_for(asyncio.gather(_collect_until_done(pm, "sse"), download()), timeout=10)
    assert events, "subscriber should receive progress events"
    assert events[-1]["status"] == "complete"


def test_tracker_reports_monotonic_byte_progress():
    captured: list[tuple[int, int, str]] = []
    tracker = HFProgressTracker(lambda done, total, name: captured.append((done, total, name)))

    # The tracker ignores totals under 1 MB (config files); simulate a real weight file.
    # tqdm.tqdm is looked up at call time, like huggingface_hub does, so the patch applies.
    total = 5 * MB
    with tracker.patch_download(), tqdm.tqdm(total=total, desc="model.safetensors", unit="B") as bar:
        for _ in range(10):
            bar.update(total // 10)

    assert captured, "tracker should report progress for a large download"
    done_values = [done for done, _, _ in captured]
    assert done_values == sorted(done_values)
    assert all(t == total for _, t, _ in captured)
    assert captured[-1][0] == total


def test_tracker_ignores_small_metadata_files():
    captured: list[tuple[int, int, str]] = []
    tracker = HFProgressTracker(lambda done, total, name: captured.append((done, total, name)))
    with tracker.patch_download(), tqdm.tqdm(total=1000, desc="config.json", unit="B") as bar:
        bar.update(1000)
    assert captured == []


@pytest.mark.parametrize("files", [[("model.safetensors", 3 * MB), ("config.json", 1000)]])
async def test_tracker_feeds_progress_manager_end_to_end(files):
    pm = ProgressManager()

    async def download():
        await asyncio.sleep(0.1)
        tracker = HFProgressTracker(create_hf_progress_callback("e2e", pm))
        pm.update_progress(model_name="e2e", current=0, total=1, filename="", status="downloading")
        with tracker.patch_download():
            for name, size in files:
                with tqdm.tqdm(total=size, desc=name, unit="B") as bar:
                    for _ in range(4):
                        bar.update(size // 4)
                        await asyncio.sleep(0.01)
        pm.mark_complete("e2e")

    events, _ = await asyncio.wait_for(asyncio.gather(_collect_until_done(pm, "e2e"), download()), timeout=10)
    assert events[-1]["status"] == "complete"
    assert any(e.get("filename") == "model.safetensors" for e in events)
