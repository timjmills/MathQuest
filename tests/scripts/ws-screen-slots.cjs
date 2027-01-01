// One answer area per item (owner ruling 2026-09-26): "In problems like this where they give a
// blank, it should not have a separate answer area." When a cell draws its own answer places -
// the "[ ]:[ ]" of a time, the boxes of a sentence, a fraction's two boxes, "[ ] R [ ]" - those
// places ARE the answer inputs, and the host's separate answer field is hidden.
//
// For every live skill and every screen host (the practice card, the card inside a MAP session,
// the online worksheet, the quiz)
// this renders items and reports a DOUBLED answer area: the cell holds answer places (drawn
// blanks that are not inputs, or its own inputs) AND the host's own answer field is visible.
//
//   node tests/scripts/ws-screen-slots.cjs                       # every live skill, all hosts
//   node tests/scripts/ws-screen-slots.cjs --skills measurement:time_5min,division:div_remainders
//   node tests/scripts/ws-screen-slots.cjs --category measurement --hosts card
//   node tests/scripts/ws-screen-slots.cjs --from 200 --to 300   # a slice of the skill list
//   node tests/scripts/ws-screen-slots.cjs --report-only         # print, never exit 1
//   node tests/scripts/ws-screen-slots.cjs --skills division:div_facts --hosts worksheet --uniform   # + one digit size, even rows
//
// Deploy gates (IMPROVEMENT_PLAN §1.4 S5; tests/scripts/ws-deploy-gates.sh):
//   --category c1,c2           only these categories (one or several)
//   --shard i/n                the i-th of n deterministic parts of the skill list (skill n goes to part
//                              n mod n), so two browser slots can share one sweep; applied after the filters
//   --json <file>              write every finding as {skills: {"cat:skill": ["host:kind", ...]}, findings: [...]}
//   --baseline <file>          fail only on a finding (skill + "host:kind") that the pinned file does not list;
//                              design/audit/baselines/screen-slots.json is today's pin. Listed findings that no
//                              longer occur are printed as "fixed" (tighten the pin), never failed
//   --dark                     SWEEP: dark mode (prefers-color-scheme: dark, so html.dark as the app sets it), as
//                              a pupil and as a teacher (--roles), on the fixed sample, hosts card, worksheet, quiz
//   --bigboard                 SWEEP: the teacher's Board display (body.teacher-mode.tv-bigboard, which
//                              css/teacher.css:96 and css/play-teacher.css zoom); the board shows the practice
//                              card only (teacher-shell.js startPractice maps board to practice), so host card
//   --sample <file>            the sweep sample (default tests/fixtures/precritic/sweep-sample.json: one skill per
//                              kit template, every screen host); --skills overrides it
//   --roles student,teacher    sweep roles (dark default student,teacher; bigboard teacher)
//   --write-sample <file>      derive the sample (the template of each live skill from generateQuestionFor seeds
//                              1-3, its most frequent q.cell.template, 'legacy' when none; the first skill of each
//                              template in SKILLS order) and write it; no gate runs
// A sweep adds one check to the doubled-area and paper-verb checks: LEGIBLE, any visible text or answer input in
// the whole host view (#gameView, #worksheetView, #quizTakeView incl. every state of the quiz's question dots)
// whose contrast against its own background is below the WCAG AA bar (4.5 : 1, large text 3 : 1) in the mode
// but not without it (the dark page bleeding into the cell; the board's dark frame). Contrast that is low in both is not this gate's.
// Finding kinds (the baseline's "host:kind"): doubled, paper, contrast; in a sweep the host is prefixed with the
// mode and role ("dark-teacher:worksheet:contrast").
//
// Seeded card (critic r1 N8; the S9 regression check, ws-deploy-gates session 2):
//   --seeds a-b                the card host deals generateQuestionFor({category, skill, seed}) for every seed a..b
//                              instead of one unseeded generateQuestion(), so which items a run sees no longer depends
//                              on the shard or what ran before; every seed is a render (a finding names its seed)
//   --need-ans x,y,...         with --seeds: FAIL unless the seeded card items dealt every one of these answers (the
//                              check proves it saw the case it guards, e.g. --skills measurement:reading_ruler_hard
//                              --hosts card --seeds 1-40 --need-ans 1/4,1/2,3/4: readings under an inch, which once
//                              showed the cell's own fraction boxes AND a typed fraction field)
//
// An empty run is a FAIL, never OK (critic r1 D3): an unknown --skills key, a retired skill, an unknown --category,
// a sweep sample that names a skill that is not live, a selection of 0 skills, or a run of 0 host renders each
// FAIL and name what was wrong.
// CELL-READ (lf-checks queue 20, lead 2026-11-13; the mult_facts practice card drew no [data-ws-cell], so every card-host
// check read nothing there and passed): every host render must READ a cell - the host rendered, and its B&W cell carries
// [data-ws-cell] (card #questionPaper, worksheet .ws-card-visual on EVERY card, quiz .qt-cell; MAP has no cell by design).
// A miss is the finding "host:read" ("card:read"), counted as ", U unread host(s)" in the summary line.
//   node tests/scripts/ws-screen-slots.cjs --self-test         # the selection rules on a fixture list (no browser)
//
// OPT-IN SCREEN-DIGIT (--screen-digit; lf-placevalue critic r1 F7, lead ruling D1 2026-11-07; default off, so every pin
// and deploy shard reads as before): after the host checks, each skill's practice card, online worksheet (card 1) and
// quiz question are rendered again at 1280 x 900, 1366 x 768, 820 x 1180 and 1024 x 768 (owner 2026-11-13: no phone width;
// --widths 390 still runs on request), and the item's numeral - the largest-type text run of digits in the cell (tabs, labels,
// the instruction and screen-only chrome excluded) - must be at least the host's floor (tests/lib/ws-screen-widths.cjs HOST_DIGIT_FLOOR: card and quiz 56 / 56 / 48 / 48 px at those
// widths; the online worksheet grid 29 px, the SP table's worksheet size; critic lf-tools r1 A3), in Andika at weight >= 700. A miss is the finding "host:digit" (the baseline's
// kind), e.g. "card@1280:digit". --rule-skills a:b,c:d judges it only on those skills (ws-precritic passes the lane's).
// ARRAY-ORIENT (with --array-orient, or --screen-digit; lf-ops-props r5, owner 2026-11-13): every dot array of 2+ rows a kit cell draws
//   is landscape on card 390/820/1280, worksheet, quiz and the paper Independent page S/M/L (tests/lib/ws-array-orient.cjs).
// TRAIN-FIT (with --screen-digit, or --train-fit alone; lf-ops-props r4b, lead ruling (a) 2026-11-13): on the same renders, a
// count-row train (.k2-countrow) draws its numerals at >= the SCREEN-DIGIT floor and nothing in it scrolls sideways or runs past
// its cell's edge. A miss is "host@width:train".
//   node tests/scripts/ws-screen-slots.cjs --digit-fixture file.html --viewport 1280   # the measure on a saved cell
//                              ([data-mq-digit-root] or the body): OK / FAIL (a backtest fixture)
//
// Prints one line per doubled skill x host, a count, then `ws-screen-slots: OK` or `FAIL`.
const fs = require('fs');
const path = require('path');
const { open, listSkills } = require('../lib/ws-harness.cjs');

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > -1 ? process.argv[i + 1] : d; };
const has = (k) => process.argv.includes('--' + k);
const ONLY = (arg('skills', '') || '').split(',').map((s) => s.trim()).filter(Boolean);
const CATEGORIES = (arg('category', '') || '').split(',').map((s) => s.trim()).filter(Boolean);
const DARK = has('dark');
const BIGBOARD = has('bigboard');
const SWEEP = DARK || BIGBOARD;
if (DARK && BIGBOARD) { console.log('ws-screen-slots: --dark and --bigboard are separate sweeps; run one at a time'); console.log('ws-screen-slots: FAIL'); process.exit(2); }
const MODE = DARK ? 'dark' : BIGBOARD ? 'bigboard' : '';
const ROLES = SWEEP ? (arg('roles', DARK ? 'student,teacher' : 'teacher')).split(',').map((s) => s.trim()).filter(Boolean) : [''];
const SHARD = (() => {
    const s = arg('shard', '');
    if (!s) return null;
    const m = /^(\d+)\/(\d+)$/.exec(s);
    if (!m || +m[1] < 1 || +m[1] > +m[2]) { console.log(`ws-screen-slots: bad --shard ${s} (want i/n, 1 <= i <= n)`); console.log('ws-screen-slots: FAIL'); process.exit(2); }
    return { i: +m[1], n: +m[2] };
})();
const SAMPLE_FILE = arg('sample', path.join(__dirname, '..', 'fixtures', 'precritic', 'sweep-sample.json'));
const HOSTS = (arg('hosts', BIGBOARD ? 'card' : DARK ? 'card,worksheet,quiz' : 'card,map,worksheet,quiz') || '').split(',');
// --opts '{"times":"each"}' (wave 1 C2): the skill's options in the set's option store, which every host reads.
const OPTS = arg('opts', null) ? JSON.parse(arg('opts', '{}')) : null;
// --uniform (Lane D restart critic r1 R1-16, RUBRIC C3 screen: "even cells, a consistent layout for every item of one
// skill"): the worksheet host also deals a 6-item sheet and fails `worksheet:digits` when the kit cards' digit sizes
// differ by more than 10 % (a div_facts Mix sheet drew brackets at 29 px beside 40 px fractions) and `worksheet:rows`
// when the bordered paper cells of one row of cards differ in height by more than 1 px. Only kit cards are judged.
const UNIFORM = has('uniform');
const FROM = parseInt(arg('from', '0'), 10);
const TO = parseInt(arg('to', '100000'), 10);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const fail = (why) => { console.log(`ws-screen-slots: ${why}`); console.log('ws-screen-slots: FAIL'); process.exit(2); };
const SEEDS = (() => {
    const s = arg('seeds', '');
    if (!s) return null;
    const m = /^(\d+)-(\d+)$/.exec(s);
    if (!m || +m[1] > +m[2]) fail(`bad --seeds ${s} (want a-b, a <= b)`);
    return Array.from({ length: +m[2] - +m[1] + 1 }, (_, i) => +m[1] + i);
})();
const NEED_ANS = (arg('need-ans', '') || '').split(',').map((s) => s.trim()).filter(Boolean);
if (NEED_ANS.length && !SEEDS) fail('--need-ans needs --seeds (the answers of seeded card items)');
if (SEEDS && !HOSTS.includes('card')) fail('--seeds seeds the card host; add card to --hosts');

const isLive = (s) => !!s.skillId && !s.retired && !/retired|tombstone/i.test(s.label || '') && !/^_?tomb|retired/i.test(s.skillId);   // N11: s.retired (ws-harness listSkills) as ws-node-lint counts live
/**
 * The skills a run checks, and why a selection is wrong (critic r1 D3: an empty or misspelt selection is never OK).
 * all: every SKILLS entry [{categoryId, skillId, label}]; returns {skills, errors}.
 */
