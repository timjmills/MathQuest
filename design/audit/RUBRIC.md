# Skill Quality Rubric — print and screen, 1 to 10

> **Scope note (owner ruling 2026-09-26):** the error-analysis / "Find the mistake" page type is out of the pass bar. Critics do not grade it; a skill passes on its other page types and screen hosts. See `design/LESSON_LIBRARY_PLAN.md` §8d.

> **Scope (owner ruling 2026-09-26, three kinds of paper):** a skill passes on **Practice** (single skill and mixed, M and L since 2026-11-13 when S was dropped, with keys), **Quiz** (with key), its **Lesson** where it has one, the three screen hosts and its option panel. Stand-alone Guided, Worked example, Review, Opener, Pre-skill check, Find the mistake, True or False?, Reason It and Stretch are not graded as separate pages. See `design/LESSON_LIBRARY_PLAN.md` §8e.

**Version 1 · 2026-09-24 · owner-approved rules** (2026-10-23 additions: how a page counts as graded, batch critic, narrow re-check, the benchmark, finding classes — the bar is unchanged)**:** every criterion must score **8 or more** on
**every** graded version of a skill, on paper and on screen. One criterion at 7 anywhere is a fail,
and the skill goes back for redesign until it passes.

This rubric is what the **independent critic** uses. The critic is an agent that did not write the
code it grades. It reads this file, the standards it cites, and the rendered PNGs, and nothing else
about the implementation. It is not shown the author's intent, only the skill's **name** (its
declaration) and the answer key.

It complements the automated gates, it does not replace them:

| Gate | Reads | Catches |
|---|---|---|
| `ws-content-audit` | question objects | the maths contradicting the skill's name |
| `ws-print-lint` (L-INK, L-FONT, L-OVERFLOW, L-SPLIT, L-DENSITY, L-KEY subset) | rendered DOM | colour, font, overflow, split cells, page fill, key/page mismatch |
| **this rubric** | rendered PNGs | whether a pupil can use it, whether it teaches, whether the page is well spaced, whether it looks like the owner's workbooks |

A version that fails an automated gate is not sent to the critic: it is already a fail.

---

## 1. What gets graded

For every skill in scope:

**Print** — every page type the skill can be printed as (`design/PAGE_TYPES.md`), each as a
**pupil page** plus its **answer key**. A multi-page sheet is graded as one version. A skill that
cannot be produced on a page type the standard says it must support (SC-3) scores 1 on that page
type: it is a missing version, not an exempt one.

**Screen** — four hosts:

| Host | Widths |
|---|---|
| Practice card (the single-question game card) | 1280 computer, 1366 × 768 Chromebook, 820 tablet, 1024 tablet |
| Online worksheet grid (`worksheetView`) | 1280 |
| Quiz-taking view | 1280 |

The screens are print, computer / Chromebook (1280–1366 px) and tablet (820–1024 px). **There is no phone width (390 px)**
(owner rule, 2026-11-13; CLAUDE.md "Fastest-implementation plan" item 7): no gate default, critic brief or graded host uses it,
and answer boxes keep 48 px touch targets for tablets. The SP screen-digit floors: 56 px at 1280 and 1366, 48 px at 820 and 1024.

Each graded **version** (one page type, or one host) gets four scores.

---

## 2. The four criteria

Each is scored 1-10 against the anchors in section 3. The critic scores what it can **see**; it
never gives credit for what the code "probably" does.

### C1 · Ease of use — can the pupil do it alone?

The pupil is 5-11, reads with effort (ELL / special education), and holds a pencil or a finger.

Print checks:
- One instruction, above the cells, ≤ 12 words, starting with a print verb (Write, Circle, Check,
  Draw, Color is not allowed — no colour). No screen verbs on paper (click, tap, drag, select, press).
- The pupil can tell **where** to answer and **what kind** of answer (a number, a sign, a check
  box, a circle) from the slot's shape alone. One slot shape per section. No doubled slots (a check
  box and an "Answer: ___" on the same item).
- Writing room: every slot is big enough to write in at the page's size (≥ 14 mm lines; 8-10 mm
  writing height). A "draw it" item has room for everything the answer needs (9 rods need 9 rods of
  space).
- **The task makes sense on paper.** Work it through as the pupil would, with a pencil, for the
  hardest item on the page: is there room to draw the whole model the answer needs (for "build 169
  with place-value disks": 1 hundred, 6 tens and 9 ones, each at least 8 mm across, in their own
  zones)? Is the model zone empty and big enough, not filled with lines, captions and blanks? Does
  every part of the item have a job on paper (no speaker icons, no "drag", no zone that only works
  with a mouse)? Could a pupil who has never seen the screen version do it from the page alone?
