// js/modules/sheet/providers/k2.js
// Skill providers for Counting & Cardinality (counting, comparing, composing):
//   count_objects, number_seq_fill, compare_groups, number_bonds, base10_build (+ _hundreds),
//   hundreds_chart_fill, ten_frame_build (+ _teen).
//
// These are the youngest pupils. Every step is one action they can do with a finger or a
// pencil. "Touch each one. Count." belongs to count_objects ONLY: the re-grade of 2026-09-25
// found it on number sequences, which count ON by a step and touch nothing.

import { registerSkill } from '../contract.js';
import { num, arr, obj, countList, digitsOf, chooseWrong, strings, step, clampSteps, itemHash } from './util.js';

/* ========================================================================= count_objects */

registerSkill('counting:count_objects', {
    // S2: the supports this skill can draw (touch dots, cues, panes); the Support control offers these.
    supports: Object.freeze(['steps']),
    strings: strings({
        iCan: 'I Can count objects to 20',
        instructionKey: 'count-write',
        steps: ['Touch each one.', 'Say one number for each one you touch.', 'The last number you say is how many.', 'Write the number.'],
        say: 'I count __.',
    }),
    misconceptions: ['counted-twice', 'skipped-one', 'reversed-teen'],
    workedSteps: (q) => {
        const n = num(q.ans);
        if (!Number.isFinite(n)) return [];
        const thing = (/How many (\w+)/i.exec(String(q.text || '')) || [])[1] || 'objects';
        return [
            step(`Touch each one of the ${thing}.`),
            step(`Count: ${countList(1, n, 1, 10)}.`),
            step(`The last number is ${n}.`),
            step(`Write ${n}.`, [{ slot: 'answer', value: String(n) }]),
        ];
    },
    wrongAnswer: (q) => {
        const n = num(q.ans);
        if (!Number.isFinite(n)) return null;
        const c = [];
        if (n >= 13 && n <= 19) c.push({ value: num(String(n).split('').reverse().join('')), misconception: 'reversed-teen', explain: `Wrote the digits of ${n} the wrong way round.` });
        c.push({ value: n + 1, misconception: 'counted-twice', explain: 'Touched one object two times.' });
        c.push({ value: n - 1, misconception: 'skipped-one', explain: 'Missed one object.' });
        return chooseWrong(q, c);
    },
});

/* ======================================================================= number_seq_fill */

function sequence(q) {
    const g = obj(q.gridFill);
    if (!g || !Array.isArray(g.cells)) return null;
    const cells = g.cells.slice().sort((x, y) => (x.row - y.row) || (x.col - y.col)).map((c) => ({ value: num(c.value), blank: !!c.blank }));
    const m = /Count (?:by|back by) (\d+)/i.exec(String(q.text || ''));
    let by = m ? num(m[1]) : NaN;
    if (!Number.isFinite(by) && cells.length > 1) by = Math.abs(cells[1].value - cells[0].value);
    const dir = cells.length > 1 && cells[1].value < cells[0].value ? -1 : 1;
    const blanks = cells.map((c, i) => (c.blank ? i : -1)).filter((i) => i >= 0);
    return { cells, by, dir, blanks };
}

registerSkill('counting:number_seq_fill', {
    strings: strings({
        iCan: 'I Can count by a number to fill in missing numbers',
        instructionKey: 'skip-count',
        instructionVars: (q) => { const s = sequence(q); return { n: s ? s.by : '' }; },
        steps: [
            'Read two numbers that are next to each other.',
            'Find the jump from one to the next.',
            'Add the same jump to find each missing number.',
            'Check: every jump is the same.',
        ],
        say: 'I count by __.',
        sayValues: (q) => { const s = sequence(q); return s ? [s.by] : null; },
    }),
    misconceptions: ['counted-by-one', 'wrong-jump', 'copied-neighbour'],
    workedSteps: (q) => {
        const s = sequence(q);
        if (!s || !s.blanks.length) return [];
        const sign = s.dir > 0 ? '+' : '−';
        const out = [step(`The numbers go ${s.dir > 0 ? 'up' : 'down'} by ${s.by} each time.`)];
        s.blanks.slice(0, 3).forEach((i, k) => {
            const prev = i > 0 ? s.cells[i - 1].value : s.cells[i].value - s.dir * s.by;
            out.push(step(`${prev} ${sign} ${s.by} = ${s.cells[i].value}.`, [{ slot: `blank${k}`, value: String(s.cells[i].value) }]));
        });
        out.push(step(`Check: every jump is ${s.by}. Write the numbers.`,
            s.blanks.map((i, k) => ({ slot: `blank${k}`, value: String(s.cells[i].value) }))));
        return clampSteps(out);
    },
    wrongAnswer: (q) => {
        const s = sequence(q);
        if (!s || !s.blanks.length) return null;
        const answers = s.blanks.map((i) => s.cells[i].value);
        // The first blank that has a number BEFORE it: the pupil counts on from that number.
        let k = s.blanks.findIndex((i) => i > 0);
        const fromNext = k < 0;
        if (fromNext) k = 0;
        const i0 = s.blanks[k];
        const shape = (v) => (Array.isArray(q.ans) ? v : (typeof q.ans === 'string' && q.ans.trim().startsWith('[') ? JSON.stringify(v) : v.join(', ')));
        const slot = `blank${k}`;
        const c = [];
        if (fromNext) {
            // Only the first box is empty: the pupil counts BACK from the number after it.
            const next = s.cells[1] ? s.cells[1].value : answers[0] + s.dir * s.by;
            if (s.by !== 1) {
                const v = answers.slice(); v[k] = next - s.dir;
                c.push({ value: shape(v), misconception: 'counted-by-one', slot, slots: { [slot]: String(v[k]) }, explain: `Counted back by 1, not by ${s.by}.` });
            }
            const v2 = answers.slice(); v2[k] = next;
            c.push({ value: shape(v2), misconception: 'copied-neighbour', slot, slots: { [slot]: String(v2[k]) }, explain: 'Copied the number next to the box.' });
        } else {
            const prev = s.cells[i0 - 1].value;
            if (s.by !== 1) {
                const v = answers.slice(); v[k] = prev + s.dir;
                c.push({ value: shape(v), misconception: 'counted-by-one', slot, slots: { [slot]: String(v[k]) }, explain: `Counted on by 1, not by ${s.by}.` });
            }
            const jump = s.by === 10 ? 1 : 10;
            const v2 = answers.slice(); v2[k] = prev + s.dir * jump;
            c.push({ value: shape(v2), misconception: 'wrong-jump', slot, slots: { [slot]: String(v2[k]) }, explain: `Jumped by ${jump}, not ${s.by}.` });
        }
        return chooseWrong(q, c);
    },
});

