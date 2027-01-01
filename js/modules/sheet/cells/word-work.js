// js/modules/sheet/cells/word-work.js
// The `word-work` template: ONE cell type for every whole-number word problem (owner ruling
// 2026-09-25), on paper, on the key and on screen.
//
//   the story      one sentence per line at cell-text size + 2, the question last (P-WP-17)
//                  [option] key words bold + underlined (never colour, PT-WPR-6)
//                  [option] a keyword bank box beside the story (our own wording)
//                  [option] a bar model under the story, its labels blank (part-part-whole,
//                  compare, or equal parts)
//   the sign row   a SMALL row of four boxes + − × ÷ under the story: the pupil circles one on
//                  paper and taps one on screen; the key rings the right one
//   the work       COLUMN BOXES the pupil writes the story's numbers into (they are empty on the
//                  pupil page): + and − a digit-box stack with the sign box on the left of the
//                  bottom row and a regroup row on top when that item can regroup; × with one
//                  row of partial-product boxes per digit of a 2-digit multiplier; ÷ the long
//                  division frame (divisor boxes, bracket, dividend boxes, quotient boxes, two
//                  work rows per step, an R box when the item leaves a remainder)
//   the answer     written ONCE (round-4 critic, H8): the bottom row of the columns (the
//                  quotient row of ÷) is the scored place (PT-WPR-8), in heavier boxes, with the
//                  label line beside it and a bank of three label words to copy from (P-TH-1).
//                  Only a ÷ story whose answer is not the quotient ("left over", "cars needed",
//                  a quotient with a remainder) keeps a separate "Answer: [ ] ______" line
//   geometry       the SKILL's tracks on every item (payload.tracks) and a regroup row on every
//                  + / − item (a structural scaffold, empty on the pupil page); × carries only
//                  when a 2-digit number is multiplied by one digit
//   two-step       two work blocks side by side, "Step 1" and "Step 2", each with its own sign
//                  row (P-WP-11)
//
// The key (AK-1) is the same cell finished: the sign ringed, the numbers, the sign, the
// regroup digits, the partial products or the division working, the answer and its unit.
// Error analysis draws a finished cell worked with the WRONG operation (`wrong.slots.op`).
//
// SCREEN TWIN (`ctx.options.twin`, drawn by `wordWorkTwin`): the same drawing in --mq-k2 px,
// stacked for a narrow card. The sign boxes are buttons, the work boxes and the sign box are
// typed inputs (scratch, ungraded), the answer row's boxes are the host's own digit boxes
// (`data-mq-cell`, composed into the answer; the separate Answer box is `data-mq-blank="box"`),
// and the label bank words fill the label line. Every writing place
// carries `data-mq-expect` - the value the model expects - so the host can mark each one right
// as it is filled (js/modules/word-work-screen.js does the tapping and the per-box marks).
//
// payload: {lines, steps: [{a, b, op, ans, top, bottom, q?, r?}], ans, unit, bank, hl, kb, bar,
//           barKind, pic: {a, b, shape} | null}
//
// Pure module (SCC-01): no window, no DOM, no state, no Math.random.

import { register } from '../registry.js';
import { esc, gradeSlots } from '../cell.js';
import { blankWidth } from '../tokens.js';
import { L, P, B, INK, GREY, KEY_FEATURES, isTwin, sizeOf, digitPt, textPt, zonePt, shapeOf, n2, checkBox, tabGutter } from './k2kit.js';
import { divisionSteps, bracketSvg, bracketLine } from './long-division.js';
import { partWholeBar } from '../graphics/part-whole-bar.js';
import { twoStepBar } from '../graphics/two-step-bar.js';
import { sentenceFrame, sentenceFrameWidthMm } from '../graphics/sentence-frame.js';

export const WW_TEMPLATE = 'word-work';

/* ============================================================== the solving model (pure) */

const GLYPH = { '+': '+', '-': '−', '*': '×', '/': '÷' };
const WORD = { '+': 'add', '-': 'subtract', '*': 'multiply', '/': 'divide' };
const OPS = ['+', '-', '*', '/'];
export const opKey = (op) => ({ '+': '+', '-': '-', '−': '-', '–': '-', '×': '*', x: '*', X: '*', '*': '*', '÷': '/', '/': '/' })[String(op || '').trim()] || null;
export const opGlyph = (op) => GLYPH[opKey(op)] || '';
const digitsOf = (n) => String(Math.abs(Math.trunc(Number(n))));
const plain = (s) => String(s || '').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&').replace(/&times;/g, '×').replace(/&divide;/g, '÷').replace(/&minus;/g, '−').replace(/\s+/g, ' ').trim();

