// gen-flex-partition.js — lane flexpart (2027-01-01): one whole number split into parts in more than one way.
//
//   placevalue:flexible_partition "Partition Numbers in Different Ways" on the `part-whole` cell (sheet/cells/part-whole.js).
//   Its presets (to 1,000, to 10,000, to 1,000,000, three parts, many ways) are option values only (skill-presets.js).
//
// Options (skill-options.js, flexpart block):
//   fpTask   What to do (one or more): part (two parts, one missing) | three (three parts, one missing) | ways (the number once,
//            three number sentences under it)
//   band     Numbers to 99 … 999,999 (bounds the whole number)
//   fpMove   one: one ten (or hundred, thousand …) moves to the other part | more: two or more move
//   fpGap    Which part is missing: rest (what is left) | round (the part made of tens, hundreds …) | either
//   fpHelp   blocks (base-10 blocks, a ring round each part that is given; to 999) | none
//   fpLook   diagram (part-whole boxes) | bar (bar model)
//
// THE SPLIT is place value, never a subtraction with exchange: cut the number at a place, then move k of that place from the round
// part to the rest. 645 cut at tens, 1 ten moved: 630 + 15. k is always under the digit of that place, so nothing is exchanged.
// k = 0 is the standard partition: at most one in four. Every choice is dealt from the seeded rng through page-deal.js (L10).
import { state } from './state.js';
import { randInt } from './utils.js';
import { dealPick, freshDeal } from './page-deal.js';
import { optionsFor, normalizeOptions } from './skill-options.js';
import { k2Twin, PARTS_TEMPLATE, partsAnswer, partsDisplay } from './sheet/index.js';

export const FLEX_SKILLS = Object.freeze(['flexible_partition']);
export const FLEX_BANDS = Object.freeze([99, 999, 9999, 99999, 999999]);
const TASKS = ['part', 'three', 'ways'];

function optsOf(skillId) {
    const mine = state.skill === skillId && state.skillOptions && typeof state.skillOptions === 'object' ? state.skillOptions : {};
    try { return normalizeOptions('placevalue', skillId, mine); } catch (e) { /* fall through */ }
    const out = {};
    try { for (const d of optionsFor('placevalue', skillId)) out[d.id] = d.default; } catch (e) { /* none */ }
    return out;
}

const digitAt = (n, P) => Math.floor(n / P) % 10;
const any = (list) => list[randInt(0, list.length - 1)];
/** The places (10, 100 …) inside a number. */
const placesOf = (n) => { const out = []; for (let P = 10; P <= n; P *= 10) out.push(P); return out; };

/** A whole number of the band. Long numbers end in zeros, so the work is the split and not the copying of digits. */
function dealWhole(band) {
    const len = String(band).length;
    const zeros = any({ 2: [0, 0, 0, 0, 0, 1], 3: [0, 0, 0, 0, 1], 4: [0, 1, 1, 1, 2], 5: [1, 2, 2, 3], 6: [2, 3, 3, 4] }[len]);
    const unit = 10 ** zeros;
    return randInt(Math.ceil((2 * 10 ** (len - 1)) / unit), Math.floor(band / unit)) * unit;
}

/** Cut n at place P and move k of that place to the rest: [round, rest], or null when that is not a place-value split. */
export function cutAt(n, P, k) {
    const d = digitAt(n, P);
    if (k > 0 ? k >= d : d === 0 || n % P === 0) return null;
    const round = Math.floor(n / P) * P - k * P;
    return round > 0 && n - round > 0 ? [round, n - round] : null;
}

/** How many move: none (the standard partition), one, or two or more. */
const moves = (n, P, kind) => (kind === 'none' ? [0] : kind === 'one' ? [1] : Array.from({ length: Math.max(0, digitAt(n, P) - 2) }, (_, i) => i + 2));

function dealTwo(band, kind) {
    for (let t = 0; t < 400; t++) {
        const n = dealWhole(band);
        // a long number of two figures also splits the other way round: 250,000 = 150,000 + 100,000
        if (kind !== 'none' && band > 9999 && String(n).replace(/0+$/, '').length === 2 && randInt(0, 2) === 0) {
            const lead = 10 ** (String(n).length - 1), k = any(moves(n, lead, kind).concat(0));
            if (k > 0 && n - k * lead !== k * lead) return { n, parts: [n - k * lead, k * lead] };
        }
        const cuts = placesOf(n).flatMap((P) => moves(n, P, kind).map((k) => cutAt(n, P, k))).filter((c) => c && c[0] !== c[1]);
        if (cuts.length) return { n, parts: any(cuts) };
    }
    return { n: 45, parts: [30, 15] };
}

function dealThree(band, kind) {
    for (let t = 0; t < 600; t++) {
        const n = dealWhole(band);
        let parts = null;
        if (band === 99) {
            // tens, tens, and the rest: 45 = 30 + 10 + 5 (one ten on its own), 20 + 10 + 15 (and one moved)
            const tens = Math.floor(n / 10), b = kind === 'more' ? randInt(2, 3) : 1, k = kind === 'none' ? 0 : kind === 'one' ? 1 : randInt(1, 2);
            const a = tens - b - k;
            if (a < 1) continue;
            parts = [a * 10, b * 10, k * 10 + (n % 10)];
        } else {
            const P1 = any(placesOf(n).slice(1)), k1 = any(moves(n, P1, kind).concat(kind === 'none' ? [] : 0));
            const c1 = k1 === undefined ? null : cutAt(n, P1, k1);
            if (!c1) continue;
            const P2 = any(placesOf(c1[1]).filter((P) => P < P1).concat(10)), k2 = any(moves(c1[1], P2, kind).concat(kind === 'none' ? [] : 0));
            const c2 = k2 === undefined ? null : cutAt(c1[1], P2, k2);
            if (!c2 || (kind !== 'none' && k1 + k2 === 0)) continue;
            parts = [c1[0], ...c2];
        }
        if (parts.every((v) => v > 0) && new Set(parts).size === 3) return { n, parts };
    }
    return { n: 625, parts: [500, 110, 15] };
}

