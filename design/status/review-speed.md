Lane: review-speed
Title: Split, grouped and narrow reviews
Session: —
Branch: claude/project-thread-y1l60r
Owner of files: tests/scripts/ws-review-plan.mjs; the review sections of RUBRIC.md; design/lessons-first/briefs/critic-*.md
State: fix
Updated: 2026-12-31
Builder profile: mq-opus-medium
Critic rounds: 1, FAIL (lowest 4)

## Now
- Items 2-4 of the review speed-ups the owner approved on 2026-12-31. Item 1 (missing checks) is another lane.

## Owner go

## Open questions

## What changed for a lane
- `ws-review-plan --lane L --round N --skills ...` splits a round and writes each critic's pages and brief; `--verdict` is the pass.
- `ws-copy-light` ELIGIBLE now means "nominated"; the critic confirms the drawing first. 36 of the live skills are nominated today
  (most already passed); most others still draw the legacy cell or a template no skill has passed, so they take the full critic.
- `ws-grade-render --golden diff --recheck` lists what a fix can have touched. A screen host is compared by a second picture with the
  timer, caret and animations held still; a printed page is compared by its picture.
- A round already running keeps its old brief. No gate a lane runs today changed its verdict line or its exit code, except that
  `ws-precritic --copy-light` / `--batch` now accept a nominated skill with drawings still to confirm.

## Critic r1 (895f31b1): FAIL 7 / 4 / 8 / 6. Each finding, its fix and its check (`ws-review-plan --self-test` unless said)
| Finding | Fix | Check |
|---|---|---|
| D1 a page that stops rendering read as a pass | the manifest records what was asked for and not given; the verdict fails on it | missingOf and verdict cases |
| D2 re-check grades landed on the old render | the import refuses without `--recheck`; an open re-check fails the verdict | verdict case |
| D3 an escalated skill read as a pass; two grades for a page, last one won | an escalate line, a verdict per skill, `--full`; the lowest grade counts | verdict cases |
| D4 a background, filter or ::before change was missed | the pictures are compared, held still | planted ::before run |
| D5 the brief did not list the drawings to confirm | listed, with the option that draws each | confirmLines case |
| D6 the legibility rule was outside the counted rules | moved to RUBRIC 4.1 | rule-set cases |
| D7 the size limit ignored answer keys | pictures counted, 240 at most; a very heavy skill alone | grouping case |
| D8 a doubled rule number; a second critic's file crashed the import | renumbered 21; `--recheck` can be run again | - |

**Automatic checks:** a verdict tool needs planted failures (a lost page, a skipped page, an escalation) before its first critic.
**Speed-ups:** none lost to waiting; the critic took 12 minutes.
