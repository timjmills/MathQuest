// Unit checks of the two-lists skills (number_theory:common_lists and its presets common_factors, common_multiples,
// common_factors_write_lists; card design/cards/common-lists, 2027-01-01). Pure node. The keys are worked out AGAIN here by division alone:
// ws-maths-first cannot judge them (an item is two lists, not a printed sum).
//
//   CL-KEY      both lists and the answer are right, in order, with nothing missing
//   CL-SIZE     both numbers inside the chosen size; a list never longer than the size's row; no number wider than the size's widest
//   CL-TWO      at least 2 in common, except the 'only 1' pairs (factors only): about 1 in 8, never the first of a page
//   CL-DIVIDES  one number divides the other on at most 1 in 4 of any page (4 problems or more; never on a shorter one)
//   CL-LISTS    the numbers printed are those the support level promises; the count of boxes never changes with it
//   CL-UNIQUE   no pair twice on a page, while the size has that many pairs
//   CL-VARY     a page of 6 does not lean on one number (at most 3 problems hold it; 4 on multiples, whose sizes have 8 to 24 pairs)
//   CL-WORDS    no GCF / LCM / greatest / least in the pupil's words; at most 12 words in the instruction; the help never states the answer
//   CL-OLD      an old YY / YZ link opens the new host and deals, whatever options it carried; one that asked ONLY for the greatest
//               common factor / least common multiple (`forms` [0]) still deals that, inside its band, as a link and as saved options
//
//   node tests/scripts/ws-common-lists-unit.mjs        prints `ws-common-lists-unit: OK | FAIL (n)`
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
const load = (f) => import(pathToFileURL(path.join(ROOT, 'js/modules', f)).href);
const { generateQuestionFor } = await load('generate-question.js');
const { decodeOptionPayload, encodeOptionPayload } = await load('skill-option-codec.js');
const { CODE_TO_SKILL } = await load('data.js');
console.log = log;

const bad = new Map();
let checks = 0;
const ok = (c, rule, msg) => { checks++; if (!c) { if (!bad.has(rule)) bad.set(rule, []); bad.get(rule).push(msg); } };
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const deal = (skill, opts, itemIndex, seed) => generateQuestionFor({ category: 'number_theory', skill, range: 100, decimals: 0, opts, itemIndex, seed });

const COLS = { 24: 8, 40: 9, 100: 10 }, PAGES = 150;
let ones = 0, factorItems = 0;
for (const task of ['factors', 'multiples']) for (const size of task === 'factors' ? [24, 40, 100] : [6, 10, 12]) for (const lists of ['given', 'started', 'empty']) for (const N of [3, 4, 6, 8]) {
    const at = `${task} ${size} ${lists}, page of ${N}`;
    const opts = { clTask: task, clLists: lists, [task === 'factors' ? 'band' : 'clTo']: size };
    for (let pg = 0; pg < PAGES; pg++) {
        const seen = new Set(), holds = new Map();
        let divides = 0;
        for (let i = 0; i < N; i++) {
            const q = deal('common_lists', opts, i, 7919 * pg + 31 * i + size + N);
            const p = q.cell.payload, [x, y] = p.rows, name = `${at}: ${x.n} and ${y.n}`;
            // the truth, by division: d is a factor of n when n % d is 0; m is a multiple of n when m % n is 0
            const list = (n) => { const out = []; if (task === 'factors') { for (let d = 1; d <= n; d++) if (n % d === 0) out.push(d); } else for (let m = 1; out.length < 10; m++) if (m % n === 0) out.push(m); return out; };
            const both = list(x.n).filter((v) => (task === 'factors' ? y.n % v === 0 : v % y.n === 0 && v <= 10 * y.n));
            ok(eq(x.list, list(x.n)) && eq(y.list, list(y.n)) && eq(p.common, both) && q.ans === both.join(', '), 'CL-KEY', `${name}: ${q.ans}, want ${both.join(', ')}`);
            ok(x.n < y.n && y.n <= size && x.n >= 2, 'CL-SIZE', name);
            ok(p.cols === (task === 'factors' ? COLS[size] : 10) && x.list.length <= p.cols && y.list.length <= p.cols && Math.max(...x.list, ...y.list) <= p.widest, 'CL-SIZE', `${name}: a list does not fit its row`);
            if (task === 'factors') { factorItems++; if (both.length === 1) { ones++; ok(i > 0, 'CL-TWO', `${name}: only 1 in common, first on the page`); } }
            else ok(both.length >= 2, 'CL-TWO', `${name}: ${both.length} in common`);
            if (y.n % x.n === 0) divides++;
            for (const r of [x, y]) {
                const want = lists === 'given' ? r.list.map((_, k) => k) : lists === 'empty' ? [] : task === 'factors' ? [0, r.list.length - 1] : [0, 1, 2];
                ok(eq(r.shown, want), 'CL-LISTS', `${name}: prints ${r.shown}`);
                holds.set(r.n, (holds.get(r.n) || 0) + 1);
            }
            ok(!seen.has(`${x.n},${y.n}`), 'CL-UNIQUE', `${name} again on one page`);
            seen.add(`${x.n},${y.n}`);
            const words = [q.text, q.printText, q.screenInstr, q.hint, q.sayText].join(' ');
            ok(!/GCF|LCM|HCF|greatest|least/i.test(words), 'CL-WORDS', `${name}: ${words}`);
            ok(q.printText.split(/\s+/).length <= 12 && q.screenInstr.split(/\s+/).length <= 12, 'CL-WORDS', `${at}: ${q.printText} | ${q.screenInstr}`);
            ok(!q.hint.includes(q.ans) || both.length === 1, 'CL-WORDS', `${name}: the help says ${q.ans}`);
        }
        ok(divides <= Math.floor(N / 4), 'CL-DIVIDES', `${at}, page ${pg}: ${divides}`);
        if (N === 6) ok(Math.max(...holds.values()) <= (task === 'multiples' ? 4 : 3), 'CL-VARY', `${at}, page ${pg}: ${JSON.stringify([...holds])}`);
    }
}
const rate = ones / factorItems;
ok(rate > 0.05 && rate < 0.15, 'CL-TWO', `only 1 in common: ${(100 * rate).toFixed(1)} % of problems`);

