# Critic brief add-on: WHITE-SPACE TRIAL (one group of new skills)

**What this is.** A trial the owner picked on 2026-12-31 ("Try it on the next group"): for ONE group, white space and spacing alone do
not stop a skill. It is not a change to the 8/10 rule. Every other lane, and every skill already being built, keeps the full
rule (`design/audit/RUBRIC.md`). When the group ends, the lead shows the owner the pages and the figures and the owner decides.

**Which group.** The lead names it here before its first build. One group only; do not copy this file to a second.
Skills: `number_sense:number_line_scales` (host), `number_sense:number_line_to_20`, `number_sense:number_line_to_1000`,
`number_sense:number_line_to_10000`, `number_sense:number_line_to_million`, `number_sense:number_line_estimate` · Lane: `numberline` ·
Start: 2027-01-01, 00:30 UTC (brief written; first build commit is logged in `design/status/numberline.md`)

**How to use it.** Paste this under the brief `ws-review-plan` writes for each critic (full, copy-light, batch or re-check).
Where the two differ, this one wins, for this group only.

---

**This review is a trial. Score every page on all four criteria exactly as RUBRIC says. Then sort each defect into one of two lists.**

## List A: blocks the skill

| Fault | RUBRIC |
|---|---|
| Wrong maths, a wrong or missing key, an item that is not what the skill's name says | H1, H3 |
| The answer is given away | LESSONS_LEARNED failure classes |
| Two things overlap, or something is cut off | H2 |
| Text, digits, dots, strokes or an answer box too small, faint or thin; no room to write | H2, H6, H9, section 4.1 |
| An instruction, title or answer place that is unclear, or a screen verb on paper | H7, H16, H17 |
| Any other cap that is not on list B, and any C1, C2 or C4 below 8 for a reason that is not white space | |

## List B: recorded, does not block

- An empty band in a cell or under the grid, a page less full than its role expects, a lone item on a page (H5, H13).
- Uneven gaps, rows pulled tall, loose spacing, a drawing off centre.
- C3 below 8 when list B faults are the only reason.

**When in doubt, it is list A.** Things so close that a pupil could misread them are list A (overlap or unclear), and so is a split cell
or a drawing too small to read, whatever caused it. Paper wasted by a whole extra page is list B; say how many pages.

## Verdict per skill

- **PASS:** every page 8 or more on all four. The skill goes into `redesign-passed.js` as usual.
- **TRIAL PASS:** no list A defect, C1, C2 and C4 are 8 or more on every page, and only list B faults hold C3 below 8. The skill does NOT go into
  `redesign-passed.js`: that file means 8 or more everywhere. `ws-review-plan --verdict` still prints FAIL for it, on purpose; do not change the tool.
- **FAIL:** any list A defect.

Never raise a C3 score because of the trial. The honest score is what the owner compares.

## Machine checks for this group

Red lines that are only white space (`ws-empty-band`, `PAGEFILL` / `L-DENSITY`, `H13`, `ROW-PULLED`, `ROW-LOOSE`) are listed as B and do not hold back the
critic. Every other red still does. No pin or threshold is moved, no check is switched off, and `--strict` stays red on them.
**Nothing goes live as a TRIAL PASS** until the owner has seen the pages and decided.

## List B goes to the shared drawing, once

One row per cause, not per page, in `design/status/<lane>.md`:
`cause | where the gap comes from (shared drawing, page type, this skill only) | skills and pages that show it | mm or % | C3 score`.
A cause on two or more skills is one fix in the shared drawing. Fix nothing on list B during the rounds.

## Record as you go (the owner compares this with the last group)

`design/status/<lane>.md`, one row per round, written when it happens, never afterwards from memory:

| Skill(s) | Round | Build or fix, min | Checks, min | Waiting (browser slot, critic, queue), min | Critic, min | List A | List B | Verdict | Would the full rule have failed it? |
|---|---|---|---|---|---|---|---|---|---|

- **Hours:** wall time from the first build commit to the last verdict. **Rounds:** critic rounds per skill. **Waiting:** the "waited n s for a
  slot" figures `ws-precritic` prints, plus the time between "ready" and the critic's start.
- **Rounds saved:** the rounds the last column says the full rule would have added. This is an estimate; call it one.
- **Cost:** session `cost_usd`, and its % of the weekly limit.

**The last group, for comparison:** Compare Numbers levels (`design/status/speed-audit.md`): 11 critic rounds, "most of them for one 7 on one
page type", about 5 hours from the first commit after the signed card (03:10) to the pass records (08:14, commit times, 2026-12-31). Its waiting was not
recorded, so rounds compare exactly, hours roughly, waiting not at all. Skills differ, so one group shows a direction, not proof.

## What the owner gets at the end

The TRIAL PASS pages as pictures beside the same page type of a skill passed at 8 or more, the table above in five lines, list B by cause,
and one question: keep the lighter rule, change it, or go back.
