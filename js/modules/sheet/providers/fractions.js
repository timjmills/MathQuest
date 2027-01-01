// js/modules/sheet/providers/fractions.js
// Skill providers for the fraction skills that print through the kit's `frac-model` cell (O6
// lane AP3, 2026-09-25; SKILL_CELL_CONTRACT.md section 3):
//
//   fractions:identify, fractions:write_fraction   write the fraction a model shows (or pick it)
//   fractions:shade_fraction                       shade the model to show a fraction
//   fractions:compare                              <, > or = between two models on one whole
//   fractions:equiv_frac_visual                    equivalent fractions with two models
//   fraction_operations:add_fractions_like, sub_fractions_like, and the picture skills of the
//   fraction-operations family (mixed numbers, unlike denominators, x a whole, decompose)
//
// Each reads only the item's cell payload (q.cell.payload: terms, joins, answer), which the
// generator (gen-fractions.js _fKit / _fSentenceKit) wrote, so the same item always gets the
// same worked steps and the same wrong answer. Every item of these skills is a kit item now
// (identify's "name the numerator" is the `part` task; compare's numbers-only items are `sign`
// items without pictures), except the multi-select and sort variants of the operations skills.
//
// The misconceptions are the ones the fraction research names for SPED / ELL pupils: counting
// the UNSHADED parts, writing shaded over unshaded (a part-to-part ratio), a denominator one too
// many (counting the lines, not the parts), a bigger denominator read as a bigger fraction,
// shading the rest, and adding (or subtracting) the denominators as well as the numerators.
//
// Pure module (SCC-01).

import { registerSkill } from '../contract.js';
import { strings, step, clampSteps, chooseWrong } from './util.js';

const payloadOf = (q) => (q && q.cell && q.cell.template === 'frac-model' && q.cell.payload) || null;
const fr = (n, d) => `${n}/${d}`;
const mixedText = (w, n, d) => (w ? `${w}${n ? ` ${n}/${d}` : ''}` : `${n}/${d}`);
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const lineModel = (t) => t && t.kind === 'line';

/* ================================================================ write the fraction shown */

function writeSteps(q) {
    const p = payloadOf(q);
    if (!p || p.task !== 'write') return [];
    const t = p.terms[0];
    if (lineModel(t)) {
        return clampSteps([
            step(`Count the equal parts from 0 to 1: ${t.d}. That is the denominator.`, [{ slot: 'd', value: String(t.d) }]),
            step(`Count the parts from 0 to ${t.span ? 'the end of the grey' : 'the dot'}: ${t.n}. That is the numerator.`, [{ slot: 'n', value: String(t.n) }]),
            step(`Write ${fr(t.n, t.d)}.`, [{ slot: 'n', value: String(t.n) }, { slot: 'd', value: String(t.d) }]),
        ]);
    }
    return clampSteps([
        step(`Count all the equal parts: ${t.d}. That is the denominator.`, [{ slot: 'd', value: String(t.d) }]),
        step(`Count the shaded parts: ${t.n}. That is the numerator.`, [{ slot: 'n', value: String(t.n) }]),
        step(`Write ${fr(t.n, t.d)}: ${t.n} of ${t.d} equal parts.`, [{ slot: 'n', value: String(t.n) }, { slot: 'd', value: String(t.d) }]),
    ]);
}

function writeWrong(q) {
    const p = payloadOf(q);
    if (!p) return null;
    if (p.task === 'pick') {
        const right = String(p.answer.letter);
        const other = p.terms.find((t) => t.letter !== right && t.d === p.show.d) || p.terms.find((t) => t.letter !== right);
        return other ? chooseWrong(q, [{ value: other.letter, misconception: 'counted-parts-only', slot: 'answer', slots: { answer: other.letter },
            explain: `Picked ${other.letter}: ${fr(other.n, other.d)}, not ${fr(p.show.n, p.show.d)}. Count the shaded parts AND all the parts.` }], { rotate: false }) : null;
    }
    if (p.task !== 'write') return null;
    const t = p.terms[0];
    const c = [];
    if (t.d - t.n > 0) c.push({ value: fr(t.d - t.n, t.d), misconception: 'counted-unshaded', slot: 'n', slots: { n: String(t.d - t.n), d: String(t.d) },
        explain: `Counted the parts that are NOT ${lineModel(t) ? 'before the dot' : 'shaded'}: ${t.d - t.n}, not ${t.n}.` });
    if (t.d - t.n > 0 && !lineModel(t)) c.push({ value: fr(t.n, t.d - t.n), misconception: 'part-over-part', slot: 'd', slots: { n: String(t.n), d: String(t.d - t.n) },
        explain: `Wrote shaded over unshaded (${t.n} and ${t.d - t.n}). The denominator is ALL the parts: ${t.d}.` });
    if (lineModel(t)) c.push({ value: fr(t.n, t.d + 1), misconception: 'counted-ticks', slot: 'd', slots: { n: String(t.n), d: String(t.d + 1) },
        explain: `Counted the tick marks (${t.d + 1}), not the spaces between them (${t.d}).` });
    return chooseWrong(q, c);
}

const WRITE_DEF = {
    iCan: 'I Can write the fraction a model shows',
    instructionKey: 'write-fraction',
    steps: ['Count all the equal parts. That is the denominator.', 'Count the shaded parts. That is the numerator.', 'Write the numerator over the denominator.'],
    say: '__ out of __ equal parts are shaded.',
    sayValues: (q) => { const p = payloadOf(q); return p && p.task === 'write' ? [p.terms[0].n, p.terms[0].d] : null; },
    vocabulary: ['numerator', 'denominator', 'equal parts'],
};

registerSkill('fractions:write_fraction', {
    strings: strings(WRITE_DEF),
    misconceptions: ['counted-unshaded', 'part-over-part', 'counted-ticks'],
    workedSteps: writeSteps,
    wrongAnswer: writeWrong,
});

registerSkill('fractions:identify', {
    strings: strings(Object.assign({}, WRITE_DEF, {
        iCan: 'I Can name the fraction a model shows',
        instructionKey: 'frac-name',
    })),
    misconceptions: ['counted-unshaded', 'part-over-part', 'counted-ticks', 'counted-parts-only', 'swapped-parts'],
    workedSteps: (q) => {
        const p = payloadOf(q);
        if (p && p.task === 'part') {
            const t = p.terms[0];
            const top = p.part === 'n';
            return clampSteps([
                step(`The numerator is the number on top: ${t.n}. It counts the parts we have.`),
                step(`The denominator is the number under the bar: ${t.d}. It counts the equal parts in the whole.`),
                step(`The ${top ? 'numerator' : 'denominator'} is ${top ? t.n : t.d}. Write ${top ? t.n : t.d}.`, [{ slot: 'part', value: String(top ? t.n : t.d) }]),
            ]);
        }
        if (p && p.task === 'pick') {
            const right = p.terms.find((t) => t.letter === p.answer.letter);
            return clampSteps([
                step(`The fraction is ${fr(p.show.n, p.show.d)}: ${p.show.d} equal parts, ${p.show.n} shaded.`),
                step(`Find a model with ${p.show.d} equal parts.`),
                step(`Model ${right.letter} has ${p.show.n} of its ${p.show.d} parts shaded. Circle ${right.letter}.`, [{ slot: 'answer', value: right.letter }]),
            ]);
        }
        return writeSteps(q);
    },
    wrongAnswer: (q) => {
        const p = payloadOf(q);
        if (p && p.task === 'part') {
            // the commonest slip: the other number (top and bottom mixed up)
            const t = p.terms[0];
            const v = p.part === 'n' ? t.d : t.n;
            return chooseWrong(q, [{ value: v, misconception: 'swapped-parts', slot: 'part', slots: { part: String(v) },
                explain: p.part === 'n' ? 'Wrote the bottom number. The numerator is the TOP number.' : 'Wrote the top number. The denominator is the BOTTOM number.' }]);
        }
        return writeWrong(q);
    },
});