// old links: what gcf_easy (YY) and lcm (YZ) could write into a payload before 2027-01-01
const OLD = [
    ['YY', '', 'factors', 40], ['YY', 'B20', 'factors', 24], ['YY', 'B30', 'factors', 24], ['YY', '_5B01', 'factors', 40],
    ['YY', '_5B', 'factors', 40], ['YY', 'M10', 'factors', 40], ['YY', 'M20_B30_5B01', 'factors', 24], ['YY', 'L2', 'factors', 40],
    ['YZ', '', 'multiples', 10], ['YZ', 'B20', 'multiples', 6], ['YZ', 'B30', 'multiples', 6], ['YZ', '_5B01', 'multiples', 10],
    ['YZ', 'M10', 'multiples', 10], ['YZ', '_6X1', 'multiples', 10],
];
for (const [code, pay, task, size] of OLD) {
    const s = CODE_TO_SKILL[code];
    const o = s && decodeOptionPayload(s.categoryId, s.skillId, pay);
    const q = s && deal(s.skillId, o, 0, 11);
    const p = q && q.cell && q.cell.payload;
    ok(s && s.skillId === (code === 'YY' ? 'common_factors' : 'common_multiples'), 'CL-OLD', `${code} opens ${s && s.skillId}`);
    const want = task === 'factors' ? COLS[size] : 10;
    ok(p && p.task === task && p.lists === 'given' && p.cols === want && (task === 'factors' ? p.rows[1].n <= size : p.widest === 10 * size), 'CL-OLD', `${code}~${pay}: ${JSON.stringify(o)} deals ${p && p.task} to ${p && p.widest}`);
    const again = s && encodeOptionPayload(s.categoryId, s.skillId, o);
    ok(eq(decodeOptionPayload(s.categoryId, s.skillId, again), o), 'CL-OLD', `${code}~${pay}: re-shared as ${again}, which reads otherwise`);
    // a saved worksheet or quiz holds the options themselves, not a payload
    const saved = deal(s.skillId, { forms: [1], ...(pay.includes('B20') ? { band: 20 } : {}) }, 0, 12);
    ok(saved && saved.cell.payload.task === task, 'CL-OLD', `${code}: a saved set with the old options does not deal`);
}

const gcd = (a, b) => (b ? gcd(b, a % b) : a);
for (const [code, band] of [['YY', null], ['YY', 20], ['YY', 30], ['YZ', null], ['YZ', 20], ['YZ', 30]]) {
    const s = CODE_TO_SKILL[code], name = `${code} greatest / least only, band ${band}`;
    const o = decodeOptionPayload(s.categoryId, s.skillId, `${band ? `B${band}` : ''}_5B0`);
    const again = encodeOptionPayload(s.categoryId, s.skillId, o);
    ok(eq(decodeOptionPayload(s.categoryId, s.skillId, again), o), 'CL-OLD', `${name}: re-shared as ${again}, which reads otherwise`);
    for (const opts of [o, { forms: [0], band, level: [1], calculator: false, skipAfter: 5 }, { forms: [0], ...(band ? { band } : {}) }]) for (let i = 0; i < 12; i++) {
        const q = deal(s.skillId, opts, i, 400 + i);
        const ns = (String(q && q.text).replace(/<[^>]+>/g, ' ').match(/\d+/g) || []).map(Number), g = ns.length === 2 ? gcd(ns[0], ns[1]) : 0;
        const want = code === 'YY' ? g : ns[0] * ns[1] / g;
        ok(g && !q.cell?.payload?.rows && Number(q.ans) === want && (!band || (code === 'YY' ? Math.max(...ns) : want) <= band), 'CL-OLD', `${name}: ${q && q.text} = ${q && q.ans}`);
    }
}

for (const [rule, list] of bad) log(`  ${rule}: ${list.length}\n    ${list.slice(0, 4).join('\n    ')}`);
log(`ws-common-lists-unit: ${bad.size ? `FAIL (${bad.size})` : 'OK'} (${checks} checks; only 1 in common: ${(100 * rate).toFixed(1)} % of factor problems)`);
process.exitCode = bad.size ? 1 : 0;
