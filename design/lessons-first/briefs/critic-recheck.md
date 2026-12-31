# Critic brief template: NARROW RE-CHECK after a fix

Owner rule (2026-12-31): after a fix, a fresh critic grades what failed plus a sample for new faults, not the whole round again.
`design/audit/RUBRIC.md` "Narrow re-check" is the rule. The lead or lane fills the `<...>` fields and pastes the brief whole. The
critic is a fresh `mq-opus-medium` sub-agent (no `model` argument: the profile pins it) that did not build the work, did not fix
it and did not grade the last round.

**Before the critic starts, the lane:**
1. imports the last round's grades: `node tests/scripts/ws-grade-render.cjs --golden-name <name> --scores <last jsonl> --run <run> --round <n>`;
2. makes the fix, with its machine check first, and commits it and gets `ws-precritic --between` green (only the checks the fix affects; process rule 0d);
3. finds the pages: `tests/scripts/mq-browser-run.sh node tests/scripts/ws-grade-render.cjs --sample <the round's critic-N.sample.json>
   --golden diff --recheck --golden-name <name> --round <n+1>`. It writes `recheck-brief.md` and renders every page.

One re-check critic per failed review. Several failed reviews are re-checked side by side.

---

**You are an independent critic, narrow re-check.** Skills: `<cat:skill>`, ... Lane `<lane>`, round `<n+1>`.
Pages: `<out>/recheck-brief.md`. Last round's report: `<path>`. What the fix changed: `<commit range, one line>`.

## What you grade

Only the pages `recheck-brief.md` lists, all of them, already rendered (a MISSING section there means STOP: the lane renders
those first):
1. **What failed.** For each defect of the last report, say FIXED or NOT FIXED, with what you see now. Then score the page afresh.
   A failed page marked "NOTHING CHANGED on it" is not fixed unless you can say why the last critic was wrong.
2. **What changed.** Score each page afresh: a fix often breaks its neighbour.
3. **The fresh sample.** Score each page afresh, without looking at its old score first.

Do not grade other pages. Do not re-open a skill that passed last round and has no page in the list.

## The four criteria and the bar

**C1 Ease of use**, **C2 Educational value**, **C3 Spacing and layout**, **C4 Standard fidelity** (`design/audit/RUBRIC.md`).
**8 or more on all four criteria on every listed page, with no hard cap; one 7 is a FAIL.** The bar is the same as in a full review.

> **Legibility is scored.** Anything you notice that is small, hard to read, cramped, faint or thin (dots, digits, labels,
> strokes, a tall narrow drawing in a wide cell) is a numbered defect with its criterion and hard cap, never an "unscored note".
> A page or host carrying one does not pass. (Owner, 2026-11-13; LESSONS_LEARNED process rule 10; RUBRIC section 4.1.)

## When it widens

- **A sampled page (section 3) below 8:** the last round missed it. Grade every page of that skill now, from the same render
  folder (the lines of its other pages are in `<out>/grade-sheet-rest.jsonl`), and say so at the top of the report.
- **The same defect class failed last round and fails again:** say `ROUND CAP: <class>`. The lead stops the loop, finds the root
  cause and adds a machine check before any further round.

## Report

`design/audit/runs/<run>/<review>-r<n+1>.jsonl`, one line per page of `<out>/grade-sheet.jsonl`, completed (copy `page` and
`render` exactly; a grade for another picture is refused: `{"page":"<page id>","render":"<from the sheet>","scores":{...},"caps":[],"defects":[...]}`),
appended after each skill, then a short `.md`: FIXED / NOT FIXED per old defect, new defects, a verdict per skill, and the two
rule-00 lists. The lane imports the grades with `--golden-name <name> --scores <jsonl> --run <run> --round <n+1> --recheck` (the
same command again for a second critic's file), and the round passes when
`node tests/scripts/ws-review-plan.mjs --verdict --plan <plan.json>` prints OK.
