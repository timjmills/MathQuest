// js/modules/sheet/providers/number-line.js
// The provider of number_sense:number_line_scales (lane numberline, 2027-01-01), the `scale-line` cell. Everything is
// read from the item's payload, so the strings, the worked steps and the wrong answer follow the item (L6). The presets
// (to 20, to 1,000, to 10,000, to 1,000,000, estimate) read this provider (contract.js getProvider).
//
// The one method of every task: find what one space is worth, then count the spaces.
// Misconceptions (build-specs nl_20; the brief):
//   counts-ticks     counts the marks, the first one too, so the answer is one space too far
//   space-is-one     counts every space as 1
//   wrong-end        counts from the other end of the line
//   ignores-halfway  (estimate) does not look at the middle of the line first
//
// Pure module (SCC-01).

import { registerSkill } from '../contract.js';
import { strings, step as rawStep, clampSteps, chooseWrong, fmt } from './util.js';

const lineOf = (q) => (q && q.cell && q.cell.template === 'scale-line' && q.cell.payload) || null;
const nb = (t) => String(t).replace(/ ([×+=−]) /g, '\u00a0$1\u00a0');
const step = (text, marks) => rawStep(nb(text), marks);
const val = (p, i) => p.lo + i * p.step;
const spaces = (n) => `${n} space${n === 1 ? '' : 's'}`;
const half = (p) => p.lo + (p.hi - p.lo) / 2;
const sideOf = (p) => { const v = val(p, p.at), m = half(p); return v === m ? 'at' : v < m ? 'before' : 'after'; };

const BY_TASK = {
    read: {
        iCan: 'I Can read a number on a number line', instructionKey: 'line-arrow',
        steps: ['Look at the two ends.', 'Find one space.', 'Count the spaces.', 'Write the number.'],
        say: 'Each space is __. The arrow is at __.',
        sayValues: (q) => { const p = lineOf(q); return p ? [fmt(p.step), fmt(val(p, p.at))] : null; },
    },
    missing: {
        iCan: 'I Can write missing numbers on a number line', instructionKey: 'line-missing',
        steps: ['Look at the two ends.', 'Find one space.', 'Count the spaces.', 'Write each number.'],
        say: 'Each space is __. The first missing number is __.',
        sayValues: (q) => { const p = lineOf(q); return p && p.blanks.length ? [fmt(p.step), fmt(val(p, p.blanks[0]))] : null; },
    },
    mark: {
        iCan: 'I Can mark a number on a number line', instructionKey: 'line-draw-arrow',
        steps: ['Look at the two ends.', 'Find one space.', 'Count the spaces.', 'Draw the arrow.'],
        say: 'Each space is __. The arrow is at __.',
        sayValues: (q) => { const p = lineOf(q); return p ? [fmt(p.step), fmt(val(p, p.at))] : null; },
    },
    estimate: {
        iCan: 'I Can estimate a number on a number line', instructionKey: 'line-estimate',
        steps: ['Look at the two ends.', 'Find halfway.', 'Before or after halfway?', 'Write a near number.'],
        say: 'Halfway is __. The arrow is at about __.',
        sayValues: (q) => { const p = lineOf(q); return p ? [fmt(half(p)), fmt(val(p, p.at))] : null; },
    },
};
// (the lesson chart's own step words, Rule and Remember line follow the task its example deals: lessons/families/placevalue.js
// `ruleFromItems`. Reading is the routine as written)
for (const k of ['missing', 'mark', 'estimate']) BY_TASK[k].lessonSteps = BY_TASK[k].steps;
Object.assign(BY_TASK.estimate, { remember: 'Halfway helps you find a near number.', lessonRule: 'Find halfway. Then estimate.' });
const STRINGS = Object.fromEntries(Object.entries(BY_TASK).map(([k, d]) => [k, strings({ ...d, vocabulary: k === 'estimate' ? ['number line', 'halfway', 'estimate'] : ['number line', 'space', 'mark'] })]));

// A page that mixes tasks: one title and one line; each cell says its own task (scale-line.js DO).
const MIXED = Object.fromEntries(Object.entries(BY_TASK).map(([k, d]) => [k, strings({ ...d, iCan: 'I Can use a number line', instructionKey: 'line-mixed',
    steps: ['Look at the two ends.', 'Find one space or halfway.', 'Find the place.', 'Write or draw.'], vocabulary: ['number line', 'space', 'halfway'] })]));

/** The task of a page: the item's; else the option's (one task ticked); else the first item's printFormat; else read. */
function lineStrings(ref = {}) {
    const p = lineOf(ref && ref.q);
    const o = ref && ref.opts && ref.opts.lineTask;
    const own = Array.isArray(o) ? (o.length === 1 ? o[0] : null) : o;
    const f = /^scale-line-(\w+)$/.exec(String((ref && ref.printFormat) || ''));
    const t = [p && p.task, own, f && f[1], ref && ref.skillId === 'number_line_estimate' ? 'estimate' : null].find((x) => x && STRINGS[x]) || 'read';
    const mixed = (p && p.mixed) || (Array.isArray(o) && o.length > 1) || (f && f[1] === 'mixed');
    return (mixed ? MIXED : STRINGS)[t](ref);
}
lineStrings.def = STRINGS.read.def;

