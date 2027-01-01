#!/usr/bin/env node
// ws-precritic — one command for the machine checks of what a lane touched (IMPROVEMENT_PLAN §1.4 S1, §1.3 last row,
// §1.7 "a critic never sees a page whose machine checks are red"). It runs the gates of the plan's "What ws-precritic
// runs" table for the scope it is given, the node gates in parallel with the browser gates, every browser gate through
// /tmp/mq-browser-run.sh (two Chromium processes at a time across the container), and prints ONE PASS / FAIL table in
// markdown that a builder pastes verbatim into its report. Red gates are compared with their pinned baselines: a red
// gate whose findings are all pinned is `PASS (baseline)`, any NEW finding is FAIL.
//
//   node tests/scripts/ws-precritic.cjs --skill addition:add_20_regroup
//   node tests/scripts/ws-precritic.cjs --skill addition:add,subtraction:subtract --skill measurement:time_5min
//   node tests/scripts/ws-precritic.cjs --template function-table          # every live skill drawn by the template
//   node tests/scripts/ws-precritic.cjs --role guided                      # the pinned role sample on one page role
//   node tests/scripts/ws-precritic.cjs --teacher [--grade 3] [--lesson 3:D4:2]   # the teacher-site gates
//   node tests/scripts/ws-precritic.cjs --lesson g4-nbt1-ten-times-value     # one detailed (long) lesson (lessons-first)
//   node tests/scripts/ws-precritic.cjs --unit G3-Y4.B4                      # every long lesson of a queue unit
//   node tests/scripts/ws-precritic.cjs --skill a:b --json out.json        # also write the table as JSON
//   node tests/scripts/ws-precritic.cjs --skill a:b --dry-run              # print the plan (gates, commands), run nothing
//   node tests/scripts/ws-precritic.cjs --skill a:b --copy-light [--dry-run]  # + the copy-light route (owner 2026-11-13, below)
//   node tests/scripts/ws-precritic.cjs --batch a:b,c:d,e:f [--dry-run]    # + one batch critic: 3-6 skills on ONE passed template
//   node tests/scripts/ws-precritic.cjs --write-role-sample                # re-derive tests/fixtures/precritic/role-sample.json
//   node tests/scripts/ws-precritic.cjs --list-live                        # every live skill as a JSON array (cat:skill)
//
// Flags may be combined (`--skill x --role guided --teacher`); a gate two scopes share runs once over the union.
//
// THE GATES (the plan's table; a gate whose tool or flag is not in this tree prints SKIPPED-NOT-BUILT, never PASS)
//   --skill   ws-node-lint --skill (its own baseline), ws-providers-unit --skill, ws-content-audit --skill,
//             ws-options-verify --skill (against its pin), ws-presets-unit (only when a skill is a preset or hosts one),
//             ws-coverage-matrix --skills --baseline design/audit/matrix/baseline.json --slots 2 (every kind × options at
//             S / M / L; a node gate, since it takes its own browser slots; SKIPPED-NOT-BUILT in a tree without it), and
//             ws-print-lint --source kit --skills --baseline (independent defaults) at sizes L, S and M, each against its
//             own pin (cheap; they duplicate the matrix's single/defaults row),
//             ws-screen-slots --skills (--baseline when the script has the flag; else this tool compares its findings
//             with the same pinned file), ws-screen-answer --skills, ws-chromebook-fit --skills, ws-code-snapshot,
//             ws-boot-smoke, and the five checks from the pilot-su-c critic r1 lessons (2026-10-23):
//             ws-sibling-compare --run <the matrix's run file> --run-siblings (process rule 0b: every printed matrix row
//               with findings - RED, OK and PENDING(no-baseline) alike, critic r6 D1 - against its PAIRED siblings (N1);
//               counts against the APPROVED siblings on the same template, tests/fixtures/precritic/siblings.json; it
//               runs after the matrix. A count above the siblings' max is FAIL "worse than siblings"; when every red
//               count is at or below them, the coverage-matrix row reads PASS (baseline) "engine red", non-blocking),
//             ws-slot-clip --run <the matrix's run file> (print-lint's SLOT lint L-ANSAREA and CLIP lint L-OVERFLOW on
//               EVERY matrix row at S / M / L, judged against the siblings, plus the box-width (TY-21) and place-head
//               overlap (H2) probe; after the sibling comparison, so the sibling run is cached),
//             ws-phone-card --skills (THE TABLET CARD CHECK since the owner rule of 2026-11-13 - no phone width: the
//               practice card at 820 x 1180 and 1024 x 768: nothing cut off sideways, the first answer box focused and in
//               view, every answer box a 48 px touch target),
//             ws-options-shots --skill --skip-no-panel --workers 1 (lf-partopts, from lf-algebra F8/G11, 2026-11-13: the
//               Options panel's live sample, opened the teacher's way at 1280x1000, 1366x768, 1024x768 and 820x1180 (owner
//               scope 2026-11-13; 390 dropped), lies inside its frame, holds ink, is legible (HTML and SVG text >= 9 px),
//               unclipped, whole across its parts, its answer choices one lettered part; a scope skill with no options panel is skipped and named, and a scope where none has one is N/A;
//               the whole 725 x 2 sweep is deploy session 4),
//             ws-card-rulings --check rulings (the spec card's numeric rulings against 300 seeded items a skill) and
//             ws-card-rulings --check offered (the option panel offers nothing the card lists as not offered). A skill
//               whose card has no machine-readable rulings block makes these two rows SKIPPED (no rulings): not run,
//               and a scope where only SOME skills have rulings makes them INCOMPLETE (partial rulings; critic r6 D3),
//               not passed, and an incomplete run under --strict;
//             and the lane S1 checks (2026-10-24): ws-content-audit --skill also enforces every numeric ruling the spec
//               card makes on the skill (ws-card-rulings' predicates, class card-ruling), ws-dealer-uniform --skill
//               (120 seeded items: per-place digits and values within 2σ of uniform over the valid set, at most 2 of a
//               minuend / 3 of an answer per page, no seeded case on a fixed position; INCOMPLETE when the valid set is
//               unknown; pins in tests/fixtures/precritic/dealer-uniform.baseline.json), ws-node-lint --rules
//               LESSON-DATA,OPTION-HELP,WRONG-FITS (the lesson page has lesson data; the option help names only offered
//               values; the provider's wrongAnswer fits the item's answer boxes; pins in
//               tests/fixtures/precritic/node-lint-s1.baseline.json), and ws-presets-unit checks that every preset's
//               items obey its preset values
//             ws-empty-band --skill (lead 2026-11-08, L22: every role the signed card offers at S / M / L + its option
//               variants + the screen hosts, measured for empty bands under / beside the ink and drawn height vs footprint),
//             ws-grade-render --gate (visual-quality critic r1, 2026-10-31: the lane skills' lesson, test and independent
//               pages at S / M / L must not overflow - content run into a cell's pad counts - and no card-820 / card-1024
//               touch target may be under 48 px, H6; owner 2026-11-13: no phone width),
//             and the visual-quality lane check (2026-10-31): ws-visual-quality --skill (VQ-REP the relation is drawn,
//               VQ-ONEANSWER one answer place, VQ-LIVE no dead sign / grid / bank part, VQ-TITLE the I Can title is a
//               sentence, VQ-NOLEGACY a kit cell; shrink-only pins in tests/fixtures/precritic/vq-baseline.json)
//   --template <id>   the --skill gates for every live skill whose kit cell template is <id> on ANY of its 8 seeded
//             items (a "template skill scan" row names the skills that draw it, and FAILS naming any skill whose
//             generation errored on every item, since whether it draws <id> is unknown), + ws-panes-unit, a
//             "template unit test" row (tests/scripts/ws-<id>-unit.*; SKIPPED-NOT-BUILT when there is none), a
//             "template fixtures" row per tests/fixtures/precritic/<id>*.mjs through ws-node-lint --fixture (a
//             *.fail.mjs fixture must FAIL, a *.pass.mjs one must pass; N/A "no fixtures" when there are none),
//             + ws-grade-render --template --contact-sheet
//             OPT-IN lane rules (lead ruling D1, 2026-11-07): tests/fixtures/precritic/opt-in-rules.json names, per lane, its
//               skills and the extra args its critic's checks add to these --skill rows (lf-placevalue: print-lint --rules
//               H13-ABS,GRID-EVEN-ALL at L / S / M, node-lint-s1 + WRONG-FITS-SLOTS,WRONG-FILL, slot-clip --slot-w-equal
//               --draw-cap, screen-slots --screen-digit, options-render --bands); they are added with --rule-skills <the
//               scope's skills of that lane>, only when the scope holds them, so no other lane's run changes
//             ws-grade-render --raster-fit (lf-checks queue 13, F3: the lane skills' scripted-model and guided pages at
//               S / M / L printed to a real PDF and rasterised: RR-PAGES, RR-EDGE, RR-CLIP; tests/lib/ws-role-raster.cjs)
//             ws-role-cover --shard i/n (lf-ops critic cbt r2 root cause, 2026-11-14: print-lint, empty-band and raster-fit on
//               EVERY role the signed card offers - no card: every buildSheet role - at M and L, AND under every option value
//               that changes the drawing, tests/lib/ws-drawing-variants.mjs; the units the rows above already render are left
//               out; sharded at ~45 min of slot time a shard, each shard one runner slot; --dry-run prints its size and minutes)
//   --role <role>     ws-grade-render --roles <role> --skills <the role sample> + ws-print-lint --source kit
//             --roles <role> --skills <the role sample> --baseline, + ws-grade-render --raster-fit on the sample at L. The sample is tests/fixtures/precritic/role-sample.json
//             + ws-empty-band --roles <role> --hosts none on the lane's --skill skills (the role sample when none is given;
//             critic eb-r3 D4: the role's empty-band rows were off this path); a Scripted Model run adds --model-states
//   --lesson <id>     (without --teacher; with it, --lesson is ws-teacher-wrm's site lesson as before) a detailed lesson of
//             js/modules/lessons/detailed/ (LESSONS_FIRST_PLAN §3 stage 3, §6.3; lane lf-checks 2026-11-07):
//             ws-detailed-lesson --lesson <id> --check --repeats (the V22 E-checks + S2 repeats), ws-detailed-lesson --lp
//             (LP-FAMILY-REPEAT, LP-TEXT, LP-GIVEAWAY, LP-MODELLED, LP-NUMBERS, LP-FALLBACK, LP-PREREQ, LP-MEASURE, LP-RASTER),
//             ws-detailed-lesson --sweep (LP-SWEEP: seeds 1-25), plus the --role lesson gates (which bring ws-teacher-wrm
//             and ws-lesson-link-uses). Repeatable / comma list.
//             and the lesson PARTS (lane lf-partopts, 2026-11-13; the per-part "how many" lives on the lesson page and the
//             teacher Print screen, so these four rows are on the --role lesson path and on --teacher, scoped to stay fast):
//             ws-partopts-unit --lessons <the 5 lessons the critics graded> --sizes M,L --walk-depth 1 (PO-2a-e, EB-ROWFIT,
//               EB-ROWFIT+ (report-only), PO-NOROOM, PO-REM, PO-CAP, PO-VOC on the PO-2w step walk; the full sweep is ~65 min),
//             ws-partopts-unit --bt-only (FILL-BT, ROWFIT-BT, BAND-BT: the three tuned §8d thresholds, two-sided),
//             ws-partopts-unit --coverage-only (PO-2e: the We Do / Practice ranges, the We Do floor a ratchet at 7/52), and
//             ws-partopts-shots --no-packets --no-shots (the Print screen: F3-F10, N3, N5, N6, R1, R2, R4, 44 px targets)
//   --unit <unit-id>  every lesson of design/lessons-first/queue.json's unit whose long lesson is built (its `long`
//             field names the detailed lesson id); a lesson with no long lesson yet is named in an N/A row (its short lesson's
//             checks, ws-lesson-check --unit, join when lf-engine merges phase 0).
//   --student         the pupil home (lane lf-studentopts, 2026-11-19): ws-student-opts --unit, ws-student-opts (the options
//             sheet: CARRY / COUNT / PUPIL at 1280, 1366, 1024, 820), ws-student-explorer, ws-share-options, ws-lesson-link-uses,
//             ws-simple-print
//   --teacher         ws-teacher-shell, -library, -preview, -quiz, -wrm (--grade / --lesson passed on), ws-teacher-flows,
//             ws-teacher-tokens (SKIPPED-NOT-BUILT until they land), ws-pdf-preview (print preview parity + timing),
//             ws-plain-words --check, and the four lesson-parts rows above (ws-partopts-unit x 3, ws-partopts-shots)
//
// BASELINES (pinned; changed only with a STATUS note)
//   design/audit/baselines/print-lint.json    ws-print-lint --json of `--source kit` (independent, size L) per skill:
//                                             print-lint's own --baseline ratchet on (document, lint, rule)
//   design/audit/baselines/screen-slots.json  {skills: {"cat:skill": ["host:kind", ...]}} (ws-screen-slots --baseline)
//   design/audit/baselines/print-lint.S.json, print-lint.M.json   the same at sizes S and M (every live skill,
//                                             full sweep 2026-10-23; a skill missing from a size's
//                                             pin runs unpinned at that size, so any finding there is FAIL)
//   design/audit/baselines/options-verify.json {skills: {"cat:skill": ["option=<json value>" | "static:<msg>", ...]}}
//   design/audit/baselines/node-lint.json     ws-node-lint's own baseline (it reads it itself)
//   design/audit/matrix/baseline.json         ws-coverage-matrix's per-row pin (--matrix-baseline <file> for another);
//                                             the matrix runs as a node gate with --slots 2 (it takes its own slots)
//   --print-lint-baseline <file> / --screen-slots-baseline <file> / --options-verify-baseline <file> point a run at
//   another pin (the S / M pins sit beside the print-lint one: <name>.S.json, <name>.M.json).
//
// COPY-LIGHT AND BATCH ROUTES (owner rule 2026-11-13, CLAUDE.md "Fastest-implementation plan" 2-3; RUBRIC "How a page counts
//   as graded"): every --skill run plans `ws-copy-light --skill <keys>` (a report row: may each skill take the narrow critic?).
//   --copy-light      makes that row a gate: a skill is ELIGIBLE when every kit template its generator draws (defaults + the
//                     card's option values) was passed by an ANCHOR in js/modules/redesign-passed.js whose signed card offers
//                     every role and screen host the skill's card offers; else the row FAILs naming why (template X never
//                     passed, role Y not on the anchor's card, legacy cell, ...) and the skill needs a FULL critic. It writes
//                     the narrow critic's page sample, <logs>/copy-light-sample.json: per skill {n, role, size, seed, host,
//                     width, option, value, opts}, every offered role, host and option value at least once (--sample-cap N,
//                     default 12 a skill; coverage raises it, never cuts it). ALL the other gates still run: nothing is skipped.
//                     With --dry-run the verdict and the sample are produced (node only, seconds) and the dry run ends FAIL
//                     when a skill is not eligible.
//   --batch k1,k2,..  one batch critic (design/lessons-first/briefs/critic-batch.md): 3-6 skills, each eligible, sharing ONE
//                     passed template, else FAIL with the reason (mixed templates, ...); implies --copy-light and adds the
//                     skills to the scope; the combined sample is <logs>/copy-light-batch-sample.json (one shared budget,
//                     --sample-cap default 24). Never a template's FIRST skill: that one gets the full critic.
//
// OTHER OPTIONS
//   --json <file>        the rows, the commit and the timings as JSON
//   --logs <dir>         every gate's full output (default /tmp/mq-precritic/<timestamp>); named in the table
//   --browser-jobs N     own browser gates at once (default 2; the runner caps the container at two anyway)
//   --node-jobs N        node gates at once (default 3)
//   --timeout <min>      per gate, slot wait included (default 90). A gate runs in its own process group; at the
//                        limit the group and every process it started (Chromium too) get SIGTERM, then SIGKILL after
//                        5 s, so the slot lock is freed, and the row is FAIL "timed out after <min> min".
//   --strict             a run whose only non-green rows are SKIPPED-NOT-BUILT / SKIPPED (no rulings) ends
//                        `ws-precritic: FAIL (incomplete ...)`
//                        (exit 3). Without it such a run ends `ws-precritic: OK: 11 PASS, 1 N/A, 1 SKIPPED-NOT-BUILT of 13 (...)`
//                        (exit 0): the skipped and N/A gates are named in the table AND in the verdict line, never counted
//                        as passed. (--allow-not-built, the old opt-in, is accepted and now the default.)
//   --report-only        print everything, exit 0
//   --between            BETWEEN REVIEW ROUNDS (owner 2026-12-31): run only the gates a fix affects. A gate is not run again when
//                        nothing it reads has changed since its last result: not its script, pins or command, and not the pages
//                        or screens of the skill (tests/lib/ws-affected.cjs; ws-page-prints hashes every role at both states, about
//                        a minute a skill for both). A gate with no result runs; a red gate nothing touched stays FAIL (--only <id> tries it again);
//                        quick node gates always run. Every --skill
//                        run writes its results to <git dir>/mq-checks, so after round 1's full run just add --between. Commit
//                        first: an uncommitted app change cannot be compared later. A carried gate is named CARRIED in the
//                        table and the verdict says BETWEEN ROUNDS. Not the go-live run: that is the full set, once, with
//                        --strict (which refuses --between). As strict as --strict: a SKIPPED row is not green here either. --between --dry-run prints what would run and why.
//   --last <run.json>    seeds the memory from an earlier run's --json file (a run made before --between existed, or in another
//                        clone); its commit must be in this clone and its tree must have been clean
//   --only <id,...>      run only these gate rows of the plan (ids as the table and --dry-run name them, e.g.
//                        options-shots): a quick re-run or a backtest of one row. A row whose plan waits on another
//                        (`after`) needs that one listed too. The verdict says `--only: n of m gates`; never with --strict
//                        (a partial run is never the clean-before-critic run).
//
// PREREQUISITES (checked first when a browser gate is planned; the run stops with the fix when one is missing)
//   Chromium in /opt/pw-browsers (or PUPPETEER_EXECUTABLE_PATH), puppeteer, the proxy CA in /root/.pki/nssdb
//   (STATUS §8), PyMuPDF (`python3 -c "import fitz"`; ws-print-lint and the PDF renders need it).
//
// HONEST ROWS: a gate that exits non-zero for a reason its parsed findings do not account for is FAIL ("exit N ..."),
// whatever its last line says; a gate whose output has no verdict line or summary is FAIL ("unparsed output"); a gate
// that checked fewer documents / host renders / skills than its scope holds is FAIL (or N/A with the reason when the
// scope legitimately holds nothing for it). Unknown flags are a usage error; --role is checked against the roles
// buildSheet composes.
//
// Last line `ws-precritic: OK: ...` or `ws-precritic: FAIL...`; exit 0 OK, 1 a gate failed, 2 prerequisites or usage,
// 3 incomplete under --strict (only SKIPPED-NOT-BUILT rows are not green).
'use strict';
const path = require('path');
const fs = require('fs');
const { spawn, spawnSync, execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..', '..');
const TOOL = 'ws-precritic';
const ARGV = process.argv.slice(2);
const has = (f) => ARGV.includes(`--${f}`);
const arg = (f, d) => { const i = ARGV.indexOf(`--${f}`); return i >= 0 && i + 1 < ARGV.length ? ARGV[i + 1] : d; };
const argAll = (f) => ARGV.flatMap((a, i) => (a === `--${f}` && i + 1 < ARGV.length ? String(ARGV[i + 1]).split(',') : [])).map((s) => s.trim()).filter(Boolean);

const RUNNER = '/tmp/mq-browser-run.sh';
const RUNNER_SRC = path.join(ROOT, 'tests', 'scripts', 'mq-browser-run.sh');
const ROLE_SAMPLE = path.join(ROOT, 'tests', 'fixtures', 'precritic', 'role-sample.json');
const PRINT_BASE = path.resolve(ROOT, arg('print-lint-baseline', 'design/audit/baselines/print-lint.json'));
const sizeBase = (sz) => PRINT_BASE.replace(/\.json$/, `.${sz}.json`);
// (an overflow finding in a gate's output: ws-cell-checks / ws-grade-render "leaves the cell", print-lint OVERFLOW, a ws-cell-checks
// OVERFLOW count; a rule list that only names OVERFLOW as PASS / 0 is not one)
function overflowOf(text) {
    const lines = String(text || '').split('\n');
    for (const l of lines) {
        if (/leaves the (cell|page|frame)/i.test(l)) return l.trim().slice(0, 160);
        if (/\bOVERFLOW\b/.test(l) && !/\bOVERFLOW\b[^\n]*\b(PASS|OK)\b|\bOVERFLOW\s*(:\s*)?0\b|OVERFLOW 0/.test(l) && /FAIL|\bOVERFLOW\s*[x(:]?\s*[1-9]|[1-9]\d*\s*OVERFLOW/.test(l)) return l.trim().slice(0, 160);
    }
    return '';
}
// --overflow-fixture <file>: a saved gate output that a baseline pins - FAIL when it names an overflow (it may not stay pinned)
if (process.argv.includes('--overflow-fixture')) {
    const f = process.argv[process.argv.indexOf('--overflow-fixture') + 1];
    const hit = overflowOf(require('fs').readFileSync(f, 'utf8'));
    process.stdout.write(hit ? `ws-precritic --overflow-fixture: FAIL (an overflow is never pinnable: ${hit})\n` : 'ws-precritic --overflow-fixture: OK\n');
    process.exit(hit ? 1 : 0);
}
if (process.argv.includes('--overflow-self-test')) {
    const cases = [['  FAIL OVERFLOW a:b reason-it L: page 1 cell 1: <div> leaves the cell', true], ['meta: mq-ww leaves the cell x2', true],
        ['ws-cell-checks: FAIL - 14 finding(s) (OVERFLOW 14) on 24 page(s)', true], ['OVERFLOW  PASS', false], ['rules OVERFLOW,TAGINK: OK', false],
        ['3 found, all pinned, 0 new', false], ['print-lint: OVERFLOW x2, OVERLAP x2', true]];
    const bad = cases.filter(([t, want]) => !!overflowOf(t) !== want);
    process.stdout.write(bad.length ? `ws-precritic --overflow-self-test: FAIL ${JSON.stringify(bad)}\n` : 'ws-precritic --overflow-self-test: OK\n');
    process.exit(bad.length ? 1 : 0);
}
const pinnedIds = (file) => { try { return new Set(JSON.parse(fs.readFileSync(file, 'utf8')).documents.map((d) => d.id)); } catch (e) { return new Set(); } };
// ws-options-verify's per-skill deadline (its default 60 s times out on add_facts, sub_facts and f_to_d in a cloud container,
// 210 s together; lead 2026-10-23): 10 min a skill, overridable with MQ_OV_DEADLINE (ms).
const OV_DEADLINE = String(process.env.MQ_OV_DEADLINE || 600000);
const OV_BASE = path.resolve(ROOT, arg('options-verify-baseline', 'design/audit/baselines/options-verify.json'));
const SLOTS_BASE = path.resolve(ROOT, arg('screen-slots-baseline', 'design/audit/baselines/screen-slots.json'));
const MATRIX_BASE = path.resolve(ROOT, arg('matrix-baseline', 'design/audit/matrix/baseline.json'));
const FIT_BASE = path.resolve(ROOT, arg('chromebook-fit-baseline', 'design/audit/baselines/chromebook-fit.json'));
const SCRIPTS = path.join(ROOT, 'tests', 'scripts');
const rel = (p) => path.relative(ROOT, p) || '.';
const say = (...a) => console.log(...a);

/* ============================================================== the app's skill list, in node (no browser) */
// A child node process loads data.js (and, for --template, the generators and the kit resolver) with the same
// do-nothing DOM ws-node-lint uses, and prints JSON on its last line.
const HELPER = `
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
const ROOT = process.env.PC_ROOT, MODE = process.env.PC_MODE;
const M = (p) => pathToFileURL(join(ROOT, 'js', 'modules', p)).href;
const stub = () => new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => '' : k === 'length' ? 0 : k === Symbol.iterator ? undefined : stub()), apply: () => stub(), construct: () => stub(), set: () => true });
const store = {};
globalThis.localStorage = { getItem: (k) => (k in store ? store[k] : null), setItem(k, v) { store[k] = String(v); }, removeItem(k) { delete store[k]; } };
globalThis.sessionStorage = globalThis.localStorage; globalThis.window = globalThis; globalThis.document = stub();
const out = process.stdout.write.bind(process.stdout);
console.log = console.warn = console.error = console.info = console.debug = () => {};
let gq = null, pg = null;
if (MODE === 'templates') { gq = await import(M('generate-question.js')); }
const data = await import(M('data.js'));
if (MODE === 'templates') { pg = await import(M('print-generate.js')); }
let presets = null; try { presets = await import(M('skill-presets.js')); } catch (e) { presets = null; }
const live = [];
for (const [cat, list] of Object.entries(data.SKILLS)) for (const s of list || []) {
  if (!s || !s.v || s.retired || s.tombstone || s.hidden) continue;
  live.push({ key: cat + ':' + s.v, cat, id: s.v, label: s.l || '', preset: !!(presets && presets.isPreset(cat, s.v)), hosts: presets ? presets.presetsOfHost(cat, s.v).length : 0 });
}
const res = { live };
if (MODE === 'templates') {
  res.templates = {};
  for (const s of live) {
    const seen = {};
    for (let i = 0; i < 8; i++) {
      let t = 'error';
      try { const q = gq.generateQuestionFor({ category: s.cat, skill: s.id, seed: 1000 + i, itemIndex: i }); const r = q && pg.kitCellSpec(Object.assign({ skillId: s.id, categoryId: s.cat }, q)); t = r ? r.template : 'legacy'; } catch (e) { /* counted */ }
      seen[t] = (seen[t] || 0) + 1;
    }
    res.templates[s.key] = seen;
  }
}
out('\\n' + JSON.stringify(res) + '\\n');
process.exit(0);
`;
function appSkills(mode) {
    const r = spawnSync(process.execPath, ['--input-type=module', '-e', HELPER], { cwd: ROOT, env: { ...process.env, PC_ROOT: ROOT, PC_MODE: mode }, encoding: 'utf8', maxBuffer: 256 << 20 });
    const last = String(r.stdout || '').trim().split('\n').pop();
    try { return JSON.parse(last); } catch (e) { throw new Error(`cannot list the app's skills in node: ${(r.stderr || r.stdout || '').slice(0, 600)}`); }
}

/* ============================================================== the role sample (--write-role-sample) */
// The first live skill of each of the 20 largest families (catalogue categories) in design/SKILL_CATALOGUE.md order:
// the "By category" table gives each family's size (ties keep catalogue order), the "Every skill" section's first
// row of the family that is a live skill is its sample.
function deriveRoleSample(liveKeys) {
    const md = fs.readFileSync(path.join(ROOT, 'design', 'SKILL_CATALOGUE.md'), 'utf8');
    const byCat = md.split('## By category')[1].split('## Every skill')[0];
    const fams = [];
    for (const line of byCat.split('\n')) {
        const m = /^\| ([a-z_]+) \| (\d+) \|/.exec(line);
        if (m) fams.push({ cat: m[1], n: +m[2], order: fams.length });
    }
    const top = fams.slice().sort((a, b) => b.n - a.n || a.order - b.order).slice(0, 20).sort((a, b) => a.order - b.order);
    const every = md.split('## Every skill')[1];
    const rows = [];
    for (const f of top) {
        const sec = every.split(`\n### ${f.cat}\n`)[1];
        if (!sec) throw new Error(`catalogue: no "### ${f.cat}" section`);
        const body = sec.split('\n### ')[0];
        const ids = [...body.matchAll(/^\| `([^`]+)` /gm)].map((m) => m[1]);
        const id = ids.find((x) => liveKeys.has(`${f.cat}:${x}`));
        if (!id) throw new Error(`catalogue: no live skill in ${f.cat}`);
        rows.push({ skill: `${f.cat}:${id}`, family: f.cat, familySize: f.n });
    }
    return rows;
}

/* ============================================================== git, prerequisites */
function git(args) { try { return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch (e) { return ''; } }
function prerequisites() {
    const bad = [];
    // Chromium
    let chrome = process.env.PUPPETEER_EXECUTABLE_PATH || '';
    if (!chrome) {
        try {
            for (const d of fs.readdirSync('/opt/pw-browsers').filter((n) => /^chromium-\d+$/.test(n)).sort().reverse()) {
                // the same two layouts as tests/lib/ws-harness.cjs (Playwright 1.5x writes chrome-linux64)
                const exe = ['chrome-linux64', 'chrome-linux'].map((sub) => path.join('/opt/pw-browsers', d, sub, 'chrome')).find((p) => fs.existsSync(p));
                if (exe) { chrome = exe; break; }
            }
        } catch (e) { /* none */ }
    }
    if (!chrome || !fs.existsSync(chrome)) bad.push('Chromium: no /opt/pw-browsers/chromium-*/chrome-linux{64,}/chrome and no PUPPETEER_EXECUTABLE_PATH. Fix: PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers npx playwright install chromium (or set PUPPETEER_EXECUTABLE_PATH)');
    try { require.resolve('puppeteer', { paths: [ROOT] }); } catch (e) { bad.push('puppeteer: not resolvable from the repo. Fix: npm install (in the repo root)'); }
    // the proxy CA in Chromium's NSS store (STATUS §8)
    if (fs.existsSync('/root/.ccr/ca-bundle.crt')) {
        const fix = 'Fix (STATUS §8): apt-get install -y libnss3-tools; mkdir -p /tmp/cabits && cd /tmp/cabits && awk \'/BEGIN CERT/{n++} {print > ("c" n ".pem")}\' /root/.ccr/ca-bundle.crt; for f in c*.pem; do s=$(openssl x509 -in $f -noout -subject); case "$s" in *Anthropic*) certutil -d sql:/root/.pki/nssdb -A -t "C,," -n "$(echo "$s" | sed \'s/.*CN = //; s/,.*//\')" -i $f;; esac; done';
        const r = spawnSync('certutil', ['-d', 'sql:/root/.pki/nssdb', '-L'], { encoding: 'utf8' });
        if (r.error) bad.push(`proxy CA: certutil is not installed, so Chromium's store /root/.pki/nssdb cannot be checked (and is likely empty: every CDN fails with ERR_CERT_AUTHORITY_INVALID). ${fix}`);
        else if (!/\sC[A-Za-z]*,[^\n]*$/m.test(String(r.stdout).split('\n').slice(3).join('\n'))) bad.push(`proxy CA: /root/.pki/nssdb trusts no CA (certutil -L lists none with "C,,"), so Chromium rejects the proxy. ${fix}`);
    }
    // PyMuPDF (ws-print-lint's PDF checks, the grade renders)
    const py = spawnSync('python3', ['-c', 'import fitz'], { encoding: 'utf8' });
    if (py.error || py.status !== 0) bad.push('PyMuPDF: python3 -c "import fitz" fails (ws-print-lint and the PDF renders need it; an audit lost 17 rows to this). Fix: pip install pymupdf');
    return { bad, chrome };
}

/* ============================================================== the page roles buildSheet accepts */
// js/modules/print-sheet.js: `SHEET_ROLES = ['independent', 'more-practice', ...Object.keys(ROLE_MODULES)]`, and
// normaliseRequest maps ROLE_ALIASES first (an unknown role silently becomes 'independent', which is why --role is
// checked here). ROLE_MODULES / ROLE_ALIASES are read from js/modules/sheet/roles/index.js (pure ES, SCC-01), not copied.
function sheetRoles() {
    const code = `const m = await import(${JSON.stringify(require('url').pathToFileURL(path.join(ROOT, 'js', 'modules', 'sheet', 'roles', 'index.js')).href)});
process.stdout.write('\\n' + JSON.stringify({ roles: ['independent', 'more-practice', ...Object.keys(m.ROLE_MODULES)], aliases: m.ROLE_ALIASES }) + '\\n');`;
    const r = spawnSync(process.execPath, ['--no-warnings', '--input-type=module', '-e', code], { cwd: ROOT, encoding: 'utf8' });
    try { return JSON.parse(String(r.stdout || '').trim().split('\n').pop()); } catch (e) { throw new Error(`cannot read the page roles from js/modules/sheet/roles/index.js: ${(r.stderr || '').slice(0, 400)}`); }
}

/* ============================================================== gate definitions */
const scriptPath = (name) => ['.cjs', '.mjs', '.js', '.sh'].map((e) => path.join(SCRIPTS, name + e)).find((p) => fs.existsSync(p)) || null;
const srcHas = (file, flag) => { try { const s = fs.readFileSync(file, 'utf8'); return s.includes(`arg('${flag}'`) || s.includes(`'--${flag}'`) || s.includes(`"--${flag}"`) || new RegExp(`--${flag}\\b`).test(s.split('\n').slice(0, 80).join('\n')); } catch (e) { return false; } };

/** A gate: {id, name, scope, kind 'node'|'browser', script, args, needFlags, parse, missing, expect, synthetic} */
/** ws-lesson-pages' scopes: [[grade, block|'']] from the --unit ids (G3-Y4.B4 -> ['3', 'Y4.B4']), else --grade, else grade 3. */
function lessonPagesScopes(ctx) {
    const u = (ctx.unitInfo || []).map((x) => /^G(\d|K)-(Y\d\.B\d+)$/.exec(String(x.unit || ''))).filter(Boolean).map((m) => [m[1], m[2]]);
    return u.length ? u : [[String(ctx.grade || '3'), '']];
}
function gate(id, name, scope, kind, script, args, extra = {}) {
    const file = scriptPath(script);
    let missing = null;
    if (!file) missing = extra.missingMsg || `${script} is not in this tree`;
    else for (const f of extra.needFlags || []) if (!srcHas(file, f)) { missing = `${script} has no --${f} flag`; break; }
    return { id, name, scope, kind, script, file, args, missing, parse: extra.parse || null, note: extra.note || '', jsonOut: extra.jsonOut || null, keys: extra.keys || null, expect: extra.expect || null, expectFail: !!extra.expectFail, expectUnits: extra.expectUnits || 0, synthetic: null };
}
/** A row this tool works out itself (nothing is spawned): {result, findings, detail}. */
function synthetic(id, name, scope, res) {
    return { id, name, scope, kind: 'self', script: TOOL, file: null, args: [], missing: null, parse: null, note: '', jsonOut: null, keys: null, expect: null, synthetic: Object.assign({ detail: [] }, res) };
}
/** The command that reruns a gate alone: `node`, repo-relative paths, the repo copy of the runner. */
function shownCmd(g) {
    const relArg = (a) => (path.isAbsolute(a) && a.startsWith(ROOT + path.sep) ? rel(a) : a);
    const parts = [...(g.kind === 'browser' ? ['tests/scripts/mq-browser-run.sh'] : []), /\.sh$/.test(g.file || '') ? 'bash' : 'node', rel(g.file || ''), ...g.args.map(relArg)];
    return parts.map((c) => (/[\s"'$`|;&<>()*?]/.test(c) ? `'${c.replace(/'/g, "'\\''")}'` : c)).join(' ');
}

/* ============================================================== output parsers */
// Every parser returns {result, findings, detail, explainsExit}. explainsExit says the findings it parsed account for
// a non-zero exit (the tool exits 1 because of exactly those findings). judge() turns any other non-zero exit, and any
// time-out, into FAIL whatever the parser read: a gate that crashed or was killed never shows PASS (critic r1, D1/D8).
const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// a gate's verdict line: "<tool>: OK|FAIL ..." or, for a tool run in one of its modes, "<tool> --mode[ --mode2]: OK|FAIL ..."
// (lf-ops 2026-11-13: `ws-no-size-s --browser: OK (73 checks)` read as "unparsed output" and turned every --strict run red)
const lastVerdict = (out, name) => { const m = [...out.matchAll(new RegExp(`^${reEsc(name)}(?: --[\\w-]+)*: (OK|FAIL|WOULD FAIL)\\b.*$`, 'gm'))]; return m.length ? m[m.length - 1] : null; };
const NOISE = /MODULE_TYPELESS_PACKAGE_JSON|Reparsing as ES module|eliminate this warning|--trace-warnings|^\$ /;
const tailLines = (out, n = 6) => String(out).split('\n').map((l) => l.trimEnd()).filter((l) => l.trim() && !NOISE.test(l)).slice(-n);
const unparsed = (what, out) => ({ result: 'FAIL', findings: `unparsed output (${what})`, detail: tailLines(out), explainsExit: false });
const listShort = (a, n = 6) => `${a.slice(0, n).join(', ')}${a.length > n ? `, … ${a.length - n} more` : ''}`;
const fmtMin = (m) => String(+(+m).toFixed(3));

// a skill key named in a tool's output: whole key, bounded by space, start/end, or list punctuation (lf-vocab 2026-11-13:
// ws-screen-support-eq prints "no supports for a:b, c:d ... OK" on ONE line; the space-only boundary read a:b as absent)
const mentioned = (out, k) => new RegExp(`(^|[\\s,;()\\[\\]{}"'])${reEsc(k)}($|[\\s,;:()\\[\\]{}"'.])`, 'm').test(out);

if (has('self-test')) {   // the mention matcher (lf-vocab 2026-11-13) - more cases go here
    // the verdict line of a tool run in a mode (lf-ops 2026-11-13: ws-no-size-s --browser read as unparsed)
    const vl = (out, name) => { const v = lastVerdict(out, name); return v ? v[1] : null; };
    const tv = [['plain verdict', vl('x\nws-no-size-s: OK (205 app files)\n', 'ws-no-size-s'), 'OK'],
        ['mode verdict', vl('  ok   no page errors\nws-no-size-s --browser: OK (73 checks)\n', 'ws-no-size-s'), 'OK'],
        ['mode verdict FAIL', vl('ws-no-size-s --browser: FAIL - 2 finding(s)\n', 'ws-no-size-s'), 'FAIL'],
        ['two modes', vl('ws-x --a --b-c: OK\n', 'ws-x'), 'OK'],
        ['another tool is not this one', vl('ws-no-size-s-extra: OK\n', 'ws-no-size-s'), null],
        ['a non-flag word is not a mode', vl('ws-no-size-s browser: OK\n', 'ws-no-size-s'), null]];
    const t = [['one per line', mentioned('vocabulary:vocab_grade_pictures OK\n', 'vocabulary:vocab_grade_pictures'), true],
        ['comma list on one line', mentioned('no supports for vocabulary:vocab_grade_words, vocabulary:vocab_grade_pictures ... OK', 'vocabulary:vocab_grade_words'), true],
        ['last in the list', mentioned('no supports for vocabulary:vocab_grade_words, vocabulary:vocab_grade_pictures ... OK', 'vocabulary:vocab_grade_pictures'), true],
        ['in parentheses', mentioned('(addition:add_facts)', 'addition:add_facts'), true],
        ['a longer id is not the key', mentioned('vocabulary:vocab_grade_pictures OK', 'vocabulary:vocab_grade'), false],
        ['a prefixed id is not the key', mentioned('xaddition:add_facts OK', 'addition:add_facts'), false]];
    const bad = t.filter(([, got, want]) => got !== want);
    for (const [n, got, want] of bad) console.log(`self-test FAIL: mention ${n}: ${got}, want ${want}`);
    for (const [n, got, want] of tv) if (got !== want) { bad.push([`verdict ${n}`, got, want]); console.log(`self-test FAIL: verdict ${n}: ${got}, want ${want}`); }
    // the copy-light eligibility, batch and sample cases (owner rule 2026-11-13) live in ws-copy-light --self-test
    const cl = spawnSync(process.execPath, [path.join(SCRIPTS, 'ws-copy-light.mjs'), '--self-test'], { cwd: ROOT, encoding: 'utf8' });
    const clLine = String(cl.stdout || '').trim().split('\n').pop();
    if (cl.status !== 0) { bad.push(['copy-light', clLine, 'OK']); console.log(String(cl.stdout || '').trim()); }
    // ... the review split, the narrow re-check and the 8-or-more verdict (owner 2026-12-31) in ws-review-plan --self-test
    const rv = spawnSync(process.execPath, [path.join(SCRIPTS, 'ws-review-plan.mjs'), '--self-test'], { cwd: ROOT, encoding: 'utf8' });
    if (rv.status !== 0) { bad.push(['review-plan', String(rv.stdout || '').trim().split('\n').pop(), 'OK']); console.log(String(rv.stdout || '').trim()); }
    // ... and the drawing key's skeleton cases (critic lf-tools r2 D1) in ws-drawing-key --self-test
    const dk = spawnSync(process.execPath, [path.join(SCRIPTS, 'ws-drawing-key.mjs'), '--self-test'], { cwd: ROOT, encoding: 'utf8' });
    const dkLine = String(dk.stdout || '').trim().split('\n').pop();
    if (dk.status !== 0) { bad.push(['drawing-key', dkLine, 'OK']); console.log(String(dk.stdout || '').trim()); }
    // ... and the role cover's plan, shard and pin cases (lf-ops critic cbt r2 root cause) in ws-role-cover / ws-drawing-variants
    const rcLines = [];
    for (const [nm, f] of [['role-cover', path.join(SCRIPTS, 'ws-role-cover.mjs')], ['drawing-variants', path.join(ROOT, 'tests', 'lib', 'ws-drawing-variants.mjs')]]) {
        const r = spawnSync(process.execPath, [f, '--self-test'], { cwd: ROOT, encoding: 'utf8' });
        const line = String(r.stdout || '').trim().split('\n').pop() || '';
        if (r.status !== 0) { bad.push([nm, line, 'OK']); console.log(String(r.stdout || r.stderr || '').trim()); }
        rcLines.push(`${nm} ${(/: (OK|FAIL)\b.*$/.exec(line) || ['', 'FAIL'])[0].replace(/^: /, '').slice(0, 40)}`);
    }
    console.log(`ws-precritic self-test: ${bad.length ? `FAIL (${bad.length})` : `OK (${t.length} mention cases, ${tv.length} verdict cases; ${clLine.replace(/^ws-copy-light --self-test: /, 'copy-light ')}; ${dkLine.replace(/^ws-drawing-key --self-test: /, 'drawing-key ')}; ${rcLines.join('; ')})`}`);
    process.exit(bad.length ? 1 : 0);
}

function generic(g, out, code) {
    const v = lastVerdict(out, g.script);
    if (!v) return unparsed(`no "${g.script}: OK" or "${g.script}: FAIL" line`, out);
    if (v[1] !== 'OK') return { result: 'FAIL', findings: v[0].slice(0, 160), detail: out.split('\n').filter((l) => /FAIL|NEW|Error|error|✗|^\s+- /.test(l) && !NOISE.test(l)).slice(0, 10), explainsExit: true };
    // a per-skill gate must name every skill in scope somewhere in its output, or it checked something else
    const mention = (g.expect && g.expect.mention) || [];
    const miss = mention.filter((k) => !mentioned(out, k));
    if (miss.length) return { result: 'FAIL', findings: `${miss.length} of ${mention.length} skill(s) in scope absent from the output (checked nothing for them): ${listShort(miss)}`, detail: tailLines(out), explainsExit: false };
    return { result: 'PASS', findings: '-', detail: [], explainsExit: false };
}

function judge(g, run, p) {
    if (run.timedOut) {
        return { result: 'FAIL', findings: `timed out after ${fmtMin(run.timeoutMin)} min (process group killed)`, detail: tailLines(run.out), explainsExit: true };
    }
    const bad = run.signal || run.code !== 0;
    if (!bad || p.explainsExit) return p;
    const v = lastVerdict(run.out, g.script);
    const ex = `exit ${run.code == null ? run.signal : run.code}`;
    let findings;
    if (run.signal) findings = `${ex} (timed out?/killed)`;
    else if (v && v[1] === 'OK') findings = `${ex} after an OK verdict (crashed after reporting?)`;
    else if (v) findings = `${ex} (${v[0].slice(0, 120)}; not accounted for by the parsed findings)`;
    else findings = `${ex} (no verdict line)`;
    if (p.result === 'FAIL' && p.findings && p.findings !== '-' && !/: OK\b/.test(p.findings)) findings = /^unparsed output/.test(p.findings) ? `${p.findings}; ${findings}` : `${findings}; ${p.findings}`;
    return { result: 'FAIL', findings, detail: p.detail && p.detail.length ? p.detail : tailLines(run.out), explainsExit: false };
}

const PARSE = {
    // ws-student-opts (lane lf-studentopts, 2026-11-19): its own verdict line, and a browser run must say it checked every width
    // it was asked for (`  @<w>: checked`), a --unit run its `  unit:` line - else it checked something else
    // ws-my-worksheets (lane lf-partopts, My Worksheets 2026-11-20): PASS only when every check it was asked for printed
    // "<ID>: OK" and TOUCH-WIDTH measured every asked width ("@<w>: checked"); a check line missing judged nothing.
    myWorksheets(g, out, code) {
        const m = [...out.matchAll(/^ws-my-worksheets: (OK|FAIL)\b(.*)$/gm)];
        if (!m.length) return unparsed('no "ws-my-worksheets: OK|FAIL" line', out);
        const bad = [...out.matchAll(/^([A-Z][A-Z-]+): FAIL (\d+)/gm)].map((x) => `${x[1]} (${x[2]})`);
        const fl = out.split('\n').filter((l) => /^\s+- /.test(l)).map((l) => l.trim().replace(/^- /, ''));
        if (m[m.length - 1][1] === 'FAIL') return { result: 'FAIL', findings: `${bad.join(', ') || 'FAIL'}: ${fl.slice(0, 2).join(' | ')}`, detail: fl.slice(0, 12), explainsExit: code !== 0 };
        const checks = (g.expect && g.expect.checks) || [];
        const missing = checks.filter((c) => !new RegExp(`^${c}: OK\\b`, 'm').test(out));
        if (missing.length) return { result: 'FAIL', findings: `no "OK" line for ${missing.join(', ')} (judged nothing for it)`, detail: tailLines(out), explainsExit: false };
        const want = (g.expect && g.expect.widths) || [];
        const miss = want.filter((w) => !new RegExp(`^\\s+@${w}: checked`, 'm').test(out));
        if (miss.length) return { result: 'FAIL', findings: `TOUCH-WIDTH measured nothing at ${miss.join(', ')} px`, detail: tailLines(out), explainsExit: false };
        return { result: 'PASS', findings: `${checks.join(' / ')} at ${want.join(', ')} px`, detail: [], explainsExit: code === 0 };
    },
    studentOpts(g, out, code) {
        const m = [...out.matchAll(/^ws-student-opts: (OK|FAIL)\b(.*)$/gm)];
        if (!m.length) return unparsed('no "ws-student-opts: OK|FAIL" line', out);
        const fl = out.split('\n').filter((l) => /^\s+FAIL /.test(l)).map((l) => l.trim().replace(/^FAIL /, ''));
        if (m[m.length - 1][1] === 'FAIL') return { result: 'FAIL', findings: `${fl.length} finding(s): ${fl.slice(0, 3).join(' | ')}`, detail: fl.slice(0, 12), explainsExit: code !== 0 };
        if (!/^\s+unit: /m.test(out)) return { result: 'FAIL', findings: 'no "unit:" line: the pupil subset was not checked', detail: tailLines(out), explainsExit: false };
        const want = (g.expect && g.expect.widths) || [];
        const miss = want.filter((w) => !new RegExp(`^\\s+@${w}: checked`, 'm').test(out));
        if (miss.length) return { result: 'FAIL', findings: `checked nothing at ${miss.join(', ')} px (the scope asks for ${want.join(', ')})`, detail: tailLines(out), explainsExit: false };
        return { result: 'PASS', findings: want.length ? `CARRY / COUNT / PUPIL / UNIT at ${want.join(', ')} px` : 'UNIT (pupilOptionsFor on every live skill)', detail: [], explainsExit: code === 0 };
    },
    // ws-screen-support-eq (lf-hosts 2026-11-13): its verdict comes from ONE place, the tool's own verdict() line, which
    // accounts for every skill in scope (checked / no supports / not run). The row maps it 1:1 - OK PASS, N/A N/A, FAIL FAIL -
    // and applies no rule of its own (the generic skill-mention rule read "algebra:x: no supports" as an absent skill, so the
    // log said OK and the row FAIL). ws-gate-agree holds the two together.
    screenSupportEq(g, out, code) {
        const m = [...out.matchAll(/^ws-screen-support-eq: (OK|N\/A|FAIL)\b(.*)$/gm)];
        if (!m.length) return unparsed('no "ws-screen-support-eq: OK|N/A|FAIL" line', out);
        const v = m[m.length - 1];
        const says = v[2].trim().replace(/^\(|\)$/g, '').trim().slice(0, 200);
        if (v[1] === 'OK') return { result: 'PASS', findings: says || '-', detail: [], explainsExit: false };
        if (v[1] === 'N/A') return { result: 'N/A', findings: says || 'no supports model in scope', detail: [], explainsExit: code === 0 };
        return { result: 'FAIL', findings: v[0].slice(0, 200), detail: out.split('\n').filter((l) => /^\s+SCREEN-|^\s+\S+: /.test(l)).slice(0, 10).map((l) => l.trim()), explainsExit: true };
    },
    // ws-detailed-lesson prints `ws-detailed-lesson: OK|FAIL` (--check), `ws-detailed-lesson --repeats|--lp|--sweep: OK|FAIL (n)`;
    // the last such line is the verdict, and the FAIL rows (E.. / LP-.. / seed ..) are the findings
    lessonSamples(g, out, code) {
        const m = [...out.matchAll(/^ws-lesson-samples --check: (OK|FAIL)\b.*$/gm)];
        if (!m.length) return unparsed('no "ws-lesson-samples --check: OK|FAIL" line', out);
        if (m[m.length - 1][1] === 'OK') return { result: 'PASS', findings: '-', detail: [], explainsExit: false };
        const rows = out.split('\n').filter((l) => /^PC-\w+\s+FAIL/.test(l)).map((l) => l.trim().replace(/\s+/g, ' '));
        return { result: 'FAIL', findings: rows.join(', ') || m[m.length - 1][0], detail: out.split('\n').filter((l) => /^ {3}\S/.test(l)).slice(0, 12).map((l) => l.trim()), explainsExit: true };
    },
    detailedLesson(g, out, code) {
        const m = [...out.matchAll(/^ws-detailed-lesson(?: --[\w-]+)?: (OK|FAIL)\b.*$/gm)];
        if (!m.length) return unparsed('no "ws-detailed-lesson[ --mode]: OK|FAIL" line', out);
        const v = m[m.length - 1];
        if (v[1] === 'OK' && !m.some((x) => x[1] === 'FAIL')) return { result: 'PASS', findings: '-', detail: [], explainsExit: false };
        const rows = out.split('\n').filter((l) => /^(E\w+|LP-[\w-]+)\s+FAIL\b|^\s+(R-\w+|seed \d+)/.test(l)).map((l) => l.trim().replace(/\s+/g, ' '));
        return { result: 'FAIL', findings: rows.length ? listShort(rows.map((r) => r.slice(0, 140)), 3) : v[0].slice(0, 160), detail: rows.slice(0, 12), explainsExit: true };
    },
    // ws-options-shots --skip-no-panel: `ok   <key> @<w>: ...` per checked width, `skip <key>: no options panel`, `FAIL <key>
    // @<w>: ...`; every scope skill must be checked at every width or skipped by name (else it checked something else)
    optionsShots(g, out, code) {
        const v = lastVerdict(out, 'ws-options-shots');
        if (!v) return unparsed('no "ws-options-shots: OK|FAIL" line', out);
        const fails = out.split('\n').filter((l) => /^FAIL /.test(l)).map((l) => l.trim());
        if (v[1] !== 'OK') return { result: 'FAIL', findings: fails.length ? `${fails.length} panel sample(s) failed: ${listShort(fails.map((l) => l.slice(5, 150)), 3)}` : v[0].slice(0, 160), detail: fails.slice(0, 10), explainsExit: code === 1 };
        const keys = g.keys || [], want = (g.expect && g.expect.skills) || keys.length;
        const widths = (g.expect && g.expect.widths) || [1280, 1366, 1024, 820];
        const skipped = keys.filter((k) => new RegExp(`^skip ${reEsc(k)}: no options panel`, 'm').test(out));
        const checked = keys.filter((k) => widths.every((w) => new RegExp(`^ok   ${reEsc(k)} @${w}:`, 'm').test(out)));
        const absent = keys.filter((k) => !skipped.includes(k) && !checked.includes(k));
        if (absent.length || checked.length + skipped.length < want) return { result: 'FAIL', findings: `only ${checked.length} of ${want} skill(s) checked at ${widths.join(' and ')} px (${skipped.length} skipped, no panel); absent: ${listShort(absent)}`, detail: tailLines(out), explainsExit: false };
        const unav = (/^ {2}sample unavailable \(reported, not failed\): (.*)$/m.exec(out) || [])[1];
        const skipNote = skipped.length ? `; ${skipped.length} with no options panel, not checked: ${listShort(skipped, 4)}` : '';
        if (!checked.length) return { result: 'N/A', findings: `no skill in scope has an options panel${skipNote}`, detail: [], explainsExit: false };
        return { result: 'PASS', findings: `${checked.length} skill(s) × ${widths.length} widths: the sample is inside its frame, inked and legible (text >= 9 px, every part), the panel's controls in the window${skipNote}${unav ? `; sample unavailable (its own message): ${unav}` : ''}`, detail: [], explainsExit: false };
    },
    nodeLint(g, out, code) {
        const v = lastVerdict(out, g.script);
        let j = null; try { j = JSON.parse(fs.readFileSync(g.jsonOut, 'utf8')); } catch (e) { /* no json */ }
        if (!v) return unparsed(`no "${g.script}: OK|FAIL" line`, out);
        if (!j) return unparsed('no --json file written', out);
        const want = (g.expect && g.expect.skills) || 0;
        const subj = (j.subjects || []).length;
        if (subj < want) return { result: 'FAIL', findings: `only ${subj} of ${want} skill(s) linted`, detail: tailLines(out), explainsExit: false };
        const all = j.findings || [];
        const nf = j.newFindings || [];
        const nNew = nf.reduce((a, x) => a + Math.max(0, (+x.count || 0) - (+x.base || 0)), 0);
        const n = all.length;
        const msgOf = (x) => {
            const f = all.find((y) => y.skill === x.skill && y.rule === x.rule);
            if (!f) return '';
            const m = [f.msg || f.message || f.kind, f.detail != null ? (typeof f.detail === 'string' ? f.detail : JSON.stringify(f.detail)) : ''].filter(Boolean).join(' ');
            return m ? `: ${m.slice(0, 140)}` : '';
        };
        if (/\(no baseline/.test(out)) {
            return n ? { result: 'FAIL', findings: `${n} found (no baseline: every finding counts)`, detail: all.slice(0, 8).map((f) => `${f.skill} ${f.rule}${msgOf(f)}`), explainsExit: code === 1 }
                : { result: v[1] === 'OK' ? 'PASS' : 'FAIL', findings: '0 found (no baseline)', detail: [], explainsExit: false };
        }
        const findings = `${n} found, ${Math.max(0, n - nNew)} pinned, ${nNew} new${nf.length ? ` (in ${nf.length} skill/rule pair(s))` : ''}`;
        if (nNew) return { result: 'FAIL', findings, detail: nf.slice(0, 8).map((x) => `NEW ${x.skill} ${x.rule} ${x.base}->${x.count}${msgOf(x)}`), explainsExit: code === 1 };
        if (v[1] !== 'OK') return { result: 'FAIL', findings: `${findings}; ${v[0]}`, detail: tailLines(out), explainsExit: false };
        return { result: n ? 'PASS (baseline)' : 'PASS', findings, detail: [], explainsExit: false };
    },
    providers(g, out, code) {
        const r = generic(g, out, code);
        if (r.result !== 'PASS') return r;
        const m = /--skill: (\d+) of (\d+) skill\(s\) checked(?:; not covered \(no item maker in this test\): (.*))?/.exec(out);
        if (!m) return unparsed('no "--skill: N of M skill(s) checked" line', out);
        const want = (g.expect && g.expect.skills) || 0;
        if (+m[2] !== want) return { result: 'FAIL', findings: `the test was asked about ${m[2]} skill(s), not the ${want} in scope`, detail: tailLines(out), explainsExit: false };
        if (+m[1] === 0) return { result: 'N/A', findings: `no provider test for ${m[3] || 'the skills in scope'}`, detail: [], explainsExit: false };
        return { result: 'PASS', findings: `${m[1]} of ${m[2]} skills checked${m[3] ? `; not covered: ${m[3]}` : ''}`, detail: [], explainsExit: false };
    },
    contentAudit(g, out, code) {
        const note = g.note ? `; ${g.note}` : '';
        if (/^ws-content-audit: FAIL - no skill matched/m.test(out) && code === 1) return { result: 'N/A', findings: `outside the audited families (+ - × ÷, K-2, place value, time and money, function tables)${note}`, detail: [], explainsExit: true };
        const r = generic(g, out, code);
        if (r.result !== 'PASS') { if (note && r.result === 'FAIL') r.findings += note; return r; }
        const m = /^ws-content-audit: OK \((\d+) /m.exec(out);
        if (!m) return unparsed('no "ws-content-audit: OK (N ... skills" summary', out);
        const want = (g.expect && g.expect.skills) || 0;
        r.findings = `${m[1]} skill(s) audited${+m[1] < want ? ` (${want - +m[1]} of the ${want} in scope are outside the audited families)` : ''}${note}`;
        return r;
    },
    optionsVerify(g, out, code) {
        const v = lastVerdict(out, g.script);
        const sum = /skills: (\d+) with options \((\d+) with none\)[^\n]*skills passing (\d+)\/(\d+)/.exec(out);
        let j = null; try { j = JSON.parse(fs.readFileSync(g.jsonOut, 'utf8')); } catch (e) { /* crashed before writing */ }
        if (!v) return unparsed(`no "${g.script}: OK|FAIL" line`, out);
        if (!sum) return unparsed('no "skills: N with options ... skills passing" summary', out);
        if (!j) return unparsed('no --json file written', out);
        const pe = /^page errors during the run: (\d+)(?: \(first: (.*)\))?$/m.exec(out);
        const keyOf = (x) => (x && x.categoryId && x.skillId ? `${x.categoryId}:${x.skillId}` : x && x.key);
        const results = j.results || [];
        const badKey = results.find((x) => !/^[a-z0-9_]+:[a-z0-9_]+$/i.test(String(keyOf(x) || '')));
        if (badKey) return unparsed(`result key ${JSON.stringify(keyOf(badKey))} is not category:skill`, out);
        const scope = g.keys || [];
        const inScope = results.filter((x) => scope.includes(keyOf(x)));
        const others = results.filter((x) => !scope.includes(keyOf(x)));
        const noOpt = new Set(j.noOptions || []);
        const absent = scope.filter((k) => !inScope.some((x) => keyOf(x) === k) && !noOpt.has(k));
        if (absent.length) return { result: 'FAIL', findings: `${absent.length} of ${scope.length} skill(s) in scope absent from the output: ${listShort(absent)}`, detail: tailLines(out), explainsExit: false };
        const fails = (list) => {
            const f = [];
            for (const x of list) {
                for (const val of x.results || []) if ((val.fails || []).length) f.push({ key: keyOf(x), id: `${val.option}=${JSON.stringify(val.value)}`, msg: val.fails[0] });
                for (const m of x.statics || []) f.push({ key: keyOf(x), id: `static:${m}`, msg: m });
            }
            return f;
        };
        const found = fails(inScope);
        const otherFails = fails(others).length;
        // the tool exits 1 when any value (or static check) fails, in scope or not
        // only exit 1 with the tool's own FAIL verdict is explained by failing values; a crash (2, 127, a signal ...) is not
        const ov = lastVerdict(out, 'ws-options-verify');
        const explainsExit = code === 0 || (code === 1 && !!ov && ov[1] === 'FAIL' && found.length + otherFails > 0);
        const errNote = pe ? `page errors during the run: ${pe[1]}` : '';
        if (!inScope.length) {
            if (pe) return { result: 'FAIL', findings: `no options offered; ${errNote}`, detail: [pe[0]], explainsExit };
            return { result: 'N/A', findings: 'no options offered', detail: [], explainsExit };
        }
        let pin = null; try { pin = JSON.parse(fs.readFileSync(OV_BASE, 'utf8')).skills || {}; } catch (e) { pin = null; }
        const pinnedSkill = (k) => !!(pin && Object.prototype.hasOwnProperty.call(pin, k));
        const unpinnedVals = found.filter((f) => !pinnedSkill(f.key));
        const freshPinned = found.filter((f) => pinnedSkill(f.key) && !pin[f.key].includes(f.id));
        const nPinned = found.length - unpinnedVals.length - freshPinned.length;
        const nVals = inScope.reduce((n, x) => n + (x.results || []).length, 0);
        const parts = [`${nVals} value(s) checked; ${found.length} failing, ${nPinned} pinned, ${freshPinned.length} new`];
        if (unpinnedVals.length) {
            const sk = [...new Set(unpinnedVals.map((f) => f.key))];
            const cats = [...new Set(sk.map((k) => k.split(':')[0]))];
            parts.push(`${unpinnedVals.length} failing value(s) on skill(s) not in the pin (pre-existing or new; pin with a STATUS note: node tests/scripts/ws-options-verify.cjs --skill ${[...new Set(sk.map((k) => k.split(':')[1]))].join(',')}${cats.length === 1 ? ` --category ${cats[0]}` : ''} --json <out>, then merge its failing values into ${rel(OV_BASE)}): ${listShort(sk)}`);
        }
        if (!pin) parts.push(`no pin: ${rel(OV_BASE)} missing`);
        if (errNote) parts.push(errNote);
        if (otherFails) parts.push(`${otherFails} failing value(s) on other categories' skills with the same id (not in scope, not judged)`);
        const red = freshPinned.length || unpinnedVals.length || pe;
        const detail = [...freshPinned, ...unpinnedVals].slice(0, 10).map((f) => `${pinnedSkill(f.key) ? 'NEW' : 'UNPINNED'} ${f.key} ${f.id}: ${String(f.msg).slice(0, 140)}`);
        if (pe) detail.unshift(pe[0].slice(0, 200));
        return { result: red ? 'FAIL' : found.length ? 'PASS (baseline)' : 'PASS', findings: parts.join('; '), detail, explainsExit };
    },
    printLint(g, out, code) {
        const v = lastVerdict(out, g.script);
        const sum = /(\d+) document\(s\), source \w+; (\d+) finding\(s\) in (\d+) document\(s\)/.exec(out);
        // a ratchet failure prints its rises and no summary: the documents are then counted from the progress lines
        const rose = /ratchet: (\d+) count\(s\) rose/.exec(out);
        if (!v) return unparsed(`no "${g.script}: OK|FAIL" line`, out);
        if (!sum && !rose) return unparsed('no "N document(s), source kit; F finding(s) in D document(s)" summary', out);
        const progress = [...out.matchAll(/^ {2}(\S+): \S+ pages, (\d+) finding\(s\)$/gm)];
        const linted = new Set(progress.map((m) => m[1]));
        const docs = sum ? +sum[1] : linted.size;
        const f = sum ? +sum[2] : progress.reduce((n, m) => n + +m[2], 0), fd = sum ? +sum[3] : progress.filter((m) => +m[2] > 0).length;
        const want = (g.expect && g.expect.ids) || [];
        const na = [...out.matchAll(/^ {2}(\S+): n\/a \((.*)\)$/gm)].map((m) => ({ id: m[1], why: m[2] }));
        const naIds = new Set(na.map((x) => x.id));
        const missing = want.filter((id) => !linted.has(id) && !naIds.has(id));
        const naNote = na.length ? `; ${na.length} page(s) n/a (the role does not take the skill): ${listShort(na.map((x) => x.id), 4)}` : '';
        if (want.length && na.length >= want.length && docs === 0) return { result: 'N/A', findings: `every page in scope is n/a: ${na[0].why}`, detail: na.slice(0, 6).map((x) => `${x.id}: n/a (${x.why})`), explainsExit: code === 0 };
        if (docs === 0) return { result: 'FAIL', findings: `checked nothing: 0 documents linted of ${want.length} in scope`, detail: tailLines(out), explainsExit: false };
        if (docs < want.length - na.length || missing.length) return { result: 'FAIL', findings: `only ${docs} of ${want.length - na.length} document(s) in scope linted${missing.length ? `; missing: ${listShort(missing)}` : ''}${naNote}`, detail: tailLines(out), explainsExit: false };
        const pinned = g.args.includes('--baseline');
        const ratchetOk = /OK \(ratchet against [^:]+: nothing rose/.test(out);
        let r;
        if (rose) r = { result: 'FAIL', findings: `${f} found in ${fd} of ${docs} doc(s); ${rose[1]} (document, lint, rule) count(s) above the pin`, detail: out.split('\n').filter((l) => /^\s+- /.test(l)).slice(0, 10), explainsExit: code === 1 };
        else if (pinned && ratchetOk && v[1] === 'OK') r = { result: f ? 'PASS (baseline)' : 'PASS', findings: f ? `${f} found in ${fd} of ${docs} doc(s), all pinned, 0 new` : `0 found (${docs} doc(s))`, detail: [], explainsExit: false };
        else if (!pinned && fd === 0 && v[1] === 'OK') r = { result: 'PASS', findings: `0 found (${docs} doc(s), unpinned)`, detail: [], explainsExit: false };
        else if (!pinned && fd > 0) r = { result: 'FAIL', findings: `${f} found in ${fd} of ${docs} doc(s) (no pinned baseline: an unpinned document must be clean)`, detail: out.split('\n').filter((l) => /^ {2}\S+: \S+ pages, [1-9]\d* finding/.test(l)).slice(0, 10), explainsExit: code === 1 };
        else r = { result: 'FAIL', findings: `${v[0].slice(0, 140)} (not a ratchet result this tool can read)`, detail: tailLines(out), explainsExit: false };
        r.findings += naNote;
        if (g.note && r.result === 'FAIL') {
            r.findings += `; ${g.note}`;
            const sz = g.args.indexOf('--size'), ro = g.args.indexOf('--roles');
            r.detail = [`pin (STATUS note required): node tests/scripts/ws-print-lint.cjs --source kit ${sz >= 0 ? g.args.slice(sz, sz + 2).join(' ') + ' ' : ''}${ro >= 0 ? g.args.slice(ro, ro + 2).join(' ') + ' ' : ''}--skills <skills> --report-only --json <out>, then merge its documents into the pin`, ...r.detail];
        }
        return r;
    },
    screenSlots(g, out, code) {
        const v = lastVerdict(out, g.script);
        // "[<mode> sweep (...), ][shard i/n, ]N skills, R host renders, D doubled answer area(s), P paper verb(s) on screen[, C low-contrast host(s)]"
        // (", K screen-digit miss(es)": the opt-in SCREEN-DIGIT, opt-in-rules.json; its "host@width:digit" findings count with the rest)
        // (", U unread host(s)": CELL-READ, lf-checks queue 20 - a host render that read 0 [data-ws-cell] cells; "host:read")
        const sm = /(\d+) skills, (\d+) host renders, (\d+) doubled answer area\(s\), (\d+) paper verb\(s\) on screen(?:, (\d+) low-contrast host\(s\))?(?:, (\d+) screen-digit miss\(es\))?(?:, (\d+) unread host\(s\))?$/m.exec(out);
        if (!v) return unparsed(`no "${g.script}: OK|FAIL" line`, out);
        if (!sm) return unparsed('no "N skills, R host renders, ..." summary', out);
        const nSk = +sm[1], renders = +sm[2], dbl = +sm[3], pv = +sm[4], lc = +(sm[5] || 0) + +(sm[6] || 0) + +(sm[7] || 0);
        const want = (g.expect && g.expect.skills) || 0, hosts = (g.expect && g.expect.hosts) || 4;
        const errs = out.split('\n').filter((l) => /^\S+:\S+\s+ERR /.test(l));
        if (nSk < want) return { result: 'FAIL', findings: `only ${nSk} of ${want} skill(s) in scope found by the script`, detail: tailLines(out), explainsExit: false };
        if (renders < want * hosts) return { result: 'FAIL', findings: `only ${renders} of ${want * hosts} host render(s) (${want} skill(s) × ${hosts} hosts)${errs.length ? `; ${errs.length} render error(s)` : ''}`, detail: errs.length ? errs.slice(0, 10) : tailLines(out), explainsExit: false };
        const nat = /baseline [^:]+: (\d+) pinned finding\(s\) seen, (\d+) NEW/.exec(out);
        if (nat) {
            const pinned = +nat[1], nw = +nat[2];
            if (pinned + nw !== dbl + pv + lc) return unparsed(`baseline line counts ${pinned + nw} finding(s) for a summary of ${dbl + pv + lc}`, out);
            const newLines = out.split('\n').filter((l) => /^NEW /.test(l));
            if (newLines.length !== nw) return unparsed(`${newLines.length} "NEW" line(s) for ${nw} NEW`, out);
            const fixed = /pinned but not seen \(fixed or intermittent: ([^)]*)\)/.exec(out);
            // with --baseline the script exits 1 only on a NEW finding (or a sweep render error)
            return { result: nw ? 'FAIL' : v[1] !== 'OK' ? 'FAIL' : pinned ? 'PASS (baseline)' : 'PASS', findings: `${pinned + nw} found, ${pinned} pinned, ${nw} new (${renders} host renders, --baseline ${rel(SLOTS_BASE)})${fixed ? `; pinned but not seen (tighten the pin): ${fixed[1].slice(0, 160)}` : ''}`, detail: newLines.slice(0, 10), explainsExit: nw > 0 };
        }
        // the script has no --baseline: compare its doubled / paper-verb lines with the pin here
        const found = [];
        for (const l of out.split('\n')) {
            // the pin's entries are "host:kind" (kinds doubled, paper, contrast), as ws-screen-slots --baseline reads them
            const m = /^(\S+:\S+)\s+(\S+)\s+(host field \+|paper verb on screen|\d+ low-contrast text|SCREEN-DIGIT |CELL-READ )/.exec(l);
            if (m) found.push({ key: m[1], id: `${m[2]}:${m[3].startsWith('host') ? 'doubled' : m[3].startsWith('paper') ? 'paper' : m[3].startsWith('SCREEN') ? 'digit' : m[3].startsWith('CELL') ? 'read' : 'contrast'}`, line: l.replace(/\s+/g, ' ') });
        }
        if (found.length !== dbl + pv + lc) return unparsed(`${found.length} finding line(s) for a summary of ${dbl + pv + lc}`, out);
        const explainsExit = code === 0 || found.length > 0; // the script exits 1 on any doubled area or paper verb
        let pin = null;
        try { pin = JSON.parse(fs.readFileSync(SLOTS_BASE, 'utf8')).skills || {}; } catch (e) { pin = null; }
        if (!pin) return { result: found.length ? 'FAIL' : 'PASS', findings: `${found.length} found; no pinned baseline (${rel(SLOTS_BASE)} missing)`, detail: found.slice(0, 10).map((x) => x.line), explainsExit };
        const fresh = found.filter((x) => !(pin[x.key] || []).includes(x.id));
        return { result: fresh.length ? 'FAIL' : found.length ? 'PASS (baseline)' : 'PASS', findings: `${found.length} found, ${found.length - fresh.length} pinned, ${fresh.length} new (${renders} host renders; compared here: the script has no --baseline)`, detail: fresh.slice(0, 10).map((x) => `NEW ${x.line}`), explainsExit };
    },
    /** ws-coverage-matrix --out: every row of the skills in scope, red = a count above design/audit/matrix/baseline.json. */
    coverageMatrix(g, out, code) {
        const v = lastVerdict(out, g.script);
        let j = null; try { j = JSON.parse(fs.readFileSync(g.jsonOut, 'utf8')); } catch (e) { /* crashed before writing */ }
        if (!v) return unparsed(`no "${g.script}: OK|FAIL" line`, out);
        if (!j || !Array.isArray(j.rows)) return unparsed('no --out file written', out);
        const keys = g.keys || [];
        const rows = j.rows.filter((r) => (r.skills || []).some((k) => keys.includes(k)) || keys.some((k) => String(r.id).startsWith(`${k}|`)));
        const st = (s) => rows.filter((r) => r.status === s);
        const ran = rows.filter((r) => ['OK', 'RED', 'ERROR', 'CACHED'].includes(r.status));
        const none = keys.filter((k) => !ran.some((r) => String(r.id).startsWith(`${k}|`)));
        if (none.length) return { result: 'FAIL', findings: `checked nothing for ${none.length} of ${keys.length} skill(s): ${listShort(none)} (${rows.length} row(s) listed, ${ran.length} run)`, detail: tailLines(out), explainsExit: false };
        let base = null; try { base = JSON.parse(fs.readFileSync(MATRIX_BASE, 'utf8')).rows || {}; } catch (e) { base = null; }
        const inPin = (r) => !!(base && Object.prototype.hasOwnProperty.call(base, r.id));
        const red = st('RED'), err = st('ERROR');
        const redUnpinned = red.filter((r) => !inPin(r));
        const okOnPin = st('OK').filter((r) => inPin(r) && Object.values(base[r.id] || {}).some((c) => Object.values(c || {}).some((n) => n > 0)));
        const parts = [`${ran.length} of ${rows.length} row(s) run × M/L: OK ${st('OK').length}${st('CACHED').length ? `, CACHED ${st('CACHED').length}` : ''}, RED ${red.length}${redUnpinned.length ? ` (${redUnpinned.length} not in the pin)` : ''}, ERROR ${err.length}; PENDING ${st('PENDING').length}, N/A ${st('N/A').length}`];
        if (!base) parts.push(`no pin: ${rel(MATRIX_BASE)} missing, so any finding is red`);
        if (redUnpinned.length) parts.push(`rows not in the pin hold pre-existing or new findings; pin with a STATUS note: node tests/scripts/ws-coverage-matrix.cjs --skills ${keys.join(',')} --baseline ${rel(MATRIX_BASE)} --write-baseline`);
        const detail = [];
        for (const r of [...err, ...red].slice(0, 6)) {
            detail.push(`${r.status} ${r.id}${r.status === 'RED' && !inPin(r) ? ' (not in the pin)' : ''}`);
            for (const x of (r.rises || []).slice(0, 2)) detail.push(`  + ${x}`);
        }
        // meta: the sibling comparison (rule 0b) may turn a red-only FAIL into engine red (finishRows)
        if (red.length || err.length) return { result: 'FAIL', findings: parts.join('; '), detail, explainsExit: code === 1, meta: { red: red.length, err: err.length } };
        if (v[1] !== 'OK') return { result: 'FAIL', findings: `${parts[0]}; ${v[0]}`, detail: tailLines(out), explainsExit: false };
        return { result: okOnPin.length ? 'PASS (baseline)' : 'PASS', findings: parts.join('; '), detail: [], explainsExit: false };
    },
    /** ws-node-lint --fixture: a *.fail.mjs fixture must FAIL (the check sees the defect), a *.pass.mjs one must pass. */
    fixture(g, out, code) {
        const v = lastVerdict(out, g.script);
        if (!v) return unparsed(`no "${g.script}: OK|FAIL" line`, out);
        if (!g.expectFail) return generic(g, out, code);
        if (code === 1 && v[1] === 'FAIL') return { result: 'PASS', findings: `fails as it must (${v[0]})`, detail: [], explainsExit: true };
        if (code === 0 && v[1] === 'OK') return { result: 'FAIL', findings: 'the fail fixture PASSED: the check cannot see the defect it was built for', detail: tailLines(out), explainsExit: true };
        return { result: 'FAIL', findings: v[0], detail: tailLines(out), explainsExit: false };
    },
    /** ws-sibling-compare --run <matrix run> --json: rule 0b. */
    siblingCompare(g, out, code) {
        const v = lastVerdict(out, g.script);
        let j = null; try { j = JSON.parse(fs.readFileSync(g.jsonOut, 'utf8')); } catch (e) { /* crashed */ }
        if (!v) return unparsed(`no "${g.script}: OK|FAIL" line`, out);
        if (!j) return unparsed('no --json file written', out);
        const missing = (g.keys || []).filter((k) => !(j.skills || []).includes(k));
        if (missing.length) return { result: 'FAIL', findings: `${missing.length} skill(s) in scope absent from the comparison: ${listShort(missing)}`, detail: tailLines(out), explainsExit: false };
        const sib = Object.entries(j.siblings || {}).map(([k, s]) => `${k.split(':')[1]}: ${s.length}`).join(', ');
        const byS = Object.entries(j.byStatus || {}).map(([k, n]) => `${k} ${n}`).join(', ') || 'none';
        const meta = { red: j.red, above: j.above.length, noSibling: j.noSibling.length, errors: j.errors.length, engine: j.engine.length };
        if (v[1] !== 'OK') {
            const detail = out.split('\n').filter((l) => /^(ABOVE|NO-SIBLING|ERROR) /.test(l)).slice(0, 10);
            return { result: 'FAIL', findings: `worse than siblings: ${j.above.length} count(s) above the approved siblings in ${new Set(j.above.map((x) => x.id)).size} row(s), ${j.noSibling.length} with no sibling measured, ${j.errors.length} ERROR row(s); ${j.engine.length} at or below (engine) in ${j.rowsCompared} printed row(s) with findings (${byS}; siblings per skill: ${sib})`, detail, explainsExit: code === 1, meta };
        }
        if (!j.rowsCompared) return { result: 'PASS', findings: `no printed matrix row with findings to compare (siblings per skill: ${sib})`, detail: [], explainsExit: false, meta };
        return { result: 'PASS (baseline)', findings: `${j.rowsCompared} printed row(s) with findings (${byS}): all ${j.engine.length} count(s) at or below the paired approved siblings (engine debt, non-blocking; siblings per skill: ${sib})`, detail: [], explainsExit: false, meta };
    },
    /** ws-slot-clip --json: per matrix row and size. */
    slotClip(g, out, code) {
        const v = lastVerdict(out, g.script);
        let j = null; try { j = JSON.parse(fs.readFileSync(g.jsonOut, 'utf8')); } catch (e) { /* crashed */ }
        if (!v) return unparsed(`no "${g.script}: OK|FAIL" line`, out);
        if (!j) return unparsed('no --json file written', out);
        const rows = j.rows || [];
        const checked = rows.filter((r) => !['PENDING', 'N/A'].includes(r.status));
        const none = (g.keys || []).filter((k) => !checked.some((r) => String(r.id).startsWith(`${k}|`)));
        if (none.length) return { result: 'FAIL', findings: `checked nothing for ${none.length} of ${(g.keys || []).length} skill(s): ${listShort(none)}`, detail: tailLines(out), explainsExit: false };
        const bad = checked.filter((r) => r.status !== 'ok');
        const ids = new Set(checked.map((r) => r.id));
        const nEx = new Set(checked.filter((r) => /\|extra\//.test(r.id)).map((r) => r.id)).size;
        const naW = checked.filter((r) => r.slotW === 'N/A').length, naH = checked.filter((r) => r.headsProbe === 'N/A').length;
        const base = `${ids.size - nEx} matrix row(s) × ${(j.sizes || []).join('/')} + ${nEx} extra document(s) (test, more-practice, supports on): ${checked.length} document(s), SLOT ${checked.reduce((a, r) => a + (r.slot || 0), 0)} / CLIP ${checked.reduce((a, r) => a + (r.clip || 0), 0)} finding(s), ${checked.reduce((a, r) => a + (r.segs || 0), 0)} box segment(s) and ${checked.reduce((a, r) => a + (r.heads || 0), 0)} head(s) probed (SLOT-W N/A on ${naW}, HEADS N/A on ${naH} document(s): no digit strip / no heads)`;
        if (v[1] !== 'OK') return { result: 'FAIL', findings: `${bad.length} row×size(s) failing; ${base}`, detail: bad.slice(0, 8).map((r) => `${r.id} ${r.size}: ${(r.findings || [r.status]).join('; ').slice(0, 180)}`), explainsExit: code === 1 };
        return { result: checked.some((r) => (r.slot || 0) + (r.clip || 0) > 0) ? 'PASS (baseline)' : 'PASS', findings: `${base}; every SLOT / CLIP count at or below the approved siblings`, detail: [], explainsExit: false };
    },
    /** ws-visual-quality (visual-quality lane): pinned findings are PASS (baseline); a FAIL lists the new findings. */
    visualQuality(g, out, code) {
        const r = generic(g, out, code);
        const pinned = (out.match(/^ {6}pinned /gm) || []).length;
        const m = /^ws-visual-quality: (?:OK|FAIL)[^(]*\((.*)\)\s*(.*)$/m.exec(out);
        if (r.result === 'PASS') { r.findings = m ? m[1] : r.findings; if (pinned) r.result = 'PASS (baseline)'; }
        else if (r.result === 'FAIL' && /^ws-visual-quality: FAIL/m.test(out)) r.detail = out.split('\n').filter((l) => /^ {6}FAIL |^ {2}BASELINE /.test(l)).slice(0, 10).map((l) => l.trim());
        return r;
    },
    /** ws-dealer-uniform (lane S1): INCOMPLETE (exit 3: a skill's valid set unknown) is never PASS; pinned findings are PASS (baseline). */
    dealerUniform(g, out, code) {
        const inc = /^ws-dealer-uniform: INCOMPLETE - not fully checked: (.*?) \((.*)\)\s*$/m.exec(out);
        if (inc && code === 3) return { result: 'INCOMPLETE (valid set unknown)', findings: `not fully checked: ${listShort(inc[1].split(', '), 4)}; ${inc[2]}`, detail: out.split('\n').filter((l) => /^ {6}note /.test(l)).slice(0, 6).map((l) => l.trim()), explainsExit: true };
        // S1 critic r1 D1: skills that deal no operands (fractions, clocks, shapes) have nothing to deal evenly: N/A, exit 4
        const na = /^ws-dealer-uniform: N\/A - no operand-dealt items: (.*?) \((.*)\)\s*$/m.exec(out);
        if (na && code === 4) return { result: 'N/A', findings: `no operand-dealt items (nothing to deal evenly): ${listShort(na[1].split(', '), 4)}`, detail: [], explainsExit: true };
        const r = generic(g, out, code);
        const m = /^ws-dealer-uniform: (?:OK|FAIL - [^(]*)\((.*)\)\s*$/m.exec(out);
        const missing = (g.keys || []).filter((k) => !new RegExp(`^ {2}\\S+ +${reEsc(k)} `, 'm').test(out));
        if (r.result === 'PASS' && missing.length) return { result: 'FAIL', findings: `${missing.length} skill(s) in scope not in the output: ${listShort(missing)}`, detail: tailLines(out), explainsExit: false };
        const pinned = (out.match(/^ {6}pinned /gm) || []).length;
        if (r.result === 'PASS') { r.findings = `${m ? m[1] : '-'}${pinned ? `; ${pinned} pinned finding(s)` : ''}`; if (pinned) r.result = 'PASS (baseline)'; }
        else if (r.result === 'FAIL') r.detail = out.split('\n').filter((l) => /^ {6}FAIL /.test(l)).slice(0, 10).map((l) => l.trim());
        return r;
    },
    /** ws-grade-render without --golden prints no OK / FAIL line, only `ws-grade-render: done, N units, P pages`: it is the
     *  render the critic grades (print-lint judges the pages). PASS when it rendered every unit with no ERROR line. */
    gradeRender(g, out, code) {
        if (/^ws-grade-render: (OK|FAIL)\b/m.test(out)) return generic(g, out, code);
        const m = /^ws-grade-render: done, (\d+) units, (\d+) pages/m.exec(out);
        if (!m) return unparsed('no "ws-grade-render: done|OK|FAIL" line', out);
        const errs = out.split('\n').filter((l) => /^ {2}ERROR /.test(l)).map((l) => l.trim());
        const want = g.expectUnits || 0;
        if (code !== 0 || errs.length) return { result: 'FAIL', findings: `${errs.length} render error(s)${code ? `, exit ${code}` : ''}`, detail: errs.slice(0, 10), explainsExit: code !== 0 };
        if (want && +m[1] < want) return { result: 'FAIL', findings: `rendered ${m[1]} of ${want} unit(s)`, detail: tailLines(out), explainsExit: false };
        return { result: 'PASS', findings: `rendered ${m[1]} unit(s), ${m[2]} page(s) for the critic (print-lint judges them)`, detail: [], explainsExit: false };
    },
    /** ws-partopts-unit / ws-partopts-shots (lane lf-partopts): `name: OK | FAIL (n) | ERROR (...)`. ERROR means a check could
     *  not run (a crash, a build that errored in a narrow run), so the row is FAIL "could not run", never PASS; the per-check
     *  `ID FAIL n` lines and their indented details are the findings, and `expect.must` names the check lines the scope's run
     *  has to print (a run that printed none of them judged nothing). */
    partOpts(g, out, code) {
        const err = [...out.matchAll(new RegExp(`^${reEsc(g.script)}: ERROR\\b.*$`, 'gm'))].pop();
        if (err) return { result: 'FAIL', findings: `could not run: ${err[0].replace(`${g.script}: `, '').slice(0, 150)}`, detail: out.split('\n').filter((l) => /^ {2}ERROR /.test(l)).slice(0, 8).map((l) => l.trim()), explainsExit: true };
        const v = lastVerdict(out, g.script);
        if (!v) return unparsed(`no "${g.script}: OK|FAIL|ERROR" line`, out);
        const must = (g.expect && g.expect.must) || [];
        const missing = must.filter((k) => !new RegExp(`^${reEsc(k)}\\b`, 'm').test(out));
        if (v[1] !== 'OK') {
            const rows = out.split('\n').filter((l) => /^[A-Z][\w+-]*(-BT)? FAIL\b/.test(l) || /^ {3}\S/.test(l)).map((l) => l.trim().replace(/\s+/g, ' '));
            return { result: 'FAIL', findings: listShort(rows.map((r) => r.slice(0, 150)), 3) || v[0].slice(0, 160), detail: rows.slice(0, 12), explainsExit: true };
        }
        if (missing.length) return { result: 'FAIL', findings: `the run printed no ${listShort(missing)} line (it judged nothing for ${missing.length === 1 ? 'that check' : 'those checks'})`, detail: tailLines(out), explainsExit: false };
        return { result: 'PASS', findings: '-', detail: [], explainsExit: false };
    },
    /** ws-card-rulings: NO-RULINGS (exit 4) is SKIPPED, never PASS. */
    cardRulings(g, out, code) {
        // Lead ruling R2 (lf-placevalue, 2026-11-07): the --check offered row of a card that HAS a rulings block but no
        // notOffered entry (every §7a option offered: a hidden decision always becomes a notOffered entry) has nothing to
        // check - N/A with that reason, not SKIPPED. A card with no rulings block at all stays SKIPPED below.
        if (code === 4 && g.args.includes('offered') && /^ws-card-rulings: NO-RULINGS \(the blocks hold no notOffered entries/m.test(out)
            && /: rulings block present\b/m.test(out)) {
            return { result: 'N/A', findings: 'every §7a option offered; no notOffered entry in the card (lead ruling R2, 2026-11-07)', detail: [], explainsExit: true };
        }
        if (/^ws-card-rulings: NO-RULINGS\b/m.test(out) && code === 4) {
            const m = /^ws-card-rulings: no card under (\S+) has a rulings block for (.*)$/m.exec(out);
            return { result: 'SKIPPED (no rulings)', findings: `no machine-readable rulings block (<!-- rulings {json} -->, tests/scripts/ws-card-rulings.mjs) in the spec card${m ? ` for ${listShort(m[2].split(', '), 4)}` : ''}: not checked`, detail: [], explainsExit: true };
        }
        // critic r6 D3: a scope where only some skills have rulings is INCOMPLETE (exit 2), never PASS
        const inc = /^ws-card-rulings: INCOMPLETE - not checked: (.*?) \((.*)\)\s*$/m.exec(out);
        if (inc && code === 2) return { result: 'INCOMPLETE (partial rulings)', findings: `not checked (no rulings block entry): ${listShort(inc[1].split(', '), 4)}; ${inc[2]}`, detail: [], explainsExit: true };
        const r = generic(g, out, code);
        const m = /^ws-card-rulings: (?:OK|FAIL - [^(]*)\((.*)\)\s*$/m.exec(out);
        if (r.result === 'PASS') r.findings = m ? m[1] : r.findings;
        else if (r.result === 'FAIL') r.detail = out.split('\n').filter((l) => /^ {2}FAIL /.test(l)).slice(0, 10).map((l) => l.trim());
        return r;
    },
};

/* ============================================================== the signed cards' plan (tests/lib/ws-card-plan.mjs) */
/** {cat:skill -> {cards, roles, variants}} from the signed spec cards (lane lf-ops critic r1, check 2). {} when the reader fails. */
function cardPlans(keys) {
    const file = path.join(ROOT, 'tests', 'lib', 'ws-card-plan.mjs');
    if (!keys.length || !fs.existsSync(file)) return {};
    const r = spawnSync(process.execPath, [file, '--root', ROOT, '--skill', keys.join(',')], { encoding: 'utf8', timeout: 60000 });
    try { return Object.fromEntries(JSON.parse(String(r.stdout || '').trim().split('\n').pop()).map((p) => [p.skill, p])); } catch (e) { return {}; }
}

/* ============================================================== the role-cover plan (tests/scripts/ws-role-cover.mjs --plan) */
/** {plan, n} for the --skill keys, n = shards (each <= ~45 min of slot time, at least 2 when the work is over 10 min); null when
 *  the tool is not in this tree; {error} when it cannot plan. */
function roleCoverPlan(keys, roles) {
    const only = roles ? ['--roles', roles.join(',')] : [];
    const file = scriptPath('ws-role-cover');
    if (!keys.length || !file) return null;
    const r = spawnSync(process.execPath, [file, '--skill', keys.join(','), '--plan', '--json', ...only], { cwd: ROOT, encoding: 'utf8', timeout: 120000, maxBuffer: 16 << 20 });
    let plan;
    try { plan = JSON.parse(String(r.stdout || '').trim().split('\n').pop()); } catch (e) { return { error: String(r.stderr || r.stdout || 'no output').trim().split('\n').slice(-2).join(' | ').slice(0, 200) }; }
    const n = Math.max(plan.estMin > 10 ? 2 : 1, Math.ceil(plan.estMin / 45));
    if (n === 1) return { plan, n };
    const r2 = spawnSync(process.execPath, [file, '--skill', keys.join(','), '--plan', '--json', '--shard', `1/${n}`, ...only], { cwd: ROOT, encoding: 'utf8', timeout: 120000, maxBuffer: 16 << 20 });
    try { plan = JSON.parse(String(r2.stdout || '').trim().split('\n').pop()); } catch (e) { return { error: 'cannot shard the plan' }; }
    return { plan, n };
}

/* ============================================================== plan */
function usage(msg) { if (msg) say(`${TOOL}: ${msg}`); say(`usage: node tests/scripts/${TOOL}.cjs --skill cat:skill [--skill ...] | --template <id> | --role <role> | --lesson <detailed id> | --unit <unit id> | --teacher [--grade G] [--lesson L] | --student  [--json out] [--logs dir] [--timeout min] [--node-jobs N] [--browser-jobs N] [--strict] [--report-only] [--dry-run] [--copy-light | --batch k1,k2,k3] [--sample-cap N] [--only gate-id,...]  (--help for all)`); say(`${TOOL}: FAIL (usage)`); process.exit(2); }

const OPT_IN_FILE = path.join(ROOT, 'tests', 'fixtures', 'precritic', 'opt-in-rules.json');
/** Add each opted-in lane's args to its gate rows (opt-in-rules.json), judged only on the scope's skills of that lane. */
function applyOptIn(rows, keys) {
    let spec = null;
    try { spec = JSON.parse(fs.readFileSync(OPT_IN_FILE, 'utf8')); } catch (e) { return; }
    for (const lane of (spec && spec.lanes) || []) {
        const mine = keys.filter((k) => (lane.skills || []).includes(k));
        if (!mine.length) continue;
        for (const [id, g] of Object.entries(lane.gates || {})) {
            // `newRow` (critic lf-placevalue r2 N7): a gate row the --skill plan has no row for (the review role's print-lint)
            // is ADDED for this lane's skills only, with the lane's args; another lane's run never sees it
            if (g.newRow && !rows.some((x) => x.id === id)) {
                const nr = g.newRow;
                rows.push(gate(id, nr.name || id, mine.join(', '), nr.kind || 'browser', nr.script, [...(nr.args || []), '--skills', mine.join(',')],
                    { parse: nr.parse && PARSE[nr.parse] ? PARSE[nr.parse] : null, expect: nr.idSuffix ? { ids: mine.map((k) => `${k}${nr.idSuffix}`) } : null }));
            }
            const r = rows.find((x) => x.id === id);
            if (!r || r.missing || !r.file) continue;
            const flags = [...(g.args || []).filter((a) => /^--/.test(a)).map((a) => a.slice(2)), 'rule-skills'];
            if (!flags.every((f) => srcHas(r.file, f))) continue;
            const add = [];
            if (g.addRules && g.addRules.length) {
                const i = r.args.indexOf('--rules');
                if (i < 0 || !g.addRules.every((x) => fs.readFileSync(r.file, 'utf8').includes(`'${x}'`))) continue;
                r.args[i + 1] = [...new Set([...String(r.args[i + 1]).split(','), ...g.addRules])].join(',');
            }
            add.push(...(g.args || []), '--rule-skills', mine.join(','));
            // before a trailing --json <file> is fine anywhere: the tools read flags by name
            r.args.push(...add);
            r.name = `${r.name} + opt-in ${lane.lane}: ${[...(g.addRules || []), ...(g.args || []).filter((a) => /^--/.test(a) || /[A-Z]/.test(a))].join(' ')}`;
        }
    }
}

/* ---------------------------------------------------------- lane lf-partopts: the lesson's per-part "how many" (2026-11-13)
 * The parts live on the lesson page and on the teacher Print screen, so the lane's two gates are on the --role lesson path
 * (which --lesson and --unit bring) and on the --teacher path, scoped to stay fast:
 *   partopts-unit      the five lessons the critics graded x M / L, the walk one step deep (the full sweep is ~65 min)
 *   partopts-bt        the three tuned §8d thresholds, two-sided (FILL-BT, ROWFIT-BT, BAND-BT; ~25 s)
 *   partopts-coverage  PO-2e: the We Do / Practice ranges of every lesson x size against their floors (the We Do floor is
 *                      a ratchet at 7/52, lead 2026-11-13; ~60 s)
 *   partopts-shots     the Print screen's own checks (F3-F10, N3, N5, N6, R1, R2, R4, H6) at 1280 and 390, no packets
 * Every finding of critic rounds A r1-r3 is backtested on these commands (tests/fixtures/precritic/backtests.json,
 * rows partopts-*); design/lessons-first/CHECKS_FROM_CRITICS.md names each row's check, backtest id and precritic row.
 */
const MY_WORKSHEETS_CHECKS = ['SAVE-REPRODUCE', 'LIBRARY-ROUNDTRIP', 'SHEET-CODE', 'INTERACTIVE-SAME', 'ORGANISE', 'NO-LOSS', 'TOUCH-WIDTH', 'THEME', 'SAVE-LATE'];
const PARTOPTS_LESSONS = 'number_sense:nearest_10,addition:add_wp_10,placevalue:identify,division:div_facts,addition:fact_family_sort';
/**
 * --student (lane lf-studentopts, 2026-11-19): the pupil home. The options sheet (ws-student-opts: CARRY, COUNT, PUPIL at the
 * four screen widths, and its node UNIT), with the pupil gates it must keep green: the explorer, options through share links,
 * a detailed lesson link's uses, and the simple print.
 */
const STUDENT_WIDTHS = [1280, 1366, 1024, 820];
function addStudent(add) {
    add(gate('student-opts-unit', 'ws-student-opts --unit (pupilOptionsFor on every live skill: no teacher option, counts pinned)', 'every live skill', 'node', 'ws-student-opts', ['--unit'], { parse: PARSE.studentOpts, needFlags: ['unit'], missingMsg: 'no tests/scripts/ws-student-opts.cjs' }));
    add(gate('student-opts', 'ws-student-opts (the pupil options sheet: CARRY / COUNT / PUPIL)', 'pupil home at 1280, 1366, 1024, 820', 'browser', 'ws-student-opts', [], { parse: PARSE.studentOpts, expect: { widths: STUDENT_WIDTHS }, missingMsg: 'no tests/scripts/ws-student-opts.cjs' }));
    add(gate('student-explorer', 'ws-student-explorer', 'pupil skill explorer', 'browser', 'ws-student-explorer', []));
    add(gate('share-options', 'ws-share-options', 'options through share links (teacher and pupil)', 'browser', 'ws-share-options', []));
    add(gate('lesson-link-uses', 'ws-lesson-link-uses', 'every detailed lesson that uses a skill twice', 'browser', 'ws-lesson-link-uses', []));
    add(gate('simple-print', 'ws-simple-print', 'the simple print (pupil and teacher)', 'browser', 'ws-simple-print', []));
}

function addPartOpts(add, ctx) {
    const sub = '5 graded lessons × M / L';
    add(gate('partopts-unit', 'ws-partopts-unit (lesson parts: PO-2a-e, EB-ROWFIT, PO-NOROOM, PO-REM, PO-CAP, PO-VOC + the PO-2w step walk)', sub, 'browser', 'ws-partopts-unit',
        ['--lessons', PARTOPTS_LESSONS, '--sizes', 'M,L', '--walk-depth', '1'],
        { parse: PARSE.partOpts, needFlags: ['lessons', 'walk-depth'], expect: { must: ['PO-2d', 'PO-CAP', 'PO-2w walk'] } }));
    add(gate('partopts-bt', 'ws-partopts-unit --bt-only (the §8d thresholds two-sided: FILL-PRINT, FILL-BT, ROWFIT-BT, BAND-BT)', 'fixed sheets either side of each threshold', 'browser', 'ws-partopts-unit',
        ['--bt-only'], { parse: PARSE.partOpts, needFlags: ['bt-only'], expect: { must: ['FILL-PRINT', 'FILL-BT', 'ROWFIT-BT', 'BAND-BT'] } }));
    add(gate('partopts-coverage', 'ws-partopts-unit --coverage-only (PO-2e: the We Do / Practice ranges vs their floors, the We Do floor a ratchet)', 'every library lesson × M / L', 'browser', 'ws-partopts-unit',
        ['--coverage-only'], { parse: PARSE.partOpts, needFlags: ['coverage-only'], expect: { must: ['PO-2e'] } }));
    add(gate('partopts-shots', 'ws-partopts-shots (the Print screen: F3-F10, N3 captions, N5 / R1 lock text, N6 range text, R2 clamp note, R4 no sideways scroll, 44 px)', 'Print screen at 1280 and 390', 'browser', 'ws-partopts-shots',
        ['--no-packets', '--no-shots'], { parse: PARSE.partOpts, needFlags: ['no-shots'] }));
}

// lf-checks 2026-11-12 (lead: fold the lane opt-ins into the default path): ws-empty-band runs on every --skill with EB-VOCAB
// (--vocab-ink), EB-PAGE (--page-fill) and --margin 2 (a fix must clear 30 % by 2 points); flags the tree's script lacks are left out
// keys: the skills of this run. --margin 2 (headroom under the 30 % limit) holds NEW work; a skill in the empty-band pin
// was pinned at margin 0, so a run that touches a pinned skill keeps margin 0 and its pin stays the gate (lf-checks 2026-11-12)
function emptyBandDefaults(keys) {
    const f = scriptPath('ws-empty-band');
    const out = [];
    if (f && srcHas(f, 'vocab-ink')) out.push('--vocab-ink');
    if (f && srcHas(f, 'page-fill')) out.push('--page-fill');
    let pinned = [];
    try { pinned = JSON.parse(fs.readFileSync(path.join(ROOT, 'design/audit/baselines/empty-band.json'), 'utf8')).skills || []; } catch (e) { /* no pin */ }
    if (f && srcHas(f, 'margin') && !(keys || []).some((k) => pinned.includes(k))) out.push('--margin', '2');
    return out;
}

function buildPlan(ctx) {
    const rows = [];
    const add = (g) => { if (!rows.some((r) => r.id === g.id)) rows.push(g); };
    const skills = ctx.skills; // [{key, cat, id, preset, hosts}]
    if (ctx.template && ctx.templateScan) add(ctx.templateScan);
    if (skills.length) {
        const keys = skills.map((s) => s.key);
        const ids = [...new Set(skills.map((s) => s.id))];
        const cats = [...new Set(skills.map((s) => s.cat))];
        const scope = keys.length <= 3 ? keys.join(', ') : `${keys.length} skills${ctx.template ? ` (template ${ctx.template})` : ''}`;
        // ws-content-audit and ws-options-verify take bare ids (+ one --category): exact when the scope is one category,
        // otherwise they also check every other live skill that shares an id, which the row names.
        const catArg = cats.length === 1 ? ['--category', cats[0]] : [];
        const extras = cats.length === 1 ? [] : (ctx.live || []).filter((s) => ids.includes(s.id) && !keys.includes(s.key)).map((s) => s.key);
        const extraNote = extras.length ? `also audits ${extras.length} skill(s) of other categories that share an id (bare ids; --category takes one): ${listShort(extras, 4)}` : '';
        const nodeLintJson = path.join(ctx.logs, 'node-lint.json');
        // maths first (2026-12-31): the run stops here on FAIL, before a page is drawn
        add(gate('maths-first', 'ws-maths-first (thousands of problems a skill: every printed sum worked out again, choices, "within N", wrong answers, repeats)', scope, 'node', 'ws-maths-first', ['--skill', keys.join(',')], { missingMsg: 'ws-maths-first is not in this tree' }));
        add(gate('node-lint', 'ws-node-lint', scope, 'node', 'ws-node-lint', ['--skill', keys.join(','), '--json', nodeLintJson], { parse: PARSE.nodeLint, jsonOut: nodeLintJson, expect: { skills: keys.length } }));
        // COPY-LIGHT (owner rule 2026-11-13, CLAUDE.md "Fastest-implementation plan" 2-3): every --skill run says whether each skill
        // may take the narrow critic (an anchor in redesign-passed.js passed its template with its roles and hosts) - a report;
        // with --copy-light / --batch it is a gate (not eligible = FAIL, a batch off one passed template = FAIL) and writes the
        // page sample for the narrow / batch critic next to the logs. Every other gate of the plan still runs: nothing is skipped.
        const clArgs = ctx.batch.length ? ['--batch', ctx.batch.join(','), ...(keys.filter((k) => !ctx.batch.includes(k)).length ? ['--skill', keys.filter((k) => !ctx.batch.includes(k)).join(',')] : [])] : ['--skill', keys.join(',')];
        if (ctx.copyLight) clArgs.push('--require', '--sample-out', ctx.samplePath, ...(ctx.sampleCap ? ['--sample-cap', ctx.sampleCap] : []));
        add(gate('copy-light', `ws-copy-light (copy-light eligibility${ctx.copyLight ? `, ${ctx.batch.length ? 'batch' : 'required'}; sample ${rel(ctx.samplePath)}` : ': report'})`, scope, 'node', 'ws-copy-light', clArgs, { missingMsg: 'ws-copy-light is not in this tree' }));
        // (critic lf-tools r2 D1, the round-cap machine check) the copy-light DRAWING KEY is complete: for every registered sheet
        // template, a payload field that changes the rendered skeleton changes the key (corpus payloads, one field mutated at a time)
        add(gate('drawing-key', 'ws-drawing-key (every template: a skeleton change is a drawing-key change; critic lf-tools r2 D1)', 'every sheet template', 'node', 'ws-drawing-key', [], { missingMsg: 'ws-drawing-key is not in this tree' }));
        add(gate('providers', 'ws-providers-unit --skill', scope, 'node', 'ws-providers-unit', ['--skill', keys.join(',')], { parse: PARSE.providers, needFlags: ['skill'], expect: { skills: keys.length } }));
        // (lf-roles 2026-11-13, lead: the shared roles' node unit - KEYJOIN-ROLE, REVIEW-TITLE, MOD-ACROSS - on every skill run)
        add(gate('roles-unit', 'ws-roles-unit (shared page roles; NON-LIVE-ID: buildSheet refuses an id not in SKILLS)', 'shared roles', 'node', 'ws-roles-unit', [], { missingMsg: 'no tests/scripts/ws-roles-unit.mjs' }));
        // (lf-engine row cap, critic r1 F3: a capped template's rows are counted at the height they are drawn - ROWCAP-FILL)
        add(gate('rowcap-fill', 'ws-rowcap-fill (ROWCAP-FILL: capped rows counted at drawn + room)', 'the page engine', 'node', 'ws-rowcap-fill', [], { missingMsg: 'ws-rowcap-fill is not in this tree' }));
        // (lf-placevalue vocab deploy, lf-engine review of fbca1a582: a Mixed page's packing counts a page-opening shelf with its strip - MIX-PAGES)
        add(gate('mix-pages', 'ws-mix-pages (MIX-PAGES: a lead shelf the Mixed packing adds never prints a page of its own; MIX-DROP: a shelf that fits is never dropped)', 'the Mixed page engine', 'node', 'ws-mix-pages', [], { missingMsg: 'ws-mix-pages is not in this tree' }));
        // (lf-engine vocabfix item 2: a lesson part over two pages never leaves a page more white than the next page's first item needs)
        add(gate('lesson-fill', "ws-lesson-fill (LESSON-FILL: the lesson's Practice page never leaves room for the next page's item)", `${scope} lesson × M/L`, 'browser', 'ws-lesson-fill', ['--lessons', keys.join(',')], { missingMsg: 'ws-lesson-fill is not in this tree' }));
        // (lf-roles r16 F3, lead: a Guided continuation page's cells hold their content - CELL-FITS, two-step stories M / L)
        add(gate('guided-cellfit', 'ws-guided-cellfit (CELL-FITS: Guided pages 2+ hold their cells; GUIDED-HINT-LEAK box numbers; HINT-OVERMASK given numbers stay - HINT-UNIFORM waits on lf-algebra)', 'the Guided role', 'browser', 'ws-guided-cellfit', ['--only', 'CELL-FITS,HINT-LEAK,HINT-OVERMASK'], { missingMsg: 'ws-guided-cellfit is not in this tree' }));
        // (critics lf-roles r13 / r14 y2 and lf-engine-vocabfix-r1 m1: the run's own skills' Guided pages, pinned shrink-only)
        add(gate('guided-lines', 'ws-guided-cellfit --only LINE-ORPHAN,GUIDED-TAB (no Model worked line ends on a lone word; an unnumbered try keeps no tab-width indent)', `${scope} × guided × M/L × 2 seeds`, 'browser', 'ws-guided-cellfit', ['--only', 'LINE-ORPHAN,GUIDED-TAB', '--skills', keys.join(',')], { missingMsg: 'ws-guided-cellfit is not in this tree' }));
        // (lf-roles 2026-11-13, owner request: the teacher's page title - TITLE-IDENT no-option pages unchanged, TITLE-PLACE above /
        // below with no overlap, TITLE-LONG never shrinks / at most two lines / cut with a warning - on every role, M and L)
        add(gate('frame-title', 'ws-frame-title (the page-title option on every role and key: TITLE-IDENT, TITLE-PLACE, TITLE-LONG)', `${scope} × every role × M/L`, 'browser', 'ws-frame-title', ['--skills', keys.join(',')], { missingMsg: 'no tests/scripts/ws-frame-title.cjs' }));
        // (lf-roles 2026-11-13, lead: CAPACITY-NO-DROP - a page never prints fewer items than the pinned master page)
        add(gate('capacity-pin', 'ws-capacity-pin --check (items a page never fall against the pinned master page)', scope, 'browser', 'ws-capacity-pin', ['--check', '--skills', keys.join(','), ...(ctx.role ? ['--roles', ctx.role] : [])], { missingMsg: 'no tests/scripts/ws-capacity-pin.cjs' }));
        add(gate('content-audit', 'ws-content-audit --skill', scope, 'browser', 'ws-content-audit', ['--skill', ids.join(','), ...catArg], { parse: PARSE.contentAudit, note: extraNote, expect: { skills: keys.length } }));
        const ovJson = path.join(ctx.logs, 'options-verify.json');
        add(gate('options-verify', 'ws-options-verify --skill', scope, 'browser', 'ws-options-verify', ['--skill', ids.join(','), ...catArg, '--deadline', OV_DEADLINE, '--json', ovJson], { parse: PARSE.optionsVerify, jsonOut: ovJson, keys }));
        const presetTouch = skills.filter((s) => s.preset || s.hosts);
        if (presetTouch.length) add(gate('presets', 'ws-presets-unit', `${presetTouch.length} preset / host skill(s)`, 'browser', 'ws-presets-unit', []));
        // critic 2026-10-30 (WRM Y4 lessons F1, GATE-DRIFT): a skill, option or preset change can turn a site-lesson claim false;
        // every year's lessonfit runs on any skill scope (node, about a minute)
        // PSC-TITLE / PSC-INSTR / PSC-DEAL (lf-roles critic D2-D4): the run's skills' Pre-skill Check pages
        if (scriptPath('ws-psc-lint')) add(gate('psc-lint-skills', 'ws-psc-lint (PSC-TITLE, PSC-INSTR, PSC-STRIP1, PSC-TWIN(-MIX), PSC-DEAL on the run\'s skills, M / L, Forms A and B; PSC-LESSON on g3-oa8-two-step-wp)', scope, 'browser', 'ws-psc-lint', ['--skills', keys.join(',')], { missingMsg: 'ws-psc-lint is not in this tree' }));
        // the ONE shared empty-band check (lead 2026-11-08, LESSONS_LEARNED L25): every role the skill's signed card offers
        // at S / M / L, its option variants, and the screen hosts (card 1280 / 1366 / 820 / 1024, worksheet, quiz; owner 2026-11-13: no phone width), measured for
        // empty bands under / beside the ink and drawn height vs footprint; pinned counts in design/audit/baselines/empty-band.json
        add(gate('empty-band', 'ws-empty-band (every offered role x M/L + hosts: EB-BAND, EB-SIDE, EB-FOOT)', `${scope} × card roles × M/L + hosts`, 'browser', 'ws-empty-band', ['--skill', keys.join(','), ...emptyBandDefaults(keys)], { missingMsg: 'ws-empty-band is not in this tree' }));
        // STEPS-PANEL-EMPTY (lf-ops-steps, lead 2026-11-21: mult_2by1_column's lesson printed its "Steps:" band beside Guided
        // Practice EMPTY - the skill had no provider workedSteps): the run's skills' lessons, pupil + key, M / L
        // LESSON-ROLE-SET (lead A28, 2026-11-21): a lesson with pinned page roles prints exactly master's set (no new Model page)
        add(gate('lesson-pages-skills', 'ws-lesson-pages --skills (STEPS-PANEL-EMPTY: no lesson page prints a Steps panel with no step text; LESSON-ROLE-SET: pinned lessons print master\'s page roles)', `${scope} × lesson × M/L`, 'browser', 'ws-lesson-pages', ['--skills', keys.join(','), '--sizes', 'M,L', '--rules', 'STEPS-PANEL-EMPTY,LESSON-ROLE-SET'], { missingMsg: 'ws-lesson-pages is not in this tree', needFlags: ['skills'] }));
        // FIX-WORDS on every skill (folded from lf-placevalue's opt-in, lf-checks 2026-11-12): the error-analysis Fix-it frame
        // prints the frame's own words, never the answer's singular
        add(gate('fixit-words', 'ws-fixit-words (FIX-WORDS: the error-analysis Fix-it frame prints its own words)', scope, 'browser', 'ws-fixit-words', ['--skills', keys.join(',')], { missingMsg: 'ws-fixit-words is not in this tree' }));
        // ws-cell-checks on every --skill run (lf-checks 2026-11-13, critic eb-r3 D4: the cc-* rows were backtested but off the
        // path): the signed card's roles and option values at S/M/L; a skill no signed card lists is a no-op
        add(gate('cell-checks', 'ws-cell-checks --card --card-opts (OVERFLOW, TAGINK, KEYJOIN, SIZE-S, TITLE, LESSON-OPT)', scope, 'browser', 'ws-cell-checks', ['--skills', keys.join(','), '--card', '--card-opts'], { missingMsg: 'ws-cell-checks is not in this tree' }));
        // (lf-algebra after patterns critic r3: the lesson's chart panels and We Do rows are not a card role, so --card never drew them;
        // the A1 count-row overflow - backtest npr-lesson-train-oneline - is judged on the lesson pages too)
        add(gate('cell-checks-lesson', 'ws-cell-checks --roles lesson (OVERFLOW on the lesson chart panels and We Do rows)', scope, 'browser', 'ws-cell-checks', ['--skills', keys.join(','), '--roles', 'lesson', '--rules', 'OVERFLOW'], { missingMsg: 'ws-cell-checks is not in this tree' }));
        // (lf-roles 2026-11-14, lf-engine -roles critic r2 F5: no key prints the generator's raw JSON as an answer, any role)
        add(gate('key-json', 'ws-key-json (L-KEY: no raw JSON answer on any key or page, every role)', scope, 'browser', 'ws-key-json', ['--skills', keys.join(',')], { missingMsg: 'ws-key-json is not in this tree' }));
        // (lf-roles 2026-11-14, lf-ops critic-cbt-r2 E1: a True or False? equation stem must be true of the answer)
        add(gate('tof-stem', 'ws-tof-stem (TOF-STEM: a True or False? "a op b =" stem only over the one number it equals)', scope, 'browser', 'ws-tof-stem', ['--skills', keys.join(',')], { missingMsg: 'ws-tof-stem is not in this tree' }));
        // LDIV-JOIN (owner 2026-11-14, lf-ops: the long-division bracket was "disconnected"): the arc and the vinculum are ONE
        // stroke - no white at the outer corner, no step - on paper (M/L, pupil + key, the card roles) and on screen (1366, 820)
        const ldivKeys = keys.filter((k) => /^division:(long_div_2digit|div_facts|div_facts_long|divide|div_remainders)$/.test(k));
        if (ldivKeys.length) add(gate('ldiv-join', 'ws-ldiv-hug --join --raster (LDIV-JOIN: the bracket arc runs into the vinculum, gap <= 0.3 mm, no step; LDIV-JOIN-RASTER: no pixel > 80 in the bar at DSF 2 / 3; LDIV-SHAPE: the side bows <= 0.6 mm)', `${ldivKeys.length} bracket skill(s)`, 'browser', 'ws-ldiv-hug', ['--join', '--raster', '--shape', '--skills', ldivKeys.join(',')], { missingMsg: 'ws-ldiv-hug is not in this tree' }));
        // LDIV-ROOM (owner 2026-11-14: "a lot of white area to work with"): the long-division work grid fills a 4-a-page cell
        // (>= 80 % of its free height or the 2x cap, centred); 6 / 8 a page keep the floor row and stay inside the cell
        const roomKeys = keys.filter((k) => /^division:(long_div_2digit|divide)$/.test(k));
        if (roomKeys.length) add(gate('ldiv-room', 'ws-ldiv-hug --room (LDIV-ROOM: the work grid uses a 4-a-page cell, M/L)', `${roomKeys.length} work-grid skill(s)`, 'browser', 'ws-ldiv-hug', ['--room', '--skills', roomKeys.join(',')], { missingMsg: 'ws-ldiv-hug is not in this tree' }));
        // SCREEN-INK-SIZE (owner-caught 2026-11-13, div_facts arrays as thin strips of tiny dots): every screen host, the drawn
        // elements at least their print size, a drawing wide before tall
        // SOUND-ONCE (owner request 2026-11-14, "B, power-up"): the correct-answer sound plays exactly once on a correct answer
        // with Sound on, never on a wrong one, never with Sound off - card, worksheet and quiz at 1280 / 1024; SOUND-PLAN: the notes
        add(gate('correct-sound', 'ws-correct-sound (SOUND-PLAN, SOUND-ONCE: the power-up once on a correct answer, card / worksheet / quiz at 1280 / 1024)', scope, 'browser', 'ws-correct-sound', ['--skill', keys.join(',')], { missingMsg: 'ws-correct-sound is not in this tree' }));
        add(gate('screen-ink-size', 'ws-screen-ink-size (SIZE-INK, SIZE-REF, SIZE-WIDTH on card / worksheet / quiz at 820 / 1024 / 1280 / 1366)', scope, 'browser', 'ws-screen-ink-size', ['--skill', keys.join(',')], { missingMsg: 'ws-screen-ink-size is not in this tree' }));
        // (lf-algebra r10, lead rule after lf-algebra critic r2: precritic r9's "Clean for the critic" list named pages with an open
        // critic finding (F2, npr / fgr card + worksheet) and roles no page-fill lint ran on (G4 Reason It one item a page). The lane
        // status file's clean list may name only pages with no open finding of the latest critic and a print-lint row in the run.)
        add(gate('precritic-clean', 'ws-precritic-clean (the lane status clean list: no open critic finding, every claimed role page-fill linted)', scope, 'node', 'ws-precritic-clean', ['--skill', keys.join(',')], { missingMsg: 'ws-precritic-clean is not in this tree' }));
        // (lf-algebra r10, critic r2 G5 / G6 / G8: the patterns cells against the page - Fix-it letters printed in the item, the card's
        // feature tile size, the growing row two across at S; OK (n/a) for a skill outside the patterns card)
        add(gate('patterns-cells', 'ws-patterns-cells (LABEL-REF, TILE-CARD, ROW2-S, HINT-ON-TEST, STATE-PROGRESS, TRAIN-PARITY; vocab_grade_pictures Model: STATE-PROGRESS-MODEL, STEP-CASE)', scope, 'node', 'ws-patterns-cells', ['--skill', keys.join(',')], { missingMsg: 'ws-patterns-cells is not in this tree' }));
        // (lf-algebra after patterns critic r3 R3-1/2/3/6/7, lead ruling 2026-11-20: INSTR-SLOTS is general - a page's instruction
        // and Steps match its slots: KIND-UNNAMED, VERB-ABSENT, SCREEN-VERB, ONE-PLACE, SLOT-NAME; browser, --strict on the run's skills)
        add(gate('instr-slots', 'ws-instr-slots (INSTR-SLOTS: KIND-UNNAMED, VERB-ABSENT, SCREEN-VERB, ONE-PLACE, SLOT-NAME on 7 roles x M / L)', scope, 'browser', 'ws-instr-slots', ['--skills', keys.join(','), '--roles', 'independent,more-practice,guided,test,opener,pre-skill-check,lesson', '--strict'], { missingMsg: 'ws-instr-slots is not in this tree' }));
        // (lf-algebra two-step build 2026-11-13, owner rule "each finding a check before its fix": the two-step card's decisions
        // 2 / 4 / 5 / 6 - within N on every computed number, the answer no story number, both bars drawn and Step 2 carrying
        // the Step 1 answer, (Visual) differs from _plain, the middle question only on teaching cells; OK (n/a) off the card)
        add(gate('two-step', 'ws-two-step (WITHIN-N, ANS-STORY, BAR-DRAWN, VISUAL, HINT-L0, BAND-ALIAS, PART-FRAMES, PAGE-FRESH, BAND-BITES, STEP-FORM)', scope, 'node', 'ws-two-step', ['--skill', keys.join(',')], { missingMsg: 'ws-two-step is not in this tree' }));
        // (lf-algebra, lead ruling R1 2026-11-13: multi_step_word (Visual) practice pages hold the card's ruled capacity S 2 / M 1 / L 1
        // with no cell stretched past a 30 % band under its work; browser, OK (n/a) without multi_step_word)
        add(gate('two-step-print', 'ws-two-step --print (CAP-BAND: (Visual) capacity S 2 / M 1 / L 1, no 30 % band on independent / more-practice / test)', scope, 'browser', 'ws-two-step', ['--print', '--skill', keys.join(',')], { missingMsg: 'ws-two-step is not in this tree' }));
        // (lf-algebra r13, precritic two-step r12 EB-ROLE / lead ruling D: the Error analysis page composes on every two-step skill
        // at M / L - a wrong answer that does not fit the box made the role refuse two_step_add_then_div; browser, OK (n/a) off the card)
        add(gate('two-step-ea', 'ws-two-step --ea (EA-COMPOSES: Error analysis composes on every two-step skill at M / L)', scope, 'browser', 'ws-two-step', ['--ea', '--skill', keys.join(',')], { missingMsg: 'ws-two-step is not in this tree' }));
        // (owner 2026-11-14, two-step round 3b: a long-division frame left on a two-step step is one connected stroke - the bracket's top
        // end meets the bar within 0.3 mm at M / L, print and screen; lf-ops' LDIV-JOIN rule on word-work's ÷ frame; browser, OK (n/a) off ÷)
        add(gate('two-step-ldiv', 'ws-two-step --ldiv (LDIV-JOIN: the ÷ bracket meets its bar within 0.3 mm)', scope, 'browser', 'ws-two-step', ['--ldiv', '--skill', keys.join(',')], { missingMsg: 'ws-two-step is not in this tree' }));
        // (lead 2026-11-14 + STEP-FORM critic F1: two fact-sentence steps top-align, blocks and sentences within 1 mm; browser, OK (n/a) off the card)
        add(gate('two-step-align', 'ws-two-step --align (STEP-ALIGN: fact-pair step blocks and sentences top-align)', scope, 'browser', 'ws-two-step', ['--align', '--skill', keys.join(',')], { missingMsg: 'ws-two-step is not in this tree' }));
        // (STEP-FORM critic r3 F6: a two-step fact sentence never wraps on the worksheet / card at 820-1366; browser, OK (n/a) off the card)
        add(gate('two-step-screen-align', 'ws-two-step --screen-align (STEP-ALIGN-SCREEN: a fact sentence on one line on screen)', scope, 'browser', 'ws-two-step', ['--screen-align', '--skill', keys.join(',')], { missingMsg: 'ws-two-step is not in this tree' }));
        // (lf-roles critic r8b X2 / lead 2026-11-14: Guided page 1 of a two-step skill holds the Model and a try; exempt rows by ruling)
        add(gate('two-step-guided', 'ws-two-step --guided (GUIDED-MODEL-ALONE: the Model and a try share Guided page 1)', scope, 'browser', 'ws-two-step', ['--guided', '--skill', keys.join(',')], { missingMsg: 'ws-two-step is not in this tree' }));
        // (lf-algebra, lf-engine roles critic N4 "Mia needs 187 shells. He already has ..."; lead ruling A 2026-11-13: a story's
        // pronoun agrees with its name, P-WP-19 repeat the name; node, every template statically plus the --skill samples)
        add(gate('story-pronouns', 'ws-story-pronouns (STATIC-PRONOUN, PRONOUN-AGREE, PRONOUN-ONE, UNMAPPED)', scope, 'node', 'ws-story-pronouns', ['--skill', keys.join(',')], { missingMsg: 'ws-story-pronouns is not in this tree' }));
        add(gate('lessonfit', 'ws-lessonfit (WRM site lessons, every year)', 'site lessons Y1, Y4, Y6', 'node', 'ws-lessonfit', []));
        // The matrix takes its own browser slots (--slots: each print-lint process through /tmp/mq-browser-run.sh), so it
        // runs as a NODE gate, as ws-deploy-gates.sh runs it: wrapping it in the runner would hold a slot while its own
        // children wait for one. Its pin is the per-row design/audit/matrix/baseline.json.
        const cmJson = path.join(ctx.logs, 'coverage-matrix.json');
        const cm = ['--skills', keys.join(','), '--slots', '2', '--out', cmJson];
        if (fs.existsSync(MATRIX_BASE)) cm.splice(2, 0, '--baseline', rel(MATRIX_BASE));
        const matrix = gate('coverage-matrix', 'ws-coverage-matrix --skills', `${scope} × kinds × M/L`, 'node', 'ws-coverage-matrix', cm, { needFlags: ['skills', 'slots'], parse: PARSE.coverageMatrix, jsonOut: cmJson, keys });
        add(matrix);
        const dup = matrix.missing ? 'independent; until the coverage matrix' : "independent defaults; duplicates the matrix's single/defaults row";
        const pl = ['--source', 'kit', '--skills', keys.join(',')];
        if (fs.existsSync(PRINT_BASE)) pl.push('--baseline', rel(PRINT_BASE));
        add(gate('print-lint-kit', `ws-print-lint --source kit --size L (${dup})`, scope, 'browser', 'ws-print-lint', pl, { parse: PARSE.printLint, expect: { ids: keys } }));
        // M (LESSONS_LEARNED L1: "Size S ignored"; owner 2026-11-13: the print sizes are M and L, size S is dropped): its own
        // pin, print-lint.M.json. A skill missing from the pin runs without --baseline, so any finding there is red
        // (print-lint's rule: an unpinned document must be clean) and the row says how to pin it.
        for (const sz of ['M']) {
            const file = sizeBase(sz);
            const pinned = pinnedIds(file);
            const all = keys.every((k) => pinned.has(k));
            const a = ['--source', 'kit', '--size', sz, '--skills', keys.join(',')];
            if (all) a.push('--baseline', rel(file));
            const unp = keys.filter((k) => !pinned.has(k));
            add(gate(`print-lint-kit-${sz}`, `ws-print-lint --source kit --size ${sz} (${dup})`, scope, 'browser', 'ws-print-lint', a, { parse: PARSE.printLint, expect: { ids: keys }, note: all ? '' : `not pinned at ${sz}: ${listShort(unp)} (${rel(file)})` }));
        }
        // The lane skill's OWN lesson page at L and S (S1 critic r1 D2: H13 on the Warm-up and WRAP-OP sat on the pilot's own
        // lesson pages, N2 / N6 / N7, and the role sample never held them). Against the lesson pins (ids cat:skill#lesson); a
        // lesson page the pin does not hold must be clean. With --role lesson the keys join that role's sample instead.
        if (ctx.role !== 'lesson') {
            for (const sz of ['L', 'M']) {   // (owner 2026-11-13: M and L; a lesson asked for at S always printed at M)
                const file = sz === 'L' ? PRINT_BASE : sizeBase('M');
                const ids = keys.map((k) => `${k}#lesson`);
                const pinnedL = pinnedIds(file);
                const a = ['--source', 'kit', '--roles', 'lesson', ...(sz === 'M' ? ['--size', 'M'] : []), '--skills', keys.join(',')];
                if (fs.existsSync(file)) a.push('--baseline', rel(file));
                const unp = keys.filter((k) => !pinnedL.has(`${k}#lesson`));
                add(gate(`print-lint-lesson-${sz}`, `ws-print-lint --source kit --roles lesson --size ${sz} (the lane skills' own lesson pages: H13, WRAP-OP, ...)`, scope, 'browser', 'ws-print-lint', a, { parse: PARSE.printLint, expect: { ids }, note: unp.length ? `lesson page not pinned at ${sz}: ${listShort(unp)} (must be clean)` : '' }));
            }
        }
        // Lane D restart critic r1 R1-15: div_facts' written forms (divForm) on every page type they print on, at S and L
        // (the fraction's numerator sat in the L tab's keep-out on the Opener, Review and Reason It; the card's own gate
        // line listed only fact rows). One run per form and size, every fact-family role, against the size's pin.
        const divFormKeys = keys.filter((k) => /^division:div_facts/.test(k));
        // (lf-ops divarray r2, owner rule 2026-11-13: the div_facts support-aid page rules of critics r6 / r7 - EB-PAGE on Test and the
        // fade packet, EB-PAD, EB-COLS, EB-TESTEQ, EB-GAP, EB-FACTX - restored as ws-fact-pages after the deploy dropped them)
        // (lf-ops t15, owner 2026-11-14: "Tables to 15 x 15" on the x / ÷ fact drills and their presets - the band, the deal to 15 x 15
        // within the band, the 13-15 ticks only under it, the M / L pages fit at the fact size, the presets open the host at 225 - and
        // FORM-FIRST, the panel's "How it is written" and Support above the tick list)
        const t15Keys = keys.filter((k) => /^(multiplication:mult_facts|division:div_facts)(_15)?$/.test(k));
        if (t15Keys.length) add(gate('tables15', 'ws-tables15 (T15-BAND, T15-DEAL, T15-TICKS, T15-FIT, T15-PRESET, FORM-FIRST)', t15Keys.join(','), 'browser', 'ws-tables15', ['--skill', t15Keys.join(',')], { missingMsg: 'ws-tables15 is not in this tree' }));
        const factPageKeys = keys.filter((k) => k === 'division:div_facts');
        if (factPageKeys.length) add(gate('fact-pages', 'ws-fact-pages --page-only (div_facts support-aid page rules: EB-PAGE, EB-PAD, EB-COLS, EB-TESTEQ, EB-GAP, EB-FACTX)', factPageKeys.join(','), 'browser', 'ws-fact-pages',
            ['--skill', factPageKeys.join(','), '--page-only', '--hosts', 'none', '--no-baseline', '--rules', 'EB-PAGE,EB-PAD,EB-COLS,EB-TESTEQ,EB-GAP,EB-FACTX'], { missingMsg: 'no tests/scripts/ws-fact-pages.cjs' }));
        if (divFormKeys.length) {
            const DF_ROLES = 'fact-rows,independent,more-practice,test,fact-probe,mixed-practice,opener,guided,review,reason-it,true-false,stretch';
            for (const form of ['standard', 'long', 'fraction', 'vertical', 'mix']) {
                for (const sz of ['M', 'L']) {
                    const file = sz === 'L' ? PRINT_BASE : sizeBase('M');
                    const a = ['--source', 'kit', '--skills', divFormKeys.join(','), '--roles', DF_ROLES, '--size', sz, '--opts', JSON.stringify({ divForm: [form] })];
                    if (fs.existsSync(file)) a.push('--baseline', rel(file));
                    add(gate(`print-lint-divform-${form}-${sz}`, `ws-print-lint --source kit --roles (fact family) --size ${sz} --opts divForm=${form} (critic r1 R1-15: each written form on every page type)`, `${divFormKeys.join(',')} × divForm ${form} × ${sz}`, 'browser', 'ws-print-lint', a, { parse: PARSE.printLint }));
                }
            }
        }
        // The fact skills' pages WITH their supports at S (critic laned-restart R1-4, 2026-10-31: div_facts think / boxsign
        // ran a row 10.8 mm off the page and split cells across sheets while every supports-off gate was green; the
        // page-level PG-12 / PG-21 belongs in the table, not only ws-slot-clip's cell clip). Every support ticked
        // (--supports all), no pin: a finding here is red.
        const FACT_KEYS = new Set(['addition:add_facts', 'subtraction:sub_facts', 'multiplication:mult_facts', 'division:div_facts']);
        const factKeys = keys.filter((k) => FACT_KEYS.has(k));
        // Critic laned-restart r3 R3-1 (2026-10-31): the row ran Independent only, with every support on; div_facts' Test
        // centred each row's sign box + fact + support and moved the answer zone (SCC-T10). Now every role that carries
        // supports, and every support COMBINATION the fact skills offer: each single support and all of them.
        const SUP_ROLES = 'independent,more-practice,test,review';
        const FACT_SUPPORTS = {
            'addition:add_facts': ['touch', 'touchall', 'tile', 'frame', 'line', 'boxsign'],
            'subtraction:sub_facts': ['touch', 'touchall', 'tile', 'frame', 'line', 'boxsign'],
            'multiplication:mult_facts': ['touch', 'skip', 'array', 'boxsign'],
            'division:div_facts': ['touch', 'skip', 'array', 'think', 'boxsign'],
        };
        if (factKeys.length) {
            add(gate('print-lint-supports-M', `ws-print-lint --source kit --supports all --size M --roles ${SUP_ROLES} (fact skills with every support on: PG-12, PG-21, CL-40, SCC-T10)`, `${factKeys.join(', ')} × supports × ${SUP_ROLES}`, 'browser', 'ws-print-lint',
                ['--source', 'kit', '--supports', 'all', '--size', 'M', '--roles', SUP_ROLES, '--skills', factKeys.join(',')], { parse: PARSE.printLint, expect: { ids: factKeys } }));
            const singles = [...new Set(factKeys.flatMap((k) => FACT_SUPPORTS[k] || []))];
            for (const sup of singles) {
                const ks = factKeys.filter((k) => (FACT_SUPPORTS[k] || []).includes(sup));
                // --fill-roles runs PAGEFILL / the PG-23 orphan on review + test too (critic divarray r1 D2: a support page -
                // mult_facts Review S touch at the ruled 15 - left a 30 % blank strip under the grid that no gate measured)
                add(gate(`print-lint-supports-${sup}-M`, `ws-print-lint --source kit --supports ${sup} --size M --roles ${SUP_ROLES} --fill-roles ${SUP_ROLES} (critic r3 R3-1: each support alone, one fact x per section; D2: PAGEFILL on review/test)`, `${ks.join(', ')} × ${sup} × ${SUP_ROLES}`, 'browser', 'ws-print-lint',
                    ['--source', 'kit', '--supports', sup, '--size', 'M', '--roles', SUP_ROLES, '--fill-roles', SUP_ROLES, '--skills', ks.join(',')], { parse: PARSE.printLint, expect: { ids: ks } }));
            }
        }
        // The fact probe of every fact skill at S / M / L (Lane D restart critic r2 R2-3: the + - x probe's 20th fact spanned
        // the across block, and the ÷ probes at L re-laid cells 19-20 at 1.5 columns; L-DENSITY GRID-EVEN now reads every
        // kit grid). div_facts' forms run on the probe in the divForm gates above (fact-probe is in DF_ROLES).
        if (factKeys.length) {
            for (const sz of ['M', 'L']) {
                add(gate(`print-lint-probe-${sz}`, `ws-print-lint --source kit --roles fact-probe --size ${sz} --lints L-DENSITY (critic r2 R2-3: one cell width per probe grid)`, `${factKeys.join(', ')} × fact-probe × ${sz}`, 'browser', 'ws-print-lint',
                    ['--source', 'kit', '--roles', 'fact-probe', '--size', sz, '--lints', 'L-DENSITY', '--skills', factKeys.join(',')], { parse: PARSE.printLint }));
            }
        }
        // facts-print-fix (owner, 2026-11-05): the simple print of the owner's fact set - Mixed up as interleaved fact rows at
        // the In sections counts (MIXFACTS), a fallback that is exactly the In sections print (FALLBACK), drawn row rules of
        // one weight (ROWRULES), the sign-to-number gap and the digits' room in the cell (SIGNGAP), footers in words (FOOTER)
        if (factKeys.length) {
            add(gate('simple-print-facts', 'ws-simple-print --facts-print (MIXFACTS, FALLBACK, ROWRULES, SIGNGAP, FOOTER on the owner fact set at M/L)', `${factKeys.join(', ')} × simple print × M/L`, 'browser', 'ws-simple-print',
                ['--facts-print'], { needFlags: ['facts-print'] }));
        }
        // owner 2026-11-13 (size S dropped, fact sheets keep everything): 9- and 10-column fact sheets print at M with the
        // picked columns at the 16 pt rung, on the teacher print and the simple print (ws-fact-cols-m: FCM-COLS, FCM-PT, FCM-FIT)
        if (factKeys.length) add(gate('fact-cols-m', 'ws-fact-cols-m (9 / 10 picked columns at M: FCM-COLS, FCM-PT, FCM-FIT)', 'the four fact skills × 9 / 10 columns × M × teacher + simple print', 'browser', 'ws-fact-cols-m', [], { missingMsg: 'ws-fact-cols-m is not in this tree' }));
        // owner 2026-11-14 (lf-ops mixfacts): the Mixed facts print keeps ÷ in the shared rows (MIXED-ALL-OPS), and a bracket fact on
        // fact rows keeps a writing row over its bar (LDIV-FACT-ROOM)
        if (factKeys.length) add(gate('fact-mix', 'ws-fact-mix (MIXED-ALL-OPS: ÷ in the + − × rows; LDIV-FACT-ROOM: Hw over the bracket bar)', 'Mixed facts simple print × M/L × Columns 6/8/Auto; div_facts Long / Mix / Long + − × fact rows × M/L', 'browser', 'ws-fact-mix', [], { missingMsg: 'ws-fact-mix is not in this tree' }));
        // Visual-quality critic r1 (root cause of F3 / F4): ws-grade-render MEASURED a lesson cell overflowing its pad and a
        // 41 x 44 px phone-card input, but no --skill gate failed on either (print-lint's L-OVERFLOW reads rectangles past the
        // cell edge, never content run into the pad; no screen gate measured target size). --gate makes those measurements a
        // verdict: every overflow on the lane skills' lesson, test and independent pages at S, M and L, and every card-820 /
        // card-1024 target under 48 px (RUBRIC H6; owner 2026-11-13: no phone width, the tablets keep 48 px targets). The renders land in the log dir for the critic too.
        // Lane lf-ops critic r1 (check 2, speed-up 3; the lead, 2026-11-07: THE plan for every lane): a skill a SIGNED spec
        // card covers is rendered on every page role the card's §7a offers, not lesson / test / independent only (Reason It
        // OVERFLOW sat in the logs of all three r1 skills and nothing failed), one skill a run (speed-up 1: three skills x
        // nine roles hit the 10-minute limit). And ws-cell-checks (seconds a page, no PDF) checks those roles AND every
        // option value the card offers (each non-default value, and every value of a set option at once) on lesson,
        // independent, guided, test and review at S / M / L. Skills no card covers keep the fixed role list.
        const plans = cardPlans(keys);
        const carded = keys.filter((k) => plans[k] && plans[k].cards.length);
        // (every skill keeps the lesson / test / independent gate; a carded skill's other offered roles render in a gate of its own)
        add(gate('render-gate', 'ws-grade-render --gate (lesson / test / independent pages at M, L: no overflow; answer boxes >= 48 px on the practice card, online worksheet and quiz at 820 / 1024)', `${scope} × lesson, test, independent × M/L + screen hosts`, 'browser', 'ws-grade-render',
            ['--skills', keys.join(','), '--roles', 'lesson,test,independent', '--size', 'M,L', '--gate', '--out', path.join(ctx.logs, 'render-gate')], { needFlags: ['gate'], parse: PARSE.gradeRender, expectUnits: keys.length }));
        const BASE_ROLES = ['lesson', 'test', 'independent'];
        // LP-RASTER on ROLE pages (lf-checks queue 13; lf-algebra critic F3: the npr Scripted Model's Say band ran 6 mm past
        // its frame, clean on screen and in emulated print, cut in half in the printed PDF): the lane skills' tall-state roles
        // - Scripted Model and Guided, the pages that run nearest full - printed to a real PDF at S, M and L and rasterised
        // (RR-PAGES the plan's page count, RR-EDGE no ink at the paper's edge, RR-CLIP no clipped or covered text). Only
        // these two roles, to stay affordable (about 10 s a role and size a skill); --role R runs R on its sample at L.
        // (critic lf-engine-rowcap-s2 F1-F3: RR-BOX - every frame edge inked in print - on EVERY role whose rows the row cap holds)
        const RASTER_ROLES = 'scripted-model,guided,error-analysis,pre-skill-check,review,test,independent,mixed-practice,opener';
        add(gate('raster-fit', `ws-grade-render --raster-fit (${RASTER_ROLES} printed to PDF at M, L: RR-PAGES, RR-EDGE, RR-CLIP, RR-BOX)`, `${scope} × ${RASTER_ROLES} × M/L`, 'browser', 'ws-grade-render',
            ['--skills', keys.join(','), '--roles', RASTER_ROLES, '--size', 'M,L', '--no-screen', '--raster-fit', '--out', path.join(ctx.logs, 'raster-fit')], { needFlags: ['raster-fit'], parse: PARSE.gradeRender, expectUnits: keys.length }));
        // PAGEFILL on the roles whose rows the cap holds (critic lf-engine-rowcap-s2 F4 / F5): an empty strip over 20 % of the problem
        // area under the grid on Review, Test, Error Analysis or Opener, at M and L
        for (const sz of ['M', 'L']) add(gate(`print-lint-fill-${sz}`, `ws-print-lint --source kit --roles review,test,error-analysis,opener --fill-roles (same) --size ${sz} --lints L-DENSITY (PAGEFILL on the capped roles${sz === 'M' ? '; MIN-PT: Error Analysis text at least 10 pt' : ''})`, `${scope} × review, test, error-analysis, opener × ${sz}`, 'browser', 'ws-print-lint',
            ['--source', 'kit', '--roles', 'review,test,error-analysis,opener', '--fill-roles', 'review,test,error-analysis,opener', '--size', sz, '--lints', sz === 'M' ? 'L-DENSITY,MIN-PT' : 'L-DENSITY', ...(sz === 'M' ? ['--rules', 'MIN-PT'] : []), '--skills', keys.join(',')], { parse: PARSE.printLint }));
        // ROLE COVER (lf-ops critic cbt r2 root cause, lead 2026-11-14): print-lint, empty-band and raster-fit on EVERY role the
        // signed card offers (no card: every buildSheet role) at M and L, AND under every option value that changes the drawing
        // (tests/lib/ws-drawing-variants.mjs: another drawing vocabulary or size class, or a page option; one value a drawing).
        // E3 / E5 / E6 sat red in plain print-lint on roles no row rendered. ws-role-cover leaves out the units the rows above
        // already render (lint independent / lesson, band the card's roles, raster scripted-model / guided, all at defaults),
        // and is sharded (each shard one browser slot through the runner; the tools inside run in that slot).
        const rc = roleCoverPlan(keys, ctx.coverRoles);
        ctx.roleCover = rc;
        if (rc && rc.error) add(synthetic('role-cover', 'ws-role-cover (every offered role x M/L x drawing option values: lint, band, raster)', scope, { result: 'FAIL', findings: `cannot plan: ${rc.error}` }));
        else if (rc) {
            const ebArgs = emptyBandDefaults(keys).join(' ');
            for (let i = 1; i <= rc.n; i++) {
                const sh = rc.plan.shards[i - 1];
                add(gate(`role-cover-${i}`, `ws-role-cover shard ${i}/${rc.n} (every offered role x M/L x drawing option values: print-lint ${sh.units.lint}, empty-band ${sh.units.band}, raster-fit ${sh.units.raster} unit(s), est ${sh.estMin} min)`, `${scope} × ${rc.plan.skills.map((x) => `${x.roles} roles + ${x.variants.length} drawing variant(s)`).join('; ')} × M/L`, 'browser', 'ws-role-cover',
                    ['--skill', keys.join(','), '--shard', `${i}/${rc.n}`, ...(ctx.coverRoles ? ['--roles', ctx.coverRoles.join(',')] : []), '--out', path.join(ctx.logs, `role-cover-${i}`), ...(ebArgs ? ['--eb-args', ebArgs] : [])], { missingMsg: 'ws-role-cover is not in this tree' }));
            }
        }
        // (critic lf-ops r1 check 5, D-MP-13 / D-AG-8: two lane skills on one card print together as a SECTIONS sheet of 2
        // pages - page 1 held 2 items, 64 % empty - at S and L, every page filled, the last one at least half)
        if (carded.length >= 2) for (const sz of ['M', 'L']) {
            add(gate(`print-lint-sections-${sz}`, `ws-print-lint --source kit --kind sections --pages 2 --size ${sz} --lints L-DENSITY (critic lf-ops r1 check 5: PAGEFILL / PG-23 on a two-skill sheet)`, `${carded.join(' + ')} × sections × 2 pages × ${sz}`, 'browser', 'ws-print-lint',
                ['--source', 'kit', '--kind', 'sections', '--pages', '2', '--size', sz, '--lints', 'L-DENSITY', '--skills', carded.join(',')], { parse: PARSE.printLint }));
        }
        for (const k of carded) {
            const pl = plans[k], sid = k.split(':')[1];
            const more = pl.roles.filter((r) => !BASE_ROLES.includes(r));
            if (more.length) add(gate(`render-gate-${sid}`, `ws-grade-render --gate on every other role the signed card offers (${pl.cards.map((c) => path.basename(c, '.md')).join(', ')} §7a; critic lf-ops r1 check 2)`, `${k} × ${more.length} roles × M/L`, 'browser', 'ws-grade-render',
                ['--skills', k, '--roles', more.join(','), '--size', 'M,L', '--gate', '--no-screen', '--out', path.join(ctx.logs, `render-gate-${sid}`)], { needFlags: ['gate'], parse: PARSE.gradeRender, expectUnits: 1 }));
            // (critic divarray r2 D6: the Scripted Model with a support DRAWN - div_facts' landscape array on the 10s band, tables 2-5 -
            // ran its trace jots onto the cell rule at L; the card-role gate above renders the default, support-free page only)
            if (k === 'division:div_facts') add(gate('render-gate-div_facts-sm-array', 'ws-grade-render --gate on the Scripted Model with the array support (10s band, tables 2-5) at M, L (critic divarray r2 D6: overflow)', `${k} × scripted-model × array × M/L`, 'browser', 'ws-grade-render',
                ['--skills', k, '--roles', 'scripted-model', '--size', 'M,L', '--supports', 'array', '--opts', JSON.stringify({ band: 100, constant: [2, 3, 4, 5] }), '--gate', '--no-screen', '--out', path.join(ctx.logs, 'render-gate-div_facts-sm-array')], { needFlags: ['gate'], parse: PARSE.gradeRender, expectUnits: 1 }));
            add(gate(`cell-checks-${sid}`, 'ws-cell-checks --card --card-opts (every card role x M/L and every offered option value: overflow, tag over answer, one answer a key slot, Size S; critic lf-ops r1 checks 2, 4, 8, 9)', `${k} × ${pl.roles.length} roles + ${pl.variants.length} option values × M/L`, 'browser', 'ws-cell-checks',
                ['--skills', k, '--card', '--card-opts'], { needFlags: ['card-opts'], expect: { mention: [k] }, missingMsg: 'ws-cell-checks is not in this tree' }));
        }
        const ssFile = scriptPath('ws-screen-slots');
        const ss = ['--skills', keys.join(',')];
        if (ssFile && srcHas(ssFile, 'baseline') && fs.existsSync(SLOTS_BASE)) ss.push('--baseline', rel(SLOTS_BASE));
        if (ssFile && srcHas(ssFile, 'json')) ss.push('--json', path.join(ctx.logs, 'screen-slots.json'));
        // --uniform (Lane D restart critic r1 R1-16): one digit size per worksheet, equal paper cells per row of cards
        if (ssFile && srcHas(ssFile, 'uniform')) ss.push('--uniform');
        // SCREEN-DIGIT on every skill (lead 2026-11-13: lf-ops and lf-algebra critics found sub-floor screen digits the default
        // plan missed; was lf-placevalue's opt-in): 56 / 56 / 48 / 48 px at 1280 / 1366 / 820 / 1024 (owner 2026-11-13: no phone
        // width; 1366 takes the 1280 floor, 1024 the 820 floor). A red goes to the owning lane, never a pin.
        if (ssFile && srcHas(ssFile, 'screen-digit')) ss.push('--screen-digit');
        add(gate('screen-slots', `ws-screen-slots --skills${ss.includes('--screen-digit') ? ' --screen-digit' : ''}`, scope, 'browser', 'ws-screen-slots', ss, { parse: PARSE.screenSlots, needFlags: ['skills'], expect: { skills: keys.length, hosts: 4 } }));
        add(gate('screen-answer', 'ws-screen-answer --skills', scope, 'browser', 'ws-screen-answer', ['--skills', keys.join(',')], { needFlags: ['skills'], expect: { mention: keys } }));
        // lf-ops div_facts screen critic r1 D1-D4: the screen supports are paper's (structure, cue size, one place a worksheet)
        add(gate('screen-support-eq', 'ws-screen-support-eq --skills (SCREEN-SUPPORT-EQ, SCREEN-CUE-SIZE, SCREEN-SUPPORT-PLACE, ARRAY-ORIENT, ARRAY-DOT-MIN, ARRAY-CAPTION, SCREEN-ANSWER-PLACE)', scope, 'browser', 'ws-screen-support-eq', ['--skills', keys.join(',')], { parse: PARSE.screenSupportEq, needFlags: ['skills'], expect: { mention: keys }, missingMsg: 'ws-screen-support-eq is not in this tree' }));
        // (lf-hosts 2026-11-13) the screen grades a word-work story's letter equation / estimate exactly as its paper key does
        if (skills.some((sk) => /^algebra:(multi_step_word(_plain)?|two_step_\w+)$/.test(sk.key))) {
            const ww = keys.filter((k) => /^algebra:(multi_step_word(_plain)?|two_step_\w+)$/.test(k));
            // (and the screen-support-eq row agrees with its tool's own verdict line on them: ws-gate-agree)
            add(gate('gate-agree', 'ws-gate-agree screen-support-eq (the precritic row = the tool\'s own verdict line)', ww.length <= 3 ? ww.join(', ') : `${ww.length} word-work skills`, 'node', 'ws-gate-agree', ['--gate', 'screen-support-eq', '--skills', ww.join(',')], { missingMsg: 'no tests/scripts/ws-gate-agree.mjs' }));
            add(gate('screen-grade', 'ws-screen-grade (screen verdict = paper key verdict: right, wrong, equivalent, every graded part)', ww.length <= 3 ? ww.join(', ') : `${ww.length} word-work skills`, 'browser', 'ws-screen-grade', ['--skills', ww.join(','), '--n', '20'], { expect: { mention: ww }, missingMsg: 'no tests/scripts/ws-screen-grade.cjs' }));
        }
        // --baseline only when a pin exists (none yet: then it runs plain, and any failure is red)
        const cbFile = scriptPath('ws-chromebook-fit');
        const cb = ['--skills', keys.join(',')];
        if (cbFile && srcHas(cbFile, 'baseline') && fs.existsSync(FIT_BASE)) cb.push('--baseline', rel(FIT_BASE));
        add(gate('chromebook-fit', `ws-chromebook-fit --skills${cb.includes('--baseline') ? ' --baseline' : ''}`, scope, 'browser', 'ws-chromebook-fit', cb, { needFlags: ['skills'], expect: { mention: keys } }));
        add(gate('code-snapshot', 'ws-code-snapshot', 'all share codes', 'node', 'ws-code-snapshot', []));
        add(gate('boot-smoke', 'ws-boot-smoke', 'app boot', 'browser', 'ws-boot-smoke', []));
        // ---- the pilot-su-c critic r1 lessons (2026-10-23). The sibling comparison and the slot / clip rows read the
        // matrix's run file, so they run after it (a node gate each: both take their own browser slots); the slot / clip
        // row runs after the comparison, so the siblings' matrix run is measured once and read from its cache.
        const scJson = path.join(ctx.logs, 'sibling-compare.json');
        const sc = gate('sibling-compare', 'ws-sibling-compare (rule 0b: every printed row with findings vs the paired approved siblings)', `${scope}: matrix rows with findings`, 'node', 'ws-sibling-compare', ['--run', cmJson, '--skills', keys.join(','), '--run-siblings', '--json', scJson], { parse: PARSE.siblingCompare, jsonOut: scJson, keys, missingMsg: 'ws-sibling-compare is not in this tree' });
        sc.after = 'coverage-matrix';
        if (matrix.missing && !sc.missing) sc.missing = `needs the coverage matrix's run file (${matrix.missing})`;
        add(sc);
        const clJson = path.join(ctx.logs, 'slot-clip.json');
        const cl = gate('slot-clip', 'ws-slot-clip (SLOT L-ANSAREA + CLIP L-OVERFLOW on every matrix row + test / more-practice / supports-on pages, box width, head overlap)', `${scope} × matrix rows × M/L + extras at M`, 'node', 'ws-slot-clip', ['--run', cmJson, '--skills', keys.join(','), '--run-siblings', '--slots', '2', '--json', clJson], { parse: PARSE.slotClip, jsonOut: clJson, keys });
        cl.after = 'sibling-compare';
        if (matrix.missing && !cl.missing) cl.missing = `needs the coverage matrix's run file (${matrix.missing})`;
        add(cl);
        // lf-hosts critic r1 F1: the online worksheet's layout ratchet against master (columns, card heights, answer places,
        // numerals); a fixed 5-skill sample, so it is planned once per --skill run whatever the lane's skills
        add(gate('worksheet-reflow', 'ws-worksheet-reflow (WS-REFLOW / WS-DIGIT: the online worksheet holds master\'s columns, card heights and numerals)', 'worksheet sample × 820 / 1024 / 1280 / 1366', 'browser', 'ws-worksheet-reflow', [], { missingMsg: 'ws-worksheet-reflow is not in this tree' }));
        // (TWIN-FIT-RESET, lf-algebra for lf-hosts 2026-11-20: a twin fitted narrow and then wide returns to its own --mq-k2)
        add(gate('twin-fit-reset', 'ws-twin-fit-reset (TWIN-FIT-RESET: a worksheet twin narrowed and widened again is not left shrunk)', 'number_patterns_rule worksheet @1024', 'browser', 'ws-twin-fit-reset', [], { missingMsg: 'ws-twin-fit-reset is not in this tree' }));
        // (FIT-FLOOR / FIT-RESET, lf-hosts 2026-11-20: the host twin fit never crosses the 29 px digit floor, no sideways scroll, a resize
        // refits from the drawing's own size; a fixed twin-drawn sample on card / worksheet / quiz)
        add(gate('fit-floor', 'ws-fit-floor (FIT-FLOOR / FIT-RESET: the host twin fit keeps digits >= 29 px and refits on a new width)', 'twin sample x card / worksheet / quiz x 820 / 1024 / 1280 / 1366', 'browser', 'ws-fit-floor', [], { missingMsg: 'ws-fit-floor is not in this tree' }));
        // lf-hosts skip (owner request 2026-11-19): Skip on the practice card, online worksheet, quiz and MAP test - the button,
        // the count, never wrong, the end-of-run return pass (same item, scored once), "skipped" in the teacher's results, the
        // teacher's off; a fixed mult_facts run, planned once per --skill run, at the widths of tests/lib/ws-screen-widths.cjs
        add(gate('skip', 'ws-skip (SKIP-RETURN / SKIP-NOT-WRONG / SKIP-BTN / SKIP-COUNT / SKIP-RESULTS / SKIP-OFF: card, worksheet, quiz, MAP)', 'card, worksheet, quiz, MAP × 820 / 1024 / 1280 / 1366', 'browser', 'ws-skip', [], { missingMsg: 'ws-skip is not in this tree' }));
        // lf-hosts skip critic r2 F3/F4 (lead-routed): a keyboard-finished practice run ends ONCE (one end screen, one session
        // row, score = correct / total) and infinite-practice Finish counts only answered items; a fixed run at 1280
        add(gate('end-run', 'ws-end-run (END-ONCE / END-INF: typed + Enter practice run of mult_facts and sub_word_problems ends once; Finish counts answered items)', 'practice card × 1280', 'browser', 'ws-end-run', [], { missingMsg: 'ws-end-run is not in this tree' }));
        add(gate('phone-card', 'ws-phone-card (the screen card check: practice card, worksheet and quiz at 820 / 1024 / 1280 / 1366 px: clip, first-box focus, 48 px answer boxes, real taps, focus ring, cell read)', `${scope} × 820x1180, 1024x768, 1280x900, 1366x768`, 'browser', 'ws-phone-card', ['--skills', keys.join(',')], { expect: { mention: keys } }));
        // lf-partopts (lf-algebra F8/G11, 2026-11-13): the Options panel's live sample at 1280, 1366, 1024 and 820 px, the lane's skills
        // only (≈ 2 s a skill a width; one browser, inside this row's slot). A skill with no options panel is skipped by
        // name (--skip-no-panel); a scope with none is N/A. The full 725 x 2 sweep is ws-deploy-gates session 4.
        add(gate('options-shots', 'ws-options-shots (Options panel sample at 1280 / 1366 / 1024 / 820 / 1280x720 px and after an option change: inside its frame and unclipped, whole across its parts, inked, HTML and SVG text >= 9 px, answer choices one lettered part, no sentence twice, panel controls and summary reachable, no page error)', `${scope} × 1280, 1366, 1024, 820 px`, 'browser', 'ws-options-shots', ['--skill', keys.join(','), '--skip-no-panel', '--workers', '1'], { needFlags: ['skip-no-panel'], parse: PARSE.optionsShots, keys, expect: { skills: keys.length, widths: [1280, 1366, 1024, 820] } }));
        const sk = keys.flatMap((k) => ['--skill', k]);
        add(gate('card-rulings', 'ws-card-rulings --check rulings (spec card numeric rulings, 300 items)', scope, 'node', 'ws-card-rulings', [...sk, '--check', 'rulings'], { parse: PARSE.cardRulings }));
        add(gate('card-not-offered', 'ws-card-rulings --check offered (panel offers nothing the card bans)', scope, 'node', 'ws-card-rulings', [...sk, '--check', 'offered'], { parse: PARSE.cardRulings }));
        // ---- lead ruling 2026-11-13 (chart_120): an option value a card hides ON A ROLE (§7a `roles`) is never dealt there
        // (ws-role-hidden: the role's page with the value is byte-identical to its page with the default), and a misconception
        // a card re-scopes to TEXT (`textOnly`) reaches the screen card and Reason It and never sits in a chart square
        // (ws-text-misconception). No card decision for the scope: N/A.
        add(gate('role-hidden', 'ws-role-hidden (an option value the card hides on a role is never dealt on that role)', `${scope} × hidden roles × L`, 'browser', 'ws-role-hidden', ['--skills', keys.join(',')], { missingMsg: 'ws-role-hidden is not in this tree', parse: (g, out, code) => {
            const m = /^ws-role-hidden: (OK|FAIL|INCOMPLETE|NO-DECISIONS)\b ?-? ?(.*)$/m.exec(out);
            if (!m) return unparsed('no "ws-role-hidden: OK|FAIL|INCOMPLETE|NO-DECISIONS" line', out);
            const det = out.split('\n').filter((l) => /^ {2}(FAIL|INCOMPLETE)/.test(l)).slice(0, 10).map((l) => l.trim());
            if (m[1] === 'NO-DECISIONS' && code === 4) return { result: 'N/A', findings: m[2].slice(0, 200), detail: [], explainsExit: true };
            if (m[1] === 'OK' && code === 0) return { result: 'PASS', findings: m[2].slice(0, 200), detail: [], explainsExit: false };
            return { result: m[1] === 'INCOMPLETE' ? 'INCOMPLETE' : 'FAIL', findings: m[2].slice(0, 200), detail: det, explainsExit: true };
        } }));
        // ---- lead ruling 2026-11-20 (lf-builds chart blanks): at band 120 the gaps value "A run along one row" is not offered
        // (ws-chart-offer: OFFER + the host's honest help NOTE). Node only; on the path whenever a chart skill is in scope.
        if (keys.some((k) => /^composing:(hundreds_chart_fill|chart_to_120)$/.test(k))) add(gate('chart-offer', 'ws-chart-offer (band 120 offers no gaps="row"; the host help says so)', 'composing:chart_to_120 + host help', 'node', 'ws-chart-offer', [], { missingMsg: 'ws-chart-offer is not in this tree' }));
        // (2026-12-31, printed faults: a multiplication chart stays in its A / B panel on Reason It, one panel right; a tape's two
        // parts make ONE bar under a whole bracket, each label inside its part)
        if (keys.some((k) => /^multiplication:mult_chart/.test(k))) add(gate('chart-reason', 'ws-chart-reason (CHART-FITS, CHART-PAIR, CHART-TWO: the chart on a Reason It page, every task and chart size)', 'multiplication charts × reason-it × M/L × 2 seeds + option values', 'browser', 'ws-chart-reason', ['--skill', keys.join(',')], { missingMsg: 'ws-chart-reason is not in this tree' }));
        if (keys.some((k) => /^multiplication:mult_chart/.test(k))) add(gate('chart-fixit', 'ws-chart-fixit (FIX-FITS, FIX-FEW, SPLIT-FAST: the chart on an Error Analysis page, every task and chart size)', 'multiplication charts × error-analysis × M/L + option values', 'browser', 'ws-chart-fixit', ['--skill', keys.join(',')], { missingMsg: 'ws-chart-fixit is not in this tree' }));
        if (keys.includes('algebra:tape_diagram')) add(gate('tape-diagram', 'ws-tape-diagram (TAPE-LABEL-INSIDE, TAPE-ONE-BAR)', 'algebra:tape_diagram × independent, mixed practice × M/L × 24 seeds + screen 342 / 760 px', 'browser', 'ws-tape-diagram', ['--skill', keys.join(',')], { missingMsg: 'ws-tape-diagram is not in this tree' }));
        add(gate('text-misconception', 'ws-text-misconception (a text-only misconception reaches the screen card and Reason It; no chart square holds more digits than its window)', `${scope} × reason-it, error-analysis, true-false × M/L`, 'browser', 'ws-text-misconception', ['--skills', keys.join(',')], { missingMsg: 'ws-text-misconception is not in this tree' }));
        // ---- lf-roles critic r8b on chart_120 (D5, n5): no Guided try shows the Model's own picture (GUIDED-MODEL-ECHO), and
        // a page's Score equals the answer places of its scored cells (SCORE-SLOTS; chartwindow, the template that scores slots)
        // (chart_120 critic r1, 2026-11-13: + TF-FALSE, EA-PATTERN, STRIP-NUMBERS, SCORE-SLOTS on every scored role, and
        // CROSS-GIVEAWAY over the chart's band x grid values - `--variants`)
        add(gate('guided-echo', 'ws-guided-echo (GUIDED-MODEL-ECHO: no try repeats the Model; SCORE-SLOTS: Score = answer places on every scored role; TF-FALSE; EA-PATTERN; CROSS-GIVEAWAY incl. the screen worksheet / quiz deals; STRIP-NUMBERS; MODEL-STATE-MARKS; SAY-AGREE)', `${scope} × guided + scored roles + scripted model × M/L × 6 seeds + band x grid values + 20 screen deals`, 'browser', 'ws-guided-echo', ['--skills', keys.join(','), '--seeds', '6', '--variants'], { missingMsg: 'ws-guided-echo is not in this tree' }));
        // ---- lf-algebra critic r1 (2026-12-31): the mixed-number partition's pages (MN1-MN8, D1-D13), three skills only
        if (keys.some((k) => /^fractions:(mixed_numbers_intro|write_mixed_from_parts|name_mixed_from_model)$/.test(k))) add(gate('mixed-page', 'ws-mixed-page (WHOLE-BOX, BOXED-ANSWER, PAGE-HOLDS, TEACH-BARS, STRETCH-COUNT / -TABLE, FRACTION-ONCE, WHOLE-VARY, TAG-OVER, EA-TWO, EA-FIX, TITLE-FORM, WARM-DIFFER, PANELS, LABEL-PT, HINT-P1, CHECK-SEEN)', `${scope} × 10 roles × M/L × 5 seeds + option values + card 1280`, 'browser', 'ws-mixed-page', ['--skill', keys.join(',')], { missingMsg: 'ws-mixed-page is not in this tree' }));
        if (keys.some((k) => /^(fractions:(mixed_numbers_intro|write_mixed_from_parts|name_mixed_from_model)|multiplication:(multiply_three_numbers|mult_three_\w+))$/.test(k))) add(gate('page-rules', 'ws-page-rules (FOOT-RULE, HEAD-CLEAR, CHECK-FOOT, EXAMPLE-SHOWN: the printed page)', `${scope} × 7 roles × M/L`, 'browser', 'ws-page-rules', ['--skill', keys.join(',')], { missingMsg: 'ws-page-rules is not in this tree' }));
        // ---- lane S1 (2026-10-24): dealer uniformity, and the lesson-data / option-help / wrong-answer-fit node rules
        add(gate('dealer-uniform', 'ws-dealer-uniform (120 seeded items: digits and values even, page caps, no pinned case position)', scope, 'node', 'ws-dealer-uniform', ['--skill', keys.join(',')], { parse: PARSE.dealerUniform, keys }));
        // ---- the visual-quality lane (2026-10-31, design/audit/VISUAL_QUALITY.md §4.2): the visual CHOICE rules VQ-REP,
        // VQ-ONEANSWER, VQ-LIVE, VQ-TITLE, VQ-NOLEGACY (node, seeded); pins in tests/fixtures/precritic/vq-baseline.json
        // (shrink-only). A pinned finding is PASS (baseline); any other finding, or a skill missing from the output, is FAIL.
        add(gate('visual-quality', 'ws-visual-quality (VQ-REP relation drawn, VQ-ONEANSWER one answer place, VQ-LIVE no dead part, VQ-TITLE a sentence, VQ-NOLEGACY kit cell)', scope, 'node', 'ws-visual-quality', ['--skill', keys.join(',')], { parse: PARSE.visualQuality, keys, expect: { mention: keys } }));
        // ---- HINT-NO-BLANK (lf-placevalue 2026-11-20; first found on placevalue:digit_value_unit_form, ws-unit-form-bank check 5):
        // the screen help - "Here is how" steps, the Say line, the hint, the Show Solution steps - never shows an unfilled blank
        add(gate('hint-no-blank', 'ws-hint-no-blank (HINT-NO-BLANK: no "___" / {n} / gap "?" in the screen help: worked steps, Say line, hint, solution; HELP-EMPTY pinned)', `${scope} × 4 seeds`, 'browser', 'ws-hint-no-blank', ['--skill', keys.join(',')], { missingMsg: 'ws-hint-no-blank is not in this tree' }));
        // ---- SOL-TEXT (lf-placevalue 2026-11-20; HINT-NO-BLANK r3 R3-3 / R3-4): the Show Solution popup prints readable text:
        // no "[object" / undefined / NaN (SOL-OBJECT), and its "Problem:" line restates the question (SOL-PROBLEM)
        add(gate('solution-text', 'ws-solution-text (SOL-OBJECT: no [object / undefined / NaN in Show Solution; SOL-PROBLEM: the Problem line restates the question, no "? + ___"; SOL-DROPPED: broken branch lines the wrapper repairs, pinned)', `${scope} × 4 seeds`, 'browser', 'ws-solution-text', ['--skill', keys.join(',')], { missingMsg: 'ws-solution-text is not in this tree' }));
        // ---- lane lf-algebra (2026-12-31, critic round 1 D1-D13): the item rules of "multiply three numbers" and its two presets
        // (turn line only when it helps, no set twice on a page, products inside the band, two ways with different first products,
        // the bracket on the easier / known pair, wrong work and open problems inside the skill). Default parse: its last line.
        if (keys.some((k) => /^multiplication:(multiply_three_numbers|mult_three_(two_ways|missing_factor))$/.test(k))) {
            add(gate('mult-three-unit', 'ws-mult-three-unit (multiply three numbers: item guards, bracket, words, warm-up, stretch)', scope, 'node', 'ws-mult-three-unit', ['--skills', keys.filter((k) => /^multiplication:(multiply_three_numbers|mult_three_(two_ways|missing_factor))$/.test(k)).join(',')]));
        }
        // ---- lane lf-vocab (2026-11-07; design/cards/vocabulary): the picture vocabulary rules V1-V7 (every word drawn, one
        // right answer an item, no word twice on a page, every lesson set splits into two clash-free trios) whenever a picture
        // vocabulary skill is in scope. Default parse: its last "ws-vocab-unit: OK|FAIL" line and its exit code.
        if (keys.some((k) => /^vocabulary:vocab_(grade_pictures|pick3_words)$/.test(k))) {
            add(gate('vocab-unit', 'ws-vocab-unit (picture vocabulary: every word drawn, one right answer, no word twice on a page, sets split into trios)', scope, 'node', 'ws-vocab-unit', []));
            // (lf-vocab r5, critic r3: the checks only a browser measures - the per-word Score on every offered role (V11R), the
            // 1 picture, 3 words Guided rows equal at S, M and L (V18), and one fixed worksheet-1280 tile layout per template (V19))
            add(gate('vocab-unit-browser', 'ws-vocab-unit --browser (Score per word on every role, Guided rows equal at M/L, worksheet tiles one layout, EA cell at S <= 0.9 x L)', scope, 'browser', 'ws-vocab-unit', ['--browser']));
            // (lf-vocab r8, owner O-1: the next answer box is the switch's blue ring on the card, the worksheet and the quiz; the
            // switch flips it back to yellow; a wrong box stays red; reduced motion is static)
            add(gate('next-box', 'ws-next-box (O-1: the next box is the --mq-next-color ring on card / worksheet / quiz, one switch, wrong stays red)', 'card-820, worksheet-1280, quiz-1280', 'browser', 'ws-next-box', [], { missingMsg: 'ws-next-box is not in this tree' }));
            // (lf-vocab r6, critic r4 #1: the empty band measured AS THE CRITIC DOES - an empty answer slot is not ink, the longest
            // blank run between the cell's rules - for the two picture vocabulary skills only; other lanes keep the default)
            {
                const vks = keys.filter((k) => /^vocabulary:vocab_(grade_pictures|pick3_words)$/.test(k));
                add(gate('empty-band-critic', 'ws-empty-band --slot-ink off (the critic\'s band: empty slots are not ink, longest blank run)', vks.join(', '), 'browser', 'ws-empty-band', ['--skill', vks.join(','), '--slot-ink', 'off'], { missingMsg: 'ws-empty-band is not in this tree' }));
            }
            // the card's OTHER offered roles at S / M / L (lf-vocab critic-r3 render: Match 3 GUIDED at S overflowed while the
            // render gate above drew only lesson / test / independent; LESSONS_LEARNED lf-vocab last row)
            const vk = keys.filter((k) => /^vocabulary:vocab_(grade_pictures|pick3_words)$/.test(k));
            add(gate('vocab-roles-render', 'ws-grade-render --gate on the card\'s other offered roles (guided, more-practice, error-analysis) at M, L', scope, 'browser', 'ws-grade-render',
                ['--skills', vk.join(','), '--roles', 'guided,more-practice,error-analysis', '--size', 'M,L', '--gate', '--no-screen', '--out', path.join(ctx.logs, 'vocab-roles-render')]));
        }
        const s1Json = path.join(ctx.logs, 'node-lint-s1.json');
        add(gate('node-lint-s1', 'ws-node-lint --rules LESSON-DATA,OPTION-HELP,WRONG-FITS,PRE-QUADRANTS,ROLE-SCOPE,CHART-PANELS (lesson data, option help names only offered values, wrongAnswer fits its slot, a hand-named Pre-skill check fills >= 3 quadrants, a page-typed option stays off on other roles, one chart panel a worked step)', scope, 'node', 'ws-node-lint', ['--skill', keys.join(','), '--rules', 'LESSON-DATA,OPTION-HELP,WRONG-FITS,PRE-QUADRANTS,ROLE-SCOPE,CHART-PANELS', '--baseline', 'tests/fixtures/precritic/node-lint-s1.baseline.json', '--json', s1Json], { parse: PARSE.nodeLint, jsonOut: s1Json, expect: { skills: keys.length }, needFlags: ['rules'], missingMsg: 'ws-node-lint is not in this tree' }));
        // W0-B2 (lane S1): the spec card that covers these skills is signed, its rulings / notOffered / decisions are as
        // signed, and it decides every option value, role and screen host the repo offers today (ws-spec-card
        // --check-signed --skill). No card covers them (exit 4): N/A. An UNSIGNED card (exit 5, "needs owner signature";
        // a draft's other problems are listed) is INCOMPLETE, never PASS: the lane may run and the critic may grade, a
        // --strict run fails. A SIGNED card that fails (an undecided line, a weakened ruling, a hand edit, a stale rule): FAIL.
        add(gate('spec-card-signed', 'ws-spec-card --check-signed --skill (card signed; every host, role and option value decided)', scope, 'node', 'ws-spec-card', ['--check-signed', '--skill', keys.join(',')], { parse: (g, out, code) => {
            const m = /^ws-spec-card: (OK|FAIL|NO-CARD) — (.*)$/m.exec(out);
            if (!m) return unparsed('no "ws-spec-card: OK|FAIL|NO-CARD" line', out);
            const det = out.split('\n').filter((l) => /^(FAIL|UNSIGNED) /.test(l)).slice(0, 10);
            // S1 critic r1 N4: design/cards/README.md says "a build starts only after the owner has signed its card" - a
            // rule for NEW builds; families approved before cards existed have none, so NO-CARD stays N/A (--strict
            // accepts it) and the row says so in words, so a lane building a new family sees it has no card.
            if (m[1] === 'NO-CARD' && code === 4) return { result: 'N/A', findings: `no spec card covers ${listShort(keys, 4)} (${m[2].slice(0, 120)}); a NEW family's build needs a signed card first (design/cards/README.md), an approved pre-card family has none`, detail: [], explainsExit: true };
            if (m[1] === 'FAIL' && code === 5) return { result: 'INCOMPLETE (unsigned card)', findings: m[2], detail: det, explainsExit: true };
            if (m[1] === 'OK' && code === 0) return { result: 'PASS', findings: m[2].slice(0, 200), detail: [], explainsExit: false };
            return { result: 'FAIL', findings: m[2].slice(0, 200), detail: det, explainsExit: code === 1 };
        } }));
        // B7: every offered APPEARANCE value of the touched skills printed at S and L through ws-print-lint, against the
        // skill's default page (pilot-su-c critic r2 N4: "Across" kept its promise and broke the page). A browser gate:
        // print-lint runs inside the slot this row holds.
        add(gate('options-render', 'ws-options-verify --render (each offered appearance value at M / L vs the default page)', `${scope} × M/L`, 'browser', 'ws-options-verify', ['--render', '--skill', keys.join(',')], { needFlags: ['render'], parse: (g, out, code) => {
            const m = /^ws-options-verify --render: (OK|FAIL) \((.*)\)\s*$/m.exec(out);
            if (!m) return unparsed('no "ws-options-verify --render: OK|FAIL" line', out);
            if (m[1] === 'OK') return { result: /^nothing to render/.test(m[2]) ? 'N/A' : 'PASS', findings: m[2].slice(0, 220), detail: [], explainsExit: false };
            return { result: 'FAIL', findings: m[2].slice(0, 220), detail: out.split('\n').filter((l) => /^ {2}FAIL /.test(l)).slice(0, 10).map((l) => l.trim()), explainsExit: code === 1 };
        } }));
    }
    // OPT-IN lane rules (lead ruling D1 2026-11-07; tests/fixtures/precritic/opt-in-rules.json): a lane's critic-proposed
    // checks join ITS OWN --skill gate rows only, as additive args plus --rule-skills <the scope's skills of that lane>,
    // so another lane's run, and every pinned baseline, reads as before. A tree whose script lacks the flag gets nothing.
    if (skills.length) applyOptIn(rows, skills.map((s) => s.key));
    if (ctx.template) {
        const t = ctx.template;
        add(gate('panes-unit', 'ws-panes-unit', 'support panes', 'node', 'ws-panes-unit', []));
        const own = scriptPath(`ws-${t}-unit`);
        add(gate(`unit-${t}`, `template unit test ws-${t}-unit`, `template ${t}`, own && /\.cjs$/.test(own) ? 'browser' : 'node', `ws-${t}-unit`, [], { missingMsg: `no tests/scripts/ws-${t}-unit.*` }));
        const fxDir = path.join(ROOT, 'tests', 'fixtures', 'precritic');
        const fx = fs.existsSync(fxDir) ? fs.readdirSync(fxDir).filter((f) => f.startsWith(t) && /\.mjs$/.test(f)).sort() : [];
        if (!fx.length) add(synthetic('fixtures', 'template fixtures', `template ${t}`, { result: 'N/A', findings: `no fixtures (tests/fixtures/precritic/${t}*.mjs)` }));
        // a *.fail.mjs fixture holds the defect its check was built for: it must FAIL (ws-backtest's reading), a
        // *.pass.mjs fixture must pass; ws-node-lint --fixture never uses the baseline, so any finding fails it.
        for (const f of fx) add(gate(`fixture-${f}`, `template fixture ${f} (ws-node-lint --fixture, must ${/\.fail\.mjs$/.test(f) ? 'FAIL' : 'pass'})`, `template ${t}`, 'node', 'ws-node-lint', ['--fixture', `tests/fixtures/precritic/${f}`], { parse: PARSE.fixture, expectFail: /\.fail\.mjs$/.test(f) }));
        add(gate('grade-render-template', 'ws-grade-render --template --contact-sheet', `template ${t}`, 'browser', 'ws-grade-render', ['--template', t, '--contact-sheet', '--out', path.join(ctx.logs, 'grade-render-template')], { needFlags: ['template', 'contact-sheet'], parse: PARSE.gradeRender }));
    }
    if (ctx.role) {
        // --role R --skill X: the lane skills join the role's pinned sample (S1 critic r1 D2), so X's own R page is linted
        const sample = [...new Set([...ctx.roleSample, ...ctx.skills.map((s) => s.key)])];
        const sc = `role ${ctx.role} × ${sample.length} sample skills`;
        add(gate(`grade-render-role-${ctx.role}`, `ws-grade-render --roles ${ctx.role}`, sc, 'browser', 'ws-grade-render', ['--roles', ctx.role, '--skills', sample.join(','), '--out', path.join(ctx.logs, `grade-render-${ctx.role}`)], { needFlags: ['roles'], parse: PARSE.gradeRender, expectUnits: sample.length }));
        // LP-RASTER on role R (lf-checks queue 13, F3): the sample's R pages at L (the tallest size, where F3 ran over),
        // printed to PDF and rasterised; the lane skills also get S / M / L of scripted-model and guided on --skill
        add(gate(`raster-fit-role-${ctx.role}`, `ws-grade-render --raster-fit --roles ${ctx.role} --size L (RR-PAGES, RR-EDGE, RR-CLIP in the printed PDF)`, `${sc} × L`, 'browser', 'ws-grade-render',
            ['--roles', ctx.role, '--skills', sample.join(','), '--size', 'L', '--no-screen', '--raster-fit', '--out', path.join(ctx.logs, `raster-fit-${ctx.role}`)], { needFlags: ['raster-fit'], parse: PARSE.gradeRender, expectUnits: sample.length }));
        const pl = ['--source', 'kit', '--roles', ctx.role, '--skills', sample.join(',')];
        if (fs.existsSync(PRINT_BASE)) pl.push('--baseline', rel(PRINT_BASE));
        // print-lint names a role page "cat:skill#role" (independent: plain "cat:skill"); the pin lists those it holds.
        const docId = (k) => (ctx.role === 'independent' ? k : `${k}#${ctx.role}`);
        const pinnedR = pinnedIds(PRINT_BASE);
        const unpinned = sample.filter((k) => !pinnedR.has(docId(k)));
        add(gate(`print-lint-role-${ctx.role}`, `ws-print-lint --source kit --roles ${ctx.role}`, sc, 'browser', 'ws-print-lint', pl, { parse: PARSE.printLint, expect: { ids: sample.map(docId) }, note: unpinned.length ? `${unpinned.length} of ${sample.length} role pages not pinned in ${rel(PRINT_BASE)} (an unpinned page must be clean)` : '' }));
        // L1 "Size S ignored" (pilot-su-c critic r2 N2: the lesson Warm-up H13 was at S and L): the role at the small size
        // too - M since the owner dropped S (2026-11-13) - against the M pin (print-lint.M.json); a role page that pin does
        // not hold must be clean
        const plS = ['--source', 'kit', '--roles', ctx.role, '--size', 'M', '--skills', sample.join(',')];
        const baseS = sizeBase('M');
        if (fs.existsSync(baseS)) plS.push('--baseline', rel(baseS));
        const unpS = sample.filter((k) => !pinnedIds(baseS).has(docId(k)));
        // ws-empty-band on the role page (critic eb-r3 D4): the lane's skills (else the sample) x S/M/L on this role only; the
        // screen hosts are the --skill gate's. A Scripted Model run judges its states too (MOD-*, EB-GAP, page fill).
        {
            const ebKeys = ctx.skills.length ? ctx.skills.map((s) => s.key) : sample;
            const f = scriptPath('ws-empty-band');
            const extra = ctx.role === 'scripted-model' && f && srcHas(f, 'model-states') ? ['--model-states'] : [];
            add(gate(`empty-band-role-${ctx.role}`, `ws-empty-band --roles ${ctx.role} (M/L: EB-BAND, EB-SIDE, EB-EDGE, EB-READ${ctx.role === 'guided' ? ', EB-GDPCAP' : ''}${extra.length ? ', MOD-*, EB-GAP' : ''})`, `role ${ctx.role} × ${ebKeys.length} skill(s)`, 'browser', 'ws-empty-band',
                ['--skill', ebKeys.join(','), '--roles', ctx.role, '--hosts', 'none', ...emptyBandDefaults(ebKeys), ...extra], { missingMsg: 'ws-empty-band is not in this tree' }));
        }
        // the role page's cell checks and capacity pin (lf-checks 2026-11-13: rows roles-ri-signmatch / capacity-no-drop ran
        // `--roles <role>` and no --role plan held them): the lane's skills, else the sample, on this role only
        {
            const rk = ctx.skills.length ? ctx.skills.map((s) => s.key) : sample;
            add(gate(`cell-checks-role-${ctx.role}`, `ws-cell-checks --roles ${ctx.role}`, `role ${ctx.role} × ${rk.length} skill(s)`, 'browser', 'ws-cell-checks', ['--skills', rk.join(','), '--roles', ctx.role], { missingMsg: 'ws-cell-checks is not in this tree' }));
            if (ctx.role === 'error-analysis') add(gate('ea-stem-fixture', 'ws-ea-stem --fixture (EA-STEM guard: a correct story sentence is true of its numbers)', 'planted key', 'node', 'ws-ea-stem', ['--fixture', 'tests/fixtures/precritic/ea-stem.pass.html'], { missingMsg: 'ws-ea-stem is not in this tree' }));
            // PSC-REVIEW-DOMAINS / PSC-SCORES (card design/cards/psc-review, lead 2026-11-20): the Quick review band and the two scores
            if (ctx.role === 'pre-skill-check' && scriptPath('ws-psc-review')) { add(gate('psc-review-self', 'ws-psc-review --self-test (PSC-REVIEW-DOMAINS / PSC-SCORES / PSC-REVIEW-GRADE / KEYLABEL-* / REVIEW-* judges)', 'planted plans', 'node', 'ws-psc-review', ['--self-test'], { missingMsg: 'ws-psc-review is not in this tree' }));
                add(gate('psc-review', 'ws-psc-review (PSC-REVIEW-DOMAINS, PSC-SCORES, PSC-REVIEW-GRADE, KEYLABEL-CLEAR/-GREY/-WORDS, REVIEW-TAG-ID, REVIEW-INSTR, PSC-REVIEW-ORDER: add/div/mult_facts M/L, sub_wp_20 L)', 'PSC fixtures', 'browser', 'ws-psc-review', [], { missingMsg: 'ws-psc-review is not in this tree' })); }
            // PSC-TITLE / PSC-INSTR / PSC-DEAL (lf-roles critic D2-D4, 2026-11-20): the Pre-skill Check's title, instructions and deal
            if (ctx.role === 'pre-skill-check' && scriptPath('ws-psc-lint')) { add(gate('psc-lint-self', 'ws-psc-lint --self-test (PSC-TITLE / PSC-INSTR / PSC-TWIN-MIX / PSC-DEAL judges)', 'planted cases', 'node', 'ws-psc-lint', ['--self-test'], { missingMsg: 'ws-psc-lint is not in this tree' }));
                add(gate('psc-lint', 'ws-psc-lint (PSC-TITLE, PSC-INSTR, PSC-STRIP1, PSC-TWIN(-MIX), PSC-DEAL on every passed PSC skill, M / L, Forms A and B; PSC-LESSON on g3-oa8-two-step-wp)', 'passed PSC skills', 'browser', 'ws-psc-lint', [], { missingMsg: 'ws-psc-lint is not in this tree' })); }
            if (ctx.role === 'true-false') add(gate('tof-stem-role', 'ws-tof-stem (TOF-STEM) on the role sample', `role true-false × ${rk.length} skill(s)`, 'browser', 'ws-tof-stem', ['--skills', rk.join(',')], { missingMsg: 'ws-tof-stem is not in this tree' }));
            add(gate(`capacity-pin-role-${ctx.role}`, `ws-capacity-pin --check --roles ${ctx.role}`, `role ${ctx.role} × ${rk.length} skill(s)`, 'browser', 'ws-capacity-pin', ['--check', '--skills', rk.join(','), '--roles', ctx.role], { missingMsg: 'ws-capacity-pin is not in this tree' }));
        }
        add(gate(`print-lint-role-${ctx.role}-M`, `ws-print-lint --source kit --roles ${ctx.role} --size M`, sc, 'browser', 'ws-print-lint', plS, { parse: PARSE.printLint, expect: { ids: sample.map(docId) }, note: unpS.length ? `${unpS.length} of ${sample.length} role pages not pinned in ${rel(baseS)} (an unpinned page must be clean)` : '' }));
        // (lf-ops divarray r2, owner rule 2026-11-13 "every finding a check on precritic's path": a lane that touches role R
        // runs the empty-band check and the capacity pin on ITS skills' R pages - the Review stack side band, the Test
        // support band (EB-SUPBAND) and a ruled Review capacity were backtested but off this path)
        if (ctx.skills.length) {
            const lk = ctx.skills.map((s) => s.key).join(',');
            add(gate(`empty-band-role-${ctx.role}`, `ws-empty-band --roles ${ctx.role} (the lane skills' ${ctx.role} pages at M / L)`, `${lk} × ${ctx.role}`, 'browser', 'ws-empty-band', ['--skill', lk, '--roles', ctx.role], { missingMsg: 'ws-empty-band is not in this tree' }));
            add(gate(`capacity-pin-role-${ctx.role}`, `ws-capacity-pin --check --roles ${ctx.role} (the lane skills' ${ctx.role} pages never fall; ruled option pages)`, `${lk} × ${ctx.role}`, 'browser', 'ws-capacity-pin', ['--check', '--skills', lk, '--roles', ctx.role], { missingMsg: 'no tests/scripts/ws-capacity-pin.cjs' }));
        }
        // lessons 6-7 merge (2026-10-31, GATE-MISSED): a detailed lesson's Practice link lost a skill's second use and its
        // options, and only ws-teacher-wrm (detailed-lesson cards: link decodes to skills.used, use by use) saw it. The
        // lesson role runs it too (every detailed lesson card), unless --teacher adds it already.
        if (ctx.role === 'lesson' && !ctx.teacher) add(gate('teacher-wrm', 'ws-teacher-wrm (detailed-lesson cards: Practice link keeps every skill use and its options)', 'White Rose, every lesson + every detailed lesson', 'browser', 'ws-teacher-wrm', []));
        // lessons-sharelink (2026-10-31): the link kept every use, but the PUPIL side keyed the queue and option store by
        // skill, so a repeated skill played only its first use's options. ws-lesson-link-uses opens each such link as a pupil.
        // lessons-phase0 critic r1 (lf-checks 2026-11-07, through the lead): the SHORT lesson's machine checks on the three
        // pinned samples (add_facts, sub_100_regroup, nearest_10): ws-lesson-samples --check (PC-RANGE D3/D7, PC-NAME D2/D5/D12,
        // PC-SLOTS D1/D6, PC-SCAFFOLD D8, PC-H13 D4/D9/D11 - sheetCheck now blocking, PC-CLIP D10) and ws-print-lint L-KEY
        // (AK-1..AK-4, D6) + L-OVERLAP (SECTION, D10) on their lesson pages at L and S with NO baseline (blocking)
        if (ctx.role === 'lesson') {
            add(gate('lesson-samples-check', 'ws-lesson-samples --check (short-lesson samples: PC-RANGE, NAME, SLOTS, SCAFFOLD, H13, CLIP; PM-H13, LIVE-PART, PM-CONT, TAB-CLEAR, SHEET-2PG on every Practice / Mixed page, CHART-HEAD on the anchor chart, also on the spot lessons div_facts, sub_wp_10, fact_family_sort, add_wp_20)', 'add_facts, sub_100_regroup, nearest_10 × 8 seeds × L / M + 4 spot lessons', 'browser', 'ws-lesson-samples', ['--check'], { parse: PARSE.lessonSamples, needFlags: ['check'] }));
            // (live-pm r2, lead items 6 / 7: the page-use rules over every lesson ws-lesson-baseline --all-lessons proves)
            add(gate('lesson-samples-all', 'ws-lesson-samples --check --all-lessons (PM-CONT: no Practice / Mixed continuation page >= 50 % blank; SHEET-2PG: a 2-page lesson sheet has a page >= 70 % used)', 'every lessons/prereqs.js lesson × L / M', 'browser', 'ws-lesson-samples', ['--check', '--seeds', '1', '--all-lessons', '--rules', 'PM-CONT,SHEET-2PG'], { parse: PARSE.lessonSamples, needFlags: ['check', 'all-lessons'] }));
            // (lf-engine chart-name, owner 2026-11-14: every lesson's ANCHOR CHART, pupil and key, prints frame.js pageHeader's
            // Name / Date line - no Score unless scored, the key's line at the pupil page's places, no overflow, one page)
            add(gate('lesson-samples-chart', 'ws-lesson-samples --check --all-lessons --rules CHART-HEAD (every anchor chart, pupil + key: the pageHeader Name / Date line, no Score unless scored, no overflow, fits its page)', 'every lessons/prereqs.js lesson × M / L', 'browser', 'ws-lesson-samples', ['--check', '--seeds', '1', '--all-lessons', '--rules', 'CHART-HEAD', '--sizes', 'M,L'], { parse: PARSE.lessonSamples, needFlags: ['check', 'all-lessons'] }));
            // (lead ruling 2026-11-14: EVERY anchor chart - the detailed lessons' too, each pack's P2 and chunk charts, pupil + key)
            add(gate('lesson-samples-chart-detailed', 'ws-lesson-samples --check --detailed all --rules CHART-HEAD (every detailed lesson\'s anchor charts, pupil + key: the pageHeader Name / Date line, no Score unless scored, no overflow, fits its page)', 'every detailed lesson (lessons/detailed) × its charts', 'browser', 'ws-lesson-samples', ['--check', '--seeds', '1', '--detailed', 'all', '--rules', 'CHART-HEAD'], { parse: PARSE.lessonSamples, needFlags: ['check', 'detailed'] }));
            // the lesson library's own node gates (lf-engine's, phase 0; SKIPPED-NOT-BUILT in a tree without them)
            add(gate('lesson-unit', 'ws-lesson-unit (lesson engine and library unit checks)', 'lesson library', 'node', 'ws-lesson-unit', [], { missingMsg: 'ws-lesson-unit is not in this tree (lf-engine, phase 0)' }));
            add(gate('lesson-coverage', 'ws-lesson-coverage (lesson library coverage, structural problems)', 'lesson library', 'node', 'ws-lesson-coverage', [], { missingMsg: 'ws-lesson-coverage is not in this tree (lf-engine, phase 0)' }));
            // (owner via the lead, 2026-11-19: 16 grade-3 WRM lessons printed a first page with only its title, and Y4.B4.S2-S10
            // all modelled "11 × n") LESSON-EMPTY-FIRST + LESSON-OPENER-SAME on every built lesson the White Rose screen prints
            // for the grade (a --unit G<g>-<block> run: that grade, that block); blocking like the other lesson gates. Fix: lf-engine.
            for (const [g, b] of lessonPagesScopes(ctx)) add(gate(`lesson-pages-g${g}${b ? `-${b}` : ''}`, 'ws-lesson-pages (LESSON-EMPTY-FIRST: no lesson page prints only its title; LESSON-OPENER-SAME: consecutive lessons of a block never open on the same model item)', `grade ${g} WRM lessons${b ? ` of ${b}` : ''} × M`, 'browser', 'ws-lesson-pages', ['--grade', g, ...(b ? ['--blocks', b] : [])], { missingMsg: 'ws-lesson-pages is not in this tree' }));
            // (lf-engine nosteps, lead ruling A28 2026-11-21: 404 of 843 WRM lessons printed an EMPTY "Steps:" panel beside
            // Guided Practice - a skill with no provider worked steps had no Steps zone and we-do.js drew the band's frame anyway;
            // A28: no steps, no Steps band, the cells take its width) STEPS-PANEL-EMPTY on every WRM lesson, pupil + key; blocking.
            add(gate('lesson-pages-steps', 'ws-lesson-pages --grade all --rules STEPS-PANEL-EMPTY (no WRM lesson page, pupil or key, prints a "Steps:" panel with no step text)', 'every WRM lesson (K-6) × M', 'browser', 'ws-lesson-pages', ['--grade', 'all', '--rules', 'STEPS-PANEL-EMPTY'], { missingMsg: 'ws-lesson-pages is not in this tree', needFlags: ['rules'] }));
            // (lead via lf-engine, 2026-11-20: two_step_letter_equation's anchor chart drew its full-width story / bars / "= n" in
            // half-width 2 x 2 panels, past the page edge into the Say band and the footer) CELL-FITS: no cell ink outside its
            // panel or its page, on the render, on every library lesson at M and L; blocking.
            add(gate('lesson-cellfits', 'ws-lesson-cellfits (CELL-FITS: no cell ink outside its panel or its page, judged on the render)', 'every lessons/library.js lesson × M/L', 'browser', 'ws-lesson-cellfits', ['--sizes', 'M,L'], { missingMsg: 'ws-lesson-cellfits is not in this tree' }));
            const SAMPLES = 'addition:add_facts,subtraction:sub_100_regroup,number_sense:nearest_10';
            for (const sz of ['L', 'M']) add(gate(`lesson-samples-key-${sz}`, `ws-print-lint --roles lesson --lints L-KEY,L-OVERLAP --size ${sz} (the three lesson samples, no baseline: AK-4 and SECTION blocking)`, `3 sample lessons at ${sz}`, 'browser', 'ws-print-lint', ['--source', 'kit', '--roles', 'lesson', '--size', sz, '--lints', 'L-KEY,L-OVERLAP', '--skills', SAMPLES], { parse: PARSE.printLint, expect: { ids: SAMPLES.split(',').map((k) => `${k}#lesson`) } }));
        }
        if (ctx.role === 'lesson' && !ctx.teacher) add(gate('lesson-link-uses', 'ws-lesson-link-uses (a pupil plays every use of a detailed lesson link, each with its own options)', 'every detailed lesson that uses a skill twice', 'browser', 'ws-lesson-link-uses', []));
        if (ctx.role === 'lesson') addPartOpts(add, ctx);
    }
    // the lesson scope: per detailed lesson, the E-checks + repeats, the LP checks on the rendered pack, the 25-seed sweep
    for (const u of ctx.unitInfo || []) {
        if (!u.built.length) add(synthetic(`unit-${u.unit}`, `unit ${u.unit}: long lessons`, `queue unit ${u.unit}`, { result: 'N/A', findings: `no long lesson built yet (${u.missing.length} CCSS lesson(s): ${listShort(u.missing, 4)}); the short lessons' ws-lesson-check --unit joins with phase 0` }));
        else if (u.missing.length) add(synthetic(`unit-${u.unit}`, `unit ${u.unit}: long lessons`, `queue unit ${u.unit}`, { result: 'N/A', findings: `${u.built.length} long lesson(s) checked (${u.built.map((b) => b.id).join(', ')}); ${u.missing.length} CCSS lesson(s) with no long lesson yet, not checked: ${listShort(u.missing, 4)}` }));
    }
    for (const L of ctx.lessons || []) {
        add(gate(`dl-check-${L}`, `ws-detailed-lesson --check --repeats (V22 E-checks + S2 repeats)`, `lesson ${L}`, 'browser', 'ws-detailed-lesson', ['--lesson', L, '--check', '--repeats', '--out', path.join(ctx.logs, `dl-${L}`)], { parse: PARSE.detailedLesson, needFlags: ['repeats'] }));
        add(gate(`dl-lp-${L}`, 'ws-detailed-lesson --lp (LP-FAMILY-REPEAT, TEXT, GIVEAWAY, MODELLED, NUMBERS, FALLBACK, PREREQ, MEASURE, RASTER)', `lesson ${L}`, 'browser', 'ws-detailed-lesson', ['--lesson', L, '--lp', '--out', path.join(ctx.logs, `dl-lp-${L}`)], { parse: PARSE.detailedLesson, needFlags: ['lp'] }));
        add(gate(`dl-sweep-${L}`, 'ws-detailed-lesson --sweep (LP-SWEEP: seeds 1-25, built HTML, family / giveaway / modelled)', `lesson ${L} × 25 seeds`, 'browser', 'ws-detailed-lesson', ['--lesson', L, '--sweep'], { parse: PARSE.detailedLesson, needFlags: ['sweep'] }));
    }
    if (ctx.teacher) {
        for (const n of ['shell', 'library', 'preview', 'quiz']) add(gate(`teacher-${n}`, `ws-teacher-${n}`, 'teacher site', 'browser', `ws-teacher-${n}`, []));
        const w = [];
        if (ctx.grade) w.push('--grade', ctx.grade);
        if (ctx.lesson) w.push('--lesson', ctx.lesson);
        add(gate('teacher-wrm', `ws-teacher-wrm${w.length ? ' ' + w.join(' ') : ''}`, ctx.grade || ctx.lesson ? `White Rose ${[ctx.grade && `grade ${ctx.grade}`, ctx.lesson && `lesson ${ctx.lesson}`].filter(Boolean).join(', ')}` : 'White Rose, every lesson', 'browser', 'ws-teacher-wrm', w, { needFlags: [ctx.grade && 'grade', ctx.lesson && 'lesson'].filter(Boolean) }));
        add(gate('lesson-link-uses', 'ws-lesson-link-uses', 'every detailed lesson that uses a skill twice', 'browser', 'ws-lesson-link-uses', []));
        // the lessons browser (lf-checks, signed card design/cards/lessons-browser 2026-11-20): LESSON-DOMAIN, AREA-LABELS,
        // FILTER-PASSED, LESSON-BROWSE; the lessons-passed registry (stamps bound to the render); the school-year unit dates
        add(gate('lessons-browse', 'ws-lessons-browse (LESSON-DOMAIN, AREA-LABELS, FILTER-PASSED, LESSON-BROWSE)', 'Lessons + Skills screens', 'browser', 'ws-lessons-browse', [], { missingMsg: 'no tests/scripts/ws-lessons-browse.mjs' }));
        add(gate('lessons-passed', 'ws-lessons-passed (LP-LIVE, LP-EVIDENCE, LP-STAMP, LP-STATUS)', 'js/modules/lessons-passed.js', 'node', 'ws-lessons-passed', [], { missingMsg: 'no tests/scripts/ws-lessons-passed.mjs' }));
        add(gate('pacing', 'ws-pacing (PACING-FILE)', 'data/curriculum/pacing', 'node', 'ws-pacing', [], { missingMsg: 'no tests/scripts/ws-pacing.mjs' }));
        add(gate('teacher-flows', 'ws-teacher-flows', 'teacher flows (§2.9)', 'browser', 'ws-teacher-flows', []));
        add(gate('teacher-tokens', 'ws-teacher-tokens', 'teacher tokens (§2.8)', 'node', 'ws-teacher-tokens', []));
        // pdf-preview lane 2026-10-31: the full print preview's pages === Chrome's PDF pages, and its timing
        add(gate('pdf-preview', 'ws-pdf-preview', 'full print preview (parity + timing)', 'browser', 'ws-pdf-preview', []));
        add(gate('plain-words', 'ws-plain-words --check', 'plain-word db', 'node', 'ws-plain-words', ['--check']));
        // (lf-roles 2026-11-13: the page title travels with the simple print's share code; old codes decode unchanged)
        add(gate('title-code', 'ws-title-code (TITLE-CODE-RT / -OLD / -REQ: the page title in the quick-print share code)', 'quick-print codes', 'browser', 'ws-title-code', [], { missingMsg: 'no tests/scripts/ws-title-code.cjs' }));
        // (critic title r1 T1 / T4 / T5: the title boxes driven by real keystrokes - the cursor survives the redraw; Title off
        // disables its controls; the simple print box is wide enough)
        add(gate('title-ui', 'ws-frame-title-ui (UI-CARET / UI-TITLE-OFF / UI-WIDTH, both print dialogs, 1280 px)', 'teacher Print screen + simple print', 'browser', 'ws-frame-title-ui', ['--only', 'caret,off,width'], { missingMsg: 'no tests/scripts/ws-frame-title-ui.cjs' }));
        // (lane lf-hosts, lesson player slice 1, design/cards/lesson-player D10: seed parity with the anchor chart, the I do
        // render at 820 / 1024 / 1280 / 1366 + 1920 board, the step reveal and keys, PLAYER-ANY-PART; browser, ~2 min)
        add(gate('lesson-player', 'ws-lesson-player --unit --render --reveal --any-part (I do on the board, the part bar)', 'lesson player', 'browser', 'ws-lesson-player', ['--unit', '--render', '--reveal', '--any-part'], { missingMsg: 'no tests/scripts/ws-lesson-player.mjs' }));
        addPartOpts(add, ctx);
        // (lane lf-partopts, My Worksheets 2026-11-20, card design/my-worksheets/CARD.md §8: save → reprint byte-identical, the
        // library round trip, ?sheet= codes, Open interactive = page 1, organise, no loss of quizzes / My sets, 48 px at the four
        // widths; ~5 min)
        add(gate('my-worksheets', 'ws-my-worksheets (SAVE-REPRODUCE, LIBRARY-ROUNDTRIP, SHEET-CODE, INTERACTIVE-SAME, ORGANISE, NO-LOSS, THEME, TOUCH-WIDTH at 1280 / 1366 / 1024 / 820)', 'My Worksheets + the three Save hosts', 'browser', 'ws-my-worksheets', [],
            { parse: PARSE.myWorksheets, expect: { checks: MY_WORKSHEETS_CHECKS, widths: [1280, 1366, 1024, 820] }, missingMsg: 'no tests/scripts/ws-my-worksheets.cjs' }));
    }
    if (ctx.student) addStudent(add);
    // lf-hosts critic r1 F2: a merge committed conflict markers into the ledger and backtests.json; every precritic run fails
    // a tracked file holding one (node, < 1 s)
    add(gate('conflict-markers', 'ws-conflict-markers (no merge conflict markers in tracked files)', 'tracked files', 'node', 'ws-conflict-markers', []));
    // lf-hosts critic r2 F2: every screen gate of the plan (phone-card, screen-slots --screen-digit, screen-ink-size, worksheet-reflow)
    // renders at exactly the owner's set, read from tests/lib/ws-screen-widths.cjs (node, a few seconds)
    add(gate('screen-widths-plan', 'ws-screen-widths-plan (every screen gate at 820 / 1024 / 1280 / 1366, the one table)', 'screen gates', 'node', 'ws-screen-widths-plan', [], { missingMsg: 'ws-screen-widths-plan is not in this tree' }));
    // owner 2026-11-13 (CLAUDE.md plan item 9: two print sizes, M and L; S dropped): no size picker offers S, no gate's default
    // run includes S, and the kit reads a stored S as M (node, < 1 s)
    add(gate('no-size-s', 'ws-no-size-s (no picker offers size S, no gate default runs S, S decodes as M)', 'js/modules, index.html, tests/scripts, tests/lib, live instruction docs', 'node', 'ws-no-size-s', ['--docs-advisory'], { needFlags: ['docs-advisory'] }));
    // critic nos r1 F1/F2: the pattern guard missed a saved set / &set= link restoring S; the behavioural gate seeds S in every
    // restore path (stored defaults, sheet, simple print, saved set, &set= link, tray snapshot, quick print), opens every Size
    // control and asserts M, and checks the one compact layout's single label (browser, ~15 s)
    add(gate('no-size-s-browser', 'ws-no-size-s --browser (S seeded in every restore path reads M; every Size control M / L with M checked)', 'teacher Print, worksheet sheet, simple print, Settings, Library, &set= links', 'browser', 'ws-no-size-s', ['--browser'], { needFlags: ['browser'] }));
    // EBLAST-BLOCKING pin + capacity declarations (critic eblast r4 P1): the blocking-role list may only grow (merge-base pin,
    // fails closed) and every role a passed skill uses declares its ceiling, matching the role's own constant (node, < 2 s)
    add(gate('eblast-pin', 'ws-empty-band --pin-check (EBLAST_BLOCKING_ROLES may only grow; merge-base pin)', 'tests/scripts/ws-empty-band.cjs', 'node', 'ws-empty-band', ['--pin-check'], { needFlags: ['pin-check'] }));
    add(gate('eblast-capacity', 'ws-empty-band --capacity-check (every role used by a passed skill declares its ceiling; no drift from the role constant)', 'js/modules/sheet/role-capacity.js', 'node', 'ws-empty-band', ['--capacity-check'], { needFlags: ['capacity-check'] }));
    // (owner rule 2026-11-13, CLAUDE.md "Fastest-implementation plan" 7) no screen gate default, critic brief or RUBRIC host
    // holds the phone width 390 px: the screens are 1280 / 1366 and the tablets 820 / 1024 - on EVERY precritic run (node, < 1 s)
    add(gate('no-phone-width', 'ws-no-phone-width (no 390 px default in a screen gate, brief or RUBRIC host; owner 2026-11-13)', 'screen gates + RUBRIC + brief template', 'node', 'ws-no-phone-width', [], { missingMsg: 'ws-no-phone-width is not in this tree' }));
    // (owner rule 2026-11-13, lf-checks) every finding row of design/lessons-first/CHECKS_FROM_CRITICS.md names a backtest id
    // that is in backtests.json and on precritic's path, or a reasoned exemption - on EVERY precritic run (node, ~5 s)
    add(gate('checks-from-critics', 'ws-precritic-plan --checks-from-critics (every critic / owner / lead finding has a backtest id on the path, or an exemption)', 'CHECKS_FROM_CRITICS.md', 'node', 'ws-precritic-plan', ['--checks-from-critics', ...((ctx.skills || []).length ? ['--skills', ctx.skills.map((x) => x.key).join(',')] : [])], { needFlags: ['checks-from-critics'], missingMsg: 'ws-precritic-plan has no --checks-from-critics' }));
    return rows;
}

/* ============================================================== run: process groups, time-outs */
// Every gate runs in its own process group (detached), so a time-out reaches the runner, node, and Chromium. The tree
// is also tracked through /proc (every 2 s and at each kill), because puppeteer starts Chromium in a group of its own:
// each tracked process and group gets SIGTERM, then SIGKILL after a grace period, so nothing keeps the slot lock or
// the output pipe. The row resolves on 'close', or shortly after 'exit' when an orphan still holds the pipe.
const OWN_PGID = (() => { try { const st = fs.readFileSync('/proc/self/stat', 'utf8'); return +st.slice(st.lastIndexOf(')') + 2).split(' ')[2]; } catch (e) { return -1; } })();
function descendants(rootPid) {
    const kids = new Map();
    let names = [];
    try { names = fs.readdirSync('/proc').filter((d) => /^\d+$/.test(d)); } catch (e) { return new Map(); }
    for (const d of names) {
        try {
            const st = fs.readFileSync(`/proc/${d}/stat`, 'utf8');
            const f = st.slice(st.lastIndexOf(')') + 2).split(' '); // state ppid pgrp ...
            const ppid = +f[1];
            if (!kids.has(ppid)) kids.set(ppid, []);
            kids.get(ppid).push({ pid: +d, pgid: +f[2] });
        } catch (e) { /* gone */ }
    }
    const out = new Map();
    const stack = [rootPid];
    while (stack.length) {
        const p = stack.pop();
        for (const c of kids.get(p) || []) if (!out.has(c.pid)) { out.set(c.pid, c.pgid); stack.push(c.pid); }
    }
    return out;
}
/** Processes (other than this one) that carry the gate's MQ_PRECRITIC_GATE token in their environment: every process
 *  the gate started inherits it (puppeteer passes the environment on to Chromium), so an orphan the gate left behind is
 *  found even after its parent died and it was reparented. */
function tokenHolders(token) {
    const out = new Map();
    if (!token) return out;
    const needle = Buffer.from(`MQ_PRECRITIC_GATE=${token}\0`);
    let names = [];
    try { names = fs.readdirSync('/proc').filter((d) => /^\d+$/.test(d) && +d !== process.pid); } catch (e) { return out; }
    for (const d of names) {
        try {
            if (!fs.readFileSync(`/proc/${d}/environ`).includes(needle)) continue;
            const st = fs.readFileSync(`/proc/${d}/stat`, 'utf8');
            out.set(+d, +st.slice(st.lastIndexOf(')') + 2).split(' ')[2]);
        } catch (e) { /* gone, or not ours to read */ }
    }
    return out;
}
function killTree(rootPid, tree, sig, token) {
    for (const [p, pg] of descendants(rootPid)) tree.set(p, pg);
    for (const [p, pg] of tokenHolders(token)) tree.set(p, pg);
    try { process.kill(-rootPid, sig); } catch (e) { /* group gone */ }
    for (const pg of new Set(tree.values())) if (pg > 1 && pg !== OWN_PGID && pg !== process.pid) { try { process.kill(-pg, sig); } catch (e) { /* gone */ } }
    for (const p of tree.keys()) if (p !== process.pid) { try { process.kill(p, sig); } catch (e) { /* gone */ } }
}
const LIVE = new Map(); // pid -> {tree, token}, for an interrupted precritic

function runOne(g, ctx) {
    return new Promise((resolve) => {
        const base = /\.sh$/.test(g.file) ? ['bash', g.file] : [process.execPath, g.file];
        const cmd = g.kind === 'browser' ? [ctx.runner || RUNNER, ...base, ...g.args] : [...base, ...g.args];
        if (g.jsonOut) { try { fs.unlinkSync(g.jsonOut); } catch (e) { /* none yet */ } } // never read a stale file
        const t0 = Date.now();
        const token = `${process.pid}-${g.id}-${t0}`;
        const env = { ...process.env, MQ_BROWSER_WAIT_LOG: '1', MQ_PRECRITIC_GATE: token };
        const grace = ctx.killGraceMs == null ? 5000 : ctx.killGraceMs;
        let out = '', done = false, timedOut = false, exitInfo = null, leftovers = false, closed = false;
        let child;
        try { child = spawn(cmd[0], cmd.slice(1), { cwd: ROOT, env, detached: true, stdio: ['ignore', 'pipe', 'pipe'] }); } catch (e) { child = null; out = `spawn failed: ${e.message}\n`; }
        const tree = new Map();
        const timers = [];
        const finish = () => {
            if (done) return;
            done = true;
            timers.forEach((t) => clearTimeout(t));
            clearInterval(tracker);
            if (child) { LIVE.delete(child.pid); try { child.stdout.destroy(); child.stderr.destroy(); } catch (e) { /* closed */ } }
            const ms = Date.now() - t0;
            const w = /mq-browser-run: slot \d+ after (\d+)s/.exec(out);
            const logFile = path.join(ctx.logs, `${g.id}.log`);
            const shown = shownCmd(g);
            try { fs.writeFileSync(logFile, `$ ${shown}\n\n${out}`); } catch (e) { /* logs dir */ }
            const code = exitInfo ? exitInfo.code : null, signal = exitInfo ? exitInfo.signal : (timedOut ? 'SIGKILL' : null);
            resolve({ code: code == null && !signal ? 1 : code, signal, out, ms, wait: w ? +w[1] : 0, timedOut, timeoutMin: ctx.timeoutMin, leftovers, cmd: shown, logFile });
        };
        const tracker = setInterval(() => { if (child && child.pid) for (const [p, pg] of descendants(child.pid)) tree.set(p, pg); }, 2000);
        if (!child || !child.pid) { exitInfo = { code: 127, signal: null }; finish(); return; }
        LIVE.set(child.pid, { tree, token });
        const kill = (sig) => killTree(child.pid, tree, sig, token);
        child.stdout.on('data', (d) => { out += d; });
        child.stderr.on('data', (d) => { out += d; });
        child.on('error', (e) => { out += `\n${TOOL}: spawn error: ${e.message}\n`; if (!exitInfo) exitInfo = { code: 127, signal: null }; finish(); });
        timers.push(setTimeout(() => {
            timedOut = true;
            out += `\n${TOOL}: timed out after ${fmtMin(ctx.timeoutMin)} min: SIGTERM to its process group, SIGKILL after ${grace / 1000} s\n`;
            kill('SIGTERM');
            timers.push(setTimeout(() => { kill('SIGKILL'); timers.push(setTimeout(finish, 300)); }, grace));
        }, ctx.timeoutMin * 60000));
        child.on('exit', (code, signal) => {
            exitInfo = { code, signal };
            if (timedOut) return; // the SIGKILL sweep finishes the row
            if (closed) { finish(); return; }
            // an orphan (a Chromium the tool left behind) still holds the pipe: give it 2 s, then end the tree
            timers.push(setTimeout(() => {
                if (done) return;
                leftovers = true;
                out += `\n${TOOL}: the gate exited but left processes holding its output; they were killed\n`;
                kill('SIGTERM');
                timers.push(setTimeout(() => { kill('SIGKILL'); finish(); }, 1000));
            }, 2000));
        });
        child.on('close', () => { closed = true; if (exitInfo && !timedOut) finish(); });
    });
}

async function pool(items, n, fn) {
    const queue = items.slice();
    const workers = Array.from({ length: Math.max(1, n) }, async () => { while (queue.length) { const it = queue.shift(); await fn(it); } });
    await Promise.all(workers);
}

/* ============================================================== flags */
const VALUE_FLAGS = new Set(['last', 'only', 'skill', 'batch', 'sample-cap', 'template', 'role', 'grade', 'lesson', 'unit', 'json', 'logs', 'browser-jobs', 'node-jobs', 'timeout', 'print-lint-baseline', 'screen-slots-baseline', 'options-verify-baseline', 'matrix-baseline', 'chromebook-fit-baseline', 'out']);
const REPEATABLE = new Set(['skill', 'lesson', 'unit', 'only']);
const BOOL_FLAGS = new Set(['between', 'teacher', 'student', 'copy-light', 'dry-run', 'write-role-sample', 'list-live', 'strict', 'allow-not-built', 'report-only', 'help', 'h']);
/** Every problem with the command line, as messages (empty when it is good). */
function checkArgs(argv) {
    const errs = [];
    const seen = new Set();
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        if (a === '-h') continue;
        const m = /^--([a-z0-9-]+)$/.exec(a);
        if (!m) { errs.push(/^--?[^-]/.test(a) || a.startsWith('--') ? `unknown flag ${a}` : `unexpected argument "${a}"`); continue; }
        const f = m[1];
        if (VALUE_FLAGS.has(f)) {
            const val = argv[i + 1];
            if (val === undefined || /^--/.test(val)) errs.push(`--${f} needs a value`);
            else i++;
            if (seen.has(f) && !REPEATABLE.has(f)) errs.push(`--${f} given twice`);
        } else if (!BOOL_FLAGS.has(f)) errs.push(`unknown flag --${f}`);
        seen.add(f);
    }
    const num = (f, test, what) => { if (seen.has(f)) { const v = arg(f, ''); if (!test(+v) || !/^\d+(\.\d+)?$/.test(v)) errs.push(`--${f} ${v}: ${what}`); } };
    num('timeout', (x) => x > 0, 'give minutes > 0');
    num('node-jobs', (x) => Number.isInteger(x) && x >= 1, 'give a whole number >= 1');
    num('browser-jobs', (x) => Number.isInteger(x) && x >= 1, 'give a whole number >= 1');
    if (seen.has('grade') && !seen.has('teacher')) errs.push('--grade goes with --teacher');
    if (seen.has('only') && seen.has('strict')) errs.push('--only runs part of the plan: never with --strict');
    if (seen.has('between') && seen.has('strict')) errs.push('--between carries earlier passes: never with --strict (the go-live run is the full set)');
    if (seen.has('between') && seen.has('only')) errs.push('--between picks the gates itself: never with --only');
    if (seen.has('between') && !seen.has('skill')) errs.push('--between needs --skill');
    if (seen.has('last') && !seen.has('between')) errs.push('--last goes with --between');
    // --lesson without --teacher is the detailed-lesson scope (a lesson id); with --teacher it is a WRM site lesson (3:D4:2)
    if (seen.has('teacher') && argAll('lesson').length > 1) errs.push('--teacher takes one --lesson');
    // an explicit pin that does not exist would silently run unpinned: refuse it
    for (const f of [...seen].filter((x) => x.endsWith('-baseline'))) { const v = arg(f, ''); if (v && !fs.existsSync(path.resolve(ROOT, v))) errs.push(`--${f} ${v}: no such file`); }
    return errs;
}


/* ============================================================== --between: only the gates a fix affects */
const AFF = require('../lib/ws-affected.cjs');
const COVER_ROLE = /\b(independent|more-practice|opener|scripted-model|guided|error-analysis|review|test|pre-skill-check|mixed-practice|true-false|reason-it|lesson|stretch|word-problems|practice|fact-probe|todays-number)\b/g;
/** The ledger keys of a gate: one per skill it names, role-cover one per skill and page role, one '*' when it names none. */
function ledgerKeys(g, skills, reads, roles) {
    const id = AFF.familyOf(g.id);
    if (!reads.scoped) return [{ key: `${id}|*`, skill: null }];
    const mine = skills.filter((s) => g.args.some((a, i) => /^--(skills?|lessons)$/.test(g.args[i - 1] || '') && (String(a).split(',').includes(s.key) || String(a).split(',').includes(s.id))));
    if (id !== 'role-cover') return mine.map((s) => ({ key: `${id}|${s.key}`, skill: s.key }));
    return mine.flatMap((s) => (roles[s.key] || []).map((r) => ({ key: `${id}|${s.key}|${r}`, skill: s.key, role: r })));
}
const readsFor = (() => {
    const memo = new Map();
    return (g, keys) => {
        if (!memo.has(g.file)) memo.set(g.file, AFF.closure(ROOT, g.file));
        const own = memo.get(g.file);
        const f = path.relative(ROOT, g.file), lib = f.replace('tests/scripts/', 'tests/lib/');
        return { own, reads: AFF.readsOf(g, keys, `${own.get(f) || ''}\n${own.get(lib) || ''}`) };
    };
})();
const coverRolesOf = (ctx) => Object.fromEntries(((ctx.roleCover && ctx.roleCover.plan && ctx.roleCover.plan.skills) || []).map((x) => [x.skill, x.roleList || []]));

/** The page prints of the skills at a state, from the memory or drawn now (an older state in a git worktree). null when it cannot be drawn. */
function pagePrints(ledger, snap, keys, cover = null) {
    const isNow = !!cover;
    const id = AFF.stateId(Object.fromEntries(Object.entries(snap.files).filter(([f]) => AFF.APP.test(f))));
    const file = path.join(ledger.dir, 'prints', `${id}.json`);
    const read = () => { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { return { skills: {} }; } };
    const need = keys.filter((k) => { const s = read().skills[k]; return !s || (cover || []).some((f) => !(s.cover || {})[f]); });
    if (!need.length) return read();
    let tree = ROOT;
    if (!isNow) {
        if (!snap.clean) return null;
        tree = path.join(require('os').tmpdir(), `mq-between-${process.pid}-${id}`);
        try { execFileSync('git', ['worktree', 'add', '--detach', '--force', tree, snap.commit], { cwd: ROOT, stdio: 'ignore' }); } catch (e) { return null; }
    }
    const out = path.join(ledger.dir, 'prints', `${id}.${process.pid}.tmp`);
    try {
        process.stderr.write(`${TOOL}: comparing pages: drawing ${need.join(', ')} ${isNow ? 'as they are now' : `at ${snap.commit.slice(0, 9)}`}\n`);
        const r = spawnSync(process.execPath, [path.join(SCRIPTS, 'ws-page-prints.cjs'), '--skills', need.join(','), '--json', out, ...(cover && cover.length ? ['--cover', cover.join(',')] : [])], { cwd: ROOT, env: { ...process.env, MQ_ROOT: tree }, encoding: 'utf8', timeout: 20 * 60000, maxBuffer: 64 << 20 });
        if (r.status !== 0 || !fs.existsSync(out)) { process.stderr.write(`${TOOL}: the pages could not be drawn (${String(r.stdout || r.stderr || '').trim().split('\n').pop().slice(0, 160)}): their gates run\n`); return null; }
        const all = read();
        Object.assign(all.skills, JSON.parse(fs.readFileSync(out, 'utf8')).skills);
        fs.writeFileSync(file, JSON.stringify(all));
        return all;
    } finally {
        try { fs.unlinkSync(out); } catch (e) { /* none */ }
        if (!isNow) { try { execFileSync('git', ['worktree', 'remove', '--force', tree], { cwd: ROOT, stdio: 'ignore' }); } catch (e) { /* left in tmp */ } }
    }
}

/** `git diff` of two texts, no context lines. */
function fileDiff(a, b) {
    const d = fs.mkdtempSync(path.join(require('os').tmpdir(), 'mq-diff-'));
    try {
        fs.writeFileSync(path.join(d, 'a'), a); fs.writeFileSync(path.join(d, 'b'), b);
        return String(spawnSync('git', ['diff', '--no-index', '--no-color', '-U0', path.join(d, 'a'), path.join(d, 'b')], { encoding: 'utf8', maxBuffer: 256 << 20 }).stdout || '');
    } finally { fs.rmSync(d, { recursive: true, force: true }); }
}

/** Seeds the ledger from an earlier run's --json (its passes, at its commit). */
function importRun(ledger, file, plan, ctx) {
    const j = JSON.parse(fs.readFileSync(path.resolve(file), 'utf8'));
    if (!Array.isArray(j.rows) || !j.commit) throw new Error(`${file} is not a ${TOOL} --json file`);
    const drift = (j.dirtyFiles || []).filter((l) => AFF.READS.test(l.slice(3).replace(/^"|"$/g, '')) && !/^\?\? /.test(l));
    if (drift.length) throw new Error(`${file} ran on uncommitted changes (${drift.slice(0, 3).join(', ')}): its state is not on record`);
    const id = ledger.addState(AFF.snapshotOf(ROOT, j.commit));
    const roles = coverRolesOf(ctx);
    const have = ledger.read();
    const entries = [];
    for (const g of plan) {
        if (g.missing || g.synthetic) continue;
        const rows = j.rows.filter((r) => AFF.familyOf(r.id) === AFF.familyOf(g.id));
        if (!rows.length) continue;
        const { reads } = readsFor(g, ctx.skills.map((s) => s.key));
        for (const k of ledgerKeys(g, ctx.skills, reads, roles)) {
            if (have[k.key] || (k.skill && !(j.skills || []).includes(k.skill))) continue;
            // the old command, as this run would write it (its own logs folder and skill lists taken out)
            const old = rows[0].cmd ? AFF.commandKey({ ...g, args: AFF.splitCmd(rows[0].cmd) }, j.logs, ROOT) : '';
            entries.push({ key: k.key, pass: rows.every((r) => /^(PASS|N\/A)/.test(r.result)), sure: !rows.some((r) => r.exit === 'timed out' || /unparsed/.test(r.findings)), findings: (rows.find((r) => r.result === 'FAIL') || rows[0]).findings, result: rows[0].result, seconds: rows.reduce((n, r) => n + (r.seconds || 0) - (r.wait || 0), 0), cmd: old });
        }
    }
    ledger.record(id, entries);
    return entries.length;
}

/** The plan cut to what must run: {rows, carried: [{g, why, seconds}], why: Map(id -> text), saved}. */
function betweenPlan(plan, ctx, ledger, now) {
    const keys = ctx.skills.map((s) => s.key);
    const roles = coverRolesOf(ctx);
    const L = ledger.read();
    const states = new Map();
    const stateOf = (id) => { if (!states.has(id)) states.set(id, ledger.state(id)); return states.get(id); };
    const diffs = new Map();
    // the drawing code this branch itself changed (a file that is master's own, word for word, came in with a merge)
    const base = git(['merge-base', 'HEAD', 'origin/master']) || git(['merge-base', 'HEAD', 'master']);
    const masters = base ? AFF.snapshotOf(ROOT, base).files : {};
    const ours = (prev) => AFF.changedFiles(prev.files, now.files).filter((f) => /\.js$/.test(f) && AFF.DRAWS.test(f) && now.files[f] && now.files[f] !== masters[f]);
    let cover = null;
    const partly = new Set();
    const pagesSince = (id, skill) => {
        if (!cover) cover = [...new Set(Object.entries(L).filter(([k]) => keys.includes(k.split('|')[1])).map(([, e]) => stateOf(e.state)).filter(Boolean).flatMap(ours))].sort();
        if (!diffs.has(id)) {
            const prev = stateOf(id);
            const a = pagePrints(ledger, prev, keys), b = a && pagePrints(ledger, now, keys, cover);
            const d = a && b ? require('./ws-page-prints.cjs').diffPrints(a, b) : null;
            if (d) for (const f of ours(prev)) {
                const old = prev.files[f] ? blob(prev, f) : '', cur = text(f);
                const covers = Object.fromEntries(keys.map((k) => [k, b.skills[k].cover[f]]));
                const ranges = old === null ? [[0, cur.length]] : AFF.changedRanges(old, cur, AFF.hunksOf(fileDiff(old, cur)));
                for (const k of keys) {
                    const u = AFF.unseen(ranges, covers, k, d[k].screen || d[k].roles.length > 0);
                    if (u === 'all' && !d[k].unseen) d[k].unseen = f;
                    if (u === 'part') partly.add(f);
                }
            }
            diffs.set(id, d);
        }
        const d = diffs.get(id);
        return d ? d[skill] || null : null;
    };
    const blob = (snap, f) => { try { return execFileSync('git', ['cat-file', 'blob', snap.files[f]], { cwd: ROOT, encoding: 'utf8', maxBuffer: 256 << 20, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { return null; } };
    const text = (f) => { try { return fs.readFileSync(path.join(ROOT, f), 'utf8'); } catch (e) { return ''; } };
    const same = new Map();
    /** Did data file f change in what it says about the skill? (a pin another lane moved is not ours) */
    const speaks = (prev, f, skill) => {
        const k = `${prev.commit}|${f}|${skill}`;
        if (!same.has(k)) {
            const old = prev.files[f] ? blob(prev, f) : '', cur = text(f);
            let v = true;
            if (old !== null && /\.json$/.test(f) && skill && old && cur) { const x = AFF.jsonFor(old, [skill]), y = AFF.jsonFor(cur, [skill]); v = x === null || y === null || x !== y; }
            else if (old !== null && /^design\/cards\//.test(f) && skill) { const id = skill.split(':')[1]; v = [old, cur].some((t) => new RegExp(`\\b${id}\\b`).test(t)); }
            same.set(k, v);
        }
        return same.get(k);
    };
    const run = new Map();   // gate id -> {skills: Set | null (all), roles: Set | null, why}
    const need = (g, skill, r) => {
        const e = run.get(g.id) || { skills: new Set(), roles: new Set(), why: r.why };
        if (skill) e.skills.add(skill); else e.skills = null;
        if (r.role) e.roles.add(r.role); else e.roles = null;
        run.set(g.id, e);
    };
    for (const g of plan) {
        if (g.missing || g.synthetic) continue;
        const { own, reads } = readsFor(g, keys);
        if (reads.node) { need(g, null, { why: 'quick' }); continue; }
        const code = [...own.values()].join('\n') + g.args.join(' ');
        const files = new Set(own.keys());
        for (const k of ledgerKeys(g, ctx.skills, reads, roles)) {
            const entry = L[k.key], prev = entry && stateOf(entry.state);
            const facts = { entry, prev: prev && prev.files, now: now.files, cmd: AFF.commandKey(g, ctx.logs, ROOT), own: files, reads: k.role ? { ...reads, roles: [k.role] } : reads,
                mentions: (f) => AFF.names(code, f) && speaks(prev, f, k.skill) };
            let v = AFF.mustRun({ ...facts, pages: { roles: [], screen: false } });      // everything but the pages, which cost a render
            if (!v && AFF.changedFiles(prev.files, now.files).some((f) => AFF.APP.test(f))) v = AFF.mustRun({ ...facts, pages: pagesSince(entry.state, k.skill) });
            if (v) need(g, k.skill, { why: v.why, role: k.role });
        }
        // a red names its gate, not always its skill: when part of a red gate runs, every red part of it does
        // (role-cover names the page and skill at fault, so its reds are kept one by one)
        if (run.has(g.id) && AFF.familyOf(g.id) !== 'role-cover') for (const k of ledgerKeys(g, ctx.skills, reads, roles)) if (L[k.key] && !L[k.key].pass) need(g, k.skill, { role: k.role });
    }
    // a gate that reads another's output (`after`) runs with it, on the same skills
    const linked = plan.filter((g) => g.after && plan.some((x) => x.id === g.after));
    for (const root of new Set(linked.map((g) => g.after))) {
        const group = [plan.find((x) => x.id === root), ...linked.filter((g) => g.after === root)].filter((g) => !g.missing);
        const on = group.filter((g) => run.has(g.id));
        if (!on.length) continue;
        const all = on.some((g) => !run.get(g.id).skills);
        const u = new Set(on.flatMap((g) => [...(run.get(g.id).skills || [])]));
        for (const g of group) run.set(g.id, { skills: all ? null : u, roles: null, why: run.has(g.id) ? run.get(g.id).why : `${on[0].id} reads its output` });
    }
    // role-cover's shards are cut again for what is left of it
    const memo = new Map();
    const planFor = (skills, cover) => {
        const id = `${[...skills].join(',')}|${cover ? [...cover].join(',') : ''}`;
        if (!memo.has(id)) memo.set(id, buildPlan({ ...ctx, skills: ctx.skills.filter((s) => skills.has(s.key)), coverRoles: cover ? [...cover] : null }));
        return memo.get(id);
    };
    const rows = [], carried = [], why = new Map();
    let coverDone = false;
    for (const g of plan) {
        if (g.missing || g.synthetic) { rows.push(g); continue; }
        const e = run.get(g.id);
        const secs = ledgerKeys(g, ctx.skills, readsFor(g, keys).reads, roles).map((k) => L[k.key]).filter(Boolean).map((x) => x.seconds || 0);
        if (!e) { 
            const red = ledgerKeys(g, ctx.skills, readsFor(g, keys).reads, roles).map((k) => L[k.key]).find((x) => x && !x.pass);
            carried.push({ g, seconds: Math.max(0, ...secs), red: red ? red.findings || red.result : null });
            continue;
        }
        if (AFF.familyOf(g.id) === 'role-cover') {
            if (coverDone) continue;
            coverDone = true;
            const cut = planFor(e.skills || new Set(keys), e.roles).filter((x) => AFF.familyOf(x.id) === 'role-cover');
            const ks = ledgerKeys(g, ctx.skills, readsFor(g, keys).reads, roles);
            const left = ks.filter((k) => (e.skills && !e.skills.has(k.skill)) || (e.roles && !e.roles.has(k.role)));
            const reds = left.filter((k) => L[k.key] && !L[k.key].pass);
            if (left.length) carried.push({ g: { ...g, id: 'role-cover-rest', name: `ws-role-cover on the pages the change does not reach (${left.length} of ${ks.length})` }, seconds: 0,
                red: reds.length ? reds.map((k) => `${k.skill} ${k.role}`).join(', ') : null, again: plan.filter((x) => AFF.familyOf(x.id) === 'role-cover').map((x) => x.id).join(',') });
            for (const x of cut) { rows.push(x); why.set(x.id, `${e.why}${e.roles && e.roles.size ? ` (${e.roles.size} page role(s))` : ''}`); }
            continue;
        }
        const part = e.skills && e.skills.size < keys.length ? planFor(e.skills, null).find((x) => x.id === g.id) : null;
        rows.push(part || g);
        why.set(g.id, `${e.why}${part ? `; only ${[...e.skills].join(', ')}` : ''}`);
    }
    return { rows, carried, why, partly: [...partly] };
}

/** Writes what this run proved. A gate whose files moved while it ran proves nothing. */
function recordRun(ledger, before, rows, results, ctx) {
    const after = AFF.snapshot(ROOT);
    const moved = AFF.changedFiles(before.files, after.files);
    if (moved.length) { process.stderr.write(`${TOOL}: ${moved.length} file(s) changed while the gates ran (${moved.slice(0, 3).join(', ')}): this run is not remembered for --between\n`); return; }
    const keys = ctx.skills.map((s) => s.key);
    const byKey = new Map();
    for (const g of rows) {
        const r = results.get(g.id);
        if (!r || g.missing || g.synthetic) continue;
        const { reads } = readsFor(g, keys);
        if (reads.node) continue;
        const cover = AFF.familyOf(g.id) === 'role-cover';
        const ran = cover && g.args.includes('--roles') ? g.args[g.args.indexOf('--roles') + 1].split(',') : null;
        const ok = /^(PASS|N\/A)/.test(r.result);
        // a red role-cover names the pages at fault; a line that names none counts against every role
        const lines = cover && !ok ? String(r.out).split('\n').filter((l) => /^  FAIL /.test(l)) : [];
        const blame = (k) => { if (ok) return false; if (!lines.length || r.timedOut) return true; return lines.some((l) => { if (ctx.skills.length > 1 && ctx.skills.some((s) => l.includes(s.key)) && !new RegExp(`${k.skill}(?![\\w])`).test(l)) return false; const n = l.match(COVER_ROLE); return !n || n.includes(k.role); }); };
        for (const k of ledgerKeys(g, ctx.skills, reads, coverRolesOf(ctx))) {
            if (k.role && ran && !ran.includes(k.role)) continue;
            const pass = k.role ? !blame(k) : ok;
            const was = byKey.get(k.key);
            byKey.set(k.key, { key: k.key, pass: pass && (!was || was.pass), sure: !r.timedOut && !/unparsed/.test(r.findings || ''), findings: r.findings, result: r.result, seconds: Math.round(r.ms / 1000) - (r.wait || 0) + (was ? was.seconds : 0), cmd: AFF.commandKey(g, ctx.logs, ROOT) });
        }
    }
    ledger.record(ledger.addState(before), [...byKey.values()]);
}

/* ============================================================== main */
async function main() {
    const T0 = Date.now();
    const started = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
    const stamp = started.replace(/[-:]/g, '').replace('T', '-').replace('Z', '');

    if (has('help') || has('h') || ARGV.includes('-h')) {
        say(fs.readFileSync(__filename, 'utf8').split('\n').slice(1).filter((l) => l.startsWith('//')).map((l) => l.replace(/^\/\/ ?/, '')).join('\n'));
        return;
    }
    const argErrs = checkArgs(ARGV);
    if (argErrs.length) usage(argErrs.join('; '));
    if (has('list-live')) { say(JSON.stringify(appSkills('live').live.map((s) => s.key))); return; }
    if (has('write-role-sample')) {
        const live = new Set(appSkills('live').live.map((s) => s.key));
        const rows = deriveRoleSample(live);
        const cat = git(['log', '-1', '--format=%h %cs', '--', 'design/SKILL_CATALOGUE.md']);
        const json = {
            note: 'Pinned role sample for ws-precritic --role (IMPROVEMENT_PLAN §1.4 S1). Changed only with a STATUS note.',
            how: 'node tests/scripts/ws-precritic.cjs --write-role-sample: the 20 largest families (categories) by the skill counts of the "By category" table of design/SKILL_CATALOGUE.md (ties keep catalogue order), listed in catalogue order; for each, the first row of its "Every skill" section that is a live skill (not retired) in js/modules/data.js.',
            catalogue: cat || null,
            pinned: started.slice(0, 10),
            skills: rows.map((r) => r.skill),
            families: rows,
        };
        const outFile = arg('out', ROLE_SAMPLE);
        fs.mkdirSync(path.dirname(outFile), { recursive: true });
        fs.writeFileSync(outFile, JSON.stringify(json, null, 1) + '\n');
        say(`wrote ${rel(path.resolve(outFile))}: ${rows.map((r) => r.skill).join(', ')}`);
        say(`${TOOL}: OK (role sample)`);
        return;
    }

    const batchKeys = argAll('batch');
    const wantSkills = [...new Set([...argAll('skill'), ...batchKeys])];
    const copyLight = has('copy-light') || batchKeys.length > 0;
    if (copyLight && !wantSkills.length) usage('--copy-light needs --skill (or --batch)');
    const template = arg('template', null);
    let role = arg('role', null);
    const teacher = has('teacher');
    // the lesson scope (lessons-first): --lesson <detailed id> (not with --teacher) and --unit <queue unit id>
    const lessonScope = teacher ? [] : argAll('lesson');
    const unitIds = argAll('unit');
    const detailedIds = fs.readdirSync(path.join(ROOT, 'js/modules/lessons/detailed')).filter((f) => /\.js$/.test(f) && f !== 'index.js').map((f) => f.replace(/\.js$/, ''));
    for (const l of lessonScope) if (!detailedIds.includes(l)) usage(`--lesson ${l}: not a detailed lesson (js/modules/lessons/detailed/: ${detailedIds.join(', ')}); a WRM site lesson goes with --teacher`);
    const unitInfo = [];
    if (unitIds.length) {
        const q = JSON.parse(fs.readFileSync(path.join(ROOT, 'design/lessons-first/queue.json'), 'utf8'));
        for (const u of unitIds) {
            const unit = (q.units || []).find((x) => x.id === u);
            if (!unit) usage(`--unit ${u}: not a unit of design/lessons-first/queue.json`);
            const built = (unit.lessons || []).map((l) => ({ step: l.id, id: String(l.long || '').split(':')[0].trim() })).filter((l) => l.id);
            const missing = (unit.lessons || []).filter((l) => l.ccssLesson && !l.long).map((l) => l.id);
            unitInfo.push({ unit: u, built, missing });
        }
    }
    const lessons = [...new Set([...lessonScope, ...unitInfo.flatMap((u) => u.built.map((b) => b.id))])].filter((l) => detailedIds.includes(l));
    if (lessons.length && !role) role = 'lesson';
    const student = has('student');
    if (!wantSkills.length && !template && !role && !teacher && !student && !unitIds.length) usage('give a scope: --skill, --template, --role, --lesson, --unit, --teacher or --student');
    if (role) {
        const R = sheetRoles();
        const ok = new Set([...R.roles, ...Object.keys(R.aliases)]);
        if (!ok.has(role)) usage(`--role ${role}: not a role buildSheet composes (js/modules/sheet/roles/index.js): ${R.roles.join(', ')}; aliases ${Object.entries(R.aliases).map(([a, b]) => `${a}=${b}`).join(', ')}`);
        if (R.aliases[role]) { process.stderr.write(`${TOOL}: --role ${role} is an alias of ${R.aliases[role]}; running ${R.aliases[role]}\n`); role = R.aliases[role]; }
    }

    const dry = has('dry-run');
    const logs = path.resolve(arg('logs', `/tmp/mq-precritic/${stamp}-${process.pid}`));
    if (!dry) fs.mkdirSync(logs, { recursive: true });
    const ctx = { batch: batchKeys, copyLight, samplePath: path.join(logs, batchKeys.length ? 'copy-light-batch-sample.json' : 'copy-light-sample.json'), sampleCap: arg('sample-cap', null), logs, template, role, teacher, grade: arg('grade', null), lesson: teacher ? arg('lesson', null) : null, lessons, unitInfo, timeoutMin: +arg('timeout', '90'), skills: [], roleSample: [], live: [], templateScan: null, student };

    // ---- scope: skills (validated against the live list), the template's skills, the role sample
    let scanNote = '';
    if (wantSkills.length || template) {
        const info = appSkills(template ? 'templates' : 'live');
        ctx.live = info.live;
        const byKey = new Map(info.live.map((s) => [s.key, s]));
        const pick = [];
        for (const w of wantSkills) {
            const hit = byKey.get(w) || (!w.includes(':') ? info.live.filter((s) => s.id === w) : []);
            const list = Array.isArray(hit) ? hit : hit ? [hit] : [];
            if (!list.length) usage(`"${w}" is not a live skill (give category:skill)`);
            if (list.length > 1) usage(`"${w}" names ${list.length} skills (${list.map((s) => s.key).join(', ')}): give category:skill`);
            pick.push(list[0]);
        }
        if (template) {
            // every live skill that draws the template on ANY of its 8 seeded items (not only where it is the most drawn)
            const tpl = (s) => info.templates[s.key] || {};
            const tsk = info.live.filter((s) => (tpl(s)[template] || 0) > 0);
            const allErr = info.live.filter((s) => (tpl(s).error || 0) >= 8).map((s) => s.key);
            const someErr = info.live.filter((s) => (tpl(s).error || 0) > 0 && (tpl(s).error || 0) < 8).map((s) => `${s.key} (${tpl(s).error}/8)`);
            const notTop = tsk.filter((s) => tpl(s)[template] !== Math.max(...Object.values(tpl(s)))).map((s) => `${s.key} (${tpl(s)[template]}/8)`);
            if (!tsk.length && !allErr.length) usage(`--template ${template}: no live skill draws with it`);
            pick.push(...tsk);
            const f = [`${tsk.length} skill(s) draw ${template} on at least one of 8 seeded items${notTop.length ? `; ${notTop.length} not as the most drawn: ${listShort(notTop, 4)}` : ''}`];
            if (allErr.length) f.push(`${allErr.length} live skill(s) errored on all 8 items, so whether they draw ${template} is unknown (not checked): ${listShort(allErr)}`);
            if (someErr.length) f.push(`${someErr.length} skill(s) errored on some items: ${listShort(someErr, 4)}`);
            ctx.templateScan = synthetic('template-scan', `template ${template} skill scan`, `${info.live.length} live skills × 8 seeded items`, { result: allErr.length ? 'FAIL' : 'PASS', findings: f.join('; '), detail: allErr.slice(0, 10).map((k) => `generation errored on every seeded item: ${k}`) });
            if (allErr.length) scanNote = `; errored on every item, not checked: ${listShort(allErr, 4)}`;
        }
        const seen = new Set();
        ctx.skills = pick.filter((s) => (seen.has(s.key) ? false : seen.add(s.key)));
    }
    if (role) {
        if (!fs.existsSync(ROLE_SAMPLE)) usage(`--role needs ${rel(ROLE_SAMPLE)} (node tests/scripts/${TOOL}.cjs --write-role-sample)`);
        ctx.roleSample = JSON.parse(fs.readFileSync(ROLE_SAMPLE, 'utf8')).skills;
    }

    const fullPlan = buildPlan(ctx);
    const only = argAll('only');
    let rows = fullPlan;
    if (only.length) {
        const unknown = only.filter((id) => !fullPlan.some((g) => g.id === id));
        if (unknown.length) usage(`--only ${unknown.join(',')}: not a gate of this plan (ids: ${fullPlan.map((g) => g.id).join(', ')})`);
        rows = fullPlan.filter((g) => only.includes(g.id));
        const needs = rows.filter((g) => g.after && !only.includes(g.after)).map((g) => `${g.id} needs ${g.after}`);
        if (needs.length) usage(`--only: ${needs.join('; ')} (list it too)`);
    }
    // ---- the memory of passes (every --skill run writes it) and --between, which reads it
    let ledger = null, now = null, between = null;
    if (ctx.skills.length && !template) {
        try { ledger = new AFF.Ledger(ROOT); now = AFF.snapshot(ROOT); } catch (e) { if (has('between')) usage(`--between needs a git clone: ${e.message}`); ledger = null; }
    }
    if (has('between') && ledger) {
        if (arg('last', null)) { try { say(`${TOOL}: ${importRun(ledger, arg('last'), fullPlan, ctx)} earlier result(s) taken from ${arg('last')}`); } catch (e) { usage(`--last: ${e.message}`); } }
        between = betweenPlan(fullPlan, ctx, ledger, now);
        rows = between.rows;
    }
    const carriedSec = between ? between.carried.reduce((n, c) => n + c.seconds, 0) : 0;
    const onlyNote = only.length ? `; --only: ${rows.length} of ${fullPlan.length} gates` : between ? `; BETWEEN ROUNDS, not the go-live run: ${between.carried.length} gate(s) carried (${Math.round(carriedSec / 60)} min of checks not repeated)${between.partly.length ? `; part of the change in ${between.partly.join(', ')} shows on no compared page: the full run judges it` : ''}` : '';
    const commit = git(['rev-parse', '--short=10', 'HEAD']) || 'unknown';
    const branch = git(['rev-parse', '--abbrev-ref', 'HEAD']);
    // tracked changes anywhere, plus untracked files under the trees a lane works in
    const dirtyFiles = git(['status', '--porcelain', '--untracked-files=all']).split('\n').filter(Boolean)
        .filter((l) => !l.startsWith('??') || /^\?\? "?(js|css|tests|design)\//.test(l));
    const dirty = dirtyFiles.length > 0;
    const scopeLine = [ctx.skills.length && !template ? `--skill ${ctx.skills.map((s) => s.key).join(',')}` : '', template ? `--template ${template} (${ctx.skills.length} skills${scanNote})` : '', template && wantSkills.length ? `--skill ${wantSkills.join(',')}` : '', lessons.length || unitIds.length ? `${unitIds.map((u) => `--unit ${u}`).join(' ')}${lessonScope.length ? ` --lesson ${lessonScope.join(',')}` : ''} (${lessons.length} long lesson(s))` : '', role ? `--role ${role}` : '', teacher ? `--teacher${ctx.grade ? ` --grade ${ctx.grade}` : ''}${ctx.lesson ? ` --lesson ${ctx.lesson}` : ''}` : '', student ? '--student' : ''].filter(Boolean).join(' ');

    if (dry) {
        say(`${TOOL} plan: ${scopeLine}${onlyNote} on ${commit}${dirty ? `+dirty (${dirtyFiles.length} file(s))` : ''}; logs would go to ${logs} (${copyLight ? 'created for the copy-light sample only' : 'not created'})`);
        for (const g of rows) {
            if (g.synthetic) { say(`  [self] ${g.name} — ${g.synthetic.result}: ${g.synthetic.findings}`); continue; }
            say(`  [${g.kind}] ${g.name} — ${g.missing ? `SKIPPED-NOT-BUILT (${g.missing})` : between ? `RUNS: ${between.why.get(g.id)}` : shownCmd(g)}`);
        }
        if (between) for (const c of between.carried) say(`  [carried] ${c.g.name} — ${c.red ? `STILL RED: ${c.red}` : 'passed before'}; nothing it reads changed (${c.seconds} s)`);
        // the role cover's size and minutes, on EVERY dry run (critic roles r1 D3: a --copy-light dry run returned before it)
        if (ctx.roleCover && ctx.roleCover.plan) {
            const P = ctx.roleCover.plan;
            say(`${TOOL} role cover: ${P.skills.map((x) => `${x.skill} ${x.roles} roles (${x.rolesFrom}; roles=${(x.roleList || []).join(',')}) + ${x.variants.length} drawing variant(s) of ${x.candidates} offered value(s)${x.variants.length ? ` [${x.variants.join(', ')}]` : ''}`).join('; ')}`);
            say(`${TOOL} role cover size: ${P.units.lint} print-lint + ${P.units.band} empty-band + ${P.units.raster} raster-fit unit(s) in ${ctx.roleCover.n} shard(s); est ${P.estMin} min of slot time, ~${P.wallMin} min wall on two slots`);
        }
        if (copyLight) {
            // the copy-light verdict is quick (node, no browser): a dry run gives it, and writes the sample, so a lane knows its
            // route before it spends a run
            const cl = rows.find((g) => g.id === 'copy-light');
            fs.mkdirSync(logs, { recursive: true });
            const r = spawnSync(process.execPath, [cl.file, ...cl.args], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 << 20 });
            const out = String(r.stdout || '').split('\n').filter((l) => l.trim() && !NOISE.test(l));
            say(`${TOOL} copy-light${batchKeys.length ? ' batch' : ''} (owner rule 2026-11-13; ${rel(cl.file)}):`);
            for (const l of out) say(`  ${l}`);
            if (r.status !== 0) { say(`${TOOL}: FAIL (dry run, nothing ran; copy-light: ${(out.filter((l) => /why not/.test(l))[0] || out.slice(-1)[0] || 'error').replace(/^\s*why not: /, '')})`); process.exit(1); }
            say(`${TOOL}: OK (dry run, nothing ran; copy-light: ${batchKeys.length ? `batch on one passed template` : 'every skill eligible'}, sample ${ctx.samplePath})`);
            return;
        }
        say(`${TOOL}: OK (dry run, nothing ran)${onlyNote}`);
        return;
    }

    // ---- prerequisites (only when a browser gate will run), the runner
    const browserPlanned = rows.some((g) => g.kind === 'browser' && !g.missing);
    let pre = { bad: [] };
    if (browserPlanned) {
        // installed when missing OR older than the repo's copy (lf-engine 2026-11-12: a stale runner kept handing its
        // slot lock to orphaned Chromes); replaced by rename, so a runner already running keeps its own file
        const cur = fs.existsSync(RUNNER) ? fs.readFileSync(RUNNER, 'utf8') : null;
        if (cur !== fs.readFileSync(RUNNER_SRC, 'utf8')) {
            const tmp = `${RUNNER}.${process.pid}`;
            fs.copyFileSync(RUNNER_SRC, tmp); fs.chmodSync(tmp, 0o755); fs.renameSync(tmp, RUNNER);
            say(`${TOOL}: ${cur === null ? 'installed' : 'updated'} ${RUNNER} from ${rel(RUNNER_SRC)}`);
        }
        pre = prerequisites();
        if (pre.bad.length) {
            say(`${TOOL}: prerequisites missing, nothing ran:`);
            for (const b of pre.bad) say(`  - ${b}`);
            if (has('json')) fs.writeFileSync(path.resolve(arg('json')), JSON.stringify({ tool: TOOL, commit, dirty, started, prerequisites: pre.bad, verdict: 'FAIL (prerequisites)' }, null, 1) + '\n');
            say(`${TOOL}: FAIL (prerequisites)`);
            process.exit(2);
        }
    }

    // ---- run: node gates and browser gates side by side
    const results = new Map();
    const runnable = rows.filter((g) => !g.missing && !g.synthetic);
    process.stderr.write(`${TOOL}: ${runnable.length} gate(s) (${runnable.filter((g) => g.kind === 'browser').length} browser), logs ${logs}\n`);
    const done = new Map(); // gate id -> promise of its finishing
    const finishOf = new Map();
    for (const g of runnable) done.set(g.id, new Promise((res) => finishOf.set(g.id, res)));
    const doRun = async (g) => {
        const r = await runOne(g, ctx);
        const p = judge(g, r, (g.parse || generic)(g, r.out, r.code));
        results.set(g.id, Object.assign(r, p));
        process.stderr.write(`  ${p.result.padEnd(15)} ${g.name} (${Math.round(r.ms / 1000)} s${r.wait ? `, waited ${r.wait} s for a slot` : ''})\n`);
        finishOf.get(g.id)();
    };
    // MATHS FIRST: wrong maths makes every page check worthless, so nothing is drawn until it is right (--report-only and --only go on)
    const first = only.length || has('report-only') ? null : runnable.find((g) => g.id === 'maths-first');
    if (first && browserPlanned) {
        await doRun(first);
        const r = results.get(first.id);
        if (/^FAIL/.test(r.result)) {
            for (const l of String(r.out).split('\n').filter((x) => /^  (FAIL|  +\S)/.test(x)).slice(0, 40)) say(l);
            if (has('json')) fs.writeFileSync(path.resolve(arg('json')), JSON.stringify({ tool: TOOL, commit, dirty, started, verdict: 'FAIL (maths first)', rows: [] }, null, 1) + '\n');
            say(`${TOOL}: FAIL (maths first: ${r.findings}; the other ${runnable.length - 1} gates did not run, nothing was drawn. Fix the generator, then run this again)`);
            process.exit(1);
        }
    }
    const rest = runnable.filter((g) => !results.has(g.id));
    // a gate with `after` reads another gate's output: it starts when that gate has finished, outside the pools (so it
    // never holds a pool worker while it waits), in a chain of its own
    const deferred = runnable.filter((g) => g.after);
    const chain = (async () => {
        for (const g of deferred) {
            if (done.has(g.after)) await done.get(g.after);
            await doRun(g);
        }
    })();
    await Promise.all([
        pool(rest.filter((g) => g.kind === 'node' && !g.after), +arg('node-jobs', '3'), doRun),
        pool(rest.filter((g) => g.kind === 'browser' && !g.after), +arg('browser-jobs', '2'), doRun),
        chain,
    ]);
    // rule 0b: a coverage-matrix row that failed ONLY on RED rows (no ERROR row, nothing else wrong) is engine red when the
    // sibling comparison found every red count at or below the approved siblings: PASS (baseline), non-blocking
    const cmR = results.get('coverage-matrix'), scR = results.get('sibling-compare');
    if (cmR && scR && cmR.result === 'FAIL' && cmR.meta && cmR.meta.red > 0 && cmR.meta.err === 0 && !cmR.timedOut && scR.result.startsWith('PASS') && scR.meta && scR.meta.red >= cmR.meta.red) {
        cmR.result = 'PASS (baseline)';
        cmR.findings += `; ENGINE RED: every count of the ${cmR.meta.red} red row(s) is at or below the approved siblings (ws-sibling-compare, rule 0b), so non-blocking`;
    } else if (cmR && scR && cmR.result === 'FAIL' && cmR.meta && cmR.meta.red > 0 && scR.result === 'FAIL') {
        cmR.findings += '; the sibling comparison found counts above the approved siblings: NOT engine red (rule 0b)';
    }

    // OVERFLOW is never pinnable (lead 2026-11-13, word-stories critic r1 F2 / compare F1): ink that leaves its cell or page on
    // a role the skill offers is a FAIL even when a baseline or an approved sibling carries it - "pre-existing" hid the Reason It
    // column overflow for two rounds. A PASS (baseline) row whose output names an overflow turns FAIL.
    for (const [id, r] of results) {
        if (!r || r.result !== 'PASS (baseline)') continue;
        const hit = overflowOf(`${r.findings || ''}\n${(r.detail || []).join('\n')}\n${r.out || ''}`);
        if (hit) { r.result = 'FAIL'; r.findings = `${r.findings}; OVERFLOW IS NOT PINNABLE (lead 2026-11-13): ${hit}`; r.explainsExit = true; }
        void id;
    }

    if (ledger) { try { recordRun(ledger, now, rows, results, ctx); } catch (e) { process.stderr.write(`${TOOL}: this run is not remembered for --between: ${e.message}\n`); } }

    // ---- table
    const finished = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
    const wall = Math.round((Date.now() - T0) / 1000);
    const table = [];
    table.push(`### ws-precritic — ${scopeLine}`);
    table.push('');
    table.push(`commit \`${commit}\`${dirty ? ` + uncommitted changes (${dirtyFiles.length} file(s))` : ''}${branch ? ` (${branch})` : ''} · started ${started} · finished ${finished} · wall ${wall} s · logs \`${logs}\``);
    table.push('');
    table.push('| Gate | Scope | Result | Findings vs baseline | Seconds |');
    table.push('|---|---|---|---|---|');
    const outRows = [];
    for (const g of rows) {
        const r = results.get(g.id);
        let row;
        if (g.missing) row = { id: g.id, gate: g.name, scope: g.scope, result: 'SKIPPED-NOT-BUILT', findings: g.missing, seconds: null, wait: 0, cmd: null, exit: null, detail: [], log: null };
        else if (g.synthetic) row = { id: g.id, gate: g.name, scope: g.scope, result: g.synthetic.result, findings: g.synthetic.findings, seconds: null, wait: 0, cmd: null, exit: null, detail: g.synthetic.detail || [], log: null };
        else row = { id: g.id, gate: g.name, scope: g.scope, result: r.result, findings: r.findings, seconds: Math.round(r.ms / 1000), wait: r.wait, cmd: r.cmd, exit: r.timedOut ? 'timed out' : r.signal ? r.signal : r.code, detail: r.detail || [], log: r.logFile };
        outRows.push(row);
        const secs = row.seconds == null ? '-' : `${row.seconds}${row.wait ? ` (${row.wait} waiting)` : ''}`;
        const esc = (s) => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
        table.push(`| ${esc(row.gate)} | ${esc(row.scope)} | ${row.result} | ${esc(row.findings)} | ${secs} |`);
    }
    if (between) for (const c of between.carried) {
        const row = { id: c.g.id, gate: c.g.name, scope: c.g.scope, result: c.red ? 'FAIL' : 'CARRIED', findings: c.red ? `not run: still red, nothing it reads changed since (${c.red}); to try it again: --only ${c.again || c.g.id}` : 'passed before; nothing it reads changed since', seconds: null, wait: 0, cmd: null, exit: null, detail: [], log: null };
        outRows.push(row);
        table.push(`| ${[row.gate, row.scope, row.result, row.findings].map((x) => String(x).replace(/\|/g, '\\|').replace(/\n/g, ' ')).join(' | ')} | - |`);
    }
    const failed = outRows.filter((r) => r.result === 'FAIL');
    const notBuilt = outRows.filter((r) => r.result === 'SKIPPED-NOT-BUILT');
    const noData = outRows.filter((r) => r.result === 'SKIPPED (no rulings)' || r.result.startsWith('INCOMPLETE'));
    const na = outRows.filter((r) => r.result === 'N/A');
    const passed = outRows.filter((r) => r.result.startsWith('PASS'));
    const onBase = outRows.filter((r) => r.result === 'PASS (baseline)');
    if (failed.length) {
        table.push('');
        table.push('Failing rows (first lines; the full output is in the log):');
        for (const r of failed) {
            table.push(r.cmd ? `- **${r.gate}** (exit ${r.exit}, \`${r.log}\`); rerun alone: \`${r.cmd}\`` : `- **${r.gate}** (worked out by ${TOOL})`);
            for (const d of r.detail.slice(0, 10)) table.push(`  - \`${String(d).trim().slice(0, 220).replace(/`/g, "'")}\``);
        }
    }
    const ids = (list) => list.map((r) => r.id).join(', ');
    const counts = `${failed.length ? `${failed.length} FAIL, ` : ''}${passed.length} PASS${onBase.length ? ` (${onBase.length} on the baseline)` : ''}, ${na.length} N/A, ${notBuilt.length} SKIPPED-NOT-BUILT${between ? `, ${between.carried.length} CARRIED` : ''}${noData.length ? `, ${noData.length} SKIPPED / INCOMPLETE (no or partial rulings)` : ''} of ${outRows.length}`;
    const named = [failed.length && `FAIL: ${ids(failed)}`, na.length && `N/A (ran, nothing to check): ${ids(na)}`, notBuilt.length && `SKIPPED-NOT-BUILT (not run, not passed): ${ids(notBuilt)}`, noData.length && `SKIPPED / INCOMPLETE (no or partial rulings: not all checked, not passed): ${ids(noData)}`].filter(Boolean).join('; ');
    let verdict, exit;
    if (failed.length) { verdict = `FAIL: ${counts} (${named})`; exit = 1; }
    else if ((notBuilt.length || noData.length) && (has('strict') || between)) { verdict = `FAIL (incomplete, ${between ? '--between' : '--strict'}): ${counts} (${named})`; exit = 3; }
    else { verdict = `OK: ${counts}${named ? ` (${named})` : ''}${onlyNote}`; exit = 0; }
    if (exit && onlyNote) verdict += onlyNote;
    table.push('');
    table.push(`${TOOL}: ${verdict}`);
    say('\n' + table.join('\n'));

    if (has('json')) {
        fs.writeFileSync(path.resolve(arg('json')), JSON.stringify({
            tool: TOOL, commit, branch, dirty, dirtyFiles, started, finished, wallSeconds: wall, args: ARGV, scope: scopeLine, logs,
            baselines: { printLint: fs.existsSync(PRINT_BASE) ? rel(PRINT_BASE) : null, screenSlots: fs.existsSync(SLOTS_BASE) ? rel(SLOTS_BASE) : null, optionsVerify: fs.existsSync(OV_BASE) ? rel(OV_BASE) : null },
            skills: ctx.skills.map((s) => s.key), roleSample: ctx.roleSample, rows: outRows, verdict, markdown: table.join('\n'),
        }, null, 1) + '\n');
    }
    process.exit(has('report-only') ? 0 : exit);
}

if (require.main === module) {
    // an interrupted precritic takes its gates' process groups with it
    for (const sig of ['SIGINT', 'SIGTERM', 'SIGHUP']) {
        process.on(sig, () => {
            for (const [pid, l] of LIVE) killTree(pid, l.tree, 'SIGTERM', l.token);
            setTimeout(() => { for (const [pid, l] of LIVE) killTree(pid, l.tree, 'SIGKILL', l.token); say(`${TOOL}: FAIL (interrupted by ${sig})`); process.exit(130); }, 1500);
        });
    }
    main().catch((e) => { say(`${TOOL}: ${e && e.stack || e}`); say(`${TOOL}: FAIL (error)`); process.exit(1); });
}
module.exports = { PARSE, generic, judge, lastVerdict, runOne, killTree, descendants, checkArgs, buildPlan, shownCmd, gate, sheetRoles, ROOT };