- Every label, number and picture needed to act is legible: nothing black-on-black, clipped,
  overlapped, or too small (text a pupil must read ≥ 11 pt; digits the largest thing on the page).
- The same task looks the same in every cell of a section (predictable routine, AX-4).

Screen checks:
- The input is obvious and in the same place the paper slot is; it accepts what the item asks for.
- Answer boxes ≥ 48 × 48 px on the tablets (820, 1024; owner 2026-11-13); every other target (buttons, choices, regroup
  boxes) ≥ 44 × 44 px (SP-10).
- No horizontal page scroll; the whole item (picture + input + Check) is reachable without it.
- Screen verbs on screen, print verbs on paper (BD-11 swap map).
- Chrome (XP, Skip, Hint, speaker) does not crowd, cover, or compete with the question.

### C2 · Educational value — does it teach the named skill well?

- The items do what the **name** says, all of them, and nothing else.
- The representation fits the maths (ten frame for making ten, place-value chart for place value,
  a number line where the skill is about position) and is **drawn so it teaches**: parts visible,
  counts countable, the picture matches the answer.
- **Is the relation drawn with the right representation?** (2026-10-31, `WORKSHEET_DESIGN_STANDARD.md` §18) Name the
  relation the skill teaches, look it up in the representation map (§18.1), and check the cell DRAWS that picture from
  the graphic library (a bond or fact triangle for a fact family, a part-whole bar and number sentence for a story to
  20, a comparison bar for compare). A rule box that states the relation, or bare numbers in a row, is not a drawing
  (H14). Then ask of every drawn part: is it live for THIS item and band (H15)? Is there one labelled answer place (H16)?
- Items vary sensibly within the band (not six near-identical items; not one trivially easy item
  in a hard set), and include the edge cases the research names.
- Scaffolds suit the page type: structural scaffolds persist, hint scaffolds fade (PEDAGOGY 4).
- Nothing gives the answer away (no answer in the picture, the caption, or the `aria-label`).
- The answer key is correct for every item. One wrong key caps C2 at 3.
- On screen: the task is the same task as on paper (no production item turned into multiple
  choice), and the feedback teaches (shows the right answer or the next step, not only a red X).

### C3 · Spacing and layout — is the page (or screen) well spaced?

Print checks:
- The page is **full but not crowded**: items per page within the ceiling for the page type
  (WORKSHEET_DESIGN_STANDARD 12.1) and at the capacity the table allows. No page holds a lone item
  or a half-empty page when more would fit; a short last page is rebalanced.
- Cells are equal in size across a section, arranged in a regular grid, with ≥ 40 % free area.
  The problem sits in the top half of its cell; the answer in the same place in every cell.
- Nothing is split across a page break; no footer or page-end marker in mid-page; header and
  footer on every page.
- White space is deliberate: no huge empty bands, no cramped rows, no cell with a tiny visual
  floating in a big box, no visual crushed into a corner.
- The answer key has the **same geometry** as the pupil page (a facsimile), not a list.

Screen checks:
- The question is the visual centre of the card: digits large (practice card 48 / 56 px at
  tablet (820, 1024) / computer and Chromebook (1280, 1366); online worksheet 29 px), the visual big enough to read and count.
- The online worksheet grid has even cells, a consistent layout for every item of one skill, and
  no card that is a different "type" from its neighbours.
- Nothing overflows its card; nothing is cut off at 820 px or 1024 px (the tablets).

### C4 · Standard fidelity — does it look like the owner's workbooks?

Measured against `WORKSHEET_DESIGN_STANDARD.md`, `PEDAGOGY_STANDARD.md`, `design/PAGE_TYPES.md`
and the approved mock-up pack (`design/mockups/out/png/`, section 5 below).

- **Black, white and one grey** inside the sheet and inside the on-screen cell. No colour, gradient,
  drop shadow, emoji, clip-art, or rounded "card" chrome on paper. Solid black fills only up to
  7 mm (INK-5); larger shapes are outlined or grey.
- **Andika** for every character of question content, on paper and in the screen cell. No serif
  fallback, no JetBrains Mono, no Nunito inside the cell.
