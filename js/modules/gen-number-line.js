// gen-number-line.js — lane numberline (2027-01-01): whole numbers on number lines of every size.
//
//   number_sense:number_line_scales "Numbers on a Number Line" on the `scale-line` cell (sheet/cells/scale-line.js).
//   Its presets (to 20, to 1,000, to 10,000, to 1,000,000, estimate) are option values only (skill-presets.js).
//
// Options (skill-options.js, numberline block):
//   lineTask  What to do (one or more): read the arrow / write the missing numbers / mark the number / estimate
//   band      Numbers to: 10 … 10,000,000 (bounds every number on the line)
//   lineSpan  The line (one or more): whole (0 to the top number, 10 spaces; 20 spaces of 1 to 20) | part (one ten, one
//             hundred, one thousand … to the next, 10 spaces) | parts (4 or 5 spaces: 25s, 20s, 250s …)
//   ticks     Numbers on the line: one (every mark) | some (every 5th mark) | ends
//   lineHelp  Hint: none | space ("One space = __") | half (the middle of the line marked)
// Every choice is dealt from the seeded rng through page-deal.js (L10), one key per attribute.
import { state } from './state.js';
import { randInt } from './utils.js';
import { dealPick, freshDeal } from './page-deal.js';
import { optionsFor, normalizeOptions } from './skill-options.js';
import { k2Twin, SCALE_TEMPLATE, SCALE_TASKS, scaleAnswer, scaleDisplay, shownTicks, blanksFit, scaleFit } from './sheet/index.js';

export const NUMBER_LINE_SKILLS = Object.freeze(['number_line_scales']);
export const LINE_BANDS = Object.freeze([10, 20, 50, 100, 1000, 10000, 100000, 1000000, 10000000]);

function optsOf(skillId) {
    const mine = state.skill === skillId && state.skillOptions && typeof state.skillOptions === 'object' ? state.skillOptions : {};
    try { return normalizeOptions('number_sense', skillId, mine); } catch (e) { /* fall through */ }
    const out = {};
    try { for (const d of optionsFor('number_sense', skillId)) out[d.id] = d.default; } catch (e) { /* none */ }
    return out;
}

const list = (v, all, dflt) => { const a = (Array.isArray(v) ? v : [v]).filter((x) => all.includes(x)); return a.length ? a : dflt; };

/** Every line a page may draw for one task, band and span: [{lo, hi, n, step}]. */
export function scaleLines(task, band, span) {
    const out = [];
    const add = (lo, hi, n) => { const step = (hi - lo) / n; if (Number.isInteger(step)) out.push({ lo, hi, n, step }); };
    if (span === 'parts' && task !== 'estimate') {
        add(0, band, 4);
        add(0, band, 5);
        // from 1,000 up, also one hundred / thousand … to the next in 25s / 20s, 250s / 200s …
        if (band >= 1000) for (let lo = band / 10; lo < band; lo += band / 10) { add(lo, lo + band / 10, 4); add(lo, lo + band / 10, 5); }
    } else if (span === 'part' && band > 10) {
        // one ten / hundred / thousand … to the next; a line to 20 or 50 goes ten by ten
        const len = band <= 100 ? 10 : band / 10;
        for (let lo = band === 20 ? 0 : len; lo + len <= band; lo += len) add(lo, lo + len, 10);
    } else add(0, band, band === 20 ? 20 : 10);
    return out;
}

/** The places an estimate may ask for: twentieths of the line that are whole numbers, a tenth clear of each end. */
function estimatePlaces(ln) {
    const len = ln.hi - ln.lo;
    const n = len >= 20 && len % 20 === 0 ? 20 : 10;
    const at = [];
    for (let i = n / 10 + 1; i <= n - n / 10 - 1; i++) at.push(i);
    return { n, step: len / n, at };
}

/** A payload (before its marks are chosen). */
function base(task, band, ln, every, help, fit) {
    const e = task === 'estimate' ? estimatePlaces(ln) : null;
    return {
        task, band, lo: ln.lo, hi: ln.hi, n: e ? e.n : ln.n, step: e ? e.step : ln.step, every: task === 'estimate' ? 0 : every,
        at: -1, blanks: [], digits: String(band - 1).length, help, fit,
    };
}

/** The ticks an arrow or a mark item may ask for: inside the line, and not one of the fixed numerals of "every 5th". */
function places(p) {
    if (p.task === 'estimate') return estimatePlaces({ lo: p.lo, hi: p.hi }).at;
    const all = Array.from({ length: p.n - 1 }, (_, i) => i + 1);
    const fixed = p.every === 1 ? new Set() : new Set(shownTicks(p));
    return all.filter((i) => !fixed.has(i));
}

/** Two or three boxes that stand clear of each other; never three in an even row (L10: no pattern to copy). */
function dealBlanks(p) {
    const inside = places(p);
    const want = p.digits >= 6 || p.n <= 5 ? 2 : 3;
    for (let k = want; k >= 1; k--) {
        for (let t = 0; t < 120; t++) {
            const s = new Set();
            while (s.size < Math.min(k, inside.length)) s.add(inside[randInt(0, inside.length - 1)]);
            const b = [...s].sort((a, c) => a - c);
            if (b.length === k && blanksFit(p, b)) return b;
        }
    }
    return [inside[randInt(0, inside.length - 1)]];
}

