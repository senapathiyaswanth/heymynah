# HeyMynah docs

The documentation site for HeyMynah, built with Next.js and [Fumadocs](https://fumadocs.dev).
It has its own lockfile and is not part of the root Bun workspace.

```bash
cd docs
bun install
bun run dev      # http://localhost:3000
bun run build    # production build, the same check CI runs
```

## Where things live

| Path | What it is |
| --- | --- |
| `content/docs/overview/` | User guides: installation, voices and cloning, generation, stories, dictation, MCP, Docker, remote mode, troubleshooting |
| `content/docs/developer/` | Architecture, the TTS engines, building from source and contributor notes |
| `content/docs/api-reference/` | Engine API pages, generated from `openapi.json` |
| `openapi.json` | Snapshot of the engine's OpenAPI schema |
| `scripts/generate-openapi.ts` | Regenerates the API reference pages from `openapi.json` |
| `source.config.ts` | Fumadocs collections and MDX options |

## Writing pages

Pages are MDX with `title` and `description` front matter. A folder's `meta.json` sets
the order of its pages in the sidebar. Keep instructions runnable: if a page shows a
command, it should work as written on a fresh checkout.

## Updating the API reference

Start the engine, then save its schema and regenerate the pages:

```bash
curl http://127.0.0.1:17493/openapi.json -o docs/openapi.json
cd docs && bun run scripts/generate-openapi.ts
```