function selectSkills(all, { only = [], categories = [], sample = null, from = 0, to = 100000, shard = null } = {}) {
    const errors = [];
    const live = all.filter(isLive);
    const key = (s) => `${s.categoryId}:${s.skillId}`;
    const liveKeys = new Set(live.map(key));
    const allKeys = new Set(all.map(key));
    for (const k of only) {
        if (!allKeys.has(k)) errors.push(`--skills ${k}: no such skill (want category:skill as in data.js SKILLS)`);
        else if (!liveKeys.has(k)) errors.push(`--skills ${k}: a retired skill (tombstone), not a live one`);
    }
    const cats = new Set(live.map((s) => s.categoryId));
    for (const c of categories) if (!cats.has(c)) errors.push(`--category ${c}: no such category with a live skill`);
    let skills = live;
    if (sample) {
        for (const k of sample) if (!liveKeys.has(k)) errors.push(`the sweep sample names ${k}, which is not a live skill (regenerate it: --write-sample)`);
        skills = sample.map((k) => live.find((s) => key(s) === k)).filter(Boolean);
    }
    if (only.length) skills = skills.filter((s) => only.includes(key(s)));
    if (categories.length) skills = skills.filter((s) => categories.includes(s.categoryId));
    skills = skills.slice(from, to);
    if (shard) skills = skills.filter((_, i) => i % shard.n === shard.i - 1);
    if (!errors.length && !skills.length) errors.push('the selection has 0 skills (filters, --from/--to or --shard left nothing to check)');
    return { skills, errors };
}

// ---- SCREEN-DIGIT (opt-in): the targets and the in-page measure
const SCREEN_DIGIT = has('screen-digit');
const RULE_SKILLS = (arg('rule-skills', '') || '').split(',').map((x) => x.trim()).filter(Boolean);
// Owner rule 2026-11-13 (CLAUDE.md "Fastest-implementation plan" 7): the screens are computer / Chromebook (1280-1366 px)
// and tablet (820-1024 px); there is no phone width. The SP digit floors (WORKSHEET_DESIGN_STANDARD SP table: 40 / 48 / 56
// px at 375 / 768 / 1440) map 1280 and 1366 to the 56 px floor and 820 and 1024 to the 48 px floor (the standard names no
// 1024 or 1366 row; each takes the floor of the bracket it falls in). 390 stays known so `--widths 390` still runs on request.
// The floors come from ONE table, tests/lib/ws-screen-widths.cjs HOST_DIGIT_FLOOR (critic lf-tools r1 A3, lead ruling
// 2026-11-13): card and quiz 56 / 56 / 48 / 48 px at 1280 / 1366 / 820 / 1024; the online WORKSHEET grid 29 px (the SP
// table's worksheet size) at every width. DIGIT_FLOORS keeps the card floor per width (the viewport list and --digit-fixture).
const SW = require('../lib/ws-screen-widths.cjs');
const DIGIT_FLOORS = Object.fromEntries(Object.keys(SW.DIGIT_FLOOR).map((w) => [w, { h: SW.heightOf(+w), px: SW.digitFloor('card', +w) }]));
const DIGIT_DEFAULT_WIDTHS = [...SW.SCREEN_WIDTHS];
const DIGIT_VIEWPORTS = ((arg('widths', '') || arg('digit-widths', '')) ? (arg('widths', '') || arg('digit-widths', '')).split(',').map((x) => parseInt(x, 10)) : DIGIT_DEFAULT_WIDTHS)
    .filter((w) => DIGIT_FLOORS[w]).map((w) => ({ w, h: DIGIT_FLOORS[w].h, px: DIGIT_FLOORS[w].px }));
