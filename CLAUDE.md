# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

MathQuest ("Maths Quest Pro") is a modular math practice web application targeting K-6 students. The app is split into 1 HTML + 23 CSS + 119 JS files (118 ES modules in `js/modules/` + the `js/globals.js` barrel) as of 2026-10-02, plus the `js/modules/sheet/` kit; the file list below names the original core modules only. The original monolithic `math-quest-unified.html` (~37,000 lines) is preserved as a backup.

## Running the App

Serve the project directory over HTTP and open `index.html`. ES modules require HTTP — `file://` will not work.

```bash
npx serve .
```

No build tools, bundler, or dependencies to install. External resources (fonts, CDN libraries) are loaded via `<link>` and CSP meta tags in the `<head>`. Deployed as static files on GitHub Pages (custom domain `math.cultivatingthedigital.org` via the `CNAME` file at the repo root).

## The worksheet design contract — READ THIS BEFORE ANY SKILL OR PRINT WORK

The owner teaches ELL and special-education maths. Every skill must look and teach like his sample
workbooks, **in print and in online practice**: black and white question content, Andika, big
digits, generous spacing, one problem per boxed cell. These documents are the contract, and they
outrank any general design advice or skill:

| Document | What it governs |
|---|---|
| `WORKSHEET_DESIGN_STANDARD.md` | The visual contract: tokens, the two looks, type sizes, stroke widths, the single grey, cell geometry, answer-slot shapes, per-representation drawing rules |
| `PEDAGOGY_STANDARD.md` | How a skill teaches: one new thing per step, scaffold fade, edge cases, the instruction-string library, review cadence |
| `design/PAGE_TYPES.md` | Every page role, its anatomy and geometry, and the whole print-dialog option model |
| `design/PROBLEM_TYPES.md` | The problem catalogue and the print ↔ screen response modes |
| `design/SKILL_CELL_CONTRACT.md` | What a skill supplies so it can appear on any page type |
| `design/EXTENSION_PLAYBOOK.md` | How to extend the look to domains the samples do not cover |
| `design/SKILL_CATALOGUE.md` | Generated: what every skill supplies today, its host layout and page tags |
| `design/catalogue/<family>.md` | The per-family audit: verdict and defect list for every skill |

**Governing rules that are easy to get wrong:**
- **Any skill can appear on any page type** — lesson, model, guided, independent, more practice,
  daily/mixed review, review, test, error analysis, reasoning, stretch — and **every page of every
  skill prints an answer key**. Fact and operations skills *additionally* get the 5–10 column fact
  layouts.
- **Options live on the skill, not the page.** A skill declares its own option schema in
  `js/modules/skill-options.js`; the chosen values travel with it into every role. A ladder step is
  a skill plus option values, not a new skill id.
- **A distinct option is ALSO a findable skill (owner rule, 2026-10-17).** When an option is a distinct
  new DIFFICULTY or a distinct new SKILL — it makes the skill teach something different enough to be its
  own lesson or page (e.g. "2-digit × 2-digit standard algorithm" on `multiplication:multiply`, a harder
  size class, a new task kind, a new representation) — it is recorded BOTH as an option AND as a skill
  that defaults to that option. Every new option is checked against this rule when it is added. It is ALSO recorded
  as its own named skill: own label, grade, `SKILL_STANDARDS`/`SKILL_WRM` tags, search terms, and an
  appended share code. That skill is a **preset**: choosing it opens the host skill with those option
  values already set (the options stay editable). It is not a copy of the generator. Small tweaks
  (count, range, a scaffold on/off) stay plain options. Build-list `option` entries say whether they
  also need a preset skill.
- **"Within N" bounds the answer**, never the operands.
- **Never splice a skill out of `SKILLS[category]`.** Four share-code systems index by position.
  Retire with a tombstone plus an alias in `js/modules/skill-aliases.js`.
- **CSS changes must be additive.** Saved quizzes store old question HTML in IndexedDB.
- **Design it right the first time:** read `design/audit/LESSONS_LEARNED.md` before building or fixing anything. It lists the
  failure classes every critic round keeps finding (Size S ignored, wasted space, answer given away, paper ≠ screen …) with
  the design rule and the automatic check for each, and a PRE-FLIGHT checklist every lane runs before it reports.