/* =============================================================== fractions on a number line */
// composing:fraction_number_line (wave 1 lane D, 2026-10-02): ONE kind to a page, drawn by the kit.
// 0 read the dot, 1 read the shaded stretch, 2 read a dot past 1 (frac-model `write`, a line),
// 3 pick the line that shows the fraction (`pick`), 4 mark the fraction on the line (nl-place).

const anyPayload = (q) => (q && q.cell && q.cell.payload && typeof q.cell.payload === 'object' ? q.cell : null);
const FNL_READ = strings({
    iCan: 'I Can read a fraction on a number line', instructionKey: 'write-fraction',
    steps: ['Count the equal parts from 0 to 1. That is the denominator.', 'Count the parts from 0 to the mark. That is the numerator.', 'Write the numerator over the denominator.'],
    say: '__ out of __ equal parts.',
    sayValues: (q) => { const c = anyPayload(q); const t = c && c.template === 'frac-model' && c.payload.terms && c.payload.terms[0]; return t ? [t.n, t.d] : null; },
    vocabulary: ['number line', 'numerator', 'denominator'],
});
const FNL_PICK = strings({
    iCan: 'I Can find a fraction on a number line', instructionKey: 'circle-line',
    steps: ['Read the fraction: the denominator is how many equal parts.', 'Count that many parts from 0 on each line.', 'Circle the line with the dot on the right tick.'],
    say: '__ is __ parts from 0.',
    sayValues: (q) => { const c = anyPayload(q); return c && c.payload.show ? [fr(c.payload.show.n, c.payload.show.d), c.payload.show.n] : null; },
    vocabulary: ['number line', 'tick'],
});
const FNL_PLACE = strings({
    iCan: 'I Can place a fraction on a number line', instructionKey: 'line-mark',
    steps: ['Count the equal parts from 0 to 1.', 'Count the parts from 0 to the fraction.', 'Mark a dot on that tick.'],
    say: '__ is __ parts from 0.',
    sayValues: (q) => { const c = anyPayload(q); const ch = c && c.template === 'nl-place' && c.payload.chips && c.payload.chips[0]; return ch ? [ch.label, ch.at] : null; },
    vocabulary: ['number line', 'tick'],
});
const fnlStrings = (ref = {}) => {
    const c = anyPayload(ref && ref.q);
    if (c && c.template === 'nl-place') return FNL_PLACE(ref);
    if (c && c.payload.task === 'pick') return FNL_PICK(ref);
    return FNL_READ(ref);
};
fnlStrings.def = FNL_READ.def;

registerSkill('composing:fraction_number_line', {
    strings: fnlStrings,
    misconceptions: ['counted-unshaded', 'counted-ticks', 'counted-parts-only', 'counted-from-end'],
    workedSteps: (q) => {
        const c = anyPayload(q);
        if (c && c.template === 'frac-model' && c.payload.task === 'pick') return identifyPickSteps(q);
        if (c && c.template === 'nl-place') return [];
        return writeSteps(q);
    },
    wrongAnswer: (q) => writeWrong(q),
});

function identifyPickSteps(q) {
    const p = payloadOf(q);
    const right = p.terms.find((t) => t.letter === p.answer.letter);
    return clampSteps([
        step(`The fraction is ${fr(p.show.n, p.show.d)}: ${p.show.d} equal parts, ${p.show.n} from 0.`),
        step(`Count ${p.show.n} parts from 0 on each line.`),
        step(`Line ${right.letter} has its dot on tick ${p.show.n}. Circle ${right.letter}.`, [{ slot: 'answer', value: right.letter }]),
    ]);
}

/* ================================================================ a whole number as a fraction */

registerSkill('composing:whole_as_fraction', {
    strings: strings({
        iCan: 'I Can write a whole number as a fraction', instructionKey: 'whole-as-fraction',
        steps: ['Look at the whole number.', 'A whole number over 1 is the same number: 4 = 4/1.', 'Or 1 whole is all the equal parts: 1 = 4/4.'],
        say: '__ equals __ over __.',
        sayValues: (q) => { const p = payloadOf(q); const t = p && p.terms && p.terms[1]; return t ? [p.terms[0].w, t.n, t.d] : null; },
        vocabulary: ['whole number', 'numerator', 'denominator'],
    }),
    misconceptions: ['one-over-whole', 'swapped-parts'],
    workedSteps: (q) => {
        const p = payloadOf(q);
        const t = p && p.terms && p.terms[1];
        if (!t) return [];
        return clampSteps(t.d === 1
            ? [step(`The whole number is ${t.n}.`), step(`A whole number is that many wholes: ${t.n} = ${t.n}/1.`), step(`Write ${t.n} on top.`, [{ slot: 'n', value: String(t.n) }])]
            : [step(`The whole is cut into ${t.d} equal parts.`), step(`All ${t.d} parts make 1 whole: 1 = ${t.d}/${t.d}.`), step(`Write ${t.d} on top.`, [{ slot: 'n', value: String(t.n) }])]);
    },
    wrongAnswer: (q) => {
        const p = payloadOf(q);
        const t = p && p.terms && p.terms[1];
        if (!t) return null;
        // 4 = 1/1 (the whole written as the denominator), or 1 = 1/6 (one part, not all of them)
        const v = 1;
        if (String(v) === String(t.n)) return null;
        return chooseWrong(q, [{ value: String(v), misconception: 'one-over-whole', slot: 'n', slots: { n: String(v) },
            explain: t.d === 1 ? 'Wrote 1 on top. The whole number goes on top: 4 = 4/1.' : 'Wrote 1 part. A whole is ALL the parts.' }]);
    },
});

/* ======================================================================= shade the fraction */

registerSkill('fractions:shade_fraction', {
    strings: strings({
        iCan: 'I Can shade a model to show a fraction',
        instructionKey: 'shade',
        steps: ['The denominator says how many equal parts: count them.', 'The numerator says how many to shade.', 'Shade that many parts.'],
        say: 'I shaded __ of __ equal parts.',
        sayValues: (q) => { const p = payloadOf(q); return p ? [p.show.n, p.show.d] : null; },
        vocabulary: ['numerator', 'denominator', 'shade'],
    }),
    misconceptions: ['shaded-the-rest', 'shaded-denominator'],
    workedSteps: (q) => {
        const p = payloadOf(q);
        if (!p || p.task !== 'shade') return [];
        const { n, d } = p.show;
        return clampSteps([
            step(`The denominator is ${d}. Check: the model has ${d} equal parts.`),
            step(`The numerator is ${n}. Shade ${n} parts.`),
            step(`${n} of ${d} parts are shaded: ${fr(n, d)}.`, [{ slot: 'answer', value: String(n) }]),
        ]);
    },
    wrongAnswer: (q) => {
        const p = payloadOf(q);
        if (!p || p.task !== 'shade') return null;
        const { n, d } = p.show;
        return chooseWrong(q, [
            { value: String(d - n), misconception: 'shaded-the-rest', slot: 'answer', slots: { answer: String(d - n) }, explain: `Shaded ${d - n} parts: the parts that should stay white.` },
            { value: String(Math.min(d, n + 1)), misconception: 'shaded-denominator', slot: 'answer', slots: { answer: String(Math.min(d, n + 1)) }, explain: `Shaded ${Math.min(d, n + 1)} parts, one too many: count the ${n} again.` },
        ]);
    },
});