/* ======================================================================== compare_groups */

const OTHER = { a: 'B', b: 'A' };

registerSkill('comparing:compare_groups', {
    strings: strings({
        iCan: 'I Can compare two groups: more, fewer or the same',
        instructionKey: 'check-groups',
        steps: [
            'Draw a line from each one in A to one in B.',
            'Look for the ones with no partner.',
            'No one left over? The groups are the same.',
            'Check the box that matches.',
        ],
        say: 'Group __ has more. Group __ has fewer.',
        sayValues: (q) => {
            const ans = String(q.ans || '').trim();
            if (/^same$/i.test(ans)) return 'The groups are the same.';
            if (/^not the same$/i.test(ans)) return 'The groups are not the same.';
            const w = ans.toUpperCase().replace(/^GROUP\s*/, '');
            const o = OTHER[w.toLowerCase()];
            if (!o) return null;
            return /fewer/i.test(String(q._variant || q.text)) ? [o, w] : [w, o];
        },
    }),
    misconceptions: ['more-fewer-swapped', 'judged-by-size'],
    workedSteps: (q) => {
        const v = String(q._variant || (/fewer/i.test(q.text) ? 'fewer' : /more/i.test(q.text) ? 'more' : 'same'));
        const ans = String(q.ans || '');
        if (v === 'same') {
            const same = /^same$/i.test(ans.trim());
            return [
                step('Draw a line from each one in A to one in B.'),
                step(same ? 'Every one has a partner.' : 'Some are left with no partner.'),
                step(`Check ${same ? 'Same' : 'Not the same'}.`, [{ slot: 'choice', value: same ? 'Same' : 'Not the same' }]),
            ];
        }
        const winner = ans.toUpperCase().replace(/^GROUP\s*/, '');
        const loser = OTHER[winner.toLowerCase()] || '';
        return [
            step('Draw a line from each one in A to one in B.'),
            step(v === 'more' ? `Group ${winner} has some left over.` : `Group ${loser} has some left over.`),
            step(v === 'more' ? `Group ${winner} has more.` : `Group ${winner} has fewer.`),
            step(`Check Group ${winner}.`, [{ slot: 'choice', value: `Group ${winner}` }]),
        ];
    },
    wrongAnswer: (q) => {
        const ans = String(q.ans || '').trim();
        const v = String(q._variant || '');
        if (/^(not the same|same)$/i.test(ans)) {
            const flip = /^same$/i.test(ans) ? 'not the same' : 'same';
            return chooseWrong(q, [{ value: flip, misconception: 'judged-by-size', slot: 'choice', explain: 'Judged by how much space the groups take, not by matching.' }]);
        }
        const letter = ans.toUpperCase().replace(/^GROUP\s*/, '');
        const other = OTHER[letter.toLowerCase()];
        if (!other) return null;
        const value = /group/i.test(ans) ? `Group ${other}` : other;
        return chooseWrong(q, [{ value, misconception: 'more-fewer-swapped', slot: 'choice',
            explain: v === 'fewer' ? 'Chose the group with more, not fewer.' : 'Chose the group with fewer, not more.' }]);
    },
});

/* =========================================================================== number_bonds */

function bond(q) {
    const t = String(q.text || '').replace(/\s+/g, '');
    let m = /^(\d+)\+(\d+)=\?$/.exec(t);
    if (m) return { p1: num(m[1]), p2: num(m[2]), whole: num(m[1]) + num(m[2]), missing: 'whole' };
    m = /^\?\+(\d+)=(\d+)$/.exec(t);
    if (m) return { p1: num(m[2]) - num(m[1]), p2: num(m[1]), whole: num(m[2]), missing: 'part' };
    m = /^(\d+)\+\?=(\d+)$/.exec(t);
    if (m) return { p1: num(m[1]), p2: num(m[2]) - num(m[1]), whole: num(m[2]), missing: 'part' };
    return null;
}

registerSkill('composing:number_bonds', {
    strings: strings({
        iCan: 'I Can find the missing part or whole of a number bond',
        instructionKey: 'missing',
        steps: [
            'Look: is the whole or a part missing?',
            'Whole missing: put the two parts together.',
            'Part missing: take the part you know from the whole.',
            'Write the missing number.',
        ],
        say: '__ and __ make __.',
        sayValues: (q) => { const b = bond(q); return b ? [b.p1, b.p2, b.whole] : null; },
    }),
    misconceptions: ['added-for-part', 'subtracted-for-whole', 'wrote-whole', 'counted-start'],
    workedSteps: (q) => {
        const b = bond(q);
        if (!b) return [];
        if (b.missing === 'whole') {
            return [
                step(`The parts are ${b.p1} and ${b.p2}. The whole is missing.`),
                step(`Put them together: ${b.p1} + ${b.p2} = ${b.whole}.`),
                step(`Write ${b.whole} in the whole.`, [{ slot: 'answer', value: String(b.whole) }]),
            ];
        }
        const known = /^\?/.test(String(q.text).trim()) ? b.p2 : b.p1;
        const miss = b.whole - known;
        return [
            step(`The whole is ${b.whole}. One part is ${known}.`),
            step(`Take ${known} from ${b.whole}: ${b.whole} − ${known} = ${miss}.`),
            step(`Check: ${known} and ${miss} make ${b.whole}.`),
            step(`Write ${miss} in the part.`, [{ slot: 'answer', value: String(miss) }]),
        ];
    },
    wrongAnswer: (q) => {
        const b = bond(q);
        if (!b) return null;
        if (b.missing === 'whole') {
            return chooseWrong(q, [
                { value: Math.abs(b.p1 - b.p2), misconception: 'subtracted-for-whole', explain: 'Took one part from the other instead of putting them together.' },
                { value: b.whole - 1, misconception: 'counted-start', explain: 'Counted on one too few.' },
            ]);
        }
        const known = /^\?/.test(String(q.text).trim()) ? b.p2 : b.p1;
        return chooseWrong(q, [
            { value: b.whole + known, misconception: 'added-for-part', explain: 'Added the part to the whole instead of taking it away.' },
            { value: b.whole, misconception: 'wrote-whole', explain: 'Copied the whole into the part.' },
        ]);
    },
});

/* =========================================================================== base-10 build */

