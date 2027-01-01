// js/modules/sheet/providers/multiplication.js
// Skill providers for multiplication: mult_facts, arrays_groups, area_model_mult (+ _hard),
// (mult_chart and mult_chart_easy: see countby.js).
//
// The critic's re-grade of 2026-09-25 found the generic "Read the fact. Count by the second
// number." on arrays, charts and the area model. Each skill here teaches its own model: equal
// groups and rows on arrays, partial products on the area model, row-meets-column on the chart.

import { registerSkill } from '../contract.js';
import { num, arr, obj, fmt, operands, countList, chooseWrong, strings, step, drawStep, clampSteps, itemHash } from './util.js';
import { storiesFor } from './stories.js';
import { optionICan } from '../../skill-options.js';
import { defaultStrings } from '../adapters.js';

/** A strings() function whose I Can line follows the options a page is built with (ref.opts), as division.js does
 *  (critic t15 D1: the 15 x 15 page read "I Can multiply facts to 12"). */
function withOptionICan(cat, id, fn) {
    const out = (ref = {}) => {
        const s = fn(ref);
        let t = '';
        try { t = ref && ref.opts ? optionICan(cat, id, ref.opts, s.iCan) : ''; } catch (e) { t = ''; }
        return t ? Object.assign({}, s, { iCan: t }) : s;
    };
    out.def = fn.def;
    return out;
}

/* =========================================================================== mult_facts */

registerSkill('multiplication:mult_facts', {
    // S2: the supports this skill can draw (touch dots, cues, panes); the Support control offers these.
    supports: Object.freeze(['touch', 'skip', 'array', 'boxsign']),
    strings: withOptionICan('multiplication', 'mult_facts', strings({
        iCan: 'I Can multiply facts to 12',
        instructionKey: 'multiply',
        steps: [
            'Read 3 × 4 as 3 groups of 4.',
            'Skip count by the size of one group.',
            'Stop when you have counted every group.',
            'Write the product.',
        ],
        say: '__ times __ equals __.',
    })),
    misconceptions: ['added', 'times-zero', 'times-one', 'one-group-short'],
    workedSteps: (q) => {
        const [a, b] = operands(q);
        if (!Number.isFinite(a) || !Number.isFinite(b)) return [];
        const p = a * b;
        const done = step(`Write ${p}.`, [{ slot: 'ans', value: String(p) }]);
        // (drawStep: the Scripted Model's short text and the grey mark each step adds, PT-MOD-1 / PT-MOD-2)
        if (a === 0 || b === 0) return [drawStep(`${a} × ${b}: one number is 0.`, 'One number is 0.', [{ jot: '× 0' }]), drawStep('Zero groups, or groups of 0, make 0.', 'That makes 0.', [{ jot: `${a} × ${b} = 0` }]), done];
        if (a === 1 || b === 1) {
            const g = a === 1 ? `1 group of ${b}` : `${a} groups of 1`;
            return [drawStep(`${a} × ${b} is ${g}.`, `${a} × ${b} is ${g}.`, [{ jot: g }]), drawStep(`That is ${p}.`, `That is ${p}.`, [{ jot: `${a} × ${b} = ${p}` }]), done];
        }
        return [
            drawStep(`${a} × ${b} is ${a} groups of ${b}.`, `${a} groups of ${b}.`, [{ jot: `${a} groups of ${b}` }]),
            drawStep(`Count by ${b}, ${a} times: ${countList(b, p, b)}.`, `Count by ${b}, ${a} times.`, [{ jot: countList(b, p, b) }]),
            drawStep(`${a} groups of ${b} is ${p}.`, `${a} groups of ${b} is ${p}.`, [{ jot: `${a} × ${b} = ${p}` }]),
            done,
        ];
    },
    wrongAnswer: (q) => {
        const [a, b] = operands(q);
        if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
        const p = a * b;
        const slot = 'ans';
        if (a === 0 || b === 0) {
            return chooseWrong(q, [{ value: a + b, misconception: 'times-zero', slot, explain: 'Thought a number times 0 is the number.' }], { rotate: false });
        }
        if (a === 1 || b === 1) {
            return chooseWrong(q, [{ value: p + 1, misconception: 'times-one', slot, explain: 'Thought a number times 1 is one more.' }], { rotate: false });
        }
        return chooseWrong(q, [
            { value: a + b, misconception: 'added', slot, explain: 'Added instead of multiplying.' },
            { value: p - b, misconception: 'one-group-short', slot, explain: `Counted ${a - 1} groups of ${b}, not ${a}.` },
        ]);
    },
    stories: storiesFor('x'),
});

/* ======================================================================== arrays_groups */

function arrayParts(q) {
    const k = arr(q.keyParts).map(num);
    if (k.length >= 3 && k.every(Number.isFinite)) {
        return { groups: k[0], size: k[1], total: k[2], kind: /rows?/i.test(String(q.text || '')) ? 'row' : 'group' };
    }
    return null;
}

registerSkill('multiplication:arrays_groups', {
    strings: strings({
        iCan: 'I Can use arrays and equal groups to multiply',
        instructionKey: 'groups-total',
        steps: [
            'Count the rows or the groups.',
            'Count how many are in one row or group.',
            'Skip count by that number, once for each row or group.',
            'Write how many in all.',
        ],
        say: '__ groups of __ is __.',
        sayValues: (q) => { const p = arrayParts(q); return p ? [p.groups, p.size, p.total] : `There are ${q.ans} dots in all.`; },
    }),
    misconceptions: ['added', 'one-group-short', 'miscounted'],
    workedSteps: (q) => {
        const p = arrayParts(q);
        const t = num(q.ans);
        if (!p) {
            if (!Number.isFinite(t)) return [];
            return [
                step('Count the dots in one row.'),
                step('Count the rows.'),
                step('Skip count by the row size, once for each row.'),
                step(`There are ${t} dots. Write ${t}.`, [{ slot: 'answer', value: String(t) }]),
            ];
        }
        const many = p.kind === 'row' ? 'rows' : 'groups';
        return [
            step(`Count the ${many}: ${p.groups}.`, [{ slot: 'first', value: String(p.groups) }]),
            step(`Count one ${p.kind}: ${p.size} in each.`, [{ slot: 'second', value: String(p.size) }]),
            step(`Count by ${p.size}, ${p.groups} times: ${countList(p.size, p.total, p.size)}.`),
            step(`${p.groups} ${many} of ${p.size} is ${p.total}. Write ${p.total}.`, [{ slot: 'total', value: String(p.total) }]),
        ];
    },
    wrongAnswer: (q) => {
        const p = arrayParts(q);
        if (!p) {
            const t = num(q.ans);
            if (!Number.isFinite(t)) return null;
            return chooseWrong(q, [
                { value: t + 1, misconception: 'miscounted', explain: 'Counted one dot twice.' },
                { value: t - 1, misconception: 'miscounted', explain: 'Missed one dot.' },
            ]);
        }
        return chooseWrong(q, [
            { value: p.groups + p.size, misconception: 'added', slot: 'total',
                slots: { first: String(p.groups), second: String(p.size), total: String(p.groups + p.size) },
                explain: `Added ${p.groups} and ${p.size} instead of counting ${p.groups} groups of ${p.size}.` },
            { value: p.total - p.size, misconception: 'one-group-short', slot: 'total',
                slots: { first: String(p.groups), second: String(p.size), total: String(p.total - p.size) },
                explain: `Skip counted ${p.groups - 1} times, not ${p.groups}.` },
        ].map((c) => Object.assign(c, { value: typeof q.ans === 'string' ? String(c.value) : c.value })));
    },
});

/* ======================================================================== dot_array_mult */
// Wave 1 lane D (2026-10-02, critic): the dot array carries a ROWS x COLUMNS frame ("7 rows x 8
// columns", "7 x 8 = [ ]"), so the pupil multiplies two written numbers and does not count 56
// dots; with Support "none" the counts are not written and the pupil finds them in the picture.

const daOf = (q) => {
    const p = q && q.cell && q.cell.template === 'arrays' && q.cell.payload;
    const rows = p ? num(p.rows) : num(q && q.a), cols = p ? num(p.cols) : num(q && q.b);
    return Number.isFinite(rows) && Number.isFinite(cols) ? { rows, cols, bare: !!p && p.kind === 'count_all' } : null;
};
const DA_FRAME = strings({
    iCan: 'I Can multiply using a dot array',
    instructionKey: 'multiply-array',
    steps: ['Read the rows and the columns.', 'Multiply the rows by the columns.', 'Write the answer in the box.'],
    say: '__ rows of __ is __.',
    sayValues: (q) => { const d = daOf(q); return d ? [d.rows, d.cols, d.rows * d.cols] : null; },
    vocabulary: ['row', 'column', 'array'],
});
const DA_BARE = strings(Object.assign({}, DA_FRAME.def, {
    instructionKey: 'count-all',
    steps: ['Count the rows.', 'Count the dots in one row.', 'Multiply the two numbers. Write how many in all.'],
}));
const daStrings = (ref = {}) => ((ref && ref.q && (daOf(ref.q) || {}).bare) ? DA_BARE : DA_FRAME)(ref);
daStrings.def = DA_FRAME.def;

