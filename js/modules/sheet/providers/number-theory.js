// js/modules/sheet/providers/number-theory.js
// Providers of the number theory family. number_theory:common_lists (card design/cards/common-lists, signed 2027-01-01) and its presets
// common_factors, common_multiples and common_factors_write_lists: two labelled lists, then the numbers in both, on the `common-lists`
// template. Words: "A common factor is in both lists." - never GCF, LCM, greatest or least.
//
// Misconceptions (card section 6): M-CL1 cl-one-only (only the greatest / only the least), M-CL2 cl-stops-early, M-CL3 cl-multiple-for-factor /
// cl-factor-for-multiple, M-CL4 cl-misses-one, M-CL5 cl-one-list-only.

import { registerSkill, getProvider } from '../contract.js';
import { strings, step, chooseWrong, itemHash } from './util.js';

/** The two lists of an item: {task, a, b, A, B, common, lists}, or null. */
const clOf = (q) => {
    const c = q && q.cell;
    const p = c && c.template === 'common-lists' ? c.payload : null;
    if (!p || !Array.isArray(p.rows) || p.rows.length !== 2) return null;
    const [x, y] = p.rows;
    return { task: p.task, a: Number(x.n), b: Number(y.n), A: x.list.map(Number), B: y.list.map(Number), common: p.common.map(Number), lists: p.lists };
};
const isF = (m) => m.task !== 'multiples';
const one = (m) => (isF(m) ? 'factor' : 'multiple');
/** "1, 2, 3 and 6" */
const andList = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}`);

/** The number a page talks about: a common number that is not 1, in the middle of the row. */
const sayNumber = (m) => { const l = m.common.filter((v) => v !== 1); return l.length ? l[Math.floor((l.length - 1) / 2)] : m.common[0]; };
/** The factor pairs of n: "1 × 12, 2 × 6, 3 × 4". */
const pairsOf = (n, L) => L.filter((d) => d * d <= n).map((d) => `${d} × ${n / d}`).join(', ');

function sayFrame(q) {
    const m = clOf(q);
    const w = m ? one(m) : 'factor';
    return `__ is a ${w} of __ and a ${w} of __. It is common.`;
}
const sayValues = (q) => { const m = clOf(q); if (!m) return ''; const v = sayNumber(m); return [v, m.a, m.b]; };

const LOOK_STEPS = ['Look at a number in the first list.', 'Is it in the second list?', 'Yes: circle it in both lists.', 'Write the circled numbers.'];
const TASKS = {};
for (const task of ['factors', 'multiples']) for (const lists of ['given', 'started', 'empty']) {
    const w = task.slice(0, -1);
    const first = lists === 'given' ? [] : [lists === 'started' ? 'Finish both lists.' : task === 'factors' ? 'Find the pairs: 1 and the number, then 2, 3, 4 ...' : 'Count by each number. Write 10 multiples.'];
    TASKS[`${task}:${lists}`] = strings({
        iCan: `I can find the common ${task} of two numbers.`,
        instructionKey: `common-${task}${lists === 'given' ? '' : `-${lists}`}`,
        steps: lists === 'given' ? LOOK_STEPS : [...first, 'Look at a number in the first list. Is it in the second list?', 'Yes: circle it in both lists.', 'Write the circled numbers.'],
        say: `__ is a ${w} of __ and a ${w} of __. It is common.`,
        sayFrame, sayValues,
        vocabulary: [w, 'common'],
        rule: `A common ${w} is in both lists.`,
    });
}

function clSteps(q) {
    const m = clOf(q);
    if (!m) return [];
    const ring = (l) => [{ slot: 'ring', value: l.join(' ') }];
    const write = step(`Write the circled numbers: ${m.common.join(', ')}.`, [{ slot: 'answer', value: m.common.join(', ') }]);
    if (m.lists === 'given') {
        const [first, ...rest] = m.common;
        const out = [step(`Look at ${first}. Is it in both lists? Yes. Circle it in both lists.`, ring([first]))];
        const miss = m.A.find((v) => !m.common.includes(v));
        if (miss !== undefined) out.push(step(`Look at ${miss}. Is it in both lists? No. Do not circle it.`, [{ slot: 'look', value: String(miss) }]));
        if (rest.length) out.push(step(`Look at the other numbers. ${andList(rest)} ${rest.length === 1 ? 'is' : 'are'} in both lists. Circle ${rest.length === 1 ? 'it' : 'them'}.`, ring(rest)));
        else out.push(step('Look at the other numbers. No other number is in both lists.'));
        out.push(write);
        return out;
    }
    const listStep = (n, L, slot) => step(isF(m) ? `Find the pairs for ${n}: ${pairsOf(n, L)}. Write the factors in order.`
        : `Count by ${n}s: ${L.slice(0, 3).join(', ')} ... Write 10 multiples.`, [{ slot, value: L.join(', ') }]);
    return [
        listStep(m.a, m.A, 'l0'), listStep(m.b, m.B, 'l1'),
        step(m.common.length === 1 ? `Circle the number in both lists: ${m.common[0]}.` : `Circle the numbers in both lists: ${andList(m.common)}.`, ring(m.common)),
        write,
    ];
}

/** Every named error of an item, each written in the item's own number of boxes (never more: the boxes are printed). */
function clErrors(q) {
    const m = clOf(q);
    if (!m) return [];
    const { a, b, A, B, common } = m;
    const w = one(m);
    const n = common.length;
    const out = [];
    const add = (list, misconception, explain) => {
        const slots = {};
        common.forEach((_, i) => { slots[`b${i}`] = list[i] === undefined ? '' : String(list[i]); });
        out.push({ value: list.join(', '), misconception, slot: 'b0', slots, explain });
    };
    // M-CL5: a number that is in one list only, in place of the last common number
    const only = (isF(m) ? [...A, ...B] : [...A]).filter((v) => !common.includes(v) && v !== a && v !== b);
    const pick = only.length ? only[itemHash(q, 'one-list') % only.length] : undefined;
    if (pick !== undefined) {
        const from = A.includes(pick) ? [a, b] : [b, a];
        const swapped = [...common.slice(0, n - 1), pick].sort((x, y) => x - y);
        add(swapped, 'cl-one-list-only', `${pick} is in the list for ${from[0]}, but it is not a ${w} of ${from[1]}. ${common[n - 1]} is in both lists.`);
    }
    if (n >= 2) {
        // M-CL1: one number only
        const keep = isF(m) ? common[n - 1] : common[0];
        add([keep], 'cl-one-only', `Wrote only ${keep}. Every number in both lists is a common ${w}: ${common.join(', ')}.`);
        // M-CL4 / M-CL2: misses 1, or stops before the last
        if (isF(m) && common[0] === 1) add(common.slice(1), 'cl-misses-one', `Missed 1. 1 is a factor of every number.`);
        if (n >= 3) add(common.slice(0, n - 1), 'cl-stops-early', `Stopped early. ${common[n - 1]} is in both lists too.`);
    }
    // M-CL3: a multiple for a factor, a factor for a multiple
    const other = isF(m) ? (b % a === 0 ? 2 * b : a * b / common[n - 1]) : common[0] % 2 === 0 ? 2 : 1;
    if (!common.includes(other)) {
        const list = isF(m) ? [...common.slice(0, n - 1), other] : [other, ...common.slice(1)];
        add(list, isF(m) ? 'cl-multiple-for-factor' : 'cl-factor-for-multiple', isF(m)
            ? `${other} is a multiple of ${a} and ${b}, not a factor. A factor is never bigger than its number.`
            : `${other} is not a multiple of ${b}. A multiple is never smaller than its number.`);
    }
    return out;
}

const gcd = (x, y) => (y ? gcd(y, x % y) : x);
const ROWS = 6;
/** Stretch: pairs with the item's own common factors; or pairs with one number as a common multiple. */
function clOpen(q) {
    const m = clOf(q);
    if (!m) return null;
    const keyRows = [];
    if (isF(m)) {
        const g = m.common[m.common.length - 1], cf = m.common.join(', ');
        for (let s = 3; keyRows.length < ROWS && s < 40; s++) for (let x = 1; x < s - x && keyRows.length < ROWS; x++) {
            const u = x * g, v = (s - x) * g;
            if (u < 2 || gcd(u, v) !== g || v > 100 || (u === m.a && v === m.b)) continue;
            keyRows.push([u, v, cf]);
        }
        return {
            prompt: [m.common.length === 1 ? 'Two numbers have only 1 as a common factor.' : `Two numbers have these common factors: ${cf}.`, 'Find different pairs.'],
            columns: ['First number', 'Second number', 'Common factors'], example: [m.a, m.b, cf], keyRows, wide: true,
        };
    }
    const divs = (n) => { const l = []; for (let d = 2; d <= n; d++) if (n % d === 0) l.push(d); return l; };
    const t = m.common.slice().sort((x, y) => divs(y).length - divs(x).length || x - y)[0];
    const D = divs(t);
    for (let i = 0; i < D.length; i++) for (let j = i + 1; j < D.length; j++) if (keyRows.length < ROWS && !(D[i] === m.a && D[j] === m.b)) keyRows.push([D[i], D[j], t / D[i], t / D[j]]);
    return {
        prompt: [`${t} is a common multiple of two numbers.`, 'Find different pairs.'],
        columns: ['First number', 'Second number', `${t} ÷ first`, `${t} ÷ second`], example: [m.a, m.b, t / m.a, t / m.b], keyRows, wide: true,
    };
}

/** The task and the support a page carries: the item's own, else the option values (a page with no item yet). */
function taskOf(ref = {}) {
    const m = clOf(ref.q);
    if (m) return `${m.task}:${m.lists}`;
    const o = ref.opts || {};
    const task = o.clTask === 'multiples' || (!o.clTask && ref.skillId === 'common_multiples') ? 'multiples' : 'factors';
    const lists = o.clLists || (ref.skillId === 'common_factors_write_lists' ? 'empty' : /^common_(factors|multiples)$/.test(String(ref.skillId || '')) ? 'given' : 'started');
    return `${task}:${lists}`;
}
/** An old saved use that asks for the greatest / least (skill-options.js oldTaskHost): the skill that deals it answers for it. */
const oldOf = (ref) => {
    const t = ref && ref.opts && ref.opts.clTask;
    const id = t === 'least' ? 'lcm' : t === 'greatest' ? 'gcf_easy' : ref && ref.q && !clOf(ref.q) ? (/LCM/.test(String(ref.q.text)) ? 'lcm' : 'gcf_easy') : '';
    return id ? getProvider('number_theory', id) : null;
};

registerSkill('number_theory:common_lists', {
    strings: (ref = {}) => { const old = oldOf(ref); return old ? old.strings(Object.assign({}, ref, { skillId: old.skillId })) : TASKS[taskOf(ref)](ref); },
    workedSteps: (q) => (clOf(q) ? clSteps(q) : oldOf({ q }).workedSteps(q)),
    misconceptions: ['cl-one-only', 'cl-stops-early', 'cl-multiple-for-factor', 'cl-factor-for-multiple', 'cl-misses-one', 'cl-one-list-only'],
    wrongAnswer: (q) => (clOf(q) ? chooseWrong(q, clErrors(q)) : oldOf({ q }).wrongAnswer(q)),
    wrongAnswers: (q) => clErrors(q),
    open: (q) => clOpen(q),
    footprint: { kind: 'common-lists', factLike: false, maxCols: 1, measure: true },
    preSkills: (sk = {}) => (taskOf(sk).startsWith('multiples')
        ? [{ categoryId: 'multiplication', skillId: 'count_by_tables', opts: {} }, { categoryId: 'number_theory', skillId: 'list_multiples', opts: {} }]
        : [{ categoryId: 'number_theory', skillId: 'factors_identify', opts: {} }, { categoryId: 'number_theory', skillId: 'factor_tchart_medium', opts: {} }]),
    preSkillsWhy: 'Two: the lists are the only skill this one needs first - the factors of one number, or the multiples of one number.',
});