- The page frame: Name / Date / Score `/N` header, the strand tab (`Level N` · strand · sheet id),
  one "I Can …" title (or the fixed title for that role), a 2.25 pt rule, instruction line, the
  cell grid, a 7 pt teacher footer. No "Part 01" headings, no shadowed heading cards.
- Labels per look: quiet letters (I Can) or black number tabs (Daily), one sequence per sheet.
- Stacked arithmetic on a digit grid (operator in its own track, rule under the full width);
  fractions stacked over a bar, never slashed; true operator glyphs (−, ×, ÷).
- Answer key: facsimile, answers in Andika 700 where the pupil writes, "Answer Key" in the tab.
- Screen: the cell is paper-white with ink in light and dark theme; chrome keeps its colour and
  stays outside the cell (SP-2, SP-30).

---

## 3. Anchors (all four criteria)

| Score | Meaning |
|---|---|
| **10** | Indistinguishable in quality from the approved mock-ups. A specialist would not change anything. |
| **9** | Excellent. One cosmetic nit that no pupil or teacher would notice. |
| **8** | **Classroom-ready (the pass mark).** Nits only; nothing that slows a pupil, misteaches, wastes paper, or breaks the look. |
| **7** | One real defect a teacher would notice and want fixed (a cramped row, one unclear visual, an instruction that says too much, uneven cells). |
| **6** | Several real defects, or one that costs a pupil time or ink (doubled answer slots, half-empty page, visual too small to count). |
| **5** | Usable only with a teacher explaining it. |
| **4** | A defect blocks some items (hidden labels, picture contradicts the key, unreachable input). |
| **3** | Most items are hard to use or teach the wrong thing; or a wrong answer key. |
| **2** | Broken for nearly every item. |
| **1** | Missing, blank, or crashes. |

Score **down** when in doubt. Never round up. A score of 8 or more on a criterion must be
defensible in one sentence naming what is right.

---

## 4. Hard caps (automatic)

A cap sets the **maximum** for the criterion named, whatever else is right.

| Id | Condition | Cap |
|---|---|---|
| H1 | Any item's answer key is wrong, missing, or does not match the pupil's slots | C2 ≤ 3 |
| H2 | Information needed to answer is hidden or illegible (black on black, clipped, overlapped, below 8 pt) | C1 ≤ 4 |
| H3 | An item contradicts the skill's name | C2 ≤ 4 |
| H4 | Colour, gradient, shadow, emoji or a non-Andika face inside a printed sheet or the on-screen cell | C4 ≤ 5 |
| H5 | A page wasted: a page < 50 % used while its role expects more, a lone item on a page, a split cell, a mid-page footer | C3 ≤ 5 |
| H6 | Screen: horizontal page scroll, an input off-screen, an answer box < 48 px (other targets < 44 px) on a tablet (820 / 1024) | C1 ≤ 5 |
| H7 | A screen verb on paper or a paper verb on screen | C1 ≤ 6 |
| H8 | A production item turned into multiple choice on screen (SP-3), or a doubled answer slot | C4 ≤ 6 |
| H9 | No room to write or draw the answer | C1 ≤ 5 |
| H10 | Answer key is a list rather than a facsimile of the page | C4 ≤ 6 |
| H11 | A page type the skill must support cannot be produced | all four = 1 for that version |
| H13 | Wasted space inside cells (owner ruling 2026-09-25): a cell whose content leaves an empty band of ≥ 30 % of the cell's height (or width), or a row/section of a mixed sheet sized for a taller item than it holds. Measure it; do not eyeball it past. | C3 ≤ 6 |
| H12 | The task does not make sense on paper: the space to draw or build the model is smaller than the hardest item needs, or the item only works with a mouse or finger | C1 ≤ 4, C2 ≤ 5 |
| H14 | The relation is not drawn (VQ-1): the skill names a relation with a representation in the map (`WORKSHEET_DESIGN_STANDARD.md` §18.1) and no rung of the cell draws it (bare numbers, a rule box that states it) | C2 ≤ 6 |
| H15 | A drawn part is dead for the item (VQ-3): × ÷ on an addition-only page, a column grid or regroup row on sums to 20, a bank word the story never says, a track no item uses | C3 ≤ 6 |
| H16 | The answer area is undefined, unlabelled or doubled (VQ-2): tick boxes AND an "Answer:" line, a `Say:` frame with blanks in the practice cell, a bare write line with no unit or label, a bank detached from its slot | C1 ≤ 6 |
| H17 | A garbled title or instruction (VQ-9): built from the label ("I Can add is it a fact family? +/−"), a "?" or a sign pair in the I Can title, a sentence that does not parse | C4 ≤ 6 |

