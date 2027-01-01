// ws-node-lint — the machine checks that need NO browser (IMPROVEMENT_PLAN §1.4 S2, §1.6.3 C4, §1.7 step 1;
// design/audit/LESSONS_LEARNED.md L1 / L3 / L6 / L10). Plain node over the generators (generateQuestionFor, seeded)
// and the pure sheet kit (renderCell, cellFootprint, the layout engine, the providers).
//
//   node tests/scripts/ws-node-lint.mjs                         # every live skill, every rule, against the baseline
//   node tests/scripts/ws-node-lint.mjs --skill addition:add --skill multiplication:mult_facts
//   node tests/scripts/ws-node-lint.mjs --skill addition:add,subtraction:subtract --rules NOTATION,L10
//   node tests/scripts/ws-node-lint.mjs --category fractions --n 30 --page 12
//   node tests/scripts/ws-node-lint.mjs --fixture tests/fixtures/precritic/notation.fail.mjs
//   node tests/scripts/ws-node-lint.mjs --json /tmp/out.json --report-only
//   node tests/scripts/ws-node-lint.mjs --write-baseline        # re-pin design/audit/baselines/node-lint.json
//   node tests/scripts/ws-node-lint.mjs --self-test             # the rule helpers on known inputs, no app modules
//   node tests/scripts/ws-node-lint.mjs --root /path/to/other/checkout   # lint another tree (or MQ_ROOT=...)
//
// Rules (each finding carries its rule id and the standard it cites):
//   NOTATION  (C4)  printed text — the pupil cell drawn by the kit (or the legacy cell), and the item text the screen
//                   shows — uses a letter x or * for times, a spaced / for divide, a hyphen for minus (TY-6), an inline
//                   a/b fraction (TY-7, fractions are stacked), or an instruction that is not a controlled-library
//                   string (PEDAGOGY 10.1, P-14: a provider's instruction, an item's own instructionKey).
//   L1        sizes: for a skill drawn by the kit, Size S must fit more items or more columns than L
//                   (resolveSectionLayout, the Independent page, Auto), and the drawing must scale: its footprint at S
//                   may not equal its footprint at L (DN-1a, LESSONS_LEARNED L1). One finding per skill per sub-check.
//                   Skipped (counted): legacy-drawn skills and footprints the host measures in the browser.
//   L3        key in the drawing: the pupil cell (blank state) shows the answer as visible text more often than the
//                   question itself prints it (its text, its printed choices); a scale of labelled numbers round the
//                   answer (a number line, a clock face, a chart) is not a give-away. Skipped (counted): answers that
//                   are lists, signs or one choice letter.
//   L6        instruction follows the item: the worked steps, the steps, the instruction and the Say line the
//                   provider gives an item mention only numbers that item holds or derives (its numbers, their digits
//                   and place values, one operation between two of them, a count between them, a count-by of one).
//   L10       answer cycles: over the dealt items (--n, default 30) the answer, and the position of the right choice
//                   on a choice item, is never constant and never repeats with a period of 2 to 5.
//   REPEATS   the first --page items (default 12) of a page deal — print-sheet's generateRun, emulated: seed
//                   base + i, a duplicate retried 12 times under base + i + 7919k — hold no problem twice (the same
//                   signature, or the same printed text with numbers and the same answer).
//   OPT-IN (lane S1, 2026-10-24; run only when --rules names them, so the default sweep and its baseline are unchanged;
//   ws-precritic runs them per skill against tests/fixtures/precritic/node-lint-s1.baseline.json):
//   LESSON-DATA     the lesson page has lesson data: lessons/prereqs.js lessonFor(category, skill) is not null (else
//                   sheet/roles/lesson.js prints "No lesson data for this skill yet" and the Warm-up falls back to the
//                   skills listed before it; critic pilot-su-c r1 D4), and its `skills` / `mixWith` refs are live skills.
//   OPTION-HELP     every value an option's help / helpShort names ("3 traces the answer, 2 adds ...", "level 1") is a
//                   value offeredOptionsFor() offers the skill - the panel as shown, inherited _ap4* patches included
//                   (critic pilot-su-c r2 N3). A number names a value when it opens a clause or follows "level"; a
//                   capitalised label head when it appears capitalised; the universe is the values that option id takes
//                   on any live skill.
//   WRONG-FITS      the provider's wrongAnswer(q) has no more digits than the answer boxes the item's cell declares
//                   (payload ansDigits / boxes): a NODE ESTIMATE - an item with no declared box count, or a non-number
//                   wrong answer, is not judged (the browser lint L-ANSAREA measures write-on lines). Critic r1 D9 class.
//   WRONG-FITS-SLOTS (lf-placevalue critic r1 F3, lead ruling D1 2026-11-07; opt-in) the per-slot form of WRONG-FITS: for an
//                   item whose cell has TWO OR MORE graded write-in slots (data-ws-slot of shape box / line / cell / open /
//                   strip; choice, ring, check, mark and draw zones are not written in), wrongAnswer(q) gives one value per
//                   slot (`slots: {id: value}`; kind no-slot-value) and each value fits its slot (kind slot-too-long: its
//                   digits within the slot's digit segments, its width at the cell's digit size within the slot's printed
//                   width + 10 %, a node estimate). One-slot items stay WRONG-FITS's.
//   PRE-QUADRANTS   (critic cbt r2 E2; opt-in) a HAND-NAMED Pre-skill check list - the provider's `preSkills`, else the
//                   skill's print-sheet.js EARLIER_STEPS pin (read as text, so an older --root tree is judged as it was) -
//                   names >= 3 live skills (PT-PRE-1: four quadrants; count_by_tables drew one, ~75 % of the page empty).
//                   A provider that checks fewer on purpose says why in `preSkillsWhy`; the category-order fallback is
//                   not judged (skipped, counted). Kinds: too-few, dead-ref.
//   PRE-SIZE-BELOW  (critic sizes F9; opt-in) the Pre-skill check of a size preset (<family>_<N>by<M>) names its skills (the
//                   provider's preSkills, else its lesson's - lessons/library.js lessonPreSkills), one of them the same family
//                   one digit smaller, and none of them as many digits or more. The category-order fallback fails: it tested
//                   4 x 1 before 2 x 2 because the category lists it there. Kinds: unnamed, not-below, too-big.
//   CHART-PANELS    (critic cbt r2 E7, P-1; opt-in) the lesson's anchor chart draws ONE panel per worked step under every
//                   option value its lesson data names (byOption): a `chartMaxStates` below the step count less the tail
//                   line (`tailLast`) and the head line (`headFirst`, lead ruling 2026-11-14 cbt r3 E7) folds two steps into
//                   one panel: head line + panels + tail line must number every worked step. Kind: merged.
//   ROLE-SCOPE      (critic cbt r2 E8; opt-in) an option whose help opens with the page types it is for ("Independent, More
//                   practice and Test pages ...") is OFF on every other role: the provider's roleOpts (sheet contract
//                   roleOptions, which buildSheet applies to every role's skills) returns the option at its default there.
//                   count_by_tables onePage drew the lesson chart as one 13 pt line of 12 and Guided as 9 compact rows.
//   WRONG-FILL      (lf-placevalue critic r1 F3; opt-in) what the True or False? and Reason It roles PRINT in each slot of a
//                   false statement: each role's prepare() runs on the item with its real code, its call to the item's draw
//                   is captured ({shown, shownSlots}) and the cell is drawn as print-sheet draws it (state wrong, wrong =
//                   {value: shown, slots: shownSlots}); each graded write-in slot's printed text must fit the slot (kind
//                   role-too-long) and a multi-slot cell may not print the whole statement in every slot (kind
//                   whole-in-every-slot: "5 + 0 + 3" in each of three boxes).
//                   --rule-skills a:b,c:d runs these two only on those skills (ws-precritic passes the opted-in lane's).
//   STEPS-FOLLOW-PRESET (lf-algebra critic r1 F6, L28; opt-in) a PRESET skill's Guided / Model Steps band - the guided role's
//                   own stepsOf() over the page's dealt items - prints no line of the HOST's default steps that none of the
//                   preset's own items gives (pattern_features printed notice_patterns' parity steps over feature items: the
//                   items' steps differed, so the band took the provider's item-less strings, which fell to the host default).
//                   Judged on every preset skill (skill-presets.js) the run covers; any other skill: skipped.
//
// Baseline: design/audit/baselines/node-lint.json pins today's FINDING KEYS per skill (critic r1 D5), not counts. A key
// is rule|kind|#item|signature: the dealt item (seed hashSeed(category:skill) + index, so stable) and the normalised
// offending text (the notation characters, the answer token, the stray numbers, the repeated text). A run FAILS on any
// key not in the baseline, so a new finding that replaces a fixed one in the same skill and rule still fails, and it
// lists the pinned keys it no longer finds (fixed: re-pin). Keys compare only at the pinned --n / --page (a different
// value is refused). --write-baseline re-pins; a --skill / --category / --rules run merges into the file by subset.
// --baseline <file> picks another file, --no-baseline ignores it. A fixture run (--fixture) uses no baseline unless
// --baseline names one: any finding FAILS.
//
// Snippets in the detail lines are cut at word boundaries ("…" marks a cut).
//
// Fixture modules (tests/fixtures/precritic/*.mjs) export default
//   { name, skill: 'fixture:id', rules: [...], setup({kit}), items: [q...] | generate({i, seed, rng}) -> q }
// setup may register a cell template or a provider through the kit it is handed (the same kit the lint draws with).
//
// Prints `ws-node-lint: OK` or `ws-node-lint: FAIL (n)` and exits non-zero on FAIL (unless --report-only).

import { pathToFileURL, fileURLToPath } from 'node:url';
import { dirname, join, resolve, isAbsolute } from 'node:path';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';

const T0 = Date.now();
const SCRIPT_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const args = process.argv.slice(2);
const has = (f) => args.includes(f);
const arg = (f, d) => { const i = args.indexOf(f); return i >= 0 && i + 1 < args.length ? args[i + 1] : d; };
const argAll = (f) => args.flatMap((a, i) => (a === f && i + 1 < args.length ? String(args[i + 1]).split(',') : [])).map((s) => s.trim()).filter(Boolean);

const ALL_RULES = ['NOTATION', 'L1', 'L3', 'L6', 'L10', 'REPEATS'];
// Lane S1 rules: OPT-IN (run only when --rules names them), so the default sweep and its pinned baseline are unchanged;
// ws-precritic runs them per skill against tests/fixtures/precritic/node-lint-s1.baseline.json.
const EXTRA_RULES = ['LESSON-DATA', 'OPTION-HELP', 'WRONG-FITS', 'WRONG-FITS-SLOTS', 'WRONG-FILL', 'PRE-QUADRANTS', 'ROLE-SCOPE', 'CHART-PANELS', 'STEPS-FOLLOW-PRESET', 'PRE-SIZE-BELOW'];
const RULE_CITES = {
    NOTATION: 'C4; WORKSHEET_DESIGN_STANDARD TY-6, TY-7; PEDAGOGY_STANDARD 10.1 (P-14)',
    L1: 'LESSONS_LEARNED L1; WORKSHEET_DESIGN_STANDARD DN-1a',
    L3: 'LESSONS_LEARNED L3',
    L6: 'LESSONS_LEARNED L6',
    L10: 'LESSONS_LEARNED L10',
    REPEATS: 'IMPROVEMENT_PLAN §1.4 backtest "Repeats"; PAGE_TYPES no repeated problem on a page',
    'LESSON-DATA': 'critic pilot-su-c r1 D4 (H3): "No lesson data for this skill yet" - the lesson page falls back to earlierSkills',
    'OPTION-HELP': 'critic pilot-su-c r2 N3 (OC3 family): the option help names only values the panel offers',
    'WRONG-FITS': 'SKILL_CELL_CONTRACT wrongAnswer (SCC 3.8); PT-ERR: the error-analysis key writes the wrong answer in the item slot',
    'WRONG-FITS-SLOTS': 'critic lf-placevalue r1 F3 (H2): a multi-slot cell takes one wrong value per slot, each fitting its slot (SCC 3.8 wrongAnswer slots)',
    'WRONG-FILL': 'critic lf-placevalue r1 F3 (H2): True or False? / Reason It write one wrong value per slot, never the whole statement in each box',
    'CHART-PANELS': 'critic cbt r2 E7 (P-1): times each / given and 15 jumps merged chart steps 1 and 2 into one panel - one panel per worked step',
    'ROLE-SCOPE': 'critic cbt r2 E8: an option whose help names its page types (onePage: Independent, More practice and Test) leaked into the lesson chart and Guided',
    'PRE-SIZE-BELOW': 'critic sizes F9: the Pre-skill check of a size preset (4-digit x 1-digit ...) tests the size just below it, never a size as big or bigger',
    'PRE-QUADRANTS': 'critic cbt r2 E2 (H5, PT-PRE-1): a Pre-skill check of one quadrant left ~75 % of the page empty; a hand-named prerequisite list fills >= 3 quadrants',
};
const RETRIES = 12;                 // print-sheet.js generateRun: duplicate retries per item

/* ================================================================== pure helpers (self-tested) */

const ENTITIES = { nbsp: ' ', times: '×', divide: '÷', minus: '−', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", frasl: '⁄', ndash: '–', mdash: '—', middot: '·', le: '≤', ge: '≥', ne: '≠', deg: '°', cent: '¢', pound: '£', euro: '€', hellip: '…', rarr: '→', larr: '←' };
export function decodeEntities(s) {
    return String(s).replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
        if (e[0] === '#') {
            const cp = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
            return Number.isFinite(cp) ? String.fromCodePoint(cp) : m;
        }
        const v = ENTITIES[e.toLowerCase()];
        return v === undefined ? m : v;
    });
}

// print-sheet.js STAMP_RE: a legacy cell's hidden answer stamp, removed before the pupil page is drawn.
const STAMP_RE_G = /<div class="ws-legacy-answer" data-ws-stamp="1"[^>]*>[\s\S]*?<\/span><\/div>/g;

/** The text a pupil can see in a cell's HTML: tags dropped (each a word break), entities decoded. */
export function visibleText(html) {
    let h = String(html || '').replace(STAMP_RE_G, ' ');
    h = h.replace(/<(style|script|title|desc)\b[\s\S]*?<\/\1>/gi, ' ');
    h = h.replace(/<!--[\s\S]*?-->/g, ' ');
    h = h.replace(/<[^>]*>/g, ' ');
    return decodeEntities(h).replace(/\s+/g, ' ').trim();
}

/** Plain text of a string that may hold markup (an item's text). */
export const plainText = (s) => visibleText(String(s || ''));

