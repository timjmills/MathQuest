// js/modules/sheet/providers/part-whole.js
// The provider of placevalue:flexible_partition (lane flexpart, 2027-01-01), the `part-whole` cell. Everything is read from the
// item's payload, so the strings, the worked steps and the wrong answer follow the item (L6). The presets (to 1,000, to 10,000, to
// 1,000,000, three parts, many ways) read this provider (contract.js getProvider).
//
// The one method of every task: read the whole, look at the part you have, what is left?, check that the parts make the whole.
// Misconceptions (design/lessons-first/briefs/flexpart.md, 8):
//   splits-digits    writes a digit, not its value: 45 = [3] + 15
//   forgets-moved    keeps the ones and forgets the ten that moved: 45 = 30 + [5]
//   wrong-place      puts the moved ten in the wrong place: 45 = 30 + [6], 245 = 100 + [55]
//   only-standard    says 30 + 15 is wrong, because only 40 + 5 is right (True or False?: its true statements are not standard)
//   whole-again      writes the whole number again
//
// Pure module (SCC-01).

import { registerSkill } from '../contract.js';
import { strings, step, clampSteps, chooseWrong, fmt } from './util.js';

const partsOf = (q) => (q && q.cell && q.cell.template === 'part-whole' && q.cell.payload) || null;
const and = (list) => list.reduce((a, x, i, all) => a + (i === 0 ? '' : i === all.length - 1 ? ' and ' : ', ') + x, '');
const filled = (p) => (p.lines ? p.lines[0] : p.parts);

const STEPS = ['Read the whole number.', 'Look at the part you have.', 'What is left? Write it.', 'Check: do the parts make the whole?'];
const REMEMBER = 'The parts change. The whole stays the same.';
const BY_TASK = {
    part: {
        iCan: 'I Can partition a number in different ways', instructionKey: 'part-missing', steps: STEPS,
        say: '__ is __ and __.', sayValues: (q) => { const p = partsOf(q); return p ? [fmt(p.n), ...filled(p).map(fmt)] : null; },
    },
    three: {
        iCan: 'I Can partition a number into three parts', instructionKey: 'part-missing',
        steps: ['Read the whole number.', 'Look at the two parts you have.', 'What is left? Write it.', 'Check: do the parts make the whole?'],
        say: '__ is __, __ and __.', sayValues: (q) => { const p = partsOf(q); return p ? [fmt(p.n), ...filled(p).map(fmt)] : null; },
    },
    ways: {
        iCan: 'I Can partition one number in many ways', instructionKey: 'part-missing-each',
        steps: ['Read the whole number.', 'Look at the part on each line.', 'What is left? Write it.', 'Check: does each line make the whole?'],
        say: '__ is __ and __.', sayValues: (q) => { const p = partsOf(q); return p ? [fmt(p.n), ...filled(p).map(fmt)] : null; },
    },
};
for (const d of Object.values(BY_TASK)) Object.assign(d, { vocabulary: ['whole', 'part', 'partition'], lessonSteps: d.steps, remember: REMEMBER, lessonRule: 'What is left?' });
const STRINGS = Object.fromEntries(Object.entries(BY_TASK).map(([k, d]) => [k, strings(d)]));
// (a page that mixes the tasks: one title, and one line that is true of every cell)
const MIXED = Object.fromEntries(Object.entries(BY_TASK).map(([k, d]) => [k, strings({ ...d, iCan: BY_TASK.part.iCan, instructionKey: 'part-missing-each' })]));

/** The task of a page: the item's; else the option's (one ticked); else the first item's printFormat; else two parts. */
function partStrings(ref = {}) {
    const p = partsOf(ref && ref.q);
    const o = ref && ref.opts && ref.opts.fpTask;
    const own = Array.isArray(o) ? (o.length === 1 ? o[0] : null) : o;
    const f = /^part-whole-(\w+)$/.exec(String((ref && (ref.printFormat || (ref.q && ref.q.printFormat))) || ''));
    const preset = { flex_partition_three: 'three', flex_partition_ways: 'ways' }[ref && ref.skillId];
    const t = [p && p.task, own, f && f[1], preset].find((x) => x && STRINGS[x]) || 'part';
    const mixed = (Array.isArray(o) && o.length > 1) || (f && f[1] === 'mixed');
    return (mixed ? MIXED : STRINGS)[t](ref);
}
partStrings.def = STRINGS.part.def;