---

### 4.1 Sizes and legibility are scored

**Every size (owner, 2026-10-23; revised 2026-11-13: two print sizes, M and L - size S is dropped).** Every grade covers
the print sizes: an independent critic grades sizes **M and L in full** on every page type it grades; the machine checks
(print-lint, the coverage matrix, empty-band, cell-checks, grade-render) cover M and L on every page. A grade given at one
size only is not a grade of the page (it hides L1, "Size S ignored", now "the small size ignored"). Every critic brief names <!-- nos: history: the old name of failure class L1 -->
the sizes. Size S is not graded: no picker offers it and an old S setting prints at M (`ws-no-size-s` is the gate).

**No unscored legibility notes (owner, 2026-11-13).** A critic's note that anything on the page or screen is small, hard to
read, cramped, faint or thin is a SCORED defect, filed and capped like any other. It is never an "unscored note", and a page
carrying one does not pass (LESSONS_LEARNED process rule 10; the div_facts screen array case).

## 5. Calibration references

- **What 10 looks like** — the approved mock-up pack, built by `node design/mockups/build.cjs`:
  `01-computation-p1.png` (Daily look, stacked addition), `05-level-k-number-sense-p2.png`
  (I Can look, count and write), `02-fact-fluency-p*.png` (fact rows), `04-lesson-packet-level2-p*.png`
  (opener, guided, independent), `09-thinking-pages-p*.png`, `10-visual-grids-p*.png`.
- **What 3-5 looks like** — the owner's printout of 2026-09-24 (`design/audit/reference/owner-printout-2026-09-24/`):
  black place-value disks with invisible labels (H2), blue disks on paper (H4), solid black
  fraction bars with no parts, "Part 01" shadowed headings holding the wrong strands, pages with
  two items and half the page empty (H5), "Build 90 with base-10 blocks" in a 25 mm box (H9),
  "Build 169 by drawing place value disks" in three 25 mm zones already holding a rule, a caption
  and a "___ disks" blank, so nine ones disks cannot be drawn (H12), a list answer key (H10).

---

## How a page counts as graded (owner Q-S4, 2026-10-23)

The bar does not change: 8 or more on all four criteria, on every page and every screen host. One 7 is a fail.
Sizes and legibility are scored as section 4.1 says.
What changes is how a page reaches that bar (`design/IMPROVEMENT_PLAN.md` §1.3, §1.6.3, §1.6.4). A page counts as
graded in one of four ways:

1. **Graded directly** by an independent critic.
2. **Inherited** from a certified (template, kind of worksheet) pair. Then all of these must hold:
   - a critic has read the page's instance in full for C1 and C2, beside a benchmark page of the same kind
     (batch reading, §1.6.3 step 3);
   - 1 in 5 of the instance's pages is graded in full on all four criteria;
   - every machine gate for the instance is green.

3. **Copy-light route** (owner rule 2026-11-13, CLAUDE.md "Fastest-implementation plan" item 2; switched on for every skill it
   fits by the owner on 2026-12-31). A skill is NOMINATED by `ws-copy-light` when every kit template it draws was passed by
   another skill (its ANCHOR in `js/modules/redesign-passed.js`) that shares a drawing with it, and the anchor's signed card
   offers every page role and screen host the skill offers. It takes every machine gate (`ws-precritic --skill X --copy-light
   --strict`) plus a NARROW critic (`design/lessons-first/briefs/critic-copy-light.md`). **The critic's first step is "same
   drawing?"**, the skill's pages beside the anchor's: a different drawing leaves this route for a full critic. The tool only
   nominates, because its drawing key failed three critic rounds as proof (`critic-lf-tools-r3.md`). Then the critic grades the
   skill's OWN content (answers, ladder / one new thing, words and instruction strings, option behaviour) on the page sample
   (every offered role, host and option value at least once). Layout and drawing are inherited from the anchor.
4. **Batch route** (owner rules 2026-11-13 and 2026-12-31). Look-alikes that are ready together are reviewed together, every
   time: 3-6 copy-light skills on ONE passed template share one narrow critic run (`critic-batch.md`), with one report, a
   verdict per skill and one shared page sample. A skill that fails does not fail the others. `ws-review-plan` forms the groups.

