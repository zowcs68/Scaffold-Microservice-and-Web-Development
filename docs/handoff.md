# Current handoff

This file is one replaceable checkpoint for another AI agent or session. It does not assign work or replace [AGENTS.md](../AGENTS.md). Detailed evidence belongs in linked files, not copied logs.

## Current checkpoint

- **Task/status:** Diagnosed and resolved the `no such table: products` test failure; database setup checkpoint.
- **Scope:** `microservices/` only; no source implementation change was required.
- **Branch:** `week6-microservice`; working changes predated this task.
- **Changes in progress:** None for this task. The SQLite database was initialized by applying existing migrations; preserve other pre-existing uncommitted paths.
- **Verification:** From `microservices/`, `bun src/db/migrate.ts` applied migrations successfully. `bun test test/product.test.ts` passed 1 test. `bun run check` passed lint, typecheck and 20 tests across 5 files.
- **Blockers:** The environment reports Bun `1.3.14` for `bun test`, while the package policy pins Bun `1.4.2`; stop dependency/runtime changes until the pinned runtime is available.
- **Next action:** Run the package checks again under Bun 1.4.2 when restoring the required toolchain, then preserve or migrate database state according to the assigned feature.

## Resume

At the repository root:

```sh
git status --short --branch
git rev-parse HEAD
```

Compare the branch, commit and working changes with the checkpoint and latest user instruction. Preserve unrelated changes. Open only the task-relevant canonical docs, code and evidence. Rerun checks when relevant code or the execution environment has changed.

## Replace this checkpoint before pausing

Record the task and acceptance criteria; status (active, blocked or completed); authorized scope; branch and last observed commit; changed/uncommitted paths; decisions needed to continue; exact checks with actual results and evidence paths; blocker; and one concrete next action. Identify uncommitted work separately from the observed commit.

Keep one checkpoint. Move a completed cross-scope request to [Change Requests](change-requests/index.md) and its numbered archive record. Do not append chat transcripts or old checkpoints here.
