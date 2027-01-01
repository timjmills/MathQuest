// js/modules/sheet/providers/pv.js
// Skill providers for place value, rounding and estimation (P9, design/research/place-value-rounding.md):
// every `placevalue` id, and every rounding and estimation id of `number_sense` (the three P4
// strategy ids `make_a_ten`, `doubles_near_doubles` and `compensation` are OUT, §3.2).
//
// Each provider reads the item's own description, `q.pv` (gen-pv.js), never its picture, so the
// worked steps and the wrong answer are about the item the pupil sees. The wrong answers are the
// misconception bank of §14 — every entry has a computable rule, and the id it returns is the
// bank's id (M-V*, M-L*, M-Z*, M-R*, M-G*), plus a few house ids named where they are used.
//
// Pure module (SCC-01): no window, no state, no DOM, no Math.random.

import { registerSkill } from '../contract.js';
import { num, fmt, obj, arr, chooseWrong, strings, step, clampSteps } from './util.js';

const PLACE_WORD = { 1: 'ones', 10: 'tens', 100: 'hundreds', 1000: 'thousands', 10000: 'ten thousands', 100000: 'hundred thousands', 1000000: 'millions' };
const LETTER = { 1: 'O', 10: 'T', 100: 'H', 1000: 'Th', 10000: 'TTh', 100000: 'HTh', 1000000: 'M' };
// (a decimal held as a string keeps its places - "0.50": compare's decimal items, 2026-11-21)
const f = (v) => (typeof v === 'string' && /^\d+\.\d+$/.test(v) ? Number(v.split('.')[0]).toLocaleString('en-US') + '.' + v.split('.')[1] : fmt(Number(v)));
/** lf-placevalue r1 F11: "1 hundred", "1 one", never "1 hundreds" / "1 ones" (the count decides the noun). */
const placeWord = (place, count) => { const w = PLACE_WORD[place] || ''; return Number(count) === 1 ? w.replace(/s$/, '') : w; };
const pvOf = (q) => obj(q && q.pv) || {};
const digitAt = (n, place) => Math.floor(Math.abs(n) / place) % 10;
const roundTo = (n, P) => Math.floor((n + P / 2) / P) * P;          // halfway rounds up (owner ruling 6)
const placesOf = (n) => { const s = String(Math.trunc(Math.abs(n))); return Array.from({ length: s.length }, (_, i) => 10 ** (s.length - 1 - i)); };
const ansNum = (q) => num(q.ans);
/** chooseWrong, with the slot named: a candidate that fills several slots marks its first one. */
const choose = (q, list) => chooseWrong(q, list.filter(Boolean).map((c) => (c.slots && !c.slot ? { ...c, slot: Object.keys(c.slots)[0] } : c)));

/**
 * The §14 wrong roundings of `n` to the nearest `P`, as {value, misconception}. Shared with the
 * generator's judge items (gen-pv.js), so a "check the rounding" page shows the same errors the
 * error-analysis page does.
 *   M-R2 halfway rounded down · M-R4 at a 9, the next place was not changed · M-R1 the other end
 *   of the line · M-R5 rounded to the wrong place · M-R3 changed only the deciding digit
 */
export function pvRoundingErrors(n, P) {
    const r = roundTo(n, P);
    const lower = Math.floor(n / P) * P;
    const out = [];
    if (n - lower === P / 2) out.push({ value: lower, misconception: 'M-R2' });
    if (r > n && digitAt(n, P) === 9) out.push({ value: lower, misconception: 'M-R4' });
    out.push({ value: r > n ? lower : lower + P, misconception: 'M-R1' });
    if (P >= 1 && roundTo(n, P * 10) !== r) out.push({ value: roundTo(n, P * 10), misconception: 'M-R5' });
    if (P >= 100) {
        // Only the deciding digit changes: it becomes 0 and every other digit stays (348 -> 308).
        const unit = P / 10;
        out.push({ value: n - digitAt(n, unit) * unit, misconception: 'M-R3' });
    }
    const seen = new Set();
    return out.filter((w) => w.value !== r && w.value >= 0 && !seen.has(w.value) && seen.add(w.value));
}

/** A strings member chosen per item (the scope or task changes the instruction). */
function stringsBy(pickDef, fallbackDef, fromOpts = null) {
    const cache = new Map();
    const get = (def) => { if (!cache.has(def)) cache.set(def, strings(def)); return cache.get(def); };
    const fn = (ref = {}) => {
        // critic r2 N2: a caller with no item (skillWords: the print page's instruction line) still names the skill's
        // options; `fromOpts` turns them into the item's pv shape so the pick follows the options, not the fallback.
        const optQ = !(ref && ref.q) && fromOpts ? fromOpts(ref && ref.opts && typeof ref.opts === 'object' ? ref.opts : {}) : null;
        const def = (ref && ref.q && pickDef(ref.q)) || (optQ && pickDef(optQ)) || fallbackDef;
        return get(def)(ref);
    };
    fn.def = fallbackDef;
    return fn;
}

/* =============================================================================== place / value */

const PLACE_STEPS = [
    'Find the underlined digit.',
    'Read the place letter above it: O, T, H or Th.',
    'The letter names the place: ones, tens, hundreds, thousands.',
];
// A page of numbers below 1,000 never talks about thousands (round-3 finding).
const PLACE_STEPS_3 = [
    'Find the underlined digit.',
    'Read the place letter above it: O, T or H.',
    'The letter names the place: ones, tens or hundreds.',
];
const placeSteps = (q) => ((num(pvOf(q).n) || 0) < 1000 ? PLACE_STEPS_3 : PLACE_STEPS);
const placeSay = (q) => { const p = pvOf(q); return Number.isFinite(p.digit) ? [p.digit, PLACE_WORD[p.place]] : null; };
const PLACE_BANK = {
    iCan: 'I Can name the place of a digit',
    instructionKey: 'place-write',
    steps: PLACE_STEPS.concat('Copy the place word from the bank.'),
    say: 'The __ is in the __ place.',
    sayValues: placeSay,
};
const PLACE_BANK_3 = { ...PLACE_BANK, steps: PLACE_STEPS_3.concat('Copy the place word from the bank.') };
const PLACE_CIRCLE = {
    iCan: 'I Can name the place of a digit',
    instructionKey: 'place-circle',
    steps: PLACE_STEPS.concat('Circle the place word.'),
    say: 'The __ is in the __ place.',
    sayValues: placeSay,
};
const PLACE_CIRCLE_3 = { ...PLACE_CIRCLE, steps: PLACE_STEPS_3.concat('Circle the place word.') };

// D5 (lead 2026-11-07): with writeValue on, the instruction names both tasks (the place and the value).
const withValue = (set, q) => (pvOf(q).writeValue ? { ...set, instructionKey: `${set.instructionKey}-value`, steps: set.steps.concat('Write what the digit is worth.') } : set);
// Lead ruling (PEDAGOGY 4.1a, lf-placevalue 2026-11-13): identify's answer IS the place name, so its place heads (the H T O
// letters, or the chart's place names) give it away on the unaided roles - Review, Test (A / B) and the pre-skill check, on
// paper and in the quiz (the online test). There the support follows the role: none. The lesson's own Practice and Mixed
// pages (independent / mixed-practice) and every other role keep the support as taught. Check: ws-pv-identify-heads.
export const IDENTIFY_UNAIDED_ROLES = Object.freeze(['review', 'test', 'test-b', 'pre-skill-check']);
// (lead ruling 14:24, 2026-11-13: only the DEFAULT changes on those roles - a support the teacher CHOSE for the page is kept. The
// option store keeps a skill's choices as the values that differ from its defaults (packOptions: a share code, a saved
// section, a stored quiz), so a chosen support is one that is not the default 'labels': the chart. A set with no support, or
// the default, takes none. ws-pv-identify-heads PV-HEADS-UNAIDED (the default) and PV-HEADS-CHOSEN (the chart kept))
const IDENTIFY_DEFAULT_SUPPORT = 'labels';
registerSkill('placevalue:identify', {
    roleOpts: (role, o) => (IDENTIFY_UNAIDED_ROLES.includes(role) && (o.support === undefined || o.support === IDENTIFY_DEFAULT_SUPPORT) ? { ...o, support: 'none' } : o),
    strings: stringsBy((q) => withValue(pvOf(q).response === 'bank'
        ? (placeSteps(q) === PLACE_STEPS ? PLACE_BANK : PLACE_BANK_3)
        : (placeSteps(q) === PLACE_STEPS ? PLACE_CIRCLE : PLACE_CIRCLE_3), q), PLACE_CIRCLE_3,
    // the item-less pick: writeValue is on unless the options turn it off (gen-pv); the band sets the steps' places
    (o) => ({ pv: { response: o.response === 'bank' ? 'bank' : 'circle', writeValue: o.writeValue !== false, n: Number(o.band) >= 9999 ? 1000 : 100 } })),
    misconceptions: ['M-V1', 'M-V3', 'M-V14'],
    workedSteps: (q) => {
        const p = pvOf(q);
        if (!p.place) return [];
        return [
            step(`Find the underlined digit: ${p.digit}.`),
            step(`The letter above it is ${LETTER[p.place]}.`),
            step(`${LETTER[p.place]} means ${PLACE_WORD[p.place]}.`),
            step(`The ${p.digit} is in the ${PLACE_WORD[p.place]} place.`, [{ slot: 'answer', value: PLACE_WORD[p.place] }]),
            // F4 (writeValue): the value line, said the grade-2 way (no ×, F12)
            ...(p.writeValue ? [step(`It is worth ${p.digit} ${placeWord(p.place, p.digit)}: ${f(p.digit * p.place)}.`, [{ slot: 'value', value: f(p.digit * p.place) }])] : []),
        ];
    },
    // HINT-NO-BLANK r2 (F5, F6): on screen S8 leaves out "H means hundreds" (it IS the answer), so the help ends on the
    // step that teaches the route - find the place name from its letter - and the Say line keeps the place as its one gap
    screenHelp: (q) => {
        const p = pvOf(q);
        if (!p.place) return null;
        return {
            steps: [`Find the underlined digit: ${p.digit}.`, `Read the letter above it: ${LETTER[p.place]}.`,
                `Find the place name that starts with ${LETTER[p.place]}${LETTER[p.place] === 'T' && p.n >= 1000 ? ', not Th' : ''}.`],
            say: `The ${p.digit} is in the ___ place.`,
        };
    },
    wrongAnswer: (q) => {
        const p = pvOf(q);
        if (!p.place) return null;
        const places = placesOf(p.n);
        const fromLeft = places.indexOf(p.place);
        const c = [];
        // M-V1: counted places from the LEFT (the 8 of 817 named "ones").
        c.push({ value: PLACE_WORD[10 ** fromLeft], misconception: 'M-V1', explain: 'Counted the places from the left, not the right.' });
        if (p.repeat) {
            const other = places.find((pl) => pl !== p.place && digitAt(p.n, pl) === p.digit);
            if (other) c.push({ value: PLACE_WORD[other], misconception: 'M-V3', explain: `Named the place of the other ${p.digit}.` });
        }
        // M-V14: the place next to it — a neighbour the number really has, on either side, so
        // the wrong answers differ from child to child (round-3: every child circled "hundreds").
        for (const nb of [p.place * 10, p.place / 10]) {
            if (places.includes(nb)) c.push({ value: PLACE_WORD[nb], misconception: 'M-V14', explain: 'Named the place next to it.' });
        }
        // F4 / F3: with the value line, the wrong work is the place AND the value that place gives ("ones, 3"),
        // one value a slot, so a True or False? statement writes each where it belongs.
        if (p.writeValue) {
            // critic r2 N1: the joined "tens, 60" never equals q.ans ("tens"), so chooseWrong's equality filter missed
            // the right place word: M-V1 "counted from the left" IS the right place for a middle digit (564, the 6).
            // Drop every candidate naming the right place, so the wrong work differs from the key in a graded slot.
            const byWord = Object.fromEntries(Object.entries(PLACE_WORD).map(([k, v]) => [v, Number(k)]));
            return choose(q, c.filter((x) => x.value !== PLACE_WORD[p.place]).map((x) => { const v = f(p.digit * (byWord[x.value] || 1)); return { ...x, value: `${x.value}, ${v}`, slots: { answer: x.value, value: v } }; }));
        }
        return choose(q, c);
    },
});


function valueParts(q) {
    const p = pvOf(q);
    return p.place ? { ...p, value: p.digit * p.place, word: PLACE_WORD[p.place] } : null;
}

// value_ten_times (form "times", 4.NBT.A.1): the same digit one place apart (gen-pv.js genTimesValue).
const TEN_REL = { times: '10 times', tenth: 'one tenth of' };
const TIMES_VALUES = {
    iCan: 'I Can say a digit is 10 times the place to its right',
    instructionKey: 'ten-times',
    steps: ['Write what each digit is worth.', 'Bigger value: 10 times. Smaller: one tenth.'],
    say: 'The __ is __ the __.',
    sayValues: (q) => { const p = pvOf(q); return p.kind === 'times' ? [`${p.digit} in ${f(p.n)}`, p.rel, `${p.digit} in ${f(p.m)}`] : null; },
};
const TIMES_RING = { ...TIMES_VALUES, instructionKey: 'ten-times-ring' };
const TIMES_STORY = {
    iCan: 'I Can say how many times as many',
    instructionKey: 'ten-times-story',
    steps: ['Write the bigger number ÷ the smaller number.', 'The same digit, one place to the left, is 10 times as many.'],
    say: '__ is 10 times __.',
    sayValues: (q) => { const p = pvOf(q); return p.kind === 'times' ? [f(p.n), f(p.m)] : null; },
};
const timesStringsOf = (p) => (p.kind !== 'times' ? null : p.story ? TIMES_STORY : p.allTenth ? (p.values ? TENTH_VALUES : TENTH_RING) : p.values ? TIMES_VALUES : TIMES_RING);
const TENTH_TITLE = { iCan: 'I Can find one tenth of a digit\'s value' };
const TENTH_VALUES = { ...TIMES_VALUES, ...TENTH_TITLE };
const TENTH_RING = { ...TIMES_RING, ...TENTH_TITLE };
const VALUE_PLAIN = {
        iCan: 'I Can write the value of a digit',
        instructionKey: 'digit-value',
        // lf-placevalue r1 F12 / L6: Grade-2 steps say the value with its place, never ×, and name no number of their own.
        steps: ['Find the underlined digit and its place.', 'The place says what one of it is worth.', 'Say the digit with its place, then write the value.'],
        say: 'The __ is worth __.',
        sayValues: (q) => { const v = valueParts(q); return v ? [v.digit, v.value] : null; },
};
function timesSteps(q) {
    const p = pvOf(q);
    if (p.story) {
        return [step(`Write ${f(p.n)}\u00a0÷\u00a0${f(p.m)}.`, [{ slot: 'b0', value: f(p.n) }, { slot: 'b1', value: f(p.m) }]),
            step(`The ${p.digit} in ${f(p.n)} is one place to the left. That is 10 times as many.`),
            step('Write 10.', [{ slot: 'b2', value: '10' }])];
    }
    const out = [];
    if (p.values) {
        out.push(step(`The ${p.digit} in ${f(p.n)} is worth ${f(p.v0)}. The ${p.digit} in ${f(p.m)} is worth ${f(p.v1)}.`,
            [{ slot: 'v0', value: f(p.v0) }, { slot: 'v1', value: f(p.v1) }]));
    }
    out.push(step(p.dir === 'times' ? `${f(p.v0)} is 10 times ${f(p.v1)}. Circle 10 times.` : `${f(p.v0)} is one tenth of ${f(p.v1)}. Circle one tenth.`, [{ slot: 'rel', value: p.rel }]));
    return out;
}
function timesWrong(q) {
    const p = pvOf(q);
    if (p.story) {
        const B = f(p.n), S = f(p.m);
        const w = (v, misconception, explain) => ({ value: `${B} ÷ ${S} = ${v}`, misconception, explain, slots: { b0: B, b1: S, b2: v } });
        return choose(q, [w('100', 'M-V14', 'Counted one place too many.'), w('1', 'M-V2', 'Saw the same digit and called the numbers equal.')]);
    }
    const swap = p.dir === 'times' ? TEN_REL.tenth : TEN_REL.times;
    if (!p.values) {
        // (`tenChoice` four: every wrong answer is one of the four printed words - "100 times" on either direction)
        const far = p.four || p.dir === 'times' ? '100 times' : 'one hundredth of';
        return choose(q, [
            { value: swap, misconception: 'M-T1', explain: 'Read the comparison the wrong way round.', slots: { rel: swap } },
            { value: 'the same as', misconception: 'M-V2', explain: 'Saw the same digit and called the values equal.', slots: { rel: 'the same as' } },
            { value: far, misconception: 'M-V14', explain: 'Counted one place too many.', slots: { rel: far } },
        ]);
    }
    if (p.top) {
        // (tenWrite top: one worth box, then the ring - the wrong answers as the slip shows them)
        return choose(q, [
            { value: `${f(p.v0)}, ${swap}`, misconception: 'M-T1', explain: 'Wrote the value, then ringed the comparison the wrong way round.', slots: { v0: f(p.v0), rel: swap } },
            { value: `${p.digit}, ${p.rel}`, misconception: 'M-V2', explain: 'Wrote the digit, not what it is worth.', slots: { v0: String(p.digit), rel: p.rel } },
            { value: `${f(p.v0 * 10)}, ${p.rel}`, misconception: 'M-V14', explain: 'Used the place next to it.', slots: { v0: f(p.v0 * 10), rel: p.rel } },
        ]);
    }
    return choose(q, [
        { value: `${f(p.v0)}, ${f(p.v1)}, ${swap}`, misconception: 'M-T1', explain: 'Wrote the values, then rang the comparison the wrong way round.', slots: { v0: f(p.v0), v1: f(p.v1), rel: swap } },
        { value: `${p.digit}, ${p.digit}, ${p.rel}`, misconception: 'M-V2', explain: 'Wrote the digit, not what it is worth.', slots: { v0: String(p.digit), v1: String(p.digit), rel: p.rel } },
        { value: `${f(p.v0 * 10)}, ${f(p.v1)}, ${p.rel}`, misconception: 'M-V14', explain: 'Used the place next to it.', slots: { v0: f(p.v0 * 10), v1: f(p.v1), rel: p.rel } },
    ]);
}