Routes 3 and 4 **never apply to a template's FIRST skill** or to a new drawing: that skill gets the full critic (route 1). The
bar is the same (8 or more on all four criteria on every sampled page; legibility is scored), and **any layout or drawing
defect a narrow or batch critic finds sends that skill to a full critic**.

Limits:
- There is no inheritance across pairs. A pair nobody certified gives nothing.
- **A skill is graded only on its own renders (2026-10-31, VISUAL_QUALITY RC7).** A template's pass covers the (skill,
  grade, band) pairs a critic actually graded. A skill on the same template at another grade or band (a Grade 1 story
  on a template passed on Grade 3-4 stories, an alias, a `_plain` twin) inherits nothing: it is TEMPLATE-ONLY until its
  own renders score ≥ 8. `ws-visual-quality` prints the PASSED / TEMPLATE-ONLY / NEVER-GRADED counts.
- **A critic files the defect on the skill (VISUAL_QUALITY RC2).** Any critic (redesign, tagging, lesson, WRM) that sees
  how a skill looks or is answered go wrong files it against the SKILL (its family's defect list, the lane's status
  file) with the skill id and the hard cap. Downgrading a link to "partial", or routing around the skill, never closes it.
- The **envelope check** sends any page outside what the pair certified to a full grade. Any new kind of page is
  graded in full.
- A page below 8 **fails the batch**. That instance is graded in full on every page. If the cause is in the engine,
  the pair's certificate is withdrawn and its other instances are re-graded.
- **Inheritance audit at every deploy** (§1.6.4): a fresh critic grades in full at least one inherited page of every
  pair the deploy touches, plus a random 5 % (at least 10 pages) of all inherited pages. Any page below 8 withdraws that
  pair's certificate.
- The final PASS lists **every page and where its score came from**: graded directly, or inherited from which certificate.

## Batch critic (contact sheet)

For copies of an approved template only (§1.3). It is allowed only when:
- `ws-precritic` passes for **every kind of worksheet (with its options) × M / L × the three screen hosts**
  (practice card, online worksheet, quiz);
- the critic also opens a random **20 %** of the (role, size, host) pages at full scale;
- any role whose code path differs from the approved model gets a **full grade**.

## Splitting a review (owner, 2026-12-31)

One critic never holds a whole round. A full critic grades 2 or 3 skills (2 when three would pass 240 pictures,
answer keys counted; a very heavy skill alone); a shared
look-alike review holds 3-6. All of a round's critics start in one message and run side by side.

- `node tests/scripts/ws-review-plan.mjs --lane <lane> --round <n> --skills <k1,k2,...>` makes the split, each critic's page list
  and its brief. A skill on a full critic still gets every offered role at M and L, every screen host and every option value.
- The lane renders all pages BEFORE the critics start. Critics read pictures and never wait for a browser.
- A critic writes its grades after each skill, so a stopped review keeps what it graded. The rest goes to a fresh critic.
- The round passes only when `ws-review-plan --verdict --plan <plan.json>` prints OK: everything asked for rendered, every page
  graded, every score 8 or more, no cap, no skill escalated. Each skill has its own verdict, so one failure holds up only itself.
