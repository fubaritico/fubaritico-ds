# Next — the resume point

> Loaded at session start (CLAUDE.md `### Next` → `@next.md`). **Since 2026-10-22 the list of tasks is the
> Trello board** — https://trello.com/b/eEZaJpsL/fubaritico-ds, through the `/trello` skill. This file holds
> only where we stopped, what is mid-flight, and context that is not a task. Its former content is in
> `next-archive.md`, verbatim. Long threads (north-star, locked decisions): `next-threads.md`.

## ▶ RESUME HERE (2026-12-02, evening)

Nothing **En cours**, nothing **À valider**, **À faire** empty: the order is his. All is committed and
pushed. **0.12.0 is published** (LinkButton on React Router 8 + React 19.3, REACT-169); Atlas has its
handoff (`europe-map/HANDOFF-from-fubaritico-ds.md`, untracked there): catalogue to `^0.12.0`. Their
migration went fine; they are building their pages and the nav bar with LinkButton — a problem there
comes back to us.

**Open for his decision** (proposed 2026-12-02, unanswered): amend `/story`'s « No mocks, no router » with
an exception for router adapters (the LinkButton story's memory-router decorator is the model); delete the
stale `opensrc/repos/github.com/facebook/react` clone (an `rm -rf`: his go).

The bubble tails (REACT-164's last remark, 0.11.0) — he has not said whether he saw them.

**Decided, not started**: the cross-framework e2e suite on built packages — REPO-168, waits for the second
framework, **Angular** (plan `files/plans/e2e-conformance.md`).

Open for his decision: the Badge remove button's hit area — 24 px today (WCAG 2.2 AA 2.5.8), 44 px if he
wants the review's target. Same question, now settled « as shown »: the mode segments (24 px) and the
copy / paste buttons (32 px) — known-issues `components.md`.

**Since 2026-10-24, work is committed on `main`** — concise commits, one ticket each; a branch and a PR
only when the dev asks (`rules/architecture.md`, REPO-157). Pushing still takes his go.

The e2e agents exist (REPO-151, done) but have never run, and they target Storybook — a target the dev
rejected on 2026-11-26: `e2e-setup` and `e2e-qa` must be rewritten for the fixture pages before REPO-168.

## The board

| where               | ticket                                                                                                                                                                                                              | state                                                  |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| **Epics**           | DESIGN-120 themes · DESIGN-121 DataTable · DESIGN-122 Stencil · DESIGN-123 agent-ready · DESIGN-144 icons · DESIGN-156 a11y                                                                                         | « Paliers » + « Tickets enfants » (every child ticket) |
| **À valider**       | —                                                                                                                                                                                                                   | empty                                                  |
| **À faire**         | —                                                                                                                                                                                                                   | empty: the order is his                                |
| **Backlog**         | themes 2→5 (TOKENS-124…127), Atlas's command menu (REACT-128), `role="grid"` (REACT-129), Stencil green (STENCIL-130), doc as data (DESIGN-131), DataTable leftovers (REACT-145…147), Storybook play tests (SB-148) |                                                        |
| **Idées**           | the e2e conformance suite (REPO-168), pa11y + Storybook deploy (REPO-149), field error icon (STYLES-166), the flaky Image test (REACT-162), among 13 others |                                                        |
| **Fait**, à publier | —                                                                                                                                                                                                                   | nothing: 0.12.0 published 2026-12-02 (REPO-170)        |

Still open, his choice: the contrasts (STYLES-153, a11y Epic), themes step 2 (TOKENS-124) or Atlas's menu (REACT-128, low
priority; my recommendation: a sibling `ActionMenu` rather than a `kind` prop — to debate).

## Worth knowing

- The Trello token reaches **every** board of the account, Atlas's included: the script writes only to ours
  (`board.json`). Atlas's skill says the opposite (« its token reaches this board only »): no longer true, to
  tell its side. Its script also resolves a ticket whose scope is mistyped; ours refuses it.
- Release: `/release` (typed by the dev), his go at each publication; then `trello published X.Y.Z`.
- GitHub ruleset `main-protect` (created 2026-10-24 00:41) forbids updating `main` except for admins: a push
  prints « Cannot update this protected ref » yet goes through (the dev is admin). To silence it: drop the
  `update` rule (Settings → Rules) — his call.
