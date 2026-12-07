"""Every engine endpoint belongs to exactly one documented API group.

The tags drive the grouping in /docs and the docs site's API reference
(docs/content/docs/api-reference), so an untagged or mistagged route would
silently fall out of the documentation.
"""

from fastapi import FastAPI

from backend.routes import OPENAPI_TAGS, register_routers

HTTP_METHODS = {"get", "post", "put", "patch", "delete"}


def _operations():
    app = FastAPI(openapi_tags=OPENAPI_TAGS)
    register_routers(app)
    spec = app.openapi()
    for path, item in spec["paths"].items():
        for method, op in item.items():
            if method in HTTP_METHODS:
                yield f"{method.upper()} {path}", op.get("tags", [])


def test_tag_names_are_unique_and_described():
    names = [t["name"] for t in OPENAPI_TAGS]
    assert len(names) == len(set(names))
    assert all(t["description"].strip() for t in OPENAPI_TAGS)


def test_every_operation_has_exactly_one_known_tag():
    known = {t["name"] for t in OPENAPI_TAGS}
    bad = {op: tags for op, tags in _operations() if len(tags) != 1 or tags[0] not in known}
    assert bad == {}


def test_every_tag_is_used():
    used = {tags[0] for _, tags in _operations() if tags}
    assert {t["name"] for t in OPENAPI_TAGS} - used == set()
