Lane: review-speed
Title: Split, grouped and narrow reviews
Session: —
Branch: claude/project-thread-y1l60r
Owner of files: tests/scripts/ws-review-plan.mjs; the review sections of RUBRIC.md; design/lessons-first/briefs/critic-*.md
State: passed
Updated: 2026-12-31
Builder profile: mq-opus-medium
Critic rounds: 3, FAIL (lowest 6, one finding); then confirmed after the fixes: PASS 9 / 8 / 9 / 8 at 3008aa22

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

## Critic r3, narrow (949b9a9c): FAIL 9 / 6 / 9 / 8. N1-N8 all fixed; one false OK left
| Finding | Fix | Check |
|---|---|---|
| R1 a grade file imported again landed on a page drawn since | every grade names its picture: the render writes a grade sheet (`grade-sheet.jsonl`) with a key per page, the critic copies it, the import refuses another picture's key. Only for reviews rendered from a sample file; other goldens import as before | 3 harm-table rows; both routes run in a browser |
| R2 a cap written as a word crashed the import | read as one cap | harm-table row |
| R3 the message for a page removed on purpose did not say what to do | it says: plan a new round | - |
| R4 `--replace` was named nowhere; a FAIL line with four 9s passed | named in the message; the line is sent back | self-test case |

**Root cause of the class (D2, N4, R1):** a grade was tied to a page's name and a round number, never to the picture the critic saw.
**Automatic checks:** a harm must be applied BEFORE the step it attacks; the old row changed the page after the import and tested nothing.
**Speed-ups:** three rounds went to one class because each fix closed the reported route; the key closes the class.

### r3 confirmation (501d2e17): R1-R4 fixed; 9 / 7 / 8 / 8 on one side effect
| Finding | Fix | Check |
|---|---|---|
| W1 a re-check that widens could not record its extra pages, so a 6 was lost | the render also writes `grade-sheet-rest.jsonl` with the standing pages' keys; named in the brief | harm-table row; the two sheets hold every page once |
| W2 a wrong key was ignored in a review with no sample file | a key that is given is always compared | harm-table row |
| W3 the 1366 x 768 card of multiplication:multiply once gave two pictures | open: two states with `notation: across`; six renders of the card alone were identical; costs one extra page to grade, never a false OK | - |

**Final confirmation (3008aa22): PASS 9 / 8 / 9 / 8**, by the r3 critic, on the fixes since r3 only. W3 stays open (one extra page to grade at most).

**Deploy checks (PR 54, on master f2601c89):** every session 1 node gate compared with master. Found by them: the backtest row
`drawing-key-complete` turned red, because its pass state (fdc35fb99) has the x / ÷ fault this lane fixed; its pass state is now
895f31b1. A stricter shared check can turn an old row's PASS state red: run every row that uses a changed tool before the PR.