registerSkill('multiplication:dot_array_mult', {
    strings: daStrings,
    misconceptions: ['added', 'one-row-short', 'miscounted'],
    workedSteps: (q) => {
        const d = daOf(q);
        const t = num(q.ans);
        if (!d || !Number.isFinite(t)) return [];
        return [
            step(`There are ${d.rows} rows and ${d.cols} columns.`),
            step(`Multiply: ${d.rows} \u00d7 ${d.cols}. Skip count by ${d.cols}, ${d.rows} times: ${countList(d.cols, t, d.cols)}.`),
            step(`${d.rows} \u00d7 ${d.cols} = ${t}. Write ${t}.`, [{ slot: 'total', value: String(t) }]),
        ];
    },
    wrongAnswer: (q) => {
        const d = daOf(q);
        if (!d) return null;
        const t = d.rows * d.cols;
        return chooseWrong(q, [
            { value: d.rows + d.cols, misconception: 'added', slot: 'total', slots: { total: String(d.rows + d.cols) },
                explain: `Added ${d.rows} and ${d.cols}. An array is ${d.rows} rows OF ${d.cols}: multiply.` },
            { value: t - d.cols, misconception: 'one-row-short', slot: 'total', slots: { total: String(t - d.cols) },
                explain: `Counted ${d.rows - 1} rows, not ${d.rows}.` },
        ].map((c) => Object.assign(c, { value: typeof q.ans === 'string' ? String(c.value) : c.value })));
    },
});

/* ======================================================================== area models */

/** 80 -> 8, 300 -> 3: the product a pupil gets when the zeros are dropped. */
const stripZeros = (n) => { let v = Math.abs(n); while (v >= 10 && v % 10 === 0) v /= 10; return v; };

function areaModel(q) {
    const d = obj(q.areaModelData);
    if (!d) return null;
    if (Array.isArray(d.rowParts) && Array.isArray(d.colParts)) {
        const rows = d.rowParts.map(num);
        const cols = d.colParts.map(num);
        // colsFirst (lf-ops sizes, lead Q2): "135 × 24" - the top factor is read first, so the Model and the Say band
        // name it first; the grid's rows and columns do not move.
        if (d.colsFirst) return { grid: true, colsFirst: true, a: num(d.num2), b: num(d.num1), rows, cols, product: num(d.product) };
        return { grid: true, a: num(d.num1), b: num(d.num2), rows, cols, product: num(d.product) };
    }
    if (Array.isArray(d.parts)) {
        const m = num(d.multiplier);
        const parts = d.parts.map((p) => num(p && typeof p === 'object' ? p.value : p));
        return { grid: false, a: m, b: num(d.multiplicand), rows: [m], cols: parts, product: num(d.product) };
    }
    return null;
}

/** "4,000 + 800 + 20": the numbers of a step's sentence carry their comma like the rest of the page (NUM-FMT, critic r1 F14). */
const sumOf = (list) => list.map(fmt).join(' + ');
/** EQ-WRAP (critic r3 F2 / F7): an equation is joined with no-break spaces, so no line of a step ends in "=" or starts with "+". */
const oneLine = (t) => t.replace(/ (?=[+×=])|(?<=[+×=]) /g, '\u00a0');

function areaSteps(q) {
    const M = areaModel(q);
    if (!M) return [];
    const out = [];
    const split = (n, list) => `Split ${fmt(n)} into ${oneLine(sumOf(list))}.`;
    if (M.grid && M.colsFirst) out.push(step(`${split(M.a, M.cols)} ${split(M.b, M.rows)}`));
    else if (M.grid) out.push(step(`${split(M.a, M.rows)} ${split(M.b, M.cols)}`));
    else out.push(step(split(M.b, M.cols)));
    const partials = [];
    M.rows.forEach((r, i) => {
        const bits = [];
        const marks = [];
        M.cols.forEach((c, j) => {
            const p = r * c;
            partials.push(p);
            bits.push(oneLine(`${fmt(r)} × ${fmt(c)} = ${fmt(p)}`));
            marks.push({ slot: M.grid ? `r${i}c${j}` : `part${j}`, value: String(p) });
        });
        if (M.grid) out.push(step(`Row ${r}: ${bits.join(', ')}.`, marks));
        else bits.forEach((b, j) => out.push(step(`${b}. Write it in part ${j + 1}.`, [marks[j]])));
    });
    // (the sum itself stands on the model's work lines in this step: written out here too it ran to 2-3 lines, cut after "=")
    out.push(step(`Add ${partials.length > 2 ? 'all ' : ''}the parts. The total is ${fmt(M.product)}.`, [{ slot: 'total', value: String(M.product) }]));
    return clampSteps(out);
}

function areaWrong(q) {
    const M = areaModel(q);
    if (!M) return null;
    // EA-WORK-COHERENT (lf-ops sizes r2, critic r1 F2 / F12): the wrong work names EVERY box of the template - its own slot ids
    // `part-<k>` (row-major) and `total`, raw digits - so the cell never splits a grouped total ("1,590") into its part boxes,
    // and the shown parts and total agree under the named misconception.
    const pid = (i, j) => `part-${i * M.cols.length + j}`;
    const right = {};
    M.rows.forEach((r, i) => M.cols.forEach((col, j) => { right[pid(i, j)] = r * col; }));
    const work = (over, total) => Object.assign(Object.fromEntries(Object.entries(right).map(([k, v]) => [k, String(v)])), over, { total: String(total) });
    const c = [];
    // Dropped the zeros of one part: 7 × 80 written as 56 (the total adds the parts as written).
    const cells = M.rows.flatMap((r, i) => M.cols.map((col, j) => ({ i, j, r, col, p: r * col })));
    const lost = (x) => {
        const dropped = stripZeros(x.r) * stripZeros(x.col);
        if (dropped === x.p) return null;
        const v = M.product - x.p + dropped;
        return { value: v, misconception: 'dropped-zeros', slot: pid(x.i, x.j),
            slots: work({ [pid(x.i, x.j)]: String(dropped) }, v),
            explain: `Wrote ${fmt(x.r)} × ${fmt(x.col)} as ${fmt(dropped)}: the zeros are missing.` };
    };
    // Left one part out of the total: every part right, the total short by that part.
    const left = (x) => ({ value: M.product - x.p, misconception: 'left-out-part', slot: 'total', slots: work({}, M.product - x.p),
        explain: `Did not add the ${fmt(x.r)} × ${fmt(x.col)} part.` });
    const biggest = cells.reduce((m, x) => (x.p > m.p ? x : m));
    // (critic r2 N4: every wrong area model on a skill's thinking pages left out the LAST part, so "check the last box" was
    // the lesson. A model of 4 or more parts drops the zeros of, or leaves out, a different part from item to item; which of
    // the two errors a page shows follows the role's `wrongPick` - Reason It starts with the other one - so a skill's Error
    // analysis, True or False? and Reason It pages at one seed always show both. A 2- or 3-part model keeps its two errors.)
    if (cells.length < 4) {
        c.push(lost(biggest), left(cells[cells.length - 1]));
        return chooseWrong(q, c);
    }
    const h = itemHash(q, 'area-part');
    const withZeros = cells.filter((x) => lost(x) && x.p >= 100);
    c.push(left(cells[h % cells.length]), withZeros.length ? lost(withZeros[(h >>> 4) % withZeros.length]) : lost(biggest));
    const pick = Number.isInteger(q.wrongPick) ? q.wrongPick : itemHash(q, 'wrong');
    return chooseWrong(q, pick % 2 ? c.reverse() : c, { rotate: false });
}

const AREA_STRINGS = {
    instructionKey: 'multiply',
    // (one line each in the half-width Steps columns at L, so the Model and a first try share page 1: critic r3 F4)
    steps: ['Read the parts at the top.', 'Multiply each part.', 'Write each part in its box.', 'Add all the parts.'],
    say: '__ times __ equals __.',
    sayValues: (q) => { const M2 = areaModel(q); return M2 ? [M2.a, M2.b, M2.product] : null; },
};
/** The two-row models: BOTH numbers are split, so the steps name the side parts too (critic r3 F6, STEP-SIDE). */
const AREA_GRID_STEPS = ['See the top and side parts.', 'Multiply top by side.', 'Write each part in its box.', 'Add all the parts.'];

