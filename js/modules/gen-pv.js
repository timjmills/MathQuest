// gen-pv.js — P9: place value, rounding and estimation (design/research/place-value-rounding.md, §19.4 steps 2-8)
//
// The rewritten generators for the family's worst pages. gen-algebraic.js's rounding and place
// value dispatchers hand these ids here first; everything this file does not claim falls
// through to the older branches there.
//
// WHAT THE REWRITE FIXES, and the rule each fix answers to:
//   * TYPES ARE DEALT, NOT ROLLED (§2.2, ruling 2). No `Math.random() < p` picks a cell type any
//     more. The real items that hid behind those gates are option values ("circle every number
//     that rounds to N" is `response: circle-all`, its own step); the ones that were a different
//     skill left (placing a number on a line is RN-2's new id, "click all numbers 10 more than
//     57" had nothing to select). What a page varies is dealt round-robin off state.itemIndex.
//   * THE BAND BINDS (owner ruling of 2026-09-25, superseding §2.1). The skill's own `band` SETS
//     the working range and the place sets a floor under it (pvBand); Max Number lowers it only
//     when the teacher explicitly set Max Number below it (pvCap — the app default 100 is "not
//     chosen"). Round-3 direction: a stand-alone skill OWNS its numbers — its band is its range
//     whatever Max Number says, and it is never refused. Only a member of a mixed review is capped
//     by the review's Max Number, and left out when that cannot host its place (q.refused;
//     generateQuestionFor() returns null).
//   * SUPPORT IS AN OPTION. The place-value chart / bare numeral (identify, value), the hundreds
//     chart / number line (more / less) and the number line between the bins (round_sort_*) are
//     drawn by pv-support-cell.js, on screen (q.visual) and in print (the `pv-support` template).
//   * THE ANSWER IS NOT IN THE ITEM (§17 answer-in-item, Q-8). No place strip with the target
//     picked out, no "5 x 10 = ?", no midpoint label, no plotted dot, no bars with the distances
//     written on them, no more / less cross printing the neighbours, no hint holding the answer.
//   * EDGE CASES ARE CONTENT (§2.3). A seeded page of six carries a halfway number and a number
//     that rounds up across a place; the disks deal a 9 in a zone.
//   * THE ZERO PLACE (§2.4, owner ruling 4). Framed expanded form has one box per place and the
//     key writes the zero part: 300 + 0 + 5.
//   * THE DISK CELL (§13.4, owner ruling 3). Read to 9,999, draw to 999, every zone sized to nine
//     disks (the `pv` template, js/modules/sheet/cells/pv.js).
//
// Every item carries `q.pv`, a plain description of what was dealt, which the content gate
// (tests/scripts/ws-content-audit.cjs, family `pv`) recomputes independently, and `q.cell`, the
// sheet-kit `pv` template's payload, which the printed sheet and its facsimile key draw (the
// screen hosts draw `q.visual`, made from the same drawings). Randomness is Math.random, which
// generateQuestionFor() seeds, so a seed reprints the same page.

import { chartSentence } from './chart-giveaway.js';
import { state } from './state.js';
import { randInt, shuffle } from './utils.js';
import { dealIndex, freshDeal, onNewPage } from './page-deal.js';
import { normalizeOptions, pvRefusal, pvRoundPlace, pvCap, pvBand, ROUND_NL, levelsAt, levelIndexAt } from './skill-options.js';
import { diskMatSVG, numeralTracksHTML, roundingLineSVG } from './sheet/index.js';
import { plainNumeralHTML, placeChartHTML, hundredsRowsHTML, hundredsWindow, pvLineSVG, moreLessLine, stripHTML, shiftChartHTML, roundingTableHTML } from './pv-support-cell.js';
import { pvRoundingErrors } from './sheet/providers/pv.js';

const PLACE_WORD = { 1: 'ones', 10: 'tens', 100: 'hundreds', 1000: 'thousands', 10000: 'ten thousands', 100000: 'hundred thousands', 1000000: 'millions' };
const PLACE_ONE = { 1: 'one', 10: 'ten', 100: 'hundred', 1000: 'thousand', 10000: 'ten thousand', 100000: 'hundred thousand', 1000000: 'million' };
const fmt = (n) => Number(n).toLocaleString('en-US', { maximumFractionDigits: 6 });
const SCREEN_PX_PER_MM = 3.2;

/* --------------------------------------------------------------------------- dealing */

// The item's position on its page. The print pipeline and the audit pass the KEPT index; live
// play has none and falls back to its own cursor. Fixed once per question (see gen-counting.js
// _kBeginItem for why a per-deal cursor goes wrong).
let _liveCursor = -1;
// (lf-placevalue compare r2, critic r1 F4: live play has no item seed, and a fixed `run` of 0 put the compare "=" item on
// item 1 of EVERY session - card, worksheet and quiz all opened on "897 = 897". The live mixing turns on a value drawn
// once per session, so no dealt case has a fixed live position; a seeded page still reprints the same.)
const _liveRun = randInt(0, 9972);
let _at = 0;
// (lf-placevalue compare r4, critic r2 N7: a host that deals a numbered set live - the quiz builder - names the item's place in
// its set (`state.setPosition`), so its item 1 is item 1 here too; live play with no set keeps its own cursor)
function beginItem() { _at = Number.isFinite(state.itemIndex) ? state.itemIndex : Number.isFinite(state.setPosition) ? state.setPosition : ++_liveCursor; }
const slot = (n) => ((_at % n) + n) % n;
/**
 * The order of 0 .. L-1 for the current block of L items: each block takes every value once, the
 * order changes from block to block (a fixed mixing, no Math.random, so a seed reprints a page).
 */
function blockOrder(L) {
    const block = Math.floor(_at / Math.max(1, L));
    // L10 (lessons r3): the order also turns on the PAGE's seed (the item's seed less its index),
    // so a page holding one block - two place-value items on a Mixed page - does not ask tens then
    // ones on every sheet. Live play has no seed and keeps the fixed mixing.
    const run = Number.isFinite(state.itemSeed) ? (((state.itemSeed - _at) % 9973) + 9973) % 9973 : _liveRun;
    const key = (i) => ((i + 1) * 7919 + (block + 3 + run) * 104729 + (i + 1) * (block + 5 + run) * 31) % 257;
    return Array.from({ length: L }, (_, i) => i).sort((a, b) => key(a) - key(b) || a - b);
}

/**
 * The `turn`-th number of a page that deals 1 to 9, each once before any comes back, in no counting order: three items in a
 * row never go 4, 5, 6 (or 6, 5, 4), within a round or from one round to the next.
 */