/* ========================================================================= compare */

function signOf(a, b) { return a > b ? '>' : a < b ? '<' : '='; }

registerSkill('fractions:compare', {
    strings: strings({
        iCan: 'I Can compare two fractions',
        instructionKey: 'compare',
        steps: ['Look: both models are the same whole.', 'Which one has more shaded?', 'Write >, < or = in the circle.'],
        say: '__ is __ __.',
        sayValues: (q) => {
            const p = payloadOf(q);
            if (!p || p.task !== 'sign') return null;
            const [a, b] = p.terms;
            const word = { '>': 'greater than', '<': 'less than', '=': 'equal to' }[p.answer.sign];
            return `${fr(a.n, a.d)} is ${word} ${fr(b.n, b.d)}.`;
        },
        vocabulary: ['greater than', 'less than', 'equal to'],
    }),
    misconceptions: ['sign-reversed', 'bigger-denominator-bigger'],
    workedSteps: (q) => {
        const p = payloadOf(q);
        if (!p || p.task !== 'sign') return [];
        const [a, b] = p.terms;
        const s = p.answer.sign;
        const more = s === '>' ? fr(a.n, a.d) : s === '<' ? fr(b.n, b.d) : null;
        if (!a.kind && p.benchmark) {
            // numbers only, against the benchmark 1/2: half of the denominator
            const half = a.d / 2;
            return clampSteps([
                step(`Half of ${a.d} is ${half}. So ${fr(half, a.d)} is the same as 1/2.`),
                step(`${a.n} is ${a.n > half ? 'more than' : a.n < half ? 'less than' : 'equal to'} ${half}.`),
                step(`${fr(a.n, a.d)} ${s} 1/2. Write ${s} in the circle.`, [{ slot: 'sign', value: s }]),
            ]);
        }
        if (!a.kind) {
            // numbers only: give the two fractions the same denominator
            const L = (a.d * b.d) / gcd(a.d, b.d);
            const an = a.n * (L / a.d), bn = b.n * (L / b.d);
            return clampSteps([
                step(`Make the denominators the same: ${L}.`),
                step(`${fr(a.n, a.d)} = ${fr(an, L)} and ${fr(b.n, b.d)} = ${fr(bn, L)}.`),
                step(`${an} ${s} ${bn}, so ${fr(a.n, a.d)} ${s} ${fr(b.n, b.d)}. Write ${s} in the circle.`, [{ slot: 'sign', value: s }]),
            ]);
        }
        return clampSteps([
            step(`Both models are the same size of whole.`),
            step(more ? `${more} covers more of the whole.` : `They cover the same amount of the whole.`),
            step(`${fr(a.n, a.d)} ${s} ${fr(b.n, b.d)}. Write ${s} in the circle.`, [{ slot: 'sign', value: s }]),
        ]);
    },
    wrongAnswer: (q) => {
        const p = payloadOf(q);
        if (!p || p.task !== 'sign') return null;
        const [a, b] = p.terms;
        const s = p.answer.sign;
        const c = [];
        if (s !== '=') c.push({ value: s === '>' ? '<' : '>', misconception: 'sign-reversed', slot: 'sign', slots: { sign: s === '>' ? '<' : '>' }, explain: 'Wrote the sign the wrong way round: it opens to the bigger fraction.' });
        const byDen = a.d === b.d ? null : signOf(a.d, b.d);
        if (byDen && byDen !== s) c.push({ value: byDen, misconception: 'bigger-denominator-bigger', slot: 'sign', slots: { sign: byDen }, explain: `Read the bigger denominator as the bigger fraction: more parts means SMALLER parts.` });
        return chooseWrong(q, c);
    },
});

/* =========================================================================== equivalent */

registerSkill('fractions:equiv_frac_visual', {
    strings: strings({
        iCan: 'I Can find equivalent fractions with models',
        instructionKey: 'models-complete',
        steps: ['Both models are the same whole.', 'Count the equal parts and the shaded parts of each.', 'Equivalent fractions cover the same amount.'],
        say: '__ is equal to __.',
        sayValues: (q) => {
            const p = payloadOf(q);
            if (!p) return null;
            const [a, b] = p.terms;
            return a.n * b.d === b.n * a.d ? [fr(a.n, a.d), fr(b.n, b.d)] : null;
        },
        vocabulary: ['equivalent', 'numerator', 'denominator'],
    }),
    misconceptions: ['added-same-number', 'only-one-multiplied', 'said-equal'],
    workedSteps: (q) => {
        const p = payloadOf(q);
        if (!p) return [];
        const [a, b] = p.terms;
        const k = b.d / a.d;
        if (p.task === 'sign') {
            const s = p.answer.sign;
            return clampSteps([
                step(`Both models are the same whole.`),
                step(s === '=' ? `${fr(a.n, a.d)} and ${fr(b.n, b.d)} cover the same amount.` : `${fr(a.n, a.d)} and ${fr(b.n, b.d)} do not cover the same amount.`),
                step(`Write ${s} in the circle.`, [{ slot: 'sign', value: s }]),
            ]);
        }
        const slots = b.frac === 'n' ? ['n'] : b.frac === 'd' ? ['d'] : ['n', 'd'];
        return clampSteps([
            step(`The second model has ${Number.isInteger(k) ? `${k} times as many` : 'more'} equal parts: ${b.d}.`, slots.includes('d') ? [{ slot: 'd', value: String(b.d) }] : []),
            step(`Its shaded parts cover the same amount: ${b.n}.`, slots.includes('n') ? [{ slot: 'n', value: String(b.n) }] : []),
            step(`${fr(a.n, a.d)} = ${fr(b.n, b.d)}.`, slots.map((s) => ({ slot: s, value: String(s === 'n' ? b.n : b.d) }))),
        ]);
    },
    wrongAnswer: (q) => {
        const p = payloadOf(q);
        if (!p) return null;
        const [a, b] = p.terms;
        if (p.task === 'sign') {
            const s = p.answer.sign;
            return chooseWrong(q, [{ value: s === '=' ? '≠' : '=', misconception: 'said-equal', slot: 'sign', slots: { sign: s === '=' ? '≠' : '=' },
                explain: s === '=' ? 'Said the fractions are not equal because the numbers are different.' : 'Said the fractions are equal without checking the shaded amount.' }]);
        }
        const k = b.d - a.d;
        const c = [];
        if (b.frac === 'n') c.push({ value: a.n + k, misconception: 'added-same-number', slot: 'n', slots: { n: String(a.n + k) }, explain: `Added ${k} to the numerator because ${k} was added to the denominator. Multiply instead.` });
        else if (b.frac === 'd') c.push({ value: a.d + (b.n - a.n), misconception: 'added-same-number', slot: 'd', slots: { d: String(a.d + (b.n - a.n)) }, explain: `Added the same number to the denominator. Multiply instead.` });
        else c.push({ value: fr(b.n, a.d), misconception: 'only-one-multiplied', slot: 'd', slots: { n: String(b.n), d: String(a.d) }, explain: `Changed the numerator only: count ALL the parts of the second model.` });
        return chooseWrong(q, c);
    },
});