registerSkill('placevalue:value', {
    strings: stringsBy((q) => timesStringsOf(pvOf(q)), VALUE_PLAIN,
        (o) => ({ pv: o.form === 'times' ? { kind: 'times', story: o.tenTask === 'story', allTenth: o.tenDir === 'tenth', values: o.tenValues !== false } : {} })),
    misconceptions: ['M-V2', 'M-V4', 'M-V5', 'M-V14', 'M-T1'],
    workedSteps: (q) => {
        if (pvOf(q).kind === 'times') return timesSteps(q);
        const v = valueParts(q);
        if (!v) return [];
        // F11: the count decides the noun ("1 hundred", "4 hundreds"); F12: × only where the form IS notation.
        const unit = `${v.digit} ${placeWord(v.place, v.digit)}`;
        const last = v.form === 'unit' ? step(`Write ${v.digit}, then choose ${placeWord(v.place, v.digit)}.`, [{ slot: 'b0', value: String(v.digit) }, { slot: 'b1', value: placeWord(v.place, v.digit) }])
            : v.form === 'notation' ? step(`Write ${v.digit} × ${f(v.place)}.`, [{ slot: 'b0', value: String(v.digit) }, { slot: 'b1', value: f(v.place) }])
                : step(`Write ${f(v.value)}.`, [{ slot: 'answer', value: f(v.value) }]);
        const worth = v.digit === 0 ? step('A zero is worth nothing. It holds the place.')
            /* WRAP-OP (lf-placevalue): the expression never breaks after its operator */
            : v.form === 'notation' ? step(`${unit} is ${v.digit}\u00a0×\u00a0${f(v.place)}\u00a0=\u00a0${f(v.value)}.`)
                : step(`${unit} is ${f(v.value)}.`);
        return [
            step(`The underlined digit is ${v.digit}.`),
            step(`It is in the ${v.word} place.`),
            worth,
            last,
        ];
    },
    // HINT-NO-BLANK r3 (lead ruling: the help is chosen, never cut): screen-only help where the printed steps write the answer.
    // digit_value_notation (form notation): the place from its letter, never the digit × place; ten_times_story: the route to
    // "how many times", never the 10. Every other form keeps its own steps (null): unit form is the ONE S8 exception.
    screenHelp: (q) => {
        const p = pvOf(q);
        if (p.kind === 'times') {
            if (!p.story || p.dir !== 'times' || !Number.isFinite(p.n) || !Number.isFinite(p.m)) return null;
            const big = f(Math.max(p.n, p.m)), small = f(Math.min(p.n, p.m));
            return {
                steps: [`Find the ${p.digit} in ${big} and in ${small}.`, `Count how many places the ${p.digit} moved to the left.`,
                    `Write ${big} ÷ ${small} in the boxes. Then ask: how many ${small}s make ${big}?`],
                say: `${big} is ___ times ${small}.`,
                hint: `Count how many places the ${p.digit} moved. Then ask: how many ${small}s make ${big}?`,
            };
        }
        const v = valueParts(q);
        if (!v || !LETTER[v.place] || !Number.isInteger(v.digit)) return null;
        if (v.form === 'value') {
            return {
                steps: [`Find the underlined digit. Read the letter above it: ${LETTER[v.place]}.`, `${LETTER[v.place]} is the ${v.word} place.`,
                    'Say the digit with its place name. Then write what it is worth.'],
                say: 'The underlined digit is worth ___.',
            };
        }
        if (v.form !== 'notation') return null;
        return {
            steps: [`Find the underlined digit. Read the letter above it: ${LETTER[v.place]}.`, `${LETTER[v.place]} is the ${v.word} place.`,
                `Write the digit in the first box. In the second box, write what 1 ${placeWord(v.place, 1)} is worth.`],
            say: 'The underlined digit is worth ___.',
        };
    },
    wrongAnswer: (q) => {
        if (pvOf(q).kind === 'times') return timesWrong(q);
        const v = valueParts(q);
        if (!v) return null;
        if (v.form === 'unit' || v.form === 'notation') {
            const nextP = v.place >= 10 ? v.place / 10 : v.place * 10;
            const wrong = v.form === 'unit' ? `${v.digit} ${placeWord(nextP, v.digit)}` : `${v.digit} × ${f(nextP)}`;
            return choose(q, [{ value: wrong, misconception: 'M-V14', explain: 'Used the place next to it.',
                slots: { b0: String(v.digit), b1: v.form === 'unit' ? placeWord(nextP, v.digit) : f(nextP) } }]);
        }
        return choose(q, [
            { value: v.digit, misconception: 'M-V2', explain: 'Wrote the digit, not what it is worth.' },
            { value: v.digit === 0 ? v.place : v.place, misconception: v.digit === 0 ? 'M-V5' : 'M-V4', explain: v.digit === 0 ? 'Gave the zero the value of its place.' : 'Wrote the place, not the value.' },
            { value: v.digit * (v.place * 10), misconception: 'M-V14', explain: 'Used the place next to it.' },
        ]);
    },
});

/* =============================================================================== expanded / standard / unit */

registerSkill('placevalue:expand', {
    strings: stringsBy((q) => (pvOf(q).form === 'notation' ? EXPAND_NOTATION : null), {
        iCan: 'I Can write a number in expanded form',
        instructionKey: 'expanded',
        steps: ['Start with the digit on the left.', 'Write what each digit is worth.', 'A zero holds its place: its part is 0.', 'Put + between the parts.'],
        say: '__ is __.',
        sayValues: (q) => { const p = pvOf(q); return p.n ? [p.n, (p.parts || []).filter(Boolean).map(f).join(' plus ')] : null; },
    }),
    misconceptions: ['M-V6', 'M-V5', 'M-V7', 'M-V14'],
    workedSteps: (q) => {
        const p = pvOf(q);
        const parts = arr(p.parts).map(Number);
        if (!parts.length) return [];
        const ds = String(p.n).split('').map(Number);
        const places = placesOf(p.n);
        const out = ds.slice(0, 4).map((d, i) => step(`The ${d} is in the ${PLACE_WORD[places[i]]} place: ${p.form === 'notation' ? `${d} × ${f(places[i])}` : f(parts[i])}.`,
            p.frame === 'line' ? [] : [{ slot: p.form === 'notation' ? `b${i}` : `part${i}`, value: p.form === 'notation' ? String(d) : f(parts[i]) }]));
        const ans = String(q.ans);
        out.push(step(`So ${f(p.n)} = ${ans}.`, [{ slot: p.frame === 'line' ? 'answer' : (p.form === 'notation' ? `b${ds.length - 1}` : `part${ds.length - 1}`), value: p.frame === 'line' ? ans : (p.form === 'notation' ? String(ds[ds.length - 1]) : f(parts[parts.length - 1])) }]));
        return clampSteps(out.length >= 3 ? out : [step(`Read ${f(p.n)}.`)].concat(out));
    },
    // HINT-NO-BLANK r3 (critic r2 R2-3): the printed steps write every part ("The 7 is in the hundreds place: 7 × 100."), so the
    // screen teaches the route on the item's number and leaves every part to the pupil
    screenHelp: (q) => {
        const p = pvOf(q);
        const n = Number(p.n);
        if (!Number.isInteger(n) || n < 10) return null;
        const places = placesOf(n);
        const words = places.map((pl) => PLACE_WORD[pl]);
        if (words.some((w) => !w)) return null;
        const list = `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`;
        const zeros = ['', 'one zero', 'two zeros', 'three zeros', 'four zeros', 'five zeros', 'six zeros'][places.length - 1];
        const say = `I read ${f(n)} from the left: ${words.join(', ')}.`;
        if (p.form === 'notation') {
            return {
                steps: [`Read ${f(n)} from the left: ${list}.`, `The ${words[0]} digit goes in the box before × ${f(places[0])}.`,
                    'Do the same for each place. Write each digit in its box.'],
                say,
            };
        }
        return {
            steps: [`Read ${f(n)} from the left: ${list}.`, `The ${words[0]} digit is worth ${words[0]}: write it with ${zeros} after it.`,
                'Do the same for each digit. A 0 digit makes a part of 0. Write the parts, biggest first.'],
            say,
        };
    },
    wrongAnswer: (q) => {
        const p = pvOf(q);
        const parts = arr(p.parts).map(Number);
        if (!parts.length) return null;
        const ds = String(p.n).split('').map(Number);
        const places = placesOf(p.n);
        if (p.form === 'notation') {
            const rev = ds.slice().reverse();
            return choose(q, [
                { value: parts.map((v, i) => `${f(v)} × ${f(places[i])}`).join(' + '), misconception: 'M-V14', explain: 'Wrote the value in the box, then multiplied by the place again.',
                    slots: Object.fromEntries(parts.map((v, i) => [`b${i}`, f(v)])) },
                { value: rev.map((d, i) => `${d} × ${f(places[i])}`).join(' + '), misconception: 'M-V1', explain: 'Read the digits from the right.',
                    slots: Object.fromEntries(rev.map((d, i) => [`b${i}`, String(d)])) },
            ]);
        }
        const join = (list) => list.join(' + ');
        const digits = ds.map(String);
        const c = [];
        c.push({ value: join(p.frame === 'line' ? digits.filter((d) => d !== '0') : digits), misconception: 'M-V6', explain: 'Wrote the digits, not what they are worth.',
            slots: p.frame === 'line' ? { answer: join(digits.filter((d) => d !== '0')) } : Object.fromEntries(digits.map((d, i) => [`part${i}`, d])) });
        if (ds.includes(0) && p.frame === 'line') {
            // M-V7: dropped the zero place, so every part to its left slid down one place (305 -> 30 + 5).
            const nz = ds.filter((d) => d !== 0);
            const w = join(nz.map((d, i) => f(d * 10 ** (nz.length - 1 - i))).filter((x) => x !== '0'));
            c.push({ value: w, misconception: 'M-V7', explain: 'Left out the zero place, so the digits moved down a place.', slots: { answer: w } });
        } else if (ds.includes(0)) {
            const w = parts.map((v, i) => (v === 0 ? places[i] : v));
            c.push({ value: join(w.map(f)), misconception: 'M-V5', explain: 'Gave the zero the value of its place.', slots: Object.fromEntries(w.map((v, i) => [`part${i}`, f(v)])) });
        }
        const big = parts.map((v) => v * 10);
        c.push({ value: join(big.filter((v) => p.frame !== 'line' || v).map(f)), misconception: 'M-V14', explain: 'Named every place one place too big.',
            slots: p.frame === 'line' ? { answer: join(big.filter(Boolean).map(f)) } : Object.fromEntries(big.map((v, i) => [`part${i}`, f(v)])) });
        return choose(q, c);
    },
});

const EXPAND_NOTATION = {
    iCan: 'I Can write a number in expanded notation',
    instructionKey: 'expanded',
    steps: ['Start with the digit on the left.', 'Write each digit in its box.', 'The box is multiplied by its place: 3 × 100.'],
    say: '__ is __.',
    sayValues: (q) => { const p = pvOf(q); return p.n ? [p.n, String(q.ans).replace(/×/g, 'times').replace(/\+/g, 'plus')] : null; },
};

registerSkill('placevalue:combine', {
    strings: strings({
        iCan: 'I Can write the number from its parts',
        instructionKey: 'standard-form',
        steps: ['Find the biggest part first.', 'Write each part\'s digit in its place.', 'A place with no part gets a 0.'],
        say: '__ is __.',
        sayValues: (q) => { const p = pvOf(q); return p.n ? [arr(p.parts).map(f).join(' plus '), p.n] : null; },
    }),
    misconceptions: ['M-V7', 'M-V6', 'M-V14'],
    screenHelp: combineScreen,
    workedSteps: (q) => {
        const p = pvOf(q);
        if (!p.n) return [];
        const places = placesOf(p.n);
        // lf-placevalue (lesson r0): every place step WRITES its digit into the answer (4 -> 46 -> 464), so each
        // panel of the anchor chart shows one new digit; an empty place writes its 0. The read-back is the tail.
        if (places.length <= 4) {
            const s = String(p.n);
            const out = places.map((pl, i) => {
                const d = digitAt(p.n, pl);
                const part = d * pl;
                const sofar = i === places.length - 1 ? f(p.n) : s.slice(0, i + 1);
                const word = d === 1 ? PLACE_WORD[pl].replace(/s$/, '') : PLACE_WORD[pl];
                const said = d === 0 ? `No ${PLACE_WORD[pl]} part: write 0.` : `${f(part)} is ${d} ${word}: write ${d}.`;
                return step(said, [{ slot: 'answer', value: sofar }]);
            });
            out.push(step(`Read it: ${f(p.n)}.`, [{ slot: 'answer', value: f(p.n) }]));
            return clampSteps(out);
        }
        const out = places.slice(0, 4).map((pl) => step(`${PLACE_WORD[pl]}: ${digitAt(p.n, pl)}${digitAt(p.n, pl) === 0 ? ' (no part, so 0)' : ''}.`));
        out.push(step(`Write ${f(p.n)}.`, [{ slot: 'answer', value: f(p.n) }]));
        return clampSteps(out.length >= 3 ? out : [step(`The parts are ${arr(p.parts).map(f).join(' + ')}.`)].concat(out));
    },
    wrongAnswer: (q) => {
        const p = pvOf(q);
        const parts = arr(p.parts).map(Number);
        if (!p.n || !parts.length) return null;
        const ds = String(p.n).split('').map(Number);
        const c = [
            { value: num(parts.map(String).join('')), misconception: 'M-V7', explain: 'Wrote the parts side by side.' },
            { value: ds.reduce((a, b) => a + b, 0), misconception: 'M-V6', explain: 'Added the digits, not the parts.' },
        ];
        if (ds.includes(0)) c.unshift({ value: num(ds.filter((d) => d !== 0).join('')), misconception: 'M-V7', explain: 'Left out the zero place.' });
        if (parts.length > 1) c.push({ value: num(parts.map((v) => String(v)[0]).join('')), misconception: 'M-V14', explain: 'Wrote the digits in the order the parts are printed.' });
        return choose(q, c);
    },
});