/**
 * The size an area page is built with names itself, as the column presets do (critic r1 F15): area_model_2by1 / 3by1 / 4by1 / 2by2 /
 * 3by2 - and the host with that size chosen - never the host's "I Can multiply two numbers with an area model".
 */
const AREA_SIZE_ICAN = Object.freeze({
    21: 'I Can multiply 2-digit by 1-digit numbers (area model)',
    31: 'I Can multiply 3-digit by 1-digit numbers (area model)',
    41: 'I Can multiply 4-digit by 1-digit numbers (area model)',
    22: 'I Can multiply 2-digit by 2-digit numbers (area model)',
    23: 'I Can multiply 3-digit by 2-digit numbers (area model)',
});
function areaStrings(iCan, own0 = {}) {
    const base = strings(Object.assign({ iCan }, AREA_STRINGS, own0));
    const out = (ref = {}) => {
        const s = base(ref);
        const own = AREA_SIZE_ICAN[Number(ref && ref.opts && ref.opts.tiles)];
        return own ? Object.assign(s, { iCan: own }) : s;
    };
    out.def = base.def;
    return out;
}

registerSkill('multiplication:area_model_mult', {
    strings: areaStrings('I Can multiply with an area model'),
    misconceptions: ['dropped-zeros', 'left-out-part'],
    workedSteps: areaSteps,
    wrongAnswer: areaWrong,
    groupText: true,
    modelFit: true,
    stories: storiesFor('x', { bigGroups: true }),
});

registerSkill('multiplication:area_model_mult_hard', {
    strings: areaStrings('I Can multiply two numbers with an area model', { steps: AREA_GRID_STEPS }),
    misconceptions: ['dropped-zeros', 'left-out-part'],
    workedSteps: areaSteps,
    wrongAnswer: areaWrong,
    groupText: true,
    modelFit: true,
    stories: storiesFor('x', { bigGroups: true }),
});

/* ============================================================================ multiply */
// multiplication:multiply sized by `tiles` (lane lf-ops sizes, card mult-sizes; the presets mult_2by1_column ...
// mult_4by1_column, mult_2by2_standard, mult_3by2_standard): the column methods' worked steps, one per place (a 1-digit
// multiplier, the `stack` cell: the ones first, a regrouped number in the box over the next place) or one per row (a
// 2-digit multiplier, the `long-multiplication` cell: the ones row, the tens row with its placeholder 0, the sum). Only
// workedSteps is this skill's own; every other member keeps its default adapter, and an item that is not a sized column
// (the default "Set by Max Number" deal) takes plainMultSteps.
const MPLACE = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands'];
const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);
const fmtN = (n) => Number(n).toLocaleString('en-US');

/** Column multiplication by a 1-digit number: one step per place, then the product. */
export function shortMultSteps(a, m) {
    const A = String(a).split('').reverse().map(Number);
    const out = [];
    let carry = 0;
    // (one short line a step, its expression held together with no-break spaces: in a 2 x 2 chart panel the long form -
    // "Tens: 9 × 3 = 27, + 2 regrouped = 29. Write 9. Regroup 2 into the hundreds." - wrapped after "=" and ran 22 mm
    // out of its panel, print-lint WRAP-OP / OVERFLOW)
    const nb = (t) => t.replace(/ ([×+=]) /g, '\u00a0$1\u00a0');
    A.forEach((d, i) => {
        const pr = d * m + carry;
        const sum = nb(carry ? `${d} × ${m} + ${carry} = ${pr}` : `${d} × ${m} = ${pr}`);
        const last = i === A.length - 1;
        if (!last && pr >= 10) {
            const up = Math.floor(pr / 10);
            out.push(step(`${cap(MPLACE[i])}: ${sum}. Write ${pr % 10}, regroup ${up}.`,
                [{ slot: MPLACE[i], value: String(pr % 10) }, { slot: `regroup:${MPLACE[i + 1]}`, value: String(up) }]));
        } else out.push(step(`${cap(MPLACE[i])}: ${sum}. Write ${pr}.`, [{ slot: MPLACE[i], value: String(last ? pr : pr % 10) }]));
        carry = last ? 0 : Math.floor(pr / 10);
    });
    out.push(step(`The product is ${fmtN(a * m)}.`, [{ slot: 'answer', value: String(a * m) }]));
    return out;
}

/** Long multiplication by a 2-digit number: the ones row, the placeholder 0 of the tens row, the tens row, the sum (P-1:
 *  the placeholder 0 - the error pupils make most - is a step of its own). */
export function longMultSteps(a, b) {
    const ones = b % 10, tens = Math.floor(b / 10) % 10;
    const r1 = a * ones, r2 = a * tens * 10;
    return [
        step(`Ones: ${fmtN(a)} × ${ones} = ${fmtN(r1)}.`, [{ slot: 'row1', value: String(r1) }]),
        step('Tens row: write 0 in the ones.', [{ slot: 'row2zero', value: '0' }]),
        step(`Tens: ${fmtN(a)} × ${tens * 10} = ${fmtN(r2)}.`, [{ slot: 'row2', value: String(r2) }]),
        step(`Add the rows: ${fmtN(a * b)}.`, [{ slot: 'answer', value: String(a * b) }]),
    ];
}

/**
 * An unsized item (the default "Set by Max Number" deal: a fact, or a larger number across): short whole sentences, one action a
 * step (critic r1 F10, STEP-PARSE - the default adapter ran its hint lines together: "Multiply 11 by each digit of 10 11 × 0 = 0
 * 11 × 1 = 11 (then ×10 = 110)"). [] for a decimal or an item with no two whole numbers: no Model rather than a garbled one.
 */