/** The verdict on one measured numeral {px, weight, family} at a viewport width: null when it passes, else why. */
// Lead ruling T2 (2026-11-07): the size floor holds for every skill; weight >= 700 only where the paper prints the numeral
// bold - the place-value numerals (`bold`, true for placevalue:*). add_facts and other non-bold skills are exempt.
const BOLD_NUMERAL = (key) => /^placevalue:/.test(String(key || ''));
// Lead ruling 2026-11-13 (lf-hosts critic r1 F1): the online worksheet's floor is 29 px at every width - ONE table
// (tests/lib/ws-screen-widths.cjs WORKSHEET_DIGIT_PX / HOST_DIGIT_FLOOR).
const WORKSHEET_DIGIT_PX = SW.WORKSHEET_DIGIT_PX;
// (lead ruling 2026-11-13 21:21 b: a cell with NO numeral - a number-name skill's card or quiz, "twenty-six" - is SKIPPED, not
// failed: SCREEN-DIGIT judges a numeral's size and there is none; the run lists it as a SKIP note)
const NO_NUMERAL = (m) => !m || !(m.px > 0);
// (lead ruling 2026-11-13 21:21 a, LEAD_DECISIONS: the worksheet floor is the shared table's 29 px - SW.digitFloor - and a
// worksheet already raised above it that passed is held there by a RATCHET pin, design/audit/baselines/screen-digit-ratchet.json
// {"cat:skill": {"worksheet": px}}: it may not fall back to 29)
const RATCHET = (() => { try { return JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', '..', 'design/audit/baselines/screen-digit-ratchet.json'), 'utf8')).skills || {}; } catch (e) { return {}; } })();
// (lf-ops divship merge: an entry is px at every width, or {width: px} for a raise that follows the host's widths - div_facts'
// worksheet took the card floor, 56 at 1280 / 1366 and 48 at 820 / 1024: lead D8 ruling 2026-11-13, backtest screen-digit-ws-divfacts)
const ratchetPx = (key, host, width) => { const v = (RATCHET[key] || {})[host]; return Number(v && typeof v === 'object' ? v[width] : v) || 0; };
function digitVerdict(m, width, bold = true, host = 'card', minPx = 0) {
    const px = Math.max(SW.digitFloor(host, width) || 0, minPx) || 0;
    const vp = px ? { w: width, px } : { w: 1280, px: SW.digitFloor(host, 1280) || 56 };
    if (NO_NUMERAL(m)) return null;
    const why = [];
    if (m.px < vp.px - 0.5) why.push(`${Math.round(m.px * 10) / 10} px (want >= ${vp.px} px on the ${host} at ${vp.w})`);
    if (bold && !(Number(m.weight) >= 700)) why.push(`weight ${m.weight} (want >= 700)`);
    if (!/andika/i.test(String(m.family || '').split(',')[0])) why.push(`font ${String(m.family || '').split(',')[0].trim() || '?'} (want Andika)`);
    return why.length ? `the numeral "${m.text}" is ${why.join(', ')}` : null;
}
// ---- TRAIN-FIT (lf-ops-props r4b, lead ruling (a) 2026-11-13 on the count-row screen train): on every host a count-row train
// (.k2-countrow) draws its numerals at the SCREEN-DIGIT floor (the host never shrinks the drawing under it) and has NO horizontal
// overflow - no element in it scrolls sideways (scrollWidth > clientWidth: the old swipe row) and no ink runs past its cell's edge.
// Runs with --screen-digit (beside it) or --train-fit alone; a page with no count-row train is not judged.
const TRAIN_FIT = has('train-fit') || SCREEN_DIGIT;
// ---- SCREEN-CLIP (lf-ops sizes r2, critic r1 F6: area_model_4by1's 4th part was cut off in the quiz at 820 / 1024 / 1280 and on
// the 820 card): on the same renders, every kit cell's INK - each drawn element of nonzero size inside [data-ws-cell] - lies inside
// the box that shows it: no ancestor between the cell and the host root (both included) that clips (overflow not visible)
// hides any of it sideways. A miss is "host@width:clip". Runs with --screen-digit or --screen-clip alone.
const SCREEN_CLIP = has('screen-clip') || SCREEN_DIGIT;
// ---- SCREEN-CARET (lf-ops sizes critic r2 N6; runs with SCREEN-CLIP): a focused EMPTY answer box of an area model looks like its
// unfocused neighbours inside its ring - its caret, a black line as tall as the box standing in the middle, read as a divider. A
// miss is "host@width:caret": an area-model box whose caret is drawn.
/** In the page: the area-model answer inputs under `rootSel` that draw a caret while empty. */
function MEASURE_CARET(rootSel) {
    const root = document.querySelector(rootSel);
    return root ? [...root.querySelectorAll('input.area-model-input, input.area-model-total')].filter((e) => {
        if (e.value || !e.getBoundingClientRect().width || getComputedStyle(e).textAlign !== 'center') return false;
        const c = getComputedStyle(e).caretColor;
        return !(c === 'transparent' || /^rgba\(.*,\s*0\)$/.test(c));
    }).map((e) => e.getAttribute('data-ws-slot')) : [];
}
// ---- SCREEN-WORK (lf-ops sizes critic r3 F10 / F11 / F13; runs with SCREEN-CLIP). A long-multiplication cell: the first focus is
// the ones box of the first partial row and Tab visits every box in the order it is written (SP-20) - a place, the carry into
// the next place, that place, row by row, the answer last ("host@width:order"); the line above the cell is an instruction, never
// the sum again (":line"). A stack's carry strip is one strip: its boxes touch and each fills its track (SL-12, ":strip").
/** In the page: the long-multiplication boxes in written order, tagged data-mq-chk="k", and the prompt line; null when none. */
function MARK_WORK(rootSel) {
    const root = document.querySelector(rootSel);
    const g = root && root.querySelector('.ws-ops-longmult');
    if (!g) return null;
    const key = (el) => {
        const l = el.getAttribute('aria-label') || '';
        const pl = Number((/place (\d+)/.exec(l) || [])[1]);
        const row = (/row (\d+)/.exec(l) || [])[1];
        if (el.classList.contains('mq-opswork')) return (row ? Number(row) : 90) * 1000 + pl * 10 + (/^carry/.test(l) ? 0 : 1);
        const slots = [...g.querySelectorAll('[data-ws-slot^="t-"]')].length;
        const i = Number(String(el.closest('[data-ws-slot]').getAttribute('data-ws-slot')).slice(2));
        return 90000 + (slots - 1 - i) * 10 + 1;
    };
    const boxes = [...g.querySelectorAll('input')].filter((e) => e.getBoundingClientRect().width).sort((a, b) => key(a) - key(b));
    boxes.forEach((b, k) => { b.dataset.mqChk = String(k); });
    const cell = g.closest('.mq-qtpaper, .mq-wspaper, #questionPaper, .problem-card') || root;
    const line = [...cell.querySelectorAll('.mq-instr-text, .mq-instr, #questionText, .qt-question-text, .ws-card-text')].concat([...root.querySelectorAll('#questionText')])
        .filter((e) => e.getBoundingClientRect().width && !g.contains(e)).map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.mq-sr').forEach((x) => x.remove()); return c.textContent.trim(); }).filter(Boolean);
    return { n: boxes.length, line: line[0] || '', first: document.activeElement ? document.activeElement.dataset.mqChk || '' : '' };
}
/** In the page: the carry strips under `rootSel` that are not one strip - [px of the widest gap]. */
function MEASURE_STRIP(rootSel) {
    const root = document.querySelector(rootSel);
    return root ? [...root.querySelectorAll('.ws-stack')].map((s) => {
        const b = [...s.querySelectorAll('.rg[data-ws-seg] > input.mq-carry')].map((e) => e.getBoundingClientRect()).filter((r) => r.width);
        return b.reduce((m, r, i) => (i ? Math.max(m, r.left - b[i - 1].right) : m), 0);
    }).filter((x) => x > 1).map((x) => Math.round(x * 10) / 10) : [];
}
// ---- SCREEN-BOX-GAP (lf-ops sizes r3 area, critic F14 / F15; runs with SCREEN-CLIP): on an area model, an answer box stands clear of
// the lines round it - at least 4 px to its part's own rules (the worksheet's 48 px boxes sat 1 px from the grid lines and read as
// double lines) - and the model stands at least 8 px inside its cell's border (the quiz at 820 px: the 4th part lay on it).
/** In the page: the area models under `rootSel` with a box or a side too close to a line - [{what, px}]. */
function MEASURE_BOX_GAP(rootSel) {
    const root = document.querySelector(rootSel);
    const out = [];
    for (const m of root ? root.querySelectorAll('.ws-ops-area-model') : []) {
        const parts = [...m.querySelectorAll('input[data-ws-slot^="part-"]')].filter((e) => e.getBoundingClientRect().width > 0);
        if (!parts.length) continue;
        let box = Infinity, side = Infinity;
        for (const e of parts) {
            const r = e.getBoundingClientRect(), b = e.parentElement.getBoundingClientRect();
            box = Math.min(box, r.left - b.left, b.right - r.right, r.top - b.top, b.bottom - r.bottom);
        }
        let frame = m;
        while (frame && frame !== root && !(parseFloat(getComputedStyle(frame).borderRightWidth) > 0)) frame = frame.parentElement;
        if (frame && frame !== root) {
            const f = frame.getBoundingClientRect(), w = parseFloat(getComputedStyle(frame).borderRightWidth);
            for (const e of parts) side = Math.min(side, f.right - w - e.parentElement.getBoundingClientRect().right);
        }
        // (critic sizes r4 N1: the side factor stood 1 to 2 px from the model's left line on the worksheet)
        const rail = parts[0].parentElement.parentElement, lab = rail.previousElementSibling;
        if (lab && lab.textContent.trim()) {
            const rg = document.createRange(); rg.selectNodeContents(lab);
            const gap = rail.getBoundingClientRect().left - rg.getBoundingClientRect().right;
            if (gap < 4) out.push({ what: 'the side number to the grid line', px: Math.round(gap * 10) / 10 });
        }
        if (box < 4) out.push({ what: 'an answer box to its grid line', px: Math.round(box * 10) / 10 });
        if (side < 8) out.push({ what: 'the model to the cell border', px: Math.round(side * 10) / 10 });
    }
    return out;
}
/** In the page: the cells under `rootSel` whose ink a clipping box (or the root) cuts - [{tmpl, by, mm}] (empty when none). */
function MEASURE_CLIP(rootSel) {
    const root = document.querySelector(rootSel);
    if (!root) return [];
    const out = [];
    const px2mm = 25.4 / 96;
    // (a box that clips - overflow other than visible - between an ink element and the host root; a scroller the pupil pans,
    // [data-mq-scroll], is not a clip; the host VIEW itself - #gameView, #worksheetView - is not judged: it re-lays out for a
    // beat after a viewport change. The cell's own box is a bound too: ink outside the frame reads as cut off.)
    const clipsCache = new Map();
    const clipsOf = (el, cell) => {
        if (clipsCache.has(el)) return clipsCache.get(el);
        let r;
        if (!el || el === root) r = [];
        else {
            const cs = getComputedStyle(el);
            const own = el !== cell && !el.classList.contains('view') && !el.hasAttribute('data-mq-scroll') && !el.closest('[data-mq-scroll]') && (cs.overflowX !== 'visible' || cs.overflowY !== 'visible');
            r = (own ? [el] : []).concat(el === cell ? [] : clipsOf(el.parentElement, cell));
        }
        clipsCache.set(el, r);
        return r;
    };
    const name = (c) => `${c.tagName.toLowerCase()}${c.id ? '#' + c.id : ''}${c.classList[0] ? '.' + c.classList[0] : ''}`;
    for (const cell of [...root.querySelectorAll('[data-ws-cell]')].filter((c) => c.getBoundingClientRect().width > 0 && !c.parentElement.closest('[data-ws-cell]'))) {
        let worst = null;
        const above = clipsOf(cell.parentElement, null);
        for (const e of cell.querySelectorAll('*')) {
            if (e.closest('[data-mq-scroll]')) continue;
            const r = e.getBoundingClientRect();
            if (r.width < 1 || r.height < 1) continue;
            const cs = getComputedStyle(e);
            if (cs.visibility === 'hidden' || cs.display === 'none' || Number(cs.opacity) === 0) continue;
            for (const c of [cell].concat(clipsOf(e.parentElement, cell), above)) {
                const b = c.getBoundingClientRect();
                const over = Math.max(b.left - r.left, r.right - b.right);
                if (over > 2 && (!worst || over > worst.over)) worst = { over, by: name(c), el: name(e) };
            }
        }
        if (worst) out.push({ tmpl: cell.getAttribute('data-ws-cell'), by: worst.by, el: worst.el, mm: Math.round(worst.over * px2mm * 10) / 10 });
    }
    return out;
}
// ---- ARRAY-ORIENT (owner 2026-11-13 "arrays landscape so they can be bigger"; lead ruling for arrays_groups, lf-ops-props r5; the
// same rule id and semantics as the -divarray branch's ws-screen-support-eq): every dot array of 2 or more rows a kit cell draws is
// LANDSCAPE (its dots span at least as wide as high) on the card at 390 / 820 / 1280, the online worksheet, the quiz, and the paper
// Independent page at S / M / L - except an item whose payload names its reading (data-mq-reading) and the arrays-turn pair (an
// array and its turn: both orientations by design). tests/lib/ws-array-orient.cjs. Runs with --array-orient (or --screen-digit).
const ARRAY_ORIENT = has('array-orient') || SCREEN_DIGIT;
const { MEASURE_ARRAY_ORIENT, arrayOrientVerdict } = require('../lib/ws-array-orient.cjs');
/** In the page: the count-row trains under `rootSel` - {n, px (smallest numeral), scroll, past} or null when there is none. */
function MEASURE_TRAIN(rootSel) {
    const root = document.querySelector(rootSel);
    if (!root) return null;
    const trains = [...root.querySelectorAll('.k2-countrow')].filter((t) => t.getBoundingClientRect().width > 0);
    if (!trains.length) return null;
    let px = Infinity, scroll = 0, past = 0, text = '', thin = Infinity, nLines = 0;
    for (const t of trains) {
        const cell = t.closest('[data-ws-cell]') || t.closest('.mq-scell') || root;
        const cr = cell.getBoundingClientRect();
        for (const e of t.querySelectorAll('*')) {
            const r = e.getBoundingClientRect();
            if (!r.width && !r.height) continue;
            const cs = getComputedStyle(e);
            if (cs.visibility === 'hidden' || cs.display === 'none') continue;
            if (/auto|scroll|hidden/.test(cs.overflowX) && e.scrollWidth > e.clientWidth + 1 && !e.closest('.k2-tile')) scroll++;
            if (r.right > cr.right + 1 || r.left < cr.left - 1) past++;
            const own = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();
            if (/^[\d,]+$/.test(own) && e.closest('.k2-shape, .k2-given')) { const f = parseFloat(cs.fontSize); if (f < px) { px = f; text = own; } }
        }
        if (t.scrollWidth > t.clientWidth + 1) scroll++;
        // (critic cbt r1 D2: numbers a LINE - the worksheet's 250 px column stacked one number a line under arrows that point at
        // nothing. Every line of the train holds >= 3 numbers / boxes, a short LAST line excepted)
        const items = [...t.querySelectorAll('.k2-tile, .k2-given')].filter((e) => !e.parentElement.closest('.k2-tile, .k2-given') && e.getBoundingClientRect().width > 0);
        const lines = [];
        for (const e of items) { const r = e.getBoundingClientRect(); const cy = (r.top + r.bottom) / 2; const ln = lines.find((l) => Math.abs(l.cy - cy) < Math.max(8, r.height / 2)); if (ln) ln.n++; else lines.push({ cy, n: 1 }); }
        lines.sort((a, b) => a.cy - b.cy);
        if (items.length >= 3) lines.forEach((l, i) => { if (l.n < 3 && !(i === lines.length - 1 && lines.length > 1)) thin = Math.min(thin, l.n); });
        nLines = Math.max(nLines, lines.length);
    }
    return { n: trains.length, px: px === Infinity ? 0 : px, text, scroll, past, thin: thin === Infinity ? 0 : thin, nLines };
}
/** The verdict on a measured train at a viewport: null when it passes. */
function trainVerdict(m, width, host = 'card') {
    if (!m) return null;
    // (the host's own floor - ONE table, tests/lib/ws-screen-widths.cjs HOST_DIGIT_FLOOR: the online worksheet 29 px, lead 2026-11-13)
    const vp0 = DIGIT_VIEWPORTS.find((v) => v.w === width) || DIGIT_VIEWPORTS[0];
    const vp = { w: vp0.w, px: SW.digitFloor(host, width) || vp0.px };
    const why = [];
    if (m.px && m.px < vp.px - 0.5) why.push(`its numeral "${m.text}" is ${Math.round(m.px * 10) / 10} px (want >= ${vp.px} px at ${vp.w}: the host shrank the train)`);
    if (m.scroll) why.push(`${m.scroll} part(s) scroll sideways (no horizontal scroll or swipe)`);
    if (m.past) why.push(`${m.past} part(s) run past the cell's edge`);
    // (390 px is no longer a host - owner plan 2026-11-13, critic cbt r1 D10 out of scope: numbers a line judged at 820 / 1280)
    if (m.thin && width >= 600) why.push(`a line holds ${m.thin} number(s) (want >= 3 a line, a short last line excepted; ${m.nLines} lines; critic cbt r1 D2)`);
    return why.length ? `the count-row train: ${why.join('; ')}` : null;
}
/**
 * CELL-READ (lf-checks queue 20; lf-ops divarray critic, lead 2026-11-13: the mult_facts practice card drew no [data-ws-cell],
 * so every card-host check read nothing there and passed). A host render reads as checked only when the host rendered and
 * its B&W cell carries [data-ws-cell] (the worksheet's .ws-card-visual, the quiz's .qt-cell, the card's #questionPaper).
 * MAP borrows the card with the paper wrapper off (no cell by design): there only a missing drawing is a finding.
 * r: DETECT's result (null when the host did not render). Returns null when the render was read, else why not.
 */
function readVerdict(host, r) {
    if (!r) return 'the host rendered nothing (0 cells read)';
    if (r.error) return `${r.error} (0 cells read)`;
    if (host !== 'map' && !(r.cells > 0)) return `0 [data-ws-cell] cells on the ${host} host: its checks read nothing (the worksheet and quiz cells carry it; screen parity)`;
    return null;
}
/**
 * In the page: the largest-type run of digits under `rootSel` (labels, tabs, the instruction, screen-only chrome out).
 * A number inside an SVG is measured as the pupil sees it: its font-size is in the drawing's own units, so it is multiplied by the
 * scale the drawing is shown at (getScreenCTM). Lane numberline, lead ruling 2027-01-01: 9.9 units shown at 57 px read as 9.9 px.
 */
function MEASURE_DIGIT(rootSel) {
    const root = document.querySelector(rootSel);
    if (!root) return null;
    let best = null;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
        const el = n.parentElement;
        const t = n.nodeValue.trim();
        if (!/\d/.test(t) || !el || !el.getClientRects().length) continue;
        // (lead ruling 2026-11-13 21:21 d: the worksheet card's number badge "1" - .mq-wsbar, Nunito 16 px chrome - and its hint
        // popup are not the item's numeral; number_word_form's worksheet read the badge when its paper held no numeral)
        if (el.closest('.ws-tab, [data-ws-label], .ws-letter, .mq-instr, .mq-tn-count, [data-mq-screen-only], .pv-tracks tr:first-child, input, button, label, .mq-wsbar, .hint-popup')) continue;
        const cs = getComputedStyle(el);
        const m = el.ownerSVGElement && typeof el.getScreenCTM === 'function' ? el.getScreenCTM() : null;
        const px = Math.round((parseFloat(cs.fontSize) || 0) * (m ? Math.hypot(m.a, m.b) : 1) * 10) / 10;
        if (!best || px > best.px) best = { px, weight: cs.fontWeight, family: cs.fontFamily, text: t.slice(0, 16) };
    }
    return best;
}

// --print-widths (ws-screen-widths-plan, lf-hosts critic r2 F2): the widths the SCREEN-DIGIT pass renders (--screen-digit), else
// the one host-check width, then exit
if (has('print-widths')) { console.log(`widths: ${SCREEN_DIGIT ? DIGIT_VIEWPORTS.map((v) => v.w).join(',') : (has('bigboard') ? 1366 : 1280)}`); process.exit(0); }
if (has('self-test')) {
    const L = [
        { categoryId: 'measurement', skillId: 'time_5min', label: 'Time' }, { categoryId: 'measurement', skillId: 'reading_ruler_hard', label: 'Ruler' },
        { categoryId: 'addition', skillId: 'add_facts', label: 'Facts' }, { categoryId: 'addition', skillId: 'old_one', label: 'Old (retired)' },
        { categoryId: 'graveyard', skillId: '_tomb_1', label: 'tombstone' }, { categoryId: 'addition', skillId: 'flagged', label: 'Flagged', retired: true },
    ];
    const cases = [
        ['--skills of a skill flagged retired: true', { only: ['addition:flagged'] }, /retired skill/],
        ['--category measurment (a typo)', { categories: ['measurment'] }, /--category measurment: no such category/],
        ['--skills nosuch:skill', { only: ['nosuch:skill'] }, /--skills nosuch:skill: no such skill/],
        ['--skills of a retired skill', { only: ['addition:old_one'] }, /retired skill/],
        ['--category of only tombstones', { categories: ['graveyard'] }, /--category graveyard: no such category/],
        ['a sample naming a gone skill', { sample: ['addition:add_facts', 'addition:gone'] }, /sweep sample names addition:gone/],
        ['--from past the end', { from: 50 }, /0 skills/],
        ["--shard 2/2 of 1 skill", { only: ['measurement:time_5min'], shard: { i: 2, n: 2 } }, /0 skills/],
        ['--skills measurement:time_5min (valid)', { only: ['measurement:time_5min'] }, null],
        ['--category measurement (valid)', { categories: ['measurement'] }, null],
    ];
    let bad = 0;
    // SCREEN-DIGIT (critic lf-placevalue r1 F7): expand's 24 px regular numeral at 1280 fails, a 56 px Andika 700 one passes
    const dcases = [
        ['SCREEN-DIGIT 24 px regular at 1280', { px: 24, weight: '400', family: 'Andika, sans-serif', text: '403' }, 1280, /24 px.*weight 400/],
        ['SCREEN-DIGIT 56 px Andika 700 at 1280', { px: 56, weight: '700', family: 'Andika, sans-serif', text: '403' }, 1280, null],
        ['SCREEN-DIGIT 44 px at 390 (target 40)', { px: 44, weight: '700', family: '"Andika", sans-serif', text: '7' }, 390, null],
        ['SCREEN-DIGIT 47 px at 820 (target 48)', { px: 47, weight: '700', family: 'Andika', text: '7' }, 820, /47 px/],
        ['SCREEN-DIGIT 47 px at 1024 (the 820 floor, 48)', { px: 47, weight: '700', family: 'Andika', text: '7' }, 1024, /47 px.*1024/],
        ['SCREEN-DIGIT 52 px at 1366 (the 1280 floor, 56)', { px: 52, weight: '700', family: 'Andika', text: '7' }, 1366, /52 px.*1366/],
        ['SCREEN-DIGIT 48 px at 1024 passes', { px: 48, weight: '700', family: 'Andika', text: '7' }, 1024, null],
        ['SCREEN-DIGIT T2: a regular numeral passes where the paper is not bold', { px: 60, weight: '400', family: 'Andika', text: '7', bold: false }, 1280, null],
        ['SCREEN-DIGIT a fallback face', { px: 60, weight: '700', family: 'Arial, sans-serif', text: '7' }, 1280, /font Arial/],
        ['SCREEN-DIGIT no numeral: SKIP, not a fail (lead ruling 21:21 b)', null, 1280, null],
        ['SCREEN-DIGIT worksheet ratchet: 29 px under a pinned 40 fails', { px: 29, weight: '700', family: 'Andika', text: '45', host: 'worksheet', minPx: 40 }, 1280, /29 px \(want >= 40 px on the worksheet/],
        // A3 (critic lf-tools r1; lead: the worksheet floor is the SP table's 29 px): unit_form's 29 px worksheet numeral
        // FAILED at f3ae7acca (held to the card's 56 / 48) and passes now; 28 px still fails; the card keeps its floor
        ['SCREEN-DIGIT worksheet 29 px at 1280 passes (unit_form)', { px: 29, weight: '700', family: 'Andika', text: '403', host: 'worksheet' }, 1280, null],
        ['SCREEN-DIGIT worksheet 29 px at 1366 passes', { px: 29, weight: '700', family: 'Andika', text: '403', host: 'worksheet' }, 1366, null],
        ['SCREEN-DIGIT worksheet 29 px at 820 passes', { px: 29, weight: '700', family: 'Andika', text: '403', host: 'worksheet' }, 820, null],
        ['SCREEN-DIGIT worksheet 29 px at 1024 passes', { px: 29, weight: '700', family: 'Andika', text: '403', host: 'worksheet' }, 1024, null],
        ['SCREEN-DIGIT worksheet 28 px at 1280 fails (29)', { px: 28, weight: '700', family: 'Andika', text: '403', host: 'worksheet' }, 1280, /28 px \(want >= 29 px on the worksheet at 1280\)/],
        ['SCREEN-DIGIT card 29 px at 1280 still fails (56)', { px: 29, weight: '700', family: 'Andika', text: '403', host: 'card' }, 1280, /want >= 56 px on the card/],
        ['SCREEN-DIGIT quiz 40 px at 820 fails (48)', { px: 40, weight: '700', family: 'Andika', text: '45', host: 'quiz' }, 820, /want >= 48 px on the quiz/],
        // (lf-ops divship merge: div_facts' passed worksheet raise is held by the ratchet pin at 56 / 48)
        ['SCREEN-DIGIT div_facts worksheet 40 px at 1280 fails (ratchet 56)', { px: 40, weight: '700', family: 'Andika', text: '45', host: 'worksheet', minPx: ratchetPx('division:div_facts', 'worksheet', 1280) }, 1280, /want >= 56 px on the worksheet/],
        ['SCREEN-DIGIT div_facts worksheet 48 px at 820 passes (ratchet 48)', { px: 48, weight: '700', family: 'Andika', text: '45', host: 'worksheet', minPx: ratchetPx('division:div_facts', 'worksheet', 820) }, 820, null],
        ['SCREEN-DIGIT worksheet 40 px at 1280 passes (div_facts)', { px: 40, weight: '700', family: 'Andika', text: '45', host: 'worksheet' }, 1280, null],
    ];
    // the one table: every default width has a floor on every host
    for (const h of ['card', 'quiz', 'worksheet']) for (const w of SW.SCREEN_WIDTHS) if (!SW.digitFloor(h, w)) { bad++; console.log(`  FAIL HOST_DIGIT_FLOOR has no ${h} floor at ${w}`); }
    // CELL-READ (lf-checks queue 20): a host that rendered no cell, or a cell with no [data-ws-cell], is a finding, never a pass
    const rcases = [
        ['CELL-READ card render failed', 'card', null, /rendered nothing/],
        ['CELL-READ worksheet cell missing', 'worksheet', { error: 'no cell (#ws_card_0 .mq-wspaper is not on the page)' }, /no cell/],
        ['CELL-READ card with 0 [data-ws-cell]', 'card', { cells: 0, doubled: false }, /0 \[data-ws-cell\] cells on the card host/],
        ['CELL-READ quiz with 0 [data-ws-cell]', 'quiz', { cells: 0 }, /quiz host/],
        ['CELL-READ card with 1 cell', 'card', { cells: 1 }, null],
        ['CELL-READ map (no cell by design)', 'map', { cells: 0 }, null],
        ['CELL-READ map with no drawing', 'map', { error: 'no cell' }, /no cell/],
    ];
    for (const [name, host, r, want] of rcases) {
        const v = readVerdict(host, r);
        const ok = want ? !!v && want.test(v) : v === null;
        if (!ok) bad++;
        console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${name}: ${v || 'read'}`);
    }
    for (const [name, m, wpx, want] of dcases) {
        const v = digitVerdict(m, wpx, !(m && m.bold === false), (m && m.host) || 'card', (m && m.minPx) || 0);
        const ok = want ? !!v && want.test(v) : v === null;
        if (!ok) bad++;
        console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${name}: ${v || 'passes'}`);
    }
    // (a number in an SVG, measured through its scale: MEASURE_DIGIT run on a one-number page made of stand-ins)
    const svgPage = (fontSize, scale) => {
        const el = { getClientRects: () => [1], closest: () => null, ownerSVGElement: scale ? {} : null, getScreenCTM: () => ({ a: scale, b: 0 }) };
        const nodes = [{ parentElement: el, nodeValue: '40' }];
        const was = [global.document, global.NodeFilter, global.getComputedStyle];
        global.document = { querySelector: () => ({}), createTreeWalker: () => ({ nextNode: () => nodes.shift() || null }) };
        global.NodeFilter = { SHOW_TEXT: 4 };
        global.getComputedStyle = () => ({ fontSize: `${fontSize}px`, fontWeight: '700', fontFamily: 'Andika' });
        try { return MEASURE_DIGIT('x'); } finally { [global.document, global.NodeFilter, global.getComputedStyle] = was; }
    };
    for (const [name, size, scale, want] of [
        ['SCREEN-DIGIT svg: 9.9 units shown at 57 px passes', 9.9, 57 / 9.9, null],
        ['SCREEN-DIGIT svg: 60 units shown at 20 px fails', 60, 20 / 60, /20 px \(want >= 56 px/],
        ['SCREEN-DIGIT outside an SVG the font size is the size', 56, 0, null],
    ]) {
        const v = digitVerdict(svgPage(size, scale), 1280, true, 'card', 0);
        const ok = want ? !!v && want.test(v) : v === null;
        if (!ok) bad++;
        console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${name}: ${v || 'passes'}`);
    }
    for (const [name, o, want] of cases) {
        const r = selectSkills(L, o);
        const ok = want ? r.errors.some((e) => want.test(e)) : (!r.errors.length && r.skills.length > 0);
        if (!ok) bad++;
        console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${name}: ${r.errors.length ? r.errors.join('; ') : `${r.skills.length} skill(s)`}`);
    }
    console.log(bad ? 'ws-screen-slots --self-test: FAIL' : 'ws-screen-slots --self-test: OK');
    process.exit(bad ? 1 : 0);
}

// In the page: does this cell draw answer places, and is a separate host field visible?
function DETECT(cellSel, hostSel, textSel, cellRootSel) {
    const vis = (el) => {
        if (!el || !el.isConnected) return false;
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden') return false;
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && !el.closest('[hidden], .mq-sr');
    };
    const cell = document.querySelector(cellSel);
    if (!cell) return { error: `no cell (${cellSel} is not on the page)` };
    // CELL-READ (lf-checks queue 20, lead 2026-11-13): the host's B&W cell carries [data-ws-cell] (the root itself or inside it)
    const cRoot = cellRootSel ? document.querySelector(cellRootSel) : cell;
    const wsCells = cRoot ? [cRoot, ...cRoot.querySelectorAll('[data-ws-cell]')].filter((e) => e.hasAttribute('data-ws-cell') && vis(e)).length : 0;
    const host = hostSel ? Array.from(document.querySelectorAll(hostSel)).find(vis) : null;
    const hostInput = host ? (host.matches('input') ? host : host.querySelector('input:not([type=hidden])')) : null;
    // the host's own answer area is still there, with its input showing (an input adopted into the
    // cell has left that area)
    const hostVisible = !!hostInput && vis(hostInput);
    const inHost = (el) => !!host && host.contains(el);
    // drawn answer places that are not inputs
    const SHAPES = /^(box|line|circle|time|fraction|mixed|unit|unit-open|cell|box-unknown)$/;
    const drawn = Array.from(cell.querySelectorAll('[data-mq-cell], [data-mq-blank], [data-ws-slot]')).filter((el) => {
        if (inHost(el) || !vis(el) || el.querySelector('input, select, textarea')) return false;
        if (el.matches('input, select, textarea')) return false;
        if (el.getAttribute('data-ws-graded') === '0') return false;
        if (el.hasAttribute('data-ws-slot') && !SHAPES.test(el.getAttribute('data-ws-shape') || '')) return false;
        return !(el.textContent || '').trim();
    });
    // the cell's own typed answer inputs (working rows and regroup boxes are not answers)
    const inputs = Array.from(cell.querySelectorAll('input[type=text], input:not([type]), input[inputmode]'))
        .filter((i) => vis(i) && i !== hostInput && !inHost(i) && !i.classList.contains('mq-opswork') && !i.classList.contains('mq-carry')
            && !i.classList.contains('column-carry-input') && !i.hasAttribute('data-mq-work'));
    // a legacy drawing's blank written as underscores ("5 + ___ = 8")
    let under = 0;
    const tw = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT);
    while (tw.nextNode()) {
        const t = tw.currentNode;
        if (/_{3,}/.test(t.nodeValue || '') && t.parentElement && vis(t.parentElement) && !inHost(t.parentElement)) under++;
    }
    // SUSPECTS (reported, not failed): an empty drawn box or rule the size of an answer place,
    // outside the drag / build widgets whose empty zones are drop targets
    const WIDGET = '.dnd-host, .pvdd-host, .pvb-host, .tfb-host, .b10-host, .nle-host, .cs-host, .df-host, [data-mq-model], [data-ws-zone], svg, table, .mq-kittwin, .k2-twin';
    const suspects = drawn.length || under ? [] : Array.from(cell.querySelectorAll('span, div')).filter((el) => {
        if (inHost(el) || !vis(el) || (el.textContent || '').trim() || el.querySelector('input, svg, img, canvas, select, button') || el.closest(WIDGET)) return false;
        if (el.children.length) return false;
        const cs = getComputedStyle(el);
        const bw = ['Top', 'Right', 'Bottom', 'Left'].map((k) => parseFloat(cs[`border${k}Width`]) || 0);
        const r = el.getBoundingClientRect();
        const box = bw.every((w) => w >= 1) && r.width >= 28 && r.width <= 200 && r.height >= 22 && r.height <= 110;
        const rule = bw[2] >= 1 && !bw[0] && !bw[1] && !bw[3] && r.width >= 30 && r.width <= 260;
        return box || rule;
    }).length;
    // a PAPER verb on screen (RUBRIC H7, PEDAGOGY 10.2): visible text the pupil reads, in verb
    // position (sentence start, after a sentence end or after an expression)
    const PAPER = /(^|[.?!:;]\s+|[0-9)=?]\s+)(Write|Circle|Mark|Draw|Shade|Check one|Check the|Cross out|Underline|Trace|Color|Colour|Cut out|Glue)\b(?=\s+\S)/;
    const tRoot = textSel ? document.querySelector(textSel) : cell;
    const paper = [];
    if (tRoot) {
        const w2 = document.createTreeWalker(tRoot, NodeFilter.SHOW_TEXT);
        while (w2.nextNode()) {
            const t = w2.currentNode;
            const el = t.parentElement;
            if (!el || !vis(el) || el.closest('.mq-sr, script, style, [aria-hidden="true"], .hint-popup, .qt-q-header, .mq-wsbar')) continue;
            const m = PAPER.exec((t.nodeValue || '').replace(/\s+/g, ' ').trim());
            if (m) paper.push((t.nodeValue || '').trim().slice(0, 50));
        }
    }
    return { hostVisible, drawn: drawn.length, under, inputs: inputs.length, suspects, paper, cells: wsCells,
        doubled: hostVisible && (drawn.length > 0 || inputs.length > 0 || under > 0),
        suspect: hostVisible && !(drawn.length > 0 || inputs.length > 0 || under > 0) && suspects > 0 };
}