/* ============================================================== fraction number sentences */

/** The two fractions and the answer of a sentence item, as numbers. */
function sentenceOf(q) {
    const p = payloadOf(q);
    if (!p || p.task !== 'op') return null;
    const terms = p.terms.filter((t) => !/^(n|d|w|nd|wnd)$/.test(t.frac || ''));
    return { p, terms, ops: p.joins.slice(0, -1), a: p.answer };
}

/** A whole-number term (the 3 of 3 x 2/5, the 4 of 4 / 1/3): no fraction part. */
const isWholeTerm = (t) => !Number(t.n) && Number(t.w) > 0 && !t.copies;

/** A x sentence as {k: the whole number, f: the fraction term}, whichever way round it is written. */
function groupsOf(x, y) {
    if (isWholeTerm(x)) return { k: Number(x.w), f: y };
    if (isWholeTerm(y)) return { k: Number(y.w), f: x };
    return null;
}

function sentenceSteps(q) {
    const s = sentenceOf(q);
    if (!s || s.terms.length !== 2) return [];
    const [x, y] = s.terms;
    const op = s.ops[0];
    const ansText = mixedText(s.a.w, s.a.n, s.a.d);
    const marks = [...(s.a.w ? [{ slot: 'w', value: String(s.a.w) }] : []), ...(s.a.n ? [{ slot: 'n', value: String(s.a.n) }, { slot: 'd', value: String(s.a.d) }] : [])];
    const xv = (x.w || 0) * x.d + x.n, yv = (y.w || 0) * y.d + y.n;
    if ((op === '+' || op === '−') && (x.w || y.w)) {
        // a mixed number: the parts first (on one denominator), then the wholes, then regroup
        const L = (x.d * y.d) / gcd(x.d, y.d);
        const xn = x.n * (L / x.d), yn = y.n * (L / y.d);
        const same = x.d === y.d;
        const rename = same ? [] : [step(`Make the denominators the same: ${L}. ${fr(x.n, x.d)} = ${fr(xn, L)} and ${fr(y.n, y.d)} = ${fr(yn, L)}.`)];
        if (op === '+') {
            const parts = xn + yn, wholes = (x.w || 0) + (y.w || 0);
            return clampSteps([
                ...rename,
                step(`Add the parts: ${fr(xn, L)} + ${fr(yn, L)} = ${fr(parts, L)}.`),
                step(`Add the wholes: ${x.w || 0} + ${y.w || 0} = ${wholes}.`),
                ...(parts >= L ? [step(`${fr(parts, L)} is 1 whole or more: regroup. ${wholes} + ${fr(parts, L)} = ${ansText}.`)]
                    : mixedText(wholes, parts, L) !== ansText ? [step(`${mixedText(wholes, parts, L)} = ${ansText} in simplest form.`)] : []),
                step(`Write ${ansText}.`, marks),
            ]);
        }
        const borrow = xn < yn;
        const pw = (borrow ? x.w - 1 : x.w) - (y.w || 0), pn = (borrow ? xn + L : xn) - yn;
        const simp = mixedText(pw, pn, L) !== ansText ? [step(`${mixedText(pw, pn, L)} = ${ansText} in simplest form.`)] : [];
        return clampSteps([
            ...rename,
            ...(borrow ? [step(`${fr(xn, L)} is less than ${fr(yn, L)}: take 1 whole as ${fr(L, L)}. ${x.w} ${fr(xn, L)} = ${x.w - 1} ${fr(xn + L, L)}.`)] : []),
            step(`Subtract the parts: ${fr(borrow ? xn + L : xn, L)} − ${fr(yn, L)} = ${fr((borrow ? xn + L : xn) - yn, L)}.`),
            step(`Subtract the wholes: ${borrow ? x.w - 1 : x.w} − ${y.w || 0} = ${pw}.`),
            ...simp,
            step(`Write ${ansText}.`, marks),
        ]);
    }
    if ((op === '+' || op === '−') && x.d === y.d) {
        const r = op === '+' ? xv + yv : xv - yv;
        return clampSteps([
            step(`The denominators are the same: ${x.d}. The parts are the same size.`),
            step(`${op === '+' ? 'Add' : 'Subtract'} the numerators: ${xv} ${op} ${yv} = ${r}. That is ${fr(r, x.d)}.`),
            ...(ansText !== fr(r, x.d) ? [step(`${fr(r, x.d)} = ${ansText}.`)] : []),
            step(`Write ${ansText}.`, marks),
        ]);
    }
    if (op === '+' || op === '−') {
        const lcd = (x.d * y.d) / gcd(x.d, y.d);
        return clampSteps([
            step(`The denominators are ${x.d} and ${y.d}. Make them the same: ${lcd}.`),
            step(`${fr(xv, x.d)} = ${fr(xv * (lcd / x.d), lcd)} and ${fr(yv, y.d)} = ${fr(yv * (lcd / y.d), lcd)}.`),
            step(`${op === '+' ? 'Add' : 'Subtract'} the numerators: ${fr(xv * (lcd / x.d) + (op === '+' ? 1 : -1) * yv * (lcd / y.d), lcd)}.`),
            step(`Write ${ansText}.`, marks),
        ]);
    }
    if (op === '×') {
        const g = groupsOf(x, y);
        if (g) {
            return clampSteps([
                step(`${g.k} groups of ${fr(g.f.n, g.f.d)}.`),
                step(`Count the shaded parts: ${g.k} × ${g.f.n} = ${g.k * g.f.n}. That is ${fr(g.k * g.f.n, g.f.d)}.`),
                ...(ansText !== fr(g.k * g.f.n, g.f.d) ? [step(`${fr(g.k * g.f.n, g.f.d)} = ${ansText}.`)] : []),
                step(`Write ${ansText}.`, marks),
            ]);
        }
        // a fraction of a fraction: the area model's cells
        return clampSteps([
            step(`Cut the whole into ${x.d} rows and ${y.d} columns: ${x.d * y.d} equal cells. That is the denominator.`),
            step(`Shade ${x.n} row${x.n === 1 ? '' : 's'}. Take ${y.n} of the ${y.d} columns: ${x.n} × ${y.n} = ${x.n * y.n} cell${x.n * y.n === 1 ? '' : 's'}.`),
            step(`${fr(x.n, x.d)} × ${fr(y.n, y.d)} = ${fr(x.n * y.n, x.d * y.d)}${ansText !== fr(x.n * y.n, x.d * y.d) ? ` = ${ansText}` : ''}. Write ${ansText}.`, marks),
        ]);
    }
    if (op === '÷') {
        if (isWholeTerm(x)) {
            // a whole divided by a unit fraction: how many 1/d parts are in the wholes?
            return clampSteps([
                step(`How many ${fr(1, y.d)} parts are in ${x.w}?`),
                step(`Each whole has ${y.d} parts. ${x.w} × ${y.d} = ${x.w * y.d}.`),
                step(`Write ${ansText}.`, marks),
            ]);
        }
        return clampSteps([
            step(`Cut ${fr(x.n, x.d)} into ${y.w} equal parts.`),
            step(`The whole now has ${x.d} × ${y.w} = ${x.d * y.w} of those parts.`),
            step(`Each part is ${fr(1, x.d * y.w)}. Write ${ansText}.`, marks),
        ]);
    }
    return [];
}