const PLACE_NAMES = { 100: 'hundreds', 10: 'tens', 1: 'ones' };
const PLACE_ONE = { 100: 'hundred', 10: 'ten', 1: 'one' };
const placeCount = (n, p) => `${n} ${n === 1 ? PLACE_ONE[p] : PLACE_NAMES[p]}`;

function blocks(q) {
    const n = num(q.target !== undefined ? q.target : q.ans);
    if (!Number.isFinite(n)) return null;
    let places = arr(q.places).map(num).filter((p) => PLACE_NAMES[p]);
    if (!places.length) places = n >= 100 ? [100, 10, 1] : [10, 1];
    const d = digitsOf(n);
    const count = {};
    for (const p of places) count[p] = p === places[0] ? Math.floor(n / p) : (d[Math.log10(p)] || 0);
    return { n, places, count };
}

function blockSteps(q) {
    const B = blocks(q);
    if (!B) return [];
    const out = [];
    for (const p of B.places) {
        const c = B.count[p];
        out.push(step(`Draw ${placeCount(c, p)}.`, [{ slot: PLACE_NAMES[p], value: String(c) }]));
    }
    const parts = B.places.map((p) => B.count[p] * p).filter(Boolean);
    const check = parts.length > 1 ? `${parts.join(' + ')} = ${B.n}` : String(B.n);
    out.push(step(`Count to check: ${check}.`, [{ slot: 'answer', value: String(B.n) }]));
    if (out.length < 3) out.unshift(step(`Read the number: ${B.n}.`));
    return out;
}

function blockWrong(q) {
    const B = blocks(q);
    if (!B) return null;
    const value = (cnt) => B.places.reduce((s, p) => s + (cnt[p] || 0) * p, 0);
    const slotsOf = (cnt) => Object.fromEntries(B.places.map((p) => [PLACE_NAMES[p], String(cnt[p] || 0)]));
    const c = [];
    const t = B.count[10] || 0;
    const o = B.count[1] || 0;
    if (t !== o) {
        const cnt = Object.assign({}, B.count, { 10: o, 1: t });
        c.push({ value: value(cnt), misconception: 'swapped-tens-ones', slot: 'tens', slots: slotsOf(cnt),
            explain: `Drew ${o} tens and ${t} ones: the digits swapped places.` });
    }
    if (B.places.includes(100) && (B.count[100] || 0) !== t) {
        const cnt = Object.assign({}, B.count, { 100: t, 10: B.count[100] });
        c.push({ value: value(cnt), misconception: 'swapped-hundreds-tens', slot: 'hundreds', slots: slotsOf(cnt),
            explain: 'Swapped the hundreds and the tens.' });
    }
    if (o > 0) {
        const cnt = Object.assign({}, B.count, { 1: 0 });
        c.push({ value: value(cnt), misconception: 'left-out-ones', slot: 'ones', slots: slotsOf(cnt), explain: 'Drew the tens but not the ones.' });
    }
    // Critic round 2: "tens drawn as ones" (57 as 12) cannot be SHOWN - the model of a value is
    // drawn canonically, so it printed as "1 ten 2 ones", which no pupil draws for 57. Only errors
    // whose drawing is the pupil's are offered: the swapped digits and the missing ones.
    return chooseWrong(q, c);
}

registerSkill('composing:base10_build', {
    strings: strings({
        iCan: 'I Can show a number with tens and ones',
        instructionKey: 'draw-blocks',
        steps: ['Read the tens digit. Draw that many tens.', 'Read the ones digit. Draw that many ones.', 'Count to check: tens first, then ones.'],
        say: '__ tens and __ ones is __.',
        sayValues: (q) => { const B = blocks(q); return B ? [B.count[10] || 0, B.count[1] || 0, B.n] : null; },
    }),
    misconceptions: ['swapped-tens-ones', 'left-out-ones'],
    workedSteps: blockSteps,
    wrongAnswer: blockWrong,
});

registerSkill('composing:base10_build_hundreds', {
    strings: strings({
        iCan: 'I Can show a number with hundreds, tens and ones',
        instructionKey: 'draw-blocks-100',
        steps: [
            'Read the hundreds digit. Draw that many hundreds.',
            'Read the tens digit. Draw that many tens.',
            'Read the ones digit. Draw that many ones.',
            'Count to check: hundreds, then tens, then ones.',
        ],
        say: '__ hundreds, __ tens and __ ones is __.',
        sayValues: (q) => { const B = blocks(q); return B ? [B.count[100] || 0, B.count[10] || 0, B.count[1] || 0, B.n] : null; },
    }),
    misconceptions: ['swapped-tens-ones', 'swapped-hundreds-tens', 'left-out-ones'],
    workedSteps: blockSteps,
    wrongAnswer: blockWrong,
});

/* ================================================== hundreds_chart_fill, number_chart_fill */

