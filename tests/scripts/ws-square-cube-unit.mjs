// Unit checks of number_theory:square_and_cube_numbers and its presets (square-cube card, 2027-01-01). Pure node: the app's own
// generator. ws-maths-first reads the keys of printed sums only ("4² = 4 × 4 = ?" has two equals signs, and a power is not a sum), so
// the keys are worked out again here, by repeated addition and from the PRINTED words, never from the payload.
//
//   SC-KEY      the key is the worked-out product / power / Yes-No; the payload agrees with the printed problem
//   SC-PROMISE  each task deals only its own kind; the bases stay in the ladder; no stack drawn past 5 × 5 × 5; 6³ and 10³ have no picture
//   SC-HELP     help on / first two / none: the picture (the printed base) is on exactly those problems, the factors blank on the rest;
//               a page of both kinds draws one square and one cube
//   SC-UNIQUE   nothing twice on a page of 6 while the pool has 6
//   SC-CYCLE    over 30 problems the answer varies and never repeats with a period of 2 to 6 (L10)
//   SC-LEAK     no hint or Say line states the answer
//   SC-NEAR     the not-square numbers include the near misses and the doubled base (8, 10, 12, 15, 24);
//               the not-cube numbers the unfinished stacks (4, 12, 18, 32, 48) and, with no picture, 6, 9 and 15
//
//   node tests/scripts/ws-square-cube-unit.mjs [--read]     prints `ws-square-cube-unit: OK | FAIL (n)`; --read lists 50 items a value
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(process.env.MQ_ROOT || path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..'));
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.window = globalThis;
globalThis.addEventListener = globalThis.addEventListener || (() => {});
globalThis.document = globalThis.document || {
    cookie: '', getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener() {},
    createElement: () => ({ style: {}, setAttribute() {}, appendChild() {} }), documentElement: { classList: { contains: () => false } }, body: {},
};
const log = console.log;
console.log = () => {};
const load = (f) => import(pathToFileURL(path.join(ROOT, f)).href);
const { generateQuestionFor } = await load('js/modules/generate-question.js');
const { resetPageDeals } = await load('js/modules/page-deal.js');
console.log = log;

const bad = new Map();
let checks = 0;
const ONLY = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1].split(',') : null;
const ok = (c, rule, msg) => { if (ONLY && !ONLY.includes(rule)) return; checks++; if (!c) { if (!bad.has(rule)) bad.set(rule, []); bad.get(rule).push(msg); } };
const SKILL = { both: 'square_and_cube_numbers', square: 'square_number_arrays', cube: 'cube_number_blocks', check: 'is_it_square', power: 'write_as_power', cubecheck: 'is_it_cube' };
const SUP = { '²': 2, '³': 3 };
/** n × n × ... by repeated addition. */
const times = (a, b) => { let t = 0; for (let i = 0; i < b; i++) t += a; return t; };
const pow = (n, e) => { let t = 1; for (let i = 0; i < e; i++) t = times(t, n); return t; };
const isSquare = (N) => { let k = 1, left = N; while (left > 0) { left -= k; k += 2; } return left === 0; };   // 1 + 3 + 5 + ...
const isCube = (N) => { for (let k = 1; pow(k, 3) <= N; k++) if (pow(k, 3) === N) return true; return false; };
const deal = (task, opts, seed, i, n) => generateQuestionFor({ category: 'number_theory', skill: SKILL[task], opts, seed: seed + i, itemIndex: i, itemCount: n });
const show = (q) => `${q.text} -> ${q.ans}`;