/** The sentences of a story, one per line (P-WP-17). */
export function storyLines(text) {
    return plain(text).split(/(?<=[.?!])\s+(?=[A-Z0-9$"'])/).map((s) => s.trim()).filter(Boolean).slice(0, 6);
}

function compute(x, op, y) {
    switch (op) {
        case '+': return x + y;
        case '-': return x - y;
        case '*': return x * y;
        case '/': return y ? x / y : NaN;
        default: return NaN;
    }
}

/**
 * One step, oriented the way it is written in columns: + keeps the story's order, − and ÷ put
 * the number taken from / shared first, × puts the factor with more digits on top.
 */
export function makeStep(x, op, y, ans) {
    const k = opKey(op);
    if (!k || !Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0) return null;
    if (k === '/') {
        if (y === 0) return null;
        const q = Math.floor(x / y), r = x % y;
        return { a: x, b: y, op: k, ans: ans === undefined ? q : ans, q, r, top: x, bottom: y };
    }
    const v = compute(x, k, y);
    if (!Number.isInteger(v) || v < 0) return null;
    let top = x, bottom = y;
    if (k === '*' && (digitsOf(y).length > digitsOf(x).length || (digitsOf(y).length === digitsOf(x).length && y > x))) { top = y; bottom = x; }
    return { a: x, b: y, op: k, ans: v, top, bottom };
}

/** Does `x op y` give the story's answer? Division may be interpreted (a remainder story). */
function fits(x, op, y, ans, interpret) {
    if (op === '/') {
        if (!y || x < y) return false;
        if (x % y === 0) return x / y === ans;
        return interpret && (Math.floor(x / y) === ans || Math.ceil(x / y) === ans || x % y === ans);
    }
    if (op === '-' && x < y) return false;
    return compute(x, op, y) === ans;
}

/** The whole numbers a story prints, in reading order ("217,422" is one number). */
export function storyNumbers(text) {
    const t = plain(text);
    if (/\d\.\d/.test(t)) return null;               // decimals (money in cents) are not in scope
    return [...t.matchAll(/\d[\d,]*/g)].map((m) => Number(m[0].replace(/,/g, ''))).filter((n) => Number.isFinite(n));
}

const INVERSE = { '+': '-', '-': '+', '*': '/', '/': '*' };

/**
 * The step a story is SOLVED with (not the step it was generated from: "Owen had 37. Now Owen
 * has 71. How many more did Owen get?" is written 37 + ? but solved 71 − 37). The generator's own
 * operands and sign first; then the story's numbers, trying the inverse sign first.
 */
export function solveStory(q, { divFirst = false } = {}) {
    const ans = Number(String(q.ans).replace(/,/g, ''));
    if (!Number.isInteger(ans) || ans < 0) return null;
    const nums = storyNumbers(q.text);
    if (!nums) return null;
    const a = Number(q.a), b = Number(q.b);
    const op0 = opKey(q.op);
    const pool = [];
    if (Number.isInteger(a) && Number.isInteger(b)) pool.push([a, b], [b, a]);
    for (let i = 0; i < nums.length; i++) for (let j = 0; j < nums.length; j++) if (i !== j) pool.push([nums[i], nums[j]]);
    const order = op0 ? [op0, INVERSE[op0], ...OPS] : OPS;
    const allowed = Array.isArray(q.storyOps) && q.storyOps.length ? q.storyOps.map(opKey) : OPS;
    const ops = order.filter((o, i) => order.indexOf(o) === i && allowed.includes(o));
    const inText = (n) => nums.includes(n);
    if (divFirst) {
        for (const [x, y] of pool) if (inText(x) && inText(y) && fits(x, '/', y, ans, true)) return makeStep(x, '/', y, ans);
    }
    for (const interpret of [false, true]) {
        // the generator's own operands, in its sign, first (they carry the story's meaning)
        if (op0 && Number.isInteger(a) && Number.isInteger(b) && fits(a, op0, b, ans, interpret) && inText(a) && inText(b)) return makeStep(a, op0, b, ans);
        for (const o of ops) {
            for (const [x, y] of pool) {
                if (!inText(x) || !inText(y)) continue;
                if (o === '+' || o === '*') { if (fits(x, o, y, ans, interpret)) return makeStep(x, o, y, ans); continue; }
                if (fits(x, o, y, ans, interpret)) return makeStep(x, o, y, ans);
            }
        }
    }
    return null;
}

/** "Step 1: 25 + 8 = 33. Step 2: 33 + 26 = 59" -> two steps. */
export function parseTwoStep(hint) {
    const m = /Step 1:\s*(\d+)\s*([+\-−×÷x*/])\s*(\d+)\s*=\s*(\d+)\.?\s*Step 2:\s*(\d+)\s*([+\-−×÷x*/])\s*(\d+)\s*=\s*(\d+)/i.exec(plain(hint));
    if (!m) return null;
    const s1 = makeStep(Number(m[1]), m[2], Number(m[3]));
    const s2 = makeStep(Number(m[5]), m[6], Number(m[7]));
    if (!s1 || !s2 || s1.ans !== Number(m[4]) || s2.ans !== Number(m[8])) return null;
    return [s1, s2];
}

/* ------------------------------------------------------------------- the unit word */

const STOP = /^(more|fewer|less|of|and|were|was|in|to|are|is|did|does|do|will|can|could|remain|left|each|times|total|groups?|rows?|extra|other|the|a|an|at|on|for|from|with|years?|old|than|then|by|into|per|as|has|have|had|so|but|or|equally|between|among|full|exactly|altogether)$/i;
const IE = /^(cookies|pies|movies|brownies|ties|calories|smoothies|hoodies|goalies)$/i;

const singular = (w) => {
    const s = String(w);
    const parts = s.split(' ');
    const last = parts.pop();
    let one = last;
    if (IE.test(last)) one = last.slice(0, -1);
    else if (/(ch|sh|x|ss)es$/i.test(last)) one = last.slice(0, -2);
    else if (/[^aeiou]ies$/i.test(last)) one = last.slice(0, -3) + 'y';
    else if (/(shelves|leaves|loaves|halves)$/i.test(last)) one = last.slice(0, -3) + 'f';
    else if (/s$/i.test(last) && !/ss$/i.test(last)) one = last.slice(0, -1);
    return [...parts, one].join(' ');
};

/** A counted noun at the start of `rest` ("website visitors are ..." -> "website visitors"). */
function nounAt(rest) {
    const m = /^([a-z]+)(?:\s+([a-z]+))?/i.exec(rest);
    if (!m) return '';
    const w1 = m[1].toLowerCase(), w2 = (m[2] || '').toLowerCase();
    if (STOP.test(w1)) return '';
    // a compound noun: a word that is not plural, then a plural ("rock samples", "soccer balls")
    if (w2 && !STOP.test(w2) && !/s$/.test(w1) && /s$/.test(w2) && !/ss$/.test(w2)) return `${w1} ${w2}`;
    return w1;
}

/** The unit word of the answer ("pencils", "1 bag"), from the question, else the story's first counted noun. */
export function unitOf(q, ans) {
    const t = plain(q.text);
    const after = [...t.matchAll(/\d[\d,]*\s+(?:more\s+|fewer\s+|extra\s+)?(?=[a-z])/gi)].map((m) => nounAt(t.slice(m.index + m[0].length))).filter(Boolean);
    const fewest = /(?:fewest|least) number of ([a-z]+(?:\s+[a-z]+)?)/i.exec(t);
    const asked = /how many\s+(?:more\s+|fewer\s+|less\s+|full\s+|extra\s+)?([a-z]+(?:\s+[a-z]+)?)/i.exec(t);
    let w = (fewest && nounAt(fewest[1])) || (asked && nounAt(asked[1])) || after[0] || '';
    w = w.toLowerCase();
    if (!w) return { word: '', many: '', others: after };
    // "How many website visitors" and "72,815 website visitors": the story's own compound wins
    const compound = after.find((x) => x.endsWith(` ${w}`) || x.startsWith(`${w} `));
    if (compound && compound.includes(' ') && !w.includes(' ')) w = compound;
    const many = w;
    // the bank's other words are the story's other counted NOUNS (plurals), never a verb ("sold")
    const others = [...new Set(after)].filter((x) => x !== many && singular(x) !== singular(many) && /[^s]s$/.test(x));
    return { word: Number(ans) === 1 ? singular(many) : many, many, others };
}

const FILLERS = ['boxes', 'days', 'people', 'bags', 'cars', 'books'];

/** Three words for the unit bank: the answer's unit and two nouns of the story (else neutral fillers). */
export function unitBank(unit, others, seed = 0) {
    if (!unit.word) return [];
    // an answer of 1 takes the singular ("1 apple"): the bank's other words are singular too, so
    // the bank never reads "days · apple · boxes" (wave 1 lane D, critic 2026-10-03)
    const one = !!unit.many && unit.word !== unit.many;
    const words = [unit.word];
    for (const w of [...others, ...FILLERS]) {
        if (words.length >= 3) break;
        if (!words.some((x) => singular(x) === singular(w))) words.push(one ? singular(w) : w);
    }
    // a fixed shuffle from the item's numbers, so the right word is not always first
    const k = Math.abs(Math.trunc(seed)) % 3;
    return words.slice(k).concat(words.slice(0, k));
}

/* ---------------------------------------------------------------------- key words */

/** The keyword bank (our own wording): the cue phrases that usually point to each sign. */
export const KEYWORD_BANK = Object.freeze([
    { op: '+', words: ['in all', 'altogether', 'total'] },
    { op: '-', words: ['left', 'fewer', 'how many more'] },
    { op: '*', words: ['each', 'groups of', 'times'] },
    { op: '/', words: ['share equally', 'each get', 'split'] },
]);

/** The phrases highlighted in a story, per solving sign (longest first). */
const CUES = {
    '+': ['altogether', 'in all', 'in total', 'total', 'together', 'combined', 'sum', 'more'],
    '-': ['how many more', 'how many fewer', 'how much more', 'fewer than', 'less than', 'more than', 'left over', 'left', 'remain', 'fewer', 'difference', 'gave away', 'gave', 'lost', 'ate', 'spent', 'used', 'took'],
    '*': ['groups of', 'rows of', 'in each row', 'times as many', 'times', 'each', 'every', 'per'],
    '/': ['share equally', 'shared equally', 'equally', 'each get', 'split', 'in each', 'on each', 'each', 'per', 'left over', 'fewest'],
};

/** The key phrases of one sentence for the solving signs, as [start, end) ranges. */
export function cueRanges(line, ops) {
    const out = [];
    const phrases = [...new Set(ops.flatMap((o) => CUES[o] || []))].sort((x, y) => y.length - x.length);
    for (const ph of phrases) {
        const re = new RegExp(`\\b${ph.replace(/ /g, '\\s+')}\\b`, 'gi');
        let m;
        while ((m = re.exec(line))) {
            const s = m.index, e = s + m[0].length;
            if (!out.some((r) => s < r[1] && e > r[0])) out.push([s, e]);
        }
    }
    return out.sort((x, y) => x[0] - y[0]);
}

/* ---------------------------------------------------------------------- the story (P-WP-17..24)
 * Round-4 critic: the generators' own story frames were ungrammatical or nonsense for an ELL
 * pupil ("After 423 removed, how many were left?", "Then 102 spent.", "7 rows of cents" in a
 * garden, "planted rock samples", "picks 37 trees", "She" for "James"). Every word-work story is
 * therefore RETOLD here from the item's own numbers and its solving structure, in one controlled
 * grammar: present or simple past, one fact per sentence, a name repeated instead of a pronoun,
 * countable nouns that fit their verbs, and every count agreeing with its noun ("1 bag",
 * "4 bags"). The generator decides the numbers and the kind of story (its schema); the words are
 * ours. tests/scripts/ws-story-lint.mjs holds every template to these rules over a large sample.
 */

/** Short, mixed, international names (P-WP-21). */
export const WW_NAMES = Object.freeze(['Mia', 'Omar', 'Lena', 'Ravi', 'Sam', 'Ana', 'Kofi', 'Yuki', 'Zara', 'Leo', 'Noor', 'Ben', 'Aya', 'Tom']);

const N = (one, many) => Object.freeze({ one, many });
/** Things a child has, gets, gives, shares and packs (P-WP-20: every noun with both forms). */
export const WW_THINGS = Object.freeze([
    N('apple', 'apples'), N('pencil', 'pencils'), N('sticker', 'stickers'), N('book', 'books'),
    N('marble', 'marbles'), N('card', 'cards'), N('shell', 'shells'), N('bead', 'beads'),
    N('stamp', 'stamps'), N('crayon', 'crayons'), N('button', 'buttons'), N('cookie', 'cookies'),
]);
/** Money: a count of dollars (P-WP-22: plain amounts, no currency sign). */
export const WW_MONEY = N('dollar', 'dollars');
/** Containers for equal groups, grouping and full-groups stories. */
export const WW_CONTAINERS = Object.freeze([
    N('bag', 'bags'), N('box', 'boxes'), N('jar', 'jars'), N('plate', 'plates'), N('basket', 'baskets'), N('pack', 'packs'),
]);
const CHILD = N('child', 'children');
/** The subjects of a story in thousands (P-WP-22: neutral places). */
export const WW_PLACES = Object.freeze(['The shop', 'The school', 'The club', 'The farm', 'The library', 'The museum']);
const CAR = N('car', 'cars');

const num = (n) => (Math.abs(n) >= 1000 ? Number(n).toLocaleString('en-US') : String(n));
/** "1 bag", "4 bags" (P-WP-20). */
export const countOf = (n, noun) => `${num(n)} ${n === 1 ? noun.one : noun.many}`;

/** A deterministic pick from a list by a seed. */
const pickAt = (list, k) => list[((Math.floor(k) % list.length) + list.length) % list.length];

/**
 * The schema of a one-step story: what KIND of story the generator told, read from its own words
 * and the solving step (never from the words alone: "more" is also in a subtraction question).
 */
export function schemaOf(text, st, ans) {
    const t = String(text || '').toLowerCase();
    const some = /\bsome\b/.test(t) && /\b(at first|at the start|to start|start with|started with|in the beginning)\b/.test(t);
    const change = /\b(needs?|wants?|after (getting|walking|reading|earning|saving)|now has|now have|in total|started with|some more)\b/.test(t);
    const compare = /\b(more|fewer|less)\s+than\b|\bhow (many|much) (more|fewer|less)\b|\bdifference\b/.test(t);
    // a comparison between two people: the question asks about someone other than the story's
    // first subject, and nobody gives or adds ("Noor earned 7. Omar earned 3 more. How many did Omar earn?")
    const raw = String(text || '');
    const subj0 = (raw.match(/^\s*([A-Z][a-z]+)\b/) || [])[1];
    const subjQ = (raw.match(/\b(?:did|does|do)\s+([A-Z][a-z]+)\b[^.?!]*\?\s*$/) || [])[1];
    const twoPeople = !!(subj0 && subjQ && subj0 !== subjQ && !/\b(gave|gives|added|adds|give)\b/.test(t));
    if (st.op === '+') {
        if (some) return 'start-sub';
        if (/\bmore( \w+)? than\b/.test(t) || (twoPeople && /\bmore\b/.test(t))) return 'compare-more';
        return 'join';
    }
    if (st.op === '-') {
        if (some) return 'start-add';
        if (change && /\bhow many more\b/.test(t)) return 'change';
        // change-unknown join told as "had a … now has b. How many did X earn / get?": the
        // missing change, retold as "has a, wants b, how many more needed" (never a give-away)
        if (change && /\bhow many \w+ did .+? (earn|get|gain|save|find|collect)\b/.test(t)) return 'change';
        // "Omar has 7 fewer than Noor": a fewer comparison, never a give-away
        if (/\bfewer\b|\bless than\b/.test(t) && !/\bhow many (fewer|less)\b/.test(t)) return 'compare-fewer';
        // "had 50, after spending some has 20 left, how many spent?": the change is unknown
        if (/\bafter\b[^.]*\b(some|part|a while)\b|\bnow there (are|is)\b/.test(t) && /\b(left|now)\b/.test(t)) return 'take-some';
        if (compare) return 'compare';
        return 'separate';
    }
    if (st.op === '*') return /\btimes as many\b/.test(t) ? 'times' : 'groups';
    // division
    if (st.r) {
        if (ans === st.r) return 'rem-left';
        if (ans === st.q + 1) return 'rem-up';
        return 'rem-full';
    }
    if (/\bhow many times\b/.test(t)) return 'times-howmany';
    if (/\btimes as many\b/.test(t)) return 'times-inverse';
    if (/\bhow many (bags|boxes|packs|baskets|jars|shelves|buses|cars|teams|rows|groups|plates|vases|pots|tables)\b/.test(t)) return 'grouping';
    return 'sharing';
}

/**
 * The story's sentences for one schema, from the step's numbers. Returns
 * {lines: [...sentences, question], unit: {one, many} | null, ans}. `k` varies names and nouns.
 */
export function tellStory(schema, st, k0 = 0, { ans = st.ans, money = false, times = null, variant = null } = {}) {
    let k = k0;
    // the schema's telling (join: put together / gets more; separate: gives / takes out): the SET's, drawn once from the
    // seeded rng (`variant`, PEDAGOGY P-21 "a set uses one schema"), else - stories outside the sentence band, as
    // before - from the walk (visual-quality critic r1 F12: by item position, the schema alternated down every page)
    const alt = Number.isInteger(variant) ? variant % 2 : null;
    const odd = () => (alt === null ? k % 2 : alt);
    const a = st.top, b = st.bottom;
    // Thousands of stickers in a child's hands is nonsense (round-4 critic): a + / − story with a
    // number of 1,000 or more is about a place and its money ("The shop has 57,938 dollars.").
    const big = (st.op === '+' || st.op === '-') && Math.max(a, b, ans) >= 1000;
    const n1 = big ? pickAt(WW_PLACES, k) : pickAt(WW_NAMES, k);
    const n2 = big ? pickAt(WW_PLACES, k + 1) : pickAt(WW_NAMES, k + 5);
    const T = money || big ? WW_MONEY : pickAt(WW_THINGS, k * 7 + 3);
    const C = pickAt(WW_CONTAINERS, k * 5 + 1);
    // a place is "The shop" at the start of a sentence and "the shop" inside one
    const S = (lines, unit, answer = ans) => ({ lines: big ? lines.map((l) => l.replace(/(.)\bThe (shop|school|club|farm|library|museum)\b/g, '$1the $2')) : lines, unit, ans: answer });
    if ((big || money) && schema === 'separate') k = 1;      // money is given, not kept in a box
    switch (schema) {
        case 'join':
            return odd()
                ? S([`${n1} has ${countOf(a, T)}.`, `${n2} has ${countOf(b, T)}.`, `How many ${T.many} do they have in all?`], T)
                : S([`${n1} has ${countOf(a, T)}.`, `${n1} gets ${countOf(b, T).replace(/^(\S+) /, '$1 more ')}.`, `How many ${T.many} does ${n1} have now?`], T);
        case 'compare-more':
            return S([`${n1} has ${countOf(a, T)}.`, `${n2} has ${countOf(b, T).replace(/^(\S+) /, '$1 more ')} than ${n1}.`, `How many ${T.many} does ${n2} have?`], T);
        case 'start-sub':
            return S([`${n1} had some ${T.many}.`, `${n1} gave away ${countOf(b, T)}.`, `Now ${n1} has ${countOf(a, T)}.`, `How many ${T.many} did ${n1} have at first?`], T);
        case 'separate':
            return odd()
                ? S([`${n1} has ${countOf(a, T)}.`, `${n1} gives ${countOf(b, T)} to ${n2}.`, `How many ${T.many} does ${n1} have left?`], T)
                : S([`There ${a === 1 ? 'is' : 'are'} ${countOf(a, T)} in a box.`, `${n1} takes ${countOf(b, T)} out.`, `How many ${T.many} are left in the box?`], T);
        case 'compare':
            return S([`${n1} has ${countOf(a, T)}.`, `${n2} has ${countOf(b, T)}.`, `How many more ${T.many} does ${n1} have than ${n2}?`], T);
        case 'change':
            return S([`${n1} has ${countOf(b, T)}.`, `${n1} wants ${countOf(a, T)}.`, `How many more ${T.many} does ${n1} need?`], T);
        case 'compare-fewer':
            return S([`${n1} has ${countOf(a, T)}.`, `${n2} has ${b} fewer ${b === 1 ? T.one : T.many} than ${n1}.`, `How many ${T.many} does ${n2} have?`], T);
        case 'take-some':
            return S([`${n1} had ${countOf(a, T)}.`, `${n1} gave some away.`, `Now ${n1} has ${countOf(b, T)}.`, `How many ${T.many} did ${n1} give away?`], T);
        case 'start-add':
            return S([`${n1} had some ${T.many}.`, `${n1} got ${countOf(b, T).replace(/^(\S+) /, '$1 more ')}.`, `Now ${n1} has ${countOf(a, T)}.`, `How many ${T.many} did ${n1} have at first?`], T);
        case 'groups': {
            const G = pickAt(WW_CONTAINERS, k * 5 + 1);
            return S([`${n1} has ${countOf(b, G)}.`, `Each ${G.one} has ${countOf(a, T)}.`, `How many ${T.many} are there in all?`], T);
        }
        case 'times': {
            const m = times && (times === a || times === b) ? times : b;
            const s = m === a ? b : a;
            return S([`${n1} has ${countOf(s, T)}.`, `${n2} has ${num(m)} times as many ${T.many}.`, `How many ${T.many} does ${n2} have?`], T);
        }
        case 'sharing':
            if (b < 2) return null;
            return (k % 2)
                ? S([`${n1} has ${countOf(a, T)}.`, `${n1} puts them into ${num(b)} equal groups.`, `How many ${T.many} are in each group?`], T)
                : S([`${n1} has ${countOf(a, T)}.`, `${n1} shares them equally among ${num(b)} friends.`, `How many ${T.many} does each friend get?`], T);
        case 'grouping':
            return S([`${n1} has ${countOf(a, T)}.`, `${n1} puts ${countOf(b, T)} ${C.one === 'plate' ? 'on' : 'in'} each ${C.one}.`, `How many ${C.many} does ${n1} fill?`], C);
        case 'times-inverse':
            return S([`${n1} has ${countOf(a, T)}.`, `That is ${num(b)} times as many as ${n2} has.`, `How many ${T.many} does ${n2} have?`], T);
        case 'times-howmany':
            return S([`${n1} has ${countOf(b, T)}.`, `${n2} has ${countOf(a, T)}.`, `How many times as many ${T.many} does ${n2} have?`], null);
        case 'rem-left':
            return S([`${n1} has ${countOf(a, T)}.`, `${n1} puts ${countOf(b, T)} ${C.one === 'plate' ? 'on' : 'in'} each ${C.one}.`, `How many ${T.many} are left over?`], T);
        case 'rem-up':
            return a >= 2 && b >= 2
                ? S([`${countOf(a, CHILD)} go on a trip.`, `Each car holds ${countOf(b, CHILD)}.`, `How many cars do they need?`], CAR)
                : null;
        case 'rem-full':
            return S([`${n1} has ${countOf(a, T)}.`, `A full ${C.one} holds ${countOf(b, T)}.`, `How many ${C.many} can ${n1} fill?`], C);
        default:
            return null;
    }
}

/** A two-step story (P-WP-11): start, change 1, change 2, question; the name repeated, never "She". */
export function tellTwoStep(s1, s2, k = 0) {
    const n1 = pickAt(WW_NAMES, k);
    const T = pickAt(WW_THINGS, k * 7 + 3);
    // A × or ÷ first step (msOps, 3.OA.D.8): equal groups or a fair share, then a change. s1.a / s1.b keep the
    // story's order (groups, each / total, friends); the change is the Step 2 number.
    // A + or − first step, then × or ÷ (msOps addmult / adddiv, brackets): parts in each group / a total shared.
    if ((s1.op === '+' || s1.op === '-') && (s2.op === '*' || s2.op === '/')) {
        // (STORY-WORK, critic GUIDED-NO-MID F1: a × column keeps the larger number on top, so when the Step 1 answer is the smaller
        // factor it is `bottom` - the story then told it as the box count, "4 boxes" over 4 × 6 = 24; the boxes are the other number)
        const r1 = s1.op === '/' ? s1.q : s1.ans;
        const n = s2.op === '*' && s2.bottom === r1 && s2.top !== r1 ? s2.top : s2.bottom;
        if (s2.op === '*') {
            const C = pickAt(WW_CONTAINERS, k * 5 + 1);
            const L = s1.op === '+'
                ? [`Each ${C.one} has ${num(s1.a)} red ${s1.a === 1 ? T.one : T.many} and ${num(s1.b)} blue ${s1.b === 1 ? T.one : T.many}.`, `${n1} has ${countOf(n, C)}.`, `How many ${T.many} does ${n1} have?`]
                : [`Each ${C.one} had ${countOf(s1.a, T)}.`, `${n1} took ${num(s1.b)} out of each ${C.one}.`, `${n1} has ${countOf(n, C)}.`, `How many ${T.many} are in the ${C.many} now?`];
            // `mid`: the hidden middle question (P-WP-11 v1; two-step card decision 6), printed under Step 1 on Model / Guided
            return { lines: L, unit: T, ans: s2.ans, mid: s1.op === '+' ? `How many ${T.many} are in each ${C.one}?` : `How many ${T.many} are in each ${C.one} now?` };
        }
        const L = s1.op === '+'
            ? [`${n1} has ${num(s1.a)} red ${s1.a === 1 ? T.one : T.many} and ${num(s1.b)} blue ${s1.b === 1 ? T.one : T.many}.`, `${n1} shares them equally among ${num(n)} friends.`, `How many ${T.many} does each friend get?`]
            : [`${n1} has ${countOf(s1.a, T)}.`, `${n1} keeps ${num(s1.b)}.`, `${n1} shares the rest equally among ${num(n)} friends.`, `How many ${T.many} does each friend get?`];
        return { lines: L, unit: T, ans: s2.ans, mid: s1.op === '+' ? `How many ${T.many} does ${n1} have?` : `How many ${T.many} are left to share?` };
    }
    if (s1.op === '*' || s1.op === '/') {
        const c = s2.bottom;
        if (s1.op === '*') {
            const C = pickAt(WW_CONTAINERS, k * 5 + 1);
            const ch = s2.op === '+' ? `${n1} gets ${num(c)} more ${c === 1 ? T.one : T.many}.` : `${n1} gives away ${countOf(c, T)}.`;
            return { lines: [`${n1} has ${countOf(s1.a, C)}.`, `Each ${C.one} has ${countOf(s1.b, T)}.`, ch, `How many ${T.many} does ${n1} have ${s2.op === '+' ? 'now' : 'left'}?`], unit: T, ans: s2.ans, mid: `How many ${T.many} are in the ${C.many}?` };
        }
        const ch = s2.op === '+' ? `Each friend gets ${num(c)} more.` : `Each friend gives away ${num(c)}.`;
        return { lines: [`${n1} has ${countOf(s1.a, T)}.`, `${n1} shares them equally among ${num(s1.b)} friends.`, ch, `How many ${T.many} does each friend have now?`], unit: T, ans: s2.ans, mid: `How many ${T.many} does each friend get?` };
    }
    const c1 = s1.op === '+' ? `${n1} got ${num(s1.bottom)} more.` : `${n1} gave away ${num(s1.bottom)}.`;
    const c2 = s2.op === '+' ? `Then ${n1} found ${num(s2.bottom)} more.` : `Then ${n1} lost ${num(s2.bottom)}.`;
    return { lines: [`${n1} had ${countOf(s1.top, T)}.`, c1, c2, `How many ${T.many} does ${n1} have now?`], unit: T, ans: s2.ans, mid: `How many ${T.many} did ${n1} have then?` };
}

/* ---------------------------------------------------------------------- the payload */

/**
 * The payload of one word problem, or null when the story is not a whole-number one- or
 * two-step problem this cell can carry (the item then keeps its old cell).
 * @param {Object} q     the generated question (text, ans, a, b, op, hint)
 * @param {Object} [o]   {hl, kb, bar, pic, twoStep}
 */
export function wordWorkPayload(q, o = {}) {
    if (!q || typeof q.text !== 'string') return null;
    const ans = Number(String(q.ans).replace(/,/g, ''));
    if (!Number.isInteger(ans) || ans < 0) return null;
    let steps = null;
    if (o.twoStep) steps = parseTwoStep(q.hint);
    if (!steps) { const s = solveStory(q, { divFirst: !!o.divFirst }); steps = s ? [s] : null; }
    if (!steps) return null;
    const last = steps[steps.length - 1];
    if (last.op !== '/' && last.ans !== ans) return null;
    let lines = storyLines(q.text);
    if (!lines.length) return null;
    let unit = unitOf(q, ans);
    const seed = steps.reduce((s, st) => s + st.a * 7 + st.b * 13, ans);
    // The story is RETOLD in the controlled grammar (the K picture story keeps its own words).
    const schema = steps.length > 1 ? 'two-step' : schemaOf(q.text, last, ans);
    let mid = '';
    if (o.retell !== false) {
        const k = Number.isFinite(o.seed) ? o.seed : seed;
        const tm = /(\d[\d,]*)\s+times as many\b/i.exec(plain(q.text));
        const told = steps.length > 1 ? tellTwoStep(steps[0], steps[1], k)
            : tellStory(schema, last, k, { variant: Number.isInteger(o.variant) ? o.variant : null, ans, money: /\b(dollars?|cents?|coins?)\b/i.test(q.text) && ['join', 'compare-more', 'start-sub', 'separate', 'compare', 'change', 'start-add', 'compare-fewer', 'take-some'].includes(schema), times: tm ? Number(tm[1].replace(/,/g, '')) : null });
        if (told && told.ans === ans) {
            lines = told.lines;
            const u = told.unit;
            const others = [];
            for (const x of [...WW_CONTAINERS.map((c) => c.many), ...WW_THINGS.map((c) => c.many)]) if (lines.join(' ').includes(` ${x}`) && (!u || x !== u.many)) others.push(x);
            unit = u ? { word: ans === 1 ? u.one : u.many, many: u.many, one: u.one, others } : { word: '', many: '', others };
            if (steps.length > 1 && told.mid) mid = told.mid;
        }
    }
    // The answer is written ONCE (round-4 critic, H8): in the bottom row of the columns (or the
    // quotient row), with the unit line beside it. Only a division story whose answer is not the
    // quotient (a remainder read as "left over", "round up", or a quotient with a remainder) keeps
    // a separate "Answer: [ ] ____" line, and then its quotient row is working.
    const inRow = !(last.op === '/' && (last.r || ans !== last.q));
    const barKind = last.op === '*' || last.op === '/' ? 'groups' : /compare/.test(schema) ? 'compare' : 'whole';
    return {
        lines, steps, ans, unit: unit.word, bank: unitBank(unit, unit.others, seed), schema, inRow,
        // the label's two forms: a PRINTED label is always the plural (the sentence layout - critic r1 F5: "stamp" under
        // the empty box told the pupil the answer was 1); the singular is for the spoken answer of 1
        unitMany: unit.many || unit.word || '', unitOne: unit.one || (unit.many ? singular(unit.many) : unit.word || ''),
        tracks: Number(o.tracks) > 0 ? Number(o.tracks) : 0,
        hl: !!o.hl, kb: !!o.kb, bar: !!o.bar && steps.length === 1, bar2: !!o.bar && steps.length === 2, barKind,
        ...(steps.length === 2 && steps[0].op === '/' && steps[0].top <= 100 && steps[0].bottom <= 10 && !steps[0].r ? { factDiv: true } : {}),
        pic: o.pic || null,
        ...(mid ? { mid } : {}),
    };
}

/* ============================================================== the column work (pure) */

const hasCarry = (x, y) => { while (x > 0 || y > 0) { if ((x % 10) + (y % 10) >= 10) return true; x = Math.floor(x / 10); y = Math.floor(y / 10); } return false; };
const hasBorrow = (x, y) => { while (x > 0 || y > 0) { if ((x % 10) < (y % 10)) return true; x = Math.floor(x / 10); y = Math.floor(y / 10); } return false; };
const multCarry = (x, d) => { let c = 0; for (const ch of digitsOf(x).split('').reverse()) { const p = Number(ch) * d + c; c = Math.floor(p / 10); if (c) return true; } return false; };

/** The carries of x + y, by digit position from the ones (index 1 = the tens' carry). */
function addCarries(x, y) {
    const out = {};
    let c = 0, i = 0;
    while (x > 0 || y > 0 || c) {
        const s = (x % 10) + (y % 10) + c;
        c = s >= 10 ? 1 : 0;
        if (c) out[i + 1] = '1';
        x = Math.floor(x / 10); y = Math.floor(y / 10); i++;
        if (i > 12) break;
    }
    return out;
}

/** The regrouped top digits of x − y, by position from the ones ("13" over the ones). */
function subRegroup(x, y) {
    const d = digitsOf(x).split('').reverse().map(Number);
    const e = digitsOf(y).split('').reverse().map(Number);
    const cur = d.slice();
    const changed = {};
    for (let i = 0; i < d.length; i++) {
        const need = e[i] || 0;
        if (cur[i] < need) {
            let j = i + 1;
            while (j < cur.length && cur[j] === 0) j++;
            if (j >= cur.length) break;
            cur[j] -= 1; changed[j] = true;
            for (let k = j - 1; k > i; k--) { cur[k] = 9; changed[k] = true; }
            cur[i] += 10; changed[i] = true;
        }
    }
    const out = {};
    Object.keys(changed).forEach((k) => { out[k] = String(cur[k]); });
    return out;
}

/** The carries of x × d (one digit), by position from the ones: only into a digit of x (a carry
 *  out of the last digit is written in the answer, never above an empty track). */
function multCarries(x, d) {
    const out = {};
    let c = 0;
    const ds = digitsOf(x).split('').reverse();
    ds.forEach((ch, i) => {
        const p = Number(ch) * d + c;
        c = Math.floor(p / 10);
        if (c && i + 1 < ds.length) out[i + 1] = String(c);
    });
    return out;
}

/**
 * The rows of one column step: what each row holds on the KEY, as strings right-aligned to the
 * ones track, and which tracks carry a box. `T` counts the digit tracks (the sign track is extra).
 *
 * Round-4 critic: the geometry is the SKILL's, not the item's. `minT` (the tracks the skill's
 * largest numbers need) keeps every item of a page on the same tracks, and the regroup row is a
 * STRUCTURAL scaffold: every + and − item with two or more tracks gets it, empty on the pupil
 * page, the key filling only the boxes the item needs (a row printed only where regrouping
 * happens told the pupil whether to regroup). × gets a carry row only when its top number has
 * two or more digits and the multiplier one: a 1-digit fact has nothing to carry into.
 */
export function columnRows(st, minT = 0) {
    const x = st.top, y = st.bottom, z = st.ans;
    const lx = digitsOf(x).length, ly = digitsOf(y).length, lz = digitsOf(z).length;
    const rows = [];
    let T;
    if (st.op === '+') T = Math.max(lx, ly) + 1;
    else if (st.op === '-') T = Math.max(lx, ly, lz);
    else T = lx + ly;
    T = Math.max(T, lz, Number(minT) || 0);
    if (st.op === '+' && T >= 2) rows.push({ kind: 'carry', tracks: range(1, T), vals: addCarries(x, y) });
    else if (st.op === '-' && T >= 2) rows.push({ kind: 'carry', tracks: range(0, T), vals: subRegroup(x, y), wide: true });
    else if (st.op === '*' && ly === 1 && lx >= 2) rows.push({ kind: 'carry', tracks: range(1, T), vals: multCarries(x, y) });
    rows.push({ kind: 'num', value: String(x), id: 'top' });
    rows.push({ kind: 'num', value: String(y), id: 'bottom', sign: st.op });
    rows.push({ kind: 'rule' });
    if (st.op === '*' && ly > 1) {
        digitsOf(y).split('').reverse().forEach((ch, k) => {
            const p = x * Number(ch) * 10 ** k;
            rows.push({ kind: 'num', value: String(p).padStart(Math.max(1, k + 1), '0'), id: `pp${k}` });
        });
        rows.push({ kind: 'rule' });
    }
    rows.push({ kind: 'num', value: String(z), id: 'ans' });
    return { T, rows };
}
/** Positions [from, to) counted from the ones. */
function range(from, to) { const out = []; for (let i = from; i < to; i++) out.push(i); return out; }

/* ============================================================== drawing */

const BOX = { S: 8.5, M: 10, L: 11.5 };
const boxMm = (ctx) => BOX[sizeOf(ctx)];
const GAP = 0.8;

/** The ink a written value takes in this state. */
const inkOf = (ctx) => (ctx.state === 'traced' ? 'trace' : (ctx.state === 'answered' || ctx.state === 'wrong') ? 'solid' : null);
const filled = (ctx) => ctx.state !== 'blank';

/** A twin box's size: never under 44 px on a phone (RUBRIC C1 touch targets). */
const tw = (ctx, mm) => (isTwin(ctx) ? `max(44px, ${L(ctx, mm)})` : L(ctx, mm));

/**
 * One writing box. On paper a span (`data-ws-slot`), on screen an input the pupil types in
 * (scratch, ungraded) carrying the value the model expects.
 */
function wbox(ctx, { id, value = '', expect = '', w, h, pt, kind = 'digit', graded = false, small = false, round = false }) {
    const ink = value !== '' ? inkOf(ctx) : null;
    const color = ink === 'trace' ? GREY : INK;
    const base = `box-sizing:border-box;width:${small && !isTwin(ctx) ? L(ctx, w) : tw(ctx, w)};height:${small && !isTwin(ctx) ? L(ctx, h) : tw(ctx, h)};border:${B(ctx, small ? 0.75 : 1)} solid ${small && isTwin(ctx) ? GREY : INK};`
        + `border-radius:${round ? '50%' : L(ctx, 1)};background:#fff;font-family:'Andika','Open Sans',sans-serif;font-size:${P(ctx, pt)};font-weight:700;line-height:1;color:${color};text-align:center;${KEY_FEATURES}`;
    if (isTwin(ctx)) {
        const lab = kind === 'sign' ? 'sign' : kind === 'regroup' ? 'regroup digit' : 'digit';
        return `<input type="text" class="mq-wwork${small ? ' mq-wwsmall' : ''}" data-mq-kind="${kind}" data-mq-expect="${esc(expect)}" data-ws-graded="0"`
            + ` maxlength="${kind === 'regroup' ? 2 : kind === 'number' ? 8 : 1}" inputmode="${kind === 'sign' ? 'text' : 'numeric'}" autocomplete="off" spellcheck="false" tabindex="0"`
            + ` aria-label="${lab}" style="${base}padding:0;margin:0;">`;
    }
    return `<span data-ws-slot="${esc(id)}" data-ws-shape="box"${graded ? '' : ' data-ws-graded="0"'}${ink ? ` data-ws-ink="${ink}"` : ''}`
        + ` style="display:flex;align-items:center;justify-content:center;${base}">${esc(value)}</span>`;
}

/**
 * One box of the ANSWER row. On paper a graded digit slot; on screen the host's own digit box
 * (`data-mq-cell`: the host puts an input in it and composes the typed digits into the answer),
 * with the digit it expects, so the host can turn it green when it is right.
 */
function abox(ctx, { id, value = '', expect = '', w, pt }) {
    const ink = value !== '' ? inkOf(ctx) : null;
    const color = ink === 'trace' ? GREY : INK;
    const base = `box-sizing:border-box;width:${tw(ctx, w)};height:${tw(ctx, w)};border:${B(ctx, 1.5)} solid ${INK};border-radius:${L(ctx, 1)};background:#fff;`
        + `font-family:'Andika','Open Sans',sans-serif;font-size:${P(ctx, pt)};font-weight:700;line-height:1;color:${color};text-align:center;${KEY_FEATURES}`;
    if (isTwin(ctx)) {
        return `<span class="mq-wwans" data-ws-slot="${esc(id)}" data-ws-shape="box" data-mq-cell="1" data-mq-w="1" data-mq-label="answer digit" data-mq-expect="${esc(expect)}" style="display:flex;align-items:center;justify-content:center;${base}"></span>`;
    }
    // a box left of the answer's digits holds nothing on the key: it is part of the row, not a slot;
    // finished work shown to be checked (Error analysis) is judged, its fix box is the slot
    return `<span data-ws-slot="${esc(id)}" data-ws-shape="box"${expect === '' || ctx.state === 'wrong' ? ' data-ws-graded="0"' : ''}${ink ? ` data-ws-ink="${ink}"` : ''} style="display:flex;align-items:center;justify-content:center;${base}">${esc(value)}</span>`;
}

/** The small sign row: + − × ÷, the chosen one ringed on the key. */
function signRow(ctx, op, pick, idx, traceIt = false) {
    const s = boxMm(ctx) * (isTwin(ctx) ? 0.78 : 0.72);
    const pt = textPt(ctx) + 5;
    // (`traceIt` - a blank cell's sign ringed in grey: Guided cell 1 of the detailed lesson maker, lesson 7)
    const tr = traceIt && !isTwin(ctx);
    if (tr) pick = op;
    const ink = tr ? 'trace' : pick && filled(ctx) ? inkOf(ctx) : null;
    const cells = OPS.map((o) => {
        const ring = ink && o === pick
            ? `<span data-ws-ink="${ink}" style="position:absolute;left:${L(ctx, -1.6)};top:${L(ctx, -1.6)};right:${L(ctx, -1.6)};bottom:${L(ctx, -1.6)};color:${ink === 'trace' ? GREY : INK};border:${B(ctx, 1.5)} solid currentColor;border-radius:50%;"></span>`
            : '';
        const face = `display:inline-flex;align-items:center;justify-content:center;position:relative;box-sizing:border-box;width:${tw(ctx, s)};height:${tw(ctx, s)};`
            + `border:${B(ctx, 0.75)} solid ${INK};border-radius:${L(ctx, 1)};background:#fff;color:${INK};font-family:'Andika','Open Sans',sans-serif;font-size:${P(ctx, pt)};line-height:1;padding:0;`;
        if (isTwin(ctx)) {
            return `<button type="button" class="mq-wwop" data-mq-op="${o}" data-mq-expect="${o === op ? 1 : 0}" aria-pressed="false" aria-label="${WORD[o]}" style="${face}cursor:pointer;">${GLYPH[o]}</button>`;
        }
        return `<span data-ws-slot="op${idx}-${WORD[o]}" data-ws-shape="choice" data-ws-graded="0" style="${face}">${GLYPH[o]}${ring}</span>`;
    }).join('');
    return `<div class="mq-wwsigns" role="${isTwin(ctx) ? 'group' : 'presentation'}" aria-label="choose the sign" style="display:flex;gap:${L(ctx, 2.6)};justify-content:${isTwin(ctx) ? 'center' : 'flex-start'};padding:${L(ctx, isTwin(ctx) ? 1.6 : 0.4)} ${L(ctx, 1.6)};">${cells}</div>`;
}

/** The value in a column row at track i (0 = leftmost digit track), right-aligned. */
const at = (value, T, i) => { const p = String(value).padStart(T, ' '); return p[i] === ' ' ? '' : p[i]; };

/**
 * A BASIC FACT step (owner 2026-11-14, ws-two-step STEP-FORM): + / − within 20 with no regrouping (or two one-digit numbers: 6 + 4,
 * 15 − 7), × / ÷ within the 10 x 10 facts. A two-step story draws such a step as a horizontal number sentence, never columns (the
 * stray carry box over 6 + 4) or a long-division frame (10 ÷ 2); columns stay for regrouping / multi-digit work, long division for
 * a multi-digit dividend that is no fact.
 */
export function isFactStep(st) {
    if (!st) return false;
    const x = st.op === '*' ? st.a : st.top, y = st.op === '*' ? st.b : st.bottom;
    if (st.op === '+') return st.ans <= 20 && ((x < 10 && y < 10) || (x % 10) + (y % 10) < 10);
    if (st.op === '-') return x <= 20 && ((y < 10 && st.ans < 10) || (x % 10) >= (y % 10));
    if (st.op === '*') return x <= 10 && y <= 10;
    if (st.op === '/') return y >= 1 && y <= 10 && !st.r && st.q <= 10;
    return false;
}
/** A two-step column story's step drawn as a fact sentence (a two-step story only: one-step stories keep their pages). */
const factHere = (p, st) => !!p && Array.isArray(p.steps) && p.steps.length === 2 && !p.layout && isFactStep(st);
/** The digits of a step's answer (the answer boxes of a fact sentence: the answer's own digits, no spare leading box). */
const factAnsT = (st) => String(st.op === '/' ? st.q : st.ans).length;

/**
 * One fact step as a horizontal number sentence: [a] (sign) [b] = [answer]. The pupil writes the two story numbers and the
 * sign (as in the columns), the answer in its box(es); the last step's answer is the one graded answer place (`ans-i`, one box a
 * digit, the host's digit boxes on screen), Step 1's result a working box. Every size from ctx.metrics; nothing shrinks.
 */
function factSentence(ctx, st, show, idx, p = {}, isAnswer = false) {
    const bx = boxMm(ctx), pt = digitPt(ctx);
    const put = filled(ctx);
    const x = (s) => (s.op === '*' ? s.a : s.top), y = (s) => (s.op === '*' ? s.b : s.bottom), res = (s) => (s.op === '/' ? s.q : s.ans);
    // (critic r3 F6: on screen a one-digit number box is one digit box wide, so the sentence fits a two-up worksheet cell at 820 on
    // ONE line - digits and box heights keep their size; only the spare width beside a single digit goes)
    const nw = (v) => (isTwin(ctx) && String(v).length <= 1 ? bx : Math.max(bx * 1.25, blankWidth(Math.max(1, String(v).length), sizeOf(ctx))));
    const num = (id, v, e) => wbox(ctx, { id, value: put ? String(v) : '', expect: String(e), w: nw(e), h: bx, pt, kind: 'number' });
    const sym = (t) => `<span style="font-size:${P(ctx, pt)};font-weight:700;line-height:1;">${t}</span>`;
    const sign = wbox(ctx, { id: `w${idx}-sign`, value: put ? GLYPH[show.op] : '', expect: GLYPH[st.op], w: bx * 0.9, h: bx * 0.9, pt: pt * 0.85, kind: 'sign', round: true });
    let ansHtml;
    if (isAnswer) {
        const T = factAnsT(st);
        const sv = String(res(show)).padStart(T, ' ').slice(-Math.max(T, String(res(show)).length));
        const ev = String(res(st));
        const boxes = Array.from({ length: Math.max(T, sv.length) }, (_, i) => abox(ctx, { id: `ans-${i}`, value: put ? (sv[i] || '').trim() : '', expect: ev[i] || '', w: bx, pt })).join('');
        ansHtml = `<span style="display:inline-flex;gap:${L(ctx, GAP)};"${isTwin(ctx) ? ' data-mq-join=""' : ''}>${boxes}</span>`;
    } else ansHtml = num(`w${idx}-res`, res(show), res(st));
    return `<div class="mq-wwfact" role="group" aria-label="number sentence" style="display:inline-flex;align-items:center;flex-wrap:nowrap;gap:${L(ctx, isTwin(ctx) ? 0.8 : 2.2)};">`
        + `${num(`w${idx}-fa`, x(show), x(st))}${sign}${num(`w${idx}-fb`, y(show), y(st))}${sym('=')}${ansHtml}</div>`;
}

/** The + − × column work of one step: a CSS grid of boxes, the sign box on the bottom row. */
function columnWork(ctx, st, show, idx, p = {}, isAnswer = false) {
    const minT = Math.max(Number(p.tracks) || 0, columnRows(st).T);
    const { T, rows } = columnRows(show, minT);
    const bx = boxMm(ctx), pt = digitPt(ctx);
    const sb = bx * 0.58;
    const cols = `${tw(ctx, bx)} repeat(${T}, ${tw(ctx, bx)})`;
    const expect = columnRows(st, minT);    // what the model expects, whatever is shown
    const eRow = (id) => (expect.rows.find((r) => r.id === id) || {}).value || '';
    const put = filled(ctx);
    let html = '';
    let r = 1;
    for (const row of rows) {
        if (row.kind === 'rule') {
            html += `<span style="grid-row:${r};grid-column:1 / -1;border-top:${B(ctx, 1.5)} solid ${INK};height:0;margin:${L(ctx, 0.4)} 0;"></span>`;
            r++; continue;
        }
        if (row.kind === 'carry') {
            const erow = expect.rows.find((x) => x.kind === 'carry');
            for (const pos of row.tracks) {
                const i = T - 1 - pos;           // track index from the left
                if (i < 0) continue;
                const v = put ? (row.vals[pos] || '') : '';
                const ev = erow ? (erow.vals[pos] || '') : '';
                const w = row.wide ? bx * 0.78 : sb;
                html += `<span style="grid-row:${r};grid-column:${i + 2};display:flex;justify-content:center;align-items:flex-end;">`
                    + wbox(ctx, { id: `w${idx}-rg-${pos}`, value: v, expect: ev, w, h: sb, pt: pt * (row.wide ? 0.5 : 0.56), kind: 'regroup', small: true }) + '</span>';
            }
            r++; continue;
        }
        // critic r5 D5-3: with no sign row the frame's operator box is the one sign place, drawn as a
        // ring (as on screen and on mult_comparison) so its shape says "a sign", not "a digit"
        if (row.sign) {
            html += `<span style="grid-row:${r};grid-column:1;">${wbox(ctx, { id: `w${idx}-sign`, value: put ? GLYPH[row.sign] : '', expect: GLYPH[st.op], w: bx, h: bx, pt, kind: 'sign', round: p.signRow === false })}</span>`;
        }
        const ev = eRow(row.id);
        const eT = expect.T;
        // the bottom row of the LAST step is the one answer place (graded; on screen the host's
        // digit boxes, composing the answer): every other row is working the pupil writes in
        const ans = isAnswer && row.id === 'ans';
        for (let i = 0; i < T; i++) {
            const v = put ? at(row.value, T, i) : '';
            const e = eT === T ? at(ev, T, i) : '';
            html += `<span style="grid-row:${r};grid-column:${i + 2};">${ans ? abox(ctx, { id: `ans-${i}`, value: v, expect: e, w: bx, pt }) : wbox(ctx, { id: `w${idx}-${row.id}-${i}`, value: v, expect: e, w: bx, h: bx, pt })}</span>`;
        }
        r++;
    }
    return `<div class="mq-wwcols" role="group" aria-label="column work"${isAnswer && isTwin(ctx) ? ' data-mq-join=""' : ''} style="display:inline-grid;grid-template-columns:${cols};column-gap:${L(ctx, GAP)};${isTwin(ctx) ? `--mq-wwgap:${L(ctx, GAP)};` : ''}row-gap:${L(ctx, 0.5)};align-items:end;">${html}</div>`;
}

/** The ÷ frame: divisor boxes, the bracket, dividend boxes, quotient boxes, the working, R. */
function divisionWork(ctx, st, show, idx, p = {}, isAnswer = false) {
    const x = show.top, y = show.bottom;
    const Dx = digitsOf(st.top).length, Dy = digitsOf(st.bottom).length;
    const bx = boxMm(ctx), pt = digitPt(ctx);
    const put = filled(ctx);
    const q = Math.floor(x / y), rem = x % y;
    const steps = divisionSteps(x, y);
    const eSteps = divisionSteps(st.top, st.bottom);
    const hasR = st.top % st.bottom !== 0;
    const bw = bx * 0.45;
    const cols = `repeat(${Dy}, ${tw(ctx, bx)}) ${L(ctx, bw)} repeat(${Dx}, ${tw(ctx, bx)})${hasR ? ` auto ${tw(ctx, bx)}` : ''}`;
    const c0 = Dy + 2;                                  // the dividend's first grid column
    let html = '';
    // row 1: the quotient over the dividend (one box over every dividend track, VA-61), then R [ ]
    const qs = String(q).padStart(Dx, ' '), eq = String(Math.floor(st.top / st.bottom)).padStart(Dx, ' ');
    for (let i = 0; i < Dx; i++) {
        html += `<span style="grid-row:1;grid-column:${c0 + i};">${isAnswer ? abox(ctx, { id: `ans-${i}`, value: put ? qs[i].trim() : '', expect: eq[i].trim(), w: bx, pt }) : wbox(ctx, { id: `w${idx}-q-${i}`, value: put ? qs[i].trim() : '', expect: eq[i].trim(), w: bx, h: bx, pt })}</span>`;
    }
    if (hasR) {
        html += `<span style="grid-row:1;grid-column:${c0 + Dx};align-self:center;font-size:${P(ctx, textPt(ctx) + 2)};font-weight:700;padding:0 ${L(ctx, 1.2)};">R</span>`
            + `<span style="grid-row:1;grid-column:${c0 + Dx + 1};">${wbox(ctx, { id: `w${idx}-r`, value: put ? String(rem) : '', expect: String(st.top % st.bottom), w: bx, h: bx, pt })}</span>`;
    }
    // row 2: divisor | bracket | dividend (the vinculum over the dividend)
    const ys = String(y).padStart(Dy, ' '), eys = String(st.bottom).padStart(Dy, ' ');
    for (let i = 0; i < Dy; i++) html += `<span style="grid-row:2;grid-column:${i + 1};">${wbox(ctx, { id: `w${idx}-dv-${i}`, value: put ? ys[i].trim() : '', expect: eys[i].trim(), w: bx, h: bx, pt })}</span>`;
    const hMm = bx + 1.6;
    // The bracket and the bar are ONE stroke (owner 2026-11-14, LDIV-JOIN; LDIV-SHAPE near-straight side): the kit's shared
    // bracketSvg, its stroke centred on the bar's centre line (the svg drops half a stroke), and ONE bar from the bracket's corner
    // (bracketLine) across the gutter and every dividend track - no seam at the join, as long-division.js draws it.
    const SK = B(ctx, 1.5);
    const corner = bracketLine(2, 9).x;
    html += `<span aria-hidden="true" style="grid-row:2;grid-column:${Dy + 1};align-self:stretch;display:block;position:relative;top:calc(${SK} / 2);">`
        + bracketSvg({ x: 2, q: 9, ink: INK, stroke: SK, style: `display:block;width:${L(ctx, bw)};height:${isTwin(ctx) ? `max(48px, ${L(ctx, hMm)})` : L(ctx, hMm)};overflow:visible` }) + '</span>';
    html += `<span aria-hidden="true" style="grid-row:2;grid-column:${Dy + 1} / span ${Dx + 1};align-self:start;display:block;height:0;margin-left:calc(${L(ctx, bw)} * ${corner / 10});border-top:${SK} solid ${INK};"></span>`;
    const xs = String(x).padStart(Dx, ' '), exs = String(st.top).padStart(Dx, ' ');
    for (let i = 0; i < Dx; i++) html += `<span style="grid-row:2;grid-column:${c0 + i};padding-top:${L(ctx, 0.8)};">${wbox(ctx, { id: `w${idx}-dd-${i}`, value: put ? xs[i].trim() : '', expect: exs[i].trim(), w: bx, h: bx, pt })}</span>`;
    // the working: two rows per step (the product, then the difference and the digit brought down)
    const rowsOf = (sts) => {
        const out = [];
        for (const s of sts) {
            const prod = String(s.product);
            out.push({ text: prod, end: s.col, minus: true });
            // the difference and the digit brought down beside it ("0" + "5" is written 5)
            const diff = s.bring !== null ? (s.rem === 0 ? String(s.bring) : `${s.rem}${s.bring}`) : String(s.rem);
            out.push({ text: diff, end: s.bring !== null ? s.col + 1 : s.col });
        }
        return out;
    };
    // a times-table fact (`st.fact`, word-work.js) keeps no working rows: the quotient is known
    const eRows = st.fact ? [] : rowsOf(eSteps);
    const sRows = st.fact ? [] : rowsOf(steps);
    // (`factDiv` - a two-step story's ÷ first step is a table fact, msOps lesson 7: the quotient only, no working rows)
    if (!(p.factDiv && idx === 0)) eRows.forEach((er, k) => {
        const sr = sRows[k] || { text: '', end: 0 };
        const row = 3 + k;
        if (er.minus) html += `<span style="grid-row:${row};grid-column:${Dy + 1};align-self:center;text-align:center;font-size:${P(ctx, pt * 0.8)};">−</span>`;
        for (let i = 0; i < Dx; i++) {
            const sAt = i - (sr.end - sr.text.length + 1);
            const eAt = i - (er.end - er.text.length + 1);
            const v = put && sAt >= 0 && sAt < sr.text.length ? sr.text[sAt] : '';
            const e = eAt >= 0 && eAt < er.text.length ? er.text[eAt] : '';
            html += `<span style="grid-row:${row};grid-column:${c0 + i};${er.minus ? `border-bottom:${B(ctx, 0.75)} solid ${INK};padding-bottom:${L(ctx, 0.6)};` : ''}">${wbox(ctx, { id: `w${idx}-wk${k}-${i}`, value: v, expect: e, w: bx, h: bx, pt })}</span>`;
        }
    });
    return `<div class="mq-wwcols mq-wwdiv" role="group" aria-label="division work"${isAnswer && isTwin(ctx) ? ' data-mq-join=""' : ''} style="display:inline-grid;grid-template-columns:${cols};column-gap:${L(ctx, GAP)};${isTwin(ctx) ? `--mq-wwgap:${L(ctx, GAP)};` : ''}row-gap:${L(ctx, 0.5)};align-items:end;">${html}</div>`;
}

/** The width (mm) of one step's work block: the wider of its sign row and its columns. */
function blockWidthMm(ctx, st, p = {}) {
    const bx = boxMm(ctx);
    const signs = 4 * bx * 0.72 + 3 * 2.6 + 3.2;
    let work;
    if (factHere(p, st)) {
        const nw = (v) => (isTwin(ctx) && String(v).length <= 1 ? bx : Math.max(bx * 1.25, blankWidth(Math.max(1, String(v).length), sizeOf(ctx))));
        const x = st.op === '*' ? st.a : st.top, y = st.op === '*' ? st.b : st.bottom;
        work = nw(x) + bx * 0.9 + nw(y) + 4 + factAnsT(st) * (bx + GAP) + 4 * 2.2;
    } else if (st.op === '/') {
        const Dx = digitsOf(st.top).length, Dy = digitsOf(st.bottom).length;
        work = (Dx + Dy) * (bx + GAP) + bx * 0.45 + (st.top % st.bottom ? bx + 6 : 0);
    } else {
        work = (columnRows(st, p.tracks).T + 1) * (bx + GAP);
    }
    return Math.max(signs, work);
}

/** One step's work block: its sign row over its columns. */
function stepBlock(ctx, st, show, pick, idx, caption, p = {}, unitBlock = '', noSigns = false, sub = '') {
    const isAnswer = !!unitBlock || (p.inRow && idx === (p.steps || []).length - 1);
    const grid = factHere(p, st) ? factSentence(ctx, st, show, idx, p, isAnswer)
        : st.op === '/' ? divisionWork(ctx, st, show, idx, p, isAnswer) : columnWork(ctx, st, show, idx, p, isAnswer);
    // The unit line stands beside the answer row (the bottom row; the quotient row of ÷), its
    // word bank beside it: one answer place, number and label together.
    const work = unitBlock
        ? (isTwin(ctx)
            // on screen the label line and its word chips sit in one row right under the columns
            ? `<div style="display:flex;flex-direction:column;align-items:center;gap:${L(ctx, 2)};">${grid}${unitBlock}</div>`
            : `<div style="display:flex;gap:${L(ctx, 3)};align-items:${st.op === '/' || factHere(p, st) ? 'flex-start' : 'flex-end'};">${grid}${unitBlock}</div>`)
        : grid;
    const cap = caption ? `<div style="font-size:${P(ctx, zonePt(ctx))};font-weight:700;line-height:1.3;">${esc(caption)}</div>` : '';
    return `<div class="mq-wwstep" style="display:flex;flex-direction:column;align-items:${isTwin(ctx) ? 'center' : 'flex-start'};gap:${L(ctx, 1)};">${cap}${sub}${noSigns ? '' : signRow(ctx, st.op, pick, idx, idx === 0 && !!p.traceOp0 && !filled(ctx))}`
        + `<div style="max-width:100%;overflow-x:auto;">${work}</div></div>`;
}

/** The story, the key words bold and underlined when asked (never colour, PT-WPR-6). */
function storyHTML(ctx, p, narrow = false) {
    const ops = p.hl ? p.steps.map((s) => s.op) : [];
    // A sentence's last word never wraps alone onto a line (round 5 D-H3: "has." on
    // mult_comparison L): the space before it is non-breaking (one character for one, so the cue
    // ranges below still index the same letters).
    const lines = p.lines.map((line0) => String(line0).replace(/ (?=[^\s]+[.?!](?:\s|$))/g, '\u00a0')).map((line) => {
        if (!ops.length) return `<div>${esc(line)}</div>`;
        let out = '', i = 0;
        for (const [s, e] of cueRanges(line, ops)) {
            out += esc(line.slice(i, s)) + `<b data-ww-cue="1" style="font-weight:700;text-decoration:underline;text-underline-offset:0.18em;text-decoration-thickness:0.08em;">${esc(line.slice(s, e))}</b>`;
            i = e;
        }
        return `<div>${out}${esc(line.slice(i))}</div>`;
    }).join('');
    // On screen the story is the cell's own: an empty SVG keeps the host from hiding the block as
    // a repeat of its text line (screen-cell.js hideRepeatedPrompt skips a block that holds one);
    // the host hides its own line instead (visualRepeatsText), so the story is said once, here.
    const keep = isTwin(ctx) ? '<svg aria-hidden="true" width="0" height="0" style="position:absolute;"></svg>' : '';
    // (a two-step story prints at the WDS text line-height 1.3 - TY-13 / AX-3; lesson 7 r2: the Guided page of two
    // two-step cells overflowed by 3 mm at 1.4, and content never shrinks: the type size is unchanged)
    return `<div class="mq-wwstory" style="flex:1 1 auto;min-width:0;text-align:left;font-size:${P(ctx, textPt(ctx) + (narrow && !isTwin(ctx) ? 0 : 2))};line-height:${narrow && !isTwin(ctx) ? 1.2 : (Array.isArray(p.steps) && p.steps.length > 1 && !isTwin(ctx) ? 1.3 : 1.4)};">${keep}${lines}</div>`;
}

/** The keyword bank box: each sign with its cue phrases (a fixed panel, the same on every item). */
function keywordBank(ctx, ops = null) {
    const z = zonePt(ctx);
    // (`ops`: only the signs the page can deal - the sentence form draws + and − only, VQ-3)
    const rows = KEYWORD_BANK.filter((r) => !ops || ops.includes(r.op)).map((r) => `<div style="display:flex;gap:${L(ctx, 2)};align-items:baseline;"><b style="display:inline-block;width:${L(ctx, 4)};font-size:${P(ctx, z + 2)};">${GLYPH[r.op]}</b><span>${esc(r.words.join(', '))}</span></div>`).join('');
    return `<div class="mq-wwbank" aria-label="key words" style="flex:none;box-sizing:border-box;width:${L(ctx, 64)};border:${B(ctx, 0.75)} solid ${INK};padding:${L(ctx, 1.4)} ${L(ctx, 2)};font-size:${P(ctx, z)};line-height:1.35;text-align:left;">`
        + `<div style="font-weight:700;">Key words</div>${rows}</div>`;
}

/**
 * A small part-whole bar for a vocabulary card or a chart caption (detailed lesson 2): the whole
 * box on top, the two part boxes under it (widths in proportion), the labels written in; `mark`
 * ('whole' | 'parts') draws that box (or boxes) at 1.5 pt, the rest at 0.75 pt. Line art, black.
 */
export function barMini({ whole, a, b, mark = '', wMm = 40, pt = 13, only = false } = {}) {
    const H = 7, W = wMm, PTMM = 25.4 / 72;
    // schematic (RP-72): equal parts equal, else the bigger part the longer stock length
    const wa = a === b ? W / 2 : (a > b ? 0.6 * W : 0.4 * W);
    const sw = (m) => ((m ? 1.5 : 0.75) * PTMM).toFixed(3);
    const box = (x, y, w, label, m) => `<rect x="${x.toFixed(2)}" y="${y}" width="${w.toFixed(2)}" height="${H}" fill="#fff" stroke="#000" stroke-width="${sw(m)}"/>`
        + `<text x="${(x + w / 2).toFixed(2)}" y="${(y + H / 2 + pt * PTMM * 0.35).toFixed(2)}" text-anchor="middle" font-family="Andika" font-weight="700" font-size="${(pt * PTMM).toFixed(2)}">${esc(String(label))}</text>`;
    // The named thing is pointed at (critic r1 D9: a thicker line alone is too faint a cue for an ELL
    // match): an arrow at the left of the whole's row or the parts' row; "bar" rings the whole figure.
    const L0 = 6, y2 = H + 1.5;
    const arrow = (y) => `<path d="M0 ${(y + H / 2 - 2.2).toFixed(2)} L4.2 ${(y + H / 2).toFixed(2)} L0 ${(y + H / 2 + 2.2).toFixed(2)} Z" fill="#000"/>`;
    const ring = mark ? '' : `<rect x="${(L0 - 1.6).toFixed(2)}" y="-0.4" width="${(W + 3.2).toFixed(2)}" height="${(2 * H + 1.5 + 0.8).toFixed(2)}" rx="1.5" fill="none" stroke="#000" stroke-width="${sw(false)}"/>`;
    // (`only`: the named row alone carries its numbers, the other row's boxes are empty - the picture shows what its
    // word names without a pointer; visual-quality critic r1 F6 "a stray solid ▶")
    const point = only ? '' : mark === 'whole' ? arrow(0) : mark === 'parts' ? arrow(y2) : '';
    const lab = (v, row) => (only && mark && mark !== row ? '' : v);
    const g = `<g transform="translate(${L0} 0)">` + box(0, 0, W, lab(whole, 'whole'), mark === 'whole') + box(0, y2, wa, lab(a, 'parts'), mark === 'parts') + box(wa, y2, W - wa, lab(b, 'parts'), mark === 'parts') + '</g>';
    const VW = W + L0 + 2.2, VH = 2 * H + 1.5 + 1;
    return `<svg class="mq-barmini" viewBox="-0.5 -0.5 ${VW.toFixed(2)} ${VH.toFixed(2)}" width="${VW.toFixed(1)}mm" height="${VH.toFixed(1)}mm" aria-label="bar model">`
        + ring + point + g + '</svg>';
}

/** A bar model with blank label boxes (the key writes the numbers and the answer). */
function barModel(ctx, p, W = 150) {
    const st = p.steps[0];
    const put = filled(ctx);
    const ink = inkOf(ctx);
    const H = 8;
    // A bar label is written on paper and typed on screen (scratch, never graded, SP-1 parity).
    const lab = (v, w) => (isTwin(ctx)
        ? `<input type="text" class="mq-wwork" data-mq-kind="number" data-mq-expect="${esc(String(v).replace(/,/g, ''))}" data-ws-graded="0" inputmode="numeric" maxlength="8" autocomplete="off" aria-label="bar label" style="box-sizing:border-box;width:${L(ctx, Math.max(w, 16))};min-width:44px;height:max(44px, ${L(ctx, 7)});border:${B(ctx, 0.75)} solid ${INK};border-radius:${L(ctx, 1)};background:#fff;color:${INK};font-family:'Andika','Open Sans',sans-serif;font-size:${P(ctx, zonePt(ctx) + 2)};font-weight:700;text-align:center;padding:0;">`
        : `<span data-ws-graded="0" data-ws-slot="bar" style="display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;min-width:${L(ctx, w)};height:${L(ctx, 7)};border:${B(ctx, 0.75)} solid ${INK};border-radius:${L(ctx, 1)};background:#fff;font-size:${P(ctx, zonePt(ctx) + 2)};font-weight:700;padding:0 ${L(ctx, 1)};color:${ink === 'trace' ? GREY : INK};"${put && ink ? ` data-ws-ink="${ink}"` : ''}>${put ? esc(v) : ''}</span>`);
    const seg = (w, inner, dashed) => `<span style="display:flex;align-items:center;justify-content:center;box-sizing:border-box;width:${L(ctx, w)};height:${L(ctx, H + 3)};border:${B(ctx, 1)} ${dashed ? 'dashed' : 'solid'} ${INK};background:#fff;">${inner}</span>`;
    const fmt = (n) => Number(n).toLocaleString('en-US');
    const row = (inner) => `<div style="display:flex;align-items:center;">${inner}</div>`;
    let body = '';
    if (p.barKind === 'groups') {
        const whole = st.op === '*' ? st.ans : st.top;
        const part = st.op === '*' ? st.top : (st.ans === st.q ? st.q : st.bottom);
        const n = st.op === '*' ? (st.bottom <= 10 ? st.bottom : 10) : (st.bottom <= 10 ? st.bottom : Math.min(10, st.q || 10));
        const w = W / n;
        body = row(seg(W, lab(fmt(whole), 16), false))
            + row(Array.from({ length: n }, (_, i) => seg(w, i === 0 ? lab(fmt(part), Math.min(14, w - 2)) : '', false)).join(''));
    } else if (p.barKind === 'compare') {
        const big = st.op === '-' ? st.top : st.ans;
        const small = st.op === '-' ? st.bottom : st.top;
        const diff = st.op === '-' ? st.ans : st.bottom;
        const ws = Math.max(30, Math.min(W - 30, W * small / Math.max(1, big)));
        body = row(seg(W, lab(fmt(big), 16), false))
            + row(seg(ws, lab(fmt(small), 16), false) + `<span style="display:flex;align-items:center;justify-content:center;width:${L(ctx, W - ws)};height:${L(ctx, H + 3)};border:${B(ctx, 1)} dashed ${INK};border-left:none;box-sizing:border-box;">${lab(fmt(diff), 14)}</span>`);
    } else {
        const whole = st.op === '+' ? st.ans : st.top;
        const pa = st.op === '+' ? st.top : st.bottom;
        const pb = st.op === '+' ? st.bottom : st.ans;
        const mp = Math.min(30, W * 0.38);
        const wa = Math.max(mp, Math.min(W - mp, W * pa / Math.max(1, whole)));
        const lw = Math.min(16, mp - 3);
        body = row(seg(W, lab(fmt(whole), lw), false)) + row(seg(wa, lab(fmt(pa), lw), false) + seg(W - wa, lab(fmt(pb), lw), false));
    }
    return `<div class="mq-wwbar" aria-label="bar model" style="display:flex;flex-direction:column;gap:${L(ctx, 1.2)};margin-top:${L(ctx, 1.5)};">${body}</div>`;
}

/** The K picture of the two groups (add_wp_10 with pictures on): line-art objects to count. */
function pictureRow(ctx, pic, stack = false) {
    if (!pic) return '';
    // Two groups, each its own drawing (9 mm objects, RP-20 >= 8 mm), a clear gap between them;
    // in a narrow column the second group wraps under the first instead of shrinking (DN-10).
    // `stack` (the sentence layout in a column, visual-quality lane 2026-10-31): each group on its own
    // line, one under each story sentence's count, on EVERY item - a wrap that came and went with the
    // two numbers gave the cells of one row different heights, so the row could only stretch as far as
    // its shorter cell allowed and the page kept a 60 mm empty strip (PAGEFILL at L).
    const d = 9, pitch = d + 2.2;
    // (in a column a group of 7 to 9 is drawn as a row of five over the rest - the five-frame - so it fits half the page
    // at every size instead of shrinking; visual-quality r2: an 8 at S overflowed two columns, and the Test fell to one)
    // (a group goes on ONE line while it fits the column - the cell's width less the tab gutter and CL-8's side keep;
    // visual-quality r2 N2: a 7 drawn 5 / 2 at L gave its row a picture line the other stories lacked, a 30 % band)
    const inner = 186 / Math.max(1, Number(ctx.columns || 1)) - 6 - 3 - 1;
    const fitN = Math.max(5, Math.floor((inner - d - 2) / pitch) + 1);
    const group = (n) => {
        const per = stack && n > fitN ? 5 : n;
        const rowsN = Math.ceil(n / per);
        const w = (per - 1) * pitch + d + 2, h = rowsN * pitch - 2.2 + 2;
        let body = '';
        for (let i = 0; i < n; i++) body += shapeOf(pic.shape).draw(1 + d / 2 + (i % per) * pitch, 1 + d / 2 + Math.floor(i / per) * pitch, d);
        // (`data-ws-natural`: its own width - print-sheet's measure holds a redrawn group to it, never to the full-width row)
        return `<svg class="k2-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n2(w)} ${n2(h)}" aria-hidden="true"${stack ? ` data-ws-natural="${n2(w)}"` : ''} `
            + `style="display:block;width:${L(ctx, w)};height:auto;max-width:100%;overflow:visible;">${body}</svg>`;
    };
    return `<div role="img" aria-label="${pic.a} and ${pic.b} ${esc(shapeOf(pic.shape).plural)}" style="display:flex;${stack ? 'flex-direction:column;align-items:flex-start;' : 'flex-wrap:wrap;'}gap:${L(ctx, stack ? 3 : 1)} ${L(ctx, 9)};margin-top:${L(ctx, stack ? 1.5 : 0.5)};">${group(pic.a)}${group(pic.b)}</div>`;
}

/** "Answer: [box] ______" and the unit-word bank under it. */
function answerBlock(ctx, p, shown, unitShown, vertical = false, eq = '') {
    const bx = boxMm(ctx);
    const tp = textPt(ctx) + 2;
    const digits = Math.max(2, ...p.steps.map((s) => Math.max(digitsOf(s.top).length, digitsOf(s.bottom).length, digitsOf(s.ans).length)));
    const w = Math.max(blankWidth(digits, sizeOf(ctx)), bx * 1.4);
    const ink = shown !== '' ? inkOf(ctx) : null;
    const color = ink === 'trace' ? GREY : INK;
    const boxStyle = `display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;width:${tw(ctx, w)};height:${tw(ctx, bx + 1)};border:${B(ctx, 1.5)} solid ${INK};border-radius:${L(ctx, 1.25)};background:#fff;font-size:${P(ctx, digitPt(ctx))};font-weight:700;line-height:1;color:${color};${KEY_FEATURES}`;
    const num = `<span data-ws-slot="answer" data-ws-shape="box"${ink ? ` data-ws-ink="${ink}"` : ''}${isTwin(ctx) ? ' data-mq-blank="box"' : ''} style="${boxStyle}">${esc(shown)}</span>`;
    const uw = isTwin(ctx) ? 26 : vertical ? { S: 20, M: 22, L: 24 }[sizeOf(ctx)] : { S: 28, M: 32, L: 36 }[sizeOf(ctx)];
    const uInk = unitShown !== '' ? inkOf(ctx) : null;
    const unit = p.unit
        ? `<span class="mq-wwunit" data-ws-slot="answer-label" data-ws-shape="line" data-ws-graded="0"${uInk ? ` data-ws-ink="${uInk}"` : ''} data-mq-expect="${esc(p.unit)}" style="display:inline-flex;align-items:flex-end;justify-content:center;box-sizing:border-box;width:${L(ctx, uw)};min-height:${L(ctx, bx * 0.8)};border-bottom:${B(ctx, 1)} solid ${INK};font-size:${P(ctx, tp)};font-weight:700;line-height:1.1;color:${uInk === 'trace' ? GREY : INK};">${esc(unitShown)}</span>`
        : '';
    const bank = p.unit && p.bank && p.bank.length
        ? `<div class="mq-wwwords" aria-label="unit words" style="display:inline-flex;${vertical ? 'flex-direction:column;align-items:flex-start;' : 'align-items:center;'}gap:${L(ctx, vertical ? 0.4 : 1.6)};border:${B(ctx, 0.75)} solid ${INK};padding:${L(ctx, 0.8)} ${L(ctx, 1.8)};font-size:${P(ctx, zonePt(ctx) + 1)};line-height:1.2;">`
            + p.bank.map((wd) => (isTwin(ctx)
                ? `<button type="button" class="mq-wwword" data-mq-word="${esc(wd)}" style="min-height:44px;min-width:44px;padding:0 ${L(ctx, 1.5)};border:${B(ctx, 0.75)} solid ${INK};border-radius:${L(ctx, 1)};background:#fff;color:${INK};font:inherit;cursor:pointer;">${esc(wd)}</button>`
                : `<span>${esc(wd)}</span>`)).join(isTwin(ctx) || vertical ? '' : `<span aria-hidden="true">·</span>`)
            + '</div>'
        : '';
    if (vertical) {
        // beside a narrow column stack (a 2-column page): label, box, unit line, the bank under it
        return `<div class="mq-wwanswer" style="display:flex;flex-direction:column;align-items:flex-start;gap:${L(ctx, 1.4)};font-size:${P(ctx, tp)};">`
            + `<span style="font-weight:700;line-height:1.1;">Answer:</span>${num}${unit}${bank}</div>`;
    }
    return `<div class="mq-wwanswer" style="display:flex;flex-direction:column;align-items:${isTwin(ctx) ? 'center' : 'flex-start'};gap:${L(ctx, 1.6)};">`
        + `<div style="display:flex;align-items:flex-end;gap:${L(ctx, 2)};font-size:${P(ctx, tp)};flex-wrap:${isTwin(ctx) && !eq ? 'nowrap' : 'wrap'};justify-content:${eq && !isTwin(ctx) ? 'flex-start' : 'center'};">${eq && isTwin(ctx)
            // the screen keeps "= [ ]" on the equation's own line (critic r3 D4): only the unit line may wrap
            ? `<span class="mq-wweqrow" style="display:inline-flex;align-items:center;flex-wrap:nowrap;gap:${L(ctx, 2)};white-space:nowrap;">${eq}${num}</span>`
            : `${eq || '<span style="font-weight:700;align-self:center;">Answer:</span>'}${num}`}${unit}</div>`
        + bank + '</div>';
}

/**
 * The label beside the answer row: the unit-word bank and the line the pupil copies the word
 * onto. Above the line for a bottom answer row, under it for the quotient row of ÷.
 */
function unitBlock(ctx, p, unitShown, top = false) {
    if (!p.unit) return '';
    const bx = boxMm(ctx);
    const tp = textPt(ctx) + 2;
    const uw = isTwin(ctx) ? 26 : { S: 20, M: 22, L: 24 }[sizeOf(ctx)];
    const uInk = unitShown !== '' ? inkOf(ctx) : null;
    const line = `<span class="mq-wwunit" data-ws-slot="answer-label" data-ws-shape="line" data-ws-graded="0"${uInk ? ` data-ws-ink="${uInk}"` : ''} data-mq-expect="${esc(p.unit)}" aria-label="label" style="display:inline-flex;align-items:flex-end;justify-content:center;box-sizing:border-box;width:${L(ctx, uw)};height:${isTwin(ctx) ? `max(44px, ${L(ctx, bx)})` : L(ctx, bx)};border-bottom:${B(ctx, 1)} solid ${INK};font-size:${P(ctx, tp)};font-weight:700;line-height:1.1;padding-bottom:${L(ctx, 0.6)};color:${uInk === 'trace' ? GREY : INK};">${esc(unitShown)}</span>`;
    const bank = p.bank && p.bank.length
        ? `<div class="mq-wwwords" aria-label="label words" style="display:inline-flex;flex-direction:${isTwin(ctx) ? 'row' : 'column'};align-items:flex-start;gap:${L(ctx, isTwin(ctx) ? 1.2 : 0.3)};border:${B(ctx, 0.75)} solid ${INK};padding:${L(ctx, 0.6)} ${L(ctx, 1.6)};font-size:${P(ctx, zonePt(ctx) + 1)};line-height:1.15;">`
            + p.bank.map((wd) => (isTwin(ctx)
                ? `<button type="button" class="mq-wwword" data-mq-word="${esc(wd)}" style="min-height:44px;min-width:44px;padding:0 ${L(ctx, 1.5)};border:${B(ctx, 0.75)} solid ${INK};border-radius:${L(ctx, 1)};background:#fff;color:${INK};font:inherit;cursor:pointer;">${esc(wd)}</button>`
                : `<span>${esc(wd)}</span>`)).join('')
            + '</div>'
        : '';
    if (isTwin(ctx)) return `<div class="mq-wwanswer" style="display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:center;gap:${L(ctx, 2)};">${line}${bank}</div>`;
    return `<div class="mq-wwanswer" style="display:flex;flex-direction:column;align-items:flex-start;gap:${L(ctx, 1.2)};">${top ? line + bank : bank + line}</div>`;
}

/** The step a cell SHOWS: the model's, or (Error analysis) the same numbers worked with the wrong sign. */
function shownSteps(p, ctx) {
    const w = ctx.state === 'wrong' ? (ctx.wrong || {}) : null;
    const wop = w && w.slots && opKey(w.slots.op);
    // (no sign change: the steps stand, and the value the role passes - the shown claim of True or False?, Reason
    // It's A or B, Error analysis's wrong answer - is the one written in the answer box; critic visual-quality r2 N4:
    // the sentence frame wrote p.ans, so every "False" claim printed the true answer)
    const wv = w && w.value !== undefined && w.value !== null && w.value !== '' ? String(w.value) : null;
    // (lf-algebra r13, lead ruling D: a two-step ÷-last story's wrong work is shown at STEP 1 - `op0`, the wrong sign for the
    // change (M-TS4), the share then done right on that result - or with a story number carried into Step 2 - `from` (M-TS3);
    // both write a quotient as wide as the answer, so the box never tells. providers/word-work.js wordWorkWrong.)
    const w0 = w && w.slots && opKey(w.slots.op0);
    const wfrom = w && w.slots && w.slots.from !== undefined && w.slots.from !== null ? Number(w.slots.from) : null;
    if (w && p.steps.length === 2 && (w0 || wfrom !== null)) {
        const [s1, s2] = p.steps;
        const n1 = w0 ? (w0 === '-' ? makeStep(Math.max(s1.top, s1.bottom), '-', Math.min(s1.top, s1.bottom)) : makeStep(s1.top, w0, s1.bottom)) : s1;
        // (STORY-WORK: a × Step 2 whose Step 1 answer is the smaller factor stores it as `bottom`; the story's number is the other)
        const r1 = s1.op === '/' ? s1.q : s1.ans;
        const c2 = s2.op === '*' && s2.bottom === r1 && s2.top !== r1 ? s2.top : s2.bottom;
        const n2 = n1 ? makeStep(wfrom !== null ? wfrom : (n1.op === '/' ? n1.q : n1.ans), s2.op, c2) : null;
        if (n1 && n2) return { steps: [n1, n2], picks: [n1.op, n2.op], ans: wv !== null ? wv : String(n2.op === '/' ? n2.q : n2.ans) };
    }
    if (!wop) return { steps: p.steps, picks: p.steps.map((s) => s.op), ans: wv !== null ? wv : String(p.ans) };
    const out = p.steps.map((s, i) => {
        if (i !== p.steps.length - 1) return s;
        const x = Math.max(s.a, s.b), y = Math.min(s.a, s.b);
        const alt = wop === '-' || wop === '/' ? makeStep(x, wop, y) : makeStep(s.a, wop, s.b);
        return alt || s;
    });
    const last = out[out.length - 1];
    return { steps: out, picks: out.map((s) => s.op), ans: w.value !== undefined && w.value !== null ? String(w.value) : String(last.op === '/' ? last.q : last.ans) };
}

/**
 * `layout: 'bar'` (a lesson's ref payload, the detailed lesson maker - lesson 2): the story, its
 * part-whole bar as wide as the cell, and one answer box with the label word PRINTED beside it. No
 * sign row, no column boxes, no unit bank: the bar IS the working (RCDWS "Draw it").
 */
function barLayout(p, ctx) {
    const cols = Math.max(1, Number(ctx.columns || 1));
    const size = sizeOf(ctx);
    const put = filled(ctx);
    const ink = put ? inkOf(ctx) : null;
    const st = p.steps[0];
    // RP-70 / RP-72 (V22 XP-G-15): the SCHEMATIC part-whole bar, drawn by the graphic library
    // (graphics/part-whole-bar.js): never proportional, equal parts equal, else 60 / 40.
    const W = Number(p.barW) > 0 ? Math.max(42, Number(p.barW)) : (cols >= 2 ? 52 : 70);
    const whole = st.op === '+' ? st.ans : st.top;
    const pa = st.op === '+' ? st.top : st.bottom;
    const pb = st.op === '+' ? st.bottom : st.ans;
    // (`gradeParts`, lesson 2 r4 - critic r2 n9: the exit slip's sort reads the bar, so its boxes are graded there)
    const bar = partWholeBar(ctx, { whole, a: pa, b: pb, wMm: W, show: put, ink, gradeParts: !!p.gradeParts });
    const bx = boxMm(ctx);
    const aw = Math.max(blankWidth(2, size), bx * 1.4);
    const shown = put ? String(p.ans) : '';
    const box = `<span data-ws-slot="answer" data-ws-shape="box"${ink ? ` data-ws-ink="${ink}"` : ''} style="display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;width:${tw(ctx, aw)};height:${tw(ctx, bx + 1)};border:${B(ctx, 1.5)} solid ${INK};border-radius:${L(ctx, 1.25)};background:#fff;font-size:${P(ctx, digitPt(ctx))};font-weight:700;line-height:1;color:${ink === 'trace' ? GREY : INK};${KEY_FEATURES}">${esc(shown)}</span>`;
    const ans = `<div class="mq-wwanswer" style="flex:none;display:flex;flex-direction:column;align-items:center;gap:${L(ctx, 1)};font-size:${P(ctx, textPt(ctx) + 1)};">${box}${p.unit ? `<span style="font-weight:700;line-height:1.1;">${esc(p.unit)}</span>` : ''}</div>`;
    const work = `<div style="flex:none;display:flex;align-items:flex-end;gap:${L(ctx, 3)};">${bar}${ans}</div>`;
    // (`storyTight`, lesson 2 r4: a one-across cell sets its story at the Practice cells' size and leading,
    // so two full-size stories with their bars fit a 132.5 mm exit-slip half)
    // (`beside`: the story on the left, the bar and answer on the right - a one-across cell on a half page)
    if (p.beside) {
        return `<div class="mq-ww mq-wwbarlayout" data-ww-ops="${st.op}" data-read style="width:100%;box-sizing:border-box;color:${INK};font-family:'Andika','Open Sans',sans-serif;padding-left:${L(ctx, 2.5)};display:flex;align-items:center;gap:${L(ctx, 3)};">`
            + `<div style="flex:1 1 auto;min-width:0;">${storyHTML(ctx, p, true)}</div>${work}</div>`;
    }
    return `<div class="mq-ww mq-wwbarlayout" data-ww-ops="${st.op}" data-read style="width:100%;box-sizing:border-box;color:${INK};font-family:'Andika','Open Sans',sans-serif;padding-left:${L(ctx, 2.5)};${p.storyTight ? `padding-top:${L(ctx, 2.5)};` : ''}">${storyHTML(ctx, p, cols >= 2 || !!p.storyTight)}`
        + `<div style="margin-top:${L(ctx, 1.5)};">${work}</div></div>`;
}

/**
 * One part of a two-step story whose first step is x or / (msOps, the detailed lesson maker, lesson 7): the anchor
 * chart's panel drawing for step k - 0 the story, 1 Step 1 worked (grey), 2 Step 2 worked with its unit word (grey). `ctx` is a resolved print context.
 */
export function twoStepPart(p, k, ctx) {
    if (!p || !Array.isArray(p.steps) || p.steps.length !== 2) return '';
    const solid = Object.assign({}, ctx, { state: 'answered' }), grey = Object.assign({}, ctx, { state: 'traced' }), none = Object.assign({}, ctx, { state: 'blank' });
    const [s1, s2] = p.steps;
    const wrap = (html) => `<div class="mq-ww mq-wwpart" data-ww-ops="${s1.op} ${s2.op}" data-read style="box-sizing:border-box;color:${INK};font-family:'Andika','Open Sans',sans-serif;padding-left:${L(ctx, 2.5)};">${html}</div>`;
    if (k <= 0) return wrap(`<div style="white-space:nowrap;">${storyHTML(none, p)}</div>`);
    // The letter (msLetter) and estimate (msCheck) stories draw THEIR response, the frames rows (lf-algebra R4; the lesson
    // chart's panels drew the whole cell, the same picture four times, 146 mm in a 92 mm panel): the newest rows grey,
    // the earlier ones black. Letter: 1 the equation, 2 the two steps worked under it, 3 n = the answer. Estimate: 1 the
    // two steps solved, 2 the rounded estimate under them, 3 the estimate and "Is my answer close?" ringed. (lf-engine routes
    // the panels here; the chart's zoom fits a panel wider than its half - the letter equation is one answer, never wrapped.)
    if (p.letter || p.check) {
        const fp = (rowsK, c) => framesLayout(Object.assign({}, p, { layout: 'frames', partRows: rowsK }), c);
        const stepsOnly = (c) => framesLayout(Object.assign({}, p, { layout: 'frames', letter: false, check: null, partRows: ['steps'] }), c);
        if (p.letter) {
            if (k === 1) return wrap(fp(['eq'], grey));
            if (k === 2) return wrap(fp(['eq'], solid) + stepsOnly(grey));
            return wrap(fp(['eq'], solid) + fp(['n'], grey));
        }
        if (k === 1) return wrap(stepsOnly(grey));
        if (k === 2) return wrap(stepsOnly(solid) + fp(['est'], grey));
        // (panel 3 keeps the estimate and asks the question: the solved steps stay on panel 2, so the panel fits the chart)
        return wrap(fp(['est'], solid) + fp(['ok'], grey));
    }
    if (k === 1) return wrap(stepBlock(grey, s1, s1, s1.op, 0, 'Step 1', p));
    return wrap(stepBlock(grey, s2, s2, s2.op, 1, 'Step 2', p, unitBlock(grey, p, p.unit, s2.op === '/')));
}

/**
 * `layout: 'frames'` (a lesson's ref payload - the detailed lesson maker, lesson 7): the story, then one number
 * sentence per step - "Step 1: [ ] ( ) [ ] = [ ]" - the pupil writes the numbers and the sign; the last step's
 * result box is the answer, the unit line and its word bank beside it. No column boxes: a compact cell for the
 * exit slip and the Prerequisite Check (the fade of the two step blocks; the response is still produced).
 */
function framesLayout(p, ctx) {
    const twin = isTwin(ctx);
    const put = filled(ctx) && !twin;
    const ink = put ? inkOf(ctx) : null;
    const col = ink === 'trace' ? GREY : INK;
    const bx = boxMm(ctx);
    const pt = digitPt(ctx);
    const two = p.steps.length > 1;
    const lastI = p.steps.length - 1;
    // (lf-roles r9 RI-DISTINCT, two-step round 3b: a worked-WRONG frames cell - Reason It's A or B, Error analysis, True or
    // False? - draws the work it is shown, as the column layout does: shownSteps' signs and numbers, and the shown value in
    // the answer box (n = on the letter equation); it drew the model's work in both panels and ignored the wrong value)
    const sh = put ? shownSteps(p, ctx) : null;
    const S = sh ? sh.steps : p.steps;
    const shownAns = sh ? sh.ans : String(p.ans);
    // (screen: every frames box is a 48 px touch target at the tablet widths - ws-phone-card TOUCH, round 3b: 46 px at 820 / 1024)
    const face = (w, heavy) => `display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;width:${tw(ctx, w)};height:${twin ? `max(48px, ${L(ctx, bx)})` : tw(ctx, bx)};border:${B(ctx, heavy ? 1.5 : 1)} solid ${INK};border-radius:${L(ctx, 1)};background:#fff;font-family:'Andika','Open Sans',sans-serif;font-size:${P(ctx, pt)};font-weight:700;line-height:1;color:${col};text-align:center;${KEY_FEATURES}`;
    // one number box; on screen an input as wide as its number (the answer: the host's own cell, `data-mq-cell`)
    const box = (id, v, digits, graded = false, heavy = false) => {
        const w = Math.max(bx * 1.25, blankWidth(Math.max(2, digits), sizeOf(ctx)));
        if (twin) {
            if (graded) return `<span class="mq-wwans" data-ws-slot="${esc(id)}" data-ws-shape="box" data-mq-cell="1" data-mq-w="${Math.max(1, digits)}" data-mq-label="answer" data-mq-expect="${esc(v)}" style="${face(w, true)}"></span>`;
            return `<input type="text" class="mq-wwork" data-mq-kind="number" data-mq-expect="${esc(v)}" data-ws-graded="0" maxlength="${Math.max(1, digits)}" inputmode="numeric" autocomplete="off" spellcheck="false" aria-label="number" style="${face(w, heavy)}padding:0;margin:0;">`;
        }
        return `<span data-ws-slot="${esc(id)}" data-ws-shape="box"${graded ? '' : ' data-ws-graded="0"'}${ink ? ` data-ws-ink="${ink}"` : ''} style="${face(w, heavy)}">${put ? esc(v) : ''}</span>`;
    };
    const sign = (id, op) => (twin
        ? `<input type="text" class="mq-wwork" data-mq-kind="sign" data-mq-expect="${GLYPH[op]}" data-ws-graded="0" maxlength="1" autocomplete="off" spellcheck="false" aria-label="sign" style="box-sizing:border-box;width:max(48px, ${L(ctx, bx * 0.9)});height:max(48px, ${L(ctx, bx * 0.9)});border:${B(ctx, 1)} solid ${INK};border-radius:50%;background:#fff;font-size:${P(ctx, pt * 0.85)};font-weight:700;text-align:center;padding:0;margin:0;">`
        : `<span data-ws-slot="${esc(id)}" data-ws-shape="circle" data-ws-graded="0"${ink ? ` data-ws-ink="${ink}"` : ''} style="display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;width:${L(ctx, bx * 0.9)};height:${L(ctx, bx * 0.9)};border:${B(ctx, 1)} solid ${INK};border-radius:50%;background:#fff;font-size:${P(ctx, pt * 0.85)};font-weight:700;line-height:1;color:${col};">${put ? GLYPH[op] : ''}</span>`);
    const sym = (t) => `<span style="font-size:${P(ctx, pt)};font-weight:700;line-height:1;">${t}</span>`;
    const cap = (t) => `<span style="font-size:${P(ctx, textPt(ctx))};font-weight:700;min-width:${L(ctx, 17)};">${t}</span>`;
    const row = (html) => `<div class="mq-wwframe" style="display:flex;align-items:center;${twin ? "flex-wrap:wrap;" : ""}gap:${L(ctx, 2.2)};">${html}</div>`;
    let rows;
    let nRow = '';
    const parts = {};
    if (p.letter) {
        // msLetter (3.OA.D.8): the whole story as ONE equation with a letter, then the letter's value
        const [s1, s2] = S;
        const x = (st) => (st.op === '*' ? st.a : st.top), y = (st) => (st.op === '*' ? st.b : st.bottom);
        const brk = two && (s1.op === '+' || s1.op === '-') && (s2.op === '*' || s2.op === '/');
        // (two-step card decision 7: the EQUATION is a graded answer of its own - both signs and the three numbers, one
        // answer place, `data-ws-slot="equation"` - and n the second; its boxes are drawn heavy, as an answer place is)
        const first = `${box('fr0-a', String(x(s1)), String(x(s1)).length, false, true)}${sign('op0', s1.op)}${box('fr0-b', String(y(s1)), String(y(s1)).length, false, true)}`;
        const eqn = two ? `${brk ? sym('(') : ''}${first}${brk ? sym(')') : ''}${sign('op1', s2.op)}${box('fr1-b', String(s2.bottom), String(s2.bottom).length, false, true)}` : first;
        const eqGroup = twin ? `<span data-mq-part="equation" style="display:inline-flex;flex-wrap:wrap;align-items:center;gap:${L(ctx, 2.2)};">${eqn}${sym('=')}${sym('n')}</span>` : `<span data-ws-slot="equation" data-ws-shape="group"${ink ? ` data-ws-ink="${ink}"` : ''} style="display:inline-flex;align-items:center;gap:${L(ctx, 2.2)};">${eqn}${sym('=')}${sym('n')}</span>`;
        nRow = `${sym('n')}${sym('=')}${box('answer', shownAns, Math.max(String(p.ans).length, shownAns.length), true, true)}`;
        parts.eq = row(eqGroup); parts.n = row(nRow);
        rows = parts.eq + parts.n;
    } else {
        rows = S.map((st, i) => {
            const x = st.op === '*' ? st.a : st.top, y = st.op === '*' ? st.b : st.bottom;
            const r = st.op === '/' ? st.q : st.ans;
            const t = p.steps[i] ? (p.steps[i].op === '/' ? p.steps[i].q : p.steps[i].ans) : r;
            // (a box holds the number written in it - KEYFIT: a wrong 152 in a box sized for 99 ran past it)
            const res = i === lastI ? box('answer', shownAns, Math.max(String(t).length, shownAns.length), true, true) : box(`fr${i}-r`, String(r), Math.max(String(t).length, String(r).length));
            return row(`${two ? cap(`Step ${i + 1}:`) : ''}${box(`fr${i}-a`, String(x), String(x).length)}${sign(`op${i}`, st.op)}${box(`fr${i}-b`, String(y), String(y).length)}${sym('=')}${res}`);
        }).join('');
        parts.steps = rows;
    }
    // msCheck (3.OA.D.8): each story number rounded to the nearest ten, the estimate, and the pupil's own answer judged
    if (p.check) {
        const c = p.check;
        // (two-step card decision 8: the estimate is the second graded answer on paper - a heavy box, graded; on the screen
        // it is a typed box marked as it is filled, AND graded: `data-mq-part` puts it in the host's value, wordWorkVerdict - lf-hosts)
        const esBox = (v, d) => (twin ? `<span data-mq-part="es-r" style="display:inline-flex;">${box('es-r', v, d, false, true)}</span>`
            : box('es-r', v, d, false, true).replace(' data-ws-graded="0"', ''));
        const est = row(`${cap('Estimate:')}${box('es-a', String(c.a), String(c.a).length)}${sign('es-op0', p.steps[0].op)}${box('es-b', String(c.b), String(c.b).length)}`
            + (two ? `${sign('es-op1', p.steps[1].op)}${box('es-c', String(c.c), String(c.c).length)}` : '') + `${sym('=')}${esBox(String(c.est), String(c.est).length)}`);
        // (the ring judges the SHOWN answer: within the rounding error - 5 for each number rounded to the nearest ten - is
        // close; a worked-wrong answer far from the estimate rings No, the estimate check this skill teaches)
        const close = Math.abs(Number(shownAns) - c.est) <= 5 * (two ? 3 : 2);
        const ring = (w) => (twin
            ? `<button type="button" class="mq-wwword" data-mq-word="${w}" style="min-height:44px;min-width:44px;padding:0 ${L(ctx, 1.5)};border:${B(ctx, 0.75)} solid ${INK};border-radius:${L(ctx, 1)};background:#fff;color:${INK};font:inherit;cursor:pointer;">${w}</button>`
            : `<span data-ws-slot="ok-${w.toLowerCase()}" data-ws-shape="choice" data-ws-graded="0" style="position:relative;display:inline-flex;padding:0 ${L(ctx, 2)};font-size:${P(ctx, textPt(ctx) + 1)};font-weight:700;">${w}${put && w === (close ? 'Yes' : 'No') ? `<span data-ws-ink="${ink}" style="position:absolute;left:${L(ctx, -0.5)};top:${L(ctx, -1)};right:${L(ctx, -0.5)};bottom:${L(ctx, -1)};border:${B(ctx, 1.5)} solid ${col};border-radius:50%;"></span>` : ''}</span>`);
        parts.est = est; parts.ok = row(`${cap('Is my answer close to the estimate?')}${ring('Yes')}${ring('No')}`);
        rows += parts.est + parts.ok;
    }
    // (`partRows`, two-step lesson chart panels - twoStepPart below: only the named rows, no story, no bar, no tab gutter)
    if (Array.isArray(p.partRows)) {
        // (a row wraps inside a half-width chart panel - the estimate row of three numbers and the Yes / No question are
        // wider than its 92 mm at L; content never shrinks, it wraps)
        return `<div class="mq-wwpartrows" style="display:flex;flex-direction:column;gap:${L(ctx, 2.2)};">${p.partRows.map((k) => parts[k] || '').join('')}</div>`
            .replace(/class="mq-wwframe" style="display:flex;(?!flex-wrap)/g, `class="mq-wwframe" style="display:flex;flex-wrap:wrap;row-gap:${L(ctx, 1.5)};`);
    }
    // (the two-step bar model on the teaching cells and with wpBar, above the sentences; the middle question over Step 1)
    if (two && !p.letter) { const mq = midQuestion(p, ctx); if (mq) rows = mq + rows; }
    // (the unit word PRINTED beside the answer box, as the bar layout does: the compact cell asks for the numbers)
    let unit = p.unit && !p.check ? `<span style="font-size:${P(ctx, textPt(ctx) + 1)};font-weight:700;line-height:1.1;padding-bottom:${L(ctx, 2)};">${esc(p.unit)}</span>` : '';
    // (two-step round 3b: on paper the letter equation's unit word sits in the n = row - "n = [2] crayons" - not beside the
    // whole work column, where it ran past a Reason It panel's edge by the equation row's width; a narrow cell only - a full-width
    // cell keeps the word beside the work, so an Error analysis judgement stands at one x a page, EA-ROWX)
    if (p.letter && !twin && unit && nRow && Number(ctx.columns || 1) > 1) { rows = parts.eq + row(nRow + unit); unit = ''; }
    // (lf-hosts 2026-11-13, ws-phone-card CLIP-X: on screen the work column may shrink to the cell, so its rows wrap at 390 px
    // instead of running 18-34 px past the phone's edge; paper keeps its one-line rows)
    const work = `<div style="${twin ? 'flex:1 1 auto;min-width:0;' : 'flex:none;'}display:flex;flex-direction:column;gap:${L(ctx, 2.2)};">${rows}</div>`;
    const tsBar = two ? twoStepBarFor(p, ctx) : '';
    // (two-step round 3b, ws-empty-band EB-SIDE 33-42 % on the letter / estimate cells: the sentences, 95-130 mm, stood at the left
    // of a 185 mm full-width cell. Centred under the story as the two step columns are (344435351), the space splits into two
    // margins under the H13 30 %; the rows keep their left edge inside the block, so Step 1 still reads above Step 2. Only a
    // one-column cell that is not worked wrong: an Error analysis judgement stands at one x a page (EA-ROWX), a Reason It panel
    // (columns 3) is as narrow as its work.)
    // (the story starts level with the item tab, in a gutter beside it - the frames cell takes no tab spacer, CSS
    // .mq-wwframes in sheet-kit.css: lesson 7 r2, the exit slip half overflowed by 8 mm and content never shrinks)
    return `<div class="mq-ww mq-wwframes" data-ww-ops="${p.steps.map((x) => x.op).join(' ')}" data-read style="width:100%;box-sizing:border-box;color:${INK};font-family:'Andika','Open Sans',sans-serif;padding-left:${tabGutter(ctx)};padding-top:${twin ? L(ctx, 1.5) : '0'};${twin ? 'text-align:left;' : ''}">${storyHTML(ctx, p, true)}`
        + tsBar + `<div style="margin-top:${L(ctx, 2)};display:flex;align-items:flex-end;flex-wrap:wrap;${two && !twin && Number(ctx.columns || 1) === 1 && ctx.state !== 'wrong' ? 'justify-content:safe center;' : ''}gap:${L(ctx, 2.5)};">${work}${unit}</div></div>`;
}

/**
 * `layout: 'sentence'` (visual-quality lane 2026-10-31, design/audit/VISUAL_QUALITY.md 4.4; VQ-1..VQ-3):
 * a one-step + / − story whose skill's answers are all <= 20 (add_wp_10 / _20, sub_wp_10 / _20 and
 * their _plain twins). Grade K-1 solves these by counting on or making ten, not in columns, so the
 * cell draws only what the item uses - the story, then the library's number sentence
 * `[ ] ◯ [ ] = [ ]` (the pupil writes both numbers and the sign in the circle) whose last box is the
 * one scored place with the unit word PRINTED beside it. No sign row of four, no column grid, no
 * regroup row, no word bank. The `bar` option draws the library part-whole bar above the sentence;
 * the K picture story keeps its countable picture. A full-width cell puts the work beside the
 * story (no empty band, H13); a column cell and the screen twin stack it.
 */
function sentenceLayout(p, ctx) {
    const twin = isTwin(ctx);
    const narrow = twin || Number(ctx.columns || 1) >= 2;
    const sh = shownSteps(p, ctx);
    const st = sh.steps[0];
    const put = filled(ctx) && !twin;
    const ink = put ? inkOf(ctx) : null;
    const digits = Math.max(2, Number(p.digits) || 2);
    // (`noFrame`: a lesson chart panel before the sentence step draws the story and the bar only)
    const frame = p.noFrame ? '' : sentenceFrame(ctx, { a: st.top, b: st.bottom, op: GLYPH[st.op], ans: put ? sh.ans : String(p.ans), unit: p.unit, digits, show: put, ink, unitChars: Math.max(8, String(p.unit || '').length), under: narrow && !twin && !sentenceFits(p, ctx) });
    const whole = st.op === '+' ? st.ans : st.top;
    const pa = st.op === '+' ? st.top : st.bottom;
    const pb = st.op === '+' ? st.bottom : st.ans;
    // The part-whole bar (WDS 18.1, lead ruling on critic r1 F13): DRAWN on the teaching cells - a Model, a Guided try,
    // the lesson's chart (scaffold level 2-3) - and on a practice page only with the `bar` option (the fade). The parts
    // are drawn equal when the unknown is a part (a take-away story), so the length never gives the answer away.
    // (a K picture story's countable picture already draws the two parts on its teaching cells - the bar joins it on the
    // lesson's chart and with the option, so a Guided page of picture stories is not two pictures tall)
    const teach = !twin && Number(ctx.scaffoldLevel) >= 2 && !p.pic;
    const bar = p.bar || teach ? partWholeBar(ctx, { whole, a: pa, b: pb, wMm: narrow ? 52 : 64, show: put, ink, equal: st.op === '-', ids: { whole: 'bar-w', a: 'bar-a', b: 'bar-b' } }) : '';
    const work = `<div class="mq-wwwork" style="flex:none;display:flex;flex-direction:column;align-items:flex-start;gap:${L(ctx, 3)};">${bar}${frame}</div>`;
    // the keyword bank option (wpBank): the + and − rows only, under the story
    const kb = p.kb ? `<div style="margin-top:${L(ctx, 2)};">${keywordBank(ctx, ['+', '-'])}</div>` : '';
    const cls = 'mq-ww mq-wwframes mq-wwsentence';
    const base = `box-sizing:border-box;color:${INK};font-family:'Andika','Open Sans',sans-serif;`;
    // (`noStory`: Reason It prints the story ONCE over its A and B panels, so each panel draws the work only - critic
    // visual-quality r3 N12: a panel that repeated the whole story held one item a page at L)
    if (p.noStory) return `<div class="${cls}" data-ww-ops="${st.op}" data-ws-inplace data-read style="width:100%;${base}">${work}</div>`;
    if (!narrow) {
        // (a K picture story's counting picture takes the cell's whole width UNDER the story and the sentence: both groups
        // on one line on every item - beside the sentence they wrapped on some items and not others, so the rows of one
        // page differed by a picture line and the short ones kept a 30 % band; visual-quality r2)
        const pics = p.pic ? `<div style="margin-top:${L(ctx, 0.5)};">${pictureRow(ctx, p.pic)}</div>` : '';
        return `<div class="${cls}" data-ww-ops="${st.op}" data-ws-inplace data-read style="width:100%;${base}padding-left:${tabGutter(ctx)};">`
            + `<div style="display:flex;align-items:center;gap:${L(ctx, 6)};"><div style="flex:1 1 auto;min-width:0;">${storyHTML(ctx, p, true)}${kb}</div>${work}</div>${pics}</div>`;
    }
    // (a column too narrow for the word beside the box hangs the word UNDER the box: a lesson's two-across
    // cells and the page grids both hold it, nothing sticks out - PG-12)
    return `<div class="${cls}" data-ww-ops="${st.op}" data-ws-inplace data-read style="width:100%;${base}padding-left:${tabGutter(ctx)};padding-top:${twin ? L(ctx, 1.5) : '0'};${twin ? 'text-align:left;' : ''}">`
        + `${storyHTML(ctx, p, true)}${pictureRow(ctx, p.pic, !twin)}${kb}<div style="margin-top:${L(ctx, 3)};display:flex;${twin ? 'justify-content:center;' : ''}">${work}</div></div>`;
}

/** Does a sentence layout's work fit a column of `cols` across at this size (else the cell is full width)? */
export function sentenceFits(p, ctx) {
    const cols = Math.max(1, Number(ctx.columns || 1));
    // (the cell's inner width less the story's tab gutter, var(--ws-tab) + 1 mm, and CL-8's 3 mm side keep: the
    // word beside the box at S in two columns measured 1.4 mm from the cell edge, so the page refused two columns
    // and printed four stories over a 90 mm empty strip - PAGEFILL)
    const inner = 186 / cols - (cols > 1 ? 9 : 10) - 6 - 3;
    // (decided for the PAGE, not the item: the longest story noun is 8 letters - 'stickers', 'children' - so every
    // item of a page takes the same layout and its answer box stands in the same place, VQ-7)
    return sentenceFrameWidthMm(ctx, { digits: Math.max(2, Number(p.digits) || 2), unitChars: Math.max(8, String(p.unit || '').length) }) <= inner;
}

/** The A-D labels of a `choose` cell, as printed and as the key names them. */
export const chooseLabels = (p) => (p.choices || []).map((v, i) => `${'ABCD'[i]}  ${Number(v).toLocaleString('en-US')}`);

/**
 * `layout: 'choose'` (option msChoose - the detailed lesson maker, lesson 7 r3: the board Check Question's A-D form
 * online): the story, then four rows "A  20 [ ]" - the answer and the three two-step errors; the pupil checks one box.
 * ONE decision, so ONE slot (the group, AK-2). Each row is one label span + one box span: the shape wireTickBoxes
 * turns into a tap target on the card, the worksheet and the quiz.
 */
function chooseLayout(p, ctx) {
    const twin = isTwin(ctx);
    const labels = chooseLabels(p);
    const on = !filled(ctx) || twin ? -1 : ctx.state === 'wrong'
        ? labels.findIndex((l) => String(l).replace(/^[A-D]\s+/, '').replace(/,/g, '') === String(ctx.wrong && ctx.wrong.value))
        : p.correct;
    const pt = digitPt(ctx);
    const rows = labels.map((lab, i) => `<div style="display:flex;align-items:center;gap:${L(ctx, 4)};margin:${L(ctx, 1.2)} 0;">`
        + `<span style="flex:none;min-width:${L(ctx, 22)};white-space:pre;font-size:${P(ctx, pt)};font-weight:700;line-height:1.1;">${esc(lab)}</span>`
        + checkBox(ctx, { id: `ch${i}`, on: i === on, slot: false }) + `</div>`).join('');
    const ink = on >= 0 ? ` data-ws-ink="${ctx.state === 'traced' ? 'trace' : 'solid'}"` : '';
    return `<div class="mq-ww mq-wwframes mq-wwchoose" data-ww-ops="${p.steps.map((x) => x.op).join(' ')}" data-read style="width:100%;box-sizing:border-box;color:${INK};font-family:'Andika','Open Sans',sans-serif;padding-left:${tabGutter(ctx)};padding-top:${twin ? L(ctx, 1.5) : '0'};${twin ? 'text-align:left;' : ''}">${storyHTML(ctx, p, true)}`
        + `<div data-ws-slot="answer" data-ws-shape="check"${ink} style="display:grid;grid-template-columns:repeat(2, max-content);column-gap:${L(ctx, 14)};margin-top:${L(ctx, 2)};">${rows}</div></div>`;
}

/**
 * The two-step bar model (two-step card 2026-11-13, decision 4 / 5; WDS 18.1; graphics/two-step-bar.js) of a two-step
 * story: DRAWN on the teaching cells (scaffold level >= 2 - the Model, a Guided try, the lesson's chart and model) and,
 * on every other page and the screen, with the `wpBar` option (`p.bar2`; default on for multi_step_word). Never on a
 * worked-wrong cell (Error analysis, True or False?, Reason It): the bar would write the right answer beside the wrong
 * work. '' when the story is not two steps.
 */
function twoStepBarFor(p, ctx) {
    if (!p || !Array.isArray(p.steps) || p.steps.length !== 2 || ctx.state === 'wrong') return '';
    // (two-step card decision 4 amended, lead ruling 2026-11-14 GUIDED-MODEL-ALONE: the bar is drawn on the Opener, the Scripted
    // Model and the chart; the Guided page - its Model and its tries, `ctx.guided` set by the Guided role - drops it, a scaffold
    // fade, so the Model and a try share the page)
    const teach = !isTwin(ctx) && Number(ctx.scaffoldLevel) >= 2 && !ctx.guided;
    if (!p.bar2 && !teach) return '';
    const put = filled(ctx) && !isTwin(ctx);
    // (the room the cell gives it: a two-step cell is full width - its inner width less the story's left inset)
    const maxW = 186 / Math.max(1, Number(ctx.columns || 1)) - 15;
    return twoStepBar(ctx, { steps: p.steps, show: put, ink: put ? inkOf(ctx) : null, maxW });
}

/**
 * The hidden middle question (P-WP-11 v1, two-step card decision 6): "How many stickers are in the bags?" under Step 1,
 * on the teaching cells only (scaffold level >= 2: Model and Guided) - a hint that fades: never at level 0 or 1 (a test,
 * a practice page) and never on the screen; marked `data-ws-hint="fade"` so a host that hides hints drops it.
 */
function midQuestion(p, ctx, wMm = 50, k = 0, minLines = 0) {
    // (GUIDED-NO-MID, lead 2026-11-20: the Guided page - its Model and its tries, `ctx.guided` - drops it with the bar, so the Model
    // and its first try share page 1 at M; it stays on the Opener, the Scripted Model and the lesson chart)
    if (!p || !p.mid || isTwin(ctx) || ctx.guided || !(Number(ctx.scaffoldLevel) >= 2)) return '';
    // (Step 2's line is the story's own question, so both step columns carry a question line and stand level, P-WP-11)
    const t = k === 0 ? p.mid : String(p.lines[p.lines.length - 1] || '');
    return `<div class="mq-wwmid" data-ws-hint="fade" style="max-width:${L(ctx, Math.max(56, wMm))};font-size:${P(ctx, zonePt(ctx))};font-weight:400;line-height:1.25;${minLines ? `min-height:${minLines * 1.25}em;` : ''}">${esc(t)}</div>`;
}

/** The cell body (everything but a pool caption). */
function renderWork(p, ctx) {
    if (!p || !Array.isArray(p.steps) || !p.steps.length) return '';
    if (p.layout === 'choose' && Array.isArray(p.choices) && p.choices.length === 4) return chooseLayout(p, ctx);
    if (p.layout === 'bar' && p.bar && p.steps.length === 1 && !isTwin(ctx)) return barLayout(p, ctx);
    if (p.layout === 'frames') return framesLayout(p, ctx);
    if (p.layout === 'sentence' && p.steps.length === 1 && (p.steps[0].op === '+' || p.steps[0].op === '-')) return sentenceLayout(p, ctx);
    const twin = isTwin(ctx);
    // A cell in a 2- or 3-column grid (and the screen twin) stacks its zones: story, sign
    // row, columns, answer. A full-width cell puts the answer beside the columns, so a page
    // at L still holds two or three stories (the page measures which fits, DN-10).
    const narrow = twin || Number(ctx.columns || 1) >= 2;
    const put = filled(ctx);
    const sh = shownSteps(p, ctx);
    const two = p.steps.length > 1;
    const inRow = p.inRow !== false;
    const lastI = p.steps.length - 1;
    // NEUTRAL FRAME (`p.neutral`, a story that chooses between × and ÷): the work is one
    // equation row of equal boxes, [ ] ( ) [ ] = [ ], so neither the frame (a ÷ bracket, a
    // partial-product row) nor the box counts give the sign away (wave 1 lane D, critic
    // 2026-10-03). The pupil writes the sign in the ring; the key fills it.
    if (p.neutral && !two) {
        const st = p.steps[0], s = sh.steps[0];
        const xy = (z) => (z.op === '/' ? [z.top, z.bottom] : [z.a, z.b]);
        const [ea, eb] = xy(st), [va, vb] = xy(s);
        const digits = Math.max(2, ...[st.top, st.bottom, p.ans].map((v) => digitsOf(v).length));
        const bx = boxMm(ctx), pt = digitPt(ctx);
        const w = Math.max(blankWidth(digits, sizeOf(ctx)), bx * 1.4);
        const nb = (id, v, e) => wbox(ctx, { id, value: put ? String(v) : '', expect: String(e), w, h: bx + 1, pt, kind: 'number' });
        const ring = wbox(ctx, { id: 'w0-sign', value: put ? GLYPH[sh.picks[0]] : '', expect: GLYPH[st.op], w: bx, h: bx, pt, kind: 'sign', round: true });
        const glyph = (g) => `<span aria-hidden="true" style="align-self:center;font-size:${P(ctx, pt)};font-weight:700;line-height:1;">${g}</span>`;
        const eq = `<span class="mq-wwcols mq-wwneutral" role="group" aria-label="number sentence" style="display:inline-flex;align-items:center;gap:${L(ctx, 2)};">${nb('w0-a', va, ea)}${ring}${nb('w0-b', vb, eb)}${glyph('=')}</span>`;
        const ansB = answerBlock(ctx, p, put ? sh.ans : '', put ? p.unit : '', false, eq);
        return `<div class="mq-ww" data-ww-ops="${st.op}" style="width:100%;box-sizing:border-box;color:${INK};font-family:'Andika','Open Sans',sans-serif;padding-left:${twin ? '0' : KO(ctx, narrow ? 2.5 : 5)};">`
            + `<div style="display:flex;flex-direction:column;align-items:stretch;">${storyHTML(ctx, p, true)}</div>`
            + `<div style="display:flex;flex-direction:column;align-items:${twin ? 'center' : 'flex-start'};gap:${L(ctx, 2.5)};margin-top:${L(ctx, 2)};">${p.signRow === false ? '' : signRow(ctx, st.op, put ? sh.picks[0] : null, 0)}${ansB}</div></div>`;
    }
    // `signRow: false` (a story on a pool page, critic r4 D-C): the column frame's sign box is the
    // ONE place the sign is answered, so no + − × ÷ row to circle as well (H8).
    const noSigns = p.signs === false || p.signRow === false;
    const unitHere = inRow ? unitBlock(ctx, p, put ? p.unit : '', p.steps[lastI].op === '/') : '';
    // The hidden middle question (P-WP-11 v1, two-step card decision 6) under the Step 1 caption: a HINT, printed on the
    // teaching cells only (scaffold level >= 2: Model, Guided) - never on practice, a test (level 0) or the screen.
    // (STEP-ALIGN, lead 2026-11-14: two fact-sentence steps stand on one row - the blocks top-align and the question lines over them
    // share one width and a two-line height, so both sign rows and both sentences sit on the same lines)
    // (critic r2 F1b: EVERY two-step row top-aligns - a column step beside a sentence step too - so both question lines share the height)
    const midW = two ? Math.max(...p.steps.map((st) => blockWidthMm(ctx, st, p))) : 0;
    const midQ = (i) => (two ? midQuestion(p, ctx, midW, i, 2) : '');
    const blocks = p.steps.map((st, i) => stepBlock(ctx, st, sh.steps[i], put ? sh.picks[i] : null, i, two ? `Step ${i + 1}` : '', p, i === lastI ? unitHere : '', noSigns, midQ(i))).join('');
    const answer = inRow ? '' : answerBlock(ctx, p, put ? sh.ans : '', put ? p.unit : '');
    // In a column cell a separate "Answer:" block stands BESIDE a narrow stack; a wider stack
    // (or a two-step story) makes the cell a full-width one (see fullW below).
    const cols = Math.max(1, Number(ctx.columns || 1));
    const innerW = 186 / cols - (cols > 1 ? 9 : 10);
    const beside = (p.unit ? { S: 22, M: 25, L: 28 }[sizeOf(ctx)] : 0) + 3;
    const side = !twin && narrow && !two && blockWidthMm(ctx, p.steps[0], p) + (inRow ? beside : 5 + { S: 20, M: 22, L: 24 }[sizeOf(ctx)]) <= innerW;
    // (`storyOnly` / `noStory`: Reason It prints a column story ONCE over its A and B panels, each panel the work only -
    // lf-roles, word-stories critic r1 F2: the story twice in two half-width panels ran the work out of the cell)
    if (p.storyOnly) return `<div class="mq-ww" data-read style="width:100%;box-sizing:border-box;color:${INK};font-family:'Andika','Open Sans',sans-serif;padding-left:${KO(ctx, 2.5)};">${storyHTML(ctx, p, true)}</div>`;
    // The two-step bar model (two-step card 2026-11-13, WDS 18.1): drawn above the two step columns on
    // the teaching cells (scaffold level >= 2: model, guided, the lesson chart) and on a practice page
    // with the `wpBar` option (`p.bar2`). Schematic (graphics/two-step-bar.js), one `?` per bar.
    const ts2 = two ? twoStepBarFor(p, ctx) : '';
    const head = `<div style="display:flex;gap:${L(ctx, 4)};align-items:flex-start;${narrow ? 'flex-direction:column;align-items:stretch;' : ''}">${p.noStory ? '' : storyHTML(ctx, p, narrow)}${p.kb ? keywordBank(ctx) : ''}</div>`
        + pictureRow(ctx, p.pic) + (p.bar ? barModel(ctx, p) : '') + ts2;
    // A FULL-WIDTH cell whose work is narrow reads left to right: the story with its sign row
    // under it on the left, the columns and the answer on the right. The page then holds three
    // stories at L (the word-problem role's 12.1 ceiling) with no half-empty right side (H13).
    const workW = blockWidthMm(ctx, p.steps[0], p) + (inRow ? beside : 44);
    if (!twin && !narrow && !two && !p.kb && workW <= 88) {
        const grid = stepBlock(ctx, p.steps[0], sh.steps[0], put ? sh.picks[0] : null, 0, '', p, unitHere, true);
        const left = `<div style="flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:${L(ctx, 2)};">${head}${noSigns ? '' : signRow(ctx, p.steps[0].op, put ? sh.picks[0] : null, 0)}</div>`;
        const right = `<div style="flex:none;display:flex;align-items:flex-end;gap:${L(ctx, 5)};">${grid}${answer ? answerBlock(ctx, p, put ? sh.ans : '', put ? p.unit : '', true) : ''}</div>`;
        return `<div class="mq-ww" data-ww-ops="${p.steps[0].op}" style="width:100%;box-sizing:border-box;color:${INK};font-family:'Andika','Open Sans',sans-serif;padding-left:${KO(ctx, 5)};display:flex;gap:${L(ctx, 6)};align-items:flex-start;">${left}${right}</div>`;
    }
    const body = side
        ? `<div style="display:flex;align-items:flex-start;gap:${L(ctx, 5)};margin-top:${L(ctx, 1.2)};">${blocks}${answer ? answerBlock(ctx, p, put ? sh.ans : '', put ? p.unit : '', true) : ''}</div>`
        : narrow
        ? `<div style="display:flex;flex-direction:column;align-items:${twin ? 'center' : 'flex-start'};gap:${L(ctx, 3)};margin-top:${L(ctx, 3)};">${two ? `<div style="display:flex;flex-wrap:wrap;gap:${L(ctx, 6)};justify-content:${twin ? 'center' : 'flex-start'};">${blocks}</div>` : blocks}${answer}</div>`
        // (lf-algebra r13, precritic two-step r12 EB-SIDE 31-38 %: a full-width two-step cell's two step columns are 107-126 mm of a
        // 185 mm interior; left-packed they left one 57-70 mm band on the right. Centred under the story, the space splits into
        // two 30-39 mm margins, each under the H13 30 % - the steps still read Step 1 then Step 2, left to right.)
        // (critic r2 F5: two steps sit in a fit-content box centred in the cell - side by side it is centred; when Step 2 must wrap
        // the box takes the full width and both steps start at its one left edge, so the = signs and answers stand in one column)
        : two && !answer
        ? `<div style="display:flex;justify-content:center;margin-top:${L(ctx, p.factDiv || p.steps[0].op === "*" ? 1 : 3)};"><div style="width:fit-content;max-width:100%;display:flex;flex-wrap:wrap;align-items:flex-start;gap:${L(ctx, 3)} ${L(ctx, 8)};">${blocks}</div></div>`
        : `<div style="display:flex;align-items:${two ? 'flex-start' : 'flex-end'};gap:${L(ctx, 8)};${two ? `flex-wrap:wrap;row-gap:${L(ctx, 3)};` : ''}margin-top:${L(ctx, p.factDiv || (two && p.steps[0].op === "*") ? 1 : 3)};">${blocks}${answer ? `<div style="margin-left:auto;padding-right:${L(ctx, 4)};">${answer}</div>` : ''}</div>`;
    // A column cell that cannot hold its answer beside the work (a wide stack, two steps) is a
    // FULL-WIDTH item: it keeps its full-width layout's width, so the page's measurement reads
    // it as not fitting the column and prints it in the full-width group at the bottom
    // (practice.js splitWide) instead of a tall, half-empty column cell (RUBRIC H13).
    const fullW = !twin && narrow && !side ? `min-width:${L(ctx, 120)};` : '';
    return `<div class="mq-ww" data-ww-ops="${p.steps.map((s) => s.op).join(' ')}" style="width:100%;${fullW}box-sizing:border-box;color:${INK};font-family:'Andika','Open Sans',sans-serif;padding-left:${twin ? '0' : KO(ctx, narrow ? 2.5 : 5)};">${head}${body}</div>`;
}

/**
 * CL-40 label keep-out: a left inset that never puts the first line inside the label square + 1 mm.
 * The cell publishes `--ws-koin` (the tab's real width + 1 mm, less the cell padding) when it carries
 * a tab or letter (sheet-kit.css); without a label it is 0 and the template's own inset stands.
 * (a cell drawn with `ctx.noTab`, the Guided page's, has no label at all: no inset - k2kit.js tabGutter)
 */
const KO = (ctx, mm) => (ctx.noTab ? '0mm' : `max(${L(ctx, mm)}, var(--ws-koin, 0mm))`);

const WW_DEF = {
    render(p, ctx) {
        const html = renderWork(p, ctx);
        // `caption` (a story dealt onto a pool page whose one instruction is "Solve."): the
        // story's own instruction line, in the cell (as parity.js does; critic r3 D5).
        if (!html || !p.caption) return html;
        // On paper the verb sits BESIDE the sign row it names ("Circle the sign:" + − × ÷), so the
        // cell gains no height and the page keeps its count; elsewhere it is a line on top.
        if (!isTwin(ctx) && html.includes('class="mq-wwsigns"')) {
            return html.replace(/(<div class="mq-wwsigns"[^>]*style=")([^"]*)(">)/, (m, a, st, c) => `${a}${st}align-items:center;${c}<span class="mq-wwcap" style="font-size:${P(ctx, zonePt(ctx))};font-weight:700;line-height:1.2;white-space:nowrap;">Circle the sign:</span>`);
        }
        return `<div class="mq-wwcap" style="font-family:'Andika','Open Sans',sans-serif;color:${INK};font-size:${P(ctx, zonePt(ctx))};font-weight:700;line-height:1.2;margin-bottom:${L(ctx, 1)};padding-left:${isTwin(ctx) ? '0' : KO(ctx, 2.5)};${isTwin(ctx) ? 'text-align:center;' : ''}">${esc(String((isTwin(ctx) && p.captionScreen) || p.caption))}</div>${html}`;
    },
    answerKey(p) {
        // (`layout: 'choose'`, msChoose: the key checks the right row - its label, with the number it names)
        if (p.layout === 'choose' && Array.isArray(p.choices) && p.choices.length === 4) {
            const lab = chooseLabels(p)[p.correct];
            return { value: p.ans, display: lab, slots: { answer: { value: lab, graded: true, accept: [String(p.ans)] } } };
        }
        const slots = { answer: { value: String(p.ans), graded: true, accept: [Number(p.ans).toLocaleString('en-US')] } };
        // the answer row's digit boxes (the one answer place when the answer is the row's result)
        if (p.inRow !== false && p.layout !== 'bar' && p.layout !== 'frames' && p.layout !== 'sentence' && Array.isArray(p.steps) && p.steps.length) {
            const st = p.steps[p.steps.length - 1];
            const T = factHere(p, st) ? factAnsT(st) : st.op === '/' ? digitsOf(st.top).length : columnRows(st, p.tracks).T;
            const d = String(p.ans).padStart(T, ' ');
            for (let i = 0; i < T; i++) slots[`ans-${i}`] = { value: d[i] === ' ' ? '' : d[i], graded: d[i] !== ' ' };
        }
        // (`layout: 'frames'`: each step's number sentence - lesson 7; the last result box is the answer)
        if (p.layout === 'frames' && Array.isArray(p.steps)) {
            const lastI = p.steps.length - 1;
            p.steps.forEach((st, i) => {
                if (p.letter && i > 0) { slots[`fr${i}-b`] = { value: String(st.bottom), graded: false }; return; }
                slots[`fr${i}-a`] = { value: String(st.op === '*' ? st.a : st.top), graded: false };
                slots[`fr${i}-b`] = { value: String(st.op === '*' ? st.b : st.bottom), graded: false };
                if (i !== lastI && !p.letter) slots[`fr${i}-r`] = { value: String(st.op === '/' ? st.q : st.ans), graded: false };
            });
            if (p.letter && p.steps.length === 2) {
                // the equation: ONE graded answer (decision 7), its parts written in its boxes and circles
                const [s1, s2] = p.steps;
                const brk = (s1.op === '+' || s1.op === '-') && (s2.op === '*' || s2.op === '/');
                const x = (st) => (st.op === '*' ? st.a : st.top), y = (st) => (st.op === '*' ? st.b : st.bottom);
                const eq = `${brk ? '(' : ''}${x(s1)} ${GLYPH[s1.op]} ${y(s1)}${brk ? ')' : ''} ${GLYPH[s2.op]} ${s2.bottom} = n`;
                // (lf-hosts 2026-11-13, PROBLEM_TYPES "any equivalent answer is accepted" / PAGE_TYPES word problems "commutative equations are accepted": the Step 1
                // numbers turned around when Step 1 adds or multiplies - 9 × 5 + 13 = n for 5 × 9 + 13 = n - is the same
                // equation; the boxes fix every other place. Paper and screen read this one list.)
                const turn = (s1.op === '+' || s1.op === '*') && String(x(s1)) !== String(y(s1))
                    ? [`${brk ? '(' : ''}${y(s1)}${GLYPH[s1.op]}${x(s1)}${brk ? ')' : ''}${GLYPH[s2.op]}${s2.bottom}=n`] : [];
                slots.equation = { value: eq, graded: true, accept: [eq.replace(/\s+/g, ''), ...turn] };
            }
            if (p.check) {
                const c = p.check;
                Object.assign(slots, { 'es-a': { value: String(c.a), graded: false }, 'es-b': { value: String(c.b), graded: false }, 'es-r': { value: String(c.est), graded: true }, 'es-op0': { value: GLYPH[p.steps[0].op], graded: false } });
                if (p.steps.length > 1) Object.assign(slots, { 'es-c': { value: String(c.c), graded: false }, 'es-op1': { value: GLYPH[p.steps[1].op], graded: false } });
            }
        }
        // (`layout: 'sentence'`: the number sentence's two numbers; its last box is the answer, the unit printed)
        if (p.layout === 'sentence' && Array.isArray(p.steps) && p.steps.length === 1) {
            const st = p.steps[0];
            slots['fr0-a'] = { value: String(st.top), graded: false };
            slots['fr0-b'] = { value: String(st.bottom), graded: false };
        }
        if (p.unit && p.layout !== 'bar' && p.layout !== 'frames' && p.layout !== 'sentence') slots['answer-label'] = { value: p.unit, graded: false };
        (p.steps || []).forEach((s, i) => { slots[`op${i}`] = { value: GLYPH[s.op], graded: false }; });
        // (the printed label is the plural; the key's spoken line says "1 stamp")
        const unitSaid = Number(p.ans) === 1 && p.unitOne ? p.unitOne : p.unit;
        return { value: p.ans, display: p.unit ? `${Number(p.ans).toLocaleString('en-US')} ${unitSaid}` : String(p.ans), slots };
    },
    // Measured: a story of small numbers stands in 2 columns; one whose columns are wider than a
    // 2-column cell is measured to one and goes in the full-width group (practice.js splitWide).
    // The sentence layout (stories within 20) is answered IN PLACE - the pupil writes in the boxes, the cell holds no
    // working space - so its rows are packed to the measured height (`denseRoom` 1) and never stretched far past it
    // (`inPlace`, layout.js IN_PLACE_FILL): critic r1 F1, a 41 mm story in a 57 mm cell (H13, 37 %).
    footprint(p) {
        const fp = { wMm: 93, hMm: null, measure: true, factLike: false, maxCols: 2, restacks: true };
        return p && p.layout === 'sentence' ? Object.assign(fp, { denseRoom: 1, inPlace: true }) : fp;
    },
    inputs(p) {
        const out = [{ id: 'answer', kind: 'number', shape: 'box', graded: true, order: 0, inputmode: 'numeric', scopes: ['full', 'answer-only'] }];
        if (p && p.unit && p.layout !== 'sentence') out.push({ id: 'answer-label', kind: 'unit', shape: 'line', graded: false, order: 1, scopes: ['full'] });
        return out;
    },
    layout() { return { card: 'card-wide-visual', checker: 'value' }; },
};
register(WW_TEMPLATE, WW_DEF);

/* ============================================================== screen grading of the two-step parts */
// (lane lf-hosts 2026-11-13, two-step card decisions 7 / 8: on paper the letter equation and the estimate are graded answers
// of their own - the key's `equation` and `es-r` slots. The screen grades them the SAME way: the host composes the cell's
// answer and each graded part into one value, "58 | equation: 5×9+13=n" / "58 | es-r: 60", and the verdict is the paper
// key's own gradeSlots on that value, so screen and paper accept exactly the same forms.)

/** The graded parts beyond the answer that a word-work payload's screen twin carries ([] for none). */
export function wordWorkGradedParts(p) {
    if (!p || p.layout !== 'frames' || !Array.isArray(p.steps)) return [];
    const out = [];
    if (p.letter && p.steps.length === 2) out.push('equation');
    if (p.check) out.push('es-r');
    return out;
}
/** {answer, <part>: value} from a composed screen value ("58 | equation: 5×9+13=n"). Pure. */
export function wordWorkScreenValues(value) {
    const s = String(value == null ? '' : value);
    const cut = s.split(/\s*\|\s*(?=[\w-]+:)/);
    const out = { answer: String(cut[0] || '').trim() };
    for (const seg of cut.slice(1)) { const m = /^([\w-]+):\s*([\s\S]*)$/.exec(seg); if (m) out[m[1]] = m[2].replace(/\s+/g, ''); }
    return out;
}
/** Every graded place of the item filled (the answer and each part's boxes). Pure. */
export function wordWorkFilled(value, p) {
    const v = wordWorkScreenValues(value);
    return !!v.answer && wordWorkGradedParts(p).every((id) => !!v[id] && !/[?_]/.test(v[id]));
}
/** The screen verdict of a word-work item with graded parts: the PAPER key's gradeSlots on the composed value; null when
 *  the item has no graded part beyond the answer (the host's own number check stands). Pure. */
export function wordWorkVerdict(value, p) {
    if (!wordWorkGradedParts(p).length) return null;
    return gradeSlots(WW_DEF.answerKey(p), wordWorkScreenValues(value)).correct;
}
/** The paper key's verdict on a pupil's written values ({answer, equation, 'es-r'}): the same function the screen uses. */
export function wordWorkKeyVerdict(values, p) { return gradeSlots(WW_DEF.answerKey(p), values || {}); }

/* ============================================================== screen twin */

/** The screen twin of a word-work cell (`q.visual`): the host's input takes the answer box. */
export function wordWorkTwin(renderCellFn, payload) {
    const html = renderCellFn({ cell: { template: WW_TEMPLATE, payload, v: 1 } }, { mode: 'print', size: 'L', look: 'ican', state: 'blank', options: { twin: true } });
    return `<div class="k2-twin mq-wwtwin" data-mq-template="${WW_TEMPLATE}" style="text-align:center;color:${INK};">${html}</div>`;
}