function oneDigit(turn) {
    const t = Math.max(0, turn), block = Math.floor(t / 9);
    let s = ((Number.isFinite(state.itemSeed) ? state.itemSeed - _at : _liveRun) * 2654435761 + (block + 1) * 40503) >>> 0;
    const rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
    const near = (a, b) => Math.abs(a - b) === 1;
    for (;;) {
        const o = [1, 2, 3, 4, 5, 6, 7, 8, 9];
        for (let i = 8; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
        if (near(o[0], o[1]) || near(o[7], o[8]) || o.some((v, i) => i > 1 && near(v, o[i - 1]) && v - o[i - 1] === o[i - 1] - o[i - 2])) continue;
        return o[t % 9];
    }
}

function optsOf(cat, skill) {
    // A mixed parent's options (only `level`) never name a member's own options, so the member's
    // stand-alone defaults fill in (ruling R2).
    return normalizeOptions(cat, skill, state.skillOptions);
}

/**
 * The digit span a band allows: "to 100" is the two-digit numbers (so band 99 / Max Number 100
 * really deals 2-digit items, §17 pv-band), "to 999" the three-digit ones, "to 50" 10-50.
 */
function digitSpan(cap) {
    const c = Math.max(1, Math.floor(cap));
    const d = String(c).length;
    const lo = 10 ** (d - 1);
    if (c === lo && d > 1) return [10 ** (d - 2), lo - 1];
    return [lo, c];
}

/**
 * True while this skill is dealt as a member of a mixed review (state.skill is the review's id).
 * The review has no band of its own, so its Max Number caps every member (pvCap `strict`).
 */
const inReview = (skill) => !!state.skill && state.skill !== skill && /(^mixed|_all$|_mixed$)/.test(String(state.skill));

/** The biggest number this skill deals: its band (or `fallback`), floored by its place, capped by pvCap. */
function capOf(cat, skill, o, fallback) {
    // A stand-alone skill OWNS its numbers (round-3 direction): its band option (floored by its
    // place) is its range on every surface — print, worksheet, quiz and card — whatever Max Number
    // says ("Round to the nearest 1,000" printed blank pages at Max Number 1,000). Only a member
    // of a mixed review, which has no band of its own, is capped by the review's Max Number.
    return inReview(skill) ? pvCap(pvBand(cat, skill, o, fallback), state.range, true) : pvBand(cat, skill, o, fallback);
}
/** A number bound read off Max Number: the review's cap for a review member, else the bound itself. */
const rangeCap = (skill, v) => (inReview(skill) ? pvCap(v, state.range, true) : v);

function refuse(q, cat, skill, o) {
    const msg = pvRefusal(cat, skill, state.range, o, inReview(skill));
    if (!msg) return false;
    q.refused = msg;
    q.text = msg;
    q.printText = '';
    q.ans = '';
    q.answerType = 'text';
    q.options = [];
    q.visual = '';
    q.hint = 'Ask your teacher to raise Max Number.';
    return true;
}

/** A number of `nd` digits whose non-leading digits are 1-9, with a zero forced into one of them. */
function digitsNumber(nd, { zero = false, nine = false } = {}) {
    const ds = [randInt(1, 9)];
    for (let i = 1; i < nd; i++) ds.push(randInt(1, 9));
    if (nine && nd >= 1) ds[randInt(0, nd - 1)] = 9;
    if (zero && nd >= 2) ds[randInt(1, nd - 1)] = 0;
    return ds;
}
const fromDigits = (ds) => ds.reduce((a, d) => a * 10 + d, 0);

/** A number in [lo, hi] with every digit non-zero (unless asked) and no digit repeated at `place`. */
function spanNumber(lo, hi, opt = {}) {
    const nd = String(hi).length;
    for (let t = 0; t < 60; t++) {
        const n = fromDigits(digitsNumber(String(lo).length === nd ? nd : randInt(String(lo).length, nd), opt));
        if (n >= lo && n <= hi) return n;
    }
    // A span too narrow for the digit rule (e.g. 10-20): any number in it.
    return randInt(lo, hi);
}

/* --------------------------------------------------------------------------- print payload */

// The kit cell (SCC-Q3: plain data). `keyValue` is what the facsimile key writes in the slot.
function setCell(q, payload) {
    q.cell = { template: 'pv', v: 1, payload: { keyValue: q.ans, ...payload } };
    q.printFormat = 'pv-cell';
}

/* =========================================================================== PLACE VALUE */

const PV_ALL_PLACES = [1, 10, 100, 1000, 10000, 100000];
const idxOf = (place, len) => len - 1 - Math.round(Math.log10(place));
const plural = (word, d) => (d === 1 ? word.replace(/s$/, '') : word);

/**
 * An inline-blanks item for the screen (one input per ___, left to right, SP one input per slot).
 * `sets` are the accepted answer rows; the first is the key.
 */
function inlineBlanks(q, text, sets, widths) {
    q.text = text;
    q.answerType = 'inline-blanks';
    q.inlineBlanksData = { acceptedSets: sets.map(r => r.map(String)), cellWidths: widths || sets[0].map(v => Math.max(2, String(v).length + 1)) };
    q.keyParts = sets[0].map(String);
    q.options = [];
}

function genPlace(q, skill, o) {
    const cap = capOf('placevalue', skill, o, 999);
    let [lo, hi] = digitSpan(cap);
    let nd = String(hi).length;
    const bandPlaces = Array.from({ length: nd }, (_, i) => 10 ** i);
    // The ticked places. Every place ticked (or none) means "every place the number has", so the
    // band alone decides. A narrower tick is honoured exactly: a place the band's numbers do not
    // have makes THAT item's number just long enough to have it, unless an explicitly lowered Max
    // Number forbids it, when the place is dropped (the tick cannot be honoured, the page is not
    // emptied).
    let ticked = [];
    if (skill === 'identify' && Array.isArray(o.places)) {
        const t = o.places.map(Number).filter(p => PV_ALL_PLACES.includes(p));
        if (t.length && t.length < PV_ALL_PLACES.length) ticked = t.filter(p => p < 10 * hi || rangeCap(skill, p * 10 - 1) >= p);
    }
    if (!ticked.length) ticked = bandPlaces;
    // Every place once per block of items, but in a different order each block, so the answers
    // never run ones, tens, hundreds, ones, tens ... down the page (round-3 finding).
    // lf-placevalue r1 F13: item 0 of a page is the Model's item (scripted model, lesson anchor): it never asks the ones
    // place, the one case where the value IS the digit. Block 0's order swaps its first two places when ones leads, so
    // the block still asks every place once.
    const ord = blockOrder(ticked.length);
    if (_at < ticked.length && ticked[ord[0]] === 1 && ord.length > 1) [ord[0], ord[1]] = [ord[1], ord[0]];
    let place = ticked[ord[slot(ticked.length)]];
    if (place > hi) { lo = place; hi = place * 10 - 1; nd = String(hi).length; }
    // PN-7: the value of a zero, on about a third of items. A zero is never the leading digit, so
    // a leading place hands its zero to a lower place.
    const zeroAsk = skill === 'value' && !!o.zeroDigit && nd >= 2 && slot(3) === 1;
    if (zeroAsk && place >= 10 ** (nd - 1)) place = 10 ** (_at % (nd - 1));
    // PN-5: a repeated digit (747: which 7?), only when asked; otherwise the asked digit appears
    // once, so "the underlined digit" and "the 7" never mean two different digits.
    const repeat = skill === 'identify' && !!o.repeatDigit && nd >= 2;
    let n = 0;
    for (let t = 0; t < 160; t++) {
        n = spanNumber(lo, hi);
        if (n < place) continue;
        const s = String(n);
        const i = idxOf(place, s.length);
        if (zeroAsk) {
            if (i <= 0) continue;
            const ds = s.split(''); ds[i] = '0';
            const m = Number(ds.join(''));
            if (m >= lo && m <= hi) { n = m; break; }
            continue;
        }
        const dg = s[i];
        if (dg === '0') continue;
        const cnt = s.split('').filter(c => c === dg).length;
        if (repeat) {
            if (cnt >= 2) break;
            const others = [...Array(s.length).keys()].filter(j => j !== i);
            const ds = s.split(''); ds[others[randInt(0, others.length - 1)]] = dg;
            const m = Number(ds.join(''));
            if (m >= lo && m <= hi && m >= place) { n = m; break; }
            continue;
        }
        if (cnt === 1) break;
    }
    const s = String(n);
    const digit = Number(s[idxOf(place, s.length)]);
    // Place-value support (a separate control, P-1): the chart names every place, the letters
    // (the `pv` template's own numeral) remind, and "none" leaves the digit's position to read.
    const support = o.support === 'chart' || o.support === 'none' ? o.support : 'labels';
    const drawNumeral = (opt) => support === 'chart' ? placeChartHTML(n, opt)
        : support === 'none' ? plainNumeralHTML(n, opt) : numeralTracksHTML(n, opt);
    // (screen only - print draws q.cell: the numeral at the host's digit size, --mq-digit, the card / quiz floor 40-56 px and the
    // worksheet's 29 px; the fixed 1.9em drew it at 30 px everywhere - lead 15:35, ws-screen-ink-size TEXT-SIZE)
    const numeralVis = `<div style="text-align:center;">${drawNumeral({ underline: place, size: 'var(--mq-digit, 1.9em)' })}</div>`;
    q.visual = numeralVis;
    const readHint = support === 'chart' ? 'Read the place name above the underlined digit.'
        : support === 'none' ? 'Count the places from the right: ones, tens, hundreds, thousands.'
            : 'Read the letter above the underlined digit.';
    // lf-placevalue r1: the cell is answered in place (F1 `inPlace`: packed to its ink), and the letters it prints follow
    // the item's own support on every page role (F5, paper = screen: labels prints H T O, as the card does).
    const cellFor = (payload) => {
        const own = { inPlace: true, heads: support === 'labels', ...payload };
        if (support === 'labels') { setCell(q, own); return; }
        q.cell = { template: 'pv-support', v: 1, payload: { picture: support === 'chart' ? 'chart' : 'plain', n, place,
            base: { keyValue: q.ans, ...own, hideNumeral: true } } };
        q.printFormat = 'pv-cell';
    };
    if (skill === 'identify') {
        // lf-placevalue critic r2 N4 (H15): only the places the number has - a 2-digit number offers ones / tens, never
        // a dead "hundreds" (cell, bank and screen options all read this list).
        const allPlaces = Array.from({ length: nd }, (_, i) => 10 ** i);
        const words = allPlaces.map(p => PLACE_WORD[p]);
        q.ans = PLACE_WORD[place];
        q.hint = readHint;
        q.skillLabel = 'Name the Place';
        // F4 (owner 2026-10-10): the pupil also writes the value of the underlined digit ("Value ____"); the key
        // writes it, q.valueAns carries it for the hosts.
        const writeValue = o.writeValue !== false;
        const wv = writeValue ? { writeValue: true, value: digit * place } : {};
        if (writeValue) { q.valueAns = digit * place; q.printAnswer = `${PLACE_WORD[place]}, ${fmt(digit * place)}`; }
        if (o.response === 'bank') {
            // PN-4: the words move to a bank; the pupil copies one onto the line (a production
            // item on paper stays a typed word on screen, never a choice).
            q.text = writeValue ? 'Write the place. Write the value of the underlined digit.' : 'Write the place of the underlined digit.';
            q.printText = q.text;
            // critic r2 N2: the item names its library key, so the printed instruction follows the options
            q.instructionKey = writeValue ? 'place-write-value' : 'place-write';
            q.answerType = 'text';
            q.options = [];
            q.acceptedAnswers = [PLACE_WORD[place], PLACE_WORD[place].replace(/s$/, '')];
            q.wordBank = words.slice();
            q.placeTapBank = words.slice();   // owner ruling 2026-11-15: tapped on screen, never typed
            // the paper keeps its instruction (q.printText); the screen asks for the tap (the value is a paper-only box)
            q.text = 'Choose the place of the underlined digit.';
            q.visual = `${numeralVis}<div class="pv-bank" style="margin:8px auto 0;display:table;border:2px solid #000;border-radius:10px;`
                + `padding:4px 14px;font-weight:700;color:#000;">${words.join('&nbsp;&nbsp;&nbsp;')}</div>`;
            q.pv = { kind: 'place', n, place, digit, support, response: 'bank', repeat, writeValue };
            cellFor({ kind: 'place-bank', n, place, words, keyValue: q.ans, ...wv });
            return;
        }
        q.text = 'Which place is the underlined digit in?';
        q.printText = writeValue ? 'Circle the place. Write the value of the underlined digit.' : 'Circle the place of the underlined digit.';
        q.instructionKey = writeValue ? 'place-circle-value' : 'place-circle';
        q.answerType = 'multiple-choice';
        q.options = words;
        q.pv = { kind: 'place', n, place, digit, support, response: 'circle', repeat, writeValue };
        cellFor({ kind: 'place', n, place, words, ...wv });
        return;
    }
    if (skill === 'value' && o.form === 'times') { genTimesValue(q, o); return; }
    // owner bug fix 2026-11-15: unit form answered as the value ("Answer as: value") is one number box (600)
    const unitAsValue = o.form === 'unit' && o.answerAs === 'value';
    const form = (o.form === 'unit' && !unitAsValue) || o.form === 'notation' ? o.form : 'value';
    q.skillLabel = 'Value of a Digit';
    q.hint = `${readHint} That place tells you what the digit is worth.`;
    q.printText = 'Write what the underlined digit is worth.';
    q.pv = { kind: 'value', n, place, digit, support, form, zero: digit === 0 };
    if (unitAsValue) {
        q.pv.answerAs = 'value';
        q.sayText = `The ${digit} is worth ${fmt(digit * place)}.`;
        q.fullWorked = true;
    }
    if (form === 'value') {
        q.text = 'What is the underlined digit worth?';
        q.ans = digit * place;
        q.answerType = 'number';
        q.options = [];
        cellFor({ kind: 'value', n, place, frame: 'worth ____' });
        return;
    }
    // PN-8: the same value in unit form (7 hundreds) or expanded notation (7 x 100). Two slots.
    const word = PLACE_WORD[place];
    if (form === 'unit') {
        inlineBlanks(q, 'The underlined digit is worth ___ ___.', [[digit, word], [digit, plural(word, digit)], [digit, word.replace(/s$/, '')]], [2, 9]);
        q.ans = `${digit} ${plural(word, digit)}`;
        // F10 (L3, H16): both boxes one width, from the widest place word this number could ask, and labelled - the
        // second box's width no longer tells "tens" from "hundreds", and each box says what goes in it.
        const widest = Math.max(...Array.from({ length: String(n).length }, (_, i) => PLACE_WORD[10 ** i].length));
        // owner bug fix 2026-11-15 ("I don't want students typing hundreds"): the place is CHOSEN from a bank of the
        // number's own place words (ones ... its highest place), never typed. The bank is plural for 0 / 2+, singular for 1.
        const bank = Array.from({ length: String(n).length }, (_, i) => plural(PLACE_WORD[10 ** i], digit));
        q.placeBank = bank;
        q.screenInstr = 'What is the underlined digit worth? Type the number. Choose the place.';
        q.sayText = `The ${digit} is worth ${digit} ${plural(word, digit)}.`;
        q.fullWorked = true;
        cellFor({ kind: 'blanks', n, place, frame: 'worth ____ ____', keys: [digit, plural(word, digit)], keyValue: q.ans,
            slotChars: widest, slotLabels: ['how many', 'place'], oneLine: true, bank });
    } else {
        inlineBlanks(q, 'The underlined digit is worth ___ × ___.', [[digit, place]], [2, String(place).length + 2]);
        q.ans = `${digit} × ${fmt(place)}`;
        cellFor({ kind: 'blanks', n, place, frame: 'worth ____ × ____', keys: [digit, fmt(place)], keyValue: q.ans, oneLine: true });
    }
}

/**
 * 4.NBT.A.1 / 5.NBT.A.1 (build list value_ten_times; detailed lesson g4-nbt1-ten-times-value): the
 * SAME digit in two numbers, one place apart. The pupil writes what each is worth (`tenValues`, the
 * structural step) and rings how the first compares with the second: "10 times" or "one tenth of".
 * `tenDir` deals the first number's digit one place LEFT (times) or RIGHT (tenth) of the second's,
 * or both, alternating, so the top row never tells the answer. `tenPlain` deals the digit and zeros
 * (700 and 70, the standard's own example). Whole numbers here; the `pv-times` template and the
 * payload carry each row as a string with its place, so decimals (5.NBT.A.1) reuse both.
 */
export const TEN_REL = Object.freeze({ times: '10 times', tenth: 'one tenth of' });
// `tenChoice` four (lesson 6 r4, critic r2 D2): the board Check Question's four words, ONE fixed set for every item and
// direction, so the set never tells the answer ("100 times" is offered on a one-tenth item too).
export const TEN_CHOICES4 = Object.freeze([TEN_REL.times, TEN_REL.tenth, 'the same as', '100 times']);
function genTimesValue(q, o) {
    const cap = capOf('placevalue', 'value', o, 999);
    const nd = Math.max(2, String(digitSpan(cap)[1]).length);
    const hi = 10 ** nd - 1;
    const places = Array.from({ length: nd - 1 }, (_, i) => 10 ** (i + 1));
    const P = places[blockOrder(places.length)[slot(places.length)]];
    const dir = o.tenDir === 'times' || o.tenDir === 'tenth' ? o.tenDir : (Math.floor(_at / places.length) + slot(2)) % 2 ? 'tenth' : 'times';
    const story = o.tenTask === 'story';
    const values = o.tenValues !== false;
    const top = values && o.tenWrite === 'top';
    const four = !values && o.tenChoice === 'four';
    const plain = !!o.tenPlain || story;
    const d = randInt(1, 9);
    // A number holding `d` once, at place `pl`, its length between pl's and nd digits.
    const withDigit = (pl, avoid) => {
        const minLen = Math.max(2, String(pl).length);
        for (let t = 0; t < 200; t++) {
            const len = randInt(minLen, nd);
            const ds = Array.from({ length: len }, (_, i) => {
                const place = 10 ** (len - 1 - i);
                if (place === pl) return d;
                let v;
                do { v = randInt(i === 0 ? 1 : 0, 9); } while (v === d);
                return v;
            });
            const n = fromDigits(ds);
            if (n <= hi && n !== avoid) return n;
        }
        return d * pl;
    };
    const big = plain ? d * P : withDigit(P, -1);
    const small = plain ? d * (P / 10) : withDigit(P / 10, big);
    const va = d * P, vb = d * (P / 10);
    const first = dir === 'times' ? big : small;
    const second = dir === 'times' ? small : big;
    const v0 = dir === 'times' ? va : vb;
    const v1 = dir === 'times' ? vb : va;
    const rel = TEN_REL[dir];
    const F = fmt(first), S = fmt(second);
    q.skillLabel = 'Ten Times the Place to the Right';
    if (story) {
        // (`tenTask` story, 4.NBT.A.1's own example: 700 ÷ 70 = 10 - two amounts, the digit and zeros, the bigger first)
        const B = Math.max(first, second), Sm = Math.min(first, second);
        q.text = `Mia has ${fmt(B)} stickers. Leo has ${fmt(Sm)} sticker${Sm === 1 ? '' : 's'}. Look at the ${d} in each number. Mia has how many times as many?`;
        q.printText = q.text;
        q.storyText = q.text;
        inlineBlanks(q, `${q.text} ___ ÷ ___ = ___`, [[B, Sm, 10], [fmt(B), fmt(Sm), 10]], [String(B).length + 2, String(Sm).length + 2, 3]);
        q.ans = 10;
        q.hint = `Write ${fmt(B)} ÷ ${fmt(Sm)}. The ${d} moved one place: 10 times.`;
        q.pv = { kind: 'times', n: B, m: Sm, place: P, placeM: P / 10, digit: d, dir: 'times', values: false, plain: true, v0: B, v1: Sm, rel: TEN_REL.times, story: true };
        // (the picture is the story's own two numbers, in the place chart; an earlier generator's numeral never stays on the item)
        q.visual = '';
        q.instructionKey = 'ten-times-story';
        q.printFormat = 'pv-cell';
        q.cell = { template: 'pv-times', v: 1, payload: {
            kind: 'times', digit: d, dir: 'times', values: false, story: q.storyText,
            rows: [{ n: String(B), place: P }, { n: String(Sm), place: P / 10 }],
            keys: { b0: fmt(B), b1: fmt(Sm), b2: '10' }, keyValue: `${fmt(B)} ÷ ${fmt(Sm)} = 10`,
        } };
        q.wpParts = [B, Sm];
        q.spreadKey = `ten:${d}`;
        q.factKey = `ten:${d}:${P}/${P / 10}`;
        return;
    }
    q.hint = 'Write what each underlined digit is worth. One place to the left is worth 10 times as much.';
    q.printText = top ? 'Write the top value. Circle 10 times or one tenth.' : values ? 'Write what each digit is worth. Circle 10 times or one tenth.' : 'Circle 10 times or one tenth.';
    q.instructionKey = top ? 'ten-times-one' : values ? 'ten-times' : 'ten-times-ring';
    const alt = dir === 'times' ? ['10 times', 'ten times', '10 times as much as'] : ['one tenth of', '1/10 of', 'a tenth of'];
    if (top) {
        inlineBlanks(q, `The ${d} in ${F} is worth ___. The ${d} in ${F} is ___ the ${d} in ${S}.`,
            alt.map((a) => [v0, a]), [String(Math.max(first, second)).length + 2, 12]);
        q.ans = `${v0}, ${rel}`;
        q.dealAnswer = `${fmt(v0)}, ${rel}`;
    } else if (values) {
        inlineBlanks(q, `The ${d} in ${F} is worth ___. The ${d} in ${S} is worth ___. The ${d} in ${F} is ___ the ${d} in ${S}.`,
            alt.map((a) => [v0, v1, a]), [String(va).length + 2, String(va).length + 2, 12]);
        q.ans = `${v0}, ${v1}, ${rel}`;
        q.dealAnswer = `${fmt(v0)}, ${fmt(v1)}, ${rel}`;
    } else {
        q.text = `The ${d} in ${F} is ___ the ${d} in ${S}.`;
        q.answerType = 'multiple-choice';
        q.options = four ? TEN_CHOICES4.slice() : [TEN_REL.times, TEN_REL.tenth];
        q.ans = rel;
        // (the key names the two values too, so two ring items of a page never share one key line)
        q.dealAnswer = `${rel} (${fmt(v0)} and ${fmt(v1)})`;
    }
    q.pv = { kind: 'times', n: first, m: second, place: dir === 'times' ? P : P / 10, placeM: dir === 'times' ? P / 10 : P, digit: d, dir, values, plain, v0, v1, rel, top, four };
    q.cell = { template: 'pv-times', v: 1, payload: {
        kind: 'times', digit: d, dir, values, ...(top ? { oneValue: true } : {}),
        rows: [{ n: String(first), place: q.pv.place }, { n: String(second), place: q.pv.placeM }],
        keys: { v0: fmt(v0), v1: fmt(v1), rel }, choices: four ? TEN_CHOICES4.slice() : [TEN_REL.times, TEN_REL.tenth], keyValue: q.ans,
    } };
    q.printFormat = 'pv-cell';
    q.visual = '';
    // (the fact the pupil produces: the digit and the place pair, either direction one fact - print-sheet.js factKeyOf)
    q.spreadKey = `ten:${d}`;
    q.factKey = `ten:${d}:${P}/${P / 10}`;
}

// L10 (lf-placevalue, ws-dealer-uniform PERIOD zeroCase): "some" deals the zero place from the
// page dealer, never from the item's position (slot(2) put every zero item at an odd position).
function wantZero(o, key = 'pv:zero') {
    return o.zeroPlace === 'always' || (o.zeroPlace === 'some' && dealIndex(key, 2) === 1);
}

/** Every order of a short list (up to 5 parts; longer lists keep the given order and its reverse). */
function orders(list) {
    if (list.length > 5) return [list, list.slice().reverse()];
    if (list.length <= 1) return [list];
    const out = [];
    list.forEach((x, i) => orders(list.slice(0, i).concat(list.slice(i + 1))).forEach(r => out.push([x].concat(r))));
    return out;
}

function genExpandCombine(q, skill, o) {
    const cap = capOf('placevalue', skill, o, 999);
    const [lo, hi] = digitSpan(cap);
    const nd = String(hi).length;
    const zero = wantZero(o);
    // lf-placevalue r1 F22: WHERE the zero goes (tens or ones of 305 / 350) is dealt down the page by the page dealer,
    // so no page holds only zero-tens items; the digits around it stay the seeded draw.
    // (ws-detailed-lesson E24, lead 2026-11-08: the position is drawn inside the fresh deal below, never fixed by the item's
    // index - a lesson dealer that retries one index under new seeds must be able to reach the other zero position; the
    // fresh deal's third tag spreads it, at most six of one position in the window (about half the window's items hold a zero:
    // a tighter cap relaxes every cap at once - ws-dealer-uniform PAGE caught 560 and 565 on one page), and an item with no zero tags NaN,
    // which matches nothing)
    // lf-placevalue critic r2 N3: a 2-digit combine item with a zero place shows ONE part ("60 = ___", its own answer);
    // combine shows >= 2 parts at every band, so its zero place starts at 3 digits (305, 350).
    const zeroOn = zero && nd >= 2 && !(skill === 'combine' && nd < 3);
    // ws-dealer-uniform PAGE (lf-placevalue): a number the page already holds is redrawn, and no
    // leading part (700) is dealt more than three times, nor its first two parts (700 + 20) twice, in
    // the last 19 items.
    const draw = () => {
        let d = [];
        for (let t = 0; t < 60; t++) {
            d = digitsNumber(nd, {});
            if (zeroOn) d[randInt(1, nd - 1)] = 0;
            const v = fromDigits(d);
            if (skill === 'combine' && d.filter(Boolean).length < 2) continue;
            if (v >= lo && v <= hi) return d;
        }
        return String(randInt(lo, hi)).split('').map(Number);
    };
    let ds = freshDeal(`pv:${skill}:n`, draw, { sig: (d) => d.join(''), tags: (d) => [String(d[0]), d.slice(0, 2).join(''), zeroOn ? String(d.indexOf(0, 1)) : NaN], caps: [3, 1, 6] });
    let n = fromDigits(ds);
    // ONE PART PER PLACE, zeros included (§2.4 rule 1): the box count never tells the pupil how
    // many non-zero parts there are, and the key writes the zero part.
    const parts = ds.map((d, i) => d * 10 ** (ds.length - 1 - i));
    const places = ds.map((_, i) => 10 ** (ds.length - 1 - i));
    if (skill === 'expand') {
        const form = o.form === 'notation' ? 'notation' : 'sum';
        const frame = o.frame === 'line' ? 'line' : 'boxes';
        q.skillLabel = form === 'notation' ? 'Expanded Notation' : 'Expanded Form';
        q.printText = `Write ${fmt(n)} in expanded form.`;
        q.options = [];
        q.visual = '';
        q.hint = form === 'notation' ? 'Write each digit. It is multiplied by its place.'
            : 'Write what each digit is worth. A zero holds a place: its part is 0.';
        q.pv = { kind: 'expand', n, parts, form, frame };
        const term = (d, p) => (form === 'notation' ? `${d} × ${fmt(p)}` : fmt(d * p));
        if (frame === 'line') {
            // EF-7: the frame fades to a ruled line. 300 + 5 and 300 + 0 + 5 are both right, in any
            // order (§2.4 rule 2, owner ruling 4): the key writes the short form and names the other.
            const all = ds.map((d, i) => term(d, places[i]));
            const nonZero = ds.map((d, i) => (d ? term(d, places[i]) : null)).filter(Boolean);
            const accept = new Set();
            for (const list of [nonZero, all]) {
                for (const ord of orders(list)) {
                    accept.add(ord.join(' + '));
                    accept.add(ord.map(x => x.replace(/,/g, '')).join(' + '));
                    accept.add(ord.map(x => x.replace(/,/g, '').replace(/×/g, 'x')).join(' + '));
                }
            }
            q.text = `Write ${fmt(n)} in expanded form.`;
            q.answerType = 'text';
            q.ans = nonZero.join(' + ');
            q.acceptedAnswers = [...accept];
            q.printAnswer = q.ans;
            setCell(q, { kind: 'expand-line', n, keyValue: q.ans, also: all.length !== nonZero.length ? all.join(' + ') : '', inPlace: true });
            return;
        }
        if (form === 'notation') {
            // EF-8: one digit box per place, the place printed after it.
            const frameText = ds.map((_, i) => `____ × ${fmt(places[i])}`).join(' + ');
            inlineBlanks(q, `${fmt(n)} = ${ds.map((_, i) => `___ × ${fmt(places[i])}`).join(' + ')}`, [ds.slice()], ds.map(() => 2));
            q.ans = ds.map((d, i) => term(d, places[i])).join(' + ');
            q.printAnswer = q.ans;
            setCell(q, { kind: 'blanks', n, frame: `${fmt(n)} = ${frameText}`, keys: ds.slice(), keyValue: q.ans, bigNumerals: true, inPlace: true, slotDigits: 1 });
            return;
        }
        // lf-placevalue (ws-chromebook-fit, L5): the boxes ARE the inputs on every host - the kit cell's
        // inline blanks, as the notation form does, never the legacy 'expanded' card (digit tiles naming
        // each place over its box, no Check button). A part is accepted with or without its comma.
        inlineBlanks(q, `${fmt(n)} = ${parts.map(() => '___').join(' + ')}`, [parts.map(fmt), parts.map(String)],
            parts.map(() => Math.max(2, String(hi).length + 1)));
        q.ans = parts.map(fmt).join(' + ');
        q.printAnswer = q.ans;
        setCell(q, { kind: 'expand', n, parts, keyValue: q.ans, inPlace: true });
        return;
    }
    // combine: the non-zero parts only, so 300 + 5 makes the pupil supply the 0 digit (M-V7).
    let shown = parts.filter(p => p !== 0);
    if (o.order === 'scrambled' && shown.length > 1) {
        const inOrder = shown.join();
        for (let t = 0; t < 8 && shown.join() === inOrder; t++) shown = shuffle(shown.slice());
        if (shown.join() === inOrder) shown = shown.slice().reverse();
    }
    const expr = shown.map(fmt).join(' + ');
    q.text = `${expr} = ?`;
    q.printText = 'Write the number.';
    q.ans = n;
    q.answerType = 'number';
    q.options = [];
    q.visual = `<div style="text-align:center;font-size:1.6em;font-weight:700;color:#000;">${expr} =</div>`;
    q.hint = 'Add the parts. A place with no part gets a 0.';
    q.skillLabel = 'Standard Form';
    q.pv = { kind: 'combine', n, parts: shown };
    // F9 (AX-4): every item of the section reserves the widest frame its band deals (one part a place, 8s), so a
    // two-part item never takes a half-width cell beside a three-part row.
    const ghost = `${Array.from({ length: nd }, (_, i) => fmt(8 * 10 ** (nd - 1 - i))).join(' + ')} = ____`;
    setCell(q, { kind: 'frame', frame: `${expr} = ____`, inPlace: true, ghost, slotDigits: nd });
}

/** EF-9 / EF-10: unit form, and renaming more than 9 of one place (47 tens, 3 hundreds 15 tens). */
function genUnitForm(q, skill, o) {
    const cap = capOf('placevalue', skill, o, 999);
    const [lo, hi] = digitSpan(cap);
    const nd = String(hi).length;
    let n = spanNumber(lo, hi);
    if (slot(3) === 2 && nd >= 3) {
        // a zero place is content (§2.3): 405 is 4 hundreds 0 tens 5 ones.
        const ds = String(n).split(''); ds[randInt(1, ds.length - 1)] = '0'; n = Number(ds.join(''));
    }
    const ds = String(n).split('').map(Number);
    const places = ds.map((_, i) => 10 ** (ds.length - 1 - i));
    q.skillLabel = 'Unit Form';
    q.options = [];
    q.visual = '';
    q.printText = 'Write the missing number.';
    if (o.rename === 'more') {
        // Renaming, dealt in turn: "476 = __ tens 6 ones" (47), and "3 hundreds 15 tens = __".
        // (critic r2 N6: `rowOnly` - a one-line rename frame is one full-width row a line, as unit form is: at S / M two
        // half-width columns took the CL-2 2 x 8 grid, 16 one-line items in 23 mm cells, 44-57 % bands)
        const big = places[0];
        if (slot(2) === 0 && ds.length >= 3) {
            const unit = 10;                               // rename everything above the ones as tens
            const count = Math.floor(n / unit);
            const ones = n % unit;
            q.text = `${fmt(n)} = ___ tens ${ones} ${plural('ones', ones)}`;
            q.ans = count;
            q.answerType = 'number';
            q.hint = 'Every hundred is 10 tens. Count all the tens.';
            q.pv = { kind: 'unit', n, rename: true, counts: { 10: count, 1: ones } };
            setCell(q, { kind: 'frame', frame: `${fmt(n)} = ____ tens ${ones} ${plural('ones', ones)}`, keyValue: count, words: true, inPlace: true, rowOnly: true, slotDigits: 5 });
            return;
        }
        // a hundreds (or tens) count plus 10-19 of the next place down.
        const hiP = Math.max(10, big);
        const loP = hiP / 10;
        const a = randInt(1, Math.max(1, Math.min(8, Math.floor((hi - 19 * loP) / hiP))));
        const b = randInt(10, 19);
        const total = a * hiP + b * loP;
        const wa = PLACE_WORD[hiP], wb = PLACE_WORD[loP];
        q.text = `${a} ${plural(wa, a)} ${b} ${wb} = ___`;
        q.ans = total;
        q.answerType = 'number';
        q.hint = `Ten ${wb} make one ${PLACE_ONE[hiP]}.`;
        q.pv = { kind: 'unit', n: total, rename: true, counts: { [hiP]: a, [loP]: b } };
        setCell(q, { kind: 'frame', frame: `${a} ${plural(wa, a)} ${b} ${wb} = ____`, keyValue: total, words: true, inPlace: true, rowOnly: true, slotDigits: 5 });
        return;
    }
    const words = places.map(p => PLACE_WORD[p]);
    const text = `${fmt(n)} = ${words.map(w => `___ ${w}`).join(' ')}`;
    inlineBlanks(q, text, [ds.slice()], ds.map(() => 2));
    // one digit per place box (a standard item never has more than 9 of one place): maxlength 1
    q.inlineBlanksData.fixedWidth = true;
    q.ans = ds.map((d, i) => `${d} ${plural(words[i], d)}`).join(' ');   // "1 one", never "1 ones"
    q.printAnswer = q.ans;
    q.hint = 'Each digit tells how many of its place. A zero means none of that place.';
    q.pv = { kind: 'unit', n, rename: false, counts: Object.fromEntries(places.map((p, i) => [p, ds[i]])) };
    setCell(q, { kind: 'blanks', n, frame: `${fmt(n)} = ${words.map(w => `____ ${w}`).join(' ')}`, keys: ds.slice(), keyValue: q.ans, words: true, inPlace: true, slotDigits: 1 });
}

function genMoreLess(q, skill, o) {
    // Step 0 is "both jumps the name promises" (1 and 10, or 10 and 100), dealt in turn with the
    // direction so a page of four already carries all four: 1 more, 1 less, 10 more, 10 less.
    const both = skill === 'more_less_100' ? [10, 100] : [1, 10];
    // (a short chart lesson's practice page names its sentence: chart-giveaway.js chartSentences)
    const pin = skill === 'more_less_10' ? chartSentence() : null;
    const step = pin ? pin.step : Number(o.step) || both[Math.floor(_at / 2) % 2];
    const dir = pin ? pin.dir : o.dir === 'both' ? (slot(2) === 0 ? 'more' : 'less') : (o.dir || 'more');
    const cap = capOf('placevalue', skill, o, 100);
    // Support is its own control (P-1): a strip of the hundreds chart, the chart rows, a number
    // line, or nothing. It changes the picture, never the numbers dealt, except that a chart
    // starts at 1, so an item drawn on it never asks for an answer of 0.
    const support = o.support === 'chart' && skill === 'more_less_10' ? 'chart'
        : o.support === 'line' ? 'line' : o.support === 'strip' ? 'strip' : 'none';
    const onChart = support === 'chart' || (support === 'strip' && step <= 10);
    // The band caps BOTH the given number and the answer (§2.1). 2.NBT.B.8 keeps the hundreds
    // step to 100-900; the 1,000 step (4.NBT) works in 1,000-9,000.
    const big = skill === 'more_less_100';
    const nLo = big ? (step === 1000 ? 1000 : 100) : (dir === 'less' ? step + (onChart ? 1 : 0) : (onChart ? 1 : 0));
    const nHi = big ? Math.min(step === 1000 ? 9000 : 900, cap - (dir === 'more' ? step : 0))
        : (dir === 'more' ? cap - step : cap);
    let n;
    const edge = slot(6) === 2;
    const candidates = [];
    if (edge) {
        // Crossing (M-L2 / M-L3): 29 + 1, 70 - 1, 95 + 10, 104 - 10 — the digit to the left changes too.
        for (let v = Math.max(nLo, 1); v <= nHi; v++) {
            const next = dir === 'more' ? v + step : v - step;
            if (Math.floor(next / (step * 10)) !== Math.floor(v / (step * 10))) candidates.push(v);
        }
    }
    n = candidates.length ? candidates[randInt(0, candidates.length - 1)] : randInt(Math.max(nLo, 1), Math.max(Math.max(nLo, 1), nHi));
    if (pin) n = pin.n;
    const result = dir === 'more' ? n + step : n - step;
    // ML-7: the unknown START, "47 is 10 more than ____" (the inverse; M-L4).
    const start = o.unknown === 'start';
    const given = start ? result : n;
    const ans = start ? n : result;
    q.text = start ? `${fmt(result)} is ${fmt(step)} ${dir} than ___.` : `What is ${fmt(step)} ${dir} than ${fmt(n)}?`;
    q.printText = start ? `${fmt(result)} is ${fmt(step)} ${dir} than ____.` : `${fmt(step)} ${dir} than ${fmt(n)} is ____.`;
    q.ans = ans;
    q.answerType = 'number';
    q.options = [];
    q.visual = '';
    q.hint = start ? `Think: which number is ${fmt(step)} ${dir === 'more' ? 'less' : 'more'} than ${fmt(result)}?`
        : step === 1 ? `Count ${dir === 'more' ? 'on' : 'back'} one.`
            : `Only the ${PLACE_WORD[step]} digit changes, unless it goes past 9 or below 0.`;
    q.skillLabel = big ? '10, 100 or 1,000 More or Less' : '1 or 10 More or Less';
    q.pv = { kind: 'moreless', n, step, dir, support, unknown: start ? 'start' : 'answer', given };
    const base = { keyValue: q.ans, kind: 'frame', frame: q.printText, slotDigits: String(Math.trunc(cap)).length };
    if (support === 'chart') {
        const rows = hundredsWindow(n, result, cap);
        q.visual = `<div style="text-align:center;">${hundredsRowsHTML(rows[0], rows[1], { size: '1.05em' })}</div>`;
        q.hint = start ? q.hint : step === 1 ? `Find ${fmt(n)} on the chart. Move one box ${dir === 'more' ? 'right' : 'left'}.`
            : `Find ${fmt(n)} on the chart. Move one row ${dir === 'more' ? 'down' : 'up'}.`;
        q.cell = { template: 'pv-support', v: 1, payload: { picture: 'hchart', rows, base } };
        q.printFormat = 'pv-cell';
    } else if (support === 'strip') {
        // ML-1 … ML-4's H1: the chart's row (a step of 1) or column (a step of 10 or more) around
        // the given number, the number's box outlined bold and every other box EMPTY — the strip
        // shows where to move, never what is there.
        const strip = stripAround(given, step, dir, start);
        q.visual = `<div style="text-align:center;">${stripHTML(strip, { size: '1.05em' })}</div>`;
        q.cell = { template: 'pv-support', v: 1, payload: { picture: 'strip', strip, base } };
        q.printFormat = 'pv-cell';
    } else if (support === 'line') {
        const line = moreLessLine(given, step);
        q.visual = `<div style="text-align:center;">${pvLineSVG({ ticks: line.ticks, labels: line.labels, lengthMm: 110, pxPerMm: SCREEN_PX_PER_MM })}</div>`;
        q.hint = start ? q.hint : `Each jump on the line is ${fmt(step)}. Jump once ${dir === 'more' ? 'to the right' : 'to the left'} from ${fmt(n)}.`;
        q.cell = { template: 'pv-support', v: 1, payload: { picture: 'line', ticks: line.ticks, labels: line.labels, base } };
        q.printFormat = 'pv-cell';
    } else {
        setCell(q, { kind: 'frame', frame: q.printText, slotDigits: base.slotDigits });
    }
}

/**
 * The strip of a hundreds chart around `v`: a row of ten for a step of 1 (two rows when the
 * move leaves the row), a column of three for a bigger step. Only `v` is printed.
 * @returns {{rows: Array<Array<number|null>>, mark: number, vertical: boolean}}
 */
function stripAround(v, step, dir, inverse) {
    const goesUp = (dir === 'more') !== inverse;          // the move the pupil makes, in the chart
    if (step === 1) {
        const rowOf = (x) => Math.floor((x - 1) / 10);
        const r = rowOf(Math.max(1, v));
        const other = rowOf(Math.max(1, v + (goesUp ? 1 : -1)));
        const rs = other === r ? [r] : [Math.min(r, other), Math.max(r, other)];
        return { rows: rs.map(rr => Array.from({ length: 10 }, (_, c) => (rr * 10 + c + 1 === v ? v : null))), mark: v, vertical: false };
    }
    return { rows: [[null], [v], [null]], mark: v, vertical: true };
}

function diskCounts(places, o) {
    const zero = o.zeroPlace === 'some' && slot(2) === 1 && places.length >= 2;
    const nine = slot(3) === 0;
    const ds = digitsNumber(places.length, { zero, nine });
    const counts = {};
    places.forEach((p, i) => { counts[p] = ds[i]; });
    return { counts, n: fromDigits(ds) };
}

function genDisks(q, skill, o) {
    const cap = Math.min(capOf('placevalue', skill, o, 999), skill === 'pv_disks_build' ? 999 : 9999);
    const [, hi] = digitSpan(cap);
    const nd = String(hi).length;
    const places = Array.from({ length: nd }, (_, i) => 10 ** (nd - 1 - i));
    let { counts, n } = diskCounts(places, o);
    for (let t = 0; t < 20 && n > hi; t++) ({ counts, n } = diskCounts(places, o));
    if (n > hi) { n = randInt(10 ** (nd - 1), hi); String(n).split('').forEach((d, i) => { counts[places[i]] = Number(d); }); }
    const screenMat = (withCounts) => diskMatSVG({ places, counts: withCounts ? counts : null, size: 'M', pxPerMm: SCREEN_PX_PER_MM }).svg;
    if (skill === 'pv_disks_build') {
        const parts = places.map(p => `${counts[p]} ${counts[p] === 1 ? PLACE_ONE[p] : PLACE_WORD[p]}`);
        q.text = `Build the number ${fmt(n)} on the place value mat.`;
        q.printText = `Draw ${fmt(n)} with place-value disks.`;
        q.target = n;
        q.places = places.slice();
        q.ans = n;
        q.printAnswer = parts.join(', ');
        q.answerType = 'pv-build';
        q.options = [];
        q.visual = '';
        q.hint = 'Look at each digit. Draw that many disks in its place. A zero place stays empty.';
        q.skillLabel = 'Draw Place-Value Disks';
        q.pv = { kind: 'build', n, places: places.slice() };
        setCell(q, { kind: 'build', n, places: places.slice(), counts: { ...counts }, keyValue: q.printAnswer });
        return;
    }
    const task = o.task === 'count' ? 'count' : 'read';
    q.visual = `<div style="text-align:center;">${screenMat(true)}</div>`;
    q.options = [];
    q.answerType = 'number';
    q.skillLabel = 'Read Place-Value Disks';
    if (task === 'count') {
        const withSome = places.filter(p => counts[p] > 0);
        const place = withSome[slot(withSome.length)];
        q.text = `How many ${PLACE_WORD[place]} disks are there?`;
        q.printText = q.text;
        q.ans = counts[place];
        q.hint = `Count only the disks in the ${PLACE_WORD[place]} zone.`;
        q.pv = { kind: 'disks', task, places: places.slice(), counts: { ...counts }, n, place };
    } else {
        q.text = 'What number do the disks show?';
        q.printText = 'Write the number the disks show.';
        q.ans = n;
        q.hint = 'Count the disks in each zone. Write that digit in its place. An empty zone is a 0.';
        q.pv = { kind: 'disks', task, places: places.slice(), counts: { ...counts }, n };
    }
    setCell(q, { kind: 'disks', task, places: places.slice(), counts: { ...counts }, place: q.pv.place });
}

function genTimesTen(q, skill, o) {
    let powers = (Array.isArray(o.power) && o.power.length ? o.power : [10]).map(Number).filter(p => [10, 100, 1000].includes(p));
    if (!powers.length) powers = [10];
    powers.sort((a, b) => a - b);
    const power = powers[slot(powers.length)];
    // 'both': a block of × (one per power), then a block of ÷, so every op meets every power.
    const op = o.op === 'both' ? (Math.floor(_at / powers.length) % 2 === 0 ? 'x' : '/') : o.op === '/' ? '/' : 'x';
    const cap = capOf('placevalue', skill, o, 10000);
    const kMax = Math.max(1, Math.floor(cap / power));
    let n, ans;
    // A named size for the first number (`digits`): 7 ÷ 10 = 0.7, 34 ÷ 100 = 0.34. ÷ then always gives a decimal, on
    // a chart with decimal columns; never a multiple of ten (30 ÷ 10 = 3 has no tenths to write).
    const small = o.digits === '1' ? 1 : o.digits === '2' ? 2 : o.digits === '1-2' ? (_at % 2 === 0 ? 1 : 2) : 0;
    if (small) {
        // (1 digit: 1 to 9 each once before any comes back, so a page never asks 7 ÷ 10 twice while 4 ÷ 10 waits)
        const turn = o.digits === '1-2' ? Math.floor(_at / 2) : _at;
        n = small === 1 ? oneDigit(turn) : 10 * randInt(1, 9);
        // (two different digits: in 44 ÷ 10 nobody sees which 4 moved)
        if (small === 2) { const o1 = randInt(1, 8); n += o1 >= n / 10 ? o1 + 1 : o1; }
        if (o.decimals && op === 'x') n = n / 10;
        ans = +(op === 'x' ? n * power : n / power).toFixed(4);
    } else if (o.decimals && op === 'x') {
        // Level 5: one decimal place, shifted left past the point (5.NBT.A.2).
        const tenths = randInt(11, Math.max(11, Math.min(999, kMax * 10 - 1)));
        n = tenths / 10;
        ans = +(n * power).toFixed(4);
    } else if (o.decimals) {
        n = randInt(Math.min(11, kMax * power), Math.max(11, Math.min(kMax * power, 999)));
        ans = +(n / power).toFixed(4);
    } else {
        // Whole numbers: × keeps the product in the band; ÷ divides a multiple of the power.
        // Two items in three come from the band's top digit span, so a bigger band really deals
        // bigger numbers (Numbers to 1,000,000 with x 10: 12,345 x 10); the third is a one-digit
        // number, the easy anchor. Every third item from the top span has a zero inside (305 x
        // 10, M-Z1), the edge case §2.3 names.
        let k;
        if (kMax >= 10 && slot(3) !== 0) {
            const [a, b] = digitSpan(kMax);
            // Not a round ten (10 x 1,000 teaches nothing a one-digit item does not).
            const kLo = Math.max(b > 11 ? 11 : 10, a);
            k = randInt(kLo, Math.max(kLo, b));
            if (slot(3) === 2 && k >= 100) {
                const ds = String(k).split(''); ds[randInt(1, ds.length - 1)] = '0';
                const k2 = Number(ds.join('')); if (k2 >= kLo) k = k2;
            }
        } else k = randInt(Math.min(2, kMax), Math.max(Math.min(2, kMax), Math.min(kMax, 9)));
        if (op === 'x') { n = k; ans = k * power; } else { n = k * power; ans = k; }
    }
    const glyph = op === 'x' ? '×' : '÷';
    q.text = `${fmt(n)} ${glyph} ${fmt(power)} = ?`;
    q.printText = `${fmt(n)} ${glyph} ${fmt(power)} = ____`;
    q.ans = ans;
    q.answerType = 'number';
    q.options = [];
    q.hint = op === 'x' ? 'Each digit moves to the left, one place for each zero.' : 'Each digit moves to the right, one place for each zero.';
    q.skillLabel = 'Multiply and Divide by 10, 100, 1,000';
    const whole = Number.isInteger(n) && Number.isInteger(ans);
    const decChart = !!small && op === '/';
    const support = o.support === 'none' || !(whole || decChart) ? 'none' : 'shift';
    q.pv = { kind: 'x10', n, op, power, support };
    if (decChart) q.hint += [' The point comes after the ones.', ' No digit in the ones? Write 0 there.', ' Empty ones or tenths? Write 0 there.', ' Empty ones, tenths or hundredths? Write 0 there.'][Math.max(0, String(power).length - String(n).length)];   // (the places THIS answer leaves empty, never the tens)
    if (small) { q.pv.digits = o.digits; q.pv.one = powers.length === 1 && o.op !== 'both'; }
    if (support === 'shift') {
        // TX-1 … TX-4: the shift chart (PV-15) — the number in the top row, an empty answer row
        // under it, the move named on the arrow. The pupil writes the digits; the equation's line
        // takes the answer.
        const shift = { n, ans, label: `${glyph} ${fmt(power)}` };
        // (one chart for every item of the page, T O . tth hth, so its width never tells how long the answer is)
        if (decChart) { shift.hi = 1; shift.dp = Math.max(2, Math.round(Math.log10(Math.max(...powers)))); }
        q.visual = `<div style="text-align:center;">${shiftChartHTML(shift, { size: '1.25em' })}</div>`;
        if (decChart) q.screenInstr = 'Move each digit. Type the answer.';   // (the screen types into the chart: shiftTwin)
        q.cell = { template: 'pv-support', v: 1, payload: { picture: 'shift', shift, base: { keyValue: q.ans, kind: 'frame', frame: q.printText } } };
        q.printFormat = 'pv-cell';
        return;
    }
    q.visual = Number.isInteger(n) ? `<div style="text-align:center;">${numeralTracksHTML(n)}</div>` : '';
    setCell(q, { kind: 'frame', n, showNumeral: Number.isInteger(n), frame: q.printText });
}

/* --------------------------------------------------------------------------- compare / order */

/** A number with exactly `nd` digits, capped at `hi`. */
function numberOfLength(nd, hi) {
    const lo = nd <= 1 ? 1 : 10 ** (nd - 1);
    return randInt(lo, Math.min(hi, 10 ** nd - 1));
}

/**
 * Numbers for compare / order (P6 CP-8 … CP-13, OR-*): `lengths` equal (all the band's widest
 * length) or mixed (lengths differ), `closeness` far (different first digits) or close (the same
 * first digit, so the next place decides).
 */
function comparableSet(count, cap, o) {
    const [lo, hi] = digitSpan(cap);
    const nd = String(hi).length;
    // ('some' digit counts, lf-placevalue compare-opts: about half the items mixed, interleaved - the order pages too)
    const mixed = (o.lengths === 'mixed' || (o.lengths === 'some' && [0, 1, 1, 0, 0, 1][slot(6)] === 1)) && nd >= 2;
    // 'some': every other item is close, so the first digit does not decide every item.
    // (Not strictly alternate: in a two-column page that would put every close item in one column.)
    const close = o.closeness === 'close' || (o.closeness === 'some' && [0, 1, 1, 0, 1, 0][slot(6)] === 1);
    for (let t = 0; t < 200; t++) {
        const out = new Set();
        if (close && !mixed) {
            const lead = randInt(Math.max(1, Math.floor(lo / 10 ** (nd - 1))), Math.max(1, Math.floor(hi / 10 ** (nd - 1))));
            const base = lead * 10 ** (nd - 1);
            for (let k = 0; out.size < count && k < 80; k++) {
                const v = base + randInt(0, 10 ** (nd - 1) - 1);
                if (v >= lo && v <= hi) out.add(v);
            }
        } else {
            for (let k = 0; out.size < count && k < 120; k++) {
                const len = mixed ? (out.size === 0 ? nd : randInt(Math.max(1, nd - 2), nd)) : nd;
                let v = numberOfLength(len, hi);
                if (close && mixed && out.size) {
                    // Close and mixed: the shorter number starts with the longer one's digits
                    // (345 and 34), the classic trap.
                    const first = String([...out][0]);
                    const cut = first.slice(0, Math.max(1, len - 1));
                    v = Number(cut + String(randInt(0, 9)).repeat(Math.max(0, len - cut.length)).slice(0, Math.max(0, len - cut.length)));
                    if (!(v >= 1)) v = numberOfLength(len, hi);
                }
                if (v <= hi) out.add(v);
            }
        }
        const arr = [...out];
        if (arr.length < count) continue;
        const leads = arr.map(v => String(v)[0]);
        if (!close && !mixed && new Set(leads).size < Math.min(count, 9 - Math.floor(lo / 10 ** (nd - 1)) + 1, count)) continue;
        if (mixed && new Set(arr.map(v => String(v).length)).size < 2) continue;
        return arr;
    }
    const arr = new Set();
    while (arr.size < count) arr.add(randInt(Math.max(1, lo), hi));
    return [...arr];
}

/** `len` random digits, the first never 0 (a number of exactly that length). */
const digitsOfLen = (len) => Array.from({ length: len }, (_, i) => randInt(i === 0 ? 1 : 0, 9));

/**
 * The pair a compare item deals (lf-placevalue compare r2, critic r1 F3 / F5 / F6), or null (the caller falls back to
 * comparableSet). `ord` is the item's place in its block of six (blockOrder), so each case is DEALT, never rolled:
 *  - ord 5, equal lengths: the "=" item (CP-9), one in six.
 *  - same length, close: the numbers share their first `k` digits and differ at place k + 1, k spread over 1 .. nd - 1
 *    (F5: every close 6-digit pair was decided at the 2nd digit - 534,826 / 534,862 never came).
 *  - same length, far: different first digits.
 *  - M6 (the card's "compares the last digits"): on every unequal same-length item but one a block (ord 4, drawn freely)
 *    the last digits point the OTHER way from the deciding digits (47 / 62: 7 > 2 but 47 < 62), so a pupil who compares the
 *    last digits gets it wrong - the error the thinking pages show (F3). Not when the last place itself decides.
 *  - mixed lengths (F6): the longer number has every digit the band allows, the shorter one digit fewer; one item a block
 *    (ord 0) two fewer (at band 999, a 1-digit number: at most one item in six). Far items put the BIGGER first digit on the
 *    SHORTER number (89 / 312: the card's M6 "89 > 312 because 8 > 3") on all but ord 4; close items keep the classic trap,
 *    the shorter number starting with the longer one's digits (345 / 34).
 */
function comparePair(cap, o, ord, close) {
    const [lo, hi] = digitSpan(cap);
    const nd = String(hi).length;
    if (nd < 2) return null;
    const ok = (v) => Number.isFinite(v) && v >= lo && v <= hi;
    const mixed = o.lengths === 'mixed';
    for (let t = 0; t < 80; t++) {
        if (!mixed) {
            if (ord === 5) { const v = fromDigits(digitsOfLen(nd)); if (ok(v)) return [v, v]; continue; }
            const A = digitsOfLen(nd), B = A.slice();
            // the deciding place: 0 for a far item; 1 .. nd - 1 for a close one, turning item to item (F5)
            const k = close ? 1 + blockOrder(nd - 1)[slot(nd - 1)] : 0;
            for (let i = k; i < nd; i++) B[i] = randInt(i === 0 ? 1 : 0, 9);
            if (A[k] === B[k]) continue;
            if (ord !== 4 && k < nd - 1) {
                // M6: the last digits disagree with the deciding ones
                const up = A[k] > B[k];
                const x = randInt(0, 8), y = randInt(x + 1, 9);
                A[nd - 1] = up ? x : y; B[nd - 1] = up ? y : x;
            }
            const a = fromDigits(A), b = fromDigits(B);
            if (ok(a) && ok(b) && a !== b) return [a, b];
            continue;
        }
        const lb = Math.max(1, nd - (ord === 0 && nd >= 3 ? 2 : 1));
        const A = digitsOfLen(nd);
        let B;
        if (close) {
            // the shorter number starts with the longer one's digits (345 / 34)
            B = A.slice(0, lb);
            B[lb - 1] = randInt(lb === 1 ? 1 : 0, 9);
            // (M6: the shorter number's last digit is the bigger one - 345 / 37 - so comparing the last digits gets it wrong)
            if (ord !== 4) {
                if (A[nd - 1] === 9) continue;
                B[lb - 1] = randInt(A[nd - 1] + 1, 9);
            }
        } else {
            B = digitsOfLen(lb);
            if (ord !== 4) {
                if (A[0] === 9) continue;
                B[0] = randInt(A[0] + 1, 9);
            }
        }
        const a = fromDigits(A), b = fromDigits(B);
        // (the shorter number is below the band's floor by design: 89 against a 3-digit band)
        if (ok(a) && b >= 1 && b <= hi) return [a, b];
    }
    return null;
}

/*
 * The compare page's plan (lf-placevalue compare r4, critic r2 N3 / N7), drawn once a page (page-deal onNewPage forgets it;
 * live play keeps one a session, from _liveRun) from two seeded streams of its own, so it never moves with an item's retries:
 *  - "=" (CP-9): the first at item 3 .. 7 (index 2 .. 6: never item 1 of a Test, a quiz or a Guided set), then every 6th or
 *    7th item. Any run of n items holds at most ceil(n / 6) of them (r2: two "=" in one set of six - a block-of-six place
 *    turned from block to block put two side by side across a block's edge - and Test item 1 "724 = 724").
 *  - the sign of every unequal item: a seeded coin, but never a 4th sign in a strict > < > < run and never a 4th in a row
 *    of one sign (r2: lengths=mixed dealt the longer number first and swapped on the item's parity, so the signs read
 *    > < > < down every page - in a 2-column block the left column all ">", the right all "<").
 */
let _cmpPage = null, _cmpLive = null;
onNewPage(() => { _cmpPage = null; });
const _rng32 = (seed) => { let x = (seed >>> 0) || 1; return () => { x = (x + 0x6D2B79F5) >>> 0; let t = Math.imul(x ^ (x >>> 15), 1 | x); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
// (`early`: the first "=" at item 3 .. 5 - pages of the newer, wider levels hold as few as five same-length pairs, and a lesson that
// teaches "All the same? Write =." must print one; critic r11 D3. Pages of the older levels deal as they always did.)
function comparePlan(early = false) {
    const mk = (s) => { const rEq = _rng32(s), rSign = _rng32(s ^ 0x5bd1e995); return { rEq, rSign, eq: new Set(), nextEq: 2 + Math.floor(rEq() * (early ? 3 : 5)), signs: [] }; };
    if (!Number.isFinite(state.itemIndex)) return _cmpLive || (_cmpLive = mk(_liveRun * 7919 + 17));
    return _cmpPage || (_cmpPage = mk(Math.floor(Math.random() * 2147483646) + 1));
}
function planEq(P, i) {
    while (P.nextEq <= i) { P.eq.add(P.nextEq); P.nextEq += 6 + Math.floor(P.rEq() * 2); }
    return P.eq.has(i);
}
/** 1 for ">", 0 for "<", at index i. */
function planSign(P, i) {
    while (P.signs.length <= i) {
        let s = P.rSign() < 0.5 ? 1 : 0;
        const [x, y, z] = P.signs.slice(-3);
        if (P.signs.length >= 3 && x !== y && y !== z && s !== z) s = z;       // a 4th in > < > <
        else if (P.signs.length >= 3 && x === y && y === z && s === z) s = 1 - z; // a 4th of one sign
        P.signs.push(s);
    }
    return P.signs[i];
}
/** True when M6 (the last digits compared; lengths differing, also the digits from the left uncounted - the provider's
 *  compareM6) gives a WRONG sign for a / b. */
function m6Wrong(a, b) {
    const sa = String(a), sb = String(b);
    const cmp = (x, y) => (x > y ? '>' : x < y ? '<' : '=');
    const right = cmp(a, b);
    const last = cmp(Number(sa.slice(-1)), Number(sb.slice(-1)));
    const k = [...sa.slice(0, Math.min(sa.length, sb.length))].findIndex((d, i) => d !== sb[i]);
    const first = sa.length !== sb.length && k >= 0 ? cmp(Number(sa[k]), Number(sb[k])) : '=';
    return (last !== '=' && last !== right) || (first !== '=' && first !== right);
}

/* compare's decimal items (lf-placevalue compare-opts, 2026-11-21) ------------------------------------------------- */
/** A decimal written with exactly `dp` places, the number's whole part grouped with commas: "1,234.50". */
const fmtDec = (s) => { const [w, d] = String(s).split('.'); return Number(w).toLocaleString('en-US') + (d !== undefined ? '.' + d : ''); };
/** `dp` random decimal digits, the last never 0 (so the number really has `dp` places). */
const fracDigits = (dp) => Array.from({ length: dp }, (_, i) => randInt(i === dp - 1 ? 1 : 0, 9)).join('');
/**
 * A decimal pair, as strings with their own places (0.50 keeps its zero). The whole part has one digit fewer than the band
 * allows (0-9 at 99, 10-99 at 999), so every number stays within the band. `ord` is the item's place in its block of
 * six; `lengths` here reads the decimal places: equal (both `dp` places), mixed (one has fewer places), some (in turn).
 *  - ord 5 ("=", the plan's): when the places differ, the trailing-zero item 0.5 = 0.50; else the same number twice;
 *  - the LONGER-IS-NOT-BIGGER trap (0.5 > 0.45): every unequal item when the places differ - the number with fewer places is
 *    the bigger one (but ord 4, drawn freely). "Same number of digits" deals no such item: the option does what it says;
 *  - close: the same whole part (the decimals decide); far: different whole parts.
 */
function compareDecimalPair(cap, dp, o, ord, close, mixedLen) {
    const [, hi] = digitSpan(cap);
    const wd = Math.max(1, String(hi).length - 1);
    const whole = () => (wd === 1 ? randInt(0, 9) : randInt(10 ** (wd - 1), 10 ** wd - 1));
    const val = (s) => Number(s);
    for (let t = 0; t < 80; t++) {
        const w = whole();
        if (ord === 5) {
            // (same digit counts asked for: 4.56 = 4.56, never 4.5 = 4.50)
            if (!mixedLen) { const s = `${w}.${fracDigits(dp)}`; return [s, s]; }
            const short = dp === 1 ? String(w) : `${w}.${fracDigits(dp - 1)}`;
            return [short, dp === 1 ? `${w}.0` : `${short}0`];
        }
        if (mixedLen && ord === 3) {
            // the pair only the missing 0 decides: 46.5 and 46.53, 46 and 46.3 (critic r7 D5)
            const n1 = dp === 1 ? 0 : randInt(1, dp - 1);
            const f1 = n1 ? fracDigits(n1) : '';
            const b = `${w}.${f1}${fracDigits(dp - n1)}`;
            if (val(b) > hi) continue;
            return [n1 ? `${w}.${f1}` : String(w), b];
        }
        if (mixedLen && ord !== 4) {
            // fewer places, the bigger number: 4.6 against 4.56 (w2 the same whole part when close)
            // (one place against a whole number: 4 and 3.7 - the next whole number is the close one)
            const shortLen = dp === 1 ? 0 : randInt(1, dp - 1);
            const w2 = close ? (shortLen ? w : w + 1) : whole();
            const longF = fracDigits(dp);
            const shortF = shortLen ? fracDigits(shortLen) : '';
            const a = `${w}.${longF}`, b = shortLen ? `${w2}.${shortF}` : String(w2);
            if (val(b) <= val(a) || val(a) > hi || val(b) > hi) continue;
            return [a, b];
        }
        const places2 = mixedLen ? randInt(Math.max(0, dp - 2), dp - 1) : dp;
        const a = `${w}.${fracDigits(dp)}`;
        let b;
        if (close) {
            b = places2 ? `${w}.${fracDigits(places2)}` : String(w);
        } else {
            let w2 = whole();
            if (w2 === w) continue;
            b = places2 ? `${w2}.${fracDigits(places2)}` : String(w2);
        }
        if (val(a) === val(b) || val(a) > hi || val(b) > hi) continue;
        return [a, b];
    }
    return [`${1}.${'5'.padEnd(dp, '1')}`, `${2}.${'1'.repeat(dp)}`];
}

function genCompare(q, skill, o0) {
    // LEVEL SETS: the item's own size and decimal places (the ticked levels in turn, easiest first); a page pattern that runs
    // in blocks of six (close / far, the mixed-length place) runs inside each level, on the item's place among its own level
    const o = { ...levelsAt('placevalue', skill, o0, _at) };
    const lvAt = levelIndexAt('placevalue', skill, o0, _at);
    o.band = Array.isArray(o.band) ? o.band[0] : o.band;
    const dp = Array.isArray(o.dp) ? Number(o.dp[0]) || 0 : 0;
    // (several levels ticked: how many the page mixes and which one this item is - the roles keep every one, evenly)
    const nLevels = [o0.band, o0.dp].reduce((n, l) => n * (Array.isArray(l) && l.length > 1 ? l.length : 1), 1);
    const levelMix = nLevels > 1 ? { of: nLevels, key: `${o.band}|${dp}`, axes: [o0.band, o0.dp].map((l) => (Array.isArray(l) ? l.length : 1)) } : null;
    // (what the page's Steps and Remember line are true of: `missing` - some pairs have different numbers of places - and `most`)
    const decPage = { decimals: true, missing: o0.lengths !== 'equal', most: Math.max(0, ...[].concat(o0.dp || 0).map(Number)) };
    const shift = nLevels > 1 ? 1 + Math.max(0, [].concat(o0.band).indexOf(o.band)) + Math.max(0, [].concat(o0.dp || 0).filter((d) => d > 0).indexOf(dp)) : 0;
    comparePlan(nLevels > 1 || dp > 0 || Number(o.band) >= 9999999);
    if (dp > 0) {
        genCompareDecimal(q, skill, o, dp, lvAt, shift);
        Object.assign(q.pv, decPage);
        if (q.cell && q.cell.payload) q.cell.payload.whole = true;   // (the digit counts are of the whole part)
        if (String(q.pv.a).split('.')[0] !== String(q.pv.b).split('.')[0]) q.noModel = true;   // (the Model shows every step: same whole part)
        if (levelMix) { q.pv.levelMix = levelMix; markWidest(q, o0); }
        return;
    }
    if (o.lengths === 'some') o.lengths = [0, 1, 1, 0, 0, 1][(((lvAt + shift) % 6) + 6) % 6] === 1 ? 'mixed' : 'equal';
    const atAll = _at;
    _at = lvAt;
    try { genCompareWhole(q, skill, o, atAll); } finally { _at = atAll; }
    // (a whole-number item of a page that also deals decimals: the page's steps must be true of both)
    if (q.pv && Array.isArray(o0.dp) && o0.dp.some((d) => Number(d) > 0)) Object.assign(q.pv, decPage);
    if (q.pv && q.pv.decimals && q.cell && q.cell.payload) q.cell.payload.whole = true;
    if (q.pv && q.pv.decimals) q.noModel = true;   // (a page that deals decimals models a decimal pair)
    if (q.pv && levelMix) { q.pv.levelMix = levelMix; markWidest(q, o0); }
}

/** The widest number the page's ticks can deal, on the cell: a page lays every pair out one way, by its widest (Reason It). */
function markWidest(q, o0) {
    if (!q.cell || !q.cell.payload) return;
    const one = (band, dp) => (dp > 0 ? `${fmt(Math.max(1, Math.floor(band / 10)))}.${'9'.repeat(dp)}` : fmt(band));
    const all = [].concat(o0.band).flatMap((b) => [].concat(o0.dp || 0).map((d) => one(Number(b), Number(d))));
    q.cell.payload.widest = all.reduce((m, t) => (t.length > m.length ? t : m), '');
}

function genCompareDecimal(q, skill, o, dp, lvAt, shift = 0) {
    const cap = capOf('placevalue', skill, o, 999);
    const P = comparePlan();
    const eq = planEq(P, _at);
    // (levels mixed: each level starts its block at its own place, so a page with one item a level still has same-whole-part pairs)
    const loc = (((lvAt + shift) % 6) + 6) % 6;
    const ord = eq ? 5 : [1, 3, 0, 2, 4, 1][loc];
    const close = o.closeness === 'close' || (o.closeness === 'some' && [0, 1, 1, 0, 1, 0][loc] === 1);
    const mixedLen = o.lengths === 'mixed' || (o.lengths === 'some' && [0, 1, 1, 0, 0, 1][loc] === 1);
    let [a, b] = compareDecimalPair(cap, dp, o, ord, close, mixedLen);
    const na = Number(a), nb = Number(b);
    const pad = mixedLen && ord === 3;
    if (na !== nb && (na > nb) !== (planSign(P, _at) === 1)) [a, b] = [b, a];
    const A = fmtDec(a), B = fmtDec(b);
    q.text = `Compare: ${A} ___ ${B}`;
    q.printText = 'Write <, > or = in the circle.';
    q.ans = Number(a) > Number(b) ? '>' : Number(a) < Number(b) ? '<' : '=';
    q.answerType = 'symbol';
    q.options = ['>', '<', '='];
    q.hint = 'Compare the whole parts first. Same whole part: compare the tenths, then the hundredths. A longer decimal is not always bigger.';
    q.skillLabel = 'Compare Numbers';
    q.visual = `<div style="display:flex;justify-content:center;align-items:center;gap:20px;color:#000;">`
        + `<div style="font-size:2rem;font-weight:700;">${A}</div>`
        + `<div style="width:2.2rem;height:2.2rem;border:1.5pt solid #000;border-radius:50%;"></div>`
        + `<div style="font-size:2rem;font-weight:700;">${B}</div></div>`;
    if (Number(a) === Number(b)) q.noModel = true;
    const wa = String(a).split('.')[0], wb = String(b).split('.')[0];
    q.pv = { kind: 'compare', a, b, dp, closeness: wa === wb ? 'close' : 'far', lengths: (String(a).split('.')[1] || '').length === (String(b).split('.')[1] || '').length ? 'equal' : 'mixed', ...(pad ? { pad: true } : {}) };
    setCell(q, { kind: 'compare', a, b, keyValue: q.ans, inPlace: true });
}

function genCompareWhole(q, skill, o, atAll) {
    const cap = capOf('placevalue', skill, o, 999);
    const P = comparePlan();
    const eq = o.lengths !== 'mixed' && planEq(P, atAll);
    // (the block-of-six place still deals the free item - ord 4 - and the two-digits-shorter mixed item - ord 0; the "=" is
    // the plan's, so the block's own "=" place deals an ordinary item)
    const ord0 = blockOrder(6)[slot(6)];
    const ord = eq ? 5 : ord0 === 5 ? 3 : ord0;
    // (the closeness pattern comparableSet deals: 'some' makes every other item close, not strictly alternate)
    const close = o.closeness === 'close' || (o.closeness === 'some' && [0, 1, 1, 0, 1, 0][slot(6)] === 1);
    let [a, b] = comparePair(cap, o, ord, close) || comparableSet(2, cap, o);
    if (eq) b = a;
    // the sign is the plan's, never the item's parity (N3); turning the pair keeps every property it was dealt for
    if (a !== b && (a > b) !== (planSign(P, atAll) === 1)) [a, b] = [b, a];
    q.text = `Compare: ${fmt(a)} ___ ${fmt(b)}`;
    q.printText = 'Write <, > or = in the circle.';
    q.ans = a > b ? '>' : a < b ? '<' : '=';
    q.answerType = 'symbol';
    q.options = ['>', '<', '='];
    q.hint = String(a).length !== String(b).length ? 'Count the digits first. More digits is the bigger number.'
        : 'Compare the digits from the left. The first place that is different decides.';
    q.skillLabel = 'Compare Numbers';
    q.visual = `<div style="display:flex;justify-content:center;align-items:center;gap:20px;color:#000;">`
        + `<div style="font-size:2rem;font-weight:700;">${fmt(a)}</div>`
        + `<div style="width:2.2rem;height:2.2rem;border:1.5pt solid #000;border-radius:50%;"></div>`
        + `<div style="font-size:2rem;font-weight:700;">${fmt(b)}</div></div>`;
    // (critic r1 F4: "=" is never a worked model - the Scripted Model and the Opener skip an item that carries `noModel` for
    // their Model; the Guided Model is the item with the most worked steps, which an "=" item never has)
    // (critic r2 N4: nor an item M6 gets RIGHT - a pair the ones place decides, 992,323 / 992,321 - whose worked example does
    // not tell the rule from the error; ws-pv-compare-pages MODEL-M6)
    if (a === b || !m6Wrong(a, b)) q.noModel = true;
    q.pv = { kind: 'compare', a, b, closeness: String(a)[0] === String(b)[0] && String(a).length === String(b).length ? 'close' : 'far', lengths: o.lengths || 'equal' };
    // (`inPlace`, lf-placevalue compare round: the sign is written in the circle - no working room - so the rows are held to the
    // ink: ws-empty-band read 35-40 % of every Independent, More practice and Test cell empty under the one line)
    setCell(q, { kind: 'compare', a, b, keyValue: q.ans, inPlace: true });
}

function genOrder(q, skill, o) {
    const cap = capOf('placevalue', skill, o, 999);
    const count = [3, 4, 5, 6].includes(Number(o.count)) ? Number(o.count) : 3;
    const nums = comparableSet(count, cap, o);
    const isAsc = skill === 'order_least_to_greatest';
    const sorted = [...nums].sort((x, y) => (isAsc ? x - y : y - x));
    let shown = shuffle([...nums]);
    if (shown.join() === sorted.join()) shown = shown.slice().reverse();
    q.text = isAsc ? 'Put the numbers in order. Start with the least.' : 'Put the numbers in order. Start with the greatest.';
    q.printText = isAsc ? 'Write the numbers in order. Start with the least.' : 'Write the numbers in order. Start with the greatest.';
    q.answerType = 'interactive';
    q.interactiveType = 'ordering';
    q.orderMode = 'click';
    q.orderDirection = isAsc ? 'asc' : 'desc';
    q.orderIcon = isAsc ? 'Least → Greatest' : 'Greatest → Least';
    q.numbers = shown;
    q.orderingItems = q.numbers;
    q.sortedNumbers = sorted;
    q.ans = sorted.join(',');
    q.printAnswer = sorted.map(fmt).join(', ');
    q.hint = isAsc ? 'Find the smallest number first, then the next smallest, and so on.'
        : 'Find the largest number first, then the next largest, and so on.';
    q.options = [];
    q.visual = '';
    q.skillLabel = 'Ordering';
    q.pv = { kind: 'order', nums: shown.slice(), dir: isAsc ? 'asc' : 'desc' };
    setCell(q, { kind: 'order', nums: shown.map(fmt), sorted: sorted.map(fmt), keyValue: q.printAnswer });
}

/* --------------------------------------------------------------------------- chart fill */

const ONES_W = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
    'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS_W = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
function words999(n) {
    const h = Math.floor(n / 100), r = n % 100;
    const out = [];
    if (h) out.push(`${ONES_W[h]} hundred`);
    if (r) out.push(r < 20 ? ONES_W[r] : TENS_W[Math.floor(r / 10)] + (r % 10 ? `-${ONES_W[r % 10]}` : ''));
    return out.join(' ');
}
/** The word name of a whole number below a thousand million ("forty thousand, three hundred six"). */
export function numberWords(n) {
    if (n === 0) return 'zero';
    const mil = Math.floor(n / 1e6), th = Math.floor(n / 1000) % 1000, r = n % 1000;
    const out = [];
    if (mil) out.push(`${words999(mil)} million`);
    if (th) out.push(`${words999(th)} thousand`);
    if (r) out.push(words999(r));
    return out.join(', ');
}

function genDigitChart(q, skill, o) {
    const cap = capOf('placevalue', skill, o, 99999);
    const [lo, hi] = digitSpan(cap);
    const nd = String(hi).length;
    // A zero place in every other item (an empty column is a wrong answer here, §13.3).
    const ds = digitsNumber(nd, { zero: slot(2) === 1 });
    let n = fromDigits(ds);
    if (n < lo || n > hi) n = randInt(lo, hi);
    const s = String(n);
    const places = Array.from({ length: s.length }, (_, i) => 10 ** (s.length - 1 - i));
    const source = o.source === 'word' || o.source === 'numeral' ? o.source : 'expanded';
    const parts = s.split('').map((d, i) => Number(d) * places[i]).filter(Boolean);
    const sourceText = source === 'word' ? numberWords(n) : source === 'numeral' ? fmt(n) : parts.map(fmt).join(' + ');
    q.text = `Write each digit in its place in the chart: ${sourceText}`;
    q.printText = 'Write each digit in its place in the chart.';
    q.target = n;
    q.places = places;
    q.ans = n;
    q.answerType = 'pv-digit-drag';
    q.hint = source === 'word' ? `Write the ${n >= 1e6 ? 'millions' : 'thousands'} first, then the ${n >= 1e6 ? 'thousands, ' : ''}hundreds, tens and ones. A place with nothing gets a 0.`
        : 'Each part goes in its own place. A place with no part gets a 0.';
    q.skillLabel = 'Place-Value Chart';
    q.printFormat = 'pv-cell';
    q.visual = '';
    q.options = [];
    q.pv = { kind: 'chart', n, places, source, sourceText };
    setCell(q, { kind: 'chart', n, places, source: sourceText, keys: s.split(''), keyValue: fmt(n) });
}

/* =========================================================================== ROUNDING */

const roundTo = (n, P) => Math.floor((n + P / 2) / P) * P;   // halfway rounds up (owner ruling 6)

/**
 * The number to round. `kind`: 'mid' (exactly halfway), 'across' (rounds up into the next place:
 * 96 -> 100, 951 -> 1,000), 'zero' (a zero in the deciding place: 305 -> 300), or 'plain'.
 * Never a multiple of the place (the "already rounded" guard), never below the place's floor.
 */
function roundNumber(P, cap, kind, avoidMid) {
    const lo = P + 1;
    const pickIn = (a, b) => randInt(Math.min(a, b), Math.max(a, b));
    if (kind === 'mid') {
        const mMax = Math.max(1, Math.floor((cap - P / 2) / P));
        return pickIn(1, mMax) * P + P / 2;
    }
    if (kind === 'across') {
        const jMax = Math.max(1, Math.floor((cap + P / 2) / (10 * P)));
        const j = pickIn(1, jMax);
        const n = j * 10 * P - pickIn(1, P / 2 - (avoidMid ? 1 : 0));
        if (n >= lo && n <= cap) return n;
    }
    if (kind === 'zero' && P >= 100) {
        const mMax = Math.max(1, Math.floor(cap / P) - 1);
        const n = pickIn(1, mMax) * P + pickIn(1, P / 10 - 1);
        if (n >= lo && n <= cap) return n;
    }
    // A plain item stays below the band's top step: the numbers just under the next place (96,
    // 97 ... for the nearest 10) belong to the one `across` item, so they do not crowd a page.
    const plainHi = cap - P > lo + P ? cap - P : cap;
    for (let t = 0; t < 60; t++) {
        const n = pickIn(lo, plainHi);
        if (n % P === 0) continue;
        if (n % P === P / 2) continue;       // a plain item is never halfway: halfway is dealt
        return n;
    }
    return lo + 1;
}

function dealRoundKind(o) {
    if (o.midpoint === 'only') return 'mid';
    const k = slot(6);
    if (k === 1 && o.midpoint !== 'never') return 'mid';
    if (k === 3) return 'across';
    if (k === 5) return 'zero';
    return 'plain';
}

function genNearest(q, skill, o) {
    const P = pvRoundPlace(skill, o);
    const cap = capOf('number_sense', skill, o, P * 10);
    const name = `the nearest ${fmt(P)}`;
    if (o.response === 'circle-all') {
        // RN-10: eight printed numbers, three to five of them round to T, with the near misses
        // either side of halfway (349 / 350 / 449 / 450 for 400).
        const tMin = P * 1;
        const tMax = Math.max(tMin, Math.floor((cap - P / 2) / P) * P);
        const T = randInt(tMin / P, tMax / P) * P;
        const inside = new Set([T - P / 2, T + P / 2 - 1]);
        const outside = new Set([T - P / 2 - 1, T + P / 2]);
        const want = 3 + slot(3);
        for (let t = 0; inside.size < want && t < 60; t++) {
            const v = randInt(T - P / 2, T + P / 2 - 1);
            if (v !== T && v > 0) inside.add(v);
        }
        for (let t = 0; inside.size + outside.size < 8 && t < 80; t++) {
            const v = randInt(Math.max(Math.ceil(P / 2), T - P * 2), Math.min(cap, T + P * 2));
            if (roundTo(v, P) !== T && v % P !== 0) outside.add(v);
        }
        const tiles = [...inside, ...outside].filter(v => v > 0 && v <= cap).sort((a, b) => a - b);
        const opts = tiles.map((v, i) => ({ id: 'opt' + i, label: fmt(v), correct: roundTo(v, P) === T }));
        q.text = `Circle every number that rounds to ${fmt(T)} (${name}).`;
        q.printText = q.text;
        q.options = opts;
        q.ans = opts.filter(x => x.correct).map(x => x.id);
        q.printAnswer = opts.filter(x => x.correct).map(x => x.label).join(', ');
        q.answerType = 'multi-select-check';
        q.circleAll = true;
        q.visual = '';
        q.hint = 'Find the two halfway numbers. Halfway rounds up.';
        q.skillLabel = `Round to ${fmt(P)}`;
        q.pv = { kind: 'circle', place: P, target: T, tiles };
        setCell(q, { kind: 'circle', target: T, tiles: opts.map(x => x.label), correct: opts.filter(x => x.correct).map(x => x.label), keyValue: q.printAnswer });
        return;
    }
    const kind = dealRoundKind(o);
    const n = roundNumber(P, cap, kind, o.midpoint === 'never');
    const lower = Math.floor(n / P) * P;
    const rounded = roundTo(n, P);
    const scope = ['notation', 'decision', 'judge'].includes(o.responseScope) ? o.responseScope : 'full';
    q.skillLabel = `Round to ${fmt(P)}`;
    q.options = [];
    q.pv = { kind: 'round', n, place: P, deal: kind, scope };
    // S2: `support` is a SET now. Its generation rungs are 'line' and 'cut' (line wins when both
    // are ticked); the chart and the marks ('round-pv', 'round-mark') are drawn round the cell at
    // render time. Nothing ticked (an old "none") is the bare number. A scalar is an old value.
    const sup = Array.isArray(o.support) ? o.support : [o.support === undefined || o.support === null ? 'cut' : o.support];
    const support = scope === 'full' ? (sup.includes('line') ? 'line' : sup.includes('cut') ? 'cut' : 'none') : 'cut';
    const strip = numeralTracksHTML(n, { cut: P, arrow: scope === 'full' || scope === 'judge' });
    if (scope === 'notation') {
        // RN-7a: find the place and the digit that decides — no rounding. Paper: underline and
        // circle on the strip; screen: the two digits typed in order.
        const dPlace = Math.floor(n / P) % 10;
        const dNext = Math.floor(n / (P / 10)) % 10;
        q.printText = `Underline the ${PLACE_WORD[P]} digit. Circle the digit after it.`;
        inlineBlanks(q, `${fmt(n)}: the ${PLACE_WORD[P]} digit is ___. The digit after it is ___.`, [[dPlace, dNext]], [2, 2]);
        q.ans = `${dPlace}, ${dNext}`;
        q.visual = `<div style="text-align:center;">${numeralTracksHTML(n, { cut: 0 })}</div>`;
        q.hint = `Find the letter of the ${PLACE_WORD[P]} place. The digit after it is to its right.`;
        q.pv.digits = [dPlace, dNext];
        setCell(q, { kind: 'round-notate', n, place: P, keyValue: q.ans });
        return;
    }
    if (scope === 'decision') {
        // RN-7b: round up or round down? One check box, no answer slot.
        q.text = `Round ${fmt(n)} to ${name}. Do you round up or round down?`;
        q.printText = 'Check one box: Round up or Round down.';
        q.answerType = 'multiple-choice';
        q.options = ['Round up', 'Round down'];
        q.ans = rounded > n ? 'Round up' : 'Round down';
        q.visual = `<div style="text-align:center;">${numeralTracksHTML(n, { cut: P })}</div>`;
        q.hint = 'Look at the digit after the cut line. 5 or more rounds up.';
        setCell(q, { kind: 'decide', n, place: P, labels: ['Round up', 'Round down'], keyValue: q.ans });
        return;
    }
    if (scope === 'judge') {
        // RN-14: a finished rounding in black; about half are wrong, each from §14.
        const wrongs = pvRoundingErrors(n, P);
        const isWrong = slot(2) === 1 && wrongs.length > 0;
        const shown = isWrong ? wrongs[Math.floor(_at / 2) % wrongs.length].value : rounded;
        q.text = `Check: ${fmt(n)} rounded to ${name} is ${fmt(shown)}. Is it correct?`;
        q.printText = 'Check the work. Check one box: Correct or Fix it.';
        q.answerType = 'multiple-choice';
        q.options = ['Correct', 'Fix it'];
        q.ans = isWrong ? 'Fix it' : 'Correct';
        q.printAnswer = isWrong ? `Fix it: ${fmt(rounded)}` : 'Correct';
        q.visual = `<div style="text-align:center;">${strip}<span style="font-size:1.9em;font-weight:700;color:#000;">${fmt(shown)}</span></div>`;
        q.hint = 'Round it yourself first. Then compare.';
        q.pv.shown = shown;
        q.pv.correct = rounded;
        setCell(q, { kind: 'judge', n, place: P, shown, correct: rounded, keyValue: q.printAnswer });
        return;
    }
    q.text = `Round ${fmt(n)} to ${name}.`;
    q.printText = q.text;
    q.ans = rounded;
    q.answerType = 'number';
    if (support === 'line') {
        q.visual = `<div style="text-align:center;">${roundingLineSVG({ lo: lower, hi: lower + P, n, lengthMm: 120, pxPerMm: SCREEN_PX_PER_MM })}</div>`;
        q.hint = `Is ${fmt(n)} nearer the left end or the right end? Halfway rounds up.`;
        setCell(q, { kind: 'round', n, place: P, support: 'line', lo: lower, hi: lower + P });
    } else if (support === 'none') {
        q.visual = '';
        q.hint = `Look at the digit after the ${PLACE_WORD[P]} place. 5 or more rounds up.`;
        setCell(q, { kind: 'round', n, place: P, support: 'none' });
    } else {
        q.visual = `<div style="text-align:center;">${strip}</div>`;
        q.hint = 'Look at the digit after the cut line. 5 or more rounds up.';
        setCell(q, { kind: 'round', n, place: P, support: 'cut' });
    }
}

function genRoundingVisual(q, skill, o) {
    const P = Number(o.place) || 10;
    // The band grows to fit the place ("to the nearest 1,000" needs numbers to 10,000).
    const cap = capOf('number_sense', skill, o, 100);
    const kind = dealRoundKind(o);
    // The line has 11 ticks, so the number sits on a tick: a multiple of P / 10.
    let n = roundNumber(P, cap, kind, o.midpoint === 'never');
    if (P >= 100) n = Math.round(n / (P / 10)) * (P / 10) || (P + P / 10);
    if (n % P === 0) n += P / 10;
    const lower = Math.floor(n / P) * P;
    const line = o.line === 'plotted' || o.line === 'ends' ? o.line : 'mark';
    const mid = !!o.midLabel;
    q.text = `Round ${fmt(n)} to the nearest ${fmt(P)}.`;
    q.printText = line === 'mark' ? `Mark ${fmt(n)} on the line. Round it to the nearest ${fmt(P)}.` : q.text;
    q.ans = roundTo(n, P);
    q.answerType = 'number';
    q.options = [];
    q.visual = `<div style="text-align:center;">${roundingLineSVG({ lo: lower, hi: lower + P, n, dot: line === 'plotted', mid, lengthMm: 120, pxPerMm: SCREEN_PX_PER_MM })}</div>`;
    q.hint = line === 'mark' ? `Mark ${fmt(n)} on the line. Is it nearer the left end or the right end? Halfway rounds up.`
        : `Is ${fmt(n)} nearer the left end or the right end? Halfway rounds up.`;
    q.skillLabel = 'Round on a Number Line';
    q.pv = { kind: 'round', n, place: P, deal: kind, line: [lower, lower + P], lineMode: line, midLabel: mid };
    setCell(q, { kind: 'round', n, place: P, support: 'line', lo: lower, hi: lower + P, dot: line === 'plotted', mark: line === 'mark', mid });
}

/**
 * Round on a number line to thousands and beyond (owner, 2026-09-25): round_nl_thousands /
 * _ten_thousands / _hundred_thousands. The number's SIZE is the skill; the place is its option.
 * The pupil places the number as a dot on the line (the ends are the two multiples of the place,
 * the halfway tick is marked and, by default, labelled), then writes the rounded number; the dot
 * drawn for them is the support that fades (`line: plotted`).
 *
 * Edge cases are dealt, never rolled (§2.3), one of each in a block of six: a halfway number
 * (rounds up), a number that rounds up across a bigger place (9,960 -> 10,000), a zero in a
 * middle place (40,508) and a number already on a multiple of the place (6,000 stays 6,000; owner
 * ruling 2026-09-25, an exception to the already-rounded guard for these three skills only).
 */
function roundNlNumber(R, P, kind) {
    const { lo, hi } = R;
    const inRange = (v) => v >= lo && v <= hi;
    const plain = () => {
        for (let t = 0; t < 80; t++) {
            const v = randInt(lo, hi);
            if (v % P === 0 || v % P === P / 2) continue;
            return v;
        }
        return lo + 1;
    };
    if (kind === 'mid') {
        const a = Math.ceil((lo - P / 2) / P), b = Math.floor((hi - P / 2) / P);
        if (a <= b) return randInt(Math.max(0, a), b) * P + P / 2;
    }
    if (kind === 'across') {
        // Just under a multiple of ten of the place, close enough to round up into it.
        const T = P * 10;
        const a = Math.ceil((lo + 1) / T), b = Math.floor((hi + P / 2) / T);
        for (let t = 0; t < 20 && a <= b; t++) {
            const v = randInt(a, b) * T - randInt(1, Math.max(1, P / 2 - 1));
            if (inRange(v) && v % P !== 0) return v;
        }
        // The place is above the number's own top place: an item that rounds up to it.
        for (let t = 0; t < 40; t++) { const v = randInt(lo, hi); if (v % P > P / 2) return v; }
    }
    if (kind === 'zero') {
        for (let t = 0; t < 40; t++) {
            const ds = String(plain()).split('');
            if (ds.length < 3) break;
            ds[randInt(1, ds.length - 2)] = '0';
            const v = Number(ds.join(''));
            if (inRange(v) && v % P !== 0 && v % P !== P / 2) return v;
        }
    }
    if (kind === 'multiple') {
        // On a multiple of the place (the dot sits on the line's left end tick). A place above the
        // number's top place has no multiple in range: a plain item then.
        const a = Math.max(1, Math.ceil(lo / P)), b = Math.floor(hi / P);
        if (a <= b) return randInt(a, b) * P;
    }
    return plain();
}

function genRoundNl(q, skill, o) {
    const R = ROUND_NL[skill];
    const P = R.places.includes(Number(o.place)) ? Number(o.place) : R.dflt;
    // Slot 4 is "already a multiple" (6,000 to the nearest 1,000 stays 6,000): owner ruling
    // 2026-09-25, "yes please allow" - a named exception to the family's already-rounded guard,
    // for these three skills only (ws-content-audit carries the matching exception).
    let kind = o.midpoint === 'only' ? 'mid' : ['plain', 'mid', 'across', 'zero', 'multiple', 'plain'][slot(6)];
    if (kind === 'mid' && o.midpoint === 'never') kind = 'plain';
    const n = roundNlNumber(R, P, kind);
    const lower = Math.floor(n / P) * P;
    const upper = lower + P;
    const rounded = roundTo(n, P);
    const plotted = o.line === 'plotted';
    const mid = o.midLabel !== false;
    const name = `the nearest ${fmt(P)}`;
    q.skillLabel = 'Round on a Number Line';
    q.options = [];
    q.visual = `<div style="text-align:center;">${roundingLineSVG({ lo: lower, hi: upper, n, dot: plotted, mid, lengthMm: 110, labelPt: 14, pxPerMm: SCREEN_PX_PER_MM })}</div>`;
    q.hint = `${fmt(n)} is between ${fmt(lower)} and ${fmt(upper)}. Is it before or after the halfway point, ${fmt(lower + P / 2)}? Halfway rounds up.`;
    q.pv = { kind: 'round', n, place: P, deal: kind, line: [lower, upper], lineMode: plotted ? 'plotted' : 'mark', midLabel: mid, nl: true };
    if (plotted) {
        q.text = `Round ${fmt(n)} to ${name}.`;
        q.printText = q.text;
        q.ans = rounded;
        q.answerType = 'number';
    } else {
        // Two parts, both marked: the dot (a tap on the screen line writes the number it lands on
        // into the first slot; within half a small tick counts as the number itself) and the
        // rounded number.
        inlineBlanks(q, `Tap the line to mark ${fmt(n)}: ___ Round it to ${name}: ___`, [[n, rounded]],
            [String(n).length + 1, String(rounded).length + 1]);
        q.printText = `Mark ${fmt(n)} with a dot. Round it to ${name}.`;
        q.ans = rounded;
        q.nlMark = { n, lo: lower, hi: upper, tol: P / 20 };
    }
    q.printAnswer = fmt(rounded);
    setCell(q, { kind: 'round', n, place: P, support: 'line', lo: lower, hi: upper, dot: plotted, mark: !plotted, mid,
        markWord: !plotted, tapMark: !plotted, keyValue: rounded });
}

/** RN-1: the two tens a number is between. */
function genBetweenTens(q, skill, o) {
    const cap = capOf('number_sense', skill, o, 100);
    let n = 0;
    for (let t = 0; t < 40; t++) { n = randInt(11, Math.max(11, cap - 1)); if (n % 10) break; }
    if (n % 10 === 0) n += 1;
    // A number just past a hundred (104: 100 and 110) and a teen are content (§2.3).
    if (slot(6) === 3 && cap >= 200) n = Math.floor(randInt(100, cap - 10) / 100) * 100 + randInt(1, 9);
    const lo = Math.floor(n / 10) * 10, hi = lo + 10;
    inlineBlanks(q, `${fmt(n)} is between ___ and ___.`, [[lo, hi]], [String(hi).length + 1, String(hi).length + 1]);
    q.printText = `${fmt(n)} is between ____ and ____.`;
    q.ans = `${fmt(lo)} and ${fmt(hi)}`;
    q.printAnswer = q.ans;
    q.visual = '';
    q.hint = 'Find the ten just before the number, and the ten just after it.';
    q.skillLabel = 'Between Two Tens';
    q.pv = { kind: 'between', n, place: 10, lo, hi };
    setCell(q, { kind: 'blanks', frame: `${fmt(n)} is between ____ and ____`, keys: [fmt(lo), fmt(hi)], keyValue: q.ans, words: true });
}

/** RN-2: mark a number on a line whose two ends are labelled. */
function genPlaceOnLine(q, skill, o) {
    const P = Number(o.span) || 10;
    const cap = capOf('number_sense', skill, o, P * 10);
    const tick = P / 10;
    // (a line to 50 may start at 0: 0 to 10 is part of it)
    const lo = randInt(cap <= 50 ? 0 : 1, Math.max(1, Math.floor(cap / P) - 1)) * P;
    // A tick inside the line, never an end; halfway is dealt one item in six.
    const k = slot(6) === 1 ? 5 : randInt(1, 9);
    const n = lo + k * tick;
    // The screen verb map turns a leading "Mark" into "Tap the line", which garbled this item
    // ("Tap the line 76 on the number line."), so the screen sentence is written with its own verb.
    q.text = `Tap ${fmt(n)} on the number line.`;
    q.printText = `Mark ${fmt(n)} on the number line.`;
    q.ans = n;
    q.answerType = 'number-line-extended';
    q.rangeMin = lo;
    q.rangeMax = lo + P;
    q.majorTickEvery = P;
    q.minorSnap = tick;
    q.tolerance = tick / 2 - 1e-9;
    q.numberType = 'integer';
    q.options = [];
    q.visual = '';
    q.hint = `Each small jump is ${fmt(tick)}. Count the jumps from ${fmt(lo)}.`;
    q.skillLabel = 'Mark a Number on a Line';
    q.pv = { kind: 'mark', n, span: P, line: [lo, lo + P] };
    setCell(q, { kind: 'line-mark', n, lo, hi: lo + P, keyValue: fmt(n) });
}

const SORT_PLACE = { round_sort_10: 10, round_sort_100: 100, round_sort_1000: 1000, round_sort_10000: 10000,
    round_sort_100000: 100000, round_sort_million: 1000000, round_sort_tenths: 0.1, round_sort_hundredths: 0.01 };

function genRoundSort(q, skill, o) {
    const P = SORT_PLACE[skill];
    const dec = P === 0.1 ? 1 : P === 0.01 ? 2 : 0;
    // Work in whole units: for a decimal sort one unit is one digit past the bins (0.01 for a
    // tenths sort), so the place is always 10 units and halfway is 5.
    const unit = dec ? 10 ** -(dec + 1) : 1;
    const Pu = dec ? 10 : P;
    const cap = dec ? Infinity : capOf('number_sense', skill, o, P * 10);
    // RS-2: bins one apart (a Neither column) or three in a row; decimal sorts keep two adjacent.
    const bins = dec ? 'adjacent' : (o.bins === 'apart' || o.bins === 'three' ? o.bins : 'adjacent');
    const span = bins === 'adjacent' ? 1 : 2;              // how many places the bins cover
    const mMin = dec ? (dec === 1 ? 1 : 40) : 1;
    const mMax = dec ? (dec === 1 ? 8 : 95) : Math.max(1, Math.floor(cap / P) - span);
    const Lu = randInt(mMin, Math.max(mMin, mMax)) * Pu;
    const binVals = bins === 'adjacent' ? [Lu, Lu + Pu] : bins === 'apart' ? [Lu, Lu + 2 * Pu] : [Lu, Lu + Pu, Lu + 2 * Pu];
    const count = Number(o.tiles) === 8 ? 8 : 6;
    const rnd = (u) => Math.floor((u + Pu / 2) / Pu) * Pu;
    // The numbers that can be dealt: every non-multiple from halfway below the first bin to
    // halfway above the last (minus one), inside the band.
    const loU = bins === 'adjacent' ? Lu + 1 : Math.max(1, Lu - Pu / 2);
    const hiU = bins === 'adjacent' ? Lu + Pu - 1 : Math.min(dec ? Infinity : cap, Lu + 2 * Pu + Pu / 2 - 1);
    const groups = bins === 'apart' ? [Lu, Lu + Pu, Lu + 2 * Pu] : binVals;   // apart: the middle is Neither
    const chosen = new Set();
    // Halfway, in every set (midpoint-seeded): the first bin's halfway number, and for three bins
    // or a Neither column the next halfway too (the Neither trap: 45 rounds to 50, not 40).
    if (o.midpoint !== 'never') {
        chosen.add(Lu + Pu / 2);
        if (bins !== 'adjacent' && Lu + Pu + Pu / 2 <= hiU) chosen.add(Lu + Pu + Pu / 2);
    }
    // The split is dealt, never rolled, and it CHANGES from item to item (round-3: every set split
    // 3 / 3, so the last numbers could be placed by counting): two bins take 2 / 4, 4 / 2 or 3 / 3
    // in turn; three groups take every group at least one.
    const inGroup = (u) => groups.indexOf(rnd(u));
    const quota = groups.length === 2
        ? (() => { const k = [2, 4, 3][slot(3)] + (count === 8 ? 1 : 0); return [k, count - k]; })()
        : groups.map((_, i) => Math.floor(count / groups.length) + (i < count % groups.length ? 1 : 0) + (i === slot(groups.length) ? 1 : 0) - (i === (slot(groups.length) + 1) % groups.length ? 1 : 0));
    const have = () => groups.map((_, i) => [...chosen].filter(u => inGroup(u) === i).length);
    for (let g = 0, t = 0; chosen.size < count && t < 400; t++, g++) {
        const gi = g % groups.length;
        if (have()[gi] >= quota[gi] && t < 300) continue;
        const target = groups[gi];
        const a = Math.max(loU, target - Pu / 2), b = Math.min(hiU, target + Pu / 2 - 1);
        if (a > b) continue;
        const u = randInt(a, b);
        if (u % Pu === 0) continue;
        chosen.add(u);
    }
    const units = shuffle([...chosen]).slice(0, count);
    const val = (u) => dec ? +(u * unit).toFixed(dec + 1) : u;
    const label = (u, d) => dec ? (u * unit).toFixed(d) : fmt(u);
    const place = dec ? (dec === 1 ? 'tenth' : 'hundredth') : PLACE_ONE[P];
    const binOf = (u) => { const r = rnd(u); const i = binVals.indexOf(r); return i >= 0 ? `bin_${i}` : 'bin_neither'; };
    const ans = {};
    units.forEach((u, i) => { ans['t' + i] = binOf(u); });
    q.text = `Sort the numbers by what they round to (nearest ${place}).`;
    q.printText = `Write each number under what it rounds to (nearest ${place}).`;
    q.ans = ans;
    q.answerType = 'dnd-generic';
    q.dndMode = 'categorize';
    q.tiles = units.map((u, i) => ({ id: 't' + i, label: label(u, dec + 1) }));
    q.bins = binVals.map((b, i) => ({ id: `bin_${i}`, label: label(b, dec) }));
    if (bins === 'apart') q.bins.push({ id: 'bin_neither', label: 'Neither' });
    q.options = [];
    q.visual = '';
    q.hint = 'Find the halfway number between each pair. Halfway rounds up.';
    q.skillLabel = `Sort: nearest ${place}`;
    const sorted = q.bins.map(b => units.filter(u => binOf(u) === b.id).map(u => label(u, dec + 1)));
    q.printAnswer = q.bins.map((b, i) => `${b.label}: ${sorted[i].join(', ') || '—'}`).join(' · ');
    const support = o.support === 'line' ? 'line' : 'none';
    q.pv = { kind: 'sort', place: P, tiles: units.map(val), bins: binVals.map(val), binMode: bins, support };
    const base = {
        kind: 'sort', bank: q.tiles.map(t => t.label), bins: q.bins.map(b => (b.id === 'bin_neither' ? 'neither' : `rounds to ${b.label}`)),
        rows: Math.max(2, ...sorted.map(l => l.length)) + 1, sorted, keyValue: q.printAnswer,
    };
    if (support === 'line') {
        // The number line from the first bin to the last: ten ticks a place, only the bins
        // labelled, so the pupil places each number and sees which end it is nearer.
        const ticks = 10 * (binVals.length === 2 && bins === 'adjacent' ? 1 : 2) + 1;
        const labels = {};
        binVals.forEach((b) => { labels[Math.round((b - Lu) / Pu * 10)] = label(b, dec); });
        q.visual = `<div style="text-align:center;">${pvLineSVG({ ticks, labels, lengthMm: 120, pxPerMm: SCREEN_PX_PER_MM })}</div>`;
        q.hint = 'Find each number on the line. Which labelled number is it nearest? Halfway rounds up.';
        q.cell = { template: 'pv-support', v: 1, payload: { picture: 'line', ticks, labels, base: { keyValue: q.printAnswer, ...base } } };
        q.printFormat = 'pv-cell';
    } else {
        setCell(q, base);
    }
}

/** RT-1 / RT-2: the rounding table — a whole column (or a whole row) blank, never one cell. */
function genRoundingTable(q, skill, o) {
    let places = (Array.isArray(o.places) && o.places.length ? o.places : [10, 100]).map(Number).filter(p => [10, 100, 1000, 10000].includes(p));
    if (!places.length) places = [10, 100];
    places.sort((a, b) => a - b);
    const top = places[places.length - 1];
    const cap = capOf('number_sense', skill, o, top * 10);
    const rowsN = 4;
    const nums = new Set();
    // One halfway number for the smallest place, and one chain-rounding trap (1,449: to the
    // nearest 1,000 it is 1,000, not 2,000 — M-R6) where two places are asked.
    const small = places[0];
    for (let t = 0; nums.size < rowsN && t < 200; t++) {
        let v;
        if (nums.size === 0) v = randInt(top / small + 1, Math.floor(cap / small) - 1) * small + small / 2;
        else if (nums.size === 1 && places.length >= 2) {
            const P2 = places[1];
            v = randInt(1, Math.max(1, Math.floor(cap / P2) - 1)) * P2 + P2 / 2 - small / 2;
        } else v = randInt(top + 1, cap - 1);
        if (v <= top || v >= cap || v % small === 0) continue;
        nums.add(v);
    }
    const rows = shuffle([...nums]);
    const blank = o.blank === 'row' ? 'row' : 'column';
    const table = rows.map(n => places.map(p => roundTo(n, p)));
    let text, sets, blankCells;
    if (blank === 'column') {
        const ci = slot(places.length);
        const P = places[ci];
        blankCells = rows.map((_, r) => [r, ci]);
        sets = [rows.map((_, r) => table[r][ci])];
        text = `Round each number to the nearest ${fmt(P)}. ${rows.map(n => `${fmt(n)}: ___`).join('  ')}`;
        q.printText = `Round each number to the nearest ${fmt(P)}. Fill in the column.`;
    } else {
        const ri = slot(rows.length);
        blankCells = places.map((_, c) => [ri, c]);
        sets = [places.map((_, c) => table[ri][c])];
        text = `Round ${fmt(rows[ri])}. ${places.map(p => `Nearest ${fmt(p)}: ___`).join('  ')}`;
        q.printText = `Round ${fmt(rows[ri])} to each place. Fill in the row.`;
    }
    inlineBlanks(q, text, sets, sets[0].map(v => String(v).length + 2));
    q.ans = sets[0].map(fmt).join('; ');
    q.printAnswer = q.ans;
    const isBlank = (r, c) => blankCells.some(([rr, cc]) => rr === r && cc === c);
    const cellsView = rows.map((n, r) => places.map((_, c) => (isBlank(r, c) ? null : table[r][c])));
    q.visual = `<div style="text-align:center;">${roundingTableHTML(rows, places, cellsView, { size: '1em' })}</div>`;
    q.hint = 'Round each number from the number itself, not from the column next to it.';
    q.skillLabel = 'Rounding Table';
    q.pv = { kind: 'table', rows, places, blank, cells: blankCells, keys: sets[0] };
    setCell(q, { kind: 'table', rows: rows.map(fmt), places, view: cellsView.map(r => r.map(v => (v === null ? null : fmt(v)))),
        keys: table.map(r => r.map(fmt)), keyValue: q.ans });
}

/* =========================================================================== ESTIMATION (ES, §12) */

const EST_IDS = new Set(['estimate_sum', 'estimate_diff', 'estimate_sums_diffs', 'estimate_products', 'estimate_quotient']);

/** A number in [P + 1, 10P - 1] that is not a multiple of P and not halfway (no tie to argue). */
function estOperand(P, lo, hi) {
    for (let t = 0; t < 60; t++) {
        const v = randInt(Math.max(P + 1, lo), Math.max(P + 1, hi));
        if (v % P && v % P !== P / 2) return v;
    }
    return P + 1;
}

function genEstimate(q, skill, o) {
    const task = skill === 'estimate_sum' || skill === 'estimate_diff' ? 'compute'
        : (o.task === 'closest' || o.task === 'reasonable' ? o.task : 'compute');
    let a, b, op, est, exact, P, compat = null;
    if (skill === 'estimate_quotient') {
        // ES-9: a nearby number the divisor goes into (compatible numbers), then divide.
        const pf = Number(o.place) || 1;
        const divisor = [3, 4, 5, 6, 7, 8, 9][randInt(0, 6)];
        // The dividend sits within a THIRD of the divisor of its compatible number, so one friendly
        // fact is clearly nearest (84 ÷ 9 -> 81 ÷ 9, never the two-way 85 ÷ 9), and it has at
        // least two digits (a 5 ÷ 3 "estimate" teaches nothing, 4.NBT.B.6).
        const off = pf === 1 ? Math.max(1, Math.floor(divisor / 3)) : Math.max(1, Math.floor(pf / 3));
        const quotCap = rangeCap(skill, divisor * 9 * pf + off);
        const qMax = Math.max(3, Math.min(9, Math.floor((quotCap - off) / (divisor * pf))));
        const qMin = Math.min(qMax, Math.max(2, Math.ceil((10 + off) / (divisor * pf))));
        est = randInt(qMin, qMax) * pf;
        compat = divisor * est;
        a = Math.max(1, compat + randInt(1, off) * (slot(2) ? 1 : -1));
        if (a === compat) a += 1;
        b = divisor;
        op = '÷';
        P = pf;
        exact = a / b;
    } else {
        const roundTo_ = Number(o.place) || 10;
        P = roundTo_;
        // The estimate owns its numbers (the place's two-digit multiples); only a mixed review's
        // Max Number narrows them, never below three of the place.
        const top = Math.max(3 * P, rangeCap(skill, P * 10 - 1));
        op = skill === 'estimate_sum' ? '+' : skill === 'estimate_diff' ? '−' : skill === 'estimate_products' ? '×' : (slot(2) === 0 ? '+' : '−');
        if (op === '×') {
            a = estOperand(P, P + 1, top);
            b = randInt(2, 9);
            est = roundTo(a, P) * b;
            exact = a * b;
        } else {
            // The edge cases are dealt, not rolled (§2.3): one item in six has a number exactly
            // halfway (45 -> 50, halfway rounds up) and one a number that rounds up into the next
            // place (97 -> 100).
            const edge = slot(6) === 1 ? 'mid' : slot(6) === 4 && top >= 10 * P - 1 ? 'across' : '';
            for (let t = 0; t < 60; t++) {
                a = estOperand(P, P + 1, top);
                b = estOperand(P, P + 1, top);
                if (edge === 'mid') a = randInt(1, Math.max(1, Math.floor((top - P / 2) / P))) * P + P / 2;
                if (edge === 'across') a = 10 * P - randInt(1, P / 2 - 1);
                if (op === '+') break;
                if (a < b) [a, b] = [b, a];
                if (roundTo(a, P) > roundTo(b, P)) break;       // the estimate is a real difference
            }
            est = op === '+' ? roundTo(a, P) + roundTo(b, P) : roundTo(a, P) - roundTo(b, P);
            exact = op === '+' ? a + b : a - b;
        }
    }
    const expr = `${fmt(a)} ${op} ${fmt(b)}`;
    const placeName = op === '÷' ? '' : `the nearest ${fmt(P)}`;
    const ra = op === '÷' ? compat : roundTo(a, P);
    const rb = op === '÷' || op === '×' ? b : roundTo(b, P);
    q.options = [];
    q.visual = '';
    q.skillLabel = { '+': 'Estimate Sums', '−': 'Estimate Differences', '×': 'Estimate Products', '÷': 'Estimate Quotients' }[op];
    q.pv = { kind: 'estimate', task, op, a, b, place: P, est, rounded: [ra, rb] };
    if (task === 'closest') {
        // ES-5: three printed estimates; the distractors are one place either side, or the
        // exact answer rounded at the wrong moment (M-G1).
        const step = op === '×' ? P * b : op === '÷' ? P : P;
        const cands = [est + step, est - step, est + 2 * step].filter(v => v > 0 && v !== est);
        const choices = shuffle([est, cands[0], cands[1] !== undefined ? cands[1] : cands[2]].filter(v => v !== undefined));
        q.text = `${expr} is closest to:`;
        q.printText = `Circle the closest estimate. ${expr}`;
        q.answerType = 'multiple-choice';
        q.options = choices.map(fmt);
        q.keepChoices = true;
        q.ans = fmt(est);
        q.hint = op === '÷' ? `Find a number near ${fmt(a)} that ${fmt(b)} goes into.` : `Round each number to ${placeName} first.`;
        q.pv.choices = choices;
        setCell(q, { kind: 'closest', expr, choices: choices.map(fmt), keyValue: q.ans });
        return;
    }
    if (task === 'reasonable') {
        // ES-6: an exact answer in black; HALF are genuinely reasonable (the true answer), dealt,
        // never rolled — the gate holds the page to 40-60% (§17 reasonable-balance). A wrong one
        // is off by a whole place (M-G4, a dropped or extra zero) or several of the place.
        const reasonable = Math.floor(_at / 2) % 2 === 0;
        const exactShown = op === '÷' ? Math.round(exact) : exact;
        let shown = exactShown;
        if (!reasonable) {
            const k = Math.floor(_at / 4) % 3;
            shown = k === 0 ? exactShown * 10 : k === 1 && exactShown >= 20 ? Math.round(exactShown / 10) : exactShown + (3 + (_at % 3)) * (op === '×' ? P * b : P);
            if (shown === exactShown) shown = exactShown * 10;
        }
        q.text = `Is this answer reasonable? ${expr} ${op === '÷' ? '≈' : '='} ${fmt(shown)}`;
        q.printText = `Estimate. Check one box: Reasonable or Not reasonable. ${expr} = ${fmt(shown)}`;
        q.answerType = 'multiple-choice';
        q.options = ['Reasonable', 'Not reasonable'];
        q.ans = reasonable ? 'Reasonable' : 'Not reasonable';
        q.hint = 'Estimate first. Is the answer close to your estimate?';
        q.pv.shown = shown;
        q.pv.reasonable = reasonable;
        setCell(q, { kind: 'decide', expr: `${expr} ${op === '÷' ? '≈' : '='} ${fmt(shown)}`, labels: ['Reasonable', 'Not reasonable'], keyValue: q.ans });
        return;
    }
    // Round, then compute: the two-line rewrite (RD-07) — the working frame: each changed number
    // in a box under the problem, then the estimate — or, as the fade (a `support: none` option
    // where the skill has one), the estimate alone. Every estimation skill gets the frame, so the
    // rounding step has a slot and a key (round-3: sums/diffs, products and quotients had none).
    const rewrite = o.support !== 'none';
    const lead = op === '÷' ? 'Find a near number that divides easily.'
        : op === '×' ? `Round the bigger number to ${placeName}.` : `Round each number to ${placeName}.`;
    q.printText = op === '÷' ? `${lead} Then divide. ${expr}` : op === '×' ? `${lead} Then multiply. ${expr}` : `${lead} Then estimate. ${expr}`;
    q.hint = op === '÷' ? `Find a number near ${fmt(a)} that ${fmt(b)} goes into. Then divide.`
        : op === '×' ? `Round ${fmt(a)} to ${placeName}. Keep ${fmt(b)}. Then multiply.` : `Round each number to ${placeName}. Then ${op === '+' ? 'add' : 'subtract'}.`;
    if (rewrite) {
        inlineBlanks(q, `${lead} ${expr} ≈ ___ ${op} ___ = ___`, [[ra, rb, est]]);
        q.ans = est;
        q.printAnswer = `${fmt(ra)} ${op} ${fmt(rb)} = ${fmt(est)}`;
        setCell(q, { kind: 'estimate', expr, op, keys: [fmt(ra), fmt(rb), fmt(est)], keyValue: q.printAnswer });
        return;
    }
    q.text = `${lead} ${expr} ≈ ?`;
    q.ans = est;
    q.answerType = 'number';
    setCell(q, { kind: 'frame', frame: `${expr} ≈ ____`, keyValue: est });
}

/* =========================================================================== entry points */

const PV_IDS = new Set(['identify', 'value', 'expand', 'combine', 'more_less_10', 'more_less_100',
    'place_value_disks', 'pv_disks_build', 'place_value_10x', 'unit_form', 'compare',
    'order_least_to_greatest', 'order_greatest_to_least', 'pv_digit_drag']);
const ROUND_IDS = new Set(['rounding_visual', 'nearest_10', 'nearest_100', 'nearest_1000', 'nearest_10000',
    'nearest_100000', 'nearest_million', 'between_tens', 'place_on_number_line', 'rounding_table', ...Object.keys(SORT_PLACE),
    ...Object.keys(ROUND_NL)]);

/** Place value ids rewritten in P9. Returns true when the item was generated (or refused) here. */
export function generatePvPlaceValue(q, skill) {
    if (!PV_IDS.has(skill)) return false;
    beginItem();
    const o = optsOf('placevalue', skill);
    if (refuse(q, 'placevalue', skill, o)) return true;
    if (skill === 'identify' || skill === 'value') genPlace(q, skill, o);
    else if (skill === 'expand' || skill === 'combine') genExpandCombine(q, skill, o);
    else if (skill === 'unit_form') genUnitForm(q, skill, o);
    else if (skill === 'more_less_10' || skill === 'more_less_100') genMoreLess(q, skill, o);
    else if (skill === 'place_value_disks' || skill === 'pv_disks_build') genDisks(q, skill, o);
    else if (skill === 'place_value_10x') genTimesTen(q, skill, o);
    else if (skill === 'compare') genCompare(q, skill, o);
    else if (skill === 'pv_digit_drag') genDigitChart(q, skill, o);
    else genOrder(q, skill, o);
    return true;
}

/** Rounding ids rewritten in P9. Returns true when the item was generated (or refused) here. */
export function generatePvRounding(q, skill) {
    if (!ROUND_IDS.has(skill)) return false;
    beginItem();
    const o = optsOf('number_sense', skill);
    if (refuse(q, 'number_sense', skill, o)) return true;
    if (skill === 'rounding_visual') genRoundingVisual(q, skill, o);
    else if (skill === 'between_tens') genBetweenTens(q, skill, o);
    else if (skill === 'place_on_number_line') genPlaceOnLine(q, skill, o);
    else if (skill === 'rounding_table') genRoundingTable(q, skill, o);
    else if (ROUND_NL[skill]) genRoundNl(q, skill, o);
    else if (SORT_PLACE[skill]) genRoundSort(q, skill, o);
    else genNearest(q, skill, o);
    return true;
}

/** Estimation ids rewritten in P9 step 8 (§12). Returns true when the item was generated here. */
export function generatePvEstimation(q, skill) {
    if (!EST_IDS.has(skill)) return false;
    beginItem();
    const o = optsOf('number_sense', skill);
    genEstimate(q, skill, o);
    return true;
}

/** The digit span of a band, for the older branches in gen-algebraic.js that now bind to it. */
export function pvSpan(categoryId, skillId, fallbackBand) {
    const o = optsOf(categoryId, skillId);
    return digitSpan(capOf(categoryId, skillId, o, fallbackBand));
}
export { refuse as pvRefuse, optsOf as pvOptions };