function sentenceWrong(q) {
    const s = sentenceOf(q);
    if (!s || s.terms.length !== 2) return null;
    const [x, y] = s.terms;
    const op = s.ops[0];
    const c = [];
    const xv = (x.w || 0) * x.d + x.n, yv = (y.w || 0) * y.d + y.n;
    if (op === '+' && !x.w && !y.w) c.push({ value: fr(x.n + y.n, x.d + y.d), misconception: 'added-denominators', slot: 'd', slots: { n: String(x.n + y.n), d: String(x.d + y.d), w: '' }, explain: 'Added the denominators too. The size of the parts does not change when you add.' });
    if (op === '−' && !x.w && !y.w && x.d !== y.d) c.push({ value: fr(Math.abs(x.n - y.n), Math.abs(x.d - y.d) || 1), misconception: 'subtracted-denominators', slot: 'd', slots: { n: String(Math.abs(x.n - y.n)), d: String(Math.abs(x.d - y.d) || 1), w: '' }, explain: 'Subtracted the denominators too. Make them the same first.' });
    if (op === '−' && x.d === y.d && !x.w && !y.w) c.push({ value: fr(xv - yv, 2 * x.d), misconception: 'subtracted-denominators', slot: 'd', slots: { n: String(xv - yv), d: String(2 * x.d), w: '' }, explain: 'Changed the denominator. Only the numerators are subtracted.' });
    if ((op === '+' || op === '−') && (x.w || y.w)) {
        const w = op === '+' ? (x.w || 0) + (y.w || 0) : (x.w || 0) - (y.w || 0);
        const right = op === '+' ? xv / x.d + yv / y.d : xv / x.d - yv / y.d;
        const push = (n, d, misconception, explain) => {
            if (w < 0 || d <= 1 || Math.abs(w + n / d - right) < 1e-9) return;   // never the right value, never "n/1"
            c.push({ value: `${w} ${fr(n, d)}`, misconception, slot: 'n', slots: { w: String(w), n: String(n), d: String(d) }, explain });
        };
        if (x.d === y.d) {
            // the parts added past a whole (or subtracted the smaller from the bigger) and kept apart
            push(op === '+' ? x.n + y.n : Math.abs(x.n - y.n), x.d, 'did-not-regroup',
                op === '+' ? 'Added the parts past a whole and did not regroup it.' : 'Took the smaller part from the bigger one instead of taking a whole.');
            if (op === '+') push(x.n + y.n, x.d + y.d, 'added-denominators', 'Added the denominators of the parts too. The size of the parts does not change.');
            else push(x.n, x.d, 'wholes-only', 'Subtracted the wholes and left the parts as they were.');
        } else {
            push(op === '+' ? x.n + y.n : Math.abs(x.n - y.n), op === '+' ? x.d + y.d : Math.abs(x.d - y.d),
                op === '+' ? 'added-denominators' : 'subtracted-denominators',
                op === '+' ? 'Added the denominators of the parts. Make them the same first.' : 'Subtracted the denominators of the parts. Make them the same first.');
        }
    }
    if (op === '×') {
        const g = groupsOf(x, y);
        if (g) c.push({ value: fr(g.k * g.f.n, g.k * g.f.d), misconception: 'multiplied-denominator', slot: 'd', slots: { n: String(g.k * g.f.n), d: String(g.k * g.f.d), w: '' }, explain: 'Multiplied the denominator too. The parts stay the same size: only count them.' });
        else c.push({ value: fr(x.n * y.n, x.d + y.d), misconception: 'added-denominators', slot: 'd', slots: { n: String(x.n * y.n), d: String(x.d + y.d), w: '' }, explain: 'Added the denominators. Count ALL the cells of the area model: rows times columns.' });
    }
    if (op === '÷') {
        // the commonest error: divided the other way (4 ÷ 1/3 read as 4 × 1/3, 1/3 ÷ 2 as 2/3)
        if (isWholeTerm(x)) c.push({ value: fr(x.w, y.d), misconception: 'divided-wrong-way', slot: 'w', slots: { w: fr(x.w, y.d) }, explain: `Found ${fr(1, y.d)} of ${x.w}. The question is how many ${fr(1, y.d)} parts FIT in ${x.w}.` });
        else c.push({ value: fr(y.w, x.d), misconception: 'divided-wrong-way', slot: 'n', slots: { n: String(y.w), d: String(x.d), w: '' }, explain: `Multiplied instead of dividing. Cut ${fr(x.n, x.d)} into ${y.w} parts: each part is SMALLER.` });
    }
    return chooseWrong(q, c);
}

const SENTENCE = {
    '+': { iCan: 'I Can add fractions', instructionKey: 'add', steps: ['Look at the denominators.', 'Add the numerators. The denominator stays the same.', 'Write the answer in simplest form.'], say: '__ plus __ is __.' },
    '−': { iCan: 'I Can subtract fractions', instructionKey: 'subtract', steps: ['Look at the denominators.', 'Subtract the numerators. The denominator stays the same.', 'Write the answer in simplest form.'], say: '__ minus __ is __.' },
    '÷': { iCan: 'I Can divide with unit fractions', instructionKey: 'divide', steps: ['Look at what is divided and what it is divided by.', 'Count how many parts fit, or cut the part into equal parts.', 'Write the answer.'], say: '__ divided by __ is __.' },
    'x': { iCan: 'I Can multiply a fraction by a whole number', instructionKey: 'multiply', steps: ['Read it as groups: how many groups of the fraction?', 'Count the shaded parts in all the groups.', 'Keep the denominator.'], say: '__ groups of __ is __.' },
};
const sayOf = (q) => {
    const s = sentenceOf(q);
    if (!s || s.terms.length !== 2) return null;
    const t = (u) => mixedText(u.w, u.n, u.d);
    const g = s.ops[0] === '×' ? groupsOf(s.terms[0], s.terms[1]) : null;
    // "__ groups of __ is __." reads the whole number first, whichever way the sum is written
    if (g) return [String(g.k), t(g.f), mixedText(s.a.w, s.a.n, s.a.d)];
    return [t(s.terms[0]), t(s.terms[1]), mixedText(s.a.w, s.a.n, s.a.d)];
};

/** Register one fraction-sentence skill (its label and its operation). */
export function registerFractionSentence(key, op, extra = {}) {
    const def = SENTENCE[op];
    registerSkill(key, {
        strings: strings(Object.assign({}, def, { sayValues: sayOf, vocabulary: ['numerator', 'denominator'] }, extra)),
        misconceptions: ['added-denominators', 'subtracted-denominators', 'did-not-regroup', 'wholes-only', 'multiplied-denominator', 'divided-wrong-way'],
        workedSteps: sentenceSteps,
        wrongAnswer: sentenceWrong,
    });
}

