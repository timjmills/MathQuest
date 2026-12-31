Lane: review-speed
Title: Split, grouped and narrow reviews
Session: —
Branch: claude/project-thread-y1l60r
Owner of files: tests/scripts/ws-review-plan.mjs; the review sections of RUBRIC.md; design/lessons-first/briefs/critic-*.md
State: critic
Updated: 2026-12-31
Builder profile: mq-opus-medium
Critic rounds: 2, FAIL (lowest 5); r3 is the last round (round cap)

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

## Critic r2, narrow (e19d93d1): FAIL 7 / 5 / 9 / 8. Root cause, fixes and checks
**Root cause (a false OK, two rounds running):** the verdict trusted what the render and the import had written down. Now it is
derived from the PLAN: every page the sample file asks for must be there, with its key, graded in this round's terms. The import,
re-render and missing rules are pure functions (`ws-golden.cjs` askedOf / missingAfter / carryForward / importScores), and the
self-test's **harm table** starts from a review that passes and applies 21 ways of harming it; each one must stop the verdict.
| Finding | Fix |
|---|---|
| N1 a failed role the engine then refuses became a note | a role that had pages is never a note |
| N2 a `--limit` render passed | compared with the plan's sample file, or the list the manifest keeps |
| N3 `--resume` lost a thrown screen host | one function gives the asked hosts on both paths; `--recheck --resume` is refused |
| N4 old or other-run grades overwrote a lower score | a round older than the review's is refused; one round keeps the lowest, whoever graded |
| N5 a re-render dropped the escalation | carried forward |
| N6 the defect text of the lower grade was lost | caps and defects of both are kept |
| N7 four briefs cited the wrong RUBRIC section | section 4.1 |
| N8 the pulse restarted before the page was measured | measured first |
Found in the trial run, not by the critic: an online worksheet caught while scrolling looked changed; the page is now put at the top first.

**Trial run** (addition:add_wp_10, 19 page types): `--limit 1` with all 9s is refused; the whole render passes (42 pages).
**Automatic checks:** the harm table is the check a verdict tool needs before its first critic. **Speed-ups:** list the harms once
and build from the plan, instead of closing the holes a critic happens to find.
