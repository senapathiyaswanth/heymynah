"""Cancelling a model download must stop the transfer, not just hide it.

``model_load_progress`` wraps every Hugging Face download. Its progress
callback runs inside the download thread on each chunk, so once the task is
cancelled the next chunk raises and the download unwinds.
"""

import pytest

from backend.backends import base
from backend.backends.base import DownloadCancelledError, model_load_progress
from backend.utils.tasks import get_task_manager


@pytest.fixture
def captured_callback(monkeypatch):
    """Capture the progress callback handed to the tqdm tracker."""
    captured = {}

    class FakeTracker:
        def __init__(self, callback, filter_non_downloads=False):
            captured["callback"] = callback

        def patch_download(self):
            class _Ctx:
                def __enter__(self):
                    return self

                def __exit__(self, *exc):
                    return False

            return _Ctx()

    monkeypatch.setattr(base, "HFProgressTracker", FakeTracker)
    yield captured
    get_task_manager().clear_all()


def test_cancel_stops_a_running_download(captured_callback):
    tm = get_task_manager()
    with pytest.raises(DownloadCancelledError), model_load_progress("test-model", is_cached=False):
        captured_callback["callback"](1_000_000, 10_000_000, "model.safetensors")
        assert tm.cancel_download("test-model") is True
        captured_callback["callback"](2_000_000, 10_000_000, "model.safetensors")
    assert tm.is_download_cancelled("test-model")


def test_new_download_clears_an_old_cancellation(captured_callback):
    tm = get_task_manager()
    tm.start_download("test-model")
    tm.cancel_download("test-model")
    assert tm.is_download_cancelled("test-model")

    with model_load_progress("test-model", is_cached=False):
        captured_callback["callback"](5_000_000, 10_000_000, "model.safetensors")
    assert not tm.is_download_cancelled("test-model")


def test_dismissing_a_failed_download_does_not_mark_it_cancelled():
    tm = get_task_manager()
    tm.start_download("test-model")
    tm.error_download("test-model", "network down")
    assert tm.cancel_download("test-model") is True
    assert not tm.is_download_cancelled("test-model")
    tm.clear_all()