const near = new Set(), nearCube = new Set();
for (const task of Object.keys(SKILL)) for (const sqMax of [5, 10, 12]) for (const sqHelp of ['all', 'first', 'none']) for (const sqPow of task === 'power' ? [3, 5] : [3]) {
    const opts = { sqMax, sqHelp, ...(task === 'power' ? { sqPow } : {}) };
    const at = `${task} ${JSON.stringify(opts)}`;
    const firsts = new Set();
    let squares = 0, cubes = 0;
    for (let pg = 0; pg < 40; pg++) {
        resetPageDeals();
        const page = Array.from({ length: 30 }, (_, i) => deal(task, opts, 1000 * pg + 7, i, 30));
        firsts.add(page.slice(0, 6).map(show).join('|'));
        for (const [i, q] of page.entries()) {
            const p = q.cell.payload, helped = sqHelp === 'all' || (sqHelp === 'first' && i < 2), w = `${at}: ${show(q)}`;
            if (task === 'check') {
                const N = Number(/^Is (\d+) a square number\?$/.exec(q.text)[1]);
                ok(q.ans === (isSquare(N) ? 'Yes' : 'No') && q.options.join() === 'Yes,No', 'SC-KEY', w);
                ok(times(p.rows, p.cols) === N && p.N === N && (p.rows === p.cols) === isSquare(N), 'SC-KEY', `${w}: drawn ${p.rows} × ${p.cols}`);
                ok(N >= 1 && N <= sqMax * sqMax, 'SC-PROMISE', w);
                ok((p.pic === 'dots') === helped, 'SC-HELP', w);
                if (q.ans === 'No') near.add(N);
            } else if (task === 'cubecheck') {
                const N = Number(/^Is (\d+) a cube number\?$/.exec(q.text)[1]);
                ok(q.ans === (isCube(N) ? 'Yes' : 'No') && q.options.join() === 'Yes,No', 'SC-KEY', w);
                ok(times(times(p.rows, p.cols), p.layers) === N && p.N === N && (p.rows === p.cols && p.cols === p.layers) === isCube(N), 'SC-KEY', `${w}: drawn ${p.rows} × ${p.cols} × ${p.layers}`);
                ok(N >= 1 && N <= (sqMax === 5 ? 64 : sqHelp === 'all' ? 125 : 1000), 'SC-PROMISE', w);
                ok(p.pic === 'none' || (p.rows === p.cols && Math.max(p.rows, p.layers) <= (sqMax === 5 ? 4 : 5)), 'SC-PROMISE', `${w}: not a square-layer stack inside 5 × 5 × 5`);
                ok(p.pic === 'none' || ![6, 15, 30].includes(N), 'SC-PROMISE', `${w}: an error value drawn`);
                ok((p.pic === 'cubes') === helped && (p.factors === 'blank') === !helped, 'SC-HELP', w);
                if (q.ans === 'No') nearCube.add(N);
            } else if (task === 'power') {
                const f = /^Write ([\d × ]+) as a power\. Then write its value\.$/.exec(q.text)[1].split(' × ').map(Number);
                const [n, e, P] = [f[0], f.length, pow(f[0], f.length)];
                ok(f.every((v) => v === n) && q.ans === (helped ? `${e}, ${P}` : `${n}, ${e}, ${P}`), 'SC-KEY', w);
                ok(p.n === n && p.e === e && p.value === P, 'SC-KEY', `${w}: payload`);
                ok(e <= sqPow && e >= 2 && n >= 2 && n <= sqMax, 'SC-PROMISE', w);
                ok((p.base === 'printed') === helped, 'SC-HELP', w);
            } else {
                const m = /^(\d+)([²³]) = (?:([\d × ]+) = )?\?$/.exec(q.text);
                const n = Number(m[1]), e = SUP[m[2]];
                ok(q.ans === pow(n, e) && p.n === n && p.e === e && p.value === q.ans && (e === 2 || p.layer === times(n, n)), 'SC-KEY', w);
                if (m[3]) ok(m[3] === Array(e).fill(n).join(' × '), 'SC-KEY', w);
                if (e === 2) squares++; else cubes++;
                ok(task === 'both' || (task === 'cube') === (e === 3), 'SC-PROMISE', w);
                ok(e === 2 ? n <= sqMax : sqMax === 5 ? n <= 4 : [1, 2, 3, 4, 5, 6, 10].includes(n), 'SC-PROMISE', w);
                ok(!(e === 3 && n > 5 && p.pic !== 'none'), 'SC-PROMISE', `${w}: drawn`);
                ok((p.pic !== 'none') === helped, 'SC-HELP', w);
                ok((p.factors === 'printed') === helped && !!m[3] === helped, 'SC-HELP', w);
                ok(n === 1 || !new RegExp(`\\b${q.ans}\\b`).test(q.hint + ' ' + q.sayText), 'SC-LEAK', `${w}: ${q.hint} / ${q.sayText}`);
            }
            if (task === 'power') ok(!new RegExp(`\\b${p.value}\\b`).test(q.hint + q.sayText) && !/squared|cubed/.test(q.sayText), 'SC-LEAK', w);
        }
        if (task === 'both' && sqHelp === 'first') ok(page[0].cell.payload.e !== page[1].cell.payload.e, 'SC-HELP', `${at}: the two pictures are of one kind`);
        if (task === 'cubecheck') for (const a of ['Yes', 'No']) {
            const k = page.filter((q) => q.ans === a), of = a === 'Yes' ? (sqMax === 5 ? 4 : sqHelp === 'all' ? 5 : 7) : 6;
            ok(new Set(k.slice(0, of).map((q) => q.dupKey)).size === Math.min(of, k.length), 'SC-UNIQUE', `${at}: a ${a} number comes back before the others are used`);
        }
        const pool = task === 'square' ? sqMax : task === 'cube' ? (sqMax === 5 ? 4 : sqHelp === 'all' ? 5 : 7) : 99;
        const six = page.slice(0, 6).map((q) => q.dupKey);
        if (task !== 'power' || sqMax > 5) ok(new Set(six).size >= Math.min(6, pool), 'SC-UNIQUE', `${at}: ${six.join(' ')}`);
        for (let i = 1; i < 30; i++) ok(page[i].dupKey !== page[i - 1].dupKey, 'SC-UNIQUE', `${at}: ${show(page[i])} twice in a row`);
        const a = page.map((q) => (task === 'power' ? String(q.cell.payload.e) : String(q.ans)));
        ok(new Set(a).size > 1, 'SC-CYCLE', `${at}: one answer`);
        for (let k = 2; k <= 6; k++) ok(!a.every((v, i) => i < k || v === a[i - k]), 'SC-CYCLE', `${at}: period ${k}`);
    }
    ok(firsts.size > 15, 'SC-CYCLE', `${at}: ${firsts.size} different pages of 40`);
    if (task === 'both') ok(Math.abs(squares - cubes) < 0.1 * (squares + cubes), 'SC-PROMISE', `${at}: ${squares} squares, ${cubes} cubes`);
}
for (const n of [4, 12, 18, 32, 48, 6, 9, 15]) ok(nearCube.has(n), 'SC-NEAR', `${n} never dealt as not a cube`);
for (const n of [8, 10, 12, 15, 24]) ok(near.has(n), 'SC-NEAR', `${n} never dealt`);