/* ------------------------------------------------------------------ words for a part */
const PLACE = [[100000, 'hundred thousand', 'hundred thousands'], [10000, 'ten thousand', 'ten thousands'], [1000, 'thousand', 'thousands'], [100, 'hundred', 'hundreds'], [10, 'ten', 'tens'], [1, 'one', 'ones']];
const count = (n, one, many) => `${n} ${n === 1 ? one : many}`;
/** "1 ten and 5 ones", "1 thousand and 450", "3 tens". */
function inWords(v) {
    if (v < 1000) return and(PLACE.slice(3).map(([P, o, m]) => [Math.floor(v / P) % 10, o, m]).filter(([d]) => d).map(([d, o, m]) => count(d, o, m)));
    const th = Math.floor(v / 1000), rest = v % 1000;
    return `${count(th, 'thousand', 'thousands')}${rest ? ` and ${rest}` : ''}`;
}
const areLeft = (v) => `${inWords(v)} ${/^1 (one|ten|hundred|thousand)$/.test(inWords(v)) ? 'is' : 'are'} left.`;

function partSteps(q) {
    const p = partsOf(q);
    if (!p) return [];
    const whole = step(`The whole is ${fmt(p.n)}.`);
    if (p.task === 'ways') {
        const line = (i) => { const [a, b] = p.lines[i], g = p.lines[i][1 - p.blank], m = p.lines[i][p.blank];
            return step(`${['Line 1', 'Line 2', 'Line 3'][i]}: you have ${fmt(g)}. Write ${fmt(m)}.${i ? '' : ` ${fmt(a)} and ${fmt(b)} make ${fmt(p.n)}.`}`, [{ slot: `b${i}`, value: String(m) }]); };
        return clampSteps([whole, line(0), line(1), line(2)]);
    }
    const given = p.parts.filter((_, i) => i !== p.blank), miss = p.parts[p.blank];
    return clampSteps([
        whole,
        step(given.length > 1 ? `You have ${and(given.map(fmt))}.` : `You have ${fmt(given[0])}: ${inWords(given[0])}.`, [{ slot: 'work', value: 'ring' }]),
        step(`${areLeft(miss)} Write ${fmt(miss)}.`.replace(/^./, (c) => c.toUpperCase()), [{ slot: 'answer', value: String(miss) }]),
        step(`Check: ${and(p.parts.map(fmt))} make ${fmt(p.n)}.`),
    ]);
}