/** Every empty square of a chart window, in reading order (its `keyParts`, else the one answer). */
export function chartGaps(q) {
    const raw = Array.isArray(q && q.keyParts) && q.keyParts.length ? q.keyParts : String((q && q.ans) ?? '').split(/\s*,\s*/);
    return raw.map(num).filter(Number.isFinite);
}
/** The chart's last number: 120 for a window past row 9 (band 120), else 100 (number_chart_fill: its own). */
const chartTop = (q) => {
    const w = obj(q && q.chartWindow);
    const rows = w && Array.isArray(w.rows) ? w.rows.map(Number) : [];
    return rows.some((r) => r >= 10) ? Math.max(120, (Math.max(...rows) + 1) * 10) : 100;
};
/** "101", "101 and 104", "101, 104 and 107" (a list read aloud, chart_120 critic r1 F3). */
export const andList = (xs) => (xs.length <= 1 ? String(xs[0] ?? '') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
/** The Say line of a chart window, agreeing in number with its gaps (critic r1 F3: "The missing number is 101, 104."). */
export const chartSay = (q) => {
    const g = chartGaps(q);
    if (!g.length) return null;
    return g.length === 1 ? `The missing number is ${g[0]}.` : `The missing numbers are ${andList(g)}.`;
};
/** The UNFILLED Say frame of a chart window, one blank a gap (chart_120 critic r2 N3): "The missing numbers are __ and __.". */
export const chartSayFrame = (q) => {
    const g = chartGaps(q);
    return g.length > 1 ? `The missing numbers are ${andList(g.map(() => '__'))}.` : null;
};

/**
 * The worked steps of a chart window, reading only the numbers the WINDOW prints (2026-09-25:
 * a window of one row, the chart to 10, has no number above or below; a steps line naming one
 * pointed the pupil at a number that is not on the page).
 * EVERY gap is worked (chart_120 critic r1 F3, lead ruling 2026-11-13: a multi-gap window's steps ended "Write <first gap>."
 * and the second and third gaps were never named): one gap - the relation in two steps (the guided fade), then "Write t.";
 * two gaps - each gap's relation, then "Write t." in its own square (slot b<k>); three - each relation, then one Write; four
 * or more - one step a run of rows naming every gap it writes, then the check.
 */
function chartSteps(q) {
    const parts = chartGaps(q);
    if (!parts.length) return [];
    const win = obj(q.chartWindow);
    const gaps = new Set(parts);
    const shows = (n) => {
        if (gaps.has(n) || n < 1) return false;
        if (!win || !Array.isArray(win.rows) || !Array.isArray(win.cols)) return true;
        return win.rows.includes(Math.floor((n - 1) / 10)) && win.cols.includes((n - 1) % 10);
    };
    const relation = (t) => {
        const out = [];
        if ((t - 1) % 10 !== 0 && shows(t - 1)) out.push(`The number before is ${t - 1}. One more is ${t}.`);
        if (shows(t - 10)) out.push(`The number above is ${t - 10}. Ten more is ${t}.`);
        if (out.length < 2 && shows(t + 10)) out.push(`The number below is ${t + 10}. Ten less is ${t}.`);
        if (out.length < 2 && t % 10 !== 0 && shows(t + 1)) out.push(`The number after is ${t + 1}. One less is ${t}.`);
        return out;
    };
    if (parts.length === 1) {
        const t = parts[0];
        const out = relation(t).map((x) => step(x));
        // Guided fade (critic guided-r1): the first relation is two steps, the number to read and
        // then the result, so a first try's grey hint ("The number before is 66.") never holds it.
        if (out.length) {
            const m = out[0].text.match(/^(The number \w+ is \d+\.) (.*)$/);
            if (m) out.splice(0, 1, step(m[1]), step(m[2]));
        }
        out.push(step(`Write ${t}.`, [{ slot: 'answer', value: String(t) }]));
        return out;
    }
    const out = [];
    // (a short chart's lesson: one Step a square, in the Steps' own words, and every Step worked - critic short r1, page 1)
    if (q.chartMoves) {
        const top = Math.min(...parts.map((t) => Math.floor((t - 1) / 10)));
        const last = parts[parts.length - 1];
        // (a run along a row or every other square: look left at each; a run down a column: look up)
        if (q.chartMoves !== true) {
            const d = q.chartMoves === 'column' ? 10 : 1, head = d === 10 ? 'Look up. Add 10.' : 'Look left. Add 1.';
            return parts.map((t, k) => { const sum = `${t - d} + ${d} = ${t}`; return Object.assign(step(`${head} ${sum}.`, [{ slot: `b${k}`, value: String(t) }]), { head, sum }); });
        }
        return parts.map((t, k) => {
            const down = !shows(t - 1) || (t - 1) % 10 === (win ? Math.min(...win.cols) : -1);
            const [head, sum] = down && Math.floor((t - 1) / 10) === top ? ['Top row? Look down. Take away\u00a010.', `${t + 10} \u2212 10 = ${t}`]
                : t === last ? ['Look up. Add 10.', `${t - 10} + 10 = ${t}`] : ['Look left. Add 1.', `${t - 1} + 1 = ${t}`];
            return Object.assign(step(`${head} ${sum}.`, [{ slot: `b${k}`, value: String(t) }]), { head, sum });
        });
    }
    if (parts.length > 3) {
        // A bigger grid (three whole rows, the whole chart: 4 to 24 gaps). Each step works the gaps of one run of rows, in
        // reading order, at most 5 steps, and names every gap it writes; the last step checks the two patterns.
        const rowOf = (t) => Math.floor((t - 1) / 10);
        const rows = [...new Set(parts.map(rowOf))];
        const per = Math.ceil(rows.length / 5);
        for (let i = 0; i < rows.length; i += per) {
            const rs = rows.slice(i, i + per);
            const vals = parts.filter((t) => rs.includes(rowOf(t)));
            const lo = rs[0] * 10 + 1, hi = rs[rs.length - 1] * 10 + 10;
            // (short, two lines at most in a Scripted Model's state column at L - the long "... along the row." form wrapped to
            // three, the Model fell back to text cells beside each state, 60-70 % empty: ws-empty-band EB-BAND, chart blanks r3)
            out.push(step(`From ${lo} to ${hi}, count on by 1${rs.length === 1 ? '' : ' in each row'}. Write ${andList(vals)}.`,
                vals.map((t) => ({ slot: `b${parts.indexOf(t)}`, value: String(t) }))));
        }
        out.push(step('Check: each number is 1 more across and 10 more down.'));
        return out;
    }
    // FOUR short states for two or three gaps, as a one-gap window has (a Scripted Model lays four states out in its rows; three
    // or six states, or long ones, left its step-text cells 70 % empty, ws-empty-band EB-BAND / EB-SIDE): two gaps - each its
    // relation, then "Write t." in its own square; three gaps - each its relation, then "Write a, b and c.".
    // (a gap with no printed neighbour cannot be dealt - gen-counting keeps one beside every gap - but its step still names it)
    // (short relations, one line in a Guided Model's work column: "One more than 3 is 4." - the long two-sentence form wrapped
    // there and grew the Model's row, ws-empty-band EB-BAND on the try beside it)
    const short = (x) => x.replace(/^The number before is (\d+)\. One more is (\d+)\.$/, 'One more than $1 is $2.')
        .replace(/^The number above is (\d+)\. Ten more is (\d+)\.$/, 'Ten more than $1 is $2.')
        .replace(/^The number below is (\d+)\. Ten less is (\d+)\.$/, 'Ten less than $1 is $2.')
        .replace(/^The number after is (\d+)\. One less is (\d+)\.$/, 'One less than $1 is $2.');
    const rel = (t) => { const r = relation(t); return r.length ? short(r[0]) : `Count on from the numbers beside it to ${t}.`; };
    parts.forEach((t, k) => {
        out.push(step(rel(t)));
        if (parts.length === 2) out.push(step(`Write ${t}.`, [{ slot: `b${k}`, value: String(t) }]));
    });
    if (parts.length === 3) out.push(step(`Write ${andList(parts)}.`, parts.map((t, k) => ({ slot: `b${k}`, value: String(t) }))));
    return out;
}

/**
 * The wrong answers of a chart window, SLOT BY SLOT (L27; chart_120 critic r1 F1 / F2): one gap of the window is written
 * wrong and every other gap keeps its right number, so a two- or three-gap window has a False to show and Error analysis
 * a mistake to find (before: `num("91, 101")` was NaN, every multi-gap item had no wrong answer and True or False? dealt
 * all True). Which gap carries the error is dealt from the item, so it is not always the first.
 */
function chartWrong(q, perGap) {
    const parts = chartGaps(q);
    if (!parts.length) return null;
    const one = parts.length === 1;
    const start = itemHash(q, 'gap') % parts.length;
    const order = parts.map((_, i) => (start + i) % parts.length);
    // the gap that carries the error is dealt from the item (every gap equally often), its errors rotated by chooseWrong; a
    // gap with no usable error passes to the next
    for (const k of order) {
        const t = parts[k];
        const c = [];
        for (const w of perGap(t, q)) {
            if (!Number.isFinite(w.value) || w.value < 1 || w.value === t) continue;
            const vals = parts.map((x, i) => (i === k ? w.value : x));
            const slots = Object.fromEntries(vals.map((v, i) => [`b${i}`, String(v)]));
            c.push(Object.assign({}, w, one ? { value: w.value } : { value: vals.join(', '), slot: `b${k}`, slots }));
        }
        const got = chooseWrong(q, c);
        if (got) return got;
    }
    return null;
}

/** The 1-100 chart's strings; band 120 (chart_120) names the chart to 120 (L6, L28). */
const HC_DEF = {
        iCan: 'I Can find missing numbers on a hundreds chart',
        // A window has one to three empty cells (payload `blanks`), so the page asks for numbers.
        instructionKey: 'missing-many',
        // (short, so the lesson's Steps zone - which now shows these beside the Guided cells, chart_120 critic r1 F5 - keeps the
        // height the example's own steps had: the long forms wrapped to 3 lines each and opened 42 % white round the windows)
        steps: [
            'Look left. Add 1.',
            'Look up. Add 10.',
            // Round-4 re-grade: a gap in the window's top row has no number above; its worked
            // steps read the number below, so the Steps band names that way too.
            'Top row? Look down. Take away 10.',
            'Write the missing number.',
        ],
        say: 'The missing number is __.',
        // (the Say line agrees with the gaps: "The missing numbers are 101 and 104." - chart_120 critic r1 F3)
        sayValues: chartSay,
        sayFrame: chartSayFrame,
    };
const HC_DEF_120 = { ...HC_DEF, iCan: 'I Can find missing numbers on a chart to 120' };
/** The charts to 20, 30, 40 and 50 name themselves too, from the option (no hundreds chart is on the page). */
const HC_SHORT = Object.fromEntries([20, 30, 40, 50].map((b) => [b, { ...HC_DEF, iCan: `I Can find missing numbers on a chart to ${b}` }]));
/** Their Steps under the "Empty squares" settings that need one move: a run or every other square is read from the left, a column's run
 * from above (the chart to 20 has no run down a column: Scattered there). */
const HC_ONE_STEP = { row: 'Look left. Add 1.', pattern: 'Look left. Add 1.', column: 'Look up. Add 10.' };
const HC_ONE = {};
const hcShort = (ref) => {
    const o = (ref && ref.opts) || {}, b = Number(o.band), d = HC_SHORT[b] || null;
    const kind = (ref && ref.q && ref.q.chartKind) || (d && !(b === 20 && o.gaps === 'column') ? o.gaps : ''), one = HC_ONE_STEP[kind];
    // (one object for each, so the strings are built once)
    return one ? HC_ONE[`${b}${kind}`] || (HC_ONE[`${b}${kind}`] = { ...(d || HC_DEF), steps: [one, 'Write the missing number.'] }) : d;
};
/** Band 120: from the option (an item-less page, L28), the item's window (rows past 9) or its label. */
function chartTo120(ref = {}) {
    if (Number(ref && ref.opts && ref.opts.band) === 120) return true;
    const q = ref && ref.q;
    const w = q && obj(q.chartWindow);
    if (w && Array.isArray(w.rows) && w.rows.some((r) => Number(r) >= 10)) return true;
    return /120/.test(String((ref && ref.label) || ''));
}

registerSkill('composing:hundreds_chart_fill', {
    strings: stringsBy((t, ref) => (chartTo120(ref) ? HC_DEF_120 : hcShort(ref)), HC_DEF),
    misconceptions: ['wrong-row', 'reversed-digits', 'one-less'],
    workedSteps: chartSteps,
    wrongAnswer: (q) => chartWrong(q, (t) => {
        const top = chartTop(q);
        const c = [{ value: t + 10 <= top ? t + 10 : t - 10, misconception: 'wrong-row', explain: 'Read the number from the wrong row.' }];
        const rev = num(String(t).split('').reverse().join(''));
        if (t >= 10 && t < 100 && t % 10 && rev !== t) c.push({ value: rev, misconception: 'reversed-digits', explain: `Wrote the digits of ${t} the wrong way round.` });
        // (chart_120, card M-C1 'writes-ten-ten' - 110 written 1010 - is NEVER dealt in a chart square: four digits at the
        // working size are 17.7 mm at L, wider than the 17 mm square, and printed '1,011' over the next square on True or
        // False? L (ws-empty-band EB-EDGE). Lead ruling 2026-11-13: it is taught in TEXT instead - `wrongText` below, Reason
        // It's worked-wrong statement in words - and on the screen practice card (gen-counting distractorTags).)
        c.push({ value: t - 1, misconception: 'one-less', explain: 'Wrote the number before, not the missing number.' });
        return c;
    }),
    // Lead ruling 2026-11-13 (card chartwindow M-C1, re-scoped): the wrong answer a TEXT panel shows (Reason It's statement in
    // words, its answer slot as wide as four digits), never a chart square: 110 written as it is said, "one hundred, ten" ->
    // 1010. Band 120 items with a gap at 100 to 120 only.
    wrongText: (q) => {
        if (!chartTo120({ q })) return null;
        const parts = (Array.isArray(q.keyParts) && q.keyParts.length ? q.keyParts : [q.ans]).map(num);
        // (lead ruling 2026-11-13, chart_120 critic r1 F8: dealt for 101-110 only, the card's signed form - 110 said "one
        // hundred ten" and written 1010; 100 and 111-120 have no such as-said form here)
        const at = parts.findIndex((t) => Number.isFinite(t) && t >= 101 && t <= 110);
        if (at < 0) return null;
        const t = parts[at];
        const w = tenTen(t);
        const value = parts.map((x, i) => (i === at ? w : x)).join(', ');
        return { value, misconception: 'writes-ten-ten', explain: `Wrote ${t} as it is said, ${w}: ${t} has three digits.`,
            statement: parts.length === 1 ? `The missing number is ${w}.` : `The missing numbers are ${value}.`,
            rightStatement: parts.length === 1 ? `The missing number is ${t}.` : `The missing numbers are ${parts.join(', ')}.` };
    },
});
/** 100 to 120 written as it is said (card chartwindow M-C1 'writes-ten-ten'): 100 -> 1000, 101 -> 1001, 110 -> 1010. */
export function tenTen(t) { return Number(`10${String(t - 100).padStart(2, '0')}`); }

// The same window cut from the chart of the hundreds and the thousands (owner, 2026-09-25).
// Its real errors: the number from the wrong row (ten off), the number before, and a place-value
// slip in a number with a zero inside it (1,005 written 105: the zero dropped).
registerSkill('composing:number_chart_fill', {
    strings: strings({
        iCan: 'I Can find missing numbers on a number chart',
        instructionKey: 'missing-many',
        steps: [
            'Look left: the number before. Add 1.',
            'Look up: the number above. Add 10.',
            // Round-4 re-grade: a gap in the window's top row has no number above; its worked
            // steps read the number below, so the Steps band names that way too.
            'Top row? Look down: the number below. Take away 10.',
            'Write the missing number.',
        ],
        say: 'The missing number is __.',
        sayValues: chartSay,
    }),
    misconceptions: ['wrong-row', 'dropped-zero', 'one-less'],
    workedSteps: chartSteps,
    wrongAnswer: (q) => chartWrong(q, (t) => {
        const c = [{ value: t + 10, misconception: 'wrong-row', explain: 'Read the number from the wrong row.' }];
        const s = String(t);
        if (/\d0\d/.test(s)) c.push({ value: num(s.replace(/0(?=\d)/, '')), misconception: 'dropped-zero', explain: `Left out the zero in ${t}.` });
        c.push({ value: t - 1, misconception: 'one-less', explain: 'Wrote the number before, not the missing number.' });
        return c;
    }),
});

/* ============================ add_5_pictures, tens_foundation_visual, classify_count, teen_compose */
// O6 AP1 round 2 (2026-09-25): these four moved from gen-counting.js HTML to the kit's `counters`
// cell (kinds join / tens / sort / teen), so they carry real providers: their own "I Can", a
// library instruction, steps a K pupil can follow, and the two real errors of each.

/** The payload of a kit `counters` item, when it is of `kind`. */
const counterPay = (q, kind) => {
    const c = obj(q && q.cell);
    const p = c && c.template === 'counters' ? obj(c.payload) : null;
    return p && p.kind === kind ? p : null;
};
const NOUN = { circle: 'circles', square: 'squares', triangle: 'triangles', star: 'stars', diamond: 'diamonds',
    ball: 'balls', apple: 'apples', fish: 'fish', flower: 'flowers' };

registerSkill('addition:add_5_pictures', {
    strings: strings({
        iCan: 'I Can add within 5 with pictures',
        instructionKey: 'count-all',
        steps: [
            'Count the first group.',
            'Keep counting into the second group.',
            'The last number you say is how many in all.',
            'Write it in the box.',
        ],
        say: '__ and __ make __.',
        sayValues: (q) => { const p = counterPay(q, 'join'); return p ? [p.n, p.m, p.n + p.m] : null; },
    }),
    misconceptions: ['counted-one-group', 'counted-twice'],
    workedSteps: (q) => {
        const p = counterPay(q, 'join');
        if (!p) return [];
        const t = p.n + p.m;
        return [
            step(`Count the first group: ${countList(1, p.n)}.`),
            step(`Keep counting: ${countList(p.n + 1, t)}.`),
            step(`${p.n} and ${p.m} make ${t}. Write ${t}.`, [{ slot: 'answer', value: String(t) }]),
        ];
    },
    wrongAnswer: (q) => {
        const p = counterPay(q, 'join');
        if (!p) return null;
        return chooseWrong(q, [
            { value: Math.max(p.n, p.m), misconception: 'counted-one-group', explain: 'Counted only one group.' },
            { value: p.n + p.m + 1, misconception: 'counted-twice', explain: 'Counted one picture two times.' },
        ]);
    },
});

registerSkill('composing:tens_foundation_visual', {
    strings: strings({
        iCan: 'I Can count tens',
        instructionKey: 'count-tens',
        steps: [
            'Read the rule: one rod is one ten.',
            'Touch each rod. Say one ten for each.',
            'Write how many tens.',
        ],
        say: 'There are __ tens.',
        sayValues: (q) => { const p = counterPay(q, 'tens'); return p ? [p.n] : null; },
    }),
    misconceptions: ['wrote-the-value', 'counted-twice'],
    workedSteps: (q) => {
        const p = counterPay(q, 'tens');
        if (!p) return [];
        const thing = p.objects === 'frame' ? 'full frame' : 'rod';
        return [
            step(`One ${thing} is one ten.`),
            step(`Count the ${thing}s: ${countList(1, p.n)}.`),
            step(`${p.n} ten${p.n === 1 ? '' : 's'}. Write ${p.n}.`, [{ slot: 'answer', value: String(p.n) }]),
        ];
    },
    wrongAnswer: (q) => {
        const p = counterPay(q, 'tens');
        if (!p) return null;
        return chooseWrong(q, [
            { value: p.n * 10, misconception: 'wrote-the-value', explain: `Wrote the value, ${p.n * 10}, not how many tens.` },
            { value: p.n + 1, misconception: 'counted-twice', explain: 'Counted one ten two times.' },
        ]);
    },
});

registerSkill('comparing:classify_count', {
    strings: strings({
        iCan: 'I Can sort and count one kind',
        instructionKey: 'count-kind',
        steps: [
            'Look at the box: it shows the kind to count.',
            'Touch only that kind. Say one number for each.',
            'Write how many.',
        ],
        say: 'There are __ __.',
        sayValues: (q) => { const p = counterPay(q, 'sort'); return p ? [p.ans, NOUN[p.asked] || 'of them'] : null; },
    }),
    misconceptions: ['counted-every-object', 'counted-other-kind'],
    workedSteps: (q) => {
        const p = counterPay(q, 'sort');
        if (!p) return [];
        const noun = NOUN[p.asked] || 'objects';
        return [
            step(`The box shows ${noun}.`),
            step(`Touch only the ${noun}: ${countList(1, p.ans)}.`),
            step(`Write ${p.ans}.`, [{ slot: 'answer', value: String(p.ans) }]),
        ];
    },
    wrongAnswer: (q) => {
        const p = counterPay(q, 'sort');
        if (!p) return null;
        const bag = arr(p.bag) || [];
        const other = bag.filter((s) => s !== p.asked);
        const kinds = [...new Set(other)];
        const c = [{ value: bag.length, misconception: 'counted-every-object', explain: 'Counted every object, not only one kind.' }];
        if (kinds.length) c.push({ value: other.filter((s) => s === kinds[0]).length, misconception: 'counted-other-kind', explain: 'Counted a different kind.' });
        return chooseWrong(q, c);
    },
});

registerSkill('composing:teen_compose', {
    strings: strings({
        iCan: 'I Can make teen numbers: 10 and some ones',
        instructionKey: 'missing',
        steps: [
            'The full ten frame is 10.',
            'Count the ones outside the frame.',
            '10 and the ones make the teen number.',
            'Write the missing number.',
        ],
        say: '10 and __ make __.',
        sayValues: (q) => { const p = counterPay(q, 'teen'); return p ? [p.ones, 10 + p.ones] : null; },
    }),
    misconceptions: ['wrote-ones-for-teen', 'wrote-teen-for-ones'],
    workedSteps: (q) => {
        const p = counterPay(q, 'teen');
        if (!p) return [];
        const ten = p.objects === 'blocks' ? 'The rod is 10.' : 'The full frame is 10.';
        return [
            step(ten),
            step(`Count the ones: ${countList(1, p.ones)}.`),
            step(`10 and ${p.ones} make ${10 + p.ones}.`),
            step(`Write ${p.ans}.`, [{ slot: 'answer', value: String(p.ans) }]),
        ];
    },
    wrongAnswer: (q) => {
        const p = counterPay(q, 'teen');
        if (!p) return null;
        return chooseWrong(q, p.askTotal
            ? [{ value: p.ones, misconception: 'wrote-ones-for-teen', explain: 'Wrote only the ones, not 10 and the ones.' },
                { value: 10 + p.ones + 1, misconception: 'wrote-teen-for-ones', explain: 'Counted one more than there are.' }]
            : [{ value: 10 + p.ones, misconception: 'wrote-teen-for-ones', explain: 'Wrote the whole teen number, not the ones.' },
                { value: p.ones + 1, misconception: 'wrote-ones-for-teen', explain: 'Counted one loose counter two times.' }]);
    },
});

/* ======================================================================== ten frames */

function frameSteps(q) {
    const n = num(q.target !== undefined ? q.target : q.ans);
    if (!Number.isFinite(n)) return [];
    const mark = [{ slot: 'counters', value: String(n) }];
    if (n > 10) {
        return [
            step('Fill the first ten frame: 10 counters.'),
            step(`Draw ${n - 10} more in the second frame, top row first.`),
            step(`Count: 10 and ${n - 10} make ${n}.`, mark),
        ];
    }
    if (n > 5) {
        return [
            step('Draw 5 counters in the top row.'),
            step(`Draw ${n - 5} in the bottom row, left to right.`),
            step(`Count: 5 and ${n - 5} make ${n}. Stop.`, mark),
        ];
    }
    return [
        step('Start in the top left box.'),
        step(`Draw ${n} ${n === 1 ? 'counter' : 'counters'} in the top row, left to right.`),
        step(`Count: ${countList(1, n)}. Stop at ${n}.`, mark),
    ];
}

function frameWrong(q) {
    const n = num(q.target !== undefined ? q.target : q.ans);
    if (!Number.isFinite(n)) return null;
    const max = num(q.maxDots) || (n > 10 ? 20 : 10);
    return chooseWrong(q, [
        n < max ? { value: n + 1, misconception: 'did-not-stop', slot: 'counters', explain: `Drew ${n + 1} counters: did not stop at ${n}.` } : null,
        n > 1 ? { value: n - 1, misconception: 'skipped-a-box', slot: 'counters', explain: 'Missed one box.' } : null,
        n > 5 && n <= 10 ? { value: 5, misconception: 'top-row-only', slot: 'counters', explain: 'Filled the top row only.' } : null,
    ]);
}

registerSkill('composing:ten_frame_build', {
    strings: strings({
        iCan: 'I Can show a number on a ten frame',
        instructionKey: 'draw-count',
        steps: [
            'Start in the top left box.',
            'Draw one counter in each box, left to right.',
            'Fill the top row before the bottom row.',
            'Count the counters. Stop at the number.',
        ],
        say: 'I drew __ counters.',
    }),
    misconceptions: ['did-not-stop', 'skipped-a-box', 'top-row-only'],
    workedSteps: frameSteps,
    wrongAnswer: frameWrong,
});

registerSkill('composing:ten_frame_build_teen', {
    strings: strings({
        iCan: 'I Can show a teen number on two ten frames',
        instructionKey: 'draw-count',
        steps: [
            'Fill the first ten frame: that is 10.',
            'Draw the ones in the second frame, top row first.',
            'Count: 10 and the ones. Stop at the number.',
        ],
        say: '10 and __ make __.',
        sayValues: (q) => { const n = num(q.target !== undefined ? q.target : q.ans); return Number.isFinite(n) ? [n - 10, n] : null; },
    }),
    misconceptions: ['did-not-stop', 'skipped-a-box'],
    workedSteps: frameSteps,
    wrongAnswer: frameWrong,
});

/* shims for the ported odd_even / compose_whole providers (2026-10-02, from wip-k2 99eca66) */
const WORK = (v) => ({ slot: 'work', value: v });
const payloadOf = (q) => (q && q.cell && q.cell.payload && typeof q.cell.payload === 'object' ? q.cell.payload : {});
function k2TaskOf(ref = {}) {
    const q = ref && ref.q;
    const fromQ = q && (payloadOf(q).task || q._variant);
    if (fromQ) return String(fromQ);
    const pf = /^k2-([\w-]+)$/.exec(String((ref && (ref.printFormat || (q && q.printFormat))) || ''));
    if (pf) return pf[1];
    return String((ref && ref.opts && ref.opts.task) || '');
}
function stringsBy(pickDef, fallbackDef) {
    const cache = new Map();
    const get = (def) => { if (!cache.has(def)) cache.set(def, strings(def)); return cache.get(def); };
    const fn = (ref = {}) => get(pickDef(k2TaskOf(ref), ref) || fallbackDef)(ref);
    fn.def = fallbackDef;
    return fn;
}


/* ======================================================= odd_even, select_even_odd (kit `parity`) */

const PAR_ICAN = 'I Can tell if a number is odd or even';
const PAR_PAIRS = {
    iCan: PAR_ICAN, instructionKey: 'check-odd-even',
    steps: ['Look at the dots. Make pairs: two in each column.', 'Every dot has a partner: even.', 'One dot is left over: odd.', 'Check Odd or Even.'],
    say: '__ is __.', sayValues: (q) => { const p = payloadOf(q); return Number.isFinite(Number(p.n)) ? [String(p.n), String(q.ans).toLowerCase()] : null; },
};
const PAR_WHICH = {
    iCan: PAR_ICAN, instructionKey: 'check-asked',
    steps: ['Read the question: odd or even?', 'Look at the ones digit of each number.', 'Even numbers end in 0, 2, 4, 6 or 8. Odd numbers end in 1, 3, 5, 7 or 9.', 'Check the number that matches.'],
    say: '__ is __.', sayValues: (q) => { const p = payloadOf(q); return p.target ? [String(q.ans), String(p.target)] : null; },
};
const PAR_SORT = {
    iCan: 'I Can sort even and odd numbers', instructionKey: 'circle-even',
    steps: ['Look at the ones digit of each number.', 'It ends in 0, 2, 4, 6 or 8: even. Circle it.', 'It ends in 1, 3, 5, 7 or 9: odd. Cross it out.'],
    say: '__ is even.', sayValues: (q) => { const e = (payloadOf(q).nums || []).find((v) => Number(v) % 2 === 0); return e !== undefined ? [String(e)] : null; },
};
const PAR_DEFS = { pairs: PAR_PAIRS, which: PAR_WHICH, sort: PAR_SORT };
const onesDigit = (v) => String(Math.abs(Number(v)) % 10);

function parityWorked(q) {
    const p = payloadOf(q);
    if (p.task === 'sort') {
        const nums = (p.nums || []).map(Number);
        const ev = nums.filter((v) => v % 2 === 0), od = nums.filter((v) => v % 2 !== 0);
        return [
            step('Look at the ones digit of each number.'),
            step(ev.length ? `${ev.join(', ')} end in an even digit. Circle ${ev.length > 1 ? 'them' : 'it'}.` : 'No number ends in 0, 2, 4, 6 or 8.'),
            step(od.length ? `${od.join(', ')} end in an odd digit. Cross ${od.length > 1 ? 'them' : 'it'} out.` : 'No number ends in 1, 3, 5, 7 or 9.', [WORK('sort')]),
        ];
    }
    if (p.task === 'which') {
        return [
            step(`The question asks for the ${p.target || 'even'} number.`),
            step(`${q.ans} ends in ${onesDigit(q.ans)}: it is ${p.target || 'even'}.`, [WORK('ring')]),
            step(`Check ${q.ans}.`, [{ slot: 'answer', value: String(q.ans) }]),
        ];
    }
    const n = Number(p.n) || 0;
    const pairs = Math.floor(n / 2);
    return [
        step(`Make pairs: ${pairs} pair${pairs === 1 ? '' : 's'}.`, [WORK('pairs')]),
        step(n % 2 ? 'One dot is left over. So it is odd.' : 'Every dot has a partner. So it is even.', [WORK('ring')]),
        step(`Check ${q.ans}.`, [{ slot: 'answer', value: String(q.ans) }]),
    ];
}

function parityWrong(q) {
    const p = payloadOf(q);
    if (p.task === 'sort') {
        const nums = (p.nums || []).map(Number);
        // odd and even swapped: the odd numbers circled, the even ones crossed out
        const od = nums.filter((v) => v % 2 !== 0), ev = nums.filter((v) => v % 2 === 0);
        const v = `Circle: ${od.join(', ') || '(none)'}; Cross out: ${ev.join(', ') || '(none)'}`;
        return { value: v, display: v, misconception: 'odd-even-swapped', slot: 'answer', slots: { answer: v }, explain: 'Circled the odd numbers instead of the even ones.' };
    }
    if (p.task === 'which') {
        const other = (p.nums || []).map(String).find((v) => v !== String(q.ans));
        return other ? chooseWrong(q, [{ value: other, misconception: 'tens-digit-read', explain: `Looked at the tens digit of ${other}, not the ones.` }]) : null;
    }
    return chooseWrong(q, [{ value: q.ans === 'Even' ? 'Odd' : 'Even', misconception: 'counted-pairs-not-leftover', explain: 'Looked at the pairs and missed the one left over (or saw one that is not there).' }]);
}

for (const id of ['composing:odd_even', 'composing:select_even_odd']) {
    registerSkill(id, {
        strings: stringsBy((t) => PAR_DEFS[t] || null, id === 'composing:select_even_odd' ? PAR_SORT : PAR_PAIRS),
        misconceptions: ['odd-even-swapped', 'tens-digit-read', 'counted-pairs-not-leftover'],
        workedSteps: parityWorked,
        wrongAnswer: parityWrong,
    });
}

/* ======================================================= compose_whole (kit `frac-wall`) */

const PIECE = { 2: 'half', 3: 'third', 4: 'quarter', 6: 'sixth', 8: 'eighth' };
registerSkill('composing:compose_whole', {
    strings: strings({
        iCan: 'I Can make 1 whole from unit fractions', instructionKey: 'make-whole',
        steps: ['Look at the whole bar.', 'Find pieces that fill it with no gap and no overlap.', 'Write each piece: 1 over how many pieces make a whole.'],
        say: 'These pieces make 1 whole.',
    }),
    misconceptions: ['sum-past-whole'],
    workedSteps: (q) => {
        const combo = (payloadOf(q).combo || []).map(Number);
        const slots = combo.map((d, i) => ({ slot: `b${i}`, value: String(d) }));
        return [
            step('Look at the whole bar.'),
            step(`Choose pieces that fill it: ${combo.map((d) => `one ${PIECE[d] || `1 of ${d}`}`).join(', ')}.`, slots.slice(0, 1)),
            step('Write the bottom number of each piece.', slots),
        ];
    },
    wrongAnswer: (q) => {
        const combo = (payloadOf(q).combo || []).map(Number);
        if (!combo.length) return null;
        // the last piece written one size bigger: the pieces then add up past the whole
        const wrong = combo.map((d, i) => (i === combo.length - 1 ? Math.max(2, d / 2) : d));
        if (wrong.join() === combo.join()) return null;
        const slots = Object.fromEntries(wrong.map((d, i) => [`b${i}`, String(d)]));
        const v = wrong.map((d) => `1/${d}`).join(' + ');
        return { value: v, display: v, misconception: 'sum-past-whole', slot: 'b0', slots, explain: 'The pieces add up to more than 1 whole.' };
    },
});
