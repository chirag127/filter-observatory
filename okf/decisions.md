---
type: Reference
description: Design decisions evident in the Filter Observatory code and instructions.
tags: [decisions]
generated: { by: claude-code, at: 2026-12-07 }
---

# Decisions

- WXT companion extension plus a local Node worker (AGENTS.md).
- Fresh installs keep provider calls, browser changes and publication disabled (CLI help).
- Runtime evidence, tokens and settings stay outside the public checkout in the state directory.
- AdGuard findings target `AdguardTeam/AdguardFilters` directly; other destinations need their own evidence.
- Upstream patches in `contributions/` keep GPL-3.0-or-later; the project is MIT.
- Longer design and delivery notes are kept outside this public repository; this bundle only indexes repo-local facts.
- The default provider entry is a disabled OpenAI-compatible endpoint keyed by `OPENAI_API_KEY`; operators point `baseUrl` at their own provider (2026-12-10).