const UNIT = '(?:cm|mm|km|m|in|ft|yd|units?)';
const NOTATION_PATTERNS = [
    // TY-6: a letter x or an asterisk for times, between a number (or a unit, or a bracket) and a number / slot.
    // ("6x ?" is a variable: an x written against its number and spaced from what follows is algebra.)
    { kind: 'times', cite: 'TY-6', re: new RegExp(`(?:(?:\\d|\\))\\s+(?:${UNIT}\\s*)?x\\s*(?=[\\d(?_□])|\\d${UNIT}?x(?=\\d)|(?:\\d|\\))\\s*\\*\\s*(?=[\\d(?_□]))`, 'g') },
    // TY-6: a slash between spaced numbers is a divide sign.
    { kind: 'divide', cite: 'TY-6', re: /\d\s+\/\s+(?=\d)/g },
    // TY-7: an inline a/b fraction (not a date a/b/c, not a unit rate like km/h).
    { kind: 'fraction', cite: 'TY-7', re: /(?<![\d/.:])\d+\/\d+(?![\d/])/g },
    // TY-6: a hyphen for minus: between spaced numbers, or as the sign of a negative number.
    { kind: 'minus', cite: 'TY-6', re: /(?:\d\s+-\s+(?=\d))|(?:(?:^|[\s(=,:])-(?=\d))/g },
];

/**
 * The text round t[start, end) with about `pad` characters of context each side, cut at word boundaries (N2: a snippet
 * never ends mid-word). A cut side is marked with "…".
 */
export function around(text, start, end, pad = 8) {
    const t = String(text || '');
    let lo = Math.max(0, start - pad), hi = Math.min(t.length, end + pad);
    if (lo > 0 && !/\s/.test(t[lo - 1])) { const sp = t.slice(lo, start).search(/\s/); lo = sp >= 0 ? lo + sp + 1 : start; }
    if (hi < t.length && !/\s/.test(t[hi])) { const back = t.slice(end, hi).search(/\s\S*$/); hi = back >= 0 ? end + back : end; }
    const body = t.slice(lo, hi).trim();
    return (lo > 0 ? '…' : '') + body + (hi < t.length ? '…' : '');
}
/** A text clipped to at most `max` characters at a word boundary, "…" when cut (N2). */
export function clip(text, max) {
    const t = String(text || '').replace(/\s+/g, ' ').trim();
    if (t.length <= max) return t;
    const cut = t.slice(0, max + 1);
    const sp = cut.lastIndexOf(' ');
    return (sp > max / 3 ? cut.slice(0, sp) : t.slice(0, max)).trim() + '…';
}

/** NOTATION hits in one plain text: [{kind, cite, match, core}] (core: the offending characters alone). */
export function notationHits(text) {
    const t = String(text || '');
    const out = [];
    for (const p of NOTATION_PATTERNS) {
        p.re.lastIndex = 0;
        let m;
        while ((m = p.re.exec(t))) {
            out.push({ kind: p.kind, cite: p.cite, match: around(t, m.index, m.index + m[0].length), core: m[0].replace(/\s+/g, ' ').trim() });
            if (m[0].length === 0) p.re.lastIndex++;
        }
    }
    return out;
}

/* ------------------------------------------------------------- finding keys (D5: the baseline pins keys, not counts) */

/** A finding's signature, normalised: whitespace collapsed, a long text shortened with a hash so the key stays readable. */
export function normSig(sig) {
    const s = String(sig === undefined || sig === null ? '' : sig).replace(/\s+/g, ' ').trim();
    if (s.length <= 48) return s;
    return `${s.slice(0, 32)}~${hashSeed(s).toString(16).padStart(8, '0')}`;
}
/** The stable key of one finding inside its skill: rule | kind | #item | signature. Items are dealt by seed, so the
 *  same tree gives the same keys; a fixed finding loses its key and a new one brings another. */
export const findingKey = (f) => `${f.rule}|${f.kind}|#${f.item + 1}|${normSig(f.sig)}`;
/** Keys per skill from a finding list (each finding gets its .key); a key that repeats inside a skill gets "~2", "~3". */
export function keysBySkill(list) {
    const out = {};
    for (const f of list) {
        const ks = (out[f.skill] = out[f.skill] || []);
        const k = findingKey(f);
        let n = 1;
        while (ks.includes(n === 1 ? k : `${k}~${n}`)) n++;
        const key = n === 1 ? k : `${k}~${n}`;
        ks.push(key);
        f.key = key;
    }
    for (const s of Object.keys(out)) out[s].sort();
    return out;
}
/**
 * Compare a run's keys with the pinned keys over the skills and rules the run covered: `added` keys are new findings
 * (FAIL), `gone` keys were pinned and are no longer found (fixed: re-pin with --write-baseline).
 */
export function compareKeys(baseKeys, curKeys, skills, rules) {
    const inRun = (k) => rules.includes(k.split('|')[0]);
    const added = [], gone = [];
    for (const s of skills) {
        const b = new Set((baseKeys[s] || []).filter(inRun));
        const c = new Set((curKeys[s] || []).filter(inRun));
        for (const k of c) if (!b.has(k)) added.push({ skill: s, key: k });
        for (const k of b) if (!c.has(k)) gone.push({ skill: s, key: k });
    }
    return { added, gone };
}

/** Numbers written in a text ("1,000" is one number; "3:45" is 3 and 45). */
export function numbersIn(text) {
    const out = [];
    for (const m of String(text || '').matchAll(/\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?/g)) {
        const v = Number(m[0].replace(/,/g, ''));
        if (Number.isFinite(v)) out.push(v);
    }
    return out;
}

/** Whole-token count of `needle` in a text (case-insensitive for words). */
export function tokenCount(text, needle) {
    const n = String(needle);
    if (!n) return 0;
    const esc = n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const word = /^[A-Za-z]/.test(n);
    const re = new RegExp(`(?<![A-Za-z0-9.,:/])${esc}(?![A-Za-z0-9]|[.,:/]\\d)`, word ? 'gi' : 'g');
    return (String(text).match(re) || []).length;
}

/** The smallest period 2..5 of a sequence that repeats exactly (and is not constant), or 0. */
export function cyclePeriod(seq, maxP = 5) {
    if (seq.length < 6) return 0;
    if (seq.every((v) => v === seq[0])) return 0;
    for (let p = 2; p <= maxP; p++) {
        if (seq.length < 3 * p) break;
        let ok = true;
        for (let i = 0; i + p < seq.length; i++) if (seq[i] !== seq[i + p]) { ok = false; break; }
        if (ok) return p;
    }
    return 0;
}
export const isConstant = (seq) => seq.length >= 6 && seq.every((v) => v === seq[0]);

/** Is `n` one tick of a labelled scale in `nums` (n - d and n + d, or n +/- d and +/- 2d, for some step d)? */
export function onScale(n, nums) {
    const r = (x) => Math.round(x * 1e6) / 1e6;
    const set = new Set(nums.map(r));
    const steps = new Set();
    for (const x of set) { const d = r(Math.abs(x - n)); if (d > 0 && d <= 1000) steps.add(d); }
    const at = (x) => set.has(r(x));
    for (const d of steps) {
        if (at(n - d) && at(n + d)) return true;
        if (at(n + d) && at(n + 2 * d)) return true;
        if (at(n - d) && at(n - 2 * d)) return true;
    }
    return false;
}
/** Clock times in a text, in minutes ("9:00" -> 540). */
export const timesIn = (text) => [...String(text || '').matchAll(/\b(\d{1,2}):(\d{2})\b/g)].map((m) => Number(m[1]) * 60 + Number(m[2]));

/**
 * The numbers an item holds or derives (L6): its own numbers, their digits and place values, one operation between
 * two of them (+ − × ÷, a carry either side), a count between its smallest and largest number, and the count-by of
 * one of them, plus 0, 1, 2, 10, 100, 1000.
 */
/** An item's own numbers with their digits and place values (no arithmetic between them). */
export function atomsOf(base) {
    const out = new Set();
    for (const v of base) {
        if (!Number.isFinite(v)) continue;
        out.add(v);
        if (!Number.isInteger(v) || v < 0) continue;
        const s = String(v);
        for (let i = 0; i < s.length; i++) out.add(Number(s[i]) * 10 ** (s.length - 1 - i));
    }
    return out;
}
export function numberUniverse(base, texts = []) {
    const own = [...new Set(base.filter((v) => Number.isFinite(v)))];
    const atoms = new Set(own);
    for (const v of own) {
        if (!Number.isInteger(v) || v < 0) continue;
        const s = String(v);
        for (let i = 0; i < s.length; i++) {
            const d = Number(s[i]);
            atoms.add(d);
            atoms.add(d * 10 ** (s.length - 1 - i));
        }
        if (v >= 1000) { atoms.add(Math.floor(v / 1000)); atoms.add(Math.floor(v / 1e6)); }
        if (v >= 10) { atoms.add(v % 10); atoms.add(v - (v % 10)); atoms.add(Math.floor(v / 10)); atoms.add(v % 100); atoms.add(v - (v % 100)); }
    }
    const U = new Set([0, 1, 2, 10, 100, 1000, ...atoms]);
    const A = [...atoms].slice(0, 80);
    const add = (x) => { if (Number.isFinite(x)) { U.add(Math.round(x * 1e6) / 1e6); } };
    for (let i = 0; i < A.length; i++) {
        for (let j = i; j < A.length; j++) {
            const a = A[i], b = A[j];
            add((a + b) / 2);
            add(a + b); add(a + b + 1); add(Math.abs(a - b)); add(Math.abs(a - b) - 1); add(a * b);
            if (a < 10 && b < 10) { add((a + b) * 10); add((a + b + 1) * 10); add(Math.abs(a - b) * 10); }
            if (b !== 0 && Number.isInteger(a / b)) add(a / b);
            if (a !== 0 && Number.isInteger(b / a)) add(b / a);
        }
    }
    // a fraction's own working: the improper numerator of a mixed number, the scale to tenths / hundredths
    for (const t of texts) {
        for (const m of String(t).matchAll(/(?:(\d+)\s+)?(\d+)\/(\d+)/g)) {
            const w = Number(m[1] || 0), nn = Number(m[2]), d = Number(m[3]);
            add(w * d + nn);
            for (const k of [10, 100, 1000]) if (d && k % d === 0) { add(k / d); add((k / d) * nn); }
        }
    }
    const ints = own.filter((v) => Number.isInteger(v));
    if (ints.length) {
        const lo = Math.min(...ints), hi = Math.max(...ints);
        if (hi - lo <= 20) for (let v = lo; v <= hi; v++) U.add(v);
        if (hi <= 30) for (let v = 0; v <= hi; v++) U.add(v);
    }
    for (const v of own) if (Number.isInteger(v) && v >= 2 && v <= 1000) for (let k = 1; k <= 12; k++) U.add(v * k);
    return U;
}

/** Every number written anywhere in an item (its text, its fields, its cell payload), but not its seed or picture. */
const SKIP_KEYS = new Set(['seed', 'itemSeed', 'itemIndex', 'itemCount', 'visual', 'printVisual', 'hint', 'skillOptions', 'solution', 'explanation', 'steps', 'workedSteps', 'style', 'svg', 'html']);
export function itemNumbers(q, depth = 0, out = []) {
    if (q === null || q === undefined || depth > 7) return out;
    if (typeof q === 'number') { if (Number.isFinite(q)) out.push(q); return out; }
    if (typeof q === 'string') { out.push(...numbersIn(plainText(q))); return out; }
    if (Array.isArray(q)) { for (const v of q) itemNumbers(v, depth + 1, out); return out; }
    if (typeof q === 'object') {
        for (const [k, v] of Object.entries(q)) {
            if (SKIP_KEYS.has(k) || typeof v === 'function') continue;
            itemNumbers(v, depth + 1, out);
        }
    }
    return out;
}

/**
 * Keys under which an item's data holds a GIVEN quantity, one the question prints for the pupil to work from: a side, a
 * scale, a coin, a divisor, a partial value, a table entry (L3, critic r1 N12). An allow-list on purpose: a field such as
 * `whole`, `total` or `result` may be the very unknown the pupil is asked for, so a number there never counts as given.
 */
const GIVEN_KEYS = /^(a|b|base|height|width|length|side|sides|w|h|l|radius|diameter|scale|coins|notes|divisor|dividend|factor|factors|multiplier|rate|operands|addends|minuend|subtrahend|dimensions|price|cost|groups|perGroup)$/i;
/**
 * N2 (critic r2): common data keys - `value`, `values`, `size`, `start`, `step`, `each`, `target` - name a given only
 * as ONE ENTRY OF A LIST of several (a bar's parts [{value: 4}, {value: 8}], a data set's values [3, 5, 9], a table's
 * rows). A single `value` / `size` / `start` ... at the top of a cell's payload is what the cell draws, and it may be
 * the very answer ("What number do the blocks show?" with payload.value = the answer), so it never counts as given:
 * a cell that captions its own answer under such a key is still caught.
 */
const LIST_GIVEN_KEYS = /^(value|values|size|start|step|each|target)$/i;
/** Numbers the item's data gives under a GIVEN_KEYS key, or a LIST_GIVEN_KEYS key inside a list of 2 or more. */
export function givenNumbers(q) {
    const out = new Set();
    const walk = (v, d, given, inList) => {
        if (v === null || v === undefined || d > 6) return;
        if (typeof v === 'number') { if (given && Number.isFinite(v)) out.add(String(v)); return; }
        if (typeof v === 'string') { if (given && /^-?\d+(\.\d+)?$/.test(v.trim())) out.add(String(Number(v))); return; }
        if (Array.isArray(v)) { for (const x of v) walk(x, d + 1, given, inList || v.length >= 2); return; }
        if (typeof v === 'object') for (const [k, x] of Object.entries(v)) {
            if (SKIP_KEYS.has(k) || k === 'skillOptions') continue;
            const listKey = LIST_GIVEN_KEYS.test(k);
            // a list-only key: given inside a list, or when it holds a list of 2 or more itself (`values: [3, 5, 9]`)
            walk(x, d + 1, GIVEN_KEYS.test(k) || (listKey && (inList || (Array.isArray(x) && x.length >= 2))), listKey ? inList : false);
        }
    };
    walk(q, 0, false, false);
    return out;
}

/** FNV-1a, so a skill's seed is the same in a full sweep and in a --skill run. */
export function hashSeed(s) {
    let h = 0x811c9dc5;
    for (const ch of String(s)) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
    return h >>> 0;
}

/** print-sheet.js signature(): text | answer | payload. */
export function signature(q) {
    const payload = q.cell && q.cell.payload ? JSON.stringify(q.cell.payload) : '';
    const ans = typeof q.ans === 'object' ? JSON.stringify(q.ans) : String(q.ans);
    return `${String(q.text || '').replace(/\s+/g, ' ').trim()}|${ans}|${payload}`;
}
/** The problem a pupil sees: its text, when the text carries numbers, and its answer. */
export function visibleKey(q) {
    const t = plainText(q && q.text);
    if (!/\d/.test(t)) return null;
    const ans = q && typeof q.ans === 'object' ? JSON.stringify(q.ans) : String(q && q.ans);
    // the numbers the drawing carries: two clock rows under one instruction are two problems
    const drawn = itemNumbers(q && q.cell && q.cell.payload).join(',');
    return `${t}|${ans}|${drawn}`;
}

/** An instruction written by a library template ({n}, {place}, {unit} filled)? */
export function libraryMatcher(library) {
    const res = Object.entries(library).map(([key, raw]) => {
        const esc = String(raw).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\\\{(\w+)\\\}/g, '(.+?)');
        return { key, re: new RegExp(`^${esc}$`) };
    });
    return (text) => {
        const t = String(text || '').trim();
        const hit = res.find((r) => r.re.test(t));
        return hit ? hit.key : '';
    };
}

