// Unit checks of the three-factor chain skills (multiplication:multiply_three_numbers and its presets mult_three_two_ways,
// mult_three_missing_factor; lane lf-algebra, critic round 1, 2026-12-31). Pure node: the app's own generator, provider and lesson data.
//
//   MT-TURN     (D1)  the chain never turns the factors round while a pair that makes 10 already stands together
//   MT-UNIQUE   (D10, MT4) no set of factors twice on a page, at every band, pair and task
//   MT-BOTH     (D13) two ways: the two inner products differ
//   MT-EASY     (D9)  the bracketed pair leaves a known fact (to 12) or a ten, and never a harder one than the pair beside it
//   MT-BRACKET  (MT1) no bracket round a missing factor
//   MT-PRINTED        the answer is not a number the cell prints
//   MT-WRONG    (N5)  two ways: the printed error is not always in the same line
//   MT-WORDS    (D3)  no step or chant sends the pupil to "the last one" (the number left may stand first)
//   MT-LIVE     (r3 P1) with no place on a page (practice card, quiz) the default pair is 2 and 5 on every question
//   MT-VOCAB    (D4)  the picture for "factor" rings one number
//   MT-TITLE          the page title follows the Task ticked, on the host and on both presets (2027-01-01: a preset set to another
//                     Task kept its own title)
//   MT-WARM     (D5)  no fact twice in a Warm-up of two sources (the `noTurnaround` refs)
//   MT-STRETCH  (D14, MT3) every row and N in the band and with the skill's own count of factors; the key's count is the true count of
//                     every way, 1s included unless the prompt excludes them; the missing-factor Stretch names a missing factor
//
//   node tests/scripts/ws-mult-three-unit.mjs        prints `ws-mult-three-unit: OK | FAIL (n)`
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
const { getProvider } = await load('js/modules/sheet/index.js');
const { skillMeta } = await load('js/modules/print-sheet.js');
const { ROUTINES, LESSONS } = await load('js/modules/lessons/families/multdiv.js');
console.log = log;

const bad = new Map();
let checks = 0;
const ONLY = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1].split(',') : null;   // (a backtest row reads its own rule)
const ok = (c, rule, msg) => { if (ONLY && !ONLY.includes(rule)) return; checks++; if (!c) { if (!bad.has(rule)) bad.set(rule, []); bad.get(rule).push(msg); } };
const SKILL = { solve: 'multiply_three_numbers', both: 'mult_three_two_ways', missing: 'mult_three_missing_factor' };
/** The most items one page holds, by task. */
const PAGE = { solve: 10, both: 4, missing: 10 };
const easy = (v) => v % 10 === 0 || v <= 12;
const wrongLines = { top: 0, bottom: 0 };

function ways(N, k, lo, from = lo) {
    if (k === 1) return N >= from ? [[N]] : [];
    const out = [];
    for (let a = from; a ** k <= N; a++) if (N % a === 0) for (const w of ways(N / a, k - 1, lo, a)) out.push([a, ...w]);
    return out;
}