registerSkill('placevalue:unit_form', {
    strings: stringsBy((q) => (pvOf(q).rename ? UNIT_RENAME : null), {
        iCan: 'I Can write a number in unit form',
        instructionKey: 'unit-form',
        steps: ['Look at each digit and its place.', 'The digit tells how many of that place.', 'A zero means none of that place.'],
        say: '__ is __.',
        sayValues: (q) => { const p = pvOf(q); return p.n ? [p.n, String(q.ans)] : null; },
    }),
    misconceptions: ['M-V1', 'M-V4', 'M-V8', 'M-V2'],
    workedSteps: (q) => {
        const p = pvOf(q);
        const counts = obj(p.counts) || {};
        const keys = Object.keys(counts).map(Number).sort((a, b) => b - a);
        if (!keys.length) return [];
        if (p.rename) {
            const hiP = keys[0], loP = keys[1];
            if (counts[1] !== undefined && keys.length === 2 && hiP === 10) {
                return [step(`Every hundred is 10 tens.`), step(`${f(p.n)} has ${counts[10]} tens in all.`), step(counts[1] === 1 ? '1 one is left.' : `${counts[1]} ones are left.`),
                    step(`Write ${counts[10]}.`, [{ slot: 'answer', value: String(counts[10]) }])];
            }
            return [step(`${counts[loP]} ${PLACE_WORD[loP]} is 1 ${PLACE_WORD[hiP].replace(/s$/, '')} and ${counts[loP] - 10} ${placeWord(loP, counts[loP] - 10)}.`),
                step(`So there are ${counts[hiP] + 1} ${PLACE_WORD[hiP]} and ${counts[loP] - 10} ${placeWord(loP, counts[loP] - 10)}.`),
                step(`That is ${f(p.n)}.`), step(`Write ${f(p.n)}.`, [{ slot: 'answer', value: f(p.n) }])];
        }
        const out = keys.map((pl, i) => step(`${digitAt(p.n, pl)} ${placeWord(pl, digitAt(p.n, pl))}.`, [{ slot: `b${i}`, value: String(digitAt(p.n, pl)) }]));
        return clampSteps([step(`Read ${f(p.n)}.`)].concat(out));
    },
    wrongAnswer: (q) => {
        const p = pvOf(q);
        const counts = obj(p.counts) || {};
        const keys = Object.keys(counts).map(Number).sort((a, b) => b - a);
        if (!keys.length) return null;
        if (p.rename) {
            const c = [];
            if (keys.length === 2 && keys[0] === 10 && counts[1] !== undefined) {
                c.push({ value: digitAt(p.n, 10), misconception: 'M-V2', explain: 'Wrote only the tens digit, not all the tens.' });
                c.push({ value: Math.floor(p.n / 100), misconception: 'M-V8', explain: 'Counted the hundreds, not the tens.' });
            } else {
                c.push({ value: num(`${counts[keys[0]]}${counts[keys[1]]}`), misconception: 'M-V8', explain: 'Wrote the counts side by side: more than 9 cannot share one place.' });
                c.push({ value: counts[keys[0]] * keys[0] + (counts[keys[1]] - 10) * keys[1], misconception: 'M-V2', explain: 'Dropped the extra one from renaming.' });
            }
            return choose(q, c);
        }
        const ds = keys.map((pl) => digitAt(p.n, pl));
        const words = keys.map((pl) => PLACE_WORD[pl]);
        const rev = ds.slice().reverse();
        const vals = keys.map((pl, i) => ds[i] * pl);
        return choose(q, [
            { value: rev.map((d, i) => `${d} ${placeWord(keys[i], d)}`).join(' '), misconception: 'M-V1', explain: 'Read the digits from the right.', slots: Object.fromEntries(rev.map((d, i) => [`b${i}`, String(d)])) },
            { value: vals.map((v, i) => `${f(v)} ${placeWord(keys[i], v)}`).join(' '), misconception: 'M-V4', explain: 'Wrote the value, not how many.', slots: Object.fromEntries(vals.map((v, i) => [`b${i}`, f(v)])) },
        ]);
    },
});

const UNIT_RENAME = {
    iCan: 'I Can rename tens and hundreds',
    instructionKey: 'missing',
    steps: ['Ten ones make one ten.', 'Ten tens make one hundred.', 'Change 10 of one place for 1 of the next.'],
    say: '__ is __.',
    sayValues: (q) => { const t = String(q.text || '').replace(/_+/g, '').replace(/=.*/, '').trim(); return t ? [t || String(q.ans), q.ans] : null; },
};

/* =============================================================================== more / less */

function moreLessSteps(q) {
    const p = pvOf(q);
    if (!p.step) return [];
    const res = p.dir === 'more' ? p.n + p.step : p.n - p.step;
    const word = PLACE_WORD[p.step] || 'ones';
    if (p.unknown === 'start') {
        return [step(`${f(p.given)} is ${f(p.step)} ${p.dir} than the missing number.`),
            step(`So go the other way: ${f(p.step)} ${p.dir === 'more' ? 'less' : 'more'} than ${f(p.given)}.`),
            step(`${f(p.given)} ${p.dir === 'more' ? '−' : '+'} ${f(p.step)} = ${f(p.n)}.`),
            step(`Write ${f(p.n)}.`, [{ slot: 'answer', value: f(p.n) }])];
    }
    const crosses = Math.floor(res / (p.step * 10)) !== Math.floor(p.n / (p.step * 10));
    return [step(`Start at ${f(p.n)}.`),
        step(`${f(p.step)} ${p.dir}: the ${word} digit goes ${p.dir === 'more' ? 'up' : 'down'} by 1.`),
        crosses ? step(`It goes past ${p.dir === 'more' ? '9' : '0'}, so the next place changes too.`) : step(`The other digits stay the same.`),
        step(`Write ${f(res)}.`, [{ slot: 'answer', value: f(res) }])];
}

function moreLessWrong(q) {
    const p = pvOf(q);
    if (!p.step) return null;
    const s = p.dir === 'more' ? 1 : -1;
    if (p.unknown === 'start') {
        return choose(q, [
            { value: p.given + s * p.step, misconception: 'M-L4', explain: `Did ${p.dir}, not the opposite.` },
            { value: p.given - s * (p.step === 1 ? 10 : 1), misconception: 'M-L1', explain: 'Used the wrong jump.' },
        ]);
    }
    const res = p.n + s * p.step;
    const other = p.step === 1 ? 10 : 1;
    const c = [];
    if (Math.floor(res / (p.step * 10)) !== Math.floor(p.n / (p.step * 10))) {
        c.push({ value: res - s * p.step * 10, misconception: 'M-L2', explain: 'Changed only one digit when it went past 9 (or 0).' });
    }
    c.push({ value: p.n + s * other, misconception: 'M-L1', explain: `Found ${other} ${p.dir}, not ${f(p.step)}.` });
    c.push({ value: p.n - s * p.step, misconception: 'M-L5', explain: `Went ${p.dir === 'more' ? 'down' : 'up'}, not ${p.dir === 'more' ? 'up' : 'down'}.` });
    return choose(q, c);
}

for (const id of ['more_less_10', 'more_less_100']) {
    registerSkill(`placevalue:${id}`, {
        strings: strings({
            iCan: id === 'more_less_10' ? 'I Can find 1 more, 1 less, 10 more and 10 less' : 'I Can find 10 or 100 more and less',
            instructionKey: 'missing',
            steps: ['Read the number, the jump and the word more or less.',
                'More: that digit goes up 1. Less: it goes down 1.', 'Past 9 or 0, the next place changes too.'],
            say: '__ __ than __ is __.',
            sayValues: (q) => { const p = pvOf(q); return p.step ? (p.unknown === 'start' ? [p.step, p.dir, p.n, p.given] : [p.step, p.dir, p.n, q.ans]) : null; },
        }),
        misconceptions: ['M-L1', 'M-L2', 'M-L4', 'M-L5'],
        workedSteps: moreLessSteps,
        wrongAnswer: moreLessWrong,
    });
}

/* =============================================================================== disks, chart, x10 */

registerSkill('placevalue:place_value_disks', {
    strings: stringsBy((q) => (pvOf(q).task === 'count' ? DISK_COUNT : null), {
        iCan: 'I Can read a number from place-value disks',
        instructionKey: 'disk-read',
        steps: ['Count the disks in each zone.', 'Write that digit in its place.', 'An empty zone is a 0.'],
        say: '__ is __.',
        sayValues: (q) => { const p = pvOf(q); return p.places ? [arr(p.places).map((pl) => `${(p.counts || {})[pl]} ${PLACE_WORD[pl]}`).join(', '), q.ans] : null; },
    }),
    misconceptions: ['M-V11', 'M-V7', 'M-V1', 'M-V4'],
    workedSteps: (q) => {
        const p = pvOf(q);
        const counts = obj(p.counts) || {};
        const places = arr(p.places).map(Number);
        if (!places.length) return [];
        if (p.task === 'count') {
            return [step(`Find the ${PLACE_WORD[p.place]} zone.`), step(`Each disk there says ${f(p.place)}.`),
                step(`Count them: there are ${counts[p.place]}.`), step(`Write ${counts[p.place]}.`, [{ slot: 'answer', value: String(counts[p.place]) }])];
        }
        const out = places.slice(0, 4).map((pl) => step(`${PLACE_WORD[pl]}: ${counts[pl] || 0} disks, so the digit is ${counts[pl] || 0}.`));
        out.push(step(`Write ${f(p.n)}.`, [{ slot: 'answer', value: f(p.n) }]));
        return clampSteps(out.length >= 3 ? out : [step('Look at each zone.')].concat(out));
    },
    wrongAnswer: (q) => {
        const p = pvOf(q);
        const counts = obj(p.counts) || {};
        const places = arr(p.places).map(Number);
        if (!places.length) return null;
        if (p.task === 'count') {
            return choose(q, [
                { value: (counts[p.place] || 0) * p.place, misconception: 'M-V4', explain: 'Wrote what the disks are worth, not how many.' },
                { value: places.reduce((a, pl) => a + (counts[pl] || 0), 0), misconception: 'M-V11', explain: 'Counted every disk on the mat.' },
            ]);
        }
        const ds = places.map((pl) => counts[pl] || 0);
        return choose(q, [
            { value: ds.reduce((a, b) => a + b, 0), misconception: 'M-V11', explain: 'Added the disk counts.' },
            { value: num(ds.filter((d) => d > 0).join('')), misconception: 'M-V7', explain: 'Left out the empty zone.' },
            { value: num(ds.slice().reverse().join('')), misconception: 'M-V1', explain: 'Read the zones from the right.' },
        ]);
    },
});

const DISK_COUNT = {
    iCan: 'I Can count the disks in one place',
    instructionKey: 'disk-count',
    steps: ['Find the zone the question names.', 'Count only the disks in that zone.', 'Write how many disks.'],
    say: 'There are __ disks.',
    sayValues: (q) => [q.ans],
};

registerSkill('placevalue:pv_disks_build', {
    strings: strings({
        iCan: 'I Can draw place-value disks for a number',
        instructionKey: 'draw-disks',
        steps: ['Read each digit of the number.', 'Draw that many disks in its zone.', 'Write the value in each disk. A zero zone stays empty.'],
        say: 'I drew __.',
        sayValues: (q) => { const p = pvOf(q); return p.n ? [arr(p.places).map((pl) => `${digitAt(p.n, pl)} ${PLACE_WORD[pl]}`).join(', ')] : null; },
    }),
    misconceptions: ['M-V1', 'M-V16', 'M-V13', 'M-V7'],
    workedSteps: (q) => {
        const p = pvOf(q);
        const places = arr(p.places).map(Number);
        if (!places.length) return [];
        const out = places.map((pl) => step(`${digitAt(p.n, pl)} in the ${PLACE_WORD[pl]}: draw ${digitAt(p.n, pl)} disks marked ${f(pl)}.`));
        out.push(step(`The mat shows ${f(p.n)}.`, [{ slot: 'answer', value: String(q.printAnswer || f(p.n)) }]));
        return clampSteps(out.length >= 3 ? out : [step(`Read ${f(p.n)}.`)].concat(out));
    },
    wrongAnswer: (q) => {
        const p = pvOf(q);
        if (!p.n) return null;
        const ds = String(p.n).split('');
        // Each error is a mat a pupil really draws, and the mat drawn IS that number (critic
        // round 3: "every disk a ones disk" was drawn as the digit sum's own mat, 1 ten 5 ones).
        const swapTO = ds.length >= 2 ? num(ds.slice(0, -2).concat([ds[ds.length - 1], ds[ds.length - 2]]).join('')) : null;
        return choose(q, [
            { value: num(ds.slice().reverse().join('')), misconception: 'M-V1', explain: 'Drew the digits in the wrong zones: read the number from the right.' },
            swapTO !== null && swapTO !== p.n ? { value: swapTO, misconception: 'M-V16', explain: 'Swapped the tens and the ones.' } : null,
        ]);
    },
});

registerSkill('placevalue:pv_digit_drag', {
    strings: strings({
        iCan: 'I Can write the digits in a place-value chart',
        instructionKey: 'chart-digits',
        steps: ['Read the number part by part.', 'Each part goes under its place letter.', 'A place with no part gets a 0.'],
        say: '__ is __.',
        sayValues: (q) => { const p = pvOf(q); return p.n ? [p.sourceText || f(p.n), f(p.n)] : null; },
    }),
    misconceptions: ['M-V7', 'M-V1'],
    workedSteps: (q) => {
        const p = pvOf(q);
        const places = arr(p.places).map(Number);
        if (!places.length) return [];
        // (five places and more: one step for each group of three, so every digit is worked and the panels fit one page)
        if (places.length > 4) {
            const slots = (lo, hi) => places.map((pl, i) => ({ pl, i })).filter((x) => x.pl >= lo && x.pl < hi);
            const group = (name, xs) => (xs.length ? [step(`${name}: ${xs.map((x) => digitAt(p.n, x.pl)).join(', ')}.`, xs.map((x) => ({ slot: `d${x.i}`, value: String(digitAt(p.n, x.pl)) })))] : []);
            const last = group('Hundreds, tens, ones', slots(1, 1e3));
            const done = step(`The chart shows ${f(p.n)}.`, [{ slot: 'answer', value: f(p.n) }]);
            // (at millions the sum takes two lines: three panels fit the page, four do not)
            const end = places.length > 6 ? [step(`${last[0].text} The chart shows ${f(p.n)}.`, [...last[0].marks, ...done.marks])] : [...last, done];
            return [...group('Millions', slots(1e6, 1e9)), ...group('Thousands', slots(1e3, 1e6)), ...end];
        }
        const out = places.slice(0, 5).map((pl, i) => step(`${LETTER[pl]}: ${digitAt(p.n, pl)}.`, [{ slot: `d${i}`, value: String(digitAt(p.n, pl)) }]));
        out.push(step(`The chart shows ${f(p.n)}.`, [{ slot: 'answer', value: f(p.n) }]));
        return clampSteps(out);
    },
    wrongAnswer: (q) => {
        const p = pvOf(q);
        if (!p.n) return null;
        const ds = String(p.n).split('');
        const c = [];
        if (ds.includes('0')) c.push({ value: num(ds.filter((d) => d !== '0').join('')), misconception: 'M-V7', explain: 'Left the zero place out, so the digits slid over.' });
        c.push({ value: num(ds.slice().reverse().join('')), misconception: 'M-V1', explain: 'Filled the chart from the right.' });
        c.push({ value: num(ds.slice(1).concat('0').join('')), misconception: 'M-V7', explain: 'Started one place too far left.' });
        return choose(q, c);
    },
});

const X10_BASE = {
    iCan: 'I Can multiply and divide by 10, 100 and 1,000',
    instructionKey: 'times-ten',
    steps: ['Times: each digit moves left one place for each zero.', 'Divide: each digit moves right one place for each zero.', 'Fill an empty place with a 0.'],
    say: '__ is __.',
    sayValues: (q) => { const p = pvOf(q); return p.power ? [`${f(p.n)} ${p.op === 'x' ? 'times' : 'divided by'} ${f(p.power)}`, f(q.ans)] : null; },
};
// A page whose first number has a named size (`digits`) says so: "I Can divide a 1-digit number by 10". Only when the page
// holds one operation and one power (the generator stamps `one`); any other mix keeps the skill's own words.
/** The last step of a ÷ on the decimal chart: the 0s the answer needs, by the places the power can leave empty. */
const x10Zero = (p) => (p.digits === '2' && p.power === 10 ? 'The point comes after the ones.' : p.power === 10 ? 'No digit in the ones? Write 0 there.' : p.power === 100 ? 'Empty ones or tenths? Write 0 there.' : 'Empty ones, tenths or hundredths? Write 0 there.');
const X10_SMALL = {};
function x10Small(p) {
    if (!p || !p.digits) return null;
    const key = `${p.digits}|${p.op}|${p.one ? p.power : 0}`;
    if (!X10_SMALL[key]) {
        const size = { 1: 'a 1-digit number', 2: 'a 2-digit number', '1-2': 'a 1- or 2-digit number' }[p.digits];
        X10_SMALL[key] = { ...X10_BASE,
            ...(p.one ? { iCan: `I Can ${p.op === 'x' ? 'multiply' : 'divide'} ${size} by ${f(p.power)}` } : {}),
            ...(p.one && p.op === '/' ? { steps: ['Count the zeros.', 'Divide: each digit moves right one place for each zero.', x10Zero(p)] } : {}) };
    }
    return X10_SMALL[key];
}
/** The item shape of a set of options, for a page that names the skill with no item in hand. */
function x10OptsPv(o) {
    const ps = Array.isArray(o.power) ? o.power : [];
    return { digits: o.digits && o.digits !== 'any' ? o.digits : '', op: o.op, power: Number(ps[0]), one: ps.length === 1 && (o.op === 'x' || o.op === '/') };
}