registerFractionSentence('fraction_operations:add_fractions_like', '+', { iCan: 'I Can add fractions with the same denominator' });
registerFractionSentence('fraction_operations:sub_fractions_like', '−', { iCan: 'I Can subtract fractions with the same denominator' });
registerFractionSentence('fraction_operations:add_mixed_like', '+', { iCan: 'I Can add mixed numbers with the same denominator' });
registerFractionSentence('fraction_operations:sub_mixed_like', '−', { iCan: 'I Can subtract mixed numbers with the same denominator' });
registerFractionSentence('fraction_operations:add_frac_unlike', '+', { iCan: 'I Can add fractions with different denominators',
    steps: ['Find a common denominator.', 'Rename both fractions.', 'Add the numerators. Simplify.'] });
registerFractionSentence('fraction_operations:sub_frac_unlike', '−', { iCan: 'I Can subtract fractions with different denominators',
    steps: ['Find a common denominator.', 'Rename both fractions.', 'Subtract the numerators. Simplify.'] });
registerFractionSentence('fraction_operations:add_mixed_unlike', '+', { iCan: 'I Can add mixed numbers with different denominators',
    steps: ['Find a common denominator.', 'Add the wholes, then the fractions.', 'Regroup if the fraction is 1 or more.'] });
registerFractionSentence('fraction_operations:sub_mixed_unlike', '−', { iCan: 'I Can subtract mixed numbers with different denominators',
    steps: ['Find a common denominator.', 'Regroup a whole if you need more parts.', 'Subtract the wholes, then the fractions.'] });
registerFractionSentence('fraction_operations:mult_frac_whole', 'x');
registerFractionSentence('fraction_operations:mult_frac_frac', 'x', { iCan: 'I Can multiply two fractions',
    steps: ['Draw rows for the first fraction.', 'Take the columns of the second fraction.', 'Count the cells inside both. Count all the cells.'], say: '__ times __ is __.' });
registerFractionSentence('fraction_operations:div_unit_fraction', '÷');

/* ================================================================ partition a mixed number */
// fractions:mixed_numbers_intro (lane lf-algebra 2026-11-20, card design/cards/mixed-partition; WRM Y4.B7.S3): the
// frac-model task 'partition'. The misconceptions are the card's M-MP1..M-MP4: concatenating the digits, counting every
// part across the bars as the denominator, counting the shaded parts as wholes, swapping the wholes and the numerator.

// TY-7: a fraction in running text is never a slash fraction - the Steps, the Say line, the explanations and the Stretch
// table name it in words ("3 quarters", "2 and 3 quarters"), as it is said aloud
const FRAC_NAME = { 2: ['half', 'halves'], 3: ['third', 'thirds'], 4: ['quarter', 'quarters'], 5: ['fifth', 'fifths'], 6: ['sixth', 'sixths'],
    7: ['seventh', 'sevenths'], 8: ['eighth', 'eighths'], 9: ['ninth', 'ninths'], 10: ['tenth', 'tenths'], 12: ['twelfth', 'twelfths'] };
const frw = (n, d) => { const nm = FRAC_NAME[d]; return nm ? `${n} ${Number(n) === 1 ? nm[0] : nm[1]}` : `${n} over ${d}`; };
const mxw = (w, n, d) => (Number(n) ? (Number(w) ? `${w} and ${frw(n, d)}` : frw(n, d)) : String(w));
// "1 whole", "2 wholes"
const whl = (n) => `${n} ${Number(n) === 1 ? 'whole' : 'wholes'}`;
const partitionOf = (q) => { const p = payloadOf(q); return p && p.task === 'partition' ? p : null; };
const MN_SAY = '__ is __ wholes and __.';
// (critic r1 D4: compose MAKES the mixed number, so its frame says so; "whole" when the Model has one)
const MN_SAY_COMPOSE = '__ wholes and __ make __.';
const MN_BY_FORM = {
    two: { iCan: 'I Can split a mixed number into wholes and a fraction', instructionKey: 'mixed-partition',
        steps: ['Read the mixed number.', 'Write the whole number in the wholes box.', 'Write the fraction in the fraction box.', 'Say it.'] },
    ones: { iCan: 'I Can split a mixed number into ones and a fraction', instructionKey: 'mixed-ones',
        steps: ['Read the mixed number.', 'Write 1 in a box for each whole.', 'Write the fraction in the fraction box.', 'Say it.'] },
    compose: { iCan: 'I Can write a mixed number from wholes and a fraction', instructionKey: 'mixed-compose', say: MN_SAY_COMPOSE,
        steps: ['Read the wholes and the fraction.', 'Write the wholes first.', 'Write the fraction beside them.', 'Say it.'] },
    name: { iCan: 'I Can name a mixed number from a model', instructionKey: 'mixed-name',
        steps: ['Count the full bars.', 'Write the mixed number.', 'Write the wholes and the fraction.', 'Say it.'] },
    eq: { iCan: 'I Can split a mixed number into wholes and a fraction', instructionKey: 'mixed-eq',
        steps: ['Read the mixed number.', 'Write the whole number after the equals sign.', 'Write the fraction after the plus sign.', 'Say it.'] },
};
const mnSayValues = (q) => {
    const p = partitionOf(q);
    if (!p) return null;
    const mixed = mxw(p.w, p.n, p.d), frac = frw(p.n, p.d);
    if (p.form === 'compose') return `${whl(p.w)} and ${frac} make ${mixed}.`;
    if (p.form === 'name') return `The bars show ${mixed}. ${mixed} is ${whl(p.w)} and ${frac}.`;
    if (p.form === 'ones' || p.ones) return `${mixed} is ${Array.from({ length: p.w }, () => '1').join(' + ')} + ${frac}.`;
    // (the frame says "wholes": one whole has its own sentence)
    return Number(p.w) === 1 ? `${mixed} is 1 whole and ${frac}.` : [mixed, p.w, frac];
};
const MN_STRINGS = Object.fromEntries(Object.entries(MN_BY_FORM).map(([k, d]) => [k, strings({ say: MN_SAY, ...d, sayValues: mnSayValues,
    vocabulary: ['mixed number', 'wholes', 'fraction', 'part-whole'], remember: 'Wholes first. Then the part.', lessonRule: 'Wholes first. Then the part.' })]));
const mnFormOf = (p, opts) => {
    if (p) return p.form === 'eq' ? 'eq' : MN_BY_FORM[p.form] ? p.form : 'two';
    const o = opts || {};
    return o.mnForm === 'eq' && o.mnTask !== 'compose' && o.mnTask !== 'name' ? 'eq' : o.mnTask === 'ones' ? 'ones' : o.mnTask === 'compose' ? 'compose' : o.mnTask === 'name' ? 'name' : 'two';
};
function mnStrings(ref = {}) {
    const p = partitionOf(ref && ref.q);
    const s = MN_STRINGS[mnFormOf(p, ref && ref.opts)](ref);
    return p && Number(p.w) === 1 && s && typeof s.say === 'string' ? Object.assign({}, s, { say: s.say.replace('wholes', 'whole') }) : s;
}
mnStrings.def = MN_STRINGS.two.def;