/** One number, three sentences: the round part goes down one step a line (one ten, or two tens for "two or more"). */
function dealWays(band, kind) {
    const s = kind === 'more' ? 2 : 1;
    for (let t = 0; t < 600; t++) {
        const n = dealWhole(band);
        const P = any(placesOf(n));
        const lines = [0, 1, 2].map((i) => cutAt(n, P, i * s));
        if (lines.every(Boolean)) return { n, lines };
    }
    return { n: 45, lines: [[40, 5], [30, 15], [20, 25]] };
}

const TEXT = {
    part: { text: (n) => `What is the missing part of ${n}?`, print: 'Write the missing part.', screen: 'Type the missing part.' },
    three: { text: (n) => `What is the missing part of ${n}?`, print: 'Write the missing part.', screen: 'Type the missing part.' },
    ways: { text: (n) => `What are the missing parts of ${n}?`, print: 'Write each missing part.', screen: 'Type each missing part.' },
};
const fmt = (v) => Number(v).toLocaleString('en-US');

function generateFlex(q) {
    const o = optsOf('flexible_partition');
    const band = FLEX_BANDS.includes(Number(o.band)) ? Number(o.band) : 99;
    const tasks = (Array.isArray(o.fpTask) ? o.fpTask : [o.fpTask]).filter((t) => TASKS.includes(t));
    const task = dealPick('flex:task', tasks.length ? tasks : ['part']);
    const more = o.fpMove === 'more';
    const look = o.fpLook === 'bar' ? 'bar' : 'diagram';
    const help = o.fpHelp === 'blocks' && band <= 999 ? 'blocks' : 'none';
    const gap = o.fpGap === 'round' || o.fpGap === 'either' ? o.fpGap : 'rest';
    // (one in six is the standard partition; "two or more" also deals a single move now and then, so the step before stays in view)
    const kind = dealPick(`flex:kind:${task}`, more ? ['more', 'one', 'none'] : ['one', 'none'], more ? [4, 1, 1] : [5, 1]);
    const col = gap === 'rest' ? 1 : gap === 'round' ? 0 : dealPick('flex:gap', [0, 1]);
    const col3 = gap === 'rest' ? 2 : gap === 'round' ? dealPick('flex:gap3r', [0, 1]) : dealPick('flex:gap3', [0, 1, 2]);
    const answersOf = (v) => (v.lines ? v.lines.map((l) => l[col]) : [v.parts[task === 'three' ? col3 : col]]);
    const v = freshDeal(`flex:${task}:${band}`, () => (task === 'three' ? dealThree(band, kind) : task === 'ways' ? dealWays(band, more ? 'more' : 'one') : dealTwo(band, kind)), {
        sig: (x) => String(x.n),
        tags: (x) => [`a${answersOf(x).join('.')}`, `g${(x.lines ? x.lines[0] : x.parts)[0]}`],
        caps: [1, band === 99 ? 3 : 1],
        window: 20, tries: 120,
    });
    const p = Object.assign({ task, band, n: v.n, digits: String(band).length, look, help }, v.lines ? { lines: v.lines, blank: col } : { parts: v.parts, blank: task === 'three' ? col3 : col });
    if (tasks.length > 1) p.mix = 1;                     // (a page of several tasks: the blocks stand under every diagram, so its rows are of one height)
    q.cell = { template: PARTS_TEMPLATE, v: 1, payload: p };
    q.ans = task === 'ways' ? partsAnswer(p) : Number(partsAnswer(p));
    q.answerType = task === 'ways' ? 'text' : 'number';
    q.printAnswer = partsDisplay(p);
    q.text = TEXT[task].text(fmt(p.n));
    q.printText = TEXT[task].print;
    q.screenInstr = TEXT[task].screen;
    q.skillLabel = 'Partition Numbers in Different Ways';
    const given = task === 'ways' ? null : p.parts.filter((_, i) => i !== p.blank).map(fmt);
    // (the help's Say line leaves the answer for the pupil to say)
    const said = (list) => list.reduce((a, x, i, all) => a + (i === 0 ? '' : i === all.length - 1 ? ' and ' : ', ') + x, '');
    q.sayText = `${fmt(p.n)} is ${said((p.lines ? p.lines[0] : p.parts).map((x, i) => (i === p.blank ? '___' : fmt(x))))}.`;
    q.hint = task === 'ways' ? `The round part changes on each line. What is left of ${fmt(p.n)}?` : `You have ${given.join(' and ')}. What is left of ${fmt(p.n)}?`;
    q.dupKey = `flex:${task}:${p.n}`;
    try { q.visual = k2Twin(PARTS_TEMPLATE, p); } catch (e) { q.visual = ''; }
    q.printFormat = tasks.length > 1 ? 'part-whole-mixed' : task === 'part' ? 'part-whole' : `part-whole-${task}`;
}

/** Fill `q` for one of FLEX_SKILLS. Returns true when it handled the skill. */
export function generateFlexPartition(q, skillId) {
    if (skillId === 'flexible_partition') { generateFlex(q); return true; }
    return false;
}