registerSkill('placevalue:place_value_10x', {
    strings: stringsBy((q) => x10Small(pvOf(q)), X10_BASE, (o) => ({ pv: x10OptsPv(o) })),
    misconceptions: ['M-Z2', 'M-Z4', 'M-Z1'],
    screenHelp: x10Screen,
    workedSteps: (q) => {
        const p = pvOf(q);
        if (!p.power) return [];
        const k = Math.round(Math.log10(p.power));
        const ans = num(q.ans);
        if (x10Small(p) && p.op === '/') {
            // (the digits land first, then the 0s: 8 ÷ 100 is ". _ 8", then "0.08" - each Model state draws what its words say)
            const text = f(ans);
            const zeros = (/^0\.(0*)/.exec(text) || [])[1];
            const moved = zeros === undefined ? text : ` .${text.slice(2).replace(/^0+/, (z) => ' '.repeat(z.length))}`;
            const PLACE = ['tenths', 'hundredths', 'thousandths'];
            return [step(`${f(p.power)} has ${k} zero${k === 1 ? '' : 's'}.`),
                step(`Divide: every digit moves ${k} place${k === 1 ? '' : 's'} to the right.`, [{ slot: 'digits', value: moved }]),
                zeros === undefined ? step(`${Math.trunc(ans)} is in the ones now. The point comes after it.`, [{ slot: 'ones', value: String(Math.trunc(ans)) }])
                    : step(zeros ? `The ones and ${PLACE.slice(0, zeros.length).join(' and ')} are empty. Write 0 in each.` : 'No digit is left in the ones. Write 0 there.', [{ slot: 'zeros', value: `0.${zeros}` }]),
                step(`Write ${text}.`, [{ slot: 'answer', value: text }])];
        }
        return [step(`${f(p.power)} has ${k} zero${k === 1 ? '' : 's'}.`),
            step(`${p.op === 'x' ? 'Times' : 'Divide'}: every digit moves ${k} place${k === 1 ? '' : 's'} to the ${p.op === 'x' ? 'left' : 'right'}.`),
            step(`${f(p.n)} ${p.op === 'x' ? '×' : '÷'} ${f(p.power)} = ${f(ans)}.`),
            step(`Write ${f(ans)}.`, [{ slot: 'answer', value: f(ans) }])];
    },
    wrongAnswer: (q) => {
        const p = pvOf(q);
        if (!p.power) return null;
        const ans = num(q.ans);
        if (x10Small(p) && p.op === '/') {
            // (each error fits the chart's own columns: T O . tth hth)
            const near = (v) => Number(v.toFixed(4));
            const fits = (v) => v < 100 && Number.isInteger(near(v * Math.max(100, p.power)));
            return choose(q, [
                { value: near(ans / 10), misconception: 'M-Z2', explain: 'Moved the digits one place too many.' },
                { value: near(ans * 10), misconception: p.power === 10 ? 'M-Z4' : 'M-Z2', explain: p.power === 10 ? 'Did not move the digits.' : 'Moved the digits one place too few.' },
                { value: near(p.n * p.power), misconception: 'M-Z4', explain: 'Moved the digits the wrong way.' },
            ].filter((w) => fits(w.value)));
        }
        const c = [
            { value: p.op === 'x' ? p.n * p.power * 10 : p.n / (p.power * 10), misconception: 'M-Z2', explain: 'Moved the digits one place too many.' },
            { value: p.op === 'x' ? p.n / p.power : p.n * p.power, misconception: 'M-Z4', explain: 'Moved the digits the wrong way.' },
        ];
        const s = String(p.n);
        if (/\d0\d/.test(s)) c.unshift({ value: num(String(ans).replace(/(\d)0(\d)/, '$1$2') + '0'), misconception: 'M-Z1', explain: 'Lost the zero in the middle.' });
        return choose(q, c.filter((w) => Number.isInteger(w.value) || !Number.isInteger(ans)));
    },
});

// The steps follow the number's size: a three-digit page never talks about thousands.
const WORD_NAME_BASE = {
    iCan: 'I Can match a number to its word name',
    instructionKey: 'word-name',
    say: '__ is __.',
    sayValues: (q) => [pvOf(q).n !== undefined ? f(pvOf(q).n) : (String(q.text || '').replace(/[^\d,]/g, '') || '?'), String(q.ans).replace(/\.$/, '')],
};
const WORD_NAME_SMALL = { ...WORD_NAME_BASE,
    steps: ['Read the hundreds digit. Say the word hundred.', 'Read the tens and ones together.', 'Find the choice with the same words.'] };
const WORD_NAME_BIG = { ...WORD_NAME_BASE,
    steps: ['Read the number in groups of three digits.', 'Say the thousands, then the word thousand.', 'Say the hundreds, tens and ones.'] };
const wordNameN = (q) => { const n = num(pvOf(q).n); return Number.isFinite(n) ? n : num(String(q.text || '').replace(/[^\d]/g, '')); };

registerSkill('placevalue:number_word_names', {
    strings: stringsBy((q) => (wordNameN(q) < 1000 ? WORD_NAME_SMALL : WORD_NAME_BIG), WORD_NAME_BIG),
    misconceptions: ['M-V9', 'M-V10'],
    screenHelp: wordNameScreen,
    workedSteps: (q) => {
        const n = wordNameN(q);
        // (six digits and more: the four long choices need the page's height, so reading and circling share one panel)
        if (n >= 100000) {
            const groups = [[Math.floor(n / 1e6), ' million'], [Math.floor(n / 1000) % 1000, ' thousand'], [n % 1000, '']].filter(([v]) => v);
            const read = `Read each group: ${groups.map(([v, w]) => `${v}${w}`).join(', ')}.`;
            return [step(`${read} Circle the choice with the same words.`, [{ slot: 'answer', value: String(q.ans) }])];
        }
        const first = n >= 1000
            ? [step(`Read the thousands group first: ${f(Math.floor(n / 1000))} thousand.`), step(`Then read the rest: ${f(n % 1000)}.`)]
            : [step(`Read the hundreds: ${Math.floor(n / 100)} hundred.`), step(`Then read the tens and ones: ${n % 100}.`)];
        return [...first, step('Find the choice with the same words.'), step(`Circle: ${q.ans}`, [{ slot: 'answer', value: String(q.ans) }])];
    },
    wrongAnswer: (q) => {
        const opts = arr(q.options).map((o) => (o && typeof o === 'object' ? o.label : o)).map(String).filter((o) => o !== String(q.ans));
        return choose(q, opts.slice(0, 2).map((o, i) => ({ value: o, misconception: i ? 'M-V10' : 'M-V9', explain: i ? 'Dropped a place.' : 'Swapped two digits.' })));
    },
});

/* =============================================================================== compare / order */

// lf-placevalue compare r2 (critic r1 F2): the steps name and MARK the deciding place. Step 1 counts the digits (the count in
// words when both are alike, so the Guided page's fading cue - hintOf, the first step that names a number - is step 2, the
// decision, never "Compare 924 and 998" again); a same-length item names the first different place and boxes its two digits
// (mark `digits`, the two digits and their sign), then writes the sign, the bigger number underlined (mark `win`). Three steps
// for every item (SCC-P4), so the lesson anchor is three full-width panels (four left a 32 % band in each 2 x 2 panel:
// print-lint H13-ABS). The "=" item is never a Model: it carries `noModel` (gen-pv), which the Guided, Opener and Scripted
// Model pages read (F4: the only Model was "691 = 691"). Marks: `count` (a grey dot under every digit), `digits`
// (the index, from the left, of the deciding digit - or `all`), `win` ('a' | 'b', the bigger number underlined), `answer`.
const COUNT_WORD = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven'];
const PLACE_FROM_LEFT = (len, i) => PLACE_WORD[10 ** (len - 1 - i)] || '';
/** The compare item's decision: kind 'length' | 'place' | 'equal', the deciding index and digits. */
export function compareDecision(a, b) {
    const sa = String(Math.trunc(Math.abs(Number(a)))), sb = String(Math.trunc(Math.abs(Number(b))));
    if (sa.length !== sb.length) return { kind: 'length', la: sa.length, lb: sb.length, sa, sb };
    const i = [...sa].findIndex((d, k) => d !== sb[k]);
    if (i < 0) return { kind: 'equal', la: sa.length, lb: sb.length, sa, sb };
    return { kind: 'place', la: sa.length, lb: sb.length, sa, sb, i, da: Number(sa[i]), db: Number(sb[i]), place: PLACE_FROM_LEFT(sa.length, i) };
}
/**
 * The M6 sign a pupil writes by comparing the last digits (M-C2) or, lengths differing, the digits from the left without
 * counting them (M-C3): the first digit that differs decides - 89 > 312 (8 > 3), and 345 < 37 (4 < 7: compare r4, critic r2,
 * the close trap's own first-digit form; the first digits alone, 3 and 3, named no error, so a lengths=mixed page could show
 * the last-digit form only).
 */
export function compareM6(a, b) {
    const sa = String(a), sb = String(b);
    const cmp = (x, y) => (x > y ? '>' : x < y ? '<' : '=');
    const k = [...sa.slice(0, Math.min(sa.length, sb.length))].findIndex((d, i) => d !== sb[i]);
    return {
        last: cmp(Number(sa.slice(-1)), Number(sb.slice(-1))),
        first: sa.length !== sb.length ? (k < 0 ? '=' : cmp(Number(sa[k]), Number(sb[k]))) : null,
    };
}

/**
 * How a DECIMAL compare item is decided (compare-opts, 2026-11-21): the whole parts first, then the decimal places from the
 * tenths, a missing place read as 0 (0.5 = 0.50). {kind: 'whole'|'place'|'equal', wa, wb, i, da, db, place}.
 */
const DEC_PLACE = ['tenths', 'hundredths', 'thousandths'];
export function decimalDecision(a, b) {
    const [wa, fa = ''] = String(a).split('.'), [wb, fb = ''] = String(b).split('.');
    if (Number(wa) !== Number(wb)) return { kind: 'whole', wa: Number(wa), wb: Number(wb) };
    const n = Math.max(fa.length, fb.length);
    const pa = fa.padEnd(n, '0'), pb = fb.padEnd(n, '0');
    const i = [...pa].findIndex((d, k) => d !== pb[k]);
    if (i < 0) return { kind: 'equal', wa: Number(wa), wb: Number(wb), n, fa, fb };
    return { kind: 'place', wa: Number(wa), wb: Number(wb), i, da: Number(pa[i]), db: Number(pb[i]), place: DEC_PLACE[i] || `${i + 1}th place`, fa, fb };
}
const isDecimalItem = (p) => !!p && Number(p.dp) > 0;

const COMPARE_WHOLE = {
    iCan: 'I Can compare numbers with <, > and =',
    instructionKey: 'compare',
    steps: ['Count the digits: more digits is bigger.', 'Same count: find the first different digit from the left.', 'Bigger digit, bigger number. All the same? Write =.'],
    say: '__ is __ __.',
    sayBank: 'less than · greater than · equal to',   // (the Opener's blank frame carries its relation words; critic r5 D6)
    sayValues: (q) => { const p = pvOf(q); return p.a !== undefined ? [p.a, q.ans === '>' ? 'greater than' : q.ans === '<' ? 'less than' : 'equal to', p.b] : null; },
};
// A page that deals decimals (alone or mixed with whole numbers): "more digits is bigger" is false after the point, so its
// Steps, and the lesson's step list, Remember line and Rule (roles/lesson.js fitLessonData), start from the whole parts.
// `missing`: the page deals different numbers of decimal places (12 and 12.0, 76.6 and 76.60), so it teaches "No digit there?
// It is 0."; a page whose places match never prints that line. `most`: the most decimal places ticked, for the Remember line.
const compareDec = (missing, most) => Object.assign({}, COMPARE_WHOLE, {
    sayValues: (q) => { const v = COMPARE_WHOLE.sayValues(q); return v && [f(v[0]), v[1], f(v[2])]; },
    // (one routine that decides every pair of the page - 576 and 595, 16.5 and 30.4, 75.8 and 75.03 - critic r5 D2)
    steps: ['Count the whole-part digits: more is bigger.', 'Same count: find the first different digit from the left.', ...(missing ? ['No digit there? It is 0.'] : []), 'Bigger digit, bigger number. All the same? Write =.'],
    remember: missing ? 'More whole-part digits is bigger. No digit there? It is 0.' : `Whole parts first. Then ${DEC_PLACE.slice(0, most).join(', then ')}.`,
    lessonRule: missing ? 'No digit there? It is 0. So 4.5\u00a0=\u00a04.50.' : 'Whole parts first. Then the first different digit.',
    lessonSteps: [missing ? 'Count the whole-part digits. More is bigger.' : 'Count the whole-part digits.', 'Find the first different digit.', 'Write <\u00a0or\u00a0>. All the same? Write\u00a0=.'],
});

/** A step's own Guided hint: where to look, never the sign (PT 2.3 "holds none of its answer"; critic r5 D3). */
const look = (st, place, da, db) => Object.assign(st, { hint: `Look at the ${place} digits: ${da}\u00a0and\u00a0${db}.` });

/** The worked steps of one compare item (whole or decimal), each with the marks it draws. */
function compareSteps(q) {
    const p = pvOf(q);
    if (p.a === undefined) return [];
    // (a page that deals decimals counts the WHOLE-PART digits, whole numbers and decimals alike: "more digits" is false after the point)
    const w = p.decimals ? 'whole-part ' : '';
    const digitsOf = (n, bare) => `${COUNT_WORD[n] || n}${bare ? '' : ` ${w}digit${n === 1 ? '' : 's'}`}`;
    if (isDecimalItem(p) && decimalDecision(p.a, p.b).kind !== 'whole') {
        const dd = decimalDecision(p.a, p.b);
        const A = f(p.a), B = f(p.b);
        const rel = (x, s2, y) => `${x}\u00a0${s2}\u00a0${y}`;
        const answer = { slot: 'answer', value: String(q.ans) };
        const wDigits = String(dd.wa).length;
        const first = step(`Both have ${digitsOf(wDigits)}.`, [{ slot: 'count', value: `${wDigits},${wDigits}` }]);
        if (dd.kind === 'equal') {
            return [first,
                Object.assign(step(dd.fa === dd.fb ? `Every digit is the same: ${A} and ${B}.` : `Put a 0 on: ${fmt(dd.wa)}.${dd.fa.padEnd(dd.n, '0')} and ${fmt(dd.wb)}.${dd.fb.padEnd(dd.n, '0')} are the same.`, [{ slot: 'digits', value: 'all' }]), { hint: 'Look at every digit.' }),
                step(`Write ${rel(A, '=', B)}.`, [answer])];
        }
        const both = dd.i < dd.fa.length && dd.i < dd.fb.length;
        return [first,
            look(step(`${both ? '' : 'Put a 0 there. '}The ${dd.place} digits differ: ${dd.da}\u00a0${dd.da > dd.db ? '>' : '<'}\u00a0${dd.db}.`, [{ slot: 'digits', value: String(wDigits + dd.i) }]), dd.place, dd.da, dd.db),
            step(`Write ${rel(A, q.ans, B)}.`, [{ slot: 'win', value: Number(p.a) > Number(p.b) ? 'a' : 'b' }, answer])];
    }
    const d = isDecimalItem(p) ? compareDecision(String(p.a).split('.')[0], String(p.b).split('.')[0]) : compareDecision(p.a, p.b);
    const A = f(p.a), B = f(p.b);
    // (critic compare r3 N9, the wrap class a second time: EVERY relation a step writes is one unbreakable unit - "Write
    // 501,765 > / 179,619." broke at band 999,999; ws-pv-compare-pages WRAP-SIGN runs the wide bands too)
    const rel = (x, s, y) => `${x}\u00a0${s}\u00a0${y}`;
    const count = { slot: 'count', value: `${d.la},${d.lb}` };
    const answer = { slot: 'answer', value: String(q.ans) };
    if (d.kind === 'length') {
        return [Object.assign(step(`${A} has ${digitsOf(d.la)}. ${B} has ${digitsOf(d.lb, true)}.`, [count]), { hint: `Count the ${w}digits: ${d.la}\u00a0and\u00a0${d.lb}.` }),
            step(`More ${w}digits is bigger: ${d.la > d.lb ? A : B}.`, [{ slot: 'win', value: d.la > d.lb ? 'a' : 'b' }]),
            step(`Write ${rel(A, q.ans, B)}.`, [answer])];
    }
    if (d.kind === 'equal') {
        return [step(`Both have ${digitsOf(d.la)}.`, [count]),
            // (critic r2 N7: the step names the digits it judges, so the Guided cue - hintOf, the first step that names a number
            // - is this step, the one that decides "=", never "Both have three digits.")
            Object.assign(step(`Every digit is the same: ${A} and ${B}.`, [{ slot: 'digits', value: 'all' }]), { hint: 'Look at every digit.' }),
            step(`Write ${rel(A, '=', B)}.`, [answer])];
    }
    return [step(`Both have ${digitsOf(d.la)}.`, [count]),
        // (critic r2: "7 >" / "5." broke over two lines - the sign is held to its digits with no-break spaces; ws-pv-compare-pages WRAP-SIGN)
        look(step(`The ${d.place} digits differ: ${d.da}\u00a0${d.da > d.db ? '>' : '<'}\u00a0${d.db}.`, [{ slot: 'digits', value: String(d.i) }]), d.place, d.da, d.db),
        step(`Write ${rel(A, q.ans, B)}.`, [{ slot: 'win', value: d.da > d.db ? 'a' : 'b' }, answer])];
}