/** "0, 10, 20, 30" - the count along the line, short enough to say on one line: past 5 spaces, or 36 letters, the first two and the last. */
function countWords(p, to) {
    const all = [];
    for (let i = 1; i <= to; i++) all.push(fmt(val(p, i)));
    if (all.length <= 5 && (all.length <= 2 || all.join(', ').length <= 36)) return all.join(', ');
    return `${all.slice(0, 2).join(', ')} … ${all[all.length - 1]}`;
}

function lineWorked(q) {
    const p = lineOf(q);
    if (!p) return [];
    const ends = step(`The ends are ${fmt(p.lo)} and ${fmt(p.hi)}.`);
    if (p.task === 'estimate') {
        const v = val(p, p.at), side = sideOf(p);
        return clampSteps([
            ends,
            step(`Halfway is ${fmt(half(p))}.`),
            step(side === 'at' ? 'The arrow is halfway.' : `The arrow is ${side} halfway.`),
            step(`The arrow is at about ${fmt(v)}. Write ${fmt(v)}.`, [{ slot: 'answer', value: String(v) }]),
        ]);
    }
    const one = step(`${spaces(p.n)} from ${fmt(p.lo)} to ${fmt(p.hi)}. Each space is ${fmt(p.step)}.`, [{ slot: 'space', value: fmt(p.step) }]);
    if (p.task === 'missing') {
        const b = p.blanks;
        return clampSteps([
            ends, one,
            step(`Count ${spaces(b[0])} from ${fmt(p.lo)}: ${countWords(p, b[0])}.`, [{ slot: 'work', value: 'count' }]),
            step(`Write ${b.map((i) => fmt(val(p, i))).join(', ').replace(/, ([^ ]+)$/, ' and $1')}.`, b.map((i, k) => ({ slot: `b${k}`, value: String(val(p, i)) }))),
        ]);
    }
    const v = val(p, p.at);
    return clampSteps([
        ends, one,
        step(`Count ${spaces(p.at)} from ${fmt(p.lo)}: ${countWords(p, p.at)}.`, [{ slot: 'work', value: 'count' }]),
        step(p.task === 'mark' ? `Draw the arrow at ${fmt(v)}.` : `The arrow is at ${fmt(v)}. Write ${fmt(v)}.`, [{ slot: 'answer', value: String(v) }]),
    ]);
}

function lineWrong(q) {
    const p = lineOf(q);
    if (!p) return null;
    const c = [];
    if (p.task === 'missing') {
        const right = p.blanks.map((i) => val(p, i));
        // the box that goes wrong: the first whose wrong number stays on the line and differs from every right one
        const put = (k, w, misconception, explain) => {
            if (w === right[k] || w <= p.lo || w >= p.hi || right.includes(w)) return;
            const got = right.slice(); got[k] = w;
            const slots = {}; got.forEach((x, j) => { slots[`b${j}`] = String(x); });
            c.push({ value: got.join(', '), slot: `b${k}`, slots, misconception, explain });
        };
        p.blanks.forEach((i, k) => {
            if (p.step !== 1) put(k, val(p, i - 1) + 1, 'space-is-one', `Added 1 after ${fmt(val(p, i - 1))}; each space is ${fmt(p.step)}.`);
            put(k, val(p, i + 1), 'counts-ticks', `Counted one mark too many; ${fmt(right[k])} is ${spaces(i)} from ${fmt(p.lo)}.`);
        });
        return chooseWrong(q, c);
    }
    const v = val(p, p.at);
    const put = (w, misconception, explain) => {
        if (w === v || w <= p.lo || w >= p.hi) return;
        if (p.range && w >= p.range[0] && w <= p.range[1]) return;      // an estimate inside the range is right
        c.push({ value: String(w), slot: 'answer', slots: { answer: String(w) }, misconception, explain });
    };
    if (p.task === 'estimate') {
        const m = half(p);
        put(p.lo + p.hi - v, 'wrong-end', `Measured from the wrong end; the arrow is ${sideOf(p)} halfway (${fmt(m)}).`);
        const q1 = p.lo + Math.round((p.n * (v <= m ? 0.8 : 0.2))) * p.step;
        put(q1, 'ignores-halfway', `Did not find halfway first; halfway is ${fmt(m)} and the arrow is ${sideOf(p) === 'at' ? 'there' : `${sideOf(p)} it`}.`);
        return chooseWrong(q, c);
    }
    put(v + p.step, 'counts-ticks', `Counted the marks, the first one too; it is ${spaces(p.at)} from ${fmt(p.lo)}.`);
    if (p.task === 'mark') put(v - p.step, 'counts-ticks', `Stopped one space too soon; it is ${spaces(p.at)} from ${fmt(p.lo)}.`);
    if (p.step !== 1 && p.task === 'read') put(p.lo + p.at, 'space-is-one', `Counted each space as 1; each space is ${fmt(p.step)}.`);
    put(p.lo + p.hi - v, 'wrong-end', `Counted from ${fmt(p.hi)}, the wrong end; count from ${fmt(p.lo)}.`);
    return chooseWrong(q, c);
}

registerSkill('number_sense:number_line_scales', {
    strings: lineStrings,
    groupText: true,
    misconceptions: ['counts-ticks', 'space-is-one', 'wrong-end', 'ignores-halfway'],
    workedSteps: lineWorked,
    wrongAnswer: lineWrong,
    footprint: { kind: 'picture', factLike: false, maxCols: 1 },
});
