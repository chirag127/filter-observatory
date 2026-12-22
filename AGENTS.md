# Filter Observatory

## Commands

Use the Node release range pinned in root and companion `package.json` files.

- Install: `npm ci` and `npm --prefix companion ci`.
- Focused tests: `node --test test/<name>.test.mjs`.
- Root checks: `npm test`, `npm run check`, `npm run format:check`, `npm run lint`.
- Explicit formatting: `npm run format` (CI checks; it does not apply fixes).
- From `companion/`: `npm test`, `npm run compile`, `npm run build`,
  `npm run build:firefox`, `npm run zip`, `npm run zip:firefox`.
- Optional all-language check, with Docker's Linux daemon running:
  `docker run --rm --platform linux/amd64 -v "${PWD}:/tmp/lint" -e APPLY_FIXES=none ghcr.io/oxsecurity/megalinter:v10.2.0`.

Read [repository knowledge](./okf/index.md) and [workspace rules](C:/ws/AGENTS.md).
This repository owns its architecture, setup, research, operational notes, and
review lessons. Preserve its identity and submodule registration.

## Scope and evidence

- The architecture is a WXT companion plus local worker. Initial capture uses
  Ctrl+Q in signed-in Windows Chrome; AdGuard Chrome is the initial audit target.
- Record implementation, installation, tests, and model capabilities separately.
  Configuration alone is not evidence of working vision or classification.
- Keep top-300 cohorts reproducible: ranking source/snapshot, pages, blocker/list
  configuration, and per-site outcomes. Never imply universal list coverage.
- Maintainer requirements govern reporting. Deduplicate by finding and
  destination, keep submission receipts, and track follow-up. AdGuard findings
  target `AdguardTeam/AdguardFilters`; other routes need their own evidence.
- Preserve dry-run behavior, idempotency, rate limits, and last-known-good data.
  Discovery does not authorize browser/configuration changes, provider calls,
  or upstream submissions. Follow explicit live-operation scope.
- Live verification needs opt-in and fresh evidence directories. Read prior
  receipts before retrying; do not rebuild merely because a session restarted.

## Catalog snapshots

- Discovery is additive by default. Authenticated `current: true` discovery,
  without a snapshot override, opts into canonical current discovery.
- Resolve GitHub HEAD once and read that immutable revision. Only complete,
  error-free canonical discovery can retire absent records managed by that
  source's current snapshots.
- Older, partial, manual, custom, and pinned imports retain evidence without
  reactivating or replacing managed current records. Never silently retire
  unmanaged data.
- Retirement preserves payloads and content-addressed history.
  `catalog({ includeRetired: true })` reads retired entries. Default queries and
  report attribution exclude them; newer current snapshots may reactivate them.

## Tooling boundaries

- Root formatting and ESLint cover maintained root and companion sources.
  Companion type checking remains `npm --prefix companion run compile`.
- MegaLinter reports go to ignored `megalinter-reports/`; its locked dependency
  install disables lifecycle scripts. Standalone lint is not a Docker receipt.
- PowerShell uses PSScriptAnalyzer `Invoke-Formatter` with
  `.powershell-formatter.psd1`; fixes are explicit local operations.
- Markdown lint allows only inline HTML needed by the hire-me footer. Keep
  secrets, dependency trees, lockfiles, generated output, and contribution
  evidence outside formatting scope.