/** The Opener's Steps when its Model draws the bars (card section 3, the lesson routine): they count the bars (critic r1 MN2). */
const MN_OPENER_STEPS = {
    two: ['Read the mixed number.', 'Count the full bars. Write the wholes.', 'Look at the last bar. Write the fraction.', 'Say it.'],
    ones: ['Read the mixed number.', 'Count the full bars. Write 1 for each bar.', 'Look at the last bar. Write the fraction.', 'Say it.'],
    compose: ['Read the wholes and the fraction.', 'Count the full bars. Write the wholes.', 'Look at the last bar. Write the fraction.', 'Say it.'],
    name: ['Count the full bars. Write the wholes.', 'Look at the last bar. Write the fraction.', 'Write the wholes and the fraction in the boxes.', 'Say it.'],
};
const mnOpenerSteps = (q) => { const p = partitionOf(q); return p && p.model === 'bar' ? MN_OPENER_STEPS[mnFormOf(p)] || null : null; };

function mnSteps(q) {
    const p = partitionOf(q);
    if (!p) return [];
    const mixed = mxw(p.w, p.n, p.d), frac = frw(p.n, p.d);
    const fracMarks = [{ slot: 'n', value: String(p.n) }, { slot: 'd', value: String(p.d) }];
    const bars = p.model === 'bar';
    if (p.form === 'name') {
        return clampSteps([
            step(`Count the full bars: ${p.w}. Look at the last bar: ${p.n} of ${p.d} parts are shaded.`),
            step(`Write the mixed number: ${mixed}.`, [{ slot: 'mw', value: String(p.w) }, { slot: 'mn', value: String(p.n) }, { slot: 'md', value: String(p.d) }]),
            step(`Write ${p.w} in the wholes box and ${frac} in the fraction box.`, [{ slot: 'w', value: String(p.w) }, ...fracMarks]),
            step(`Say: ${mixed} is ${whl(p.w)} and ${frac}.`),
        ]);
    }
    if (p.form === 'compose') {
        return clampSteps([
            step(`Read the parts: ${whl(p.w)} and ${frac}.`),
            step(`Write the wholes: ${p.w}.`, [{ slot: 'w', value: String(p.w) }]),
            step(`Write the fraction ${frac} beside the ${p.w}: ${mixed}.`, fracMarks),
            step(`Say: ${whl(p.w)} and ${frac} make ${mixed}.`),
        ]);
    }
    const ones = p.form === 'ones' || !!p.ones;
    const wholeMarks = ones ? Array.from({ length: p.w }, (_, i) => ({ slot: `w${i + 1}`, value: '1' })) : [{ slot: 'w', value: String(p.w) }];
    return clampSteps([
        step(`Read the mixed number: ${mixed}.`),
        step(bars ? `Count the full bars: ${p.w}. ${ones ? `Write 1 for each whole.` : `Write ${p.w} in the wholes box.`}`
            : `The whole number is ${p.w}. ${ones ? `Write 1 for each whole.` : `Write ${p.w} in the wholes box.`}`, wholeMarks),
        step(bars ? `Look at the last bar: ${p.n} of ${p.d} parts are shaded. Write ${frac}.` : `The fraction is ${frac}. Write ${frac}.`, fracMarks),
        step(ones ? `Say: ${mixed} equals ${Array.from({ length: p.w }, () => '1').join(' + ')} + ${frac}.` : `Say: ${mixed} is ${whl(p.w)} and ${frac}.`),
    ]);
}

/** Every misconception's wrong answer for one item (never the right one). */
function mnWrongs(q) {
    const p = partitionOf(q);
    if (!p) return [];
    const { w, n, d } = p;
    const c = [];
    if (p.form === 'compose') {
        if (n !== w && w < d) c.push({ value: `${n} ${w}/${d}`, misconception: 'swapped-parts', slot: 'w', slots: { w: String(n), n: String(w), d: String(d) },
            explain: `Swapped the wholes and the top number: ${mxw(n, w, d)}, not ${mxw(w, n, d)}. The wholes come first.` });
        c.push({ value: `${w} ${n}/${d * (w + 1)}`, misconception: 'all-parts-denominator', slot: 'd', slots: { w: String(w), n: String(n), d: String(d * (w + 1)) },
            explain: `Counted every part of every bar (${d * (w + 1)}) as the denominator. One whole has ${d} parts.` });
        c.push({ value: `${w}${n}/${d}`, misconception: 'concat-digits', slot: 'n', slots: { w: '', n: `${w}${n}`, d: String(d) },
            explain: `Wrote the digits side by side: ${w}${n} over ${d}. ${w} is the wholes; ${frw(n, d)} is the fraction.` });
        return c;
    }
    if (p.form === 'name') {
        // read from the bars: the part bar counted as a whole, every part of every bar as the denominator, the parts swapped
        const top = (tw, tn, td) => ({ mw: String(tw), mn: String(tn), md: String(td) });
        c.push({ value: `${w + 1} ${n}/${d} = ${w + 1} + ${n}/${d}`, misconception: 'counted-part-bar', slot: 'mw', slots: { ...top(w + 1, n, d), w: String(w + 1), n: String(n), d: String(d) },
            explain: `Counted the part bar as a whole: ${w + 1}. Only the FULL bars are wholes: ${w}.` });
        c.push({ value: `${w} ${n}/${d * (w + 1)} = ${w} + ${n}/${d * (w + 1)}`, misconception: 'all-parts-denominator', slot: 'md', slots: { ...top(w, n, d * (w + 1)), w: String(w), n: String(n), d: String(d * (w + 1)) },
            explain: `Counted every part of every bar (${d * (w + 1)}) as the denominator. One whole has ${d} parts.` });
        if (n !== w && w < d) c.push({ value: `${w} ${n}/${d} = ${n} + ${w}/${d}`, misconception: 'swapped-parts', slot: 'w', slots: { ...top(w, n, d), w: String(n), n: String(w), d: String(d) },
            explain: `Swapped the parts: ${whl(n)} and ${frw(w, d)}. The wholes of ${mxw(w, n, d)} are ${w}.` });
        return c;
    }
    const ones = p.form === 'ones' || !!p.ones;
    const wholeSlots = (v) => (ones ? Object.fromEntries(Array.from({ length: w }, (_, i) => [`w${i + 1}`, '1'])) : { w: String(v) });
    const text = (wv, nv, dv) => (ones ? [...Array.from({ length: w }, () => '1'), `${nv}/${dv}`].join(' + ') : `${wv} + ${nv}/${dv}`);
    c.push({ value: text(w, n, d * (w + 1)), misconception: 'all-parts-denominator', slot: 'd', slots: { ...wholeSlots(w), n: String(n), d: String(d * (w + 1)) },
        explain: `Counted every part of every bar (${d * (w + 1)}) as the denominator. The fraction is part of ONE whole: ${d} parts.` });
    if (!ones) {
        if (n !== w && w < d) c.push({ value: `${n} + ${w}/${d}`, misconception: 'swapped-parts', slot: 'w', slots: { w: String(n), n: String(w), d: String(d) },
            explain: `Swapped the parts: ${whl(n)} and ${frw(w, d)}. The big number is the wholes: ${w}.` });
        c.push({ value: `${w * d + n} + ${n}/${d}`, misconception: 'shaded-as-wholes', slot: 'w', slots: { w: String(w * d + n), n: String(n), d: String(d) },
            explain: `Counted the shaded parts (${w * d + n}) as wholes. Count the FULL bars: ${w}.` });
        c.push({ value: `${w}${n} + ${n}/${d}`, misconception: 'concat-digits', slot: 'w', slots: { w: `${w}${n}`, n: String(n), d: String(d) },
            explain: `Wrote the digits side by side in the wholes box (${w}${n}). The wholes are ${w}.` });
    } else if (n !== 1) {
        c.push({ value: text(1, 1, d), misconception: 'shaded-as-wholes', slot: 'n', slots: { ...wholeSlots(1), n: '1', d: String(d) },
            explain: `Wrote ${frw(1, d)} for the part bar. ${n} of its ${d} parts are shaded: ${frw(n, d)}.` });
    }
    return c;
}
// (a wrong answer printed in the pupil's boxes fills every box: 13/4 for 1 3/4 leaves the big-number box empty, so it stays in
// wrongAnswers and is never the shown one - ws-role-cover AK-2)
const mnWrong = (q) => chooseWrong(q, mnWrongs(q).filter((c) => !Object.values(c.slots || {}).includes('')));