/* ============================================================================ self-test */

/* -------------------------------------------- lane S1 rules: OPTION-HELP and WRONG-FITS helpers (pure, self-tested) */

/** An option value's words as the help could name it: a number as itself, a label up to its first "  (" / " —". */
export function valueWords(val) {
    const v = val && typeof val === 'object' ? val.v : val;
    const l = val && typeof val === 'object' && val.l != null ? String(val.l) : String(v);
    const head = l.split(/\s{2}\(| \(| — | - /)[0].trim();
    return { v, num: typeof v === 'number' || /^\d+$/.test(String(v)) ? Number(v) : null, head };
}
// words after a number that make it a count, not a level ("2 digits", "3 columns")
const COUNT_WORDS = /^(?:digits?|places?|columns?|items?|problems?|rows?|numbers?|times?|tens?|ones?|hundreds?|thousands?|of|or|and|to|%|cm|mm|m|minutes?|hours?|days?|weeks?)\b/i;
/**
 * The values of an option that a help text NAMES (OPTION-HELP, critic pilot-su-c r2 N3: "3 traces the answer, 2 adds
 * the place heads, 1 is the bare column" on a panel that offers 3 / 1 / 0). `universe` is every value the option id
 * takes on ANY skill ({v, num, head}); a number is named when it opens a clause ("3 traces", ", 2 adds") or follows
 * "level"; a label head (4+ letters, capitalised) is named when it appears as a capitalised word. Returns the
 * universe values named.
 */
export function helpNamedValues(text, universe) {
    const t = String(text || '');
    const named = new Set();
    const nums = new Map(universe.filter((u) => u.num !== null).map((u) => [u.num, u]));
    if (nums.size) {
        for (const m of t.matchAll(/(?:^|[.;:,]\s+|\(\s*|\blevels?\s+)(\d+)(?![\d,.]\d)(?=\s*(\S*))/gi)) {
            const n = Number(m[1]);
            const level = /levels?\s+$/i.test(t.slice(Math.max(0, m.index), m.index + m[0].indexOf(m[1])));
            if (!nums.has(n)) continue;
            if (!level && (!m[2] || COUNT_WORDS.test(m[2]))) continue;
            named.add(nums.get(n).v);
        }
    }
    for (const u of universe) {
        if (u.num !== null || !u.head || u.head.length < 4 || !/^[A-Z][a-z]/.test(u.head)) continue;
        const re = new RegExp(`(^|[^A-Za-z])${u.head.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![A-Za-z])`);
        if (re.test(t)) named.add(u.v);
    }
    return [...named];
}
/**
 * WRONG-FITS: does a wrong answer fit the answer slot the item declares? The slot's size is read from the cell payload
 * (a row of digit boxes: `ansDigits`, `boxes`, `digits` on a stack / fact cell); a wrong answer FITS when its digit
 * count (commas and spaces do not take a box) is at most the box count. Returns {judged, fits, digits, boxes}; an item
 * with no declared box count is not judged (a write-on line has no fixed width in node: the browser lint L-ANSAREA
 * measures it).
 */
export function wrongFitsSlot(wrong, payload) {
    const p = payload || {};
    // A number-chart window (chartwindow: {rows, cols, blanks}): each empty square holds what the window's widest number holds
    // (3 digits from the 1-100 chart up: its 100), and the wrong values are one per square, joined ', ' (lf-builds chart_120 fix:
    // 'writes-ten-ten' put 1011 in a 3-digit square, printed '1,011' over the next square on True or False? L).
    if (Array.isArray(p.rows) && Array.isArray(p.cols) && Array.isArray(p.blanks) && p.rows.length && p.cols.length) {
        const top = Math.max(...p.rows.map(Number)) * 10 + Math.max(...p.cols.map(Number)) + 1;
        const sq = Math.max(3, String(top).length);
        const parts = String(wrong == null ? '' : wrong).split(/,\s+/).map((x) => x.replace(/[,\s ]/g, ''));
        if (!parts.length || !parts.every((x) => /^\d+$/.test(x))) return { judged: false };
        const digits = Math.max(...parts.map((x) => x.length));
        return { judged: true, fits: digits <= sq, digits, boxes: sq };
    }
    const boxes = [p.ansDigits, p.answerDigits, p.boxes].map(Number).find((n) => Number.isFinite(n) && n > 0);
    if (!boxes) return { judged: false };
    const s = String(wrong == null ? '' : wrong).replace(/[,\s ]/g, '');
    if (!/^-?\d+$/.test(s)) return { judged: false };
    const digits = s.replace(/^-/, '').length + (s.startsWith('-') ? 1 : 0);
    return { judged: true, fits: digits <= boxes, digits, boxes };
}

/**
 * The graded WRITE-IN slots of a drawn cell (WRONG-FITS-SLOTS / WRONG-FILL): every element with data-ws-slot whose shape is
 * written in (not choice / ring / check / mark / draw / tick) and not data-ws-graded="0", with its printed text (tags out,
 * entities decoded), its digit segments ([data-ws-seg] children) and its declared width in mm (`--w:Xmm` or width:Xmm).
 * A slot nested in another slot is its own entry; the outer one is not written in when it holds slots.
 */
const NOT_WRITTEN = new Set(['choice', 'ring', 'check', 'mark', 'draw', 'tick', 'circle']);
export function writeSlots(html) {
    const s = String(html || '');
    const out = [];
    const re = /<([a-z][a-z0-9]*)\b([^>]*\bdata-ws-slot="([^"]*)"[^>]*)>/gi;
    let m;
    while ((m = re.exec(s))) {
        const [open, tag, attrs, id] = m;
        const shape = (/\bdata-ws-shape="([^"]*)"/.exec(attrs) || [])[1] || '';
        if (NOT_WRITTEN.has(shape) || /\bdata-ws-graded="0"/.test(attrs)) continue;
        // the element's inner html: balanced on its own tag name
        let depth = 1, i = m.index + open.length, end = s.length;
        const tre = new RegExp(`<(/?)${tag}\\b[^>]*?(/?)>`, 'gi');
        tre.lastIndex = i;
        let t;
        while ((t = tre.exec(s))) { if (t[2]) continue; depth += t[1] ? -1 : 1; if (!depth) { end = t.index; break; } }
        const inner = s.slice(i, end);
        if (/\bdata-ws-slot="/.test(inner)) continue;
        const wm = /--w:\s*([\d.]+)mm/.exec(attrs) || /(?:^|[;"\s])width:\s*([\d.]+)mm/.exec(attrs);
        out.push({ id, shape, widthMm: wm ? Number(wm[1]) : null, segs: (inner.match(/data-ws-seg/g) || []).length, text: decodeEntities(inner.replace(/<[^>]*>/g, '')).replace(/\s+/g, ' ').trim() });
    }
    return out;
}
/** A node estimate of a value's printed width in mm at `pt` (Andika: digits 0.55 em, letters 0.5, space 0.28, signs 0.6). */
export function textWidthMm(text, pt) {
    let em = 0;
    for (const ch of String(text || '')) em += /\d/.test(ch) ? 0.55 : /\s/.test(ch) ? 0.28 : /[a-z]/i.test(ch) ? 0.5 : /[,.]/.test(ch) ? 0.28 : 0.6;
    return em * pt * 0.3528;
}
/** Does `value` fit slot `sl` ({widthMm, segs}) at digit size `pt`? {judged, fits, why} */
export function fitsWriteSlot(value, sl, pt) {
    const v = String(value == null ? '' : value).trim();
    if (!v) return { judged: false };
    if (sl.segs > 0) { const d = v.replace(/[^0-9]/g, '').length; return { judged: true, fits: d <= sl.segs && !/[^0-9,\s]/.test(v), why: `${d} digit(s) in ${sl.segs} segment(s)` }; }
    if (!sl.widthMm) return { judged: false };
    const w = textWidthMm(v, pt);
    return { judged: true, fits: w <= sl.widthMm * 1.1, why: `${Math.round(w * 10) / 10} mm of text in a ${sl.widthMm} mm ${sl.shape || 'slot'}` };
}

function selfTest() {
    const fails = [];
    const eq = (got, want, what) => { const g = JSON.stringify(got), w = JSON.stringify(want); if (g !== w) fails.push(`${what}: expected ${w}, got ${g}`); };
    const kinds = (t) => notationHits(t).map((h) => h.kind);
    // NOTATION: real defects
    eq(kinds('3 x 4 ='), ['times'], 'letter x between numbers');
    eq(kinds('3x4'), ['times'], 'letter x unspaced');
    eq(kinds('5 * 6 = ?'), ['times'], 'asterisk');
    eq(kinds('3 cm x 4 cm'), ['times'], 'x between lengths');
    eq(kinds('4 x ___'), ['times'], 'x before a blank');
    eq(kinds('12 / 3 ='), ['divide'], 'spaced slash');
    eq(kinds('Shade 1/2 of the shape.'), ['fraction'], 'inline fraction');
    eq(kinds('What is 3/4 + 1/4?'), ['fraction', 'fraction'], 'two inline fractions');
    eq(kinds('9 - 4 = ?'), ['minus'], 'hyphen minus');
    eq(kinds('The temperature is -5 degrees.'), ['minus'], 'hyphen negative');
    // NOTATION: not defects
    eq(kinds('3 × 4 = 12'), [], 'times sign');
    eq(kinds('12 ÷ 3 = 4'), [], 'divide sign');
    eq(kinds('9 − 4 = 5'), [], 'minus sign');
    eq(kinds('Solve 3x + 5 = 11'), [], 'algebra 3x');
    eq(kinds('x = 4'), [], 'variable x');
    eq(kinds('Simplify 8y + 6x ?'), [], 'variable 6x before a slot');
    eq(kinds('3cmx4cm'), ['times'], 'x between unit lengths, unspaced');
    eq(kinds('The time is 3:45.'), [], 'clock time');
    eq(kinds('The ratio is 3:4.'), [], 'ratio');
    eq(kinds('Born on 3/4/2020'), [], 'date');
    eq(kinds('60 km/h'), [], 'unit rate');
    eq(kinds('the numbers 1-10'), [], 'range with a hyphen, unspaced');
    eq(kinds('Box 5 extra large'), [], 'letter x inside a word');
    eq(kinds('Write the number 4.5'), [], 'decimal');
    // visibleText
    eq(visibleText('<div>4&nbsp;&times;&nbsp;3</div><style>.x{a:1}</style><svg><title>12</title><text>7</text></svg>'), '4 × 3 7', 'visibleText');
    eq(visibleText('<div class="ws-legacy-answer" data-ws-stamp="1" style="x"><span>12</span></div>9'), '9', 'stamp removed');
    // numbersIn / tokenCount
    eq(numbersIn('1,000 and 3:45 and 2.5'), [1000, 3, 45, 2.5], 'numbersIn');
    eq(tokenCount('12 + 2 = 14, 2', '2'), 2, 'tokenCount whole tokens');
    eq(tokenCount('Square, square!', 'square'), 2, 'tokenCount words');
    eq(tokenCount('4:50', '50'), 0, 'tokenCount not inside a time');
    eq(tokenCount('4:50', '4:50'), 1, 'tokenCount a time');
    // cycles
    eq(cyclePeriod(['A', 'B', 'A', 'B', 'A', 'B', 'A', 'B']), 2, 'A/B alternation');
    eq(cyclePeriod([1, 2, 3, 1, 2, 3, 1, 2, 3, 1]), 3, 'period 3');
    eq(cyclePeriod([3, 3, 3, 3, 3, 3]), 0, 'constant is not a cycle');
    eq(isConstant([3, 3, 3, 3, 3, 3]), true, 'constant');
    eq(cyclePeriod([1, 2, 2, 1, 2, 1, 1, 2, 2, 2, 1, 1]), 0, 'no cycle');
    // scale
    eq(onScale(7, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]), true, 'number line scale');
    eq(onScale(7, [4, 3, 7]), false, 'not a scale');
    eq(onScale(30, [10, 20, 30, 40]), true, 'tens scale');
    eq(onScale(10.2, [10.17, 10.1, 10.15, 10.2]), true, 'decimal scale (float steps)');
    eq(onScale(600, timesIn('9:00 10:00 11:00')), true, 'a time line of hours');
    // universe
    const U = numberUniverse([47, 38, 85]);
    eq([15, 8, 85, 4, 7, 40, 30, 1].every((v) => U.has(v)), true, 'universe holds the column work of 47 + 38');
    eq([263, 215, 341, 523].some((v) => U.has(v)), false, 'universe excludes other numbers');
    // library matcher
    const lib = libraryMatcher({ a: 'Count by {n}. Write the missing numbers.', b: 'Add.' });
    eq([lib('Count by 5. Write the missing numbers.'), lib('Add.'), lib('Work out the sum.')], ['a', 'b', ''], 'library matcher');
    eq(hashSeed('addition:add') === hashSeed('addition:add'), true, 'seed stable');
    // N2: snippets cut at word boundaries
    const sn = notationHits('The model shows 2/3. Write the fraction it shows.')[0].match;
    eq(sn, '…shows 2/3. Write…', 'notation snippet cut at word boundaries');
    eq(notationHits('3 x 4 =')[0].match, '3 x 4 =', 'a short text is printed whole');
    eq(notationHits('The baking uses 2/4 of a litre of milk')[0].match, '…uses 2/4 of a…', 'snippet does not start or end mid-word');
    eq(clip('Write the fractions that add up to one whole thing', 24), 'Write the fractions that…', 'clip at a word boundary');
    eq(clip('short', 24), 'short', 'clip leaves a short text');
    // D5: keys, not counts. A finding fixed and a new one in the same skill and rule (the count stays 1) is a FAIL.
    const pinned = keysBySkill([{ skill: 'x:s', rule: 'NOTATION', kind: 'fraction', item: 2, sig: '1/2' }]);
    const swapped = keysBySkill([{ skill: 'x:s', rule: 'NOTATION', kind: 'fraction', item: 6, sig: '3/4' }]);
    eq(pinned, { 'x:s': ['NOTATION|fraction|#3|1/2'] }, 'finding key format');
    const cmp = compareKeys(pinned, swapped, ['x:s'], ['NOTATION']);
    eq([cmp.added.map((a) => a.key), cmp.gone.map((a) => a.key)], [['NOTATION|fraction|#7|3/4'], ['NOTATION|fraction|#3|1/2']], 'a fixed finding replaced by a new one: 1 new (FAIL), 1 gone');
    const kindSwap = compareKeys(pinned, keysBySkill([{ skill: 'x:s', rule: 'NOTATION', kind: 'times', item: 2, sig: '3 x' }]), ['x:s'], ['NOTATION']);
    eq(kindSwap.added.length, 1, 'a new kind under a pinned rule is new');
    eq(compareKeys(pinned, pinned, ['x:s'], ['NOTATION']).added.length, 0, 'the pinned finding again: no new key');
    eq(compareKeys(pinned, {}, ['x:s'], ['L3']), { added: [], gone: [] }, 'rules outside the run are not compared');
    eq(keysBySkill([{ skill: 'a:b', rule: 'L10', kind: 'k', item: 0, sig: 's' }, { skill: 'a:b', rule: 'L10', kind: 'k', item: 0, sig: 's' }]), { 'a:b': ['L10|k|#1|s', 'L10|k|#1|s~2'] }, 'a repeated key is kept');
    eq(normSig('x'.repeat(60)).length, 41, 'a long signature is shortened with a hash');
    // N12: L3 given numbers (allow-listed roles only)
    eq([...givenNumbers({ triangleData: { base: 2, height: 10, area: 10 } })], ['2', '10'], 'a triangle side is given, its area is not');
    eq([...givenNumbers({ cell: { payload: { scale: 1, answer: 1, total: 9 } } })], ['1'], 'a pictograph key scale is given');
    eq([...givenNumbers({ bar: { parts: [{ value: 4 }, { value: 8 }], whole: 12 } })], ['4', '8'], 'a whole is never given (it may be the unknown)');
    // N2 (critic r2): a single value / size / start / step / each / target is what the cell draws, not a given
    eq([...givenNumbers({ cell: { payload: { value: 347 } } })], [], 'N2: a single payload.value is not given (it may be the answer)');
    eq([...givenNumbers({ cell: { payload: { size: 6, start: 3, step: 2, each: 4, target: 10 } } })], [], 'N2: single size / start / step / each / target are not given');
    eq([...givenNumbers({ cell: { payload: { values: [3, 5, 9] } } })], ['3', '5', '9'], 'N2: a data set (values, 2 or more) is given');
    eq([...givenNumbers({ cell: { payload: { rows: [{ value: 2 }, { value: 7 }] } } })], ['2', '7'], 'N2: value inside a list of rows is given');
    eq([...givenNumbers({ cell: { payload: { rows: [{ value: 2 }] } } })], [], 'N2: value inside a one-entry list is not');
    eq([...givenNumbers({ cell: { payload: { groups: 3, perGroup: 4 } } })], ['3', '4'], 'N2: groups / perGroup stay given');
    // lane S1: OPTION-HELP (critic r2 N3) and WRONG-FITS
    const lvl = [0, 1, 2, 3].map((n) => valueWords({ v: n, l: `${n} — x` }));
    eq(helpNamedValues('3 traces the answer, 2 adds the place heads, 1 is the bare column.', lvl).sort(), [1, 2, 3], 'S1: N3 help names 3, 2 and 1');
    eq(helpNamedValues('Level 3 writes each answer in grey, level 1 prints the heads, level 0 takes them away.', lvl).sort(), [0, 1, 3], 'S1: "level N" names N');
    eq(helpNamedValues('Always stacked from within 1,000 up: the columns line the places up.', lvl), [], 'S1: 1,000 is not level 1');
    eq(helpNamedValues('Support level: how much help each problem prints (3 most, 0 none).', lvl).sort(), [0, 3], 'S1: "(3 most, 0 none)"');
    eq(helpNamedValues('Pick 2 digits or 3 digits.', lvl), [], 'S1: a count of digits is not a level');
    const nota = [{ v: 'stacked', l: 'Stacked  (68 above − 25)' }, { v: 'across', l: 'Across  (68 − 25 = __)' }].map(valueWords);
    eq(helpNamedValues('Across is offered here because no item regroups.', nota), ['across'], 'S1: a capitalised label is named');
    eq(helpNamedValues('the columns go across the page', nota), [], 'S1: a lower-case word is not a label');
    eq(wrongFitsSlot('145', { ansDigits: 2 }), { judged: true, fits: false, digits: 3, boxes: 2 }, 'S1: a 3-digit wrong answer in 2 boxes');
    eq(wrongFitsSlot('1,234', { ansDigits: 4 }).fits, true, 'S1: a comma takes no box');
    eq(wrongFitsSlot('12', {}).judged, false, 'S1: no declared boxes is not judged');
    eq(wrongFitsSlot('8 R 5', { ansDigits: 2 }).judged, false, 'S1: a non-number is not judged');
    eq(wrongFitsSlot('1011', { rows: [9, 10, 11], cols: [0, 1, 2, 3, 4], blanks: [111] }).fits, false, 'chart_120: 1011 in a 3-digit chart square');
    eq(wrongFitsSlot('121, 103', { rows: [9, 10, 11], cols: [0, 1, 2, 3, 4], blanks: [111, 103] }).fits, true, 'chart_120: one 3-digit value per square, joined');
    eq(wrongFitsSlot('64', { rows: [4, 5, 6], cols: [3, 4, 5, 6, 7], blanks: [54] }).fits, true, 'chart: a 1-100 square holds 3 digits');
    // WRONG-FITS-SLOTS / WRONG-FILL (lf-placevalue critic r1 F3)
    const three = '<span class="ws-box" style="--w:20mm" data-ws-slot="part0" data-ws-shape="box">5 + 0 + 3</span> + <span class="ws-box" style="--w:20mm" data-ws-slot="part1" data-ws-shape="box">5 + 0 + 3</span>'
        + '<span data-ws-slot="choice" data-ws-shape="ring">A</span><span data-ws-slot="x" data-ws-shape="box" data-ws-graded="0">9</span>';
    eq(writeSlots(three).map((x) => [x.id, x.widthMm, x.text]), [['part0', 20, '5 + 0 + 3'], ['part1', 20, '5 + 0 + 3']], 'F3: two write-in boxes read, ring and ungraded slot out');
    eq(writeSlots('<div data-ws-slot="answer" data-ws-shape="open"><i data-ws-seg></i><i data-ws-seg></i></div>').map((x) => x.segs), [2], 'F3: digit segments counted');
    eq(writeSlots('<div data-ws-slot="outer" data-ws-shape="open"><span data-ws-slot="b0" data-ws-shape="box" style="width:12mm">7</span></div>').map((x) => x.id), ['b0'], 'F3: an outer slot holding slots is not written in');
    eq(fitsWriteSlot('5 + 0 + 3', { widthMm: 20, segs: 0, shape: 'box' }, 22).fits, false, 'F3: a whole expression does not fit a 20 mm box at 22 pt');
    eq(fitsWriteSlot('500', { widthMm: 20, segs: 0, shape: 'box' }, 22).fits, true, 'F3: one part fits a 20 mm box');
    eq(fitsWriteSlot('145', { widthMm: null, segs: 2 }, 22).fits, false, 'F3: 3 digits in 2 segments');
    eq(fitsWriteSlot('', { widthMm: 20 }, 22).judged, false, 'F3: an empty value is not judged');
    if (fails.length) {
        for (const f of fails) console.log('  ' + f);
        console.log(`ws-node-lint --self-test: FAIL (${fails.length})`);
        process.exit(1);
    }
    console.log('ws-node-lint --self-test: OK');
    process.exit(0);
}
if (has('--self-test')) selfTest();

/* ===================================================================== load the app in node */

const ROOT = resolve(arg('--root', process.env.MQ_ROOT || SCRIPT_ROOT));
const M = (p) => pathToFileURL(join(ROOT, 'js', 'modules', p)).href;

// A DOM that answers everything and does nothing: the generators and the legacy print path touch `document` / `window`
// at import or for a widget the lint never draws. The kit itself is pure (SCC-01).
const stub = () => new Proxy(function () {}, {
    get: (t, k) => (k === Symbol.toPrimitive ? () => '' : k === 'length' ? 0 : k === Symbol.iterator ? undefined : stub()),
    apply: () => stub(), construct: () => stub(), set: () => true,
});
const store = {};
globalThis.localStorage = { getItem: (k) => (k in store ? store[k] : null), setItem(k, v) { store[k] = String(v); }, removeItem(k) { delete store[k]; } };
globalThis.sessionStorage = globalThis.localStorage;
globalThis.window = globalThis;
globalThis.document = stub();

const realConsole = { log: console.log, warn: console.warn, error: console.error, info: console.info, debug: console.debug };
const mute = () => { console.log = console.warn = console.error = console.info = console.debug = () => {}; };
const unmute = () => Object.assign(console, realConsole);
const say = (...a) => realConsole.log(...a);

mute();
let gq, data, pg, kit, layout, utils;
try {
    gq = await import(M('generate-question.js'));
    data = await import(M('data.js'));
    utils = await import(M('utils.js'));
    pg = await import(M('print-generate.js'));   // installs the legacy adapters (the legacy cell, default providers)
    kit = await import(M('sheet/index.js'));
    layout = await import(M('sheet/layout.js'));
} catch (e) {
    unmute();
    say(`ws-node-lint: cannot load the app modules from ${ROOT}: ${e && e.stack ? e.stack : e}`);
    say('ws-node-lint: FAIL (load)');
    process.exit(1);
}
unmute();
const LOAD_MS = Date.now() - T0;
const inLibrary = libraryMatcher(kit.INSTRUCTION_LIBRARY);

/* ======================================================================= what to lint */

const N = Math.max(6, Number(arg('--n', 30)) || 30);
const PAGE = Math.max(2, Number(arg('--page', 12)) || 12);
const wantRules = argAll('--rules').map((r) => r.toUpperCase());
const badRule = wantRules.find((r) => !ALL_RULES.includes(r) && !EXTRA_RULES.includes(r));
if (badRule) { say(`ws-node-lint: unknown rule "${badRule}" (rules: ${ALL_RULES.concat(EXTRA_RULES).join(', ')})`); process.exit(2); }
const fixtures = argAll('--fixture');

/** A skill is the generator's (live SKILLS entry) or a fixture's. */
const subjects = [];
if (fixtures.length) {
    for (const f of fixtures) {
        const file = isAbsolute(f) ? f : resolve(process.cwd(), f);
        if (!existsSync(file)) { say(`ws-node-lint: no fixture ${file}`); process.exit(2); }
        let mod;
        if (/\.json$/i.test(file)) mod = JSON.parse(readFileSync(file, 'utf8'));
        else mod = (await import(pathToFileURL(file).href)).default;
        if (typeof mod.setup === 'function') mod.setup({ kit, layout });
        subjects.push({ key: mod.skill || `fixture:${mod.name || f}`, fixture: mod, file: f });
    }
} else {
    const onlySkills = new Set(argAll('--skill'));
    const onlyCats = new Set(argAll('--category'));
    for (const [cat, list] of Object.entries(data.SKILLS)) {
        if (onlyCats.size && !onlyCats.has(cat)) continue;
        for (const s of list) {
            if (!s || s.retired || !s.v) continue;
            const key = `${cat}:${s.v}`;
            if (onlySkills.size && !onlySkills.has(key)) continue;
            subjects.push({ key, cat, skill: s.v });
        }
    }
    for (const k of argAll('--skill')) if (!subjects.some((s) => s.key === k)) { say(`ws-node-lint: "${k}" is not a live skill`); process.exit(2); }
}
const rules = wantRules.length ? wantRules : fixtures.length && subjects[0].fixture.rules ? subjects[0].fixture.rules.map((r) => r.toUpperCase()) : ALL_RULES;

// Lane S1: the lesson data and the option panel, loaded only for the rules that read them (an old tree may lack one:
// LESSON-DATA then finds every skill falling back, which is what that tree's lesson page does).
let prereqs = null, skillOptions = null, lessonLib = null;
if (rules.includes('PRE-SIZE-BELOW') || rules.includes('PRE-QUADRANTS')) {
    mute();
    try { lessonLib = await import(M('lessons/library.js')); } catch (e) { lessonLib = null; }
    unmute();
}
if (rules.includes('LESSON-DATA') || rules.includes('OPTION-HELP') || rules.includes('ROLE-SCOPE') || rules.includes('CHART-PANELS')) {
    mute();
    try { prereqs = await import(M('lessons/prereqs.js')); } catch (e) { prereqs = { loadError: String(e && e.message || e) }; }
    try {
        skillOptions = await import(M('skill-options.js'));
        for (const side of ['skill-options-derived.js', 'skill-options-pools.js', 'skill-presets.js']) { try { await import(M(side)); } catch (e) { /* not in this tree */ } }
    } catch (e) { skillOptions = { loadError: String(e && e.message || e) }; }
    unmute();
}
// STEPS-FOLLOW-PRESET: the preset table and the guided role's Steps band (both pure)
let presetsMod = null, guidedRole = null;
if (rules.includes('STEPS-FOLLOW-PRESET')) {
    mute();
    try { presetsMod = await import(M('skill-presets.js')); } catch (e) { presetsMod = null; }
    try { guidedRole = await import(M('sheet/roles/guided.js')); } catch (e) { guidedRole = null; }
    unmute();
}
const LIVE_KEYS = new Set();
for (const [cat, list] of Object.entries(data.SKILLS)) for (const s of list || []) if (s && s.v && !s.retired) LIVE_KEYS.add(`${cat}:${s.v}`);

/* ========================================================================= the deal */

/** Generate one item, quietly. */
function gen(cat, skill, seed, itemIndex, itemCount) {
    mute();
    try { return gq.generateQuestionFor({ category: cat, skill, seed, itemIndex, itemCount }); } catch (e) { return { __error: String(e && e.message || e) }; } finally { unmute(); }
}

/** A tiny seeded stream for fixtures (mulberry32). */
function mulberry(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** The page deal of print-sheet.js generateRun (one skill, no lesson floors): N items. */
function deal(subject) {
    const base = hashSeed(subject.key);
    if (subject.fixture) {
        const fx = subject.fixture;
        if (Array.isArray(fx.items)) return fx.items.map((q) => Object.assign({ categoryId: 'fixture', skillId: subject.key.split(':')[1] }, q));
        const rng = mulberry(base);
        return Array.from({ length: N }, (_, i) => Object.assign({ categoryId: 'fixture', skillId: subject.key.split(':')[1] }, fx.generate({ i, seed: base + i, rng, n: N })));
    }
    const out = [];
    const seen = new Set();
    let errors = 0;
    for (let i = 0; i < N; i++) {
        let got = null;
        for (let k = 0; k <= RETRIES; k++) {
            const q = gen(subject.cat, subject.skill, (base + i + 7919 * k) >>> 0, out.length, N);
            if (!q) continue;
            if (q.__error) { errors++; continue; }
            got = q;
            if (!seen.has(signature(q))) break;
        }
        if (!got) continue;
        seen.add(signature(got));
        out.push(got);
    }
    subject.genErrors = errors;
    return out;
}

/** The item with the cell the print path would draw: its kit template, or the legacy cell. */
function withCell(q) {
    let spec = null;
    try { spec = pg.kitCellSpec(q); } catch (e) { spec = null; }
    if (spec) return { q: Object.assign({}, q, { cell: { template: spec.template, payload: spec.payload, v: 1 } }), kit: true, template: spec.template };
    if (q.cell && q.cell.template && kit.hasCell(q.cell.template)) return { q, kit: true, template: q.cell.template };
    return { q: Object.assign({}, q, { cell: { template: 'legacy', v: 1 } }), kit: false, template: 'legacy' };
}

const CTX = {};
const ctxFor = (size) => CTX[size] || (CTX[size] = kit.resolveCtx({ mode: 'print', size, look: 'ican', state: 'blank' }));
function pupilHtml(cq, size = 'M') {
    try { return kit.renderCell(cq, ctxFor(size)); } catch (e) { return ''; }
}

/* ============================================================================ the rules */

const findings = [];          // {skill, rule, item, kind, detail}
const skipped = {};           // rule -> reason -> count (skills or items, as named)
const checked = {};           // rule -> {skills, items}
const skip = (rule, reason, n = 1) => { skipped[rule] = skipped[rule] || {}; skipped[rule][reason] = (skipped[rule][reason] || 0) + n; };
const tick = (rule, items) => { checked[rule] = checked[rule] || { skills: 0, items: 0 }; checked[rule].skills++; checked[rule].items += items; };
const find = (skill, rule, item, kind, detail, sig) => findings.push({ skill, rule, item, kind, detail, sig: sig === undefined ? kind : sig });

function ruleNotation(key, cells) {
    let n = 0;
    cells.forEach(({ q, html }, i) => {
        // (a "Click ALL" item's text reaches every screen through clickAllHtml, which stacks its fractions: lint what is shown)
        const texts = [['cell', visibleText(html)], ['text', plainText(utils.clickAllHtml ? utils.clickAllHtml(q, q.text) : q.text)]];
        const seen = new Set();
        for (const [where, t] of texts) {
            for (const h of notationHits(t)) {
                const id = `${h.kind}|${h.core}`;
                if (seen.has(id)) continue;
                seen.add(id);
                find(key, 'NOTATION', i, h.kind, `${h.cite} ${where}: "${h.match}"`, h.core);
            }
        }
        // P-14: the item's own instruction key is a library key.
        if (typeof q.instructionKey === 'string' && q.instructionKey && !kit.INSTRUCTION_LIBRARY[q.instructionKey]) {
            find(key, 'NOTATION', i, 'instruction', `P-14 item instructionKey "${q.instructionKey}" is not in INSTRUCTION_LIBRARY`, `key:${q.instructionKey}`);
        }
        n++;
    });
    tick('NOTATION', n);
}

function providerStrings(p, ref) {
    try { return typeof p.strings === 'function' ? p.strings(ref) : p.strings; } catch (e) { return null; }
}

function ruleInstructionWording(key, cat, skill, cells) {
    // P-14: the provider's instruction for each item is a library string.
    let p;
    try { p = kit.getProvider(cat, skill); } catch (e) { p = null; }
    if (!p) return;
    const seen = new Set();
    cells.forEach(({ q }, i) => {
        const s = providerStrings(p, { categoryId: cat, skillId: skill, q });
        const ins = s && s.instruction;
        if (typeof ins !== 'string' || !ins.trim()) return;
        if (inLibrary(ins) || seen.has(ins)) return;
        seen.add(ins);
        find(key, 'NOTATION', i, 'instruction', `P-14 instruction "${ins}" is not a library string`, ins);
    });
}

function ruleL1(key, cells) {
    const kitCells = cells.filter((c) => c.kit);
    if (kitCells.length < cells.length / 2) {
        // A legacy cell is sized by measurement in the browser (the grid check needs it), and nothing scales its
        // drawing by size: a picture with a fixed width / height drawn the same at S as at L is the L1 defect.
        skip('L1', 'legacy-drawn: grid check needs the browser (drawing-scale check run)');
        const legacy = cells.filter((c) => !c.kit).slice(0, 4).map((c) => c.q);
        tick('L1', legacy.length);
        const hS = legacy.map((q) => pupilHtml(q, 'S')), hL = legacy.map((q) => pupilHtml(q, 'L'));
        const fixedPic = (h) => /<svg[^>]*\b(?:width|height)="\d+(?:\.\d+)?(?:px)?"|<svg[^>]*style="[^"]*(?:width|height):\s*\d+(?:\.\d+)?px|<img[^>]*\b(?:width|height)="\d+/.test(h);
        const idx = hS.map((h, i) => (h && h === hL[i] && fixedPic(h) ? i : -1)).filter((i) => i >= 0);
        if (idx.length && idx.length === legacy.length) find(key, 'L1', 0, 'scale', `legacy cell: the picture is drawn at a fixed size, the same at S and at L (${clip((/<svg[^>]*>/.exec(hS[idx[0]]) || [''])[0], 90)})`, 'legacy-fixed-picture');
        return;
    }
    const sample = kitCells.slice(0, 12).map((c) => c.q);
    const fpAt = (q, size) => { try { return kit.cellFootprint(q, kit.resolveCtx({ mode: 'print', size, look: 'ican' })); } catch (e) { return null; } };
    const fps = sample.map((q) => ({ S: fpAt(q, 'S'), L: fpAt(q, 'L') }));
    if (fps.some((f) => !f.S || !f.L)) { skip('L1', 'footprint threw'); return; }
    // The drawing scales: a template draws from ctx.metrics, so its markup at S differs from its markup at L (a size
    // written in mm / pt / px from the metrics), unless it sizes itself only through the page's CSS custom properties.
    const htmlS = sample.slice(0, 4).map((q) => pupilHtml(q, 'S'));
    const htmlL = sample.slice(0, 4).map((q) => pupilHtml(q, 'L'));
    const fixedDrawing = htmlS.every((h, i) => h && h === htmlL[i]) && !htmlS.some((h) => /var\(--|\b\d*\.?\d+em\b|class="[^"]*\bws-(?:S|M|L)\b/.test(h)) && htmlS.some((h) => /<svg|width="|height="|style="[^"]*(?:width|height|font-size)/.test(h));
    if (fps.some((f) => f.S.measure || f.L.measure)) {
        skip('L1', 'measured footprint: grid check needs the browser (drawing-scale check run)');
        tick('L1', Math.min(4, sample.length));
        if (fixedDrawing) find(key, 'L1', 0, 'scale', `template ${kitCells[0].template}: the pupil cell is drawn the same at S and at L (fixed sizes, no ctx.metrics)`, 'fixed-markup');
        return;
    }
    tick('L1', sample.length);
    if (fixedDrawing) find(key, 'L1', 0, 'scale', `template ${kitCells[0].template}: the pupil cell is drawn the same at S and at L (fixed sizes, no ctx.metrics)`, 'fixed-markup');
    const lay = (size) => {
        try {
            return layout.resolveSectionLayout({ role: 'independent', columns: 'auto', count: 30, dense: true }, sample.map((q) => ({ q })), 'A4', layout.LIVE_W_MM,
                { size, look: 'ican', header: layout.FULL_HEADER });
        } catch (e) { return null; }
    };
    const S = lay('S'), L = lay('L');
    if (!S || !L) { find(key, 'L1', 0, 'layout', 'resolveSectionLayout threw'); return; }
    if (!(S.perPage > L.perPage || S.cols > L.cols)) {
        find(key, 'L1', 0, 'grid', `S fits ${S.cols} x ${S.rows} = ${S.perPage}, L fits ${L.cols} x ${L.rows} = ${L.perPage}: S must fit more items or more columns`, 'S-not-more');
    }
    const same = fps.every((f) => f.S.wMm === f.L.wMm && f.S.hMm === f.L.hMm && Number.isFinite(f.S.wMm));
    if (same) find(key, 'L1', 0, 'scale', `footprint ${fps[0].S.wMm} x ${fps[0].S.hMm} mm at S and at L: the drawing does not scale with ctx.metrics`, 'footprint');
}

const JUDGE_WORDS = /^(yes|no|true|false|correct|not correct|fix it|always|sometimes|never|same|not the same|more|fewer|less|reasonable|not reasonable|even|odd|enough|not enough|a\.m\.|p\.m\.|am|pm)$/i;
function answerToken(q) {
    const a = q.ans;
    if (a === undefined || a === null) return { skip: 'no answer' };
    if (typeof a === 'object') return { skip: 'answer is a list or object' };
    const s = String(a).trim();
    if (!s) return { skip: 'empty answer' };
    if (/^[<>=≤≥≠+−×÷-]$/.test(s)) return { skip: 'answer is a sign' };
    if (/^[A-Za-z]$/.test(s)) return { skip: 'answer is one choice letter' };
    if (JUDGE_WORDS.test(s)) return { skip: 'answer is a judge word (a check-box label)' };
    if (/,/.test(s) && !/^\d{1,3}(,\d{3})+$/.test(s)) return { skip: 'answer is a list' };
    if (/\//.test(s)) return { skip: 'answer is a fraction (drawn stacked)' };
    return { token: s };
}
/** How many times the question itself prints the answer: its text, and a printed list holding it (choices). */
function allowance(q, tok) {
    let n = tokenCount(plainText(q.text), tok);
    if (/^\d$/.test(tok)) n = Math.max(n, (plainText(q.text).match(new RegExp(tok, 'g')) || []).length);
    const lists = [];
    const walk = (v, d) => {
        if (!v || d > 6) return;
        if (Array.isArray(v)) {
            if (v.length >= 2 && v.some((x) => x !== null && typeof x !== 'object' && String(x).trim().toLowerCase() === tok.toLowerCase())) lists.push(v);
            for (const x of v) walk(x, d + 1);
        } else if (typeof v === 'object') for (const [k, x] of Object.entries(v)) { if (!SKIP_KEYS.has(k)) walk(x, d + 1); }
    };
    // Any printed list the answer is one of (choices, a chart's categories, a table's labels), anywhere in the item;
    // an object keyed by labels counts as a list of its keys.
    const walkAll = (v, d) => {
        if (!v || d > 6 || typeof v !== 'object') return;
        if (!Array.isArray(v)) {
            const keys = Object.keys(v);
            if (keys.length >= 2 && keys.some((k) => k.trim().toLowerCase() === tok.toLowerCase())) lists.push(keys);
        }
        walk(v, d);
    };
    walkAll(q.options, 0);
    for (const [k, v] of Object.entries(q)) if (!SKIP_KEYS.has(k) && k !== 'options' && v && typeof v === 'object') walkAll(v, 0);
    return n + lists.length;
}
/** Templates that draw a number one digit per track (a one-digit answer meets the operands' own digits there). */
const TRACK_TEMPLATES = new Set(['stack', 'fact', 'pv', 'pv-support', 'count-row', 'mult-grid', 'chartwindow', 'seqstrip', 'division', 'area-model', 'add-three', 'remainder', 'money-columns', 'mult-chart', 'long-division']);
/** A selection item: the question asks the pupil to pick from what is printed ("Which number is odd?"). */
const SELECTION_RE = /^\s*(?:which\b|circle\b|choose\b|select\b|tick\b|pick\b|find the (?:odd|even)\b)/i;
function ruleL3(key, cells) {
    let n = 0;
    // A number printed in (almost) every cell of the skill while the answers vary is the skill's own scaffold
    // ("Split the bar into 2 equal parts", "Key: = 1"), not the key.
    const tokOf = cells.map(({ q }) => answerToken(q).token);
    const texts = cells.map(({ html }) => visibleText(html));
    const scaffoldConstant = (tok) => {
        const others = cells.map((c, j) => j).filter((j) => tokOf[j] !== undefined && tokOf[j] !== tok);
        return others.length >= 5 && others.filter((j) => tokenCount(texts[j], tok) > 0).length >= 0.75 * others.length;
    };
    cells.forEach(({ q, template }, i) => {
        const at = answerToken(q);
        if (at.skip) { skip('L3', at.skip + ' (items)'); return; }
        const tok = at.token;
        if (q.target !== undefined && String(q.target) === tok) { skip('L3', 'answer is the given target (a build task) (items)'); return; }
        // An answer equal to a number the question gives (1 × 12 = 12, a + 5 = 10, a triangle of height 10 and area 10,
        // a pictograph key of 1) is printed because the question is.
        const given = [...numbersIn(plainText(q.text)), ...[q.a, q.b].filter((v) => typeof v === 'number'), ...(Array.isArray(q.operands) ? q.operands : [])].map(String);
        if (given.includes(tok.replace(/,/g, ''))) { skip('L3', 'answer equals a number the question gives (items)'); return; }
        if (/^-?\d[\d,]*(\.\d+)?$/.test(tok) && givenNumbers(q).has(String(Number(tok.replace(/,/g, ''))))) { skip('L3', "answer equals a number the item's data gives (items)"); return; }
        // A question that itself states the answer word ("Write multiply if the groups are equal", "make 1 whole")
        // gives it as a bank or a target; a drawing that repeats it gives nothing away.
        if (!/^-?\d[\d,]*(\.\d+)?$/.test(tok) && tokenCount(plainText(q.text), tok) > 0) { skip('L3', 'the question text states the answer word (a bank or a target) (items)'); return; }
        if (SELECTION_RE.test(plainText(q.text))) { skip('L3', 'selection item: the answer is one of the printed choices (items)'); return; }
        n++;
        const text = texts[i];
        const shown = tokenCount(text, tok);
        if (!shown) return;
        if (scaffoldConstant(tok)) { skip('L3', 'answer is a number every cell of the skill prints (a scaffold) (items)'); return; }
        const num = Number(tok.replace(/,/g, ''));
        if (/^\d$/.test(tok) && TRACK_TEMPLATES.has(template)) { skip('L3', 'one-digit answer in a digit-track cell (items)'); return; }
        if (/^-?\d[\d,]*(\.\d+)?$/.test(tok) && Number.isFinite(num) && onScale(num, numbersIn(text.replace(/−/g, '-')).concat(numbersIn(text).map((x) => -x)))) return;
        const tm = /^(\d{1,2}):(\d{2})$/.exec(tok);
        if (tm && onScale(Number(tm[1]) * 60 + Number(tm[2]), timesIn(text))) return;
        const allowed = allowance(q, tok);
        if (shown > allowed) find(key, 'L3', i, 'key-shown', `answer "${tok}" visible ${shown}x in the pupil cell (${allowed}x printed by the question): "${clip(text, 120)}"`, tok);
    });
    tick('L3', n);
}

function stepTexts(p, cat, skill, q) {
    const out = [];
    try {
        const ws = p.workedSteps ? p.workedSteps(q) : [];
        if (Array.isArray(ws)) ws.forEach((s, k) => { const t = s && (typeof s === 'string' ? s : s.text); if (t) out.push(['worked step ' + (k + 1), String(t)]); });
    } catch (e) { /* a throwing provider is providers-unit's finding */ }
    const s = providerStrings(p, { categoryId: cat, skillId: skill, q });
    if (s) {
        if (typeof s.instruction === 'string') out.push(['instruction', s.instruction]);
        if (Array.isArray(s.steps)) s.steps.forEach((t, k) => { if (typeof t === 'string') out.push(['step ' + (k + 1), t]); });
        for (const f of ['say', 'oralFrame']) if (typeof s[f] === 'string') out.push([f, s[f]]);
    }
    return out;
}
/** Facts every page may state (a right angle, the clock, a day, a hundred): never another item's numbers. */
const DOMAIN_CONSTANTS = new Set([10, 12, 24, 60, 90, 100, 180, 360, 1000, 10000, 100000, 1000000]);
function ruleL6(key, cat, skill, cells) {
    let p;
    try { p = kit.getProvider(cat, skill); } catch (e) { p = null; }
    if (!p) { skip('L6', 'no provider'); return; }
    let n = 0;
    // A number the item neither holds nor derives is a defect when it is FIXED: the same stray number on several
    // items is a step list written for other numbers (an example baked into the string). A stray number that changes
    // with the item is that item's own multi-step working (a long-division remainder) and is let through.
    const per = [];
    const freq = new Map();
    cells.forEach(({ q }, i) => {
        const texts = stepTexts(p, cat, skill, q).map(([w, t]) => [w, plainText(t)]);
        if (!texts.length) return;
        n++;
        const U = numberUniverse(itemNumbers(q), [plainText(q.text), typeof q.ans === 'string' ? q.ans : '']);
        const stray = [];
        for (const [where, t] of texts) {
            for (const v of numbersIn(t)) if (v >= 10 && !DOMAIN_CONSTANTS.has(v) && !U.has(Math.round(v * 1e6) / 1e6)) stray.push({ v, where, t });
        }
        for (const v of new Set(stray.map((x) => x.v))) freq.set(v, (freq.get(v) || 0) + 1);
        per.push({ i, q, stray, texts });
    });
    const fixedAt = Math.max(3, Math.ceil(n / 10));
    // the numbers each dealt item prints in its own question: a stray number that another item of the page prints
    // and this one does not is that other item's working (a provider reading a stale item)
    const givenOf = cells.map(({ q }) => new Set(numbersIn(plainText(q.text))));
    for (const { i, q, stray } of per) {
        const fixed = stray.filter((x) => freq.get(x.v) >= fixedAt);
        const other = stray.filter((x) => !fixed.includes(x) && givenOf.some((g, j) => j !== i && g.has(x.v)));
        if (fixed.length) find(key, 'L6', i, 'other-numbers', `item "${clip(plainText(q.text), 50)}" ans ${JSON.stringify(q.ans)}; on ${freq.get(fixed[0].v)} items: ${fixed.slice(0, 3).map((x) => `${x.v} (${x.where}: "${clip(x.t, 60)}")`).join('; ')}`, [...new Set(fixed.map((x) => x.v))].sort((a, b) => a - b).join(','));
        else if (other.length >= 2 || (other.length === 1 && stray.length === 1)) find(key, 'L6', i, 'neighbour-numbers', `item "${clip(plainText(q.text), 50)}" ans ${JSON.stringify(q.ans)}; another item's numbers: ${other.slice(0, 3).map((x) => `${x.v} (${x.where}: "${clip(x.t, 60)}")`).join('; ')}`, [...new Set(other.map((x) => x.v))].sort((a, b) => a - b).join(','));
    }
    // A step written with numbers, word for word the same on several different items, is an example baked into the
    // string: flagged on every item that does not itself print the number (a fact such as 90 degrees is let through).
    // A number with a unit after it ("1 yard = 36 inches", "15 minutes") is a measurement fact, not an example.
    const exampleNumbers = (t) => [...String(t).matchAll(/\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?/g)]
        .filter((m) => !/^\s*(?:°|degrees?|minutes?|min\b|hours?|seconds?|inch(?:es)?|feet|foot|ft\b|yards?|miles?|cm\b|mm\b|m\b|km\b|g\b|kg\b|mL\b|ml\b|L\b|liters?|oz\b|ounces?|lb\b|pounds?|cups?|pints?|quarts?|gallons?|cents?|¢|%|days?|weeks?|months?|years?)/i.test(t.slice(m.index + m[0].length)))
        .map((m) => Number(m[0].replace(/,/g, ''))).filter((v) => v >= 10 && !DOMAIN_CONSTANTS.has(v));
    const halfAt = Math.max(3, Math.ceil(n / 2));
    const textFreq = new Map();
    for (const { q, texts } of per) for (const t of new Set(texts.map(([, t]) => t))) {
        if (!exampleNumbers(t).length) continue;
        const e = textFreq.get(t) || { n: 0, items: new Set() };
        e.n++; e.items.add(plainText(q.text) + '|' + JSON.stringify(q.ans));
        textFreq.set(t, e);
    }
    for (const { i, q, texts } of per) {
        if (findings.some((f) => f.skill === key && f.rule === 'L6' && f.item === i)) continue;
        const own = atomsOf(itemNumbers(q));
        const hit = texts.find(([, t]) => { const e = textFreq.get(t); return e && e.n >= halfAt && e.items.size >= halfAt && exampleNumbers(t).some((v) => !own.has(v)); });
        if (hit) find(key, 'L6', i, 'fixed-example', `item "${clip(plainText(q.text), 50)}" ans ${JSON.stringify(q.ans)}; the same ${hit[0]} on ${textFreq.get(hit[1]).n} items: "${clip(hit[1], 80)}"`, hit[1]);
    }
    // the operation the instruction names is the item's own (an "Add." over a subtraction)
    const OPS = { add: '+', subtract: '−', multiply: '×', divide: '÷' };
    cells.forEach(({ q }, i) => {
        const s = providerStrings(p, { categoryId: cat, skillId: skill, q });
        const k = s && (s.instructionKey || inLibrary(s.instruction || ''));
        if (!OPS[k]) return;
        const t = plainText(q.text).replace(/(\d)\s*-\s*(?=\d)/g, '$1 − ').replace(/(\d)\s*[x*]\s*(?=\d)/g, '$1 × ');
        const ops = new Set((t.match(/[+−×÷]/g) || []));
        if (ops.size === 1 && !ops.has(OPS[k])) find(key, 'L6', i, 'other-operation', `instruction "${s.instruction}" on "${clip(t, 50)}"`, `${k} on ${[...ops].join('')}`);
    });
    if (!n) skip('L6', 'provider gives no steps, instruction or Say line');
    else tick('L6', n);
}

function ruleL10(key, cells) {
    const items = cells.map((c) => c.q);
    if (items.length < 10) { skip('L10', `fewer than 10 items dealt`); return; }
    tick('L10', items.length);
    const vals = items.map((q) => (typeof q.ans === 'object' ? JSON.stringify(q.ans) : String(q.ans)));
    if (isConstant(vals)) find(key, 'L10', 0, 'constant-answer', `the answer is "${vals[0]}" on all ${vals.length} items`, vals[0]);
    const pv = cyclePeriod(vals);
    if (pv) find(key, 'L10', 0, 'answer-cycle', `the answer repeats every ${pv} items: ${vals.slice(0, 2 * pv).join(', ')} ...`, `${pv}:${vals.slice(0, pv).join(',')}`);
    const pos = items.map((q) => (Array.isArray(q.options) && q.options.length >= 2 ? q.options.map(String).indexOf(String(q.ans)) : -1));
    const choice = pos.filter((x) => x >= 0);
    if (choice.length >= 10) {
        if (isConstant(choice)) find(key, 'L10', 0, 'constant-position', `the right choice is always option ${'ABCDEFGH'[choice[0]]} (${choice.length} choice items)`, 'ABCDEFGH'[choice[0]]);
        const pp = cyclePeriod(choice);
        if (pp) find(key, 'L10', 0, 'position-cycle', `the right choice cycles every ${pp} items: ${choice.slice(0, 2 * pp).map((x) => 'ABCDEFGH'[x]).join(' ')} ...`, choice.slice(0, pp).map((x) => 'ABCDEFGH'[x]).join(''));
    }
}

/** CHART-PANELS (critic cbt r2 E7): see the header. The lesson record's steps list is the worked steps' count (prereqs.js). */
function ruleChartPanels(key, cat, skill) {
    if (!prereqs || typeof prereqs.lessonFor !== 'function') { skip('CHART-PANELS', 'no lessonFor (skills)'); return; }
    let base = null;
    try { base = prereqs.lessonFor(cat, skill); } catch (e) { base = null; }
    if (!base) { skip('CHART-PANELS', 'no lesson data (skills)'); return; }
    const cases = [['defaults', null]];
    for (const [id, table] of Object.entries(base.byOption || {})) for (const v of Object.keys(table || {})) cases.push([`${id}=${v}`, { [id]: /^\d+$/.test(v) ? Number(v) : v }]);
    for (const [label, opts] of cases) {
        let d = null;
        try { d = opts ? prereqs.lessonFor(cat, skill, opts) : base; } catch (e) { d = null; }
        if (!d) continue;
        tick('CHART-PANELS', 1);
        // (lead ruling 2026-11-14, cbt r3 E7: the NUMBERED steps are counted - the head line (`headFirst`, the opening look
        // step above the panels), each panel, the tail line (`tailLast`) - against the worked steps; a step is lost only when
        // two of them share one panel)
        const n = Array.isArray(d.steps) ? d.steps.length : 0;
        const head = d.headFirst && n > 1 ? 1 : 0;
        const tail = d.tailLast && n > 1 ? 1 : 0;
        const need = Math.min(4, n - head - tail);
        const max = Number(d.chartMaxStates) > 0 ? Number(d.chartMaxStates) : 4;
        const lines = head + Math.min(max, need) + tail;
        if (n && lines < Math.min(n, 4 + head + tail)) find(key, 'CHART-PANELS', 0, 'merged', `under ${label} the anchor chart draws ${lines} numbered step line(s) (head ${head}, panels ${Math.min(max, need)}, tail ${tail}) for ${n} worked step(s) (chartMaxStates ${max}): two steps share a panel (P-1, critic cbt r2 E7)`, label);
    }
}

/** ROLE-SCOPE (critic cbt r2 E8): see the header. The roles a page type word names, and every role buildSheet prints. */
const ROLE_WORDS = { 'independent': ['independent'], 'more practice': ['more-practice'], 'test': ['test', 'test-a', 'test-b'], 'guided': ['guided'], 'lesson': ['lesson'], 'review': ['review'], 'mixed practice': ['mixed-practice'] };
const ALL_ROLES = ['lesson', 'guided', 'independent', 'more-practice', 'mixed-practice', 'review', 'test', 'reason-it', 'true-false', 'error-analysis', 'pre-skill-check', 'scripted-model', 'opener', 'stretch'];
function ruleRoleScope(key, cat, skill) {
    if (!skillOptions || skillOptions.loadError || typeof skillOptions.offeredOptionsFor !== 'function') { skip('ROLE-SCOPE', 'no offeredOptionsFor (skills)'); return; }
    let offered = [];
    mute();
    try { offered = skillOptions.offeredOptionsFor(cat, skill) || []; } catch (e) { offered = []; } finally { unmute(); }
    for (const o of offered) {
        const m = /^((?:(?:Independent|More practice|Test|Guided|Lesson|Review|Mixed practice)(?:, | and )?)+) pages?\b/.exec(String(o && (o.help || o.helpShort) || ''));
        if (!m) continue;
        const named = new Set(m[1].split(/, | and /).flatMap((w) => ROLE_WORDS[w.toLowerCase()] || []));
        const on = o.type === 'bool' ? !o.default : (Array.isArray(o.values) ? (o.values.map((v) => (v && typeof v === 'object' && 'v' in v ? v.v : v)).find((v) => v !== o.default)) : undefined);
        if (on === undefined) continue;
        tick('ROLE-SCOPE', 1);
        for (const role of ALL_ROLES.filter((r) => !named.has(r))) {
            let out;
            try { out = typeof kit.roleOptions === 'function' ? kit.roleOptions(role, cat, skill, { [o.id]: on }) : { [o.id]: on }; } catch (e) { out = { [o.id]: on }; }
            const v = out ? out[o.id] : undefined;
            if (v !== undefined && v !== o.default && v === on) find(key, 'ROLE-SCOPE', 0, 'leaks', `"${o.label || o.id}" is for ${m[1]} pages, yet the ${role} page keeps ${o.id} = ${JSON.stringify(on)} (provider roleOpts does not turn it off there; critic cbt r2 E8)`, `${o.id}@${role}`);
        }
    }
}

/**
 * PRE-QUADRANTS (critic cbt r2 E2, PT-PRE-1): the hand-named Pre-skill check list fills >= 3 quadrants with live skills.
 * The list is the provider's preSkills(ref) when it has one, else print-sheet.js EARLIER_STEPS[key] (parsed from the
 * tree's source: print-sheet.js is a browser module node does not import). Neither: the category fallback, skipped.
 */
let _earlierPins = null;
function earlierPins() {
    if (_earlierPins) return _earlierPins;
    _earlierPins = {};
    try {
        const src = readFileSync(join(ROOT, 'js', 'modules', 'print-sheet.js'), 'utf8');
        const m = src.match(/const EARLIER_STEPS = Object\.freeze\(\{([\s\S]*?)\n\}\);/);
        if (m) for (const line of m[1].split('\n')) {
            const k = line.match(/^\s*'([a-z_]+:[a-z0-9_]+)'\s*:\s*\[(.*)\],?\s*$/);
            if (k) _earlierPins[k[1]] = [...k[2].matchAll(/categoryId:\s*'([a-z_]+)',\s*skillId:\s*'([a-z0-9_]+)'/g)].map((x) => ({ categoryId: x[1], skillId: x[2] }));
        }
    } catch (e) { /* no print-sheet.js in this tree */ }
    return _earlierPins;
}
/** The skills a lesson names for the Pre-skill check page (lessons/library.js lessonPreSkills), or null (none, or an older tree). */
const lessonPre = (cat, skill) => { try { return lessonLib && typeof lessonLib.lessonPreSkills === 'function' ? lessonLib.lessonPreSkills(cat, skill) : null; } catch (e) { return null; } };
/** A size preset's [family, top digits, bottom digits] ("area_model_4by1", "mult_2by2_standard"), or null. */
const sizeOf = (skill) => { const m = /^([a-z_]+?)_(\d)by(\d)(?:_[a-z]+)?$/.exec(skill); return m ? [m[1], +m[2], +m[3]] : null; };
function rulePreSizeBelow(key, cat, skill) {
    const own = sizeOf(skill);
    if (!own) { skip('PRE-SIZE-BELOW', 'not a size preset (skills)'); return; }
    tick('PRE-SIZE-BELOW', 1);
    let pv = null; try { pv = kit.getProvider(cat, skill); } catch (e) { pv = null; }
    let list = null; if (pv && typeof pv.preSkills === 'function') { try { list = pv.preSkills({ categoryId: cat, skillId: skill, opts: {} }); } catch (e) { list = null; } }
    list = Array.isArray(list) && list.length ? list : lessonPre(cat, skill);
    if (!list) { find(key, 'PRE-SIZE-BELOW', 0, 'unnamed', `no Pre-skill check list is named for ${key}: the page tests the skills listed before it in its category, whatever their size`, key); return; }
    const sizes = list.map((r) => [r.skillId, sizeOf(r.skillId)]).filter((x) => x[1]);
    if (!sizes.some(([, z]) => z[0] === own[0] && z[1] + z[2] === own[1] + own[2] - 1)) find(key, 'PRE-SIZE-BELOW', 0, 'not-below', `none of ${list.map((r) => r.skillId).join(', ')} is the size just below ${skill} (one digit fewer)`, key);
    for (const [id, z] of sizes) if (z[1] + z[2] >= own[1] + own[2]) find(key, 'PRE-SIZE-BELOW', 0, 'too-big', `the Pre-skill check of ${skill} tests ${id}, as big or bigger`, id);
}
function rulePreQuadrants(key, cat, skill) {
    let pv = null;
    try { pv = kit.getProvider(cat, skill); } catch (e) { pv = null; }
    let list = null, from = '';
    if (pv && typeof pv.preSkills === 'function') { try { list = pv.preSkills({ categoryId: cat, skillId: skill, opts: {} }); from = 'provider preSkills'; } catch (e) { list = []; from = 'provider preSkills (threw)'; } }
    else if (lessonPre(cat, skill)) { list = lessonPre(cat, skill); from = "its lesson's preSkills"; }
    else if (earlierPins()[key]) { list = earlierPins()[key]; from = 'print-sheet EARLIER_STEPS'; }
    if (!Array.isArray(list)) { skip('PRE-QUADRANTS', 'category-order fallback (skills)'); return; }
    tick('PRE-QUADRANTS', 1);
    const live = list.slice(0, 4).filter((r) => r && LIVE_KEYS.has(`${r.categoryId}:${r.skillId}`));
    for (const r of list.slice(0, 4)) if (r && !LIVE_KEYS.has(`${r.categoryId}:${r.skillId}`)) find(key, 'PRE-QUADRANTS', 0, 'dead-ref', `${from} names ${r.categoryId}:${r.skillId}, which is not a live skill`, `${r.categoryId}:${r.skillId}`);
    const why = pv && typeof pv.preSkillsWhy === 'string' && pv.preSkillsWhy.trim();
    if (live.length < 3 && !why) find(key, 'PRE-QUADRANTS', 0, 'too-few', `the Pre-skill check draws ${live.length} quadrant(s) from ${from} (PT-PRE-1 wants four; one quadrant leaves ~75 % of the page empty, critic cbt r2 E2). Name >= 3 real prerequisites, or say why in the provider's preSkillsWhy`, String(live.length));
}

/**
 * LESSON-DATA (lane S1; critic pilot-su-c r1 D4): the lesson page of a skill reads js/modules/lessons/prereqs.js
 * LESSONS[category:skill] (print-sheet.js: `n.lessonData || lessonFor(...)`); with no entry, sheet/roles/lesson.js
 * prints "No lesson data for this skill yet" and the Warm-up falls back to the skills listed before it (D4: a
 * no-regrouping lesson dealt regrouping items). A skill with no entry is a finding; so is an entry whose warm-up
 * (`skills`) or mixed-practice (`mixWith`) refs name a skill that is not live.
 */
function ruleLessonData(key, cat, skill) {
    if (!prereqs || prereqs.loadError || typeof prereqs.lessonFor !== 'function') {
        tick('LESSON-DATA', 1);
        find(key, 'LESSON-DATA', 0, 'no-lesson-data', `no lessons/prereqs.js lessonFor() in this tree${prereqs && prereqs.loadError ? ` (${clip(prereqs.loadError, 60)})` : ''}: every lesson page falls back`, 'no-prereqs');
        return;
    }
    let d = null;
    try { d = prereqs.lessonFor(cat, skill); } catch (e) { d = null; }
    tick('LESSON-DATA', 1);
    if (!d) { find(key, 'LESSON-DATA', 0, 'no-lesson-data', `the lesson page falls back: lessons/prereqs.js LESSONS has no entry for ${key} (the sheet prints "No lesson data for this skill yet"; the Warm-up deals the skills listed before it)`, key); return; }
    for (const [field, list] of [['skills', d.skills], ['mixWith', d.mixWith]]) {
        for (const ref of Array.isArray(list) ? list : []) {
            const k = ref && ref.key;
            if (k && !LIVE_KEYS.has(k)) find(key, 'LESSON-DATA', 0, 'dead-ref', `LESSONS[${key}].${field} names ${k}, which is not a live skill`, `${field}:${k}`);
        }
    }
}

/**
 * OPTION-HELP (lane S1, the cheap half; critic pilot-su-c r2 N3): every value an option's help text (help, helpShort;
 * not the tip, the scale's generic legend) names is a value offeredOptionsFor() offers this skill - the panel as the teacher sees it, so the inherited
 * `_ap4*` patches are included. A value is named as helpNamedValues() reads it, against the values that option id takes
 * on ANY live skill (so "2 adds the place heads" is read as level 2 because some skill offers level 2).
 */
let HELP_UNIVERSE = null;
function helpUniverse() {
    if (HELP_UNIVERSE) return HELP_UNIVERSE;
    HELP_UNIVERSE = new Map();
    mute();
    try {
        for (const k of LIVE_KEYS) {
            const [c, s] = k.split(':');
            let offered = [];
            try { offered = skillOptions.offeredOptionsFor(c, s) || []; } catch (e) { offered = []; }
            for (const o of offered) {
                if (!o || !Array.isArray(o.values)) continue;
                const m = HELP_UNIVERSE.get(o.id) || new Map();
                for (const v of o.values) { const w = valueWords(v); if (!m.has(String(w.v))) m.set(String(w.v), w); }
                HELP_UNIVERSE.set(o.id, m);
            }
        }
    } finally { unmute(); }
    return HELP_UNIVERSE;
}
function ruleOptionHelp(key, cat, skill) {
    if (!skillOptions || skillOptions.loadError || typeof skillOptions.offeredOptionsFor !== 'function') { skip('OPTION-HELP', 'no skill-options.js offeredOptionsFor in this tree (skills)'); return; }
    let offered = [];
    mute();
    try { offered = skillOptions.offeredOptionsFor(cat, skill) || []; } catch (e) { offered = []; } finally { unmute(); }
    const uni = helpUniverse();
    let texts = 0;
    for (const o of offered) {
        if (!o || !Array.isArray(o.values) || !o.values.length) continue;
        const here = new Set(o.values.map((v) => String(valueWords(v).v)));
        const universe = [...(uni.get(o.id) || new Map()).values()];
        for (const field of ['help', 'helpShort']) {   // (the tip is the scale's one generic legend, "3 most, 0 none", shared by every ladder)
            if (!o[field]) continue;
            texts++;
            for (const v of helpNamedValues(o[field], universe)) {
                if (here.has(String(v))) continue;
                find(key, 'OPTION-HELP', 0, 'names-unoffered', `"${o.label || o.id}" ${field} names ${o.id} = ${v}, which this skill does not offer (offered: ${[...here].join(' / ')}): "${clip(o[field], 110)}"`, `${o.id}.${field}:${v}`);
            }
        }
    }
    tick('OPTION-HELP', texts);
}

/**
 * WRONG-FITS (lane S1): the provider's wrongAnswer(q) - what the error-analysis page and its key write into the item's
 * answer slot - has no more digits than the slot the item's cell declares (a row of `ansDigits` boxes; see
 * wrongFitsSlot). NODE ESTIMATE: only items whose payload declares a box count are judged; a write-on line has no
 * fixed width in node (ws-print-lint L-ANSAREA measures it in the browser), and a non-number wrong answer ("8 R 5")
 * is not judged.
 */
function ruleWrongFits(key, cat, skill, cells) {
    let p = null;
    try { p = kit.getProvider(cat, skill); } catch (e) { p = null; }
    if (!p || typeof p.wrongAnswer !== 'function') { skip('WRONG-FITS', 'no provider wrongAnswer (skills)'); return; }
    let judged = 0;
    cells.forEach((c, i) => {
        let w = null;
        mute();
        try { w = p.wrongAnswer(c.q); } catch (e) { w = null; } finally { unmute(); }
        if (!w || w.value === undefined || w.value === null || Array.isArray(w.value) || typeof w.value === 'object') return;
        const r = wrongFitsSlot(w.display !== undefined ? w.display : w.value, c.q.cell && c.q.cell.payload);
        if (!r.judged) return;
        judged++;
        if (!r.fits) find(key, 'WRONG-FITS', i, 'too-long', `wrongAnswer "${w.display !== undefined ? w.display : w.value}"${w.misconception ? ` (${clip(w.misconception, 40)})` : ''} has ${r.digits} digits; the item's answer slot holds ${r.boxes} (answer ${c.q.ans})`, `${r.digits}>${r.boxes}`);
    });
    if (judged) tick('WRONG-FITS', judged); else skip('WRONG-FITS', 'no item with a declared box count and a number wrong answer (skills)');
}

/** The graded write-in slots an item's pupil cell draws, and the digit size they print at (M, as `cells[i].html`). */
const slotsOf = (c) => writeSlots(c.html);
const PT_M = () => ctxFor('M').metrics.digitPt;

/**
 * WRONG-FITS-SLOTS (lf-placevalue critic r1 F3): a multi-slot cell's wrongAnswer gives one value per graded write-in slot,
 * and each value fits its slot.
 */
function ruleWrongFitsSlots(key, cat, skill, cells) {
    let p = null;
    try { p = kit.getProvider(cat, skill); } catch (e) { p = null; }
    if (!p || typeof p.wrongAnswer !== 'function') { skip('WRONG-FITS-SLOTS', 'no provider wrongAnswer (skills)'); return; }
    let judged = 0;
    cells.forEach((c, i) => {
        const sl = slotsOf(c);
        if (sl.length < 2) return;
        let w = null;
        mute();
        try { w = p.wrongAnswer(c.q); } catch (e) { w = null; } finally { unmute(); }
        if (!w || w.value === undefined || w.value === null) return;
        judged++;
        const slots = (w.slots && typeof w.slots === 'object') ? w.slots : {};
        const missing = sl.filter((x) => slots[x.id] === undefined || slots[x.id] === null || String(slots[x.id]) === '');
        if (missing.length) { find(key, 'WRONG-FITS-SLOTS', i, 'no-slot-value', `wrongAnswer "${clip(String(w.display !== undefined ? w.display : w.value), 40)}" gives no value for slot(s) ${missing.map((x) => x.id).join(', ')} of ${sl.length}: the role writes the whole value into each (answer ${c.q.ans})`, `${missing.map((x) => x.id).join(',')}`); return; }
        for (const x of sl) {
            const r = fitsWriteSlot(slots[x.id], x, PT_M());
            if (r.judged && !r.fits) { find(key, 'WRONG-FITS-SLOTS', i, 'slot-too-long', `wrongAnswer slot ${x.id} "${clip(String(slots[x.id]), 30)}" does not fit: ${r.why} (answer ${c.q.ans})`, `${x.id}`); break; }
        }
    });
    if (judged) tick('WRONG-FITS-SLOTS', judged); else skip('WRONG-FITS-SLOTS', 'no item with two or more write-in slots and a wrong answer (skills)');
}

/**
 * WRONG-FILL (lf-placevalue critic r1 F3): what the True or False? and Reason It roles PRINT in each write-in slot of a
 * false statement - each role's own prepare(), its draw call captured, the cell drawn as print-sheet's `draw` does.
 */
const ROLE_FILL = {};
async function loadRoleFill() {
    if (ROLE_FILL.loaded) return;
    ROLE_FILL.loaded = true;
    for (const r of ['true-false', 'reason-it']) { try { ROLE_FILL[r] = await import(M(`sheet/roles/${r}.js`)); } catch (e) { ROLE_FILL[r] = null; } }
}
function ruleWrongFill(key, cells) {
    const roles = ['true-false', 'reason-it'].filter((r) => ROLE_FILL[r] && typeof ROLE_FILL[r].prepare === 'function');
    if (!roles.length) { skip('WRONG-FILL', 'no true-false / reason-it role in this tree (skills)'); return; }
    let judged = 0;
    cells.forEach((c, i) => {
        if (!c.kit) return;
        const sl = slotsOf(c);
        if (!sl.length) return;
        for (const role of roles) {
            const calls = [];
            const it = { q: c.q, template: c.template, footprint: {}, key: {}, render: (cx, o) => { calls.push(o || {}); return ''; } };
            let prep = null;
            mute();
            try { prep = ROLE_FILL[role].prepare(it, { wrong: role === 'true-false', seed: 1, index: i }); if (prep) prep.render(ctxFor('M')); } catch (e) { prep = null; } finally { unmute(); }
            if (!prep) continue;
            const ans = String(c.q.ans);
            const wrongCalls = calls.filter((o) => o.shown !== undefined && o.shown !== null && String(o.shown) !== '' && String(o.shown) !== ans);
            for (const o of wrongCalls) {
                let html = '';
                mute();
                try { html = kit.renderCell(c.q, Object.assign({}, ctxFor('M'), { state: 'wrong', wrong: { value: String(o.shown), slots: Object.assign({}, o.shownSlots || {}) } })); } catch (e) { html = ''; } finally { unmute(); }
                const printed = writeSlots(html);
                if (!printed.length) continue;
                judged++;
                const whole = String(o.shown).replace(/\s+/g, ' ').trim();
                if (printed.length >= 2 && printed.every((x) => x.text === whole)) { find(key, 'WRONG-FILL', i, 'whole-in-every-slot', `${role}: the false statement "${clip(whole, 30)}" is printed whole in each of the cell's ${printed.length} slots (${printed.map((x) => x.id).join(', ')}); write one value per slot (answer ${ans})`, role); continue; }
                const bad = printed.map((x) => ({ x, r: fitsWriteSlot(x.text, x, PT_M()) })).find((y) => y.r.judged && !y.r.fits);
                if (bad) find(key, 'WRONG-FILL', i, 'role-too-long', `${role}: slot ${bad.x.id} prints "${clip(bad.x.text, 30)}": ${bad.r.why} (answer ${ans})`, `${role}|${bad.x.id}`);
            }
        }
    });
    if (judged) tick('WRONG-FILL', judged); else skip('WRONG-FILL', 'no item the True or False? / Reason It roles print a false statement into (skills)');
}

function ruleRepeats(key, cells) {
    const page = cells.slice(0, PAGE).map((c) => c.q);
    if (page.length < 2) { skip('REPEATS', 'fewer than 2 items dealt'); return; }
    tick('REPEATS', page.length);
    const sigs = new Map(), vis = new Map();
    page.forEach((q, i) => {
        const s = signature(q), v = visibleKey(q);
        if (sigs.has(s)) find(key, 'REPEATS', i, 'same-item', `item ${i + 1} repeats item ${sigs.get(s) + 1}: "${clip(plainText(q.text), 60)}"`, `of #${sigs.get(s) + 1} ${plainText(q.text)}`);
        else if (v && vis.has(v)) find(key, 'REPEATS', i, 'same-problem', `item ${i + 1} prints the same problem as item ${vis.get(v) + 1}: "${clip(plainText(q.text), 60)}"`, `of #${vis.get(v) + 1} ${plainText(q.text)}`);
        if (!sigs.has(s)) sigs.set(s, i);
        if (v && !vis.has(v)) vis.set(v, i);
    });
}

/** STEPS-FOLLOW-PRESET (see the header): a preset's Steps band never prints the host default's lines its items do not give. */
function ruleStepsFollowPreset(key, cat, skill, cells) {
    const R = 'STEPS-FOLLOW-PRESET';
    const pre = presetsMod && typeof presetsMod.presetOf === 'function' ? presetsMod.presetOf(cat, skill) : null;
    if (!pre) { skip(R, 'not a preset skill (skills)'); return; }
    if (!guidedRole || typeof guidedRole.stepsOf !== 'function') { skip(R, 'no sheet/roles/guided.js stepsOf in this tree (skills)'); return; }
    const lines = (raw) => (Array.isArray(raw) ? raw.map((x) => String(x && typeof x === 'object' ? x.text || '' : x || '').trim())
        : typeof raw === 'string' ? raw.split(/\n|(?<=\.)\s+(?=[A-Z])/).map((x) => x.trim()) : []).filter(Boolean);
    let p = null, host = null;
    try { p = kit.getProvider(cat, skill); host = kit.getProvider(pre.categoryId, pre.skillId); } catch (e) { p = null; }
    if (!p || !host) { skip(R, 'no provider (skills)'); return; }
    const items = cells.slice(0, 12).map((c) => ({ q: Object.assign({ categoryId: cat, skillId: skill }, c.q) }));
    if (!items.length) { skip(R, 'no items (skills)'); return; }
    let page = [], hostDef = [];
    const own = new Set();
    mute();
    try {
        page = guidedRole.stepsOf(items) || [];
        for (const it of items) {
            const raw = typeof p.strings === 'function' ? p.strings({ categoryId: cat, skillId: skill, label: it.q.skillLabel, q: it.q }) : p.strings;
            for (const l of lines(raw && raw.steps)) own.add(l);
        }
        const hr = typeof host.strings === 'function' ? host.strings({ categoryId: pre.categoryId, skillId: pre.skillId }) : host.strings;
        hostDef = lines(hr && hr.steps);
    } catch (e) { page = []; } finally { unmute(); }
    tick(R, 1);
    const stray = page.map((l) => String(l).trim()).filter((l) => !own.has(l) && hostDef.includes(l));
    if (stray.length) find(key, R, 0, 'host-steps', `the Steps band prints ${stray.length} line(s) of the host ${pre.skillId}'s default steps that no ${skill} item gives (e.g. "${clip(stray[0], 60)}"): the page steps follow the host, not the preset`, stray.join('|'));
}

/* ============================================================================== run */

const T1 = Date.now();
const RULE_SKILLS = argAll('--rule-skills');
if (rules.includes('WRONG-FILL')) await loadRoleFill();
for (const subject of subjects) {
    const items = deal(subject);
    if (!items.length) { for (const r of rules) skip(r, 'skill dealt no items (skills)'); continue; }
    const cells = items.map((q) => { const c = withCell(q); return Object.assign(c, { html: pupilHtml(c.q, 'M') }); });
    const cat = subject.fixture ? subject.key.split(':')[0] : subject.cat;
    const skill = subject.fixture ? subject.key.split(':')[1] : subject.skill;
    if (rules.includes('NOTATION')) { ruleNotation(subject.key, cells); ruleInstructionWording(subject.key, cat, skill, cells); }
    if (rules.includes('L1')) ruleL1(subject.key, cells);
    if (rules.includes('L3')) ruleL3(subject.key, cells);
    if (rules.includes('L6')) ruleL6(subject.key, cat, skill, cells);
    if (rules.includes('L10')) ruleL10(subject.key, cells);
    if (rules.includes('REPEATS')) ruleRepeats(subject.key, cells);
    if (rules.includes('LESSON-DATA')) { if (subject.fixture) skip('LESSON-DATA', 'fixture (skills)'); else ruleLessonData(subject.key, cat, skill); }
    if (rules.includes('OPTION-HELP')) { if (subject.fixture) skip('OPTION-HELP', 'fixture (skills)'); else ruleOptionHelp(subject.key, cat, skill); }
    if (rules.includes('WRONG-FITS')) ruleWrongFits(subject.key, cat, skill, cells);
    if (rules.includes('CHART-PANELS')) { if (subject.fixture) skip('CHART-PANELS', 'fixture (skills)'); else ruleChartPanels(subject.key, cat, skill); }
    if (rules.includes('ROLE-SCOPE')) { if (subject.fixture) skip('ROLE-SCOPE', 'fixture (skills)'); else ruleRoleScope(subject.key, cat, skill); }
    if (rules.includes('PRE-SIZE-BELOW')) { if (subject.fixture) skip('PRE-SIZE-BELOW', 'fixture (skills)'); else rulePreSizeBelow(subject.key, cat, skill); }
    if (rules.includes('PRE-QUADRANTS')) { if (subject.fixture) skip('PRE-QUADRANTS', 'fixture (skills)'); else rulePreQuadrants(subject.key, cat, skill); }
    // --rule-skills a:b,c:d: the lf-placevalue opt-in rules judge only these skills (ws-precritic passes the lane's own)
    const ruleSkillOk = !RULE_SKILLS.length || RULE_SKILLS.includes(subject.key);
    if (rules.includes('WRONG-FITS-SLOTS')) { if (ruleSkillOk) ruleWrongFitsSlots(subject.key, cat, skill, cells); else skip('WRONG-FITS-SLOTS', 'not in --rule-skills (skills)'); }
    if (rules.includes('WRONG-FILL')) { if (ruleSkillOk) ruleWrongFill(subject.key, cells); else skip('WRONG-FILL', 'not in --rule-skills (skills)'); }
    if (rules.includes('STEPS-FOLLOW-PRESET')) { if (ruleSkillOk) ruleStepsFollowPreset(subject.key, cat, skill, cells); else skip('STEPS-FOLLOW-PRESET', 'not in --rule-skills (skills)'); }
}
const RUN_MS = Date.now() - T1;

/* ======================================================================== the baseline */

const counts = {};
for (const f of findings) { counts[f.skill] = counts[f.skill] || {}; counts[f.skill][f.rule] = (counts[f.skill][f.rule] || 0) + 1; }
const curKeys = keysBySkill(findings);

const BASELINE_DEFAULT = join(SCRIPT_ROOT, 'design', 'audit', 'baselines', 'node-lint.json');
const explicitBaseline = args.includes('--baseline');
const baselineFile = resolve(arg('--baseline', BASELINE_DEFAULT));
// A fixture run never reads the project baseline; it reads one only when --baseline names it (the keyed-baseline
// backtest pins a fixture's own findings that way).
const useBaseline = (!fixtures.length || explicitBaseline) && !has('--no-baseline') && !has('--write-baseline') && existsSync(baselineFile);
let base = null;
if (useBaseline) {
    try { base = JSON.parse(readFileSync(baselineFile, 'utf8')); } catch (e) { say(`ws-node-lint: unreadable baseline ${baselineFile}: ${e.message}`); process.exit(2); }
    if (!base.keys) { say(`ws-node-lint: ${baselineFile} is the old per-count format; re-pin it with --write-baseline (D5: the baseline pins finding keys)`); process.exit(2); }
    if (base.n !== N || base.page !== PAGE) {
        say(`ws-node-lint: the baseline was pinned at n=${base.n}, page=${base.page}; this run uses n=${N}, page=${PAGE}. Finding keys name dealt items, so they only compare at the same n and page: run with --n ${base.n} --page ${base.page}, or --no-baseline`);
        process.exit(2);
    }
}

let added = [], gone = [];
if (base) ({ added, gone } = compareKeys(base.keys, curKeys, subjects.map((s) => s.key), rules));

/* ============================================================================ report */

const pad = (s, w) => String(s).padEnd(w);
const padL = (s, w) => String(s).padStart(w);
say(`ws-node-lint: ${subjects.length} ${fixtures.length ? 'fixture' : 'skill'}(s), ${N} items each, page ${PAGE}, root ${ROOT}`);
say('');
say(`${pad('rule', 10)}${padL('skills', 8)}${padL('items', 8)}${padL('findings', 10)}${padL('skills hit', 12)}  skipped`);
for (const r of rules) {
    const c = checked[r] || { skills: 0, items: 0 };
    const fs = findings.filter((f) => f.rule === r);
    const hit = new Set(fs.map((f) => f.skill)).size;
    const sk = Object.entries(skipped[r] || {}).map(([why, n]) => `${n} ${why}`).join('; ') || '-';
    say(`${pad(r, 10)}${padL(c.skills, 8)}${padL(c.items, 8)}${padL(fs.length, 10)}${padL(hit, 12)}  ${sk}`);
}
const genErr = subjects.reduce((a, s) => a + (s.genErrors || 0), 0);
if (genErr) say(`\n(generator threw on ${genErr} attempt(s); those attempts were retried under the next seed)`);
say('');

const show = (list, max) => {
    for (const f of list.slice(0, max)) say(`  ${f.rule} ${f.skill} #${f.item + 1} [${f.kind}] ${f.detail}`);
    if (list.length > max) say(`  ... ${list.length - max} more (--json for all)`);
};
let failCount = 0;
if (base) {
    const pinnedN = Object.values(base.keys).reduce((a, ks) => a + ks.length, 0);
    say(`baseline: ${baselineFile.replace(SCRIPT_ROOT + '/', '')} (${pinnedN} finding keys pinned at n=${base.n}, page=${base.page})`);
    if (added.length) {
        say(`NEW findings not in the baseline (${added.length}; key = rule|kind|#item|signature):`);
        const shownMax = has('--verbose') ? 1e9 : 60;
        for (const a of added.slice(0, shownMax)) {
            const f = findings.find((x) => x.skill === a.skill && x.key === a.key);
            say(`  ${a.skill} ${a.key}`);
            if (f) say(`      ${f.detail}`);
        }
        if (added.length > shownMax) say(`  ... ${added.length - shownMax} more (--verbose or --json for all)`);
    } else say('no finding beyond the baseline');
    if (gone.length) {
        say(`fixed: ${gone.length} pinned key(s) no longer found (re-pin with --write-baseline):`);
        for (const g of gone.slice(0, has('--verbose') ? 1e9 : 20)) say(`  ${g.skill} ${g.key}`);
        if (gone.length > 20 && !has('--verbose')) say(`  ... ${gone.length - 20} more`);
    }
    failCount = added.length;
} else {
    if (findings.length) { say('findings:'); show(findings, has('--verbose') ? 1e9 : 40); }
    failCount = findings.length;
    if (!fixtures.length && !has('--write-baseline')) say(`(no baseline${has('--no-baseline') ? ' (--no-baseline)' : ` at ${baselineFile}`}: every finding counts)`);
}
if (has('--verbose') && base) { say('all findings:'); show(findings, 1e9); }

if (has('--write-baseline')) {
    if (fixtures.length && !explicitBaseline) { say('ws-node-lint: --write-baseline on a fixture run needs an explicit --baseline <file> (it never writes the project baseline)'); process.exit(2); }
    // Merge by subset: a run over some skills or some rules replaces only those skills' keys of those rules.
    let prev = { keys: {} };
    if (existsSync(baselineFile) && (argAll('--skill').length || argAll('--category').length || wantRules.length)) {
        try { prev = JSON.parse(readFileSync(baselineFile, 'utf8')); } catch (e) { prev = { keys: {} }; }
        if (!prev.keys) { say(`ws-node-lint: ${baselineFile} is the old per-count format; a subset cannot be merged into it. Re-pin with a full run first.`); process.exit(2); }
        if (prev.n !== N || prev.page !== PAGE) { say(`ws-node-lint: the baseline was pinned at n=${prev.n}, page=${prev.page}; a subset re-pin must use the same n and page`); process.exit(2); }
    }
    const merged = Object.assign({}, prev.keys || {});
    for (const s of subjects) {
        const keep = (merged[s.key] || []).filter((k) => !rules.includes(k.split('|')[0]));
        const cur = keep.concat(curKeys[s.key] || []).sort();
        if (cur.length) merged[s.key] = cur; else delete merged[s.key];
    }
    const sorted = Object.fromEntries(Object.keys(merged).sort().map((k) => [k, merged[k]]));
    const all = Object.values(sorted).flat();
    const out = {
        about: 'ws-node-lint pinned FINDING KEYS per skill (IMPROVEMENT_PLAN §1.4 S2; critic r1 D5). A key is rule|kind|#item|signature: the dealt item (seeded by hashSeed(category:skill) + index, so stable) and the normalised offending text. A run FAILS on any key not listed here, even when a pinned finding of the same skill and rule was fixed in the same change, and lists the pinned keys it no longer finds. Re-pin with node tests/scripts/ws-node-lint.mjs --write-baseline (a --skill / --category / --rules run merges into this file); never add a key by hand.',
        format: 'keys-v2',
        key: 'rule|kind|#item|signature',
        generated: new Date().toISOString().slice(0, 10), n: N, page: PAGE, rules: ALL_RULES,
        skills: prev.skills && (argAll('--skill').length || argAll('--category').length || wantRules.length) ? prev.skills : subjects.length,   // skills the full sweep covered
        totals: Object.fromEntries(ALL_RULES.map((r) => [r, all.filter((k) => k.split('|')[0] === r).length])),
        keys: sorted,
    };
    mkdirSync(dirname(baselineFile), { recursive: true });
    writeFileSync(baselineFile, JSON.stringify(out, null, 1) + '\n');
    say(`wrote ${baselineFile} (${all.length} finding keys, ${Object.keys(sorted).length} skills with findings)`);
    failCount = 0;
}

const jsonOut = arg('--json', null);
if (jsonOut) {
    writeFileSync(jsonOut, JSON.stringify({ root: ROOT, n: N, page: PAGE, rules, subjects: subjects.map((s) => s.key), checked, skipped, counts, findings, added, gone, ms: { load: LOAD_MS, run: RUN_MS } }, null, 1));
    say(`json: ${jsonOut}`);
}
say(`time: load ${(LOAD_MS / 1000).toFixed(1)} s, lint ${(RUN_MS / 1000).toFixed(1)} s, total ${((Date.now() - T0) / 1000).toFixed(1)} s`);
say(failCount ? `ws-node-lint: FAIL (${failCount})` : 'ws-node-lint: OK');
process.exit(failCount && !has('--report-only') ? 1 : 0);