if (process.argv.includes('--read')) {
    const sets = [['both', {}], ...[5, 10, 12].map((v) => ['both', { sqMax: v }]), ...['first', 'none'].map((v) => ['both', { sqHelp: v }]),
        ['square', {}], ['cube', {}], ['cube', { sqMax: 5 }], ['cube', { sqHelp: 'none' }], ['check', {}], ['check', { sqMax: 5 }], ['check', { sqMax: 12, sqHelp: 'none' }],
        ['power', {}], ['power', { sqMax: 5 }], ['power', { sqPow: 5 }], ['power', { sqPow: 5, sqMax: 5, sqHelp: 'none' }], ['power', { sqHelp: 'first' }], ['cubecheck', {}], ['cubecheck', { sqMax: 5 }], ['cubecheck', { sqMax: 5, sqHelp: 'first' }], ['cubecheck', { sqHelp: 'none' }]];
    for (const [t, o] of sets) { resetPageDeals(); log(`\n== ${t} ${JSON.stringify(o)}`); log(Array.from({ length: 50 }, (_, i) => show(deal(t, o, 4242, i, 50)) + (deal(t, o, 4242, i, 50).cell.payload.pic === 'none' ? ' (no picture)' : '')).join(' | ')); }
}
for (const [r, m] of bad) { log(`  ${r}: ${m.length}`); for (const x of m.slice(0, 4)) log(`    ${x}`); }
const n = [...bad.values()].reduce((a, b) => a + b.length, 0);
log(n ? `ws-square-cube-unit: FAIL (${n})` : `ws-square-cube-unit: OK (${checks} checks)`);
process.exit(n ? 1 : 0);