- **The speed reflection cycle runs after EVERY lane, family, pilot or tool build (owner, 2026-10-23: "always perform it so
  that we get better and better, faster and faster")**: an independent auditor measures it against the targets, finds the
  causes of every lost round or hour, turns each into a check, rule or tool fix before the next lane, and records it in
  `design/status/speed-audit.md` + `metrics.md` (LESSONS_LEARNED "Process rules" 00) After EVERY critic round, pass or fail, the lane
  records the automatic checks that would have caught each finding and the speed-ups the round revealed.
- **Process rules (owner, 2026-10-23)** live in `design/audit/LESSONS_LEARNED.md` "Process rules" and `design/audit/RUBRIC.md`
  "How a page counts as graded". Lanes write `design/status/<lane>.md`, never `design/STATUS.md`.
- **8 or better, everywhere.** A redone skill is done only when it scores ≥ 8 on all four criteria
  of `design/audit/RUBRIC.md` on every page type and every screen host, graded by an independent critic.
  The same bar holds for EVERYTHING that passes (owner, 2026-10-23): tools, engines, screens and mock-ups, lessons,
  cards and plans each pass only at ≥ 8 on every criterion of their critic brief, graded by an independent critic.
- **Which skills passed the 8/10 redesign lives in ONE place (owner, 2026-10-25): `js/modules/redesign-passed.js`.** A lane
  that passes a skill at ≥ 8 (independent critic, every criterion, every page type and host) adds it there IN THE SAME CHANGE, with
  its evidence line (lane, critic round, file, date); no other file records it. The Skills screen's corner mark reads only this
  file; `node tests/scripts/ws-redesign-passed.mjs` is its gate (every id live, every id has evidence).
- Use `generateQuestionFor({category, skill, range, decimals, opts, seed})` for any generation
  outside live play. It carries the skill's options, restores state in `finally`, and its seed makes
  a page reproducible.

**Checks to run:**

```bash
node tests/scripts/ws-boot-smoke.cjs        # app boots, no console errors
node tests/scripts/ws-code-snapshot.mjs     # share codes still decode — 608 codes / 35 categories on 2026-10-02
node tests/scripts/ws-catalogue.cjs         # regenerate design/SKILL_CATALOGUE.md
node tests/scripts/ws-content-audit.cjs     # GATE: do + - x / skills match their own names?
node tests/scripts/ws-stamp-assets.cjs      # BEFORE EVERY DEPLOY: cache-bust index.html (--check to verify)
node tests/scripts/ws-search-terms.cjs       # GATE: every skill is findable (>= 5 search terms, 230+ real queries hit their top 5)
node tests/scripts/ws-precritic.cjs --skill cat:skill --strict   # GATE before any critic (rule 0b): every machine check of what a lane touched
node tests/scripts/ws-precritic.cjs --skill cat:skill --between  # BETWEEN review rounds: only the checks the fix affects (add --dry-run to see which and why)
node tests/scripts/ws-precritic.cjs --role lesson --strict       #   ... and per page role (H13 on lesson Warm-up cells)
node tests/scripts/ws-spec-card.mjs --check-signed design/cards/<family>/<family>.md   # GATE at build start: card signed, every hosts-and-roles line decided
node tests/scripts/ws-maths-first.mjs --skill cat:skill   # BEFORE ANYTHING IS DRAWN: thousands of problems, keys worked out again (ws-precritic stops on FAIL)
node tests/scripts/ws-build-sheet.mjs --card <id>         # the builder's one page for a drawing (design/cards/<id>/ONE_PAGE.md); --widest cat:skill = what to draw first
node tests/scripts/ws-backtest.mjs --affected             # during review rounds: only the old-fault rows whose check changed
node tests/scripts/ws-backtest.mjs           # every check FAILS on the state a critic failed and PASSES on its fix, and is on precritic's path (ws-precritic-plan)
node tests/scripts/ws-lesson-numbers.mjs     # GATE: a White Rose lesson opens on the numbers its title names ("Divide a 1-digit number by 10"); the known list only shrinks
node tests/scripts/ws-shift-chart.mjs --screen   # GATE: the decimal shift chart (÷ 10 / 100 on 1- and 2-digit numbers), on paper and typed on screen
bash tests/scripts/ws-deploy-gates.sh        # BEFORE EVERY DEPLOY: the deploy gate sessions (--list for the plan)
node tests/scripts/ws-code-tail.mjs --next 3  # the next free share codes; a clash with master FAILS (ws-merge-master runs it on every merge)
bash tests/scripts/ws-deploy-gates.sh --only 'boot-smoke|code-'   # a small deploy: just these gates; quote its "gate lines" in the deploy note
bash tests/scripts/ws-deploy-gates.sh --session 7   # a deploy that touches shared engine code: the dependent lanes' suites
node tests/scripts/ws-pace.cjs --write        # EVERY WEEK after the Thursday reset: rebuild the owner's pace board (pace.html; --check is a deploy gate)
```

"Clean before critic" means precritic `--strict` plus the unit gates green on the lane branch MERGED WITH the current main branch.

**Between review rounds, run only the checks a fix affects; run the full set once before going live (owner, 2026-12-31; the
8/10 bar is unchanged).** Every lane, every time:
1. **Before round 1:** the full `ws-precritic --skill … --strict`. It remembers every result.
2. **After each fix:** commit, then the same command with `--between` in place of `--strict`. The tool picks the checks: it
   compares every page and screen of the skills before and after the fix and runs only what the change can reach. Never pick by hand,
   and never repeat the full set between rounds. `ws-precritic --between` green is "clean before critic" for round 2 and later.
3. **Before going live, once:** the full `--strict` run on the tree merged with master, after the last review passed, then
   `ws-deploy-gates.sh`. If that run finds a fault, fix it and use `--between` until green; the full set is not started again.
Rule and reasons: LESSONS_LEARNED process rule 0d.

**A new skill must get search terms (`js/modules/search-terms.js`: a `CONCEPT_RULES` hit, plus `SKILL_TERMS` when its
label is vague) in the same change; `ws-search-terms` is the gate.** Every skill search box calls `js/modules/skill-finder.js`
(thesaurus + standards + WRM + grade, ranked label > concept > code > misspelling); never add a search that matches labels only.

The code count is live: appending a skill id raises it and is safe. A count that **falls**, or any
"changed" / "MOVED" / "DELETED" line, is the failure (the pinned baseline is the gate, not the number).

`ws-content-audit` is a **gate, not a report**: it exits non-zero when a skill contradicts its own
name, and prints `ws-content-audit: OK` / `FAIL` in the same convention as `ws-boot-smoke`. It
takes `--category` / `--skill` for a focused run, `--report-only` to suppress the exit code, and
`--self-test` to check its own name-reading regexes without a browser. Sampling is deterministic
(`generateQuestionFor` with a seed derived from `category:skill` plus the item index), so item 7 of
a skill is the same item in a full sweep, in a `--skill` run and at any `--n` — two runs of the same
tree produce byte-identical output, which is what lets its thresholds be zero-tolerance without
flapping.

**A skill's NAME is its declaration.** The audit holds every skill to its own id and label: "Subtract
within 100" may not deal additions, and "within N" bounds the ANSWER (sum, minuend, product,
dividend), never the operands. A `mixed_*` pool declares the union of the operations its pool can
produce, computed from the pool so it cannot rot — but an operation no pool member can produce
still fails. If a skill legitimately does something its name does not cover, **fix the name**, do not
add an exemption.

## Standards (CCSS + Wisconsin Essential Elements) — the permanent database