- A skill a critic ESCALATES is planned again with `--full <skill>`; it passes only when that full review passes.
- A page graded twice in one round keeps the lowest score of each criterion.
- Every grade carries the `render` key of the picture it was given to (from the render's `grade-sheet.jsonl`). A page drawn again
  since then needs a fresh grade; importing the old file again is refused.
- Work that is not a skill (a tool, a screen, a lesson) is split the same way when it has more than one independent part.

## Narrow re-check (owner, 2026-12-31; it replaces the near-miss-only rule Q-S2)

After a fix, a fresh critic grades only what the fix can have touched. It applies after ANY failed round, whatever the lowest
score was. The bar does not change. The machine checks before it are narrow
too: `ws-precritic … --between` runs only what the fix affects (LESSONS_LEARNED process rule 0d). The re-check (`design/lessons-first/briefs/critic-recheck.md`) grades:
- every page that failed, by score or by hard cap, changed or not;
- every page that changed, in content or only in how it looks, and every page without a score that still stands;
- a fresh 20 % sample of the rest, for new faults.

It widens to a full grade of a skill when a sampled page of that skill scores below 8. If the same defect class fails two
rounds, the round cap applies (LESSONS_LEARNED process rule 7). Passed skills of the round are not re-opened unless a page of
theirs changed. `node tests/scripts/ws-grade-render.cjs --sample <the round's sample> --golden diff --recheck` finds the pages.

Unchanged pages keep their score through the golden manifest (`design/audit/golden/<template>/manifest.json`). It stores
the renders (pages and screen hosts), a content hash, the rule-set version (RUBRIC, standards, LESSONS_LEARNED) and the
per-criterion scores. A change to what a critic grades against (the criteria, anchors, caps, failure classes and standards; not
the process sections of RUBRIC and LESSONS_LEARNED), or a score older than 2 rounds, forces a re-grade.

## The benchmark (Q-Q1)

The critic reads every new skill beside a benchmark page of the same kind. The benchmark is:
1. the pages STATUS records as passed at 8 or better: the five detailed lessons, the custom number line (r9), the small
   fixes (r7) and the answer-key options (r5);
2. then each (template, kind) pair's certifying pages, as each pair is certified.

---

## 6. What the critic returns

One JSON object per skill, appended to the run's `grades.jsonl`:

```json
{
  "skill": "addition:add_20_regroup",
  "label": "Add Within 20 (Bridging Ten)",
  "versions": [
    {
      "surface": "print",
      "version": "independent",
      "scores": { "C1": 8, "C2": 9, "C3": 6, "C4": 7 },
      "caps": ["H5"],
      "pass": false,
      "defects": [
        { "criterion": "C3", "severity": "major", "where": "page 2",
          "what": "Page 2 holds 2 of 20 items; 80 % of the page is empty.",
          "fix": "Rebalance the last page or print 18 items (3 full pages).",
          "class": "SPACE", "rule_ids": ["H5"] }
      ]
    }
  ],
  "pass": false,
  "summary": "One sentence: the thing that most needs to change."
}
```

Rules for the critic:
- **Evidence or nothing.** Every score below 10 names at least one defect with its location
  (page, item letter or number, host and width). Every defect names the criterion it costs and a
  concrete fix.
- **Actionable or nothing (owner 2026-10-02).** Every defect says where (file:line, or PNG name + item /
  region), what is wrong (observed vs expected, with the measurement), which criterion it costs and how many
  points, the exact fix (what to change, to what value, in which file / function) and the check that proves it
  is fixed. Every criterion below 10 also says what would raise it to 10. "Improve spacing" or "polish" is not
  a finding.
- **Tag every finding (2026-10-23).** Each defect carries a `class` (an id from
  `design/status/defect-classes.md`) and the `rule_ids` it cites (the same columns as `design/status/defect-findings.csv`), so the S8 tally stays current. `rule_ids` are the rules this defect breaks, not every cap of the version: a cap goes in only when its condition is this defect (the example cites H5 because the defect is a wasted page).
- **Severity:** `critical` (triggers a cap), `major` (costs ≥ 2 points), `minor` (costs 1).
- **No praise, no hedging.** Report problems. "Looks fine" is not a finding.
- **Grade what is rendered,** not what the generator intends. If the PNG shows it, it is real.
- **Do not grade the chrome's colours** on screen (SC-2), only whether the chrome crowds the cell.
- A version passes when all four scores are ≥ 8 and no cap applies. A skill passes when every
  version passes.

### 6.1 The visual-quality bar questions (every critic brief, 2026-10-31)

Every critic brief — redesign, template, batch contact sheet, lesson, tagging — carries these questions, and the critic
answers each for every skill it sees (`WORKSHEET_DESIGN_STANDARD.md` §18; the generated brief of
`ws-grade-render --golden diff` prints them):
1. **Representation (VQ-1, H14).** What relation does the skill teach? Which drawing does the representation map name
   for it? Is that drawing in the cell, from the graphic library?
2. **Live parts (VQ-3, H15).** List every part the cell draws (sign row, grid, regroup row, bank, ticks, Say frame).
   Is each one live for THIS item and band?
3. **One answer place (VQ-2, VQ-7, H16).** One graded response area, a defined shape, a unit or label beside it, in the
   same place in every cell?
4. **Type and stroke (VQ-5, VQ-6).** Numbers in proportional Andika at the working digit size, not letter-spaced?
   Structure 1.5 pt, parts 0.75-1 pt, no hairline?
5. **Paper = screen (VQ-8).** The same drawing on the practice card, the online worksheet and the quiz?
6. **Title (VQ-9, H17).** Is the I Can title a sentence written for the skill?
7. **Own renders (RC7).** Was THIS skill graded at THIS grade and band, or is it riding on a template pass? A visual
   or response defect is filed on the skill, never closed by downgrading a link.