registerSkill('placevalue:compare', {
    // (compare r4, critic r2 N1: an item M6 gets right - "=", a pair the ones place decides - names no error on purpose; a True
    // or False? False slot skips it, as Error analysis does, instead of printing it True: 12-33 % false, PT-TOF-1 asks 40-60 %)
    falseNeedsWrong: true,
    strings: stringsBy((q) => (pvOf(q).decimals ? compareDec(!!pvOf(q).missing, Number(pvOf(q).most) || 2) : null), COMPARE_WHOLE),
    misconceptions: ['M-C1', 'M-C2', 'M-C3', 'M-D1', 'M-D2'],
    // HINT-NO-BLANK r3 (critic r2 R2-7): the printed steps write the sign; the screen teaches the order of the checks on the
    // item's two numbers, and the Say line keeps the relation as its one gap
    screenHelp: (q) => {
        const p = pvOf(q);
        if (p.a === undefined || p.b === undefined) return null;
        const A = f(p.a), B = f(p.b);
        if (isDecimalItem(p)) {
            return {
                steps: [`Compare the whole parts of ${A} and ${B}.`,
                    'Same whole part: compare the tenths, then the hundredths. A missing place is 0.',
                    'A longer decimal is not always bigger. Now write the sign in the box.'],
                say: `${A} is ___ ${B}.`,
            };
        }
        return {
            steps: [`Count the digits in ${A} and in ${B}. More digits is bigger.`,
                'Same number of digits: look from the left for the first digit that is different.',
                'The bigger digit makes the bigger number. Now write the sign in the box.'],
            say: `${A} is ___ ${B}.`,
        };
    },
    workedSteps: compareSteps,
    wrongAnswer: (q) => {
        const p = pvOf(q);
        if (p.a === undefined) return null;
        if (isDecimalItem(p)) {
            // the decimal errors on purpose: LONGER IS BIGGER (0.45 > 0.5, the digits after the point read as a whole number)
            // and 0.50 > 0.5 (a zero on the end read as more)
            const dd = decimalDecision(p.a, p.b);
            const cmp = (x, y) => (x > y ? '>' : x < y ? '<' : '=');
            const [, fa = ''] = String(p.a).split('.'), [, fb = ''] = String(p.b).split('.');
            // the same number of places: the last digits compared (4.56 > 4.61 because 6 > 1), the host's own M-C2
            if (fa.length === fb.length) {
                const last = cmp(Number(fa.slice(-1)), Number(fb.slice(-1)));
                return last === '=' || last === String(q.ans) || dd.kind === 'equal' ? null
                    : choose(q, [{ value: last, misconception: 'M-C2', explain: 'Compared the last digits, not the biggest place.' }]);
            }
            const wrong = fa.length !== fb.length ? cmp(fa.length, fb.length) : cmp(Number(fa), Number(fb));
            if (wrong === String(q.ans)) return null;
            return choose(q, [dd.kind === 'equal'
                ? { value: wrong, misconception: 'M-D2', explain: 'Thought a 0 on the end makes a decimal bigger.' }
                : { value: wrong, misconception: 'M-D1', explain: 'Thought more digits after the point is bigger.' }]);
        }
        const m6 = compareM6(p.a, p.b);
        // (critic r1 F3: the thinking pages show the card's M6 - "89 > 312 because 8 > 3" - and nothing else. Different lengths:
        // the first-digit form whenever it gives a wrong sign, else the last digits; same length: the last digits. An item M6
        // gets RIGHT - "=", or a pair the last place decides (775 / 778) - has no named error and returns none, so a slot that
        // must show an error skips it: Error analysis (PT-ERR-1) and a True or False? False slot (falseNeedsWrong above); on a
        // True slot it prints true. The reversed sign (M-C1) the r1
        // pages showed instead - 509 < 508, 418 < 418 - was not the card's error.)
        const named = [
            m6.first && m6.first !== '=' ? { value: m6.first, misconception: 'M-C3', explain: 'Compared the first digits, not how many digits.' } : null,
            m6.last !== '=' ? { value: m6.last, misconception: 'M-C2', explain: 'Compared the ones digits, not the biggest place.' } : null,
        ].filter((c) => c && c.value !== String(q.ans));
        return named.length ? choose(q, named.slice(0, 1)) : null;
    },
});

for (const id of ['order_least_to_greatest', 'order_greatest_to_least']) {
    const up = id === 'order_least_to_greatest';
    registerSkill(`placevalue:${id}`, {
        strings: strings({
            iCan: up ? 'I Can order numbers from least to greatest' : 'I Can order numbers from greatest to least',
            instructionKey: up ? 'order-least' : 'order-down',
            steps: [up ? 'Find the least number. Write it first.' : 'Find the greatest number. Write it first.',
                'Compare the digits from the left place.', 'Cross out each number as you write it.'],
            say: 'In order: __.',
            sayValues: (q) => [String(q.ans).split(',').map((v) => f(v)).join(', ')],
        }),
        misconceptions: ['M-O1', 'M-O2'],
        screenHelp: orderScreen,
        workedSteps: (q) => {
            const list = String(q.ans).split(',').map(Number).filter(Number.isFinite);
            if (!list.length) return [];
            const out = list.slice(0, 4).map((v, i) => step(`${i === 0 ? (up ? 'Least' : 'Greatest') : 'Next'}: ${f(v)}.`, [{ slot: `o${i}`, value: f(v) }]));
            out.push(step(`Write ${list.map(f).join(', ')}.`, [{ slot: 'answer', value: list.map(f).join(', ') }]));
            return clampSteps(out);
        },
        wrongAnswer: (q) => {
            const list = String(q.ans).split(',').map(Number).filter(Number.isFinite);
            if (list.length < 2) return null;
            const rev = list.slice().reverse();
            const byLead = list.slice().sort((a, b) => (up ? 1 : -1) * (String(a).localeCompare(String(b))));
            return choose(q, [
                { value: rev.join(','), misconception: 'M-O1', explain: 'Started from the wrong end.', slots: Object.fromEntries(rev.map((v, i) => [`o${i}`, f(v)])) },
                { value: byLead.join(','), misconception: 'M-O2', explain: 'Sorted by the first digit only.', slots: Object.fromEntries(byLead.map((v, i) => [`o${i}`, f(v)])) },
            ]);
        },
    });
}

/* =============================================================================== rounding */

const roundSay = '__ is between __ and __. It rounds to __.';
const roundSayValues = (q) => { const p = pvOf(q); if (!p.place) return null; const lo = Math.floor(p.n / p.place) * p.place; return [p.n, lo, lo + p.place, roundTo(p.n, p.place)]; };

const ROUND_NOTATE = {
    iCan: 'I Can find the digit that decides',
    instructionKey: 'underline-place',
    instructionVars: (q) => ({ place: (PLACE_WORD[pvOf(q).place] || 'tens') }),
    steps: ['Find the letter of the place you round to.', 'Underline the digit under it.', 'Circle the digit just after it.'],
    say: 'I look at the __ digit.',
    sayValues: (q) => { const p = pvOf(q); return p.place ? [digitAt(p.n, p.place / 10 || 1)] : null; },
};
const ROUND_DECIDE = {
    iCan: 'I Can decide to round up or round down',
    instructionKey: 'round-up-down',
    steps: ['Look at the digit after the cut line.', '5 or more: round up.', '4 or less: round down.'],
    say: 'It is __, so I __.',
    sayValues: (q) => { const p = pvOf(q); return p.place ? [digitAt(p.n, p.place / 10 || 1), String(q.ans).toLowerCase()] : null; },
};
const ROUND_JUDGE = {
    iCan: 'I Can check a rounding',
    instructionKey: 'check-fix',
    steps: ['Round the number yourself first.', 'Compare with the answer shown.', 'Check Correct, or Fix it and write the right answer.'],
    say: '__ rounds to __.',
    sayValues: (q) => { const p = pvOf(q); return p.place ? [p.n, roundTo(p.n, p.place)] : null; },
};
const ROUND_CIRCLE = {
    iCan: 'I Can find every number that rounds to a number',
    instructionKey: 'circle-rounds-to',
    instructionVars: (q) => ({ n: f(pvOf(q).target) }),
    steps: ['Find the two halfway numbers either side.', 'Halfway rounds up.', 'Circle every number between them.'],
    say: '__ rounds to __, so I circle it.',
    sayValues: (q) => { const p = pvOf(q); return p.target ? [arr(p.tiles).find((v) => roundTo(v, p.place) === p.target), p.target] : null; },
};

function roundingSteps(q) {
    const p = pvOf(q);
    if (!p.place) return [];
    const P = p.place;
    const lo = Math.floor(p.n / P) * P;
    const r = roundTo(p.n, P);
    const next = digitAt(p.n, P / 10 >= 1 ? P / 10 : 1);
    if (p.scope === 'notation') {
        return [step(`Round to the nearest ${f(P)}: find the ${PLACE_WORD[P]} place.`), step(`Underline its digit: ${digitAt(p.n, P)}.`),
            step(`Circle the digit after it: ${next}.`, [{ slot: 'b0', value: String(digitAt(p.n, P)) }, { slot: 'b1', value: String(next) }])];
    }
    const out = [step(`${f(p.n)} is between ${f(lo)} and ${f(lo + P)}.`),
        p.n - lo === P / 2 ? step(`It is exactly halfway. Halfway rounds up.`) : step(`The digit after the cut is ${next}: ${next >= 5 ? '5 or more, round up' : '4 or less, round down'}.`)];
    if (p.scope === 'decision') return out.concat(step(`Check ${String(q.ans)}.`, [{ slot: 'answer', value: String(q.ans) }]));
    if (p.scope === 'judge') return out.concat(step(`${f(p.n)} rounds to ${f(r)}.`), step(`${f(p.shown)} is ${p.shown === r ? 'correct' : 'wrong'}.`, [{ slot: 'answer', value: String(q.ans) }]));
    return out.concat(step(`${f(p.n)} rounds to ${f(r)}.`), step(`Write ${f(r)}.`, [{ slot: 'answer', value: f(r) }]));
}

function roundingWrong(q) {
    const p = pvOf(q);
    if (!p.place) return null;
    if (p.kind === 'circle') {
        const ids = arr(q.ans).map(String);
        const tiles = arr(p.tiles).map(Number);
        const opts = arr(q.options);
        const idOf = (v) => { const o = opts.find((x) => x && num(x.label) === v); return o ? o.id : null; };
        const below = idOf(p.target - p.place / 2 - 1);
        const high = idOf(p.target + p.place / 2);
        const low = idOf(p.target - p.place / 2);
        const c = [];
        if (high) c.push({ value: ids.concat(high), misconception: 'M-R2', explain: 'Treated halfway above as rounding down.' });
        if (low) c.push({ value: ids.filter((x) => x !== low), misconception: 'M-R2', explain: 'Treated halfway below as rounding down.' });
        if (below) c.push({ value: ids.concat(below), misconception: 'M-R7', explain: 'Circled a number by its first digits only.' });
        void tiles;
        return choose(q, c);
    }
    if (p.scope === 'decision') {
        return choose(q, [{ value: q.ans === 'Round up' ? 'Round down' : 'Round up', misconception: p.n % p.place === p.place / 2 ? 'M-R2' : 'M-R3', explain: 'Read the wrong digit, or rounded halfway down.' }]);
    }
    if (p.scope === 'judge') {
        return choose(q, [{ value: q.ans === 'Correct' ? 'Fix it' : 'Correct', misconception: 'M-R1', explain: 'Did not round the number before checking.' }]);
    }
    if (p.scope === 'notation') {
        const d = digitAt(p.n, p.place), nx = digitAt(p.n, p.place / 10 || 1), up = digitAt(p.n, p.place * 10);
        return choose(q, [
            { value: `${nx}, ${d}`, misconception: 'M-R5', explain: 'Underlined the digit after the place.', slots: { b0: String(nx), b1: String(d) } },
            { value: `${up}, ${d}`, misconception: 'M-R5', explain: 'Underlined the place before it.', slots: { b0: String(up), b1: String(d) } },
        ]);
    }
    return choose(q, pvRoundingErrors(p.n, p.place).map((w) => ({ ...w, explain: {
        'M-R1': 'Rounded to the other end of the line.', 'M-R2': 'Rounded halfway down.', 'M-R3': 'Changed only the digit after the place.',
        'M-R4': 'Did not change the next place at a 9.', 'M-R5': 'Rounded to the wrong place.' }[w.misconception] })));
}

const nearestDef = (P) => ({
    iCan: `I Can round to the nearest ${f(P)}`,
    instructionKey: 'round',
    instructionVars: () => ({ place: f(P) }),
    steps: ['Find the place you round to. The cut line is after it.', 'Look at the digit after the cut line.', '5 or more: round up. 4 or less: round down.'],
    say: roundSay,
    sayValues: roundSayValues,
});

for (const [id, P] of [['nearest_10', 10], ['nearest_100', 100], ['nearest_1000', 1000], ['nearest_10000', 10000], ['nearest_100000', 100000], ['nearest_million', 1000000]]) {
    const main = nearestDef(P);
    registerSkill(`number_sense:${id}`, {
        strings: stringsBy((q) => {
            const p = pvOf(q);
            if (p.kind === 'circle') return ROUND_CIRCLE;
            return p.scope === 'notation' ? ROUND_NOTATE : p.scope === 'decision' ? ROUND_DECIDE : p.scope === 'judge' ? ROUND_JUDGE : null;
        }, main),
        misconceptions: ['M-R1', 'M-R2', 'M-R3', 'M-R4', 'M-R5', 'M-R7'],
        screenHelp: nearestScreen,
        workedSteps: (q) => (pvOf(q).kind === 'circle'
            ? [step(`The numbers that round to ${f(pvOf(q).target)} go from ${f(pvOf(q).target - P / 2)} up to ${f(pvOf(q).target + P / 2 - 1)}.`),
                step('Halfway rounds up.'), step(`Circle ${String(q.printAnswer || '')}.`, [{ slot: 'answer', value: String(q.printAnswer || '') }])]
            : roundingSteps(q)),
        wrongAnswer: roundingWrong,
    });
}

registerSkill('number_sense:rounding_visual', {
    strings: strings({
        iCan: 'I Can round on a number line',
        instructionKey: 'mark-round',
        steps: ['Find the number between the two ends.', 'Mark the number on the line.', 'Which end is it nearer? Halfway rounds up.'],
        say: roundSay,
        sayValues: roundSayValues,
    }),
    misconceptions: ['M-R1', 'M-R2', 'M-R4', 'M-R5'],
    workedSteps: roundingSteps,
    wrongAnswer: roundingWrong,
});