// In the page (sweeps only): visible text and typed answer inputs in the host card whose contrast with
// their own background is below 3 : 1 in the mode AND at least 3 : 1 (or hidden) with the mode's class taken
// off (`toggle`), so only what dark mode / the board made illegible is reported. SVG text (drawn on its
// own shapes) and text over an image or a gradient are not judged.
function LEGIBLE(rootSel, toggle) {
    const root = document.querySelector(rootSel);
    if (!root) return { error: 'no host view' };
    // the quiz's question dots: every state the pupil meets (plain, answered, flagged, answered + flagged,
    // current + answered) is probed with a temporary copy of a real dot, under the real CSS
    const probes = [];
    const dot = root.querySelector('.qt-q-dot');
    if (dot) for (const st of ['', 'answered', 'flagged', 'answered flagged', 'current answered']) {
        const d = dot.cloneNode(true);
        d.className = `qt-q-dot ${st}`.trim(); d.removeAttribute('onclick'); d.style.transition = 'none';
        dot.parentNode.appendChild(d); probes.push(d);
    }
    const parse = (c) => {
        const m = /rgba?\(([^)]+)\)/.exec(c || '');
        if (!m) return null;
        const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
        return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
    };
    const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
    const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
    const vis = (el) => {
        if (!el || !el.isConnected) return false;
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) < 0.3) return false;
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && !el.closest('[hidden], .mq-sr, [aria-hidden="true"]');
    };
    // the first background behind el that is at least half opaque; null over an image or a gradient
    const bgOf = (el) => {
        for (let e = el; e; e = e.parentElement) {
            const cs = getComputedStyle(e);
            if (cs.backgroundImage && cs.backgroundImage !== 'none') return null;
            const c = parse(cs.backgroundColor);
            if (c && c.a >= 0.5) return c;
        }
        return { r: 255, g: 255, b: 255, a: 1 };
    };
    const over = (fg, bg) => ({ r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a) });
    // WCAG AA: 3 : 1 for large text (24 px, or 18.66 px bold), 4.5 : 1 for the rest
    const barOf = (el) => { const cs = getComputedStyle(el); const fs = parseFloat(cs.fontSize) || 16; return fs >= 24 || (fs >= 18.66 && Number(cs.fontWeight) >= 700) ? 3 : 4.5; };
    const contrastOf = (el) => {
        if (!vis(el)) return null;
        const bg = bgOf(el);
        const fg = parse(getComputedStyle(el).color);
        if (!bg || !fg) return null;
        return { r: ratio(over(fg, bg), bg), bar: barOf(el), fg: getComputedStyle(el).color, bg: `rgb(${[bg.r, bg.g, bg.b].map(Math.round).join(', ')})` };
    };
    const items = [];
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (tw.nextNode()) {
        const t = tw.currentNode;
        const txt = (t.nodeValue || '').trim();
        const el = t.parentElement;
        if (!txt || !el || el.closest('svg, script, style') || items.some((x) => x.el === el)) continue;
        items.push({ el, sample: txt, state: probes.includes(el) ? el.className.replace('qt-q-dot', '').trim() : (el.classList.contains('qt-q-dot') ? el.className.replace('qt-q-dot', '').trim() : undefined) });
    }
    for (const i of root.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=radio]), textarea')) items.push({ el: i, sample: `input ${i.id || i.className || ''}`.trim() });
    const flagged = items.map((x) => Object.assign(x, { c: contrastOf(x.el) })).filter((x) => x.c && x.c.r < x.c.bar);
    // only what the mode itself made illegible: the same element with the mode's class taken off
    // (html.dark, body.tv-bigboard) is at least 3 : 1 or not shown
    if (toggle && flagged.length) {
        const host = toggle.on === 'html' ? document.documentElement : document.body;
        // transitions off while the class is away: a 0.2 s colour transition (the quiz dots) would otherwise
        // report the mode's own colours as the "without" colours and hide the finding
        const still = document.createElement('style');
        still.textContent = '*, *::before, *::after { transition: none !important; }';
        document.head.appendChild(still);
        host.classList.remove(toggle.cls);
        for (const x of flagged) x.off = contrastOf(x.el);
        host.classList.add(toggle.cls);
        void document.body.offsetHeight;
        still.remove();
    }
    probes.forEach((d) => d.remove());
    const low = flagged.filter((x) => !(x.off && x.off.r < x.c.bar))
        .map((x) => `"${x.sample.slice(0, 24)}"${x.state != null ? ` (dot${x.state ? ' ' + x.state : ''})` : ''} ${x.c.r.toFixed(2)}:1 (${x.c.fg} on ${x.c.bg}${x.off ? `; ${x.off.r.toFixed(2)}:1 without ${toggle.cls}` : ''})`);
    return { low, sameWithout: flagged.length - low.length };
}