export function plainMultSteps(q) {
    const [a, b] = operands(q);
    if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b < 0) return [];
    const p = a * b;
    const done = step(`Write ${fmt(p)}.`, [{ slot: 'answer', value: String(p) }]);
    if (a === 0 || b === 0) return [step('One number is 0.'), step('Zero groups, or groups of 0, make 0.'), done];
    if (a === 1 || b === 1) return [step(`${fmt(a)} × ${fmt(b)} is ${a === 1 ? `1 group of ${fmt(b)}` : `${fmt(a)} groups of 1`}.`), step(`That is ${fmt(p)} in all.`), done];
    if (a <= 12 && b <= 12 && Math.min(a, b) <= 10) {
        return [step(`${a} × ${b} is ${a} groups of ${b}.`), step(`Count by ${b}, ${a} times: ${countList(b, p, b)}.`), done];
    }
    // split the larger number by place; each part times the other number, then the sum
    const [big, k] = a > b ? [a, b] : [b, a];
    const parts = String(big).split('').map((d, i, all) => Number(d) * 10 ** (all.length - 1 - i)).filter(Boolean);
    if (parts.length > 4) return [];
    const and = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}` : l[0]);
    if (parts.length === 1) return [step(`Multiply ${fmt(k)} by the first digit of ${fmt(big)}.`), step(`${fmt(k)} times ${String(big)[0]} is ${fmt(k * Number(String(big)[0]))}.`), step(`Write the zeros of ${fmt(big)} after it: ${fmt(p)}.`, [{ slot: 'answer', value: String(p) }])];
    return [
        step(`Split ${fmt(big)} into ${and(parts.map(fmt))}.`),
        ...parts.map((x) => step(`${fmt(k)} times ${fmt(x)} is ${fmt(k * x)}.`)),
        step(`Add ${and(parts.map((x) => fmt(k * x)))} to get ${fmt(p)}.`, [{ slot: 'answer', value: String(p) }]),
    ];
}

/** The sized column item's operands {a, b, long}, or null (a default-deal item). */
function sizedColumn(q) {
    const c = q && q.cell;
    if (!c || !c.payload) return null;
    if (c.template === 'long-multiplication') {
        const a = num(c.payload.a), b = num(c.payload.b);
        return Number.isInteger(a) && Number.isInteger(b) && b >= 10 && b < 100 ? { a, b, long: true } : null;
    }
    if (c.template === 'stack' && c.payload.op === '*') {
        const [a, b] = arr(c.payload.operands).map(num);
        return Number.isInteger(a) && Number.isInteger(b) && a >= 10 && b >= 1 && b <= 9 ? { a, b, long: false } : null;
    }
    return null;
}

/**
 * The column methods' wrong answers (lf-ops sizes r2, critic r1 F3 / F4; card mult-sizes M-S1..M-S5): a real pupil's error in
 * the column work, never the factors added. Every candidate names the boxes its work changes, so the shown work is coherent
 * (EA-WORK-COHERENT): a long-multiplication row the pupil got wrong is drawn as written (`row1` / `row2`), the answer strip
 * holds that work's sum. chooseWrong rotates by item, so a page shows several kinds.
 */
/** a with its first zero digit (never the leading one) written as a 1 - M-S5, "treats a zero digit as 1" - else null. */
function zeroAsOne(a) {
    const d = String(a);
    const i = d.indexOf('0', 1);
    return i < 0 ? null : Number(d.slice(0, i) + '1' + d.slice(i + 1));
}
/** The column product with every regrouped number left out: each place writes only its ones (the last place its whole product). */
function noCarryProduct(a, m) {
    const ds = String(a).split('').reverse().map(Number);
    let out = '';
    ds.forEach((d, i) => { out = (i === ds.length - 1 ? String(d * m) : String((d * m) % 10)) + out; });
    return Number(out);
}
/** The product with its last regrouped number dropped (M-S2): the new top place is missing. null when there is none. */
function lastCarryDropped(a, m) {
    const p = a * m;
    const lim = 10 ** String(a).length;
    return p >= lim ? p % lim : null;
}
/** Two rows added with no regrouping: each place keeps only the ones of its sum. */
function sumNoRegroup(x, y) {
    const X = String(x).split('').reverse(), Y = String(y).split('').reverse();
    let out = '';
    for (let i = 0; i < Math.max(X.length, Y.length); i++) out = String((Number(X[i] || 0) + Number(Y[i] || 0)) % 10) + out;
    return Number(out);
}
function multiplyWrong(q) {
    const s = sizedColumn(q);
    if (!s) return null;
    const { a, b } = s;
    const c = [];
    if (!s.long) {
        const ld = lastCarryDropped(a, b);
        if (ld !== null) c.push({ value: ld, misconception: 'last-carry-dropped', explain: `Did not write the last regrouped number: ${fmt(a)} × ${b} is ${fmt(a * b)}.` });
        const nc = noCarryProduct(a, b);
        if (nc !== a * b) c.push({ value: nc, misconception: 'regroup-not-added', explain: `Did not add the regrouped numbers. ${fmt(a)} × ${b} is ${fmt(a * b)}.` });
        const z = zeroAsOne(a);
        if (z !== null) c.push({ value: z * b, misconception: 'zero-as-one', explain: `Multiplied the 0 in ${fmt(a)} as if it were 1.` });
        return chooseWrong(q, c);
    }
    const ones = b % 10, tens = Math.floor(b / 10);
    const r1 = a * ones, r2 = a * tens * 10;
    const rows = (x, y) => ({ row1: String(x), row2: String(y) });
    // M-S4: no placeholder 0 - the tens row written one place to the right
    if (tens) c.push({ value: r1 + a * tens, misconception: 'placeholder-zero', slots: rows(r1, a * tens), explain: `Left out the 0 in the tens row: it is ${fmt(a)} × ${tens * 10} = ${fmt(r2)}.` });
    // M-S2: the last regrouped number of the ones row left out
    const ld = lastCarryDropped(a, ones);
    if (ld !== null) c.push({ value: ld + r2, misconception: 'last-carry-dropped', slots: rows(ld, r2), explain: `Did not write the last regrouped number in the ones row: ${fmt(a)} × ${ones} = ${fmt(r1)}.` });
    // the rows added with no regrouping
    const nr = sumNoRegroup(r1, r2);
    if (nr !== r1 + r2) c.push({ value: nr, misconception: 'sum-no-regroup', slots: rows(r1, r2), explain: `Added the rows without regrouping: ${fmt(r1)} + ${fmt(r2)} = ${fmt(r1 + r2)}.` });
    // M-S5: a zero digit multiplied as 1
    const z = zeroAsOne(a);
    if (z !== null) c.push({ value: z * ones + z * tens * 10, misconception: 'zero-as-one', slots: rows(z * ones, z * tens * 10), explain: `Multiplied the 0 in ${fmt(a)} as if it were 1.` });
    return chooseWrong(q, c);
}

registerSkill('multiplication:multiply', {
    // (lf-ops sizes r2: the card's misconceptions M-S1..M-S5 - never the default "added the factors")
    // (lead A28, 2026-11-21, from lf-ops-steps: the live column presets' lessons - a 2- or 3-digit number by one digit,
    // mult_2by1_column / mult_3by1_column - print no anchor chart / Model page, a page type they never printed; their worked
    // steps still fill the Steps zone, the Guided band and the Practice strip. ws-lesson-pages LESSON-ROLE-SET pins them. This
    // branch's size presets - 4 digits by 1, the long-multiplication grids - keep the chart their lessons were graded with.)
    lessonChart: (q) => { const ops = columnMultOps(q); return !(ops && String(ops[0]).length <= 3); },
    // (critic sizes r3 F8, card §7a: the Opener's first Guided cell has its first step traced - 4 digits by 1 and the long
    // multiplications; the live 2- and 3-digit by 1-digit presets keep the page they passed with, A28 above)
    openerTrace: (q) => { const s = sizedColumn(q); return !!s && (s.long || s.a >= 1000); },
    misconceptions: ['placeholder-zero', 'last-carry-dropped', 'regroup-not-added', 'sum-no-regroup', 'zero-as-one'],
    wrongAnswer: multiplyWrong,
    // (lf-ops-steps: the default adapter's strings, with the column steps added for a column item; `keyIsDefault`: its
    // instruction key is still the default adapter's placeholder, so the page keeps the host's key - practice.js
    // itemInstructionKey)
    strings: (ref = {}) => {
        const out = Object.assign(defaultStrings(ref), { keyIsDefault: true });
        const ops = columnMultOps(ref && ref.q);
        if (ops) out.steps = columnMultSteps(ops[0]);
        // (F14: the filled Say band groups a 4-digit number as the steps do - "6,244 times 4 equals 24,976."; '' leaves the role's own frame)
        out.sayFill = (q) => {
            const [a, b] = operands(q || {});
            const p = num(q && q.ans);
            return [a, b, p].every(Number.isFinite) && Math.max(a, b, p) >= 1000 ? `${fmt(a)} times ${fmt(b)} equals ${fmt(p)}.` : '';
        };
        return out;
    },
    workedSteps: (q) => {
        // a stack item: lf-ops-steps' column algorithm (columnMultiply); a 2-digit multiplier: longMultSteps
        const ops = columnMultOps(q);
        if (ops) {
            const col = columnMultiply(ops[0], ops[1]);
            return clampSteps(col.steps.concat(step(`The product is ${fmt(col.product)}.`, [{ slot: 'answer', value: String(col.product) }])));
        }
        const s = sizedColumn(q);
        if (!s) return plainMultSteps(q);
        return clampSteps(s.long ? longMultSteps(s.a, s.b) : shortMultSteps(s.a, s.b));
    },
    // (the card offers Word problems on the size presets: ws-empty-band EB-ROLE - "the app does not compose it" - while the
    // multiply provider had no stories; the area models' own x stories carry the item's two numbers)
    // (`bigGroups`: critic r1 F13 - a 4-digit by 1-digit or 3-digit by 2-digit story counts the smaller number of groups)
    stories: storiesFor('x', { bigGroups: true }),
    // (critic r1 F14: 4-digit numbers in running text carry their comma; F11: the Model takes the fewest pages)
    groupText: true,
    modelFit: true,
});

/* =========================================================================== mult_chart */
// mult_chart and mult_chart_easy moved to countby.js (2026-09-25): the chart now has four tasks
// (fill, the factors on its edges, shading multiples, a row's rule), and each needs its own words.


/* ===================================================================== mult_properties */
// Form 0 (the order property, lesson 3a) and form 1 (the distributive split, lf-ops 2026-11-07) draw the
// `arrays-turn` cell; forms 2-3 (times 1, times 0) draw the `equation` cell. Each hook answers for its kind
// (ops-tables card §6: MU-M3 turn-recount, MU-M4 times-zero, MU-M5 times-one, MU-M7 split-drop-part).

const turnOf = (q) => {
    const c = q && q.cell;
    if (!c || c.template !== 'arrays-turn') return null;
    const p = obj(c.payload);
    if (!p) return null;
    const rows = num(p.rows), cols = num(p.cols);
    if (!Number.isFinite(rows) || !Number.isFinite(cols)) return null;
    return { rows, cols, product: rows * cols, type: p.type || 'known', ask: p.ask || 'product' };
};

/** A distributive split item (arrays-turn type 'split'), or null. */
const splitOf = (q) => {
    const t = turnOf(q);
    if (!t || t.type !== 'split') return null;
    const p = q.cell.payload;
    const top = Math.round(num(p.top));
    if (!(top >= 1 && top < t.rows)) return null;
    return { rows: t.rows, cols: t.cols, top, rest: t.rows - top, p1: top * t.cols, p2: (t.rows - top) * t.cols, product: t.product, bare: p.draw === 'none' };
};
/** A times-1 / times-0 fact (equation cell, forms 2-3), or null. */
const unitOf = (q) => {
    const c = q && q.cell;
    if (!c || c.template !== 'equation') return null;
    const p = obj(c.payload);
    const a = num(p && p.a), b = num(p && p.b);
    if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
    const k = a === 0 || b === 0 ? 0 : a === 1 || b === 1 ? 1 : null;
    if (k === null) return null;
    const n = (a === k ? b : a);
    return { a, b, k, n, first: a === k, product: a * b };
};

const TURN_STRINGS = {
    both: strings({
        iCan: 'I Can turn an array to multiply',
        instructionKey: 'turn-facts',
        steps: ['Look at the array.', 'Write the fact.', 'Turn the array.', 'Write the new fact.', 'Check: same product.'],
        say: '__ times __ equals __ times __.',
        sayValues: (q) => { const t = turnOf(q); return t ? [t.rows, t.cols, t.cols, t.rows] : ''; },
    }),
    known: strings({
        iCan: 'I Can turn an array to multiply',
        instructionKey: 'turn-new',
        steps: ['Look at the array.', 'Read the fact.', 'Turn the array.', 'Write the new fact.', 'Check: same product.'],
        say: '__ times __ equals __ times __.',
        sayValues: (q) => { const t = turnOf(q); return t ? [t.rows, t.cols, t.cols, t.rows] : ''; },
    }),
    missing: strings({
        iCan: 'I Can turn a fact to multiply',
        instructionKey: 'missing',
        steps: ['Read the fact.', 'Turn it: swap the two factors.', 'The product stays the same.', 'Write the missing number.'],
        say: '__ times __ equals __ times __.',
        sayValues: (q) => { const t = turnOf(q); return t ? [t.rows, t.cols, t.cols, t.rows] : ''; },
    }),
    split: strings({
        iCan: 'I Can break apart an array to multiply',
        instructionKey: 'missing-many',
        steps: ['Look at the two parts of the array.', 'Multiply the top part.', 'Multiply the bottom part.', 'Add the two parts. Write the whole.'],
        say: '__ times __ is __ plus __.',
        sayValues: (q) => { const t = splitOf(q); return t ? [t.rows, t.cols, t.p1, t.p2] : ''; },
        vocabulary: ['array', 'row', 'part'],
    }),
    unit: strings({
        iCan: 'I Can multiply by 1 and by 0',
        instructionKey: 'multiply',
        steps: ['Read the fact.', 'Find the 1 or the 0.', 'Times 1: the other number. Times 0: zero.', 'Write the product.'],
        say: '__ times __ equals __.',
        sayValues: (q) => { const u = unitOf(q); return u ? [u.a, u.b, u.product] : ''; },
        vocabulary: ['times', 'zero', 'product'],
    }),
    other: strings({
        iCan: 'I Can use the properties of multiplication',
        instructionKey: 'missing',
        steps: ['Read the fact.', 'Look at the numbers that change.', 'Write the missing number.'],
        say: 'The answer is __.',
        sayValues: (q) => [q && q.ans],
    }),
};

/** A fact never breaks after its sign: "3 × 4 = 12" joined with no-break spaces (print-lint WRAP-OP, lane lf-ops). */
const nbFacts = (steps) => (Array.isArray(steps) ? steps.map((s) => (s && typeof s.text === 'string'
    ? Object.assign({}, s, { text: s.text.replace(/(\d) ([×=+]) (?=\d)/g, '$1\u00a0$2\u00a0') }) : s)) : steps);

registerSkill('multiplication:mult_properties', {
    strings: (ref = {}) => {
        const t = turnOf(ref && ref.q);
        const q = ref && ref.q;
        if (t) return TURN_STRINGS[t.type] ? TURN_STRINGS[t.type](ref) : TURN_STRINGS.known(ref);
        if (unitOf(q)) return TURN_STRINGS.unit(ref);
        if (q) return TURN_STRINGS.other(ref);
        // A page with no item yet (the dialog, the title from the options): the ticked property; the order
        // property by default; several ticked, the family's own line.
        let f = ref && ref.opts && ref.opts.forms;
        if (typeof f === 'number') f = [f];
        f = Array.isArray(f) ? [...new Set(f.map(Number))] : [0];
        if (f.length === 1 && f[0] === 1) return TURN_STRINGS.split(ref);
        if (f.length && f.every((v) => v === 2 || v === 3)) return TURN_STRINGS.unit(ref);
        if (f.length === 1 && f[0] === 0) return TURN_STRINGS.both(ref);
        return TURN_STRINGS.other(ref);
    },
    misconceptions: ['turn-recount', 'turn-no-swap', 'turn-product-factor', 'split-drop-part', 'split-one-part', 'times-one', 'times-zero'],
    workedSteps: (q) => nbFacts(mpSteps(q)),
    // lf-ops 2026-11-20 (SAYLESS, ws-hint-no-blank): the split frame "__ times __ is __ plus __." holds two answers (the parts),
    // so the screen could fill none of it and showed no Say line on mult_break_apart. On screen the pupil says the whole
    // fact with the product as the ONE gap; when a factor equals a part's product ("4 times 2" beside the part 4) the line
    // names no number, so it never reads as stating a part.
    screenHelp: (q) => {
        const sp = splitOf(q);
        if (!sp) return null;
        const clash = [sp.rows, sp.cols].some((v) => v === sp.p1 || v === sp.p2);
        return { say: clash ? 'The whole array is ___.' : `${sp.rows} times ${sp.cols} is ___.` };
    },
    wrongAnswer: (q) => mpWrong(q),
    footprint: { kind: 'arrays-turn', factLike: false, maxCols: 2, measure: true },
});

function mpSteps(q) {
        const sp = splitOf(q);
        if (sp) {
            return [
                sp.bare ? step(`Break ${sp.rows} × ${sp.cols} into ${sp.top} × ${sp.cols} and ${sp.rest} × ${sp.cols}.`)
                    : step(`Look at the parts: ${sp.top} rows of ${sp.cols} and ${sp.rest} rows of ${sp.cols}.`, [{ slot: 'array', value: 'shown' }]),
                step(`${sp.top} × ${sp.cols} = ${sp.p1}. Write ${sp.p1}.`, [{ slot: 'p1', value: String(sp.p1) }]),
                step(`${sp.rest} × ${sp.cols} = ${sp.p2}. Write ${sp.p2}.`, [{ slot: 'p2', value: String(sp.p2) }]),
                step(`Add the parts: ${sp.p1} + ${sp.p2} = ${sp.product}. So ${sp.rows} × ${sp.cols} = ${sp.product}.`, [{ slot: 't', value: String(sp.product) }]),
            ];
        }
        const u = unitOf(q);
        if (u) {
            const done = step(`Write ${u.product}.`, [{ slot: 'answer', value: String(u.product) }]);
            if (u.k === 1) return [step(`Read the fact: ${u.a} × ${u.b}.`), step(u.first ? `1 group of ${u.n} is ${u.n}.` : `${u.n} groups of 1 is ${u.n}.`), step(`Times 1 keeps the number: ${u.n}.`), done];
            return [step(`Read the fact: ${u.a} × ${u.b}.`), step(u.first ? `0 groups of ${u.n} is nothing.` : `${u.n} groups of 0 is nothing.`), step('Times 0 makes 0.'), done];
        }
        const t = turnOf(q);
        if (!t) return [];
        const { rows: r, cols: c, product: P } = t;
        if (t.type === 'missing') {
            const v = t.ask === 'factor' ? r : P;
            return [
                step(`Read the fact: ${r} × ${c} = ${P}.`),
                step(`Turn it: ${c} × ${r}. The same two factors.`),
                step(`The product stays ${P}.`),
                step(`Write ${v}.`, [{ slot: 'answer', value: String(v) }]),
            ];
        }
        const first = t.type === 'both'
            ? step(`Write the fact: ${r} × ${c} = ${P}.`, [{ slot: 'fact', value: String(P) }])
            : step(`Read the fact: ${r} × ${c} = ${P}.`);
        const last = t.type === 'both'
            ? step(`Write the new fact: ${c} × ${r} = ${P}.`, [{ slot: 'turned', value: String(P) }])
            : step(`Write the new fact: ${c} × ${r} = ${P}.`, [{ slot: 'b1', value: String(c) }, { slot: 'b2', value: String(r) }, { slot: 'b3', value: String(P) }]);
        return [
            step(`Look at the array: ${r} rows of ${c}.`, [{ slot: 'array', value: 'shown' }]),
            first,
            step(`Turn the array: ${c} rows of ${r}.`, [{ slot: 'turn', value: 'shown' }]),
            last,
            // (lesson 3a r2, critic D3: the Critical Atom is a step of its own - it writes nothing, so the chart
            // prints it as the line under its panels and the Steps list carries it)
            step(`Check: same product, ${P}. No recount.`),
        ];
}

function mpWrong(q) {
        const sp = splitOf(q);
        if (sp) {
            // MU-M7: the second part written as its rows alone (6 × 7 = (6 × 5) + 2), or the whole read as one part.
            const dropped = sp.p1 + sp.rest;
            return chooseWrong(q, [
                { value: `${sp.p1}, ${sp.rest}, ${dropped}`, misconception: 'split-drop-part', slot: 'p2', frame: { stem: `${sp.rest} × ${sp.cols} = `, value: String(sp.p2) },
                    slots: { p1: String(sp.p1), p2: String(sp.rest), t: String(dropped) },
                    explain: `Wrote ${sp.rest} for ${sp.rest} × ${sp.cols}: the bottom part is ${sp.rest} rows of ${sp.cols}, ${sp.p2}.` },
                { value: `${sp.p1}, ${sp.p2}, ${sp.p1}`, misconception: 'split-one-part', slot: 't', frame: { stem: `${sp.rows} × ${sp.cols} = `, value: String(sp.product) },
                    slots: { p1: String(sp.p1), p2: String(sp.p2), t: String(sp.p1) },
                    explain: `Wrote one part as the whole. The whole is both parts: ${sp.p1} + ${sp.p2} = ${sp.product}.` },
            ]);
        }
        const u = unitOf(q);
        if (u) {
            // MU-M5: times 1 adds one; MU-M4: times 0 gives the other number.
            return u.k === 1
                ? chooseWrong(q, [{ value: u.n + 1, misconception: 'times-one', slot: 'answer', explain: `Added 1. ${u.a} × ${u.b} is ${u.first ? `1 group of ${u.n}` : `${u.n} groups of 1`}: ${u.n}.` }], { rotate: false })
                : chooseWrong(q, [{ value: u.n, misconception: 'times-zero', slot: 'answer', explain: `Wrote ${u.n}. ${u.first ? `0 groups of ${u.n}` : `${u.n} groups of 0`} is 0.` }], { rotate: false });
        }
        const t = turnOf(q);
        if (!t) return null;
        const { rows: r, cols: c, product: P } = t;
        // A recount that is one row short: the turned array counted again, a row missed.
        const recount = P - r;
        if (t.type === 'both') {
            return chooseWrong(q, [
                { value: `${P}, ${recount}`, misconception: 'turn-recount', slot: 'b', slots: { a: String(P), b: String(recount) }, frame: { stem: `${c} × ${r} = `, value: String(P) },
                    explain: `Counted the turned array again and missed a row: ${recount}. Turning it does not change the total.` },
            ]);
        }
        if (t.type === 'known') {
            const cands = [
                { value: `${c}, ${r}, ${recount}`, misconception: 'turn-recount', slot: 'b3', slots: { b1: String(c), b2: String(r), b3: String(recount) }, frame: { stem: `${c} × ${r} = `, value: String(P) },
                    explain: `Counted the turned array again and got ${recount}. It is the same ${P} dots.` },
                { value: `${c}, ${P}, ${P}`, misconception: 'turn-product-factor', slot: 'b2', slots: { b1: String(c), b2: String(P), b3: String(P) }, frame: { stem: `The turned array has ${c} rows of `, value: String(r) },
                    explain: `Wrote the product ${P} as a factor. The new fact is ${c} × ${r}.` },
            ];
            // Wrote the same order: only a different answer when the array is not a square.
            if (r !== c) cands.unshift({ value: `${r}, ${c}, ${P}`, misconception: 'turn-no-swap', slot: 'b1', slots: { b1: String(r), b2: String(c), b3: String(P) }, frame: { stem: 'The turned array has this many rows: ', value: String(c) },
                explain: `Wrote ${r} × ${c} again. The turned array has ${c} rows of ${r}.` });
            return chooseWrong(q, cands);
        }
        if (t.ask === 'factor') {
            return chooseWrong(q, [
                ...(r !== c ? [{ value: c, misconception: 'turn-no-swap', slot: 'answer', explain: `Wrote ${c} again. ${c} × ${r} needs the other factor, ${r}.` }] : []),
                { value: P, misconception: 'turn-product-factor', slot: 'answer', explain: `Wrote the product ${P} as a factor.` },
            ]);
        }
        return chooseWrong(q, [
            { value: recount, misconception: 'turn-recount', slot: 'answer', explain: `Worked it out again and got ${recount}. Turning a fact keeps the product: ${P}.` },
            { value: r + c, misconception: 'turn-product-factor', slot: 'answer', explain: `Added ${r} and ${c}. The product is ${P}.` },
        ]);
}

/* ================================================================ multiply_three_numbers */
// Lane lf-algebra (2026-11-20), card design/cards/multiply-three (signed): the three-factor chain on the `equation` template.
// Misconceptions (card section 6): M-MT1 mt-add-last, M-MT2 mt-stop-pair, M-MT3 mt-reuse, M-MT4 mt-grouping-changes.

/** The chain of an item: {f, P, x, y, rest, inner, form, at}, or null. */
const mtOf = (q) => {
    const c = q && q.cell;
    if (!c || c.template !== 'equation') return null;
    const p = obj(c.payload);
    if (!p || !p.chain || !Array.isArray(p.f) || p.f.length !== 3) return null;
    const f = p.f.map(Number);
    if (f.some((v) => !Number.isFinite(v))) return null;
    const P = f[0] * f[1] * f[2];
    const pr = p.turn ? { x: f[0], y: f[2], rest: f[1] } : p.group === 'R' ? { x: f[1], y: f[2], rest: f[0] } : { x: f[0], y: f[1], rest: f[2] };
    return { f, P, ...pr, inner: pr.x * pr.y, form: p.form || 'solve', at: Number(p.at) || 0, turn: !!p.turn, group: p.group === 'R' ? 'R' : 'L' };
};
const MT_STEPS = ['Find the easy pair.', 'Multiply the pair.', 'Multiply by the number left.', 'Say it.'];
const MT_STRINGS = {
    solve: strings({
        iCan: 'I Can multiply three numbers',
        instructionKey: 'mult3',
        steps: MT_STEPS,
        say: '__ times __ is __. __ times __ is __.',
        sayValues: (q) => { const m = mtOf(q); return m ? [m.x, m.y, m.inner, m.inner, m.rest, m.P] : ''; },
        vocabulary: ['factor', 'product', 'pair'],
    }),
    choose: strings({
        iCan: 'I Can multiply three numbers',
        instructionKey: 'mult3-choose',
        steps: MT_STEPS,
        say: '__ times __ is __. __ times __ is __.',
        sayValues: (q) => { const m = mtOf(q); return m ? [m.x, m.y, m.inner, m.inner, m.rest, m.P] : ''; },
        vocabulary: ['factor', 'product', 'pair'],
    }),
    both: strings({
        iCan: 'I Can multiply three numbers both ways',
        instructionKey: 'mult3-both',
        steps: ['Multiply the first pair, then the last number.', 'Multiply the last pair, then the first number.', 'Check: the same product.'],
        say: 'Both ways make __.',
        sayValues: (q) => { const m = mtOf(q); return m ? [m.P] : ''; },
        vocabulary: ['factor', 'product', 'grouping'],
    }),
    missing: strings({
        iCan: 'I Can find a missing factor in three numbers',
        instructionKey: 'mult3-missing',
        steps: ['Multiply what you know.', 'Think: times what?', 'Write the missing factor.'],
        say: 'The missing factor is __.',
        sayValues: (q) => { const m = mtOf(q); return m ? [m.f[m.at]] : ''; },
        vocabulary: ['factor', 'product'],
    }),
};
const mtNb = (s) => String(s).replace(/(\d|\)) ([×=]) (?=[\d(])/g, '$1 $2 ');

function mtSteps(q) {
    const m = mtOf(q);
    if (!m) return [];
    const [a, b, c] = m.f;
    if (m.form === 'missing') {
        const known = m.f.filter((_, i) => i !== m.at);
        const k = known[0] * known[1];
        return [
            // (one line each beside the cell; the hint names the move and never gives its answer)
            Object.assign(step(mtNb(`Multiply: ${known[0]} × ${known[1]} = ${k}.`), [{ slot: 'inner', value: String(k) }]), { hint: 'Multiply the two you know.' }),
            // (in words, as its rule says it: "Think: 12 × what = 48?" broke after its sign beside a cell at L, and glued it no longer
            // fitted there, WRAP-OP)
            step(`Think: ${k} times what?`),
            step(`Write ${m.f[m.at]}.`, [{ slot: 'answer', value: String(m.f[m.at]) }]),
            step(mtNb(`Check: ${a} × ${b} × ${c} = ${m.P}.`)),
        ];
    }
    if (m.form === 'both') {
        return [
            step(mtNb(`First pair: ${a} × ${b} = ${a * b}.`), [{ slot: 'inner', value: String(a * b) }]),
            step(mtNb(`${a * b} × ${c} = ${m.P}.`), [{ slot: 'answer', value: String(m.P) }]),
            step(mtNb(`Last pair: ${b} × ${c} = ${b * c}.`), [{ slot: 'inner2', value: String(b * c) }]),
            step(mtNb(`${a} × ${b * c} = ${m.P}. Same product.`), [{ slot: 'answer2', value: String(m.P) }]),
        ];
    }
    const pick = m.turn ? `Turn it: ${m.x} and ${m.y} make ${m.inner}.` : `The easy pair is ${m.x} × ${m.y}.`;
    const pairMarks = m.form === 'choose' ? [{ slot: 'inner', value: String(m.inner) }, { slot: 'rest', value: String(m.rest) }] : [{ slot: 'inner', value: String(m.inner) }];
    return [
        step(mtNb(pick)),
        step(mtNb(`${m.x} × ${m.y} = ${m.inner}.`), pairMarks),
        step(mtNb(`${m.inner} × ${m.rest} = ${m.P}.`), [{ slot: 'answer', value: String(m.P) }]),
        step(mtNb(`${m.x} times ${m.y} is ${m.inner}. ${m.inner} times ${m.rest} is ${m.P}.`)),
    ];
}

function mtWrong(q) {
    const m = mtOf(q);
    if (!m) return null;
    if (m.form === 'missing') {
        const known = m.f.filter((_, i) => i !== m.at);
        const k = known[0] * known[1];
        return chooseWrong(q, [
            { value: m.P - k, misconception: 'mt-add-last', slot: 'answer', explain: `Took ${k} from ${m.P}. The missing factor times ${k} makes ${m.P}: ${m.f[m.at]}.` },
            { value: k, misconception: 'mt-stop-pair', slot: 'answer', explain: `Wrote ${k}, the two numbers multiplied. The missing factor is ${m.f[m.at]}.` },
        ]);
    }
    if (m.form === 'both') {
        // (the error stands in either way, and each way has its own: a pupil who learns "the bottom one is wrong" reads nothing)
        const [a, b, c] = m.f;
        const [i1, i2] = [a * b, b * c];
        const one = (way, v, misconception, explain) => ({
            value: way === 1 ? `${v}, ${m.P}` : `${m.P}, ${v}`, misconception, slot: way === 1 ? 'answer' : 'answer2', explain,
            slots: { inner: String(i1), answer: String(way === 1 ? v : m.P), inner2: String(i2), answer2: String(way === 1 ? m.P : v) },
        });
        return chooseWrong(q, [
            one(1, i1 + c, 'mt-add-last', `Added ${c} at the end: ${i1} + ${c}. Multiply: ${i1} × ${c} = ${m.P}.`),
            one(2, m.P + b, 'mt-grouping-changes', `Thought the second grouping makes a different product. Both ways make ${m.P}.`),
            one(1, i1 * b, 'mt-reuse', `Multiplied ${i1} by ${b} again. The number left is ${c}: ${i1} × ${c} = ${m.P}.`),
            one(2, i2 + a, 'mt-add-last', `Added ${a} at the end: ${a} + ${i2}. Multiply: ${a} × ${i2} = ${m.P}.`),
        ].filter((w) => w.value !== `${m.P}, ${m.P}`));
    }
    const slots = (inner, ans) => Object.assign({ inner: String(inner), answer: String(ans) }, m.form === 'choose' ? { rest: String(m.rest) } : {});
    return chooseWrong(q, [
        { value: m.inner + m.rest, misconception: 'mt-add-last', slot: 'answer', slots: slots(m.inner, m.inner + m.rest),
            explain: `Added ${m.rest} at the end: ${m.inner} + ${m.rest}. Multiply: ${m.inner} × ${m.rest} = ${m.P}.` },
        { value: m.inner, misconception: 'mt-stop-pair', slot: 'answer', slots: slots(m.inner, m.inner),
            explain: `Stopped after the pair. ${m.inner} × ${m.rest} = ${m.P}.` },
        { value: m.inner * m.y, misconception: 'mt-reuse', slot: 'answer', slots: slots(m.inner, m.inner * m.y),
            explain: `Multiplied ${m.inner} by ${m.y} again. The number left is ${m.rest}: ${m.inner} × ${m.rest} = ${m.P}.` },
    ]);
}

/**
 * Stretch (card section 7, role:stretch), one open problem for each task. Solve: FOUR factors - the item's three and one more small
 * number k (the one that gives the product N the most ways, four to seven). Two ways: three numbers that make N, and what each pair
 * makes. Missing factor: two numbers of the pupil's own, what they make, and the factor that is missing. N of the last two stays
 * within the page's band. A way is a set of numbers, 1 left out (the prompt says so) unless the band is 30, whose items use 1.
 */
const mtWays = (N, k, lo = 2, from = lo) => {
    if (k === 1) return N >= from ? [[N]] : [];
    const out = [];
    for (let a = from; a ** k <= N; a++) if (N % a === 0) for (const w of mtWays(N / a, k - 1, lo, a)) out.push([a, ...w]);
    return out;
};
const MT_ORDER = 'A new order is not a new way.';
const mtAsk = (w) => {
    const pairs = w.flatMap((x, i) => w.slice(i + 1).map((y) => [x, y])).sort((p, r) => Math.abs(p[0] * p[1] - 10) - Math.abs(r[0] * r[1] - 10));
    return pairs[0];
};
function mtOpen(q) {
    const m = mtOf(q);
    if (!m) return null;
    const shared = { basic: false, wide: true };
    // (every form stays inside the band the page deals from: critic r1 D14p, r2 S1 - the four-number task made 420 and 630)
    const band = Number(q.mtBand) || 100;
    const lo = band <= 30 ? 1 : 2;
    // (the item's own product when it has four to seven ways; else the one of the band nearest above it, then below)
    const good = Array.from({ length: band }, (_, i) => i + 1).filter((N) => { const n = mtWays(N, 3, lo).length; return n >= 4 && n <= 7; });
    const N = good.find((v) => v >= m.P) || good[good.length - 1];
    if (!N) return null;
    const all = mtWays(N, 3, lo);
    // (the worked row: the item's own factors, else the way whose pair is nearest to 10)
    const own = m.f.slice().sort((x, y) => x - y).join(',');
    const near = (w) => { const p = mtAsk(w); return Math.abs(p[0] * p[1] - 10); };
    const ex = all.find((w) => w.join(',') === own) || all.slice().sort((x, y) => near(x) - near(y))[0];
    const rest = all.filter((w) => w !== ex);
    // (two of the pupil's ways as equation frames, the easy pair in the brackets: number boxes, no written "why", P-TH-19)
    const frames = rest.slice(0, 2).map((w) => {
        const [x, y] = mtAsk(w);
        const left = w.slice(); left.splice(left.indexOf(x), 1); left.splice(left.indexOf(y), 1);
        return { parts: ['(', '_', '×', '_', ')', '×', '_', '=', String(N)], ans: [x, y, left[0]] };
    });
    const rules = `${lo === 2 ? 'No 1s.' : 'You can use 1.'} ${MT_ORDER}`;
    if (m.form === 'missing') {
        const row = ([a, b, c]) => [a, b, a * b, c, N];
        return Object.assign({
            prompt: [`${ex[0]} × ${ex[1]} × ? = ${N}. The missing factor is ${ex[2]}.`, `Pick two other numbers. Find the missing factor that makes ${N}.`, rules],
            columns: ['Number', 'Number', 'They make', 'Missing factor', 'Product'],
            example: row(ex), keyRows: rest.map(row), rule: `× = ${N}`, total: all.length,
            ask: 'Check two of your ways. Multiply all three numbers.', frames: rest.slice(0, 2).map((w) => ({ parts: ['_', '×', '_', '×', '_', '=', String(N)], ans: w })),
        }, shared);
    }
    if (m.form !== 'both') {
        const row = (w) => [...w, N];
        return Object.assign({
            prompt: [`${ex.join(' × ')} = ${N}.`, `Find other ways to make ${N} with three numbers.`, rules],
            columns: ['Number', 'Number', 'Number', 'Product'],
            example: row(ex), keyRows: rest.map(row), rule: `× = ${N}`, total: all.length,
            ask: 'Pick two of your ways. Put the easy pair in the brackets.', frames,
        }, shared);
    }
    const row = ([a, b, c]) => [a, b, c, a * b, b * c, N];
    return Object.assign({
        prompt: [`${ex.join(' × ')} = ${N}.`, `Find other ways to make ${N} with three numbers.`, 'Write what each pair makes.', rules],
        columns: ['Number', 'Number', 'Number', 'First pair', 'Last pair', 'Product'],
        example: row(ex), keyRows: rest.map(row), rule: `× = ${N}`, total: all.length,
        ask: 'Pick two of your ways. Put the easy pair in the brackets.', frames,
    }, shared);
}

/** The task a page carries: the item's own, else the option (a page with no item yet). */
const mtTask = (ref = {}) => {
    const m = mtOf(ref && ref.q);
    if (m) return m.form;
    const o = (ref && ref.opts) || {};
    if (o.mtForm === 'both' || o.mtForm === 'missing') return o.mtForm;
    return o.mtBracket === false ? 'choose' : 'solve';
};

registerSkill('multiplication:multiply_three_numbers', {
    strings: (ref = {}) => (MT_STRINGS[mtTask(ref)] || MT_STRINGS.solve)(ref),
    misconceptions: ['mt-add-last', 'mt-stop-pair', 'mt-reuse', 'mt-grouping-changes'],
    workedSteps: (q) => mtSteps(q),
    wrongAnswer: (q) => mtWrong(q),
    open: (q) => mtOpen(q),
    // The Pre-skill check, nearest first: the listed order gave count-by rows of 11s and 12s and two chains of unlike height under
    // one "Solve." (ws-empty-band EB-BAND 36 %). The facts, times 10, then three numbers added (the same easy-pair move) - or, for the two later tasks, the
    // chain itself.
    preSkills: (sk = {}) => {
        // (the Task ticked decides; a preset with none ticked has its own)
        const form = (sk.opts && sk.opts.mtForm) || (/^mult_three_/.test(String(sk.skillId || '')) ? 'later' : 'solve');
        const later = form !== 'solve';
        const facts = { categoryId: 'multiplication', skillId: 'mult_facts', opts: { band: 100 } };
        // (two sections on every form: with times 10 between them L printed ten small items and 29 % white, critic r1 D7, r2 S3)
        return later
            ? [{ categoryId: 'multiplication', skillId: 'multiply_three_numbers', opts: {} }, facts]
            : [{ categoryId: 'addition', skillId: 'add_three', opts: {} }, facts];
    },
    preSkillsWhy: 'Two for the easy-pair task: the times facts to 10 x 10 (times 10 among them) and three numbers added, easy pair first.',
    // (card section 3, Q8: solve / choose M 8 / L 6, two across; both M 4 / L 4, its two chains stacked; missing M 10 / L 8)
    footprint: { kind: 'equation', factLike: false, maxCols: 2, measure: true },
    // (card section 7a: the Test is unaided - no printed bracket)
    // (the bracket is a hint on Test: it goes - but the two groupings ARE the two-ways task, so there it stays)
    roleOpts: (role, opts, sk = {}) => {
        const form = (opts && opts.mtForm) || (sk.skillId === 'mult_three_two_ways' ? 'both' : 'solve');
        return /^test/.test(String(role)) && form !== 'both' ? Object.assign({}, opts, { mtBracket: false }) : opts;
    },
});

/* ============================================== multiply: the column (stack) algorithm, n-digit x 1-digit */
// lf-ops-steps (lead 2026-11-21): `multiplication:multiply` and its presets mult_2by1_column / mult_3by1_column had no
// provider, so a column-multiplication lesson had no worked steps: roles/lesson.js built no Steps zone and the band beside
// Guided Practice printed EMPTY (ws-lesson-pages STEPS-PANEL-EMPTY). This provider supplies the column algorithm's steps
// for a STACK item (a multi-digit number x a 1-digit number) only; every other multiply item - a fact, a 2-digit
// multiplier - answers as the default adapter did (no worked steps, the default strings), so those pages are unchanged.
const MPLACE_ONE = ['one', 'ten', 'hundred', 'thousand', 'ten thousand'];
const mPlaceWord = (i, n) => (n === 1 ? MPLACE_ONE[i] : MPLACE[i]);

/** The column item's [top, multiplier] when `q` is a stack x item of a whole number by ONE digit, else null. */
function columnMultOps(q) {
    const c = q && q.cell;
    const p = (c && c.payload) || {};
    if (!c || c.template !== 'stack' || p.op !== '*') return null;
    const ops = Array.isArray(p.operands) ? p.operands.map(Number) : operands(q);
    if (ops.length !== 2 || !ops.every((n) => Number.isInteger(n) && n >= 0)) return null;
    const [a, b] = ops;
    if (b > 9 || a < 10 || String(a).length > MPLACE.length) return null;
    return [a, b];
}

/** The column algorithm worked place by place: "Ones: 6 × 4 = 24. Write 4. Regroup 2 tens." (marks: the stack's slots). */
export function columnMultiply(a, b) {
    const ds = String(a).split('').reverse().map(Number);
    const steps = [];
    let carry = 0;
    ds.forEach((d, i) => {
        const raw = d * b, total = raw + carry, last = i === ds.length - 1;
        // (no-break spaces: an expression never wraps after its operator - ws-print-lint WRAP-OP on the Model's narrow states)
        // (`short`: the Model's narrow state column, two lines at most - PT-MOD-2)
        const brief = `${cap(MPLACE[i])}: ${d}\u00a0×\u00a0${b}${carry ? `\u00a0+\u00a0${carry}` : ''}\u00a0=\u00a0${total}`;
        const sum = `${cap(MPLACE[i])}: ${d}\u00a0×\u00a0${b}\u00a0=\u00a0${raw}${carry ? `. ${raw}\u00a0+\u00a0${carry}\u00a0regrouped\u00a0=\u00a0${total}` : ''}`;
        if (last || total < 10) {
            steps.push(Object.assign(step(`${sum}. Write ${total}.`, [{ slot: MPLACE[i], value: String(total) }]), { short: `${brief}. Write ${total}.` }));
            carry = 0;
        } else {
            const up = Math.floor(total / 10);
            steps.push(Object.assign(step(`${sum}. Write ${total % 10}. Regroup ${up} ${mPlaceWord(i + 1, up)}.`,
                [{ slot: MPLACE[i], value: String(total % 10) }, { slot: `regroup:${MPLACE[i + 1]}`, value: String(up) }]),
            { short: `${brief}. Write ${total % 10}. Regroup\u00a0${up}.` }));
            carry = up;
        }
    });
    return { steps, product: a * b };
}

/** The Steps a column item's page names (no example numbers: they stand beside every item of the page). */
function columnMultSteps(a) {
    // (3 digits: one regroup step for every place, so the list stays 4 steps - five wrapped steps stood the Guided cells
    // beside them 32 % empty, ws-empty-band EB-BAND)
    if (String(a).length >= 4) return ['Multiply the ones.', '10 or more? Regroup to the next place.', 'Multiply the tens. Add any regrouped tens.', 'Multiply the hundreds, then the thousands. Add any regrouped number.'];
    if (String(a).length >= 3) return ['Multiply the ones.', '10 or more? Regroup to the next place.', 'Multiply the tens. Add any regrouped tens.', 'Multiply the hundreds. Add any regrouped hundreds.'];
    return ['Multiply the ones.', '10 or more? Write the ones. Regroup the tens.', 'Multiply the tens. Add the regrouped tens.', 'Write the product.'];
}
// (the one multiplication:multiply provider is registered above, after `sizedColumn`: lf-ops-sizes r2 merged the column
// steps of lf-ops-steps into it.)