/* ------------------------------------------------ round on a number line: thousands and beyond */
// round_nl_thousands / _ten_thousands / _hundred_thousands (owner, 2026-09-25). The pupil places
// the number as a dot, finds the halfway point, and decides; the steps say exactly that.
const RNL_SIZE = { round_nl_thousands: 'thousands', round_nl_ten_thousands: 'ten thousands', round_nl_hundred_thousands: 'hundred thousands' };
function roundNlSteps(q) {
    const p = pvOf(q);
    if (!p.place || !Array.isArray(p.line)) return [];
    const [lo, hi] = p.line.map(Number);
    const half = lo + p.place / 2;
    const r = roundTo(p.n, p.place);
    const place = p.lineMode === 'plotted'
        ? step(`${f(p.n)} is the dot, between ${f(lo)} and ${f(hi)}.`)
        : step(`Put a dot for ${f(p.n)} between ${f(lo)} and ${f(hi)}.`, [{ slot: 'mark', value: f(p.n) }]);
    const decide = p.n === lo ? step(`It is already on a multiple of ${f(p.place)}, so it stays ${f(p.n)}.`)
        : p.n === half ? step(`${f(p.n)} is exactly halfway. Halfway rounds up.`)
            : step(`${f(p.n)} is ${p.n > half ? 'after' : 'before'} halfway, so it is nearer ${f(r)}.`);
    return [place, step(`Halfway between ${f(lo)} and ${f(hi)} is ${f(half)}.`), decide,
        step(`Write ${f(r)}.`, [{ slot: 'answer', value: f(r) }])];
}
// HINT-NO-BLANK r3: the screen help never names the line's ends (one of them IS the answer) - the dot, halfway, the rule
function roundNlScreen(q) {
    const p = pvOf(q);
    if (!p.place || !Number.isFinite(p.n)) return null;
    const N = f(p.n), P = f(p.place);
    const first = p.lineMode === 'plotted' ? `Find the dot for ${N}.` : `Put a dot for ${N} on the line.`;
    const say = `${N} rounded to the nearest ${P} is ___.`;
    if (p.n % p.place === 0) {
        return { steps: [first, `${N} is on a mark for a multiple of ${P}.`, 'A number on that mark stays the same. Write it.'], say,
            hint: `${N} is on a mark for a multiple of ${P}. It stays the same.` };
    }
    return {
        steps: [first, 'Find the halfway point between the two ends.', `Is ${N} before or after halfway? Before: round down. Halfway or after: round up.`],
        say,
        hint: `Put a dot for ${N}. Find the halfway point. Before halfway: round down. Halfway or after: round up.`,
    };
}
function roundNlWrong(q) {
    const p = pvOf(q);
    if (!p.place || !Array.isArray(p.line)) return null;
    const [lo, hi] = p.line.map(Number);
    const blanks = q.answerType === 'inline-blanks';
    const explain = { 'M-R1': 'Rounded to the other end of the line.', 'M-R2': 'Rounded halfway down.',
        'M-R3': 'Changed only the digit after the place.', 'M-R4': 'Did not change the next place at a 9.', 'M-R5': 'Rounded to the wrong place.' };
    // Already a multiple (owner ruling 2026-09-25): the real error is moving it to the next one.
    const c = p.n % p.place === 0
        ? [{ value: p.n + p.place, misconception: 'M-R1', explain: `Rounded ${f(p.n)} up to ${f(p.n + p.place)}: it was already a multiple of ${f(p.place)}.` }]
        : pvRoundingErrors(p.n, p.place).map((w) => ({ ...w, explain: explain[w.misconception] }));
    // M-R8: the dot counted from the wrong end of the line, so it lands on the other side of
    // halfway and the number rounds the wrong way (only where the pupil places the dot).
    if (p.lineMode !== 'plotted') {
        const mirror = hi - (p.n - lo);
        const rm = roundTo(mirror, p.place);
        if (mirror !== p.n && rm !== roundTo(p.n, p.place)) c.push({ value: rm, misconception: 'M-R8', explain: 'Placed the dot from the wrong end of the line.', mark: mirror });
    }
    // Always down (truncating): the lower end, even when the number is past halfway.
    if (roundTo(p.n, p.place) !== lo) c.push({ value: lo, misconception: 'M-R1', explain: 'Always rounded down: kept the digits and wrote zeros after them.' });
    return choose(q, c.map((w) => ({
        value: w.value, misconception: w.misconception, explain: w.explain,
        ...(blanks ? { slot: 'answer', slots: { mark: f(w.mark !== undefined ? w.mark : p.n), answer: f(w.value) } } : {}),
    })));
}
// A number already on a multiple of the place (owner ruling 2026-09-25, "yes please allow": one
// per block of six, an exception to the family's already-rounded guard for these three skills
// only) says so in its oral frame: "6,000 is already a multiple of 1,000, so it stays 6,000."
const RNL_MULT_SAY = '__ is already a multiple of __, so it stays __.';
const rnlSayValues = (q) => { const p = pvOf(q); return p.place && p.n % p.place === 0 ? [p.n, p.place, p.n] : roundSayValues(q); };
const RNL_MARK = {
    iCan: 'I Can place a number on a number line and round it',
    instructionKey: 'mark-dot-round',
    instructionVars: (q) => ({ place: f(pvOf(q).place || 1000) }),
    steps: ['Put a dot for the number between the two ends.', 'Find the halfway point.', 'Before halfway: round down. Halfway or after: round up.'],
    say: roundSay,
    sayValues: roundSayValues,
};
const RNL_PLOTTED = {
    iCan: 'I Can round a number on a number line',
    instructionKey: 'round',
    instructionVars: (q) => ({ place: f(pvOf(q).place || 1000) }),
    steps: ['Find the dot between the two ends.', 'Find the halfway point.', 'Before halfway: round down. Halfway or after: round up.'],
    say: roundSay,
    sayValues: roundSayValues,
};
const RNL_MARK_MULT = { ...RNL_MARK, say: RNL_MULT_SAY, sayValues: rnlSayValues };
const RNL_PLOTTED_MULT = { ...RNL_PLOTTED, say: RNL_MULT_SAY, sayValues: rnlSayValues };
for (const id of Object.keys(RNL_SIZE)) {
    registerSkill(`number_sense:${id}`, {
        strings: stringsBy((q) => {
            const p = pvOf(q);
            const mult = p.place && p.n % p.place === 0;
            return p.lineMode === 'plotted' ? (mult ? RNL_PLOTTED_MULT : RNL_PLOTTED) : (mult ? RNL_MARK_MULT : RNL_MARK);
        }, RNL_MARK),
        misconceptions: ['M-R1', 'M-R2', 'M-R3', 'M-R4', 'M-R5', 'M-R8'],
        workedSteps: roundNlSteps,
        screenHelp: roundNlScreen,
        wrongAnswer: roundNlWrong,
    });
}

registerSkill('number_sense:between_tens', {
    strings: strings({
        iCan: 'I Can find the two tens a number is between',
        instructionKey: 'between-tens',
        steps: ['Look at the tens digit.', 'The ten before: the tens digit, then 0.', 'The ten after: one more ten.'],
        say: '__ is between __ and __.',
        sayValues: (q) => { const p = pvOf(q); return p.n ? [p.n, p.lo, p.hi] : null; },
    }),
    misconceptions: ['M-B1', 'M-B2'],
    workedSteps: (q) => {
        const p = pvOf(q);
        if (!p.n) return [];
        return [step(`${f(p.n)} has ${Math.floor(p.n / 10)} tens.`), step(`The ten before is ${f(p.lo)}.`, [{ slot: 'b0', value: f(p.lo) }]),
            step(`The ten after is ${f(p.hi)}.`, [{ slot: 'b1', value: f(p.hi) }])];
    },
    wrongAnswer: (q) => {
        const p = pvOf(q);
        if (!p.n) return null;
        const t = Math.floor(p.n / 10);
        return choose(q, [
            { value: `${f(t)} and ${f(t + 1)}`, misconception: 'M-B1', explain: 'Wrote how many tens, not the tens.', slots: { b0: f(t), b1: f(t + 1) } },
            { value: `${f(p.hi)} and ${f(p.hi + 10)}`, misconception: 'M-B2', explain: 'Started at the next ten.', slots: { b0: f(p.hi), b1: f(p.hi + 10) } },
        ]);
    },
});

registerSkill('number_sense:place_on_number_line', {
    strings: strings({
        iCan: 'I Can mark a number on a number line',
        instructionKey: 'line-mark',
        steps: ['Read the two end numbers.', 'Find how much each small jump is.', 'Count the jumps from the left end. Mark the number.'],
        say: '__ is here.',
        sayValues: (q) => [q.ans],
    }),
    misconceptions: ['M-N1', 'M-N2'],
    workedSteps: (q) => {
        const p = pvOf(q);
        const line = arr(p.line).map(Number);
        if (line.length !== 2) return [];
        const tick = (line[1] - line[0]) / 10;
        const k = Math.round((p.n - line[0]) / tick);
        return [step(`The line goes from ${f(line[0])} to ${f(line[1])}.`), step(`Each small jump is ${f(tick)}.`),
            step(`${f(p.n)} is ${k} jump${k === 1 ? '' : 's'} from ${f(line[0])}.`), step(`Mark ${f(p.n)}.`, [{ slot: 'answer', value: f(p.n) }])];
    },
    wrongAnswer: (q) => {
        const p = pvOf(q);
        const line = arr(p.line).map(Number);
        if (line.length !== 2) return null;
        const tick = (line[1] - line[0]) / 10;
        const k = Math.round((p.n - line[0]) / tick);
        const c = [{ value: p.n + tick, misconception: 'M-N1', explain: 'Counted the start of the line as one jump.' }];
        if (tick > 1) c.push({ value: line[0] + k, misconception: 'M-N2', explain: 'Counted every jump as 1.' });
        c.push({ value: p.n - tick, misconception: 'M-N1', explain: 'Stopped one jump short.' });
        return choose(q, c);
    },
});

const SORTS = [['round_sort_10', 10], ['round_sort_100', 100], ['round_sort_1000', 1000], ['round_sort_10000', 10000],
    ['round_sort_100000', 100000], ['round_sort_million', 1000000], ['round_sort_tenths', 0.1], ['round_sort_hundredths', 0.01]];
for (const [id, P] of SORTS) {
    const name = P === 0.1 ? 'tenth' : P === 0.01 ? 'hundredth' : f(P);
    registerSkill(`number_sense:${id}`, {
        strings: strings({
            iCan: `I Can sort numbers by the nearest ${name}`,
            instructionKey: 'sort-round',
            steps: ['Find the halfway number between the bins.', 'Halfway rounds up.', 'Write each number under what it rounds to.'],
            say: '__ rounds to __, so it goes here.',
            sayValues: (q) => { const t = arr(q.tiles)[0]; const a = obj(q.ans) || {}; const b = arr(q.bins).find((x) => x.id === a[t && t.id]); return t && b ? [t.label, b.label] : null; },
        }),
        misconceptions: ['M-R7', 'M-R2'],
        screenHelp: sortScreen,
        workedSteps: (q) => {
            const bins = arr(q.bins);
            const a = obj(q.ans) || {};
            if (!bins.length) return [];
            const out = bins.slice(0, 3).map((b) => step(`${b.label === 'Neither' ? 'Neither' : `Rounds to ${b.label}`}: ${arr(q.tiles).filter((t) => a[t.id] === b.id).map((t) => t.label).join(', ') || 'none'}.`));
            out.push(step('Write each number in its column.', [{ slot: 'answer', value: String(q.printAnswer || '') }]));
            // Name the halfway number itself (the step the page's Steps band teaches).
            const bv = arr(pvOf(q).bins).map(Number);
            const dec = P < 1 ? (P === 0.1 ? 2 : 3) : 0;
            const halves = bv.slice(1).map((b, i) => (bv[i] + b) / 2).filter((h, i) => bv[i + 1] - bv[i] <= P + 1e-9);
            const first = halves.length
                ? step(`Halfway between ${dec ? bv[0].toFixed(dec - 1) : f(bv[0])} and ${dec ? (bv[0] + P).toFixed(dec - 1) : f(bv[0] + P)} is ${dec ? halves[0].toFixed(dec) : f(halves[0])}. Halfway rounds up.`)
                : step('Find the halfway numbers first. Halfway rounds up.');
            return clampSteps([first].concat(out));
        },
        wrongAnswer: (q) => {
            const a = obj(q.ans) || {};
            const tiles = arr(q.tiles);
            const bins = arr(q.bins);
            const p = pvOf(q);
            if (!tiles.length || bins.length < 2) return null;
            const binVals = arr(p.bins).map(Number);
            // M-R7: every number sorted by its leading digits (into the lower bin); M-R2: the
            // halfway numbers put in the lower bin.
            const lead = {};
            tiles.forEach((t) => { const v = num(t.label); let k = 0; binVals.forEach((b, i) => { if (v >= b) k = i; }); lead[t.id] = `bin_${k}`; });
            const half = Object.assign({}, a);
            tiles.forEach((t) => { const v = num(t.label); binVals.forEach((b, i) => { if (i && Math.abs(v - (b - (binVals[1] - binVals[0]) / 2)) < 1e-9) half[t.id] = `bin_${i - 1}`; }); });
            if (Math.abs(num(tiles[0].label) - binVals[0] - P / 2) < 1e-9) half[tiles[0].id] = 'bin_0';
            const show = (m) => bins.map((b) => `${b.label}: ${tiles.filter((t) => m[t.id] === b.id).map((t) => t.label).join(', ') || '—'}`).join(' · ');
            return choose(q, [
                { value: lead, display: show(lead), misconception: 'M-R7', explain: 'Sorted by the first digits only.' },
                { value: half, display: show(half), misconception: 'M-R2', explain: 'Put the halfway number in the lower bin.' },
            ]);
        },
    });
}

registerSkill('number_sense:rounding_table', {
    strings: strings({
        iCan: 'I Can round a number to different places',
        instructionKey: 'round-table',
        steps: ['Round from the number itself every time.', 'Find the place, then the digit after it.', '5 or more rounds up.'],
        say: 'To the nearest __, __ is __.',
        sayValues: (q) => { const p = pvOf(q); const rows = arr(p.rows); const pl = arr(p.places); return rows.length ? [pl[0], rows[0], roundTo(rows[0], pl[0])] : null; },
    }),
    misconceptions: ['M-R6', 'M-R5', 'M-R1'],
    screenHelp: tableScreen,
    workedSteps: (q) => {
        const p = pvOf(q);
        const cells = arr(p.cells);
        const rows = arr(p.rows).map(Number);
        const places = arr(p.places).map(Number);
        if (!cells.length) return [];
        const out = cells.slice(0, 3).map(([r, c], i) => step(`${f(rows[r])} to the nearest ${f(places[c])} is ${f(roundTo(rows[r], places[c]))}.`, [{ slot: `t${i}`, value: f(roundTo(rows[r], places[c])) }]));
        out.push(step(`Fill in: ${String(q.ans)}.`, [{ slot: 'answer', value: String(q.ans) }]));
        // Guided fade (critic guided-r1): the first step never holds an answer - a first try's
        // grey hint was "387 to the nearest 100 is 400".
        const [r0, c0] = cells[0];
        return clampSteps([step(`Start from ${f(rows[r0])} each time. Find the ${PLACE_WORD[places[c0]] || 'place'} digit.`)].concat(out));
    },
    wrongAnswer: (q) => {
        const p = pvOf(q);
        const cells = arr(p.cells);
        const rows = arr(p.rows).map(Number);
        const places = arr(p.places).map(Number);
        if (!cells.length) return null;
        // M-R6: rounded from the column before (a chain: 145 -> 150 -> 200); M-R5: rounded to the
        // place AFTER the one asked (171 to the nearest 100 written 170); M-R1: always rounded
        // down. A cell the error does not change keeps its right value, so a table shows the one
        // mistake a pupil really makes, never "0, 0, 1,000" (critic round 3: rounding to the next
        // place UP turned 3-digit numbers into 0s and 1,000s).
        const down = (n, P) => Math.floor(n / P) * P;
        const chain = cells.map(([r, c]) => (c > 0 ? roundTo(roundTo(rows[r], places[c - 1]), places[c]) : roundTo(rows[r], places[c])));
        const wrongPlace = cells.map(([r, c]) => (places[c] >= 100 ? roundTo(rows[r], places[c] / 10) : down(rows[r], places[c])));
        const alwaysDown = cells.map(([r, c]) => down(rows[r], places[c]));
        const right = cells.map(([r, c]) => roundTo(rows[r], places[c]));
        const differs = (list) => list.some((v, i) => v !== right[i]);
        return choose(q, [
            differs(chain) ? { value: chain.map(f).join('; '), misconception: 'M-R6', explain: 'Rounded the rounded number again.' } : null,
            differs(wrongPlace) ? { value: wrongPlace.map(f).join('; '), misconception: 'M-R5', explain: 'Rounded to the wrong place.' } : null,
            differs(alwaysDown) ? { value: alwaysDown.map(f).join('; '), misconception: 'M-R1', explain: 'Always rounded down.' } : null,
            // every number here rounds down: the other end of the line is rounding UP each time
            !differs(alwaysDown) ? { value: cells.map(([r, c]) => Math.ceil(rows[r] / places[c]) * places[c]).map(f).join('; '), misconception: 'M-R1', explain: 'Always rounded up.' } : null,
        ]);
    },
});

/* =============================================================================== estimation */

const EST_CLOSEST = {
    iCan: 'I Can choose the closest estimate',
    instructionKey: 'estimate-closest',
    steps: ['Round each number first.', 'Work out the rounded problem.', 'Circle the estimate that matches.'],
    say: 'It is closest to __.',
    sayValues: (q) => [q.ans],
};
const EST_REASONABLE = {
    iCan: 'I Can check if an answer is reasonable',
    instructionKey: 'estimate-reasonable',
    steps: ['Round each number and estimate.', 'Is the answer close to the estimate?', 'Check Reasonable or Not reasonable.'],
    say: 'My estimate is __, so the answer is __.',
    sayValues: (q) => { const p = pvOf(q); return p.est !== undefined ? [p.est, String(q.ans).toLowerCase()] : null; },
};

function estimateSteps(q) {
    const p = pvOf(q);
    if (p.est === undefined) return [];
    const [ra, rb] = arr(p.rounded).map(Number);
    if (p.task === 'closest') return [step(`Round: ${f(p.a)} is about ${f(ra)}, ${f(p.b)} is about ${f(rb)}.`), step(`${f(ra)} ${p.op} ${f(rb)} = ${f(p.est)}.`),
        step(`Circle ${f(p.est)}.`, [{ slot: 'answer', value: f(p.est) }])];
    if (p.task === 'reasonable') return [step(`Round: ${f(ra)} ${p.op} ${f(rb)} = ${f(p.est)}.`), step(`The answer shown is ${f(p.shown)}.`),
        step(`${f(p.shown)} is ${p.reasonable ? '' : 'not '}close to ${f(p.est)}.`), step(`Check ${String(q.ans)}.`, [{ slot: 'answer', value: String(q.ans) }])];
    const rewrite = q.answerType === 'inline-blanks';
    return [step(`${f(p.a)} is about ${f(ra)}.`, rewrite ? [{ slot: 'b0', value: f(ra) }] : []),
        step(p.op === '÷' ? `${f(ra)} is a number ${f(p.b)} goes into. Keep ${f(p.b)}.` : p.op === '×' ? `Keep ${f(p.b)}: it is one digit.` : `${f(p.b)} is about ${f(rb)}.`,
            rewrite ? [{ slot: 'b1', value: f(rb) }] : []),
        step(`${f(ra)} ${p.op} ${f(rb)} = ${f(p.est)}.`),
        step(`Write ${f(p.est)}.`, [{ slot: rewrite ? 'b2' : 'answer', value: f(p.est) }])];
}

