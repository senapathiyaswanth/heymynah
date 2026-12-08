"""HTTP header helpers shared by the download routes.

Lives here rather than in ``app`` so route modules can use it without
importing the application module — ``app`` builds the FastAPI instance at
import time, which registers those same routers and closes an import cycle.
"""

from urllib.parse import quote


def safe_content_disposition(disposition_type: str, filename: str) -> str:
    """Build a Content-Disposition header safe for non-ASCII filenames.

    Uses RFC 5987 ``filename*`` parameter so browsers can decode UTF-8
    filenames while the ``filename`` fallback stays ASCII-only.
    """
    ascii_name = "".join(c for c in filename if c.isascii() and (c.isalnum() or c in " -_.")).strip() or "download"
    utf8_name = quote(filename, safe="")
    return f"{disposition_type}; filename=\"{ascii_name}\"; filename*=UTF-8''{utf8_name}"


UPLOAD_CHUNK_BYTES = 1024 * 1024  # 1 MB


async def read_upload_capped(file, max_bytes: int) -> bytes:
    """Read an uploaded file in chunks, stopping with HTTP 413 as soon as it passes ``max_bytes``.

    Checking while reading (instead of ``await file.read()`` and then measuring) keeps an
    oversized upload from being held in memory in full.
    """
    from fastapi import HTTPException

    chunks: list[bytes] = []
    total = 0
    while chunk := await file.read(UPLOAD_CHUNK_BYTES):
        total += len(chunk)
        if total > max_bytes:
            raise HTTPException(status_code=413, detail=f"File too large (max {max_bytes // (1024 * 1024)} MB)")
        chunks.append(chunk)
    return b"".join(chunks)