Every live skill is tagged with the CCSS standards it teaches and the Wisconsin Essential Elements
(EE) linked to them. This is the project's standing standards memory; use it, never re-derive it.

| File | What it is |
|---|---|
| `data/standards/ccss-math.json`, `data/standards/ee-math.json` | The full records: every CCSS K–6 standard and every EE, with descriptors, Wisconsin wording and sources (the owner's Wisconsin files and the CCEE 2024 workbook) |
| `js/modules/standards-db.js` | GENERATED compact copy the browser reads (`node tests/scripts/ws-standards.cjs --write-db`); never hand-edit |
| `js/modules/standards.js` | `SKILL_STANDARDS` map (`'category:skill' → {ccss, ee}`) plus `standardsFor`, `skillsForStandard`, `coverage` |
| `design/STANDARDS_COVERAGE.md` | The coverage report: which standards are covered and the gap list of skills still to make |

| `js/modules/standards-audit.js` | The FULL-coverage verdicts: every CCSS standard, lettered part and EE judged full / partial / gap against every clause of its text from what the skills actually deal, the missing clauses, the proposal that closes each, and `TAG_FIXES` (mis-tags corrected) |
| `js/modules/build-list.js`, `js/modules/build-specs.js` | THE single build list (WRM + CCSS + EE): `STANDARD_PROPOSALS`, `WRM_EXTENSIONS`, the specs of every `WRM_PROPOSALS` entry, the lanes (file ownership) and the new templates |
| `design/BUILD_LIST.md` | Generated: every new skill and option with its spec, grouped into buildable lanes in build order |
| `design/wrm-visuals/{reception,year-1 … year-6}.md` | The White Rose VISUAL catalogues: every representation WRM draws, year by year, matched against our templates, panes and options |
| `js/modules/visual-catalogue.js` | The joins across years (`VISUAL_ALIASES`) and the final ids `V###` (`VISUALS`: anchor row, name, the build-list entries that close it); the entries only the catalogue adds are `VISUAL_BUILDS` in build-list.js |
| `design/wrm-visuals/INDEX.md` | Generated: the ONE de-duplicated catalogue (210 representations, status, what exists, the entry and lane that close it) |

Rules: a **new skill must get a `SKILL_STANDARDS` entry** (primary CCSS first, plus its EE) in the same
change; `node tests/scripts/ws-standards.cjs` is the gate (`--report` regenerates the coverage report and
the build list). A skill cited by an audit verdict must stay tagged to that code. **Tagged is not covered:**
`--strict` fails while any standard or EE lacks a FULL verdict (it fails today by design; do not add it to an
all-gates-must-pass list yet). When a build-list entry is built to the 8/10 gate, tag it, flip the verdicts
it closes to full in `standards-audit.js`, and delete the entry. A visual-catalogue entry (`vis_*`) is done when its
representations are MATCH: mark them MATCH in their year catalogues, drop the `vis_*` id from their `VISUALS` build list,
and delete the entry. Lanes in `FROZEN_LANES` keep their order: new entries for them are appended, never interleaved.

### White Rose Maths small steps (the school's curriculum)

| File | What it is |
|---|---|
| `data/curriculum/wrm-steps.json` | Every WRM year → block → small step (872), with v3 CCSS, EE, Drive file ids; rebuilt from the school site by `node tests/scripts/ws-wrm-extract.cjs --site <awsajacademymath/index.html>` |
| `js/modules/wrm-db.js` | GENERATED compact copy (`node tests/scripts/ws-wrm.cjs --write-db`); never hand-edit |
| `js/modules/wrm.js` | `SKILL_WRM` map (`'category:skill' → [step ids]`, `{step, partial}` for part cover) and `WRM_PROPOSALS` (the build list); `wrmFor`, `skillsForWrmStep`, `wrmCoverage` |
| `design/WRM_COVERAGE.md` | The report: every step's skills, partial covers, and the GAP list by family |

`node tests/scripts/ws-wrm.cjs` is the WRM gate. It **fails until every small step has a skill** (by
design); run it with `--report-only` meanwhile, and do not add it to an all-gates-must-pass list yet. A
new skill that teaches a WRM step gets a `SKILL_WRM` entry, and its step comes off `WRM_PROPOSALS`.

**Every new skill is linked in the same change (owner rule, 2026-10-23, "make sure and continue to tag all new skills"):**
1. **White Rose lessons** — its `SKILL_WRM` tag(s) (`{step, partial}` when it covers part), and the curated year record in
   `data/curriculum/links/<YEAR>.json` lists it as `direct` for that step (and for any school-site lesson it teaches);
2. **Prerequisite skills** — it appears in the `pre` list of the steps / lessons it prepares for, and its own step's
   `pre` names the skills a pupil needs first;
3. **Related skills** — it appears in the `related` list of steps that share its CCSS code or sit next to it in the unit.
A preset skill (an option recorded as a skill) is linked the same way. `node tests/scripts/ws-wrm-page-unit.mjs` and
`ws-wrm.cjs --report-only` must stay green; a new skill with no WRM, prerequisite or related link is a defect the lane fixes
before its critic.

## Researching Skills Before Implementation

**The design contract above outranks every reference site.** Research tells you *what to teach and
in what order*; it never decides *how the page looks or how the skill is scaffolded*. Those come
from `WORKSHEET_DESIGN_STANDARD.md` and `PEDAGOGY_STANDARD.md`, which were built from the owner's
own special-education sample workbooks for pupils with learning difficulties. A mainstream site's
layout is designed for a different pupil: it will be denser, smaller, more colourful and less
scaffolded than ours must be. Where research and the standards disagree, **the standards win, and
you note the difference rather than following the site.**

So every skill has to satisfy both:
1. **Correct and complete content** — the problem types, progression and edge cases real platforms
   teach (research below).
2. **Our design and pedagogy** — black and white, Andika, big digits, one boxed cell per problem,
   one new thing per step, structural scaffolds that persist while hint scaffolds fade, low writing
   load, and every skill working on every page type with an answer key.

Never copy wording, stories, titles or artwork from a reference site or from the sample workbooks.
Copy the *grammar*, write our own content.

**MANDATORY**: Before creating or updating ANY skill, research how similar skills are implemented on real educational platforms — both on paper (worksheets) and digitally (interactive). Use these reference sites:

**Primary reference (worksheet/print modeling):**
- **MathWorksheets4Kids** (mathworksheets4kids.com) — **PRIMARY** reference for problem types, visuals and answer formats. Log in and search the skill. Take the *content model* from it; take the layout from our design standard, not from the site.

**Secondary reference (online/interactive modeling):**
- **IXL** (ixl.com) — **SECONDARY** reference for interactive online implementation. Log in, search the skill, and study their problem types, answer input methods and difficulty progressions. Their difficulty ramp is steeper and their items denser than ours; use the sequence, not the pacing.

**Additional references:**
- **K5 Learning** (k5learning.com) — Grade-appropriate worksheets with visual models
- **Math-Drills** (math-drills.com) — Clean worksheet designs, good range of difficulty
- **Math-Aids** (math-aids.com) — Professionally formatted worksheets with worked examples
- **TeacherPayTeachers** (teacherspayteachers.com) — Teacher-created resources showing real classroom approaches
- **Boom Learning** (boomlearning.com) — Interactive digital task cards with visual engagement

**What to research:**
1. What problem TYPES exist for this skill? (e.g., identify, compare, place, sort, match, fill-in)
2. What VISUALS are commonly used? (number lines, arrays, area models, bar diagrams, etc.)
3. What ANSWER FORMATS work best? (multiple choice, text input, click-to-select, drag-and-drop)
4. What DIFFICULTY PROGRESSION is standard? (concrete → pictorial → abstract)
5. What EDGE CASES exist? (e.g., teen numbers shouldn't include 11/12, fractions > 1 need improper/mixed)

**Then convert it to our approach before you build.** For each skill, answer these too:
6. **Which ONE thing changes** from the step before? If the research bundles several changes into
   one level, split it into separate steps (`PEDAGOGY_STANDARD.md` P-1).
7. **Which scaffolds are structural and which are hints?** Structural ones (digit grids, regroup
   boxes, frames) stay at every level; hint ones (traces, dot cues, captions, pictures) fade.
8. **What is the written response?** Prefer a number, a sign, a check box or a label from a bank.
   A production item on paper is never turned into multiple choice on screen.
9. **What does the pupil say?** Every model ends with an oral frame — the `Say:` band.
10. **What is the misconception?** Name the 2–4 real errors, because error analysis, True or False?
    and Reason It pages are built from them.
11. **Does it fit our page?** Check the item against the density and capacity tables in
    `WORKSHEET_DESIGN_STANDARD.md`. Reference sites fit 30–50 items on a page; we fit 6.

**Login credentials for premium sites are stored in the private memory file** (not in this repo). Check `~/.claude/projects/*/memory/credentials.md` for access. The owner has authorised using them for research on MathWorksheets4Kids and IXL, read-only; never download site material into the repo.

## File Structure

```
MathQuest/
├── index.html                          (HTML markup, ~1000 lines)
├── css/
│   ├── variables.css                   (CSS custom properties, dark mode)
│   ├── base.css                        (resets, global styles, animations)
│   ├── role-toggle.css                 (student/teacher toggle, quick skills grid)
│   ├── settings-panel.css              (slide-out settings)
│   ├── compact-number.css              (number selection grid)
│   ├── favorite-skills.css             (favorite skill cards)
│   ├── ui-components.css               (buttons, cards, modals, game modes)
│   ├── skill-progress.css              (progress bar)
│   ├── word-problem-visuals.css        (word problem SVG styles)
│   ├── print-worksheet.css             (print & @media print rules)
│   ├── skills-organizer.css            (skills navigator 3-panel layout)
│   └── quiz-mode.css                   (quiz builder, quiz taking, quiz results)
├── js/
│   ├── globals.js                      (barrel: imports all, attaches to window, runs bootstrap)
│   └── modules/
│       ├── state.js                    (shared mutable state object)
│       ├── data.js                     (DOMAINS, SKILLS, SKILL_CODES, DEFAULT_TABLES)
│       ├── utils.js                    (randInt, shuffle, pick, normalizeText)
│       ├── storage.js                  (localStorage/cookie persistence)
│       ├── gamification.js             (XP, levels, badges, streaks, spaced repetition, stats banner)
│       ├── progress.js                 (skill progress tracking, adaptive difficulty)
│       ├── dashboard.js                (progress dashboard, streaks, badges, session history)
│       ├── svg-geometry.js             (angle, rectangle, triangle, shape, 3D box SVGs)
│       ├── svg-fractions.js            (fraction HTML, circle/bar SVGs, comparisons)
│       ├── svg-clock.js                (analog/digital clocks, time math, magnification)
│       ├── svg-base10.js               (base-10 blocks, counting dots, number lines)
│       ├── svg-factors.js              (factor pairs, factor link diagrams)
│       ├── ui-core.js                  (updateUI, toggleTheme, showToast, confetti)
│       ├── user-role.js                (student/teacher role toggle)
│       ├── navigation.js               (showView, goHome, exitGame)
│       ├── settings-panel.js           (settings panel open/close, TTS toggle)
│       ├── number-selection.js         (multiplication tables, divisor grid)
│       ├── category-dropdowns.js       (domain/category/skill dropdowns, breadcrumb)
│       ├── skill-search.js             (skill index building, search filtering)
│       ├── unified-skills.js           (UnifiedSkills manager, skillQueue, legacy accessors)
│       ├── skill-codes.js              (skill code generation/parsing, settings codes, sharing)
│       ├── quick-skills.js             (quick skill cards, student quick start)
│       ├── favorites.js                (favorite skills CRUD)
│       ├── mode-selection.js           (game mode card selection)
│       ├── game-control.js             (startGame, timer, nextQuestion)
│       ├── generate-question.js        (question dispatcher, ~500 lines, routes to gen-* modules)
│       ├── gen-operations.js           (add, subtract, multiply, divide, integers)
│       ├── gen-fractions.js            (fractions, decimals, conversions)
│       ├── gen-geometry.js             (area/perimeter, angles, shapes, coordinates)
│       ├── gen-measurement.js          (measurement, unit conversions)
│       ├── gen-data-stats.js           (graphs, data analysis, probability)
│       ├── gen-algebraic.js            (patterns, algebra, order of ops, place value, rounding)
│       ├── gen-counting.js             (K-2 counting, comparing, composing)
│       ├── gen-number-theory.js        (primes, factors, GCD, LCM)
│       ├── question-render.js          (renderQuestion, interactive ordering/expanded/placement)
│       ├── answer-check.js             (submitAnswer, checkAnswer, fraction/time equivalence)
│       ├── solution-display.js         (solution popup, step-by-step generation)
│       ├── tchart-factor.js            (T-chart drag-and-drop for factor pairs)
│       ├── divisibility-sort.js        (divisibility sorting interactive)
│       ├── hints-speech.js             (hints, TTS speak/stop)
│       ├── boss-race.js                (boss battle & car race game modes)
│       ├── worksheet.js                (worksheet mode, checking, scoring)
│       ├── game-flow.js                (modals, end game, save session)
│       ├── mixed-mode-settings.js      (mixed mode checkbox UI, code gen)
│       ├── mixed-mode-play.js          (mixed mode play flow, student choice)
│       ├── mixed-skill-search.js       (mixed skills dropdown/search UI)
│       ├── skills-organizer.js         (skills navigator: grid, filters, preview, queue)
│       ├── quiz-storage.js             (IndexedDB persistence for quizzes)
│       ├── quiz-builder.js             (quiz creation: 3-panel skill/preview/questions)
│       ├── quiz-take.js                (quiz taking: navigation, flagging, submission)
│       ├── quiz-results.js             (quiz results: scoring, review, export)
│       ├── print-settings.js           (print dialog, simple print)
│       ├── print-global-skills.js      (add skills modal, global skills list)
│       ├── print-weighted.js           (weighted distribution, print search)
│       ├── print-generate.js           (LEGACY problem formatting, worksheet HTML, PDF)
│       ├── print-sheet.js              (buildSheet(req): the app bridge to the sheet kit)
│       ├── simple-print.js             (the ONE simple print: skills · how many · size/columns · key; lazy, deferred.js)
│       ├── screen-cell.js              (the on-screen B&W question cell, same drawing as print)
│       ├── sheet/                      (the sheet kit: tokens, cell, frame, layout, cells/, roles/)
│       └── init.js                     (init function, URL params, DOMContentLoaded)
└── math-quest-unified.html             (original monolithic backup)
```

## Architecture

### Module System

Browser-native ES modules with `.js` extensions in all import paths. No bundler.

- **`globals.js`** is the single entry point (`<script type="module" src="js/globals.js">`). It imports all 56 modules and attaches ~200 functions to `window` via `Object.assign(window, {...})` to support 200+ inline HTML event handlers (`onclick`, `onchange`, etc.).
- **Dark mode** uses an inline non-module `<script>` that runs immediately before the deferred module to prevent flash.
- **`bootstrap()`** is called at the end of globals.js, which sets up modal listeners and calls `init()`.

### Dependency Hierarchy (no circular dependencies)

```
Layer 0 (no deps):     state.js, utils.js, data.js
Layer 1 (Layer 0):     storage.js, svg-*.js (5 files)
Layer 2 (Layers 0-1):  gamification.js, progress.js, ui-core.js, user-role.js,
                        navigation.js, settings-panel.js, favorites.js,
                        number-selection.js, category-dropdowns.js, skill-search.js
Layer 3 (Layers 0-2):  unified-skills.js, skill-codes.js, quick-skills.js,
                        mode-selection.js, skills-organizer.js
Layer 4 (Layers 0-3):  generate-question.js, gen-*.js (8 files), game-control.js,
                        question-render.js, answer-check.js, solution-display.js,
                        hints-speech.js, tchart-factor.js, divisibility-sort.js,
                        boss-race.js
Layer 5 (Layers 0-4):  worksheet.js, game-flow.js, dashboard.js,
                        mixed-mode-*.js (3 files)
Layer 6 (Layers 0-5):  print-*.js (4 files), quiz-*.js (4 files)
Layer 7 (all):         init.js, globals.js
```

### Question Generation — Dispatcher Pattern

`generateQuestion()` in `generate-question.js` is the **dispatcher** (~500 lines). It maps skills to categories via `categoryMapping` and `skillCategoryOverride`, then routes to one of 8 domain-specific generator modules:

| Generator Module | Handler Function | Domains |
|---|---|---|
| `gen-operations.js` | `generateOperationsQuestion` | addition, subtraction, multiplication, division, integers |
| `gen-fractions.js` | `generateFractionsQuestion` | fractions, fraction_operations, decimals, conversions |
| `gen-geometry.js` | `generateGeometryQuestion` | area/perimeter, angles, shapes, coordinates |
| `gen-measurement.js` | `generateMeasurementQuestion` | measurement, unit conversions |
| `gen-data-stats.js` | `generateDataStatsQuestion` | graphs, data analysis, probability |
| `gen-algebraic.js` | `generatePatternsQuestion`, `generatePlaceValueQuestion`, etc. | patterns, algebra, order of operations, place value, rounding |
| `gen-counting.js` | `generateCountingQuestion` | K-2 counting, comparing, composing |
| `gen-number-theory.js` | `generateNumberTheoryQuestion` | primes, factors, GCD, LCM |

**`skillCategoryOverride`**: Some skills live in one UI category but their generation code is in a different generator. This object overrides the routing (e.g., `'fraction_number_line': 'fractions'` routes a composing-category skill to the fractions generator).

Each question returns: `{ text, ans, hint, options, answerType, visual, skillLabel, printFormat }`.

### Answer Types

- `number` — numeric input
- `multiple-choice` — button options
- `text` — free text (fraction, word, etc.)
- `dual` — two inputs (e.g., perimeter + area)
- `dual-fraction` — mixed + improper fraction inputs
- `interactive` with `interactiveType: "ordering"` — click-to-order numbers
- `interactive` with `interactiveType: "expanded"` — expanded form inputs
- `area-model` — grid-based multiplication inputs
- `number-family` / `fact-family` — related fact inputs
- `tchart-drag` — T-chart drag-and-drop for factors
- `divisibility-sort` — drag numbers into divisible/not-divisible boxes
- `coordinate-multi` — multiple coordinate inputs
- `clock-choice` — clock selection with magnification
- `number-line-place` — click tick marks on number line to place fractions
- `odd-even-select` — click to select odd/even numbers from a set

### Shared State

- **`state.js`** exports a single mutable object. All modules import the same reference — mutations are visible everywhere.
- **Shared mutable arrays** (`skillQueue`, `customQuickSkills`, `globalSkillsList`, `weightedItems`, `mixedSkillsList`) live on `window` and are accessed as `window.variableName` across all modules.

### View System

Views are `<div class="view">` elements toggled via `showView(id)`:
- **`homeView`** — Main menu with skill selection, settings, quick skills grid
- **`gameView`** — Active gameplay (practice, boss battle, car race modes)
- **`worksheetView`** — Generated worksheet with interactive answer checking
- **`dashboardView`** — Session history, streak calendar, badges (teacher-only)
- **`skillsOrganizerView`** — Skills Navigator: browse, filter, queue, preview skills
- **`quizBuilderView`** — Quiz Builder: create quizzes with skill-based questions
- **`quizTakeView`** — Quiz Taking: navigate, answer, flag, submit
- **`quizResultsView`** — Quiz Results: score, review, export

### Three-Tier Skill Hierarchy: Domains → Categories → Skills

The `DOMAINS` object in `data.js` defines 6 math domains:
- **Number & Operations**: addition, subtraction, multiplication, division, integers
- **Counting & Cardinality**: counting, comparing, composing (K-2 skills)
- **Fractions, Decimals & Percents**: fractions, fraction operations, decimals, conversions
- **Geometry & Measurement**: area/perimeter, angles, shapes, coordinates, measurement
- **Data & Statistics**: graphs, data analysis, probability
- **Algebraic Thinking**: patterns, algebra, order of operations, place value, number sense, number theory

### Game Modes

Set via `state.gameMode`:
- **`practice`** — Standard question/answer with XP
- **`boss`** — Boss Battle with hero/monster position tracking
- **`race`** — Car Race against CPU opponent
- **`worksheet`** — Batch of questions rendered as an interactive worksheet

### Gamification System (`gamification.js`)

- **15 XP Levels** with titles ("Math Starter" → "Grand Master")
- **`awardXP(amount, reason)`** — central XP function with toasts
- **Streak bonuses** at 3, 5, 10, and every 5 after
- **Surprise bonuses** every 3-7 correct answers
- **Time milestones** with break suggestions
- **Spaced repetition** (Leitner boxes) with Smart Review
- **15 badges** with celebration modals
- **Game Stats Banner** — daily effort/timer/score/streak/mood at top of game view
- **On-task timer** — per-question timer with "off task" nudge

### Quiz System (4 modules)

- **`quiz-storage.js`** — IndexedDB for tests/results, URL compression for sharing
- **`quiz-builder.js`** — 3-panel layout (skill grid → preview → question list). Duplicate/regen/remove per question. Points per question.
- **`quiz-take.js`** — Question navigation, flagging, timed quizzes, submit + review
- **`quiz-results.js`** — Scoring, per-question review, CSV export, print

### Skills Navigator (`skills-organizer.js`)

3-panel layout: domain/grade filters → skill grid with hover preview → queue panel. Preview appears after 1.5s hover, stays while mouse is on card or preview panel. Skills can be queued for play, print, or share.

### Persistence

- **Cookies** (`setCookie`/`getCookie` in `storage.js`): Settings, favorites, user role, mixed mode settings, daily stats
- **localStorage**: Skill progress tracking (`mathquest_skill_progress`), session history, streak data
- **IndexedDB**: Quiz tests and results (`quiz-storage.js`)
- **URL parameters**: `?code=` or `?c=` for shared skill code links, `?quiz=` for shared quizzes

### Role System (Student/Teacher)

`toggleUserRole()` in `user-role.js` switches between student and teacher modes. Student mode simplifies the UI (hides advanced settings, shows quick skills grid). Teacher mode exposes all configuration dropdowns, dashboard, quiz builder, skills navigator, and print/worksheet generation.

### Skill Code System

A compact encoding system in `skill-codes.js` lets teachers generate shareable codes representing weighted skill selections with optional settings (timer, count, range, decimals, mode). Enhanced format: `AB3-CD5-EF|T300-N20-Gp-R100-D0`. Codes can be shared via URL parameters.

### Worksheet/Print System — the sheet kit

**New print work targets the sheet kit, never the legacy path.** One drawing is used on paper and
on screen (`design/SKILL_CELL_CONTRACT.md` is the API; `design/PAGE_TYPES.md` the page anatomy;
`design/ROADMAP.md` P7 the plan).

- **`js/modules/sheet/*`** — the kit. Pure ES modules (SCC-01: no `window`, no DOM, no state, no
  `Math.random`); import only through `sheet/index.js`. Tokens (sizes M/L; S is an alias of M, looks, ink, the single
  grey), `cell.js` (the boxed cell, labels, slots via `blank()`), `frame.js` (header, strand tab,
  "I Can" title, footer), `layout.js` + `paginate.js` (columns, no split cell, rebalanced last page),
  the template registry (`registerCell`, `hasCell`, `coverage`), `contract.js` (the per-skill
  provider, `registerSkill`, and the instruction library), `cells/*.js` (templates: `stack`, `fact`,
  `equation`; `legacy` wraps a skill's old print HTML until it migrates) and `roles/*.js` (page-role
  composers: `plan()` returns a PagePlan, and the pupil page and its facsimile key both render from
  that one plan).
- **`js/modules/print-sheet.js` → `buildSheet(req)`** — the app bridge. It generates every item
  through `generateQuestionFor` (seeded, the skill's options honoured), measures cells the kit
  cannot size, hands them to the role, and returns `{pupilHtml, keyHtml, pageCount, keyPageCount,
  fits, ...}`. `req` = `{role: 'independent'|'more-practice', sections: [{skills: [{categoryId,
  skillId, opts}], count, pages, columns}], size, look, paper, header, seed, key}`;
  `sheetDocument(html, title)` wraps it as a printable A4 document. The teacher print screen
  (`teacher-print.js`) calls it; other roles land beside `sheet/roles/independent.js`.
- **Screen parity** — `screen-cell.js` draws the practice card, online worksheet and quiz question
  in the same black-and-white Andika cell, with game chrome outside it.
- **Migrating a skill** follows `SKILL_CELL_CONTRACT.md` §10.1: the generator emits `q.cell`
  (`{template, payload}`) instead of baking HTML into `q.visual`; register or extend the template;
  register the provider (`strings`, `workedSteps`, `wrongAnswer`, `footprint`, options); then delete
  the family's legacy branches. A template never picks its own font size, line weight or colour — it
  reads `ctx.metrics`, and content never shrinks to fit.
- **The quality bar** is `design/audit/RUBRIC.md`: every redone skill must score **8 or more on all
  four criteria, on every page type and every screen host** (practice card, online worksheet, quiz).
  One 7 anywhere is a fail. `ws-print-lint --source kit` and `ws-grade-render` produce what the
  independent critic grades.

#### Legacy print path (do not extend)

`generateWorksheetFromSkills()` (`print-settings.js`) and `formatProblemForPrint()`
(`print-generate.js`, with `print-global-skills.js` / `print-weighted.js`) are the **legacy**
renderer. Its per-skill `problem.printFormat ===` handlers, `SKILL_PRINT_SIZE` /
`PRINT_FORMAT_SIZE` size categories (`compact`/`standard`/`medium`/`wide`/`spacious` in `data.js`),
`printVisualWrap()` titles, `min-width:80px` underline blanks, the "Show Skill Labels"
toggle, and the `worksheet.js` card classes (`card-simple` … `card-number-family`,
`newVisualSkillFormats` / `wideVisualFormats`) still drive skills that have not migrated. Keep them
working — a new skill still needs a `SKILL_PRINT_SIZE` entry so the legacy path does not break —
but do not add new handlers, card classes or KaTeX/MathJax renderings there; add a kit template
instead. The legacy path is deleted family by family (contract §10.1 step 8).

### SVG Visual Helpers

Extensive SVG generation functions across 5 modules:
- Geometry (`svg-geometry.js`): `createAngleSVG`, `createRectangleSVG`, `createTriangleSVG`, `create3DBoxSVG`, `createLShapeSVG`, etc.
- Fractions (`svg-fractions.js`): `fracCircleSVG`, `fracBarHTML`, `fracWithVisual`
- Clocks (`svg-clock.js`): `createAnalogClockSVG`, `createDigitalClockHTML` with magnification support
- Number representations (`svg-base10.js`): `createBase10Blocks`, `createCountingDots`, `createDotArray`, `createNumberLine`
- Factors (`svg-factors.js`): `getFactorPairs`, `createFactorLinksSVG`

## Key Patterns When Editing

- **Inline handlers use `window`**: 200+ `onclick`/`onchange` handlers in HTML reference functions via `window` (set by globals.js). New functions called from HTML must be added to the `Object.assign(window, {...})` block in `globals.js` AND to the import statement at the top.
- **Shared arrays use `window.`**: `window.skillQueue`, `window.customQuickSkills`, `window.globalSkillsList`, `window.weightedItems`, `window.mixedSkillsList` — always use the `window.` prefix.
- **Cross-module function calls**: Work via `window` since globals.js attaches everything before `bootstrap()` runs.
- **Skill routing**: Skills in the `composing` category (counting domain) may need `skillCategoryOverride` entries if their generation code lives in a different generator (e.g., `'odd_even': 'patterns'`, `'fraction_number_line': 'fractions'`).
- CSS uses custom properties (`--bg-world`, `--accent-cyan`, etc.) for theming; dark mode toggles `.dark` class on `<html>`.
- New skills must be added in: `data.js` (DOMAINS + SKILLS), the appropriate `gen-*.js` file, and if using a new answer type, in `question-render.js` and `answer-check.js`.
- **New skills MUST be classified by grade level**: Research CCSS alignment and assign a `grade` property (K, 1, 2, 3, 4, 5, or 6). Multi-grade skills use `"M"`. See `GRADE_COLORS` in `data.js`.
- **New skills SHOULD have multiple problem types**: Study IXL and worksheet sites to identify 3-5 distinct problem types per skill, weighted by difficulty. Use visual SVG aids and interactive answer types where appropriate.
- **Syntax checking**: Always use `node --input-type=module --check < file.js` (NOT just `node --check`) for ES module files. One syntax error in any module crashes the entire module tree.
- The `startGame()` → `playSelectedSkills()` → `startGame()` double-call pattern means state set before the first call gets clobbered. To bypass: set `state.isMixedMode = true` and build full `mixedModeSettings` before calling `startGame()`.

### Max Number Range & Decimal Settings

- **`state.range`** (Max Number setting): Values: 10, 20, 50, 100, 500, 1000, 10000. Default: 100.
- **`state.decimalPlaces`** (Decimal Places setting): Values: 0, 1, 2, 3. Default: 0.
- **New skills MUST use these settings** unless the skill has a fixed domain (time, angles, coordinates).
- Scaling patterns: `Math.max(minVal, Math.min(range, maxCap))` for mental math, `Math.sqrt(range)` for geometry dimensions, `Math.pow(range, 1/3)` for volume dimensions.

## Known Bugs (Pre-existing)

- `updateDailyGoalProgress` and `updateMixedCount` are called but never defined — no-op stubs exist in globals.js
- `selectClockOption` was missing from original code — implemented in svg-clock.js

## Testing & Quality
- Test all changes thoroughly before reporting completion
- Check for errors, bugs, and omissions
- Verify the app runs successfully with no console errors
- Test edge cases and user interactions
- If a test fails, debug and fix it — do not stop until it passes
- Only report "complete" when everything is verified working
- If something breaks during a fix, identify and resolve all regressions
- Always run `node --input-type=module --check < file.js` on every modified JS file

## Workflow
- If something breaks, fix it without asking
- Do not skip steps or leave TODOs
- Never say "done" unless you have confirmed it works end to end
- When creating or updating skills, ALWAYS research reference sites first (see "Researching Skills" section above)

## Usage budget (owner rule, 2026-10-24)

Use at most **80 % of the weekly usage limit** (window resets Thursday 22:00 UTC). Working figure: **1 % ≈ $28 of session `cost_usd`**, so 80 % ≈ $2,240 a week. Before starting lanes, sum `cost_usd` of the sessions since the reset and check the remaining budget; stop new work at 80 %. Benchmarks and the week's running total: `design/IMPROVEMENT_PLAN.md` "Usage budget". **Every spend figure told to the owner is also given as a % of the weekly limit** (owner, 2026-10-30; $28 ≈ 1 %).

## Fastest-implementation plan (owner, 2026-11-13) — `design/plans/FASTEST_PLAN_2026-11-13.md`

1. **Build by school unit.** Work follows `design/lessons-first/QUEUE.md` rounds (round 1 = GK-Y1.B1, G1-Y2.B1, G2-Y3.B1,
   G3-Y4.B4, G4-Y5.B3, G5-Y6.B1). No lane starts a skill outside the current round; a unit ships when all its skills pass.
2. **Copy-light review.** The first skill on a template gets the full critic. Every later skill on an already-passed template
   gets the machine gates plus a NARROW critic on its own content (answers, ladder, words, options) on a sample of pages.
3. **Batch critics:** 3–6 same-template skills per critic run.
   **Reviews are split, grouped and narrow, every time (owner, 2026-12-31; the 8/10 bar is unchanged):** one critic per 2–3 skills,
   all started side by side; look-alikes 3–6 to a critic, who first confirms the drawing beside the passed one; after a fix, a
   fresh critic grades only what failed, what changed and a fresh 20 % sample. `node tests/scripts/ws-review-plan.mjs --lane L
   --round N --skills …` makes the split and the briefs; `--verdict` is the pass. Rules: `design/audit/RUBRIC.md` "Splitting a
   review" and "Narrow re-check"; briefs: `design/lessons-first/briefs/README.md` "How a round is reviewed".
4. **Round cap 2:** the same defect class failing two rounds → stop, root-cause, machine check, then one more round.
5. **Deploy train** twice a day (11:00 and 19:00 UTC): the lead merges every passed lane in one gate run.
6. **Six lanes**, cut by template family within the round.
7. **Screens: print, computer / Chromebook (1280–1366 px) and tablet (820–1024 px). No phone width (390 px)**: gates,
   critic briefs and RUBRIC hosts drop 390; answer boxes keep 48 px touch targets for tablets.
8. **Long (atomised) lessons stay paused**; shared-tool work only when a skill in the current round is blocked on it.

9. **Two print sizes: M and L (owner, 2026-11-13). Size S is dropped**: no new S work, gates / critic briefs / pins drop S;
   an S setting or share code falls back to M (codes must still decode); skills already passed stay passed.
## Agents — model and effort (owner rule, 2026-10-02; model updated 2026-12-31)

- **Every agent runs on Opus 5.6 (`claude-opus-5-6`; owner, 2026-12-31).** Older plans,
  briefs and status files that say Opus 5.5 are history: this section wins. The effort levels did not change.
- **Builders and fixers** run on **Opus 5.6 at LOW effort** (profile `mq-opus-low`).
- **Except (owner, 2026-10-23; `design/IMPROVEMENT_PLAN.md` §1.7, Q-S1 and Q-S7):** the first skill of each new drawing
  (template), the first build of each new engine, tool or screen, and the rebuild of any work that failed a critic round
  run on **Opus 5.6 at MEDIUM effort** (`mq-opus-medium`). Copies on an approved drawing and later changes go back to low.
- **Critics / auditors / reviewers** run on **Opus 5.6 at MEDIUM effort** (profile `mq-opus-medium`).
- Explorers and small one-off checks: Opus low.

- **Lesson design runs at HIGH (owner, 2026-11-13):** the builders and fixers of the lesson design work (lf-engine lesson pages and
  checks, lf-partopts lesson part settings) use `mq-opus-high`. Their critics stay at medium; every other lane stays at medium.

Otherwise escalate a builder only when a problem persists: Opus low → Opus medium (the ceiling for every lane except lesson design, which runs at high; never higher without the owner). If the same
defect survives two rounds at medium, stop the loop: find the root cause, make it a machine check, and re-brief a fresh builder (§1.7).

How to call them:
- Pass `subagent_type` with the profile above on every Agent call and leave `model` out: the profile pins the exact model
  (`model: claude-opus-5-6`), and a `model` argument would override that pin.
- **Effort** comes from the profile's frontmatter (`.claude/agents/*.md`, `effort: low|medium|high`); the Agent tool has
  no effort argument, and the agent cannot see its own effort setting.
- The `mq-sonnet-*` profiles stay in `.claude/agents/` but are not used.
- Say in the agent's brief which step it is on and why, if it was escalated. Record escalations in `design/STATUS.md`.