function estimateWrong(q) {
    const p = pvOf(q);
    if (p.est === undefined) return null;
    if (p.task === 'reasonable') return choose(q, [{ value: q.ans === 'Reasonable' ? 'Not reasonable' : 'Reasonable', misconception: 'M-G1', explain: 'Did not estimate before judging.' }]);
    const [ra, rb] = arr(p.rounded).map(Number);
    const P = p.place;
    const exact = p.op === '+' ? p.a + p.b : p.op === '−' ? p.a - p.b : p.op === '×' ? p.a * p.b : p.a / p.b;
    const calc = (x, y) => (p.op === '+' ? x + y : p.op === '−' ? x - y : p.op === '÷' ? x / y : x * y);
    const c = [];
    if (p.op === '÷') {
        c.push({ value: p.est * 10, misconception: 'M-G4', explain: 'Wrote an extra zero.' });
        if (p.est >= 20) c.push({ value: p.est / 10, misconception: 'M-G4', explain: 'Dropped a zero.' });
        // Only when that quotient is clearly off: 37 ÷ 6 ≈ 7 is defensible (42 ÷ 6), so it is not
        // a mistake to find (critic round 3).
        if (Math.abs((p.est + P) * p.b - p.a) > p.b) c.push({ value: p.est + P, misconception: 'M-G1', explain: 'Rounded the dividend to the wrong compatible number.' });
    } else {
        // `ab`: the two numbers the pupil wrote in the rounded-problem boxes, so the shown work of
        // an inline item is the work THAT error produces (critic round 3: "80 + 80 = 170" named
        // "rounded one number the wrong way" with both numbers rounded right).
        const rOfExact = roundTo(exact, p.op === '×' ? P * 10 : P);
        c.push({ value: rOfExact, ab: [ra, rb], misconception: 'M-G1', explain: 'Worked out the exact answer, then rounded it.' });
        c.push({ value: calc(ra, p.b), ab: [ra, p.b], misconception: 'M-G2', explain: 'Rounded only one number.' });
        if (p.op === '−') c.push({ value: rb - ra, ab: [rb, ra], misconception: 'M-G3', explain: 'Took the bigger number from the smaller.' });
        if (p.op === '×') c.push({ value: p.est / 10, ab: [ra, rb], misconception: 'M-G4', explain: 'Dropped a zero from the product.' });
        const other = ra > p.a ? ra - P : ra + P;
        if (other > 0) c.push({ value: calc(other, rb), ab: [other, rb], misconception: 'M-R1', explain: 'Rounded one number the wrong way.' });
    }
    const asText = typeof q.ans === 'string';
    const inline = q.answerType === 'inline-blanks';
    return choose(q, c.filter((w) => Number.isInteger(w.value) && w.value >= 0)
        // an exact-then-rounded answer next to the rounded numbers would contradict itself
        .filter((w) => !inline || !w.ab || w.misconception !== 'M-G1' || calc(w.ab[0], w.ab[1]) === w.value)
        .map(({ ab, ...w }) => ({
            ...w, value: asText ? f(w.value) : w.value,
            slots: inline ? { b0: f((ab || [ra])[0]), b1: f((ab || [ra, rb])[1]), b2: f(w.value) } : undefined,
            slot: inline ? 'b2' : 'answer',
        })));
}

const EST = [
    ['estimate_sum', 'I Can estimate a sum by rounding'],
    ['estimate_diff', 'I Can estimate a difference by rounding'],
    ['estimate_sums_diffs', 'I Can estimate sums and differences'],
    ['estimate_products', 'I Can estimate a product by rounding'],
    ['estimate_quotient', 'I Can estimate a quotient'],
];
for (const [id, iCan] of EST) {
    const main = {
        iCan,
        // The place is printed (§12, owner Q10): the key is definite only when it is.
        // Each instruction says what the key does (round-3): the product rounds only the bigger
        // number, the quotient changes the dividend to a compatible number (it does not round).
        instructionKey: id === 'estimate_quotient' ? 'estimate-compatible' : id === 'estimate_products' ? 'estimate-product' : 'estimate-place',
        ...(id === 'estimate_quotient' ? {} : { instructionVars: (q) => ({ place: f(pvOf(q).place || 10) }) }),
        steps: id === 'estimate_quotient'
            ? ['Find a number near the first number that the divisor goes into.', 'Write the easy numbers in the boxes.', 'Divide the easy numbers. Write the estimate.']
            : id === 'estimate_products'
                ? ['Round the bigger number to the place shown.', 'Keep the one-digit number. Write both in the boxes.', 'Multiply the easy numbers. Write the estimate.']
                : ['Round each number to the place shown.', 'Write the rounded numbers in the boxes.', 'Work out the rounded problem.'],
        say: 'About __ is about __.',
        sayValues: (q) => { const p = pvOf(q); const r = arr(p.rounded).map(Number); return p.est !== undefined ? [`${f(r[0])} ${{ '+': 'plus', '−': 'minus', '×': 'times', '÷': 'divided by' }[p.op]} ${f(r[1])}`, f(p.est)] : null; },
    };
    registerSkill(`number_sense:${id}`, {
        strings: stringsBy((q) => (pvOf(q).task === 'closest' ? EST_CLOSEST : pvOf(q).task === 'reasonable' ? EST_REASONABLE : null), main),
        misconceptions: ['M-G1', 'M-G2', 'M-G3', 'M-G4', 'M-R1'],
        screenHelp: estimateScreen,
        workedSteps: estimateSteps,
        wrongAnswer: estimateWrong,
    });
}

/** The ids this file registers (the P9 family's providers). */
export const PV_PROVIDER_IDS = Object.freeze([
    'placevalue:identify', 'placevalue:value', 'placevalue:expand', 'placevalue:combine', 'placevalue:unit_form',
    'placevalue:more_less_10', 'placevalue:more_less_100', 'placevalue:place_value_disks', 'placevalue:pv_disks_build',
    'placevalue:pv_digit_drag', 'placevalue:place_value_10x', 'placevalue:number_word_names', 'placevalue:compare',
    'placevalue:order_least_to_greatest', 'placevalue:order_greatest_to_least',
    'number_sense:rounding_visual', 'number_sense:between_tens', 'number_sense:place_on_number_line', 'number_sense:rounding_table',
    ...['nearest_10', 'nearest_100', 'nearest_1000', 'nearest_10000', 'nearest_100000', 'nearest_million'].map((s) => `number_sense:${s}`),
    ...SORTS.map(([s]) => `number_sense:${s}`),
    ...Object.keys(RNL_SIZE).map((s) => `number_sense:${s}`),
    ...EST.map(([s]) => `number_sense:${s}`),
]);

/* =============================================================================== number names */
// composing:number_word_form (detailed lesson 1, 2026-10-16): words to numeral, numeral to words.
// The item's own description is `q.pv` {kind: 'words', n, words, way}. The wrong answers are the
// lesson's misconceptions: the 0 place dropped (305 -> 35), the parts written side by side
// (305 -> 3005), teen / ty swapped (213 -> 230).
const WORDS_TO_NUMBER = { iCan: 'I Can write a number from its name', instructionKey: 'standard-form',
    steps: ['Read the hundreds word.', 'Read the last words as one number.', 'No tens or ones word? Write\u00a00.', 'Write the digits.'],   // ("Write 0." kept on one line: critic live1 r2 minor, "Write / 0." at L)
    say: '__ is __.', sayValues: (q) => { const p = pvOf(q); return p.n ? [p.words, p.n] : null; } };
const NUMBER_TO_WORDS = { iCan: 'I Can write a number in words', instructionKey: 'number-words',
    // (lf-placevalue critic live1 N2: "Say the hundreds: three hundred." - a literal from one example - printed over 53, 26, 99;
    // each kind of number has its own Steps below, and none names a number)
    steps: ['Say the hundreds word.', 'Say the last two digits as one number.', 'Write the words.'],
    say: '__ is __.', sayValues: (q) => { const p = pvOf(q); return p.n ? [p.n, p.words] : null; } };
// (critic nwf r1 opener / scripted-model C2: "Read the hundreds word." beside "eleven" - a name under 100 has no hundreds word;
// its steps read the tens word, then the ones word)
const WORDS_TO_NUMBER_2 = Object.assign({}, WORDS_TO_NUMBER, { steps: ['Read the tens word.', 'Read the ones word.', 'Write the digits.'] });
// (lf-roles critic r8b D4: "eleven" sat on a Guided page whose Steps read "the tens word, the ones word" - a teen, a tens word
// alone ("forty") and a one-word name are each their own kind of problem, with Steps that fit them. Their own Steps also make
// them their own kind to every role that sets a Model / Steps over items (compose.js stepsKindOf): PT 2.3, GUIDED-ONE-KIND.)
// (round-cap r3, critic live1 r2 N3 / N6: the teen Steps "Find the ones in the word." were dealt over ELEVEN and TWELVE, which
// have no ones word - a pupil who follows the Steps cannot read them. 11 and 12 are their OWN kind, with Steps that name them:
// they are learnt as whole words, and the "1 ten and the ones" Steps teach 13-19 truly only when the irregular two are not in
// the set (CLAUDE.md "teen numbers shouldn't include 11/12"). Rewriting the teen Steps to fit 11-19 would make them say "learn
// the word" for all seven, and drop the one regularity 13-19 have. 0 and one to ten are one kind: each is one word of its own -
// "ten" is a single word to learn, not a tens word with 0 ones.)
// Each kind also carries the lesson's `remember` (a one-line concept) and the answer-slot `lessonRule`: the lesson role prints them
// in place of its routine's own where the routine asks (`ruleFromItems`), so a Rule / Remember line names only what the page
// deals (critic live1 r2 N6: "Every box gets a digit." over words on a line, "the hundreds" over two-digit numbers).
const WORDS_TO_NUMBER_TEEN = Object.assign({}, WORDS_TO_NUMBER, { steps: ['Thirteen to nineteen: 1 ten.', 'Find the ones in the word.', 'Write 1, then the ones.'], remember: 'A teen word is 1 ten and some ones.' });
const WORDS_TO_NUMBER_11_12 = Object.assign({}, WORDS_TO_NUMBER, { steps: ['Eleven and twelve: 1 ten.', 'Eleven: 1 one. Twelve: 2 ones.', 'Write 1, then the ones.'], remember: 'Eleven and twelve are special words: learn them.' });
const WORDS_TO_NUMBER_TENS = Object.assign({}, WORDS_TO_NUMBER, { steps: ['Read the tens word.', 'No ones word? Write 0 ones.', 'Write the digits.'], remember: 'A tens word alone has 0 ones.' });
const WORDS_TO_NUMBER_1 = Object.assign({}, WORDS_TO_NUMBER, { steps: ['Read the word.', 'Write its number.'], remember: 'Zero to ten: each number has its own word.' });
WORDS_TO_NUMBER_2.remember = 'Read the tens word, then the ones word.';
WORDS_TO_NUMBER.remember = 'A number name says the hundreds, then the rest.';
/** The kind of a number name: 0-10 one word each, 11 / 12, 13-19, a tens word alone, two words (tens and ones), 100 and up. */
export const wordsKind = (n) => (n <= 10 ? 'one-word' : n <= 12 ? 'teen-irregular' : n < 20 ? 'teen' : n < 100 && n % 10 === 0 ? 'decade' : n < 100 ? 'two-word' : n < 1000 ? 'hundreds' : 'thousand');
const WORDS_STRINGS = { 'one-word': WORDS_TO_NUMBER_1, 'teen-irregular': WORDS_TO_NUMBER_11_12, teen: WORDS_TO_NUMBER_TEEN, decade: WORDS_TO_NUMBER_TENS, 'two-word': WORDS_TO_NUMBER_2 };
// numeral to words, one string set a kind (critic live1 N2: the hundreds Steps over two-digit numbers)
const TO_WORDS_STRINGS = {
    'one-word': Object.assign({}, NUMBER_TO_WORDS, { steps: ['Say the number.', 'Write its word.'], remember: 'Zero to ten: each number has its own word.' }),
    'teen-irregular': Object.assign({}, NUMBER_TO_WORDS, { steps: ['Eleven and twelve: say the word.', 'Write the word.'], remember: 'Eleven and twelve are special words: learn them.' }),
    teen: Object.assign({}, NUMBER_TO_WORDS, { steps: ['Thirteen to nineteen: one word.', 'Write the teen word.'], remember: 'Thirteen to nineteen end in teen.' }),
    decade: Object.assign({}, NUMBER_TO_WORDS, { steps: ['Say the tens word.', 'No ones? Write the tens word alone.'], remember: 'A tens number is one word.' }),
    'two-word': Object.assign({}, NUMBER_TO_WORDS, { steps: ['Say the tens word.', 'Say the ones word.', 'Write them with a dash.'], remember: 'Write the tens word, a dash, then the ones word.' }),
};
NUMBER_TO_WORDS.remember = 'Say the hundreds, then the rest.';
// (critic live2 N9: 1,000 shared the hundreds Steps, so the shared kind rule let a band-1000 Guided page deal "one thousand" under
// a hundreds Model, its hint '"one thousand hundred": ___ in the hundreds.'. 1,000 is its own kind, with Steps of its own)
const WORDS_TO_NUMBER_1000 = Object.assign({}, WORDS_TO_NUMBER, { steps: ['Read the thousands word.', 'No hundreds, tens or ones words? Write 0, 0, 0.', 'Write the digits.'], remember: 'One thousand is 10 hundreds.' });
const NUMBER_TO_WORDS_1000 = Object.assign({}, NUMBER_TO_WORDS, { steps: ['Say the thousands word.', 'No hundreds, tens or ones? Write the thousands word alone.'], remember: 'One thousand is 10 hundreds.' });
// (critic live1 N3: "numbers to 20" numeral to words once printed ONE Steps set over every name 0-20; round-cap r3 deals those
// names by kind too - the Model's worked steps ("16: 1 ten, 6 ones.") never fit a Guided 3 - so the band takes the kinds' Steps)
const WORDS_RULED = new Map();   // (one def a kind and slot shape: stringsBy caches its strings by the def)
/** The strings of one number-name item: its kind's Steps and Remember line, and the boxes' Rule where it has boxes. */
function wordsStringsOf(q) {
    const p = pvOf(q);
    const n = Number(p.n);
    const hto = !!(q && q.cell && q.cell.payload && q.cell.payload.slot === 'hto');
    const base = p.way === 'to_words' ? (n < 100 ? TO_WORDS_STRINGS[wordsKind(n)] : n >= 1000 ? NUMBER_TO_WORDS_1000 : NUMBER_TO_WORDS)
        : n < 100 ? WORDS_STRINGS[wordsKind(n)] : n >= 1000 ? WORDS_TO_NUMBER_1000 : WORDS_TO_NUMBER;
    if (!base) return null;
    const boxed = hto && p.way !== 'to_words';
    if (!WORDS_RULED.has(base)) WORDS_RULED.set(base, [Object.assign({}, base, { lessonRule: '' }), Object.assign({}, base, { lessonRule: 'Every box gets a digit.' })]);
    return WORDS_RULED.get(base)[boxed ? 1 : 0];
}
const swapTeen = (n) => { const t = Math.floor(n / 10) % 10, o = n % 10; return t === 1 && o > 2 ? n - 10 - o + o * 10 : null; };

/** Every named wrong answer of a words-to-numeral item (`fits`: in H T O boxes, the claim has the boxes' digit count). */
function wordsWrongs(q) {
    const p = pvOf(q);
    const n = num(p.n);
    if (!Number.isFinite(n) || p.way === 'to_words') return [];
    const h = Math.floor(n / 100), r = n % 100;
    const c = [];
    if (h && (Math.floor(n / 10) % 10 === 0 || n % 10 === 0)) c.push({ value: Number(String(n).replace(/0/g, '')) || h, misconception: 'M-Z1', explain: 'Left out the 0 place.' });
    if (h) c.push({ value: Number(`${h * 100}${r || ''}`), misconception: 'M-V9', explain: 'Wrote the hundred and the rest side by side.' });
    const s = swapTeen(n); if (s) c.push({ value: s, misconception: 'M-L3', explain: 'Heard the teen as a ty word.' });
    // (critic nwf r1 N1: a 2-digit name had no wrong answer, so True or False? was all True and Reason It one item a page:
    // "forty-one" written as the parts side by side, 401 (M-V9), or with the digits swapped, 14)
    if (!h && r >= 20 && r % 10) { c.push({ value: Number(`${Math.floor(r / 10) * 10}${r % 10}`), misconception: 'M-V9', explain: 'Wrote the ty word and the one side by side.' });
        c.push({ value: (r % 10) * 10 + Math.floor(r / 10), misconception: 'M-L3', explain: 'Wrote the digits the other way round.' }); }
    if (!h && r >= 20 && !(r % 10)) c.push({ value: r / 10, misconception: 'M-Z1', explain: 'Left out the 0 in the ones.' });
    // (critic nwf r1 N2: in the H T O boxes a claim is written one digit a box, so it has the boxes' own digit count - 3005
    // cannot be written in three boxes. The box errors: the ones digit put in the empty tens box (305 -> 350), the tens and
    // ones the other way round (452 -> 425).)
    const hto = !!(q && q.cell && q.cell.payload && q.cell.payload.slot === 'hto');
    if (hto) {
        const t = Math.floor(r / 10), o = r % 10;
        if (h && !t && o) c.push({ value: h * 100 + o * 10, misconception: 'M-Z1', explain: 'Put the ones digit in the tens box.' });
        if (h && t > 1 && o && t !== o) c.push({ value: h * 100 + o * 10 + t, misconception: 'M-L3', explain: 'Wrote the tens and ones the other way round.' });
        return c.filter((x) => x.value !== n).map((x) => Object.assign(x, { fits: String(x.value).length === String(n).length }));
    }
    return c.filter((x) => x.value !== n);
}