/** The screen help (never printed): the same route in words, with no number of the answer (HINT-NO-BLANK). */
const MN_SCREEN_STEPS = {
    two: ['Read the mixed number.', 'Find the big number. Write it for the wholes.', 'Find the {parts} beside it. Write them for the part.'],
    ones: ['Read the mixed number.', 'Find the big number. Write that many ones.', 'Find the {parts} beside it. Write them for the part.'],
    compose: ['Read the wholes box.', 'Write the wholes as the big number.', 'Write the {parts} beside it.'],
    name: ['Count the full bars. They are the wholes.', 'Look at the last bar. Count the shaded parts.', 'Count all the parts of that bar.', 'Write the wholes, then the {parts}.'],
};
MN_SCREEN_STEPS.eq = MN_SCREEN_STEPS.two;
const MN_PARTS = { 2: 'half', 3: 'thirds', 4: 'fourths', 5: 'fifths', 6: 'sixths', 8: 'eighths', 10: 'tenths', 12: 'twelfths' };
const mnScreen = (q) => {
    const p = partitionOf(q);
    if (!p) return null;
    const parts = (Number(p.n) === 1 && MN_PARTS[p.d]) ? MN_PARTS[p.d].replace(/s$/, '') : MN_PARTS[p.d] || 'fraction';
    const one = Number(p.n) === 1 || parts === 'fraction';
    return { steps: MN_SCREEN_STEPS[p.ones ? 'ones' : mnFormOf(p)].map((s) => s.replace('{parts}', parts).replace(/Write them/, one ? 'Write it' : 'Write them')) };
};

/**
 * Every way to break w n/d into two parts, counted in d-ths and unordered: T = w x d + n parts, the pairs (a, T - a) with
 * 1 <= a <= T / 2, so floor(T / 2) ways, the example (the wholes and the fraction) among them. Critic r1 MN7 / D7: "4 quarters and
 * 2 quarters" repeated the example 1 + 2/4 under another name, and the count and the tick followed it. The rows a pupil finds first
 * come first: a whole and the rest, the fraction shared, then the others.
 */
export function mixedSplits(w, n, d) {
    const T = w * d + n;
    const say = (k) => { const ww = Math.floor(k / d), nn = k % d; return nn ? `${ww ? `${ww} ` : ''}${nn}/${d}` : String(ww); };
    const ways = [];
    for (let a = 1; a <= T / 2; a++) if (a !== Math.min(n, T - n)) ways.push(a);
    const rank = (a) => (a % d === 0 || (T - a) % d === 0 ? 0 : a < n ? 1 : 2);
    ways.sort((x, y) => rank(x) - rank(y) || x - y);
    return { total: Math.floor(T / 2), example: [String(w), say(n)], rows: ways.map((a) => [say(T - a), say(a)]) };
}
function mnOpen(q, info = {}) {
    const p = partitionOf(q);
    if (!p) return null;
    const { w, n, d } = p;
    const { total, example, rows } = mixedSplits(w, n, d);
    // (PT-STC-1 wants 3 rows; with "Most wholes" at 1 in halves and quarters the most there are is 2, so that page prints 2)
    const few = Number(p.most) === 1 && p.dens === 'halves-quarters';
    if (rows.length < (few ? 2 : 3)) return null;
    const units = (FRAC_NAME[d] || [])[1] || 'equal parts';
    const whole = `${w} ${n}/${d}`;
    return {
        prompt: [`Break ${w} ${n}/${d} into two parts in different ways.`, `Use wholes and ${units}. A new order is not a new way.`],
        columns: ['Part', 'Part', 'Add to check'], example: [...example, whole], keyRows: rows.map((r) => [...r, whole]), total, fractions: true, minRows: few ? 2 : 3,
        // the number's bars in one row over the table: the pupil shares them out (none past 3 wholes, as on every page)
        figure: w <= 3 ? { template: 'frac-model', payload: { task: 'partition', w, n, d, form: 'bars', _barsRow: 170, _barTall: true, answer: { w, n, d } } } : null,
        // (P-TH-18: the third column is the pupil's check, so the table is as wide as the cell; the written question it had
        // for a day broke P-TH-19, critic stretch-r5 ST1)
        wide: true,
    };
}

registerSkill('fractions:mixed_numbers_intro', {
    strings: mnStrings,
    misconceptions: ['concat-digits', 'all-parts-denominator', 'shaded-as-wholes', 'swapped-parts', 'counted-part-bar'],
    workedSteps: mnSteps,
    openerSteps: mnOpenerSteps,
    screenHelp: mnScreen,
    wrongAnswer: mnWrong,
    wrongAnswers: (q) => mnWrongs(q).map((c) => chooseWrong(q, [c], { rotate: false })).filter(Boolean),
    // Stretch (card Q8): the ways to break the item's mixed number into two parts of its own unit (2 3/4 = 1 + 1 3/4 = 2 1/4 + 2/4)
    open: mnOpen,
    // capacity (card Q9, measured by ws-empty-band): a model row is a full-width row (M 3 / L 2 a page), a model-off
    // diagram half a row (M 6 / L 4); the template's footprint sizes each item from its own payload
    footprint: { kind: 'frac-model', factLike: false, maxCols: 2, measure: true },
    // no bar model where the page judges or tests: the Test is unaided (card 7a role:test), and Error analysis, True or False?
    // and Reason It judge a WRITTEN partition of a printed mixed number (their A / B panels hold the diagram, not the bars)
    // (critic r1 MN2 / MN3: the Opener and lesson page 1 TEACH the bars, so they draw them - the Opener's Model is a full-width row.
    // compose / name draw their bars whatever this says)
    // (null on every other role: contract.roleOptions then keeps the request's own opts - returning the copy it was handed turned an
    // absent opts into {}, so a lesson asked for by its skill alone never dealt its record's practice opts, dealPracticeOpts)
    roleOpts: (role, opts) => (/^(test|error-analysis|check-it|true-false|reason)/.test(String(role)) ? Object.assign({}, opts, { model: 'none' }) : null),
    // the Pre-skill check: the fraction and whole-number skills this one stands on (data.js order would give the presets
    // appended before it); nearest first
    // (on bars, the model this skill draws: a page of one picture)
    preSkills: () => [
        { categoryId: 'fractions', skillId: 'write_fraction', opts: { model: ['bar'] } },
        { categoryId: 'fractions', skillId: 'shade_fraction', opts: { model: ['bar'] } },
        // (not compose_whole: its key's "(any order)" note runs out of its cell - ws-cell-checks OVERFLOW)
        { categoryId: 'composing', skillId: 'fraction_number_line', opts: {} },
    ],
});