// The sweep sample: one skill per kit template (tests/fixtures/precritic/sweep-sample.json).
function readSample() {
    const j = JSON.parse(fs.readFileSync(SAMPLE_FILE, 'utf8'));
    return (j.skills || []).map((r) => r.key);
}

// The kit template each live skill draws with: the most frequent q.cell.template over seeds 1-3.
async function writeSample(page, skills, file) {
    const rows = await page.evaluate((skills) => skills.map((s) => {
        const t = {};
        for (let seed = 1; seed <= 3; seed++) {
            try {
                const q = window.generateQuestionFor({ category: s.categoryId, skill: s.skillId, seed, itemIndex: 0 });
                const id = (q && q.cell && q.cell.template) || 'legacy';
                t[id] = (t[id] || 0) + 1;
            } catch (e) { t.error = (t.error || 0) + 1; }
        }
        const top = Object.entries(t).sort((a, b) => b[1] - a[1])[0];
        return { key: `${s.categoryId}:${s.skillId}`, template: top ? top[0] : 'error' };
    }), skills);
    const first = new Map();
    const count = {};
    for (const r of rows) { count[r.template] = (count[r.template] || 0) + 1; if (!first.has(r.template) && r.template !== 'error') first.set(r.template, r.key); }
    const out = {
        note: 'Pinned sweep sample for ws-screen-slots / ws-chromebook-fit --dark and --bigboard (IMPROVEMENT_PLAN §1.4 S5, §1.6.2): every screen host (practice card, online worksheet, quiz) x one skill per kit template. The template of a skill is the most frequent q.cell.template over generateQuestionFor seeds 1-3 (\'legacy\' = no kit cell yet); the skill is the first live skill of that template in SKILLS order. Regenerate with `node tests/scripts/ws-screen-slots.cjs --write-sample tests/fixtures/precritic/sweep-sample.json` and change it only with a STATUS note.',
        hosts: ['card', 'worksheet', 'quiz'],
        derived: new Date().toISOString().slice(0, 10),
        liveSkills: rows.length,
        skills: Array.from(first.entries()).map(([template, key]) => ({ template, key, skillsOnTemplate: count[template] })),
    };
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(out, null, 2) + '\n');
    console.log(`${out.skills.length} templates over ${rows.length} live skills -> ${file}`);
}

