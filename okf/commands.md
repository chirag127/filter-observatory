---
type: Reference
description: Filter Observatory commands with examples of healthy output.
tags: [commands, cli, testing]
generated: { by: claude-code, at: 2026-12-07 }
verified: 2026-12-07
---

# Commands

Run from the repository root unless noted.

## Checks (verified 2026-12-07)

- `node src/cli.mjs --help` prints `Filter Observatory` and the usage list.
- `npm run check` runs `node --check` on `src/cli.mjs` and `src/server.mjs`; no output besides npm notices means healthy.
- `node --test test/cli.test.mjs` healthy output ends with `ℹ tests 12`, `ℹ pass 12`, `ℹ fail 0` (about 36 s).
- `npm test` runs all `test/*.test.mjs`. Healthy: `ℹ fail 0`. Full run exceeded 110 s here, so the totals were not captured [UNTESTED].

## CLI

From `node src/cli.mjs --help`: `init`, `serve`, `status`, `config`, `token`, `ingest FILE`, `annotate CAPTURE_ID FILE`, `process`, `corpus import FILE [--format csv|json]`, `corpus tranco LIST_ID`, `run RUN_ID [--retry-failed]`, `recover`, `catalog discover adguard|ubo|filterlists`, `catalog import SOURCE FILE`, `catalog health`, `reports`, `report REPORT_ID`, `prepare URL --category CATEGORY [--platforms ...]`, `platforms`, `rule DOMAIN [--type block|block-csp]`. Stateful commands accept `--state-dir`; `prepare`, `platforms`, and `rule` run statelessly.
`npm start` equals `serve`. `token` prints a secret; do not paste it into notes.

## Companion (from `companion/`)

`npm test`, `npm run compile`, `npm run build`, `npm run build:firefox`, `npm run zip`, `npm run zip:firefox`. Root aliases: `build:companion`, `build:firefox`, `zip:companion`, `zip:firefox`. Not run in this pass.
