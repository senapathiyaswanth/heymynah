# HeyMynah documents

Everything written about HeyMynah lives in this folder. Start with the project
[README](../README.md); read the [Project Report](PROJECT-REPORT.md) for the full, detailed
walkthrough.

## Documents

| Document | What it covers |
| --- | --- |
| [PROJECT-REPORT.md](PROJECT-REPORT.md) | The complete report: what HeyMynah is, every screen with screenshots, how it works inside, the API, setup, testing, security, licensing and credit |
| [FINAL-PROJECT-REVIEW.md](FINAL-PROJECT-REVIEW.md) | Release review: feature status, evidence from every check, limitations and the scored assessment |
| [DEPLOYMENT.md](DEPLOYMENT.md) | The three ways to run it: local, web on Vercel with your own engine, and Docker all-in-one |
| [CONTRIBUTING.md](CONTRIBUTING.md) | How to set up a development copy, code style, tests and how to send changes |
| [SECURITY.md](SECURITY.md) | How the engine is protected and how to report a security problem privately |
| [RESPONSIBLE_USE.md](RESPONSIBLE_USE.md) | Rules for voice cloning: consent, labeling synthetic audio, what not to do |
| [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) | How we expect people to behave in issues, pull requests and discussions |
| [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) | Licenses and copyright notices of the open-source code HeyMynah builds on (legally required) |
| [screenshots/](screenshots) | The screenshots used in the README and the report |

The change history is in [CHANGELOG.md](../CHANGELOG.md) at the repository root, because the
app's **Settings → Changelog** page and the release workflow read it from there.

## The documentation website

The rest of this folder is the HeyMynah documentation website, built with Next.js and
[Fumadocs](https://fumadocs.dev). It has its own lockfile and is not part of the root Bun
workspace.

```bash
cd docs
bun install
bun run dev      # http://localhost:3000
bun run build    # production build, the same check CI runs
```

| Path | What it is |
| --- | --- |
| `content/docs/overview/` | User guides: installation, voices and cloning, generation, stories, dictation, MCP, Docker, remote mode, troubleshooting |
| `content/docs/developer/` | Architecture, the speech engines, building from source and contributor notes |
| `content/docs/api-reference/` | Engine API pages, generated from `openapi.json` |
| `openapi.json` | Snapshot of the engine's OpenAPI schema |
| `scripts/generate-openapi.ts` | Regenerates the API reference pages from `openapi.json` |
| `source.config.ts` | Fumadocs collections and MDX options |

Pages are MDX with `title` and `description` front matter. A folder's `meta.json` sets the order
of its pages in the sidebar. Keep instructions runnable: if a page shows a command, it should
work as written on a fresh checkout.

To refresh the API reference, start the engine, then:

```bash
curl http://127.0.0.1:17493/openapi.json -o docs/openapi.json
cd docs && bun run scripts/generate-openapi.ts
```
