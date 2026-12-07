---
type: Reference
description: How the Filter Observatory worker, dashboard and companion fit together.
tags: [architecture, node, wxt]
generated: { by: claude-code, at: 2026-12-07 }
---

# Architecture

- `src/cli.mjs` is the entry point (`bin: filter-observatory`). It parses commands and opens the store.
- `src/worker.mjs` runs capture processing, analysis and the report outbox.
- `src/server.mjs` serves the local dashboard from `public/` and the companion API.
- `src/store.mjs` holds durable state (SQLite per README) in the state directory.
- `src/config.mjs` creates settings and the worker token, and takes a process lock.
- `src/capture.mjs` defines capture limits and validation (ajv dependency).
- `src/analysis.mjs` calls configurable Chat Completions providers.
- `src/catalog.mjs` discovers and checks lists from AdGuard, uBO and FilterLists.
- `src/corpus.mjs` imports ranked manifests and Tranco snapshots for runs.
- `src/browser.mjs` drives blocker comparisons with restoration journals.
- `src/reports.mjs` builds report Markdown, deduplication and publication.
- `companion/` is a WXT extension: Ctrl+Q capture, attribution, offline queue, authenticated delivery to the worker.

## State

State directory: `FILTER_OBSERVATORY_STATE_DIR`, else `LOCALAPPDATA/FilterObservatory`, else `~/.local/share/FilterObservatory` (`defaultStateDir` in `src/config.mjs`).