const TEXT = {
    read: { text: 'What number is the arrow pointing to?', print: 'Write the number at the arrow.', screen: 'Type the number at the arrow.' },
    missing: { text: 'What numbers are missing from the line?', print: 'Write the missing numbers on the line.', screen: 'Type the missing numbers.' },
    mark: { text: 'Where is the number on the line?', print: 'Draw an arrow to the number on the line.', screen: 'Tap the line where the number goes.' },
    estimate: { text: 'About what number is the arrow pointing to?', print: 'Estimate. Write the number at the arrow.', screen: 'Estimate. Type the number at the arrow.' },
};

function generateScales(q) {
    const o = optsOf('number_line_scales');
    const band = LINE_BANDS.includes(Number(o.band)) ? Number(o.band) : 100;
    const tasks = list(o.lineTask, SCALE_TASKS, ['read']);
    const task = dealPick('scale:task', tasks);
    const spans = list(o.lineSpan, ['whole', 'part', 'parts'], ['whole', 'part']).filter((s) => !(s === 'part' && band === 10));
    const span = dealPick(`scale:span:${band}`, spans.length ? spans : ['whole']);
    const every = o.ticks === 'some' ? 5 : o.ticks === 'ends' ? 0 : 1;
    const help = ['space', 'half'].includes(o.lineHelp) ? o.lineHelp : 'none';
    const lines = scaleLines(task, band, span);
    // (one numeral size for every line this choice may deal: a page's rows never change size)
    const exact = tasks.some((t) => t !== 'estimate');
    const fit = scaleFit((spans.length ? spans : ['whole']).flatMap((s) => scaleLines(exact ? 'read' : 'estimate', band, s)), exact ? every : 0);
    const p = freshDeal(`scale:${task}:${band}:${span}`, () => {
        const ln = lines[randInt(0, lines.length - 1)];
        const c = base(task, band, ln, every, help, fit);
        if (task === 'missing') c.blanks = dealBlanks(c);
        else { const at = places(c); c.at = at[randInt(0, at.length - 1)]; }
        return c;
    }, {
        sig: (v) => `${v.lo}:${v.n}:${v.at}:${v.blanks.join('.')}`,
        tags: (v) => [`at${v.task === 'missing' ? v.blanks[0] : v.at}`, `lo${v.lo}`],
        caps: [3, lines.length > 4 ? 4 : 99],
        window: 12,
    });
    if (task === 'estimate') { const tenth = (p.hi - p.lo) / 10, v = p.lo + p.at * p.step; p.range = [v - tenth, v + tenth]; }
    if (tasks.length > 1) p.mixed = true;                  // each cell says its own task (scale-line.js DO)
    q.cell = { template: SCALE_TEMPLATE, v: 1, payload: p };
    q.ans = task === 'missing' && p.blanks.length > 1 ? scaleAnswer(p) : Number(scaleAnswer(p));
    q.answerType = task === 'missing' && p.blanks.length > 1 ? 'text' : 'number';
    q.printAnswer = scaleDisplay(p);
    if (p.range) q.acceptRange = p.range.slice();         // every screen host marks any number in the range right (range-answer.js)
    q.text = TEXT[task].text;
    q.printText = TEXT[task].print;
    q.screenInstr = TEXT[task].screen;
    q.skillLabel = 'Numbers on a Number Line';
    // (the help's Say line leaves the answer for the pupil to say; the number to mark is given, so it is said whole)
    q.sayText = task === 'mark' ? `The arrow is at ${scaleDisplay(p)}.` : task === 'estimate' ? 'The arrow is at about ___.'
        : task === 'read' ? 'The arrow is at ___.' : p.blanks.length > 1 ? `The missing numbers are ${p.blanks.map(() => '___').join(', ').replace(/, ___$/, ' and ___')}.` : 'The missing number is ___.';
    q.hint = task === 'estimate'
        ? `Find halfway first: it is ${(p.lo + (p.hi - p.lo) / 2).toLocaleString('en-US')}. Is the arrow before or after it?`
        : `The line has ${p.n} equal spaces. Find what one space is worth. Then count the spaces.`;
    q.dupKey = `scale:${task}:${p.lo}:${p.hi}:${p.n}:${task === 'missing' ? p.blanks.join('.') : p.at}`;
    try { q.visual = k2Twin(SCALE_TEMPLATE, p); } catch (e) { q.visual = ''; }
    q.printFormat = p.mixed ? 'scale-line-mixed' : task === 'read' ? 'scale-line' : `scale-line-${task}`;
}

/** Fill `q` for one of NUMBER_LINE_SKILLS. Returns true when it handled the skill. */
export function generateNumberLine(q, skillId) {
    if (skillId === 'number_line_scales') { generateScales(q); return true; }
    return false;
}
