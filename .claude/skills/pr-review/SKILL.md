---
name: pr-review
description: Review this repo's feature branch or a PR end to end, normally a self-review before the submission PR is opened. Writes notes into .artifacts, verifies claims by running code, checks requirement coverage and fresh-clone setup, runs subagent rounds, and never posts to GitHub without approval. Use when asked to "review", "self-review", "pre-submit check", or "review the PR".
---

# PR review flow

Nothing is posted, pushed, or opened on GitHub until the human approves.
Comments on `upstream` (the challenge repo) are visible to its owners and other
people: never post there without explicit approval of the exact text.

## 0. Setup

- Pick the mode:
  - **self-review** (default): our branch against `upstream/main`. Output is a
    findings list; fixes are made locally if the user asked for them.
  - **PR review**: someone's PR. Output is draft comments for approval.
- If several `gh` accounts exist, never switch the global one:
  `GH_TOKEN=$(gh auth token --user <login>) gh ...`.
- Folder: `.artifacts/YYYY/MM/YYYYMMDD--review-<slug>/` with `review-notes.md`,
  `review-rounds.md`, and `draft-comments.md` (PR review mode).
- Work in a scratch worktree or clone under the session scratchpad.
- Record the head SHA.

## 1. Context

- `git diff upstream/main...HEAD --stat`, then read the diff fully (lockfiles
  excluded).
- Read `docs/challenge.md`, `CLAUDE.md`, and the plan in `.artifacts/`.

## 2. Verify by running

- Fresh clone of the head into the scratchpad, then exactly what the README
  says: `docker compose up --build` with no `.env`. Walk the main flow in the
  UI or over HTTP: create campaign, add content, generate, edit, translate,
  approve, reject; two clients see updates live.
- `make setup && make check` in that clone.
- Probe what the diff makes risky: parallel transitions with the same version,
  double generate, API restart during a generation, database restart while an
  SSE client is connected, AI refusal/truncation/invalid output via mock
  transport, oversized input, instructions hidden inside content.
- Mutation-check important tests: break the behavior, confirm a test fails.
- Migrations: `alembic upgrade head` on an empty database, `downgrade base`,
  `upgrade head`, and `alembic check` for model drift.
- Secrets and privacy: scan the full branch history, not only the head, for API
  keys, `.env` files, personal notes, and private correspondence.
- No paid AI calls without the user's yes. If a real key was used, say which
  provider and model ran; if not, say the real providers are unverified.

## 3. Coverage and docs

- A table of every requirement, deliverable, and evaluation criterion in
  `docs/challenge.md`: met / partial / missing, with evidence.
- Every command and path in `README.md` and `docs/` works. Claims in the docs
  match the code. Status lines that are no longer true are removed.
- PR description follows `.github/PULL_REQUEST_TEMPLATE.md`; only checked boxes
  that are true.

## 4. Review rounds (subagents)

- Round A, adversarial: fresh reviewers per area (backend, frontend, AI layer)
  find defects; each finding needs file:line and a concrete failing input or
  state.
- Round B, hiring reviewer: one agent reads the branch cold with 30 minutes of
  patience: what is confusing, over-engineered, unexplained, or obviously
  generated filler.
- Round C, author's advocate: try to show each finding is wrong or
  disproportionate; accept honest downgrades.

Severity: `blocker` (breaks setup, a requirement, or leaks a secret), `should
fix`, `question`, `nit`. Stop when a round produces nothing new above `nit`.

## 5. Report

Findings ranked, what was verified by running vs inferred, what was not
verified, requirement table, decisions needed. Then stop.

## 6. Posting (PR review mode, only after approval)

Check the head SHA has not moved, build one payload
(`{commit_id, event, body, comments:[{path,line,side:"RIGHT",body}]}`) with
anchors verified to be inside the diff hunks, post with
`gh api repos/O/R/pulls/N/reviews --input payload.json`, and confirm the state.

## Cleanup

Remove scratch clones, worktrees, and containers you started.