registerSkill('composing:number_word_form', {
    strings: stringsBy(wordsStringsOf, WORDS_TO_NUMBER),
    misconceptions: ['M-Z1', 'M-V9', 'M-L3'],
    workedSteps: (q) => {
        const p = pvOf(q);
        const n = num(p.n);
        if (!Number.isFinite(n)) return [];
        const h = Math.floor(n / 100), r = n % 100;
        if (p.way === 'to_words') {
            // (critic live1 N2: "26: the no is in the hundreds place." - a template filled with 'no'. The first step names the
            // number's places from its digits only - it holds no word of the answer, so it is the Guided hint as it stands)
            const t = Math.floor(r / 10), o = r % 10;
            const pl = (k, one, many) => `${k} ${k === 1 ? one : many}`;
            // (critic live1 r2 minor: "3: 3 ones." taught nothing over a one-word name; 0-10 are one word each - say it first)
            if (!h) return clampSteps([step(n <= 10 ? `Say ${f(n)} out loud.` : `${f(n)}: ${pl(t, 'ten', 'tens')}, ${pl(o, 'one', 'ones')}.`),
                step(`So ${f(n)} is ${p.words}.`, [{ slot: 'answer', value: String(p.words) }])]);
            if (n === 1000) return clampSteps([step(`${f(n)}: 1 thousand, no hundreds, tens or ones.`), step(`So ${f(n)} is ${p.words}.`, [{ slot: 'answer', value: String(p.words) }])]);
            return clampSteps([step(`${f(n)}: ${pl(h, 'hundred', 'hundreds')}, then ${r ? `the rest, ${r}` : 'no tens or ones'}.`),
                step(`So ${f(n)} is ${p.words}.`, [{ slot: 'answer', value: String(p.words) }])]);
        }
        // H T O boxes (option answerSlot, the chart's words panels): each step writes its boxes. (No "Read it: 403." step: it
        // wrote nothing, so the lesson's model drew it as a bare full-width row, 64 % beside its text - ws-empty-band EB-SIDE;
        // the Say band reads the number back.)
        if (q && q.cell && q.cell.payload && q.cell.payload.slot === 'hto') {
            if (n === 1000) return clampSteps([step('"one thousand": 1 in the Th box.', [{ slot: 'pv-0', value: '1' }]),
                step('No hundreds, tens or ones words: write 0, 0, 0.', [{ slot: 'pv-1', value: '0' }, { slot: 'pv-2', value: '0' }, { slot: 'pv-3', value: '0' }])]);
            const t = Math.floor(r / 10), o = r % 10;
            // (a number under 100 has T O boxes only: its steps write the tens box, then the ones box)
            if (!h) return clampSteps([step(n >= 10 ? `"${p.words}": ${t} ten${t === 1 ? '' : 's'}, ${o} one${o === 1 ? '' : 's'}.` : `"${p.words}": ${o} one${o === 1 ? '' : 's'}.`, n >= 10 ? [{ slot: 'pv-0', value: String(t) }, { slot: 'pv-1', value: String(o) }] : [{ slot: 'pv-0', value: String(o) }])]);
            const rest = String(p.words).split(' hundred')[1] ? String(p.words).split(' hundred')[1].trim() : '';
            const two = !r ? 'No tens or ones words: write 0 tens, 0 ones.'
                : r < 10 ? `"${rest}": no tens word, so 0 tens, ${o} one${o === 1 ? '' : 's'}.`
                    : `"${rest}": ${t} ten${t === 1 ? '' : 's'}, ${o} one${o === 1 ? '' : 's'}.`;
            return clampSteps([step(`"${String(p.words).split(' hundred')[0]} hundred": ${h} in the H box.`, [{ slot: 'pv-0', value: String(h) }]),
                step(two, [{ slot: 'pv-1', value: String(t) }, { slot: 'pv-2', value: String(o) }])]);
        }
        // (critic nwf r1 N3: a name under 100 has no hundreds word - "thirty-five hundred: 0 in the hundreds" was false)
        // (critic live1 nit: a one-word name under ten is its ones alone - "seven": 7 ones - as its Steps read it)
        if (!h && r < 10) return clampSteps([step(`"${p.words}": ${r} one${r === 1 ? '' : 's'}.`), step(`Write ${f(n)}.`, [{ slot: 'answer', value: String(n) }])]);
        if (!h) return clampSteps([step(`"${p.words}": ${Math.floor(r / 10)} ten${Math.floor(r / 10) === 1 ? '' : 's'}, ${r % 10} one${r % 10 === 1 ? '' : 's'}.`),
            step(`Write ${f(n)}.`, [{ slot: 'answer', value: String(n) }])]);
        // (critic live2 N9: "one thousand" was read as a hundreds name - '"one thousand hundred": 10 in the hundreds.')
        if (n === 1000) return clampSteps([step('"one thousand": 1 thousand.'), step('No hundreds, tens or ones words: 0 hundreds 0 tens 0 ones.'), step('Write 1000.', [{ slot: 'answer', value: '1000' }])]);
        return clampSteps([step(`"${String(p.words).split(' hundred')[0]} hundred": ${h} in the hundreds.`), step(r ? `The rest is ${r}: ${Math.floor(r / 10)} ten${Math.floor(r / 10) === 1 ? '' : 's'} ${r % 10} one${r % 10 === 1 ? '' : 's'}.` : 'No tens or ones words: 0 tens 0 ones.'),
            step(`Write ${f(n)}.`, [{ slot: 'answer', value: String(n) }])]);
    },
    wrongAnswer: (q) => {
        // (a claim in the H T O boxes is written one digit a box: only a wrong answer with the boxes' digit count, critic nwf r1 N2)
        const hto = !!(q && q.cell && q.cell.payload && q.cell.payload.slot === 'hto');
        return choose(q, wordsWrongs(q).filter((x) => !hto || x.fits !== false));
    },
    // (every misconception's form, the box-unfit ones too: the detailed lesson quotes "3005 for 305" in its mistake rows)
    wrongAnswers: (q) => wordsWrongs(q).map((x) => ({ value: x.value, display: String(x.value), misconception: x.misconception, explain: x.explain })),
});

/* =============================================================================== strategy facts: screen help only */
// HINT-NO-BLANK r3 (lf-placevalue owns number_sense): make_a_ten, doubles_near_doubles (and its preset near_doubles) and
// compensation have no kit provider (P4 strategy ids, see the head of this file); their hint stated the answer ("... = 10 + 4
// = 14"). These registrations carry ONLY screenHelp - the on-screen hint, steps and Say line - so print is unchanged
// (getProvider fills every other member from the default adapters, as before).
const factOf = (q) => {
    const m = /(\d+)\s*([+\-−])\s*(\d+)/.exec(String((q && q.text) || '').replace(/<[^>]*>/g, ' '));
    return m ? { a: Number(m[1]), op: m[2] === '+' ? '+' : '-', b: Number(m[3]) } : null;
};
registerSkill('number_sense:make_a_ten', {
    screenHelp: (q) => {
        const x = factOf(q);
        if (!x || x.op !== '+' || x.a >= 10) return null;
        const c = 10 - x.a, r = x.b - c;
        if (q.answerType === 'multiple-choice') {
            return { steps: [`${x.a} needs how many more to make 10?`, `Split ${x.b} into that many and the rest.`, `Find the choice that starts ${x.a} + that number.`],
                say: `${x.a} plus ${x.b} is the same as ___.`, hint: `${x.a} needs some more to make 10. Split ${x.b} into that many and the rest.` };
        }
        if (r <= 0) return null;
        return { steps: [`Start with ${x.a}. ${x.a} + ${c} = 10.`, `Take ${c} from ${x.b}: ${x.b} − ${c} = ${r}.`, `Now add 10 + ${r}.`],
            say: `${x.a} plus ${x.b} equals ___.`, hint: `Make 10 first: ${x.a} + ${c} = 10. Then add what is left of ${x.b}.` };
    },
});
registerSkill('number_sense:doubles_near_doubles', {
    screenHelp: (q) => {
        const x = factOf(q);
        if (!x || x.op !== '+') return null;
        const { a, b } = x;
        const say = `${a} plus ${b} equals ___.`;
        if (a === b) {
            return { steps: [`${a} + ${a} is a double: two groups of ${a}.`, `Count on ${a} more from ${a}.`, 'Now write the sum.'], say,
                hint: `${a} + ${a} means two groups of ${a}. Count on ${a} more from ${a}.` };
        }
        if (Math.abs(a - b) !== 1) return null;
        const d = 2 * a;
        return b > a
            ? { steps: [`Think of a double: ${a} + ${a} = ${d}.`, `${b} is 1 more than ${a}.`, `Now add 1 more to ${d}.`], say, hint: `Think: ${a} + ${a} = ${d}, then add 1 more.` }
            : { steps: [`Think of a double: ${a} + ${a} = ${d}.`, `${b} is 1 less than ${a}.`, `Now take 1 away from ${d}.`], say, hint: `Think: ${a} + ${a} = ${d}, then take 1 away.` };
    },
});
registerSkill('number_sense:compensation', {
    screenHelp: (q) => {
        const x = factOf(q);
        if (!x) return null;
        if (x.op === '+') {
            const T = Math.ceil(x.a / 10) * 10, d = T - x.a, adj = x.b - d;
            if (d <= 0 || adj < 0) return null;
            return { steps: [`${x.a} is close to ${T}: ${x.a} + ${d} = ${T}.`, `Take ${d} from ${x.b}: ${x.b} − ${d} = ${adj}.`, `Now add ${T} + ${adj}.`],
                say: `${x.a} plus ${x.b} equals ___.`, hint: `Make ${x.a} into ${T}: add ${d}. Take ${d} from ${x.b}. Then add.` };
        }
        const T = Math.ceil(x.b / 10) * 10, d = T - x.b, adj = x.a - T;
        if (d <= 0 || adj < 0) return null;
        return { steps: [`${x.b} is close to ${T}: ${x.b} + ${d} = ${T}.`, `Take away ${T} instead: ${x.a} − ${T} = ${adj}.`, `You took away ${d} too many. Now add ${d} back to ${adj}.`],
            say: `${x.a} minus ${x.b} equals ___.`, hint: `Take away ${T} instead of ${x.b}. Then add back the ${d} extra you took away.` };
    },
});

/* ------------------------------------------------- HINT-NO-BLANK r3: screen-only help of the family's other skills */
// The printed steps of these skills write the answer in more than their last sentence, so the help is chosen from here
// (support-ladder.js workedStepsFor, lead ruling r3): the route on THIS item's numbers, the answer left to the pupil.
const PLACE_ZEROS = ['no zeros', 'one zero', 'two zeros', 'three zeros', 'four zeros', 'five zeros', 'six zeros'];
function nearestScreen(q) {
    const p = pvOf(q);
    if (p.kind !== 'round' || !Number.isInteger(p.n) || !(p.place >= 10) || !PLACE_WORD[p.place]) return null;
    const N = f(p.n), P = f(p.place);
    return {
        steps: [`Find the ${PLACE_WORD[p.place]} digit of ${N}.`, `Look at the digit just after it: ${digitAt(p.n, p.place / 10)}.`,
            'Five or more: round up. Four or less: round down. Now write the rounded number.'],
        say: `${N} rounded to the nearest ${P} is ___.`,
    };
}
function sortScreen(q) {
    const p = pvOf(q);
    const bins = arr(p.bins).map(Number);
    if (p.kind !== 'sort' || bins.length < 2 || !Number.isFinite(p.place)) return null;
    const lo = bins[0], hi = bins[1], half = lo + (hi - lo) / 2;
    const h = (x) => f(Math.round(x * 1000) / 1000);
    return {
        steps: [`Halfway between ${h(lo)} and ${h(hi)} is ${h(half)}.`, `Less than ${h(half)}: it rounds down. ${h(half)} or more: it rounds up.`,
            'Drag each number to the column it rounds to.'],
    };
}
function estimateScreen(q) {
    const p = pvOf(q);
    if (p.kind !== 'estimate' || p.task !== 'compute' || !['+', '−'].includes(p.op) || !Number.isFinite(p.a) || !Number.isFinite(p.b) || !(p.place >= 10)) return null;
    const P = f(p.place), A = f(p.a), B = f(p.b);
    return {
        steps: [`Round ${A} to the nearest ${P}.`, `Round ${B} to the nearest ${P}.`, `Now ${p.op === '+' ? 'add' : 'subtract'} the two rounded numbers.`],
        say: `${A} ${p.op === '+' ? 'plus' : 'minus'} ${B} is about ___.`,
    };
}
function tableScreen(q) {
    const p = pvOf(q);
    const rows = arr(p.rows).map(Number);
    if (p.kind !== 'table' || !rows.length) return null;
    return {
        steps: [`Start from ${f(rows[0])} in the first row, and from the row's own number every time.`,
            'Find the place you round to. Look at the digit just after it.',
            'Five or more: round up. Four or less: round down. Write each answer in its box.'],
    };
}
function combineScreen(q) {
    const p = pvOf(q);
    const parts = arr(p.parts).map(Number).filter((x) => Number.isFinite(x) && x > 0);
    if (p.kind !== 'combine' || parts.length < 2) return null;
    const words = parts.map((x) => PLACE_WORD[10 ** (String(x).length - 1)]);
    if (words.some((w) => !w)) return null;
    return {
        steps: [`Find the place of each part: ${parts.map((x, i) => `${f(x)} is ${words[i]}`).join(', ')}.`, 'A place with no part gets a 0.',
            'Write the digits in order, the biggest place first.'],
        say: `${parts.map(f).join(' plus ')} is ___.`,
    };
}
function wordNameScreen(q) {
    const n = wordNameN(q);
    if (!Number.isInteger(n) || n < 1000) return null;
    return {
        steps: [`Find the comma${n >= 1e6 ? 's' : ''} in ${f(n)}.`,
            n >= 1e6 ? 'Read each group before a comma, then say its name: million, then thousand.' : 'Read the group before the comma, then say "thousand".',
            'Read the last group. Circle the choice with the same words.'],
    };
}
function orderScreen(q) {
    const p = pvOf(q);
    const ns = arr(p.nums).map(Number).filter(Number.isFinite);
    if (p.kind !== 'order' || ns.length < 2) return null;
    const up = p.dir !== 'desc';
    // (never the numbers themselves: each one is an element of the answer list - their first digits, which the pupil reads off)
    const lens = new Set(ns.map((x) => String(Math.trunc(Math.abs(x))).length));
    const firsts = ns.map((x) => String(Math.trunc(Math.abs(x)))[0]);
    const tie = new Set(firsts).size < firsts.length;
    const word = up ? 'least' : 'greatest';
    return {
        steps: [lens.size > 1 ? 'Count the digits of each number. More digits is bigger.' : `Look at the first digit of each number: ${firsts.slice(0, -1).join(', ')} and ${firsts[firsts.length - 1]}.`,
            tie ? 'Two first digits are the same: compare the next digit.' : `The ${up ? 'smallest' : 'biggest'} first digit is the ${word} number.`,
            `Write the ${word} number first, then the next one.`],
    };
}
function x10Screen(q) {
    const p = pvOf(q);
    const zeros = Number.isFinite(p.power) ? String(p.power).length - 1 : 0;
    if (p.kind !== 'x10' || !Number.isFinite(p.n) || !/^10+$/.test(String(p.power)) || !PLACE_ZEROS[zeros]) return null;
    const times = p.op === 'x' || p.op === '×';
    return {
        steps: [`${f(p.power)} has ${PLACE_ZEROS[zeros]}.`, `${times ? 'Times' : 'Divide'}: each digit moves ${zeros === 1 ? 'one place' : `${PLACE_ZEROS[zeros].replace(/ zeros?$/, '')} places`} to the ${times ? 'left' : 'right'}.`,
            // (the page's own third step: a missing 0 is marked wrong on the chart, so the help names it)
            !times && p.digits ? x10Zero(p) : `Write ${f(p.n)} with its digits moved.${times ? ' Fill the empty places with 0.' : ''}`],
        say: `${f(p.n)} ${times ? 'times' : 'divided by'} ${f(p.power)} equals ___.`,
    };
}