/* ------------------------------------------------------------------ the wrong answers */
/** The wrong numbers a pupil writes for one missing part: [[value, misconception, explain]], each different from the right one. */
function wrongsFor(n, parts, blank) {
    const miss = parts[blank], c = [];
    const put = (v, id, explain) => { if (Number.isInteger(v) && v > 0 && v !== miss && v <= n && !c.some((x) => x[0] === v)) c.push([v, id, explain]); };
    const all = `The parts of ${fmt(n)} must make ${fmt(n)}: ${fmt(miss)} is missing.`;
    const last = blank === parts.length - 1;
    const lead = PLACE.map(([P]) => P).find((P) => miss >= P) || 1;
    if (last) {
        // what is left: the ten (hundred, thousand) that moved is forgotten, or written one place too low
        const top = Math.floor(miss / lead), tail = miss % lead;
        // (moved: the whole's own digit of that place is not the missing part's - 45 = 30 + 15; 40 + 5 moves nothing)
        const moved = lead > 1 && miss > n % lead && !(miss === n % (lead * 10));
        const word = (PLACE.find(([P]) => P === lead) || [])[1];
        if (moved && tail) put(tail, 'forgets-moved', `Forgot the ${word} that is left over. ${all}`);
        if (moved && lead >= 10) put(tail + top * (lead / 10), 'wrong-place', `Put the ${word} that is left in the wrong place. ${all}`);
        if (!moved) put(miss * 10, 'wrong-place', `Put ${fmt(miss)} one place too high. ${all}`);
        put(n, 'whole-again', `Wrote the whole again. ${fmt(n)} is the whole, not a part. ${all}`);
    } else {
        // a round part: its digit for its value, or the whole's tens with none moved
        const digit = miss / 10 ** ((String(miss).match(/0+$/) || [''])[0].length);
        put(miss + lead, 'forgets-moved', `Did not see that ${fmt(parts[parts.length - 1])} has more than its ones. ${all}`);
        if (lead > 1) put(digit, 'splits-digits', `Wrote ${digit}, not its value ${fmt(miss)}. ${all}`);
        if (miss >= 100) put(miss / 10, 'wrong-place', `Wrote ${fmt(miss)} one place too low. ${all}`);
    }
    return c;
}
function partWrongs(q) {
    const p = partsOf(q);
    if (!p) return [];
    if (p.task !== 'ways') return wrongsFor(p.n, p.parts, p.blank).map(([v, misconception, explain]) => ({ value: String(v), slot: 'answer', slots: { answer: String(v) }, misconception, explain }));
    const right = p.lines.map((l) => l[p.blank]), out = [];
    p.lines.forEach((l, i) => {
        if (!i) return;                                      // (the first line is the standard partition)
        for (const [v, misconception, explain] of wrongsFor(p.n, l, p.blank)) {
            if (right.includes(v) && misconception !== 'forgets-moved') continue;
            const got = right.slice(); got[i] = v;
            out.push({ value: got.join(', '), slot: `b${i}`, slots: Object.fromEntries(got.map((x, j) => [`b${j}`, String(x)])), misconception, explain });
        }
    });
    return out;
}

/** Stretch: every way to split the item's number into a round part and the rest at its biggest place that has three or more. */
function partOpen(q) {
    const p = partsOf(q);
    if (!p) return null;
    const names = { 10: 'tens', 100: 'hundreds', 1000: 'thousands', 10000: 'ten thousands', 100000: 'hundred thousands' };
    for (let P = 10 ** (String(p.n).length - 1); P >= 10; P /= 10) {
        const top = Math.floor(p.n / P), ways = Array.from({ length: top }, (_, i) => [(top - i) * P, p.n - (top - i) * P]).filter((w) => w[1] > 0);
        if (ways.length < 4 || ways.length > 9) continue;
        return {
            prompt: [`Partition ${fmt(p.n)} in different ways.`, `Use only ${names[P]} in the first part.`],
            columns: [`Part (${names[P]})`, 'Part', 'Check: the whole'], example: [...ways[0], p.n].map(fmt), keyRows: ways.slice(1).map((w) => [...w, p.n].map(fmt)),
            total: ways.length, wide: true,
        };
    }
    return null;
}

registerSkill('placevalue:flexible_partition', {
    strings: partStrings,
    groupText: true,
    misconceptions: ['splits-digits', 'forgets-moved', 'wrong-place', 'only-standard', 'whole-again'],
    workedSteps: partSteps,
    wrongAnswer: (q) => chooseWrong(q, partWrongs(q)),
    wrongAnswers: (q) => partWrongs(q).map((c) => chooseWrong(q, [c], { rotate: false })).filter(Boolean),
    open: partOpen,
    // (the blocks are help: a Test, a quiz and the judging pages - Error Analysis, True or False?, Reason It - never draw them)
    roleOpts: (role, opts) => (/^(test|error-analysis|check-it|true-false|reason)/.test(String(role)) ? Object.assign({}, opts, { fpHelp: 'none' }) : null),
    preSkills: () => [
        { categoryId: 'placevalue', skillId: 'expand', opts: { band: 99 } },
        { categoryId: 'placevalue', skillId: 'unit_form', opts: { band: 99 } },
        { categoryId: 'composing', skillId: 'number_bonds', opts: {} },
    ],
    // (on screen the steps teach the route and leave the answer as the Say line's one gap)
    screenHelp: (q) => { const p = partsOf(q); return p ? { steps: BY_TASK[p.task].steps } : null; },
    footprint: { kind: 'picture', factLike: false, maxCols: 2, measure: true },
});