for (const form of ['solve', 'both', 'missing']) for (const band of [30, 60, 100]) for (const pair of ['ten', 'any']) for (const bracket of [true, false]) {
    for (let pg = 0; pg < 25; pg++) {
        resetPageDeals();
        const seen = new Set();
        const at = `${form} band ${band} ${pair}${bracket ? '' : ' no bracket'}`;
        for (let i = 0; i < PAGE[form]; i++) {
            const q = generateQuestionFor({ category: 'multiplication', skill: 'multiply_three_numbers', range: 100, decimals: 0, opts: { mtForm: form, mtBand: band, mtPair: pair, mtBracket: bracket }, itemIndex: i, seed: 7919 * pg + 31 * i + band });
            const p = q.cell.payload, f = p.f, P = f[0] * f[1] * f[2];
            const name = f.join(' × ');
            const key = f.slice().sort().join(',');
            ok(!seen.has(key), 'MT-UNIQUE', `${at}: ${name} again on one page`);
            seen.add(key);
            ok(P <= band, 'MT-BAND', `${at}: ${name} = ${P}`);
            if (p.turn) ok(f[0] * f[1] !== 10 && f[1] * f[2] !== 10, 'MT-TURN', `${at}: ${name} is turned round, its 2 and 5 stand together`);
            if (form === 'both') {
                ok(f[0] * f[1] !== f[1] * f[2], 'MT-BOTH', `${at}: ${name}, both ways start with ${f[0] * f[1]}`);
                const w = getProvider('multiplication', SKILL.both).wrongAnswer(q);
                if (w) { const [x, y] = String(w.value).split(', ').map(Number); if (x !== P) wrongLines.top++; if (y !== P) wrongLines.bottom++; }
            } else ok(!f.filter((_, j) => form !== 'missing' || j !== p.at).includes(Number(q.ans)), 'MT-PRINTED', `${at}: ${name}, the answer ${q.ans} is printed`);
            if (form === 'solve') {
                const L = f[0] * f[1], R = f[1] * f[2];
                const inner = p.turn ? f[0] * f[2] : p.group === 'R' ? R : L;
                ok(easy(inner), 'MT-EASY', `${at}: ${name} takes ${inner} first`);
            }
            if (form === 'missing' && p.bracket !== false && p.group) {
                const holds = p.group === 'R' ? [1, 2] : [0, 1];
                ok(!holds.includes(p.at), 'MT-BRACKET', `${at}: ${name}, the box (place ${p.at + 1}) stands in the bracket`);
            }
            const prov = getProvider('multiplication', SKILL[form]);
            const t = prov.open(q, { size: i % 2 ? 'M' : 'L' });
            if (!t) continue;
            // (critic r2 MT-N1: a heading over 14 letters wraps in a fifth of the page at L and its tails stand on the rule)
            ok(t.columns.every((c) => c.length <= 14), 'MT-STRETCH', `${at}: a column heading wraps (${t.columns.join(' | ')})`);
            const text = t.prompt.join(' ');
            const N = Number((text.match(/= (\d+)/) || [])[1]);
            const no1 = /\bno 1s\b|from 2 up|do not use 1/i.test(text);
            const k = 3;
            ok(N === t.example[t.example.length - 1], 'MT-STRETCH', `${at}: "${text}" names no product`);
            ok(N <= band, 'MT-STRETCH', `${at}: Stretch makes ${N}`);
            if (form === 'missing') ok(/missing/i.test(text + t.columns.join(' ')), 'MT-STRETCH', `${at}: no missing factor in the Stretch ("${text}")`);
            const real = ways(N, k, no1 ? 2 : 1).length;
            // (critic stretch-r5 ST1, P-TH-19: under the table stand number boxes, never a question to answer in words)
            ok(!t.ask || (t.frames && t.frames.length && !/\?|why|how do/i.test(t.ask)), 'MT-ASK', `${at}: "${t.ask}" asks for writing`);
            for (const f of t.frames || []) ok(f.ans.length === f.parts.filter((x) => x === '_').length && f.ans.reduce((x, y) => x * y, 1) === N, 'MT-ASK', `${at}: the frame ${f.ans.join(' × ')} does not make ${N}`);
            const rows = Math.min(t.keyRows.length, 6) + 1;
            ok(t.total === real, 'MT-STRETCH', `${at}: ${N} has ${real} ways of ${k} numbers${no1 ? '' : ' (1 is not excluded)'}, the key counts ${t.total}`);
            ok(new Set([t.example, ...t.keyRows].map((r) => (form === 'missing' ? [r[0], r[1], r[3]] : r.slice(0, k)).slice().sort((x, y) => x - y).join())).size === t.keyRows.length + 1, 'MT-STRETCH', `${at}: a way is listed twice (${rows})`);
        }
    }
}
// MT-LIVE (critic r3 P1): a practice card or a quiz (no place on a page) keeps the pair its option names
for (const band of [60, 100]) for (const form of ['solve', 'both', 'missing']) {
    resetPageDeals();
    for (let i = 0; i < 30; i++) {
        const f = generateQuestionFor({ category: 'multiplication', skill: 'multiply_three_numbers', range: 100, decimals: 0, opts: { mtForm: form, mtBand: band, mtPair: 'ten' }, seed: 101 + 13 * i }).cell.payload.f;
        ok(f.includes(2) && f.includes(5), 'MT-LIVE', `${form} band ${band} card ${i + 1}: ${f.join(' × ')} holds no 2 and 5`);
    }
}
ok(Math.min(wrongLines.top, wrongLines.bottom) >= 0.25 * (wrongLines.top + wrongLines.bottom), 'MT-WRONG', `the error stands in the top way ${wrongLines.top} times, in the bottom way ${wrongLines.bottom}`);

for (const id of ['mult-three-easy-pair', 'mult-three-two-ways', 'mult-three-missing']) {
    const r = ROUTINES[id];
    for (const t of [r.chant, ...r.steps.map((s) => s.text)]) ok(!/last one/i.test(t), 'MT-WORDS', `${id}: "${t}"`);
    for (const v of r.vocab.filter((x) => x.word === 'factor')) ok(v.picture.ring || /^\d+$/.test(v.picture.text), 'MT-VOCAB', `${id}: "${v.picture.text}" for "factor" rings no number`);
}
for (const t of getProvider('multiplication', SKILL.solve).strings({ opts: {} }).steps) ok(!/last one/i.test(t), 'MT-WORDS', `provider: "${t}"`);
for (const id of Object.values(SKILL)) {
    ok(LESSONS[`skill:multiplication:${id}`].warmup.every((w) => w.noTurnaround), 'MT-WARM', `${id}: two Warm-up sources of the same facts, and nothing stops one fact from printing twice`);
}

const TITLE = { solve: 'I Can multiply three numbers', both: 'I Can multiply three numbers both ways', missing: 'I Can find a missing factor in three numbers' };
for (const [own, id] of Object.entries(SKILL)) for (const form of [undefined, ...Object.keys(TITLE)]) {
    const got = skillMeta({ categoryId: 'multiplication', skillId: id, opts: form ? { mtForm: form } : undefined }).iCan;
    ok(got === TITLE[form || own], 'MT-TITLE', `${id}, Task ${form || 'not set'}: titled "${got}", not "${TITLE[form || own]}"`);
}

for (const [rule, list] of bad) { log(`  FAIL ${rule} (${list.length})`); for (const m of [...new Set(list)].slice(0, 4)) log(`       ${m}`); }
log(bad.size ? `ws-mult-three-unit: FAIL (${bad.size} rule(s), ${[...bad.values()].reduce((a, b) => a + b.length, 0)} finding(s))` : `ws-mult-three-unit: OK (${checks} checks)`);
process.exit(bad.size ? 1 : 0);