// Put the page into the sweep's mode and role after a (re)load.
async function prep(page, role) {
    await page.evaluate((role) => {
        try { localStorage.setItem('mathquest_onboarded', '1'); } catch (e) { /* ignore */ }
        if (role && window.setUserRole) window.setUserRole(role, { persist: false });
    }, role);
}

// --digit-fixture file.html --viewport W: the SCREEN-DIGIT measure on one saved cell (a backtest fixture)
if (arg('digit-fixture', null)) {
    (async () => {
        const width = parseInt(arg('viewport', '1280'), 10);
        const vp = DIGIT_FLOORS[width] ? { w: width, h: DIGIT_FLOORS[width].h, px: DIGIT_FLOORS[width].px } : null;
        if (!vp) fail(`--viewport takes ${Object.keys(DIGIT_FLOORS).join(', ')}`);
        const app = await open({ seed: 1, viewport: { width: vp.w, height: vp.h, deviceScaleFactor: 1 } });
        try {
            await app.page.setContent(fs.readFileSync(path.resolve(arg('digit-fixture')), 'utf8').replace(/https?:\/\/(?:127\.0\.0\.1|localhost):\d+\//g, '/'), { waitUntil: 'networkidle0' });
            await app.page.evaluate(() => document.fonts && document.fonts.ready);
            const m = await app.page.evaluate(MEASURE_DIGIT, (await app.page.$('[data-mq-digit-root]')) ? '[data-mq-digit-root]' : 'body');
            // (--host worksheet|card|quiz: the host whose floor the saved cell is judged at; default the card)
            const fhost = arg('host', 'card');
            const v = digitVerdict(m, vp.w, true, fhost);
            if (NO_NUMERAL(m)) console.log('  SKIP no numeral in the cell (lead ruling 21:21 b)');
            console.log(`  measured ${m ? `"${m.text}" ${m.px} px, weight ${m.weight}, ${String(m.family).split(',')[0]}` : 'nothing'} at ${vp.w}`);
            if (v) { console.log(`  SCREEN-DIGIT: ${v}`); console.log('ws-screen-slots: FAIL'); process.exitCode = 1; } else console.log(NO_NUMERAL(m) ? `ws-screen-slots: OK (SCREEN-DIGIT SKIP: no numeral)` : `ws-screen-slots: OK (SCREEN-DIGIT at ${vp.w}: >= ${SW.digitFloor(fhost, vp.w) || vp.px} px on the ${fhost}, Andika >= 700)`);
        } finally { await app.close(); }
    })().catch((e) => { console.error(e); console.log('ws-screen-slots: FAIL'); process.exit(1); });
} else (async () => {
    const app = await open({ seed: 1, viewport: { width: BIGBOARD ? 1366 : 1280, height: BIGBOARD ? 768 : 900, deviceScaleFactor: 1 } });
    const { page } = app;
    const allSkills = await listSkills(page);
    if (arg('write-sample', null)) { await writeSample(page, allSkills.filter(isLive), arg('write-sample')); await app.close(); console.log('ws-screen-slots: OK'); return; }
    // a sweep runs on the pinned sample (one skill per kit template) unless --skills names the skills
    const SAMPLE = SWEEP && !ONLY.length ? readSample() : null;
    const sel = selectSkills(allSkills, { only: ONLY, categories: CATEGORIES, sample: SAMPLE, from: FROM, to: TO, shard: SHARD });
    if (sel.errors.length) { await app.close(); sel.errors.forEach((e) => console.log(e)); fail(`${sel.errors.length} selection error(s); nothing checked`); }
    const skills = sel.skills;
    const seen = new Map();   // --need-ans: answer -> first "skill seed n"
    if (DARK) await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'dark' }]);
    const doubled = [];
    const suspects = [];
    const paperVerbs = [];
    const contrast = [];
    const unread = [];     // CELL-READ: a host render that read 0 cells (lf-checks queue 20)
    const errors = [];
    const findings = [];   // {key, id: "host:kind", line}
    let mapOn = false;
    let checked = 0;
    let workN = 0;         // SCREEN-WORK: long-multiplication cells read
    for (const role of ROLES) {
        const tagOf = (host) => (MODE ? `${MODE}${role ? '-' + role : ''}:` : '') + host;
        // MAP turns the whole page into its session (body.map-immersive): it runs as its own pass,
        // after the other hosts, so a card render is never taken for a MAP one.
        const passes = [HOSTS.filter((h) => h !== 'map'), HOSTS.includes('map') ? ['map'] : []].filter((p) => p.length);
        for (const pass of passes) for (let n = 0; n < skills.length; n++) {
            const { categoryId: c, skillId: k } = skills[n];
            const key = `${c}:${k}`;
            if (n % 25 === 0) {
                mapOn = false;
                await page.reload({ waitUntil: 'networkidle2' });
                await page.waitForFunction(() => typeof window.generateQuestion === 'function' && !!window.SKILLS, { timeout: 30000 });
                await prep(page, role);
            }
            if (OPTS) await page.evaluate((c, k, o) => { window.clearSetOptions({ silent: true }); window.setSetOptions(c, k, o, { silent: true }); }, c, k, OPTS);
            const note = (host, r, leg, readR = r) => {
                checked++;
                const h = tagOf(host);
                const rv = readVerdict(host, readR);
                if (rv) { const l = `${key.padEnd(44)} ${h.padEnd(10)} CELL-READ ${rv}`; unread.push(l); findings.push({ key, id: `${h}:read`, line: l }); }
                if (r && r.paper && r.paper.length) { const l = `${key.padEnd(44)} ${h.padEnd(10)} paper verb on screen: "${r.paper[0]}"`; paperVerbs.push(l); findings.push({ key, id: `${h}:paper`, line: l }); }
                if (r && r.doubled) { const l = `${key.padEnd(44)} ${h.padEnd(10)} host field + ${r.drawn} drawn place(s), ${r.under} underscore blank(s), ${r.inputs} cell input(s)${r.seedNote || ''}`; doubled.push(l); findings.push({ key, id: `${h}:doubled`, line: l }); }
                else if (r && r.suspect) suspects.push(`${key.padEnd(44)} ${h.padEnd(10)} host field + ${r.suspects} empty drawn box(es) (check by eye)`);
                if (leg && leg.low && leg.low.length) { const l = `${key.padEnd(44)} ${h.padEnd(10)} ${leg.low.length} low-contrast text(s), e.g. ${leg.low[0]}`; contrast.push(l); findings.push({ key, id: `${h}:contrast`, line: l }); }
            };
            const legible = (sel) => (SWEEP ? page.evaluate(LEGIBLE, sel, DARK ? { on: 'html', cls: 'dark' } : { on: 'body', cls: 'tv-bigboard' }) : null);
            try {
                if (pass.includes('card')) for (const seed of SEEDS || [null]) {
                    const ok = await page.evaluate((c, k, board, seed) => {
                        try {
                            const st = window.state; st.quizMode = false; st.category = c; st.skill = k; st.gameMode = 'practice'; st.isMixedMode = false; st.hasAnswered = false;
                            window.showView('gameView');
                            // the teacher's Board display (teacher-shell.js startPractice, run.mode 'board')
                            if (board) document.body.classList.add('tv-bigboard');
                            // --seeds: the seeded item (generateQuestionFor runs the same generateQuestion, practice mode)
                            st.currentQ = seed == null ? window.generateQuestion() : window.generateQuestionFor({ category: c, skill: k, seed });
                            if (!st.currentQ) return 'none';
                            window.renderQuestion();
                            if (board) document.body.classList.add('tv-bigboard');
                            // the board must really be on: the teacher's full-screen frame (css/play-teacher.css)
                            if (board && getComputedStyle(document.getElementById('gameView')).position !== 'fixed') return 'board';
                            return { ans: String(st.currentQ.ans), type: st.currentQ.answerType || '' };
                        } catch (e) { return false; }
                    }, c, k, BIGBOARD, seed);
                    if (ok === 'board') throw new Error('the Board display did not engage (#gameView is not the fixed board frame)');
                    if (ok === 'none') throw new Error(`card: the generator dealt no item${seed == null ? '' : ` for seed ${seed}`}`);
                    if (!ok) note('card', null, null);
                    if (ok) {
                        await sleep(350);
                        const r = await page.evaluate(DETECT, '#visualAid', '#answerInputArea', '#questionPaper', '#questionPaper');
                        if (seed != null) {
                            if (!seen.has(ok.ans)) seen.set(ok.ans, `${key} seed ${seed}`);
                            if (r && r.doubled) r.seedNote = ` [seed ${seed}, answer ${ok.ans}, answerType ${ok.type}]`;
                        }
                        note('card', r, await legible('#gameView'));
                    }
                }
                if (pass.includes('map')) {
                    // MAP borrows the practice card with the paper wrapper off (the owner's time card)
                    if (!mapOn) {
                        await page.evaluate(() => { try { window.startMapSession({ tier: 'mixed', bands: ['161-170', '171-180', '181-190', '191-200'], domains: ['OA', 'NO', 'MD', 'G'], itemCount: 0, mode: 'practice' }); } catch (e) { /* no MAP */ } });
                        await sleep(1200);
                    }
                    const ok = await page.evaluate(async (c, k) => {
                        try {
                            const st = window.state;
                            st.category = c; st.skill = k; st.hasAnswered = false;
                            st.currentQ = window.generateQuestionFor({ category: c, skill: k, seed: 11 });
                            window.renderQuestion(); return !!st.mapMode;
                        } catch (e) { return false; }
                    }, c, k);
                    mapOn = ok;
                    if (ok) { await sleep(350); note('map', await page.evaluate(DETECT, '#visualAid', '#answerInputArea', '#questionCard'), await legible('#gameView')); }
                }
                if (pass.includes('worksheet')) {
                    const ok = await page.evaluate((c, k) => {
                        try {
                            const st = window.state; st.category = c; st.skill = k; st.gameMode = 'worksheet'; st.isMixedMode = false; st.problemCount = 2;
                            window.initWorksheet(); return true;
                        } catch (e) { return false; }
                    }, c, k);
                    if (!ok) note('worksheet', null, null);
                    if (ok) {
                        await sleep(450);
                        const nq = await page.evaluate(() => (window.state.worksheetQs || []).length);
                        let worst = null;
                        let leg = null;
                        let unreadR = nq ? null : { error: 'the worksheet dealt 0 cards' };   // CELL-READ: every card must read
                        for (let i = 0; i < nq; i++) {
                            const r = await page.evaluate(DETECT, `#ws_card_${i} .mq-wspaper`, `#ws_card_${i} .mq-answerrow`);
                            if (SWEEP && !leg) leg = await legible('#worksheetView');
                            if (!unreadR && readVerdict('worksheet', r)) unreadR = Object.assign({}, r || {}, { error: r && r.error ? `card ${i + 1}: ${r.error}` : undefined, cells: r ? r.cells : 0 });
                            if (r && r.doubled) { worst = r; break; }
                            worst = worst || r;
                        }
                        note('worksheet', worst, leg, unreadR || worst);
                        if (UNIFORM) {
                            const u = await page.evaluate(async (c, k) => {
                                const st = window.state; st.category = c; st.skill = k; st.gameMode = 'worksheet'; st.isMixedMode = false; st.problemCount = 6;
                                window.initWorksheet();
                                await new Promise((r) => setTimeout(r, 1100));   // the worksheet's layout passes (80 / 320 / 900 ms)
                                const cards = [...document.querySelectorAll('#worksheetGrid > .problem-card.mq-wscard')].filter((cd) => cd.querySelector('.ws-card-visual .mq-kit'));
                                const digitPx = (cd) => {
                                    let mx = 0;
                                    const w = document.createTreeWalker(cd.querySelector('.ws-card-visual'), NodeFilter.SHOW_TEXT);
                                    for (let n = w.nextNode(); n; n = w.nextNode()) {
                                        const el = n.parentElement;
                                        if (!/\d/.test(n.nodeValue) || !el || !el.offsetParent || el.closest('.mq-instr, .mq-tn-count, [data-mq-screen-only]')) continue;
                                        mx = Math.max(mx, parseFloat(getComputedStyle(el).fontSize) || 0);
                                    }
                                    return mx;
                                };
                                const ds = cards.map(digitPx).filter((x) => x > 0);
                                const out = { n: cards.length, digits: null, rows: null };
                                if (ds.length > 1 && Math.max(...ds) > 1.1 * Math.min(...ds)) out.digits = `${Math.min(...ds)}-${Math.max(...ds)} px`;
                                const rows = new Map();
                                for (const cd of cards) { const t = Math.round(cd.getBoundingClientRect().top); if (!rows.has(t)) rows.set(t, []); rows.get(t).push(cd.querySelector('.ws-card-visual').getBoundingClientRect().height); }
                                for (const hs of rows.values()) if (hs.length > 1 && Math.max(...hs) - Math.min(...hs) > 1) { out.rows = hs.map((h) => Math.round(h)).join('/') + ' px'; break; }
                                return out;
                            }, c, k);
                            checked++;
                            if (u.digits) { const l = `${key.padEnd(44)} worksheet  ${u.n} kit cards in different digit sizes: ${u.digits} (one digit size per worksheet)`; findings.push({ key, id: `${tagOf('worksheet')}:digits`, line: l }); console.log(l); }
                            if (u.rows) { const l = `${key.padEnd(44)} worksheet  one row of cards holds paper cells of ${u.rows} (equal cells per row)`; findings.push({ key, id: `${tagOf('worksheet')}:rows`, line: l }); console.log(l); }
                        }
                    }
                }
                if (pass.includes('quiz')) {
                    const ok = await page.evaluate((c, k) => {
                        try {
                            const q = window.generateQuestionFor({ category: c, skill: k, seed: 7, itemIndex: 0 });
                            const questions = [{ id: 0, skillId: k, points: 1, questionData: window.quizQuestionData(Object.assign({ categoryId: c }, q)) }];
                            const test = { id: null, name: 'Slots', sections: [{ id: 0, label: 'A', layout: { columns: 2, spacing: 'normal' }, instructions: '', questions }],
                                settings: { timeLimit: null, randomOrder: false, showFeedback: 'end', allowRetry: false, passingScore: 70, sectionMode: 'sequential', shuffleWithinSections: false, printVersions: 1 } };
                            window.handleQuizURL(window.compressTestForURL(test));
                            const name = document.getElementById('qtStudentName'); name.value = 'A'; name.dispatchEvent(new Event('input'));
                            window.startQuizTest(); return true;
                        } catch (e) { return false; }
                    }, c, k);
                    if (!ok) note('quiz', null, null);
                    if (ok) { await sleep(400); note('quiz', await page.evaluate(DETECT, '#quizTakeView .mq-qtpaper', '#quizTakeView .qt-answer-area'), await legible('#quizTakeView')); }
                    await page.evaluate(() => { try { window.state.quizMode = false; } catch (e) { /* ignore */ } });
                }
            } catch (e) {
                const l = `${key} ERR ${String(e.message || e).split('\n')[0]}`;
                errors.push(l);
                console.log(l);
            }
        }
    }
    // ---- SCREEN-DIGIT (opt-in): the item's numeral on the card, the worksheet's first card and the quiz, at three widths
    if ((SCREEN_DIGIT || TRAIN_FIT || ARRAY_ORIENT || SCREEN_CLIP) && !SWEEP) {
        const judged = skills.filter((s) => !RULE_SKILLS.length || RULE_SKILLS.includes(`${s.categoryId}:${s.skillId}`));
        for (const vp of DIGIT_VIEWPORTS) {
            await page.setViewport({ width: vp.w, height: vp.h, deviceScaleFactor: 1 });
            for (let n = 0; n < judged.length; n++) {
                const { categoryId: c, skillId: k } = judged[n];
                const key = `${c}:${k}`;
                if (n % 25 === 0) {
                    await page.reload({ waitUntil: 'networkidle2' });
                    await page.waitForFunction(() => typeof window.generateQuestion === 'function' && !!window.SKILLS, { timeout: 30000 });
                    await prep(page, ROLES[0]);
                }
                if (OPTS) await page.evaluate((c, k, o) => { window.clearSetOptions({ silent: true }); window.setSetOptions(c, k, o, { silent: true }); }, c, k, OPTS);
                const judgeOrient = async (host, sel) => {
                    if (!ARRAY_ORIENT) return;
                    for (const a of await page.evaluate(MEASURE_ARRAY_ORIENT, sel)) {
                        const v = arrayOrientVerdict(a);
                        if (v) { const l = `${key.padEnd(44)} ${`${host}@${vp.w}`.padEnd(14)} ARRAY-ORIENT ${v}`; findings.push({ key, id: `${host}@${vp.w}:orient`, line: l }); console.log(l); }
                    }
                };
                const judgeClip = async (host, sel) => {
                    if (!SCREEN_CLIP) return;
                    const caret = await page.evaluate(MEASURE_CARET, sel);
                    if (caret.length) { const l = `${key.padEnd(44)} ${`${host}@${vp.w}`.padEnd(14)} SCREEN-CARET ${caret.length} empty area-model box(es) draw a caret down their middle (${caret[0]})`; findings.push({ key, id: `${host}@${vp.w}:caret`, line: l }); console.log(l); }
                    const hit = (kind, text) => { const l = `${key.padEnd(44)} ${`${host}@${vp.w}`.padEnd(14)} ${text}`; findings.push({ key, id: `${host}@${vp.w}:${kind}`, line: l }); console.log(l); };
                    const gaps = await page.evaluate(MEASURE_STRIP, sel);
                    if (gaps.length) hit('strip', `SCREEN-WORK the carry strip of ${gaps.length} stack(s) is broken into boxes ${gaps[0]} px apart (SL-12)`);
                    const wk = await page.evaluate(MARK_WORK, sel);
                    if (wk) {
                        workN++;
                        if (/=\s*\?/.test(wk.line) || !wk.line) hit('line', `SCREEN-WORK the line above the cell reads "${wk.line}", not an instruction`);
                        const seen = [wk.first];
                        for (let i = 1; i < wk.n && seen[i - 1] === String(i - 1); i++) { await page.keyboard.press('Tab'); seen.push(await page.evaluate(() => (document.activeElement && document.activeElement.dataset.mqChk) || '')); }
                        if (seen.length !== wk.n || seen[wk.n - 1] !== String(wk.n - 1)) hit('order', `SCREEN-WORK box ${seen.length} of ${wk.n} in written order is not where ${seen.length === 1 ? 'the focus starts' : 'Tab goes'} (it is at ${seen[seen.length - 1] === '' ? 'no box of the cell' : `box ${Number(seen[seen.length - 1]) + 1}`}; SP-20)`);
                    }
                    for (const m of await page.evaluate(MEASURE_BOX_GAP, sel)) { const l = `${key.padEnd(44)} ${`${host}@${vp.w}`.padEnd(14)} SCREEN-BOX-GAP ${m.what}: ${m.px} px`; findings.push({ key, id: `${host}@${vp.w}:boxgap`, line: l }); console.log(l); }
                    for (const m of await page.evaluate(MEASURE_CLIP, sel)) { const l = `${key.padEnd(44)} ${`${host}@${vp.w}`.padEnd(14)} SCREEN-CLIP the ${m.tmpl} cell's ${m.el} runs ${m.mm} mm past ${m.by} (cut off)`; findings.push({ key, id: `${host}@${vp.w}:clip`, line: l }); console.log(l); }
                };
                const judgeTrain = async (host, sel) => {
                    await judgeClip(host, sel);
                    await judgeOrient(host, sel);
                    if (!TRAIN_FIT) return;
                    const v = trainVerdict(await page.evaluate(MEASURE_TRAIN, sel), vp.w, host);
                    if (v) { const l = `${key.padEnd(44)} ${`${host}@${vp.w}`.padEnd(14)} TRAIN-FIT ${v}`; findings.push({ key, id: `${host}@${vp.w}:train`, line: l }); console.log(l); }
                };
                const judge = (host, m) => {
                    if (!SCREEN_DIGIT) return;
                    checked++;
                    if (NO_NUMERAL(m)) { console.log(`${key.padEnd(44)} ${`${host}@${vp.w}`.padEnd(14)} SCREEN-DIGIT SKIP (no numeral in the cell)`); return; }
                    const v = digitVerdict(m, vp.w, BOLD_NUMERAL(key), host, ratchetPx(key, host, vp.w));
                    if (v) { const l = `${key.padEnd(44)} ${`${host}@${vp.w}`.padEnd(14)} SCREEN-DIGIT ${v}`; findings.push({ key, id: `${host}@${vp.w}:digit`, line: l }); console.log(l); }
                };
                try {
                    const okc = await page.evaluate((c, k) => {
                        try { const st = window.state; st.quizMode = false; st.category = c; st.skill = k; st.gameMode = 'practice'; st.isMixedMode = false; st.hasAnswered = false; window.showView('gameView');
                            st.currentQ = window.generateQuestionFor({ category: c, skill: k, seed: 3 }); if (!st.currentQ) return false; window.renderQuestion(); return true; } catch (e) { return false; }
                    }, c, k);
                    if (okc) { await sleep(350); judge('card', await page.evaluate(MEASURE_DIGIT, '#questionPaper') || await page.evaluate(MEASURE_DIGIT, '#visualAid')); await judgeTrain('card', '#gameView'); }
                    const okw = await page.evaluate((c, k) => {
                        try { const st = window.state; st.category = c; st.skill = k; st.gameMode = 'worksheet'; st.isMixedMode = false; st.problemCount = 2; window.initWorksheet(); return true; } catch (e) { return false; }
                    }, c, k);
                    if (okw) { await sleep(1100); judge('worksheet', await page.evaluate(MEASURE_DIGIT, '#ws_card_0 .mq-wspaper') || await page.evaluate(MEASURE_DIGIT, '#ws_card_0')); await judgeTrain('worksheet', '#worksheetView'); }
                    const okq = await page.evaluate((c, k) => {
                        try {
                            const q = window.generateQuestionFor({ category: c, skill: k, seed: 7, itemIndex: 0 });
                            const questions = [{ id: 0, skillId: k, points: 1, questionData: window.quizQuestionData(Object.assign({ categoryId: c }, q)) }];
                            const test = { id: null, name: 'Digits', sections: [{ id: 0, label: 'A', layout: { columns: 2, spacing: 'normal' }, instructions: '', questions }],
                                settings: { timeLimit: null, randomOrder: false, showFeedback: 'end', allowRetry: false, passingScore: 70, sectionMode: 'sequential', shuffleWithinSections: false, printVersions: 1 } };
                            window.handleQuizURL(window.compressTestForURL(test));
                            const name = document.getElementById('qtStudentName'); name.value = 'A'; name.dispatchEvent(new Event('input'));
                            window.startQuizTest(); return true;
                        } catch (e) { return false; }
                    }, c, k);
                    if (okq) { await sleep(400); judge('quiz', await page.evaluate(MEASURE_DIGIT, '#quizTakeView .mq-qtpaper')); await judgeTrain('quiz', '#quizTakeView .mq-qtpaper'); }
                    await page.evaluate(() => { try { window.state.quizMode = false; } catch (e) { /* ignore */ } });
                } catch (e) { const l = `${key} ERR SCREEN-DIGIT @${vp.w} ${String(e.message || e).split('\n')[0]}`; errors.push(l); console.log(l); }
            }
        }
        // ARRAY-ORIENT on paper: the Independent page at M and L (size S dropped, owner 2026-11-13) (each skill judged; a page with no array is not judged)
        if (ARRAY_ORIENT) {
            const judged = skills.filter((s) => !RULE_SKILLS.length || RULE_SKILLS.includes(`${s.categoryId}:${s.skillId}`));
            for (const { categoryId: c, skillId: k } of judged) {
                for (const size of ['M', 'L']) {
                    const html = await page.evaluate(async (c, k, size) => { try { const r = await window.buildSheet({ role: 'independent', sections: [{ skills: [{ categoryId: c, skillId: k }] }], size, paper: 'A4', seed: 7, key: false }); return window.sheetDocument(r.pupilHtml, 'x', { paper: 'A4' }); } catch (e) { return ''; } }, c, k, size);
                    if (!html) continue;
                    const sh = await app.browser.newPage();
                    try {
                        await sh.setViewport({ width: 900, height: 1200, deviceScaleFactor: 1 });
                        await sh.goto(page.url(), { waitUntil: 'domcontentloaded' });
                        await sh.setContent(html, { waitUntil: 'networkidle0', timeout: 60000 });
                        await sh.emulateMediaType('print');
                        for (const a of await sh.evaluate(MEASURE_ARRAY_ORIENT, '[data-ws-cell]')) {
                            const v = arrayOrientVerdict(a);
                            if (v) { const l = `${`${c}:${k}`.padEnd(44)} ${`paper ${size}`.padEnd(14)} ARRAY-ORIENT ${v}`; findings.push({ key: `${c}:${k}`, id: `paper-${size}:orient`, line: l }); console.log(l); }
                        }
                    } finally { await sh.close(); }
                }
            }
            console.log(`ARRAY-ORIENT: ${findings.filter((f) => /:orient$/.test(f.id)).length} miss(es)`);
        }
        if (SCREEN_CLIP) console.log(`SCREEN-CARET: ${findings.filter((f) => /:caret$/.test(f.id)).length} miss(es)`);
        if (SCREEN_CLIP) console.log(`SCREEN-WORK: ${findings.filter((f) => /:(order|line|strip)$/.test(f.id)).length} miss(es), ${workN} long-multiplication cell(s) read`);
        if (SCREEN_CLIP) console.log(`SCREEN-CLIP: ${findings.filter((f) => /:clip$/.test(f.id)).length} miss(es)`);
        if (SCREEN_CLIP) console.log(`SCREEN-BOX-GAP: ${findings.filter((f) => /:boxgap$/.test(f.id)).length} miss(es)`);
        if (TRAIN_FIT) console.log(`TRAIN-FIT: ${findings.filter((f) => /:train$/.test(f.id)).length} miss(es)`);
        console.log(`SCREEN-DIGIT: ${judged.length} skill(s) x card, quiz x ${DIGIT_VIEWPORTS.map((v) => `${v.w} (>= ${v.px} px)`).join(', ')}, worksheet (>= ${WORKSHEET_DIGIT_PX} px): ${findings.filter((f) => /:digit$/.test(f.id)).length} miss(es)`);
    }
    await app.close();
    doubled.forEach((l) => console.log(l));
    paperVerbs.forEach((l) => console.log(l));
    contrast.forEach((l) => console.log(l));
    unread.forEach((l) => console.log(l));
    if (suspects.length) { console.log('\nsuspects (an empty drawn box beside a visible host field; not failed):'); suspects.forEach((l) => console.log('  ' + l)); }
    const what = `${MODE ? `${MODE} sweep (${ROLES.join(', ')}), ` : ''}${SHARD ? `shard ${SHARD.i}/${SHARD.n}, ` : ''}`;
    console.log(`\n${what}${skills.length} skills, ${checked} host renders, ${doubled.length} doubled answer area(s), ${paperVerbs.length} paper verb(s) on screen${SWEEP ? `, ${contrast.length} low-contrast host(s)` : ''}${SCREEN_DIGIT && !SWEEP ? `, ${findings.filter((f) => /:digit$/.test(f.id)).length} screen-digit miss(es)` : ''}${unread.length ? `, ${unread.length} unread host(s)` : ''}`);
    if (arg('json', null)) {
        const bySkill = {};
        for (const f of findings) (bySkill[f.key] = bySkill[f.key] || []).push(f.id);
        fs.mkdirSync(path.dirname(path.resolve(arg('json'))), { recursive: true });
        fs.writeFileSync(arg('json'), JSON.stringify({ mode: MODE || 'default', roles: ROLES.filter(Boolean), shard: SHARD ? `${SHARD.i}/${SHARD.n}` : null, hosts: HOSTS,
            skillsChecked: skills.length, hostRenders: checked, skills: bySkill, findings: findings.map((f) => ({ key: f.key, id: f.id, line: f.line.replace(/\s+/g, ' ') })), errors }, null, 1) + '\n');
    }
    let failing = findings;
    if (arg('baseline', null)) {
        const base = JSON.parse(fs.readFileSync(arg('baseline'), 'utf8'));
        const pinned = base.skills || {};
        failing = findings.filter((f) => !(pinned[f.key] || []).includes(f.id));
        // a pinned finding in this run's scope that did not occur: tighten the pin (never failed)
        const inScope = new Set(skills.map((s) => `${s.categoryId}:${s.skillId}`));
        const hostsRun = new Set(ROLES.flatMap((role) => HOSTS.map((h) => (MODE ? `${MODE}${role ? '-' + role : ''}:` : '') + h)));
        const fixed = [];
        for (const [key, ids] of Object.entries(pinned)) {
            if (!inScope.has(key)) continue;
            for (const id of ids) if (hostsRun.has(id.split(':').slice(0, -1).join(':')) && !findings.some((f) => f.key === key && f.id === id)) fixed.push(`${key} ${id}`);
        }
        console.log(`baseline ${arg('baseline')}: ${findings.length - failing.length} pinned finding(s) seen, ${failing.length} NEW${fixed.length ? `, ${fixed.length} pinned but not seen (fixed or intermittent: ${fixed.join('; ')})` : ''}`);
        failing.forEach((f) => console.log(`NEW ${f.line}`));
    }
    // a sweep (or a seeded run) that could not render a host has not checked it
    const errFail = (SWEEP || SEEDS) && errors.length > 0;
    if (errFail) console.log(`${errors.length} render error(s): the run did not check those hosts`);
    // nothing checked is never OK (critic r1 D3)
    const empty = checked === 0;
    if (empty) console.log(`0 host renders: ${skills.length} skill(s) selected on hosts ${HOSTS.join(', ')}, but no host rendered, so nothing was checked`);
    // --need-ans: the seeded items must have dealt the case the run guards
    const missing = NEED_ANS.filter((a) => !seen.has(a));
    if (SEEDS) console.log(`seeded card answers: ${seen.size} distinct (${Array.from(seen.keys()).slice(0, 20).join(', ')}${seen.size > 20 ? ' ...' : ''})${NEED_ANS.length ? `; needed ${NEED_ANS.join(', ')}: ${missing.length ? `MISSING ${missing.join(', ')} (widen --seeds: the check did not see the case it guards)` : NEED_ANS.map((a) => `${a} at ${seen.get(a).split(' ').slice(1).join(' ')}`).join(', ')}` : ''}`);
    if (empty || missing.length) { console.log('ws-screen-slots: FAIL'); process.exit(1); }
    if ((failing.length || errFail) && !has('report-only')) { console.log('ws-screen-slots: FAIL'); process.exit(1); }
    console.log('ws-screen-slots: OK');
})().catch((e) => { console.error(e); console.log('ws-screen-slots: FAIL'); process.exit(1); });
