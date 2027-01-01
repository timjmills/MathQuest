#!/usr/bin/env node
// ws-maths-first — MATHS FIRST: a few thousand problems per skill are checked in plain node before one page is drawn.
// (Owner's coordinator, 2026-12-31, speed-up tip 2. A wrong key found by a critic costs a round of page checks; here it costs seconds.)
//
//   node tests/scripts/ws-maths-first.mjs --skill placevalue:compare,addition:add     # 2,000 default problems + 200 for every offered option value
//   node tests/scripts/ws-maths-first.mjs                          # every live skill (--n 240 is quick enough for a sweep)
//   node tests/scripts/ws-maths-first.mjs --skill a:b --n 5000 --per-value 500 --json out.json --report-only --no-baseline
//   node tests/scripts/ws-maths-first.mjs --write-baseline         # re-pin design/audit/baselines/maths-first.json (whole sweep, or merges --skill)
//   node tests/scripts/ws-maths-first.mjs --self-test
//
// WHAT IT CHECKS (each problem comes from generateQuestionFor, seeded, dealt in pages of 12 as a sheet deals them)
//   KEY       the answer is worked out AGAIN from the printed sum with exact fractions, by code that shares nothing with the app:
//             "a op b = ?", chains with × ÷ before + −, brackets, a missing number ("65 − ___ = 20 + 30"), "a R b", decimals,
//             fractions, and < > = signs. A problem that is not a printed sum (a story, a picture) is NOT judged, and the report
//             says how many were: it is never counted as checked. A number split into parts (cell `part-whole`) is judged from its
//             drawing at M and L: partsFaults adds up the numbers the boxes print, and counts the blocks.
//   ANSWER    no answer, NaN, "undefined" or [object Object] in the answer or in the words of the problem; the generator threw
//   CHOICES   the right choice is there exactly once; no two choices alike or worth the same as the right one (in a "click ALL equal to" set too); "click all" ids and marks agree
//   RANGE     a name that says "within N": sum, first number of a − or ÷, or product at most N (CLAUDE.md: "within N" bounds the answer)
//   WRONG     the provider's wrong answer (error analysis, True or False?) is not the right answer
//   REPEATS   a page of 12, dealt with the app's own retries (print-sheet.js, page-deal.js retryPlace), holds no problem twice while the option set dealt 36 or more different ones (a set that small prints short
//             pages, which ws-node-lint REPEATS judges)
//
// `ws-maths-first: OK (...)` exit 0; `FAIL (n)` exit 1; usage / set-up error exit 2. ws-precritic runs it before any page is drawn and
// stops there on FAIL. Known faults of passed skills are pinned (kind and skill); a new kind of fault in a skill FAILS.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const ROOT = resolve(process.env.MQ_ROOT || HERE);
const TOOL = 'ws-maths-first';
const A = process.argv.slice(2);
const has = (f) => A.includes(f);
const arg = (f, d) => { const i = A.indexOf(f); return i >= 0 && i + 1 < A.length ? A[i + 1] : d; };
const say = (s) => process.stdout.write(s + '\n');
const PAGE = 12, TRIES = 40;      // print-sheet.js RETRIES

/* ------------------------------------------------------------------ exact numbers */
const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a || 1n; };
export const fr = (n, d = 1n) => { if (d === 0n) return null; if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d); return { n: n / g, d: d / g }; };
const same = (a, b) => !!a && !!b && a.n === b.n && a.d === b.d;
const cmp = (a, b) => { const x = a.n * b.d - b.n * a.d; return x < 0n ? -1 : x > 0n ? 1 : 0; };
const OPS = {
    '+': (a, b) => fr(a.n * b.d + b.n * a.d, a.d * b.d), '-': (a, b) => fr(a.n * b.d - b.n * a.d, a.d * b.d),
    '*': (a, b) => fr(a.n * b.n, a.d * b.d), '/': (a, b) => fr(a.n * b.d, a.d * b.n),
};
/** A printed number as a fraction: "1,234", "3.60", "2/5", "1 3/4", "−7", "25%"; null for anything else. Pure. */
export function num(s) {
    const t = String(s).trim().replace(/−/g, '-').replace(/(\d),(?=\d{3}(\D|$))/g, '$1');
    let m = /^(-?)(\d+) (\d+)\/(\d+)$/.exec(t);
    if (m) { const v = fr(BigInt(m[2]) * BigInt(m[4]) + BigInt(m[3]), BigInt(m[4])); return v && (m[1] ? fr(-v.n, v.d) : v); }
    m = /^(-?\d+)\/(\d+)$/.exec(t); if (m) return fr(BigInt(m[1]), BigInt(m[2]));
    m = /^(-?)(\d*)(?:\.(\d+))?(%?)$/.exec(t); if (!m || (!m[2] && !m[3])) return null;
    const dec = m[3] || '';
    const v = fr(BigInt((m[2] || '0') + dec) * (m[1] ? -1n : 1n), 10n ** BigInt(dec.length) * (m[4] ? 100n : 1n));
    return v;
}
/** The value of a printed expression, or null when any part of it is not a number, a sign or a bracket. Pure. */
export function value(src) {
    const s = String(src).replace(/[−–]/g, '-').replace(/[×·]/g, '*').replace(/÷/g, ' : ').replace(/(\d),(?=\d{3}(\D|$))/g, '$1').trim();
    const tok = s.match(/\d+ \d+\/\d+|\d+\/\d+|\d*\.?\d+%?|[-+*():]|\S/g) || [];
    let i = 0;
    const atom = () => {
        if (tok[i] === '(') { i++; const v = sum(); if (tok[i] !== ')') return null; i++; return v; }
        if (tok[i] === '-') { i++; const v = atom(); return v && fr(-v.n, v.d); }
        return i < tok.length ? num(tok[i++]) : null;
    };
    const prod = () => { let v = atom(); while (v && (tok[i] === '*' || tok[i] === ':')) { const o = tok[i++] === '*' ? '*' : '/'; const w = atom(); v = w && OPS[o](v, w); } return v; };
    const sum = () => { let v = prod(); while (v && (tok[i] === '+' || tok[i] === '-')) { const o = tok[i++]; const w = prod(); v = w && OPS[o](v, w); } return v; };
    const v = tok.length ? sum() : null;
    return i === tok.length ? v : null;
}
const plain = (h) => String(h == null ? '' : h).replace(/<[^>]*>/g, ' ').replace(/&minus;/g, '−').replace(/&times;/g, '×').replace(/&divide;/g, '÷').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;|&amp;/g, ' ').replace(/\s+/g, ' ').trim();
const BLANK = /_{2,}|\?|□|▢/g;

/** Judge one problem's key from its printed sum. -> null (not a printed sum), {ok: true, sum} or {ok: false, why}. Pure. */
export function keyOf(q) {
    if (/<(svg|sup|sub|table|span|div)/i.test(String(q.text))) return null;      // drawn fractions and powers do not survive as text
    let t = plain(q.text).replace(/\?$/, (m, at, all) => (/=\s*\?$/.test(all) || (all.match(BLANK) || []).length === 1 ? m : ''));
    t = t.replace(/^[^:=]{0,40}:\s+(?=[-−(\d_?])/, '').trim();
    if (/[A-Za-z]/.test(t) || !/[\d]/.test(t)) return null;
    const ans = typeof q.ans === 'number' ? String(q.ans) : typeof q.ans === 'string' ? q.ans.trim() : null;
    if (ans === null) return null;
    const holes = (t.match(BLANK) || []).length;
    if (holes !== 1) return null;
    if (/^[<>=]$/.test(ans)) {
        if (/[<>=≈]/.test(t)) return null;
        const [l, r] = t.split(BLANK).map(value);
        if (!l || !r) return null;
        const want = '<=>'[cmp(l, r) + 1];
        return want === ans ? { ok: true, sum: null } : { ok: false, why: `"${t}" is ${want}, the key says ${ans}` };
    }
    const sides = t.split('=');
    if (sides.length !== 2 || /[<>≈≠]/.test(t)) return null;
    const lone = sides.findIndex((s) => s.replace(BLANK, '').trim() === '');
    if (lone >= 0) {
        const src = sides[1 - lone], v = value(src);
        if (!v) return null;
        const m = /^(\S+)\s*(?:R|r|remainder)\s*(\d+)$/.exec(ans), two = /^\s*([\d,]+)\s*÷\s*([\d,]+)\s*$/.exec(src);
        const sum = operands(src, v);
        if (m) {
            if (!two) return null;
            const a = BigInt(two[1].replace(/,/g, '')), b = BigInt(two[2].replace(/,/g, '')), w = `${a / b} R ${a % b}`;
            return b && `${m[1].replace(/,/g, '')} R ${m[2]}` === w ? { ok: true, sum } : { ok: false, why: `"${src.trim()}" is ${w}, the key says ${ans}` };
        }
        const k = num(ans);
        if (!k) return null;
        return same(k, v) ? { ok: true, sum } : { ok: false, why: `"${src.trim()}" is ${show(v)}, the key says ${ans}` };
    }
    const k = num(ans);
    if (!k) return null;
    const [l, r] = sides.map((s) => value(s.replace(BLANK, ` (${ans}) `)));
    if (!l || !r) return null;
    return same(l, r) ? { ok: true, sum: null } : { ok: false, why: `"${t}" does not balance with ${ans}: ${show(l)} and ${show(r)}` };
}
const show = (v) => (v.d === 1n ? `${v.n}` : `${v.n}/${v.d}`);
/** {op, a, b, v} of a plain two-number sum; null otherwise. */
function operands(src, v) {
    const m = /^\s*([\d.,]+)\s*([+−–×÷-])\s*([\d.,]+)\s*$/.exec(src);
    return m ? { op: m[2].replace(/[–-]/, '−'), a: num(m[1]), b: num(m[3]), v } : null;
}

/** "Click ALL ... equal to / equivalent to N": a choice marked wrong that is worth what the right ones are worth (1/3 × 2/2 for
 *  1/2 × 2/3). Judged only when every right choice that is a printed sum is worth the same. Pure. */
export function worthFaults(text, o) {
    if (!/\b(equal to|equivalent to|same value|worth)\b/i.test(plain(text)) || /\bnot\b/i.test(plain(text))) return [];
    const worth = (x) => value(plain(x.label).replace(/\b1\/\(/g, '1 ÷ ('));
    const right = o.filter((x) => x.correct).map(worth).filter(Boolean);
    if (!right.length || right.some((v) => !same(v, right[0]))) return [];
    return o.filter((x) => !x.correct && same(worth(x), right[0])).map((x) => `${plain(x.label)} is marked wrong but is worth ${show(right[0])} ("${plain(text).slice(0, 70)}")`);
}
/** The faults of the choices. Pure. */
export function choiceFaults(q) {
    const o = Array.isArray(q.options) ? q.options : [], bad = [];
    if (!o.length) return bad;
    if (typeof o[0] === 'object' && o[0]) {
        if (!('correct' in o[0]) || !Array.isArray(q.ans)) return bad;
        const ids = o.filter((x) => x.correct).map((x) => String(x.id)).sort().join(), key = q.ans.map(String).sort().join();
        if (ids !== key) bad.push(`the key says ${key || 'none'}, the choices marked right are ${ids || 'none'}`);
        const labels = o.map((x) => plain(x.label)).filter(Boolean);
        // (pictures repeat on purpose: "click 4 of the 12 stars")
        for (const t of worthFaults(q.text, o)) bad.push(t);
        if (labels.some((x) => /\d/.test(x)) && new Set(labels).size !== labels.length) bad.push(`two choices alike: ${labels.join(' | ')}`);
        return bad;
    }
    const s = o.map((x) => String(x).trim()), k = String(q.ans).trim();
    if (new Set(s).size !== s.length) bad.push(`two choices alike: ${s.map(plain).join(' | ')}`);
    if (typeof q.ans !== 'object' && !s.includes(k)) bad.push(`the answer ${plain(k)} is not among ${s.map(plain).join(' | ')}`);
    const v = num(k);
    // (a skill about equal forms may offer 1/2 and 2/4 on purpose only when the task is the form: that is the same printed value here, so whole numbers and decimals only)
    if (v && !/[/%]/.test(k)) for (const x of s) if (x !== k && !/[/%]/.test(x) && same(num(x), v)) bad.push(`${x} is worth the same as the answer ${k}`);
    return bad;
}
const BROKEN = /\bundefined\b|\bNaN\b|\[object |\bnull\b|\bInfinity\b/;
export function answerFaults(q) {
    const bad = [], a = q.ans;
    if (a === undefined || a === null || a === '' || (typeof a === 'number' && !Number.isFinite(a)) || (Array.isArray(a) && !a.length)) bad.push(`the answer is ${JSON.stringify(a) ?? 'undefined'}`);
    else if (BROKEN.test(typeof a === 'object' ? JSON.stringify(a) : String(a))) bad.push(`the answer reads ${plain(typeof a === 'object' ? JSON.stringify(a) : a).slice(0, 60)}`);
    if (BROKEN.test(plain(q.text))) bad.push(`the problem reads "${plain(q.text).slice(0, 80)}"`);
    return bad;
}
/** "within N" in the id or the label -> N as a fraction. Pure. */
export function withinOf(id, label) {
    const m = /\bwithin[ _]([\d,]+)/i.exec(String(label)) || /within_(\d+)/.exec(id);
    return m ? num(m[1]) : null;
}
export function rangeFault(N, s) {
    if (!N || !s) return null;
    const top = s.op === '−' || s.op === '÷' ? s.a : s.v;
    return top && cmp(top, N) > 0 ? `${show(s.a)} ${s.op} ${show(s.b)}: ${show(top)} is over ${show(N)}` : null;
}
const sigOf = (q) => (typeof q.dupKey === 'string' && q.dupKey) || JSON.stringify([plain(q.text), q.answerType === 'multi-select-check' ? '' : q.ans, (Array.isArray(q.options) ? q.options : []).map((x) => (x && typeof x === 'object' ? `${plain(x.label)}${x.correct}` : plain(x))).sort(), q.cell && q.cell.payload, q.cell ? '' : String(q.visual || '')]).replace(/"uid":"[^"]*",?/g, '').replace(/\bid=\\"[^"\\]*\\"|#[\w-]+/g, '');

/* ------------------------------------------------------------------ self-test */
function selfTest() {
    const bad = []; let n = 0;
    const eq = (name, got, want) => { n++; const j = (x) => JSON.stringify(x, (_, v) => (typeof v === 'bigint' ? String(v) : v)); if (j(got) !== j(want)) bad.push(`${name}: got ${j(got)}, want ${j(want)}`); };
    const K = (text, ans) => { const r = keyOf({ text, ans }); return r ? r.ok : null; };
    eq('a sum', K('17 − 8 = ?', 9), true); eq('a wrong key', K('17 − 8 = ?', 8), false);
    eq('thousands', K('2,961 ÷ 47 = ?', 63), true); eq('order of operations', K('2 + 3 × 4 = ?', 14), true); eq('read left to right', K('2 + 3 × 4 = ?', 20), false);
    eq('brackets', K('(2 + 3) × 4 = ?', 20), true); eq('decimals are exact', K('0.1 + 0.2 = ?', 0.3), true); eq('a float slip', K('0.1 + 0.2 = ?', 0.1 + 0.2), false);
    eq('remainder', K('507 ÷ 4 = ?', '126 R 3'), true); eq('wrong remainder', K('507 ÷ 4 = ?', '126 R 2'), false);
    eq('a missing number', K('Make both sides equal: 65 − ___ = 20 + 30', 15), true); eq('a wrong missing number', K('65 − ___ = 20 + 30', 25), false);
    eq('a sign', K('Compare: 735 ___ 732', '>'), true); eq('a wrong sign', K('Compare: -5 ___ 4', '>'), false); eq('equal by value', K('0.5 ___ 0.50', '='), true);
    eq('fractions', K('4/6 − 3/6 = ?', '1/6'), true); eq('an equal form', K('1/4 + 1/4 = ?', '2/4'), true);
    eq('a story is not judged', K('Mia has 4 cups. How many?', 4), null); eq('an estimate is not judged', K('77 × 5 ≈ ___', 400), null); eq('two blanks are not judged', K('___ + ___ = 9', 4), null);
    eq('negative answer', K('3 − 8 = ?', -5), true); eq('subtracting a negative', K('3 − (-8) = ?', 11), true);
    eq('good choices', choiceFaults({ ans: '3', options: ['1', '2', '3'] }), []); eq('no right choice', choiceFaults({ ans: '4', options: ['1', '2'] }).length, 1);
    eq('two alike', choiceFaults({ ans: '1', options: ['1', '2', '2'] }).length, 1); eq('worth the same', choiceFaults({ ans: '0.5', options: ['0.50', '0.5'] }).length, 1);
    eq('click all', choiceFaults({ ans: ['a'], options: [{ id: 'a', label: 'x', correct: true }, { id: 'b', label: 'y', correct: true }] }).length, 1);
    eq('pictures may repeat', choiceFaults({ ans: ['a'], options: [{ id: 'a', label: '⭐', correct: true }, { id: 'b', label: '⭐', correct: false }] }), []);
    const W = (t, r, w) => worthFaults(t, [...r.map((label) => ({ label, correct: true })), ...w.map((label) => ({ label, correct: false }))]).length;
    eq('a wrong choice worth the right one', [W('Click ALL expressions equal to 1/2 × 2/3.', ['1/2 × 2/3', '2/6'], ['1/3 × 2/2', '2/3']), W('Click ALL fractions equivalent to 2/4.', ['1/2'], ['2/3']), W('Click ALL expressions equal to 1/4 ÷ 2.', ['1/8'], ['1/(4 × 2)'])], [1, 0, 1]);
    eq('a click-all that is not about worth', W('Click ALL the numbers you need.', ['5'], ['5']), 0);
    eq('no answer', [answerFaults({ text: 'x', ans: NaN }).length, answerFaults({ text: 'x undefined', ans: 0 }).length, answerFaults({ text: 'x', ans: 0 }).length], [1, 1, 0]);
    const S = (t, a) => keyOf({ text: t, ans: a }).sum, T = withinOf('add_20', 'Add within 20');
    eq('within: the answer', [!!rangeFault(T, S('15 + 6 = ?', 21)), !!rangeFault(T, S('15 + 5 = ?', 20)), !!rangeFault(T, S('21 − 3 = ?', 18))], [true, false, true]);
    eq('within: no such name', withinOf('add', 'Add'), null);
    const PW = (w, parts, cls = 'part', extra = '') => `<div class="pw-${cls}"><i data-pw-whole="1">${w}</i>${parts.map((x) => (x === null || Array.isArray(x) ? `<i data-ws-slot="answer">${x ? x[0] : ''}</i>` : `<i data-pw-given="1">${x}</i>`)).join('')}${extra}</div>`;
    const pf = (w, page, key, ans, e = '', e2 = e) => partsFaults({ ans }, PW(w, page, 'part', e), PW(w, key, 'part', e2)).length > 0;
    const BL = (t, o, r) => `<svg class="pw-blocks"><g data-pw-group="0">${'<r data-pw-ten="1"/>'.repeat(t)}</g>${r ? '<r data-pw-ring="1"/>' : ''}<g data-pw-group="1"><r data-pw-ten="1"/>${'<r data-pw-one="1"/>'.repeat(o)}</g></svg>`;
    eq('parts: right', pf('45', ['30', null], ['30', ['15']], 15), false); eq('parts: a wrong key', pf('45', ['30', null], ['30', ['5']], 5), true); eq('parts: the answer printed', pf('45', ['30', ['15']], ['30', ['15']], 15), true);
    eq('parts: a part of 0', pf('45', ['45', null], ['45', ['0']], 0), true); eq('parts: not tens', pf('45', ['33', null], ['33', ['12']], 12), true); eq('parts: key and answer differ', pf('45', ['30', null], ['30', ['15']], 5), true);
    eq('parts: blocks', [pf('45', ['30', null], ['30', ['15']], 15, BL(3, 5, 1)), pf('45', ['30', null], ['30', ['15']], 15, BL(3, 4, 1)), pf('45', ['30', null], ['30', ['15']], 15, BL(3, 5, 0))], [false, true, true]);
    say(bad.length ? bad.map((b) => `  ${b}`).join('\n') : ''); say(`${TOOL} --self-test: ${bad.length ? `FAIL (${bad.length} of ${n})` : `OK (${n} cases)`}`);
    process.exit(bad.length ? 1 : 0);
}

/* ------------------------------------------------------------------ a number split into parts (cell `part-whole`, lane flexpart 2027-01-01) */
/**
 * The key of a part-whole item, worked out again from the DRAWING: only the numbers the boxes print are read (nothing of the payload or the
 * generator). Every row of parts must add up to the whole, on the key; the pupil page leaves exactly the missing boxes empty; no part is 0 or a
 * repeat of its neighbour; the split is place value (the first part ends in a 0, and nothing is exchanged: no place of the rest passes the
 * whole's own); the blocks count up to the whole, those of a ringed group to a part that is given, and no number of blocks is printed.
 */
export function partsFaults(q, page, key) {
    const bad = [], n = (s) => Number(String(s).replace(/,/g, ''));
    const read = (h) => [...h.matchAll(/data-(?:pw-(whole|given)|ws-slot)="(\w+)"[^>]*>([^<]*)</g)].map((m) => ({ kind: m[1] || 'slot', id: m[2], text: m[3].trim() }));
    const P = read(page), K = read(key), whole = P.filter((b) => b.kind === 'whole');
    if (whole.length !== 1 || !(n(whole[0].text) > 0)) return ['the whole is not printed once'];
    const W = n(whole[0].text), per = /pw-three/.test(page) ? 3 : 2, rows = (L) => { const l = L.filter((b) => b.kind !== 'whole'), out = []; for (let i = 0; i < l.length; i += per) out.push(l.slice(i, i + per)); return out; };
    const pr = rows(P), kr = rows(K);
    if (pr.length !== (/pw-ways/.test(page) ? 3 : 1) || pr.length !== kr.length) bad.push(`${pr.length} row(s) of parts`);
    const wrote = [];
    kr.forEach((r, j) => {
        const v = r.map((b) => n(b.text)), sum = v.reduce((a, x) => a + x, 0);
        if (r.length !== per || v.some((x) => !(x > 0))) bad.push(`a part is missing or 0: ${r.map((b) => b.text).join(' + ')}`);
        if (sum !== W) bad.push(`${v.join(' + ')} = ${sum}, the whole is ${W}`);
        if (new Set(v).size !== v.length) bad.push(`two parts alike: ${v.join(' + ')}`);
        if (v[0] % 10) bad.push(`the first part ${v[0]} is not made of tens`);
        const rp = pr[j] || [], empty = rp.filter((b) => b.kind === 'slot');
        if (empty.length !== 1 || empty[0].text !== '') bad.push(`the pupil page has ${empty.length} box(es) to write in, holding "${empty.map((b) => b.text).join()}"`);
        rp.forEach((b, i) => { if (b.kind === 'given' && n(b.text) !== v[i]) bad.push(`the page prints ${b.text}, the key ${v[i]}`); if (b.kind === 'slot') wrote.push(v[i]); });
        // no exchange: taken away from the whole from the left, every place still has enough
        let left = W; for (const x of v.slice(0, -1)) { const s = String(x).replace(/0+$/, ''), u = 10 ** (String(x).length - s.length); if (Math.floor(left / u) < x / u) bad.push(`${x} does not come out of ${left}`); left -= x; }
    });
    const ans = String(q.ans).split(/,\s+/).map(n);
    if (ans.join() !== wrote.join()) bad.push(`the answer is ${q.ans}, the boxes need ${wrote.join(', ')}`);
    if (new Set(kr.map((r) => r.map((b) => b.text).join())).size !== kr.length) bad.push('a line comes twice');
    if (/pw-blocks/.test(page)) {
        const worth = (h) => 100 * (h.match(/data-pw-hundred/g) || []).length + 10 * (h.match(/data-pw-ten/g) || []).length + (h.match(/data-pw-one/g) || []).length;
        const gs = page.split(/data-pw-group="/).slice(1).map((g) => ({ i: Number(g[0]), v: worth(g), ring: /data-pw-ring/.test(g) }));
        const sum = gs.reduce((a, g) => a + g.v, 0);
        if (sum !== W) bad.push(`the blocks make ${sum}, the whole is ${W}`);
        if (pr.length === 1) gs.forEach((g) => { const b = pr[0][g.i]; if (b && g.ring !== (b.kind === 'given')) bad.push(`a ring round the ${b.kind === 'slot' ? 'missing' : 'wrong'} part`); if (kr[0][g.i] && n(kr[0][g.i].text) !== g.v) bad.push(`${g.v} in blocks, ${kr[0][g.i].text} in the box`); });
        else if (gs.some((g) => g.ring)) bad.push('a ring on a page of many ways');
        if (/<text/.test(page)) bad.push('a number printed on the blocks');
    }
    return bad;
}

/* ------------------------------------------------------------------ the run */
async function main() {
    if (has('--self-test')) return selfTest();
    const { loadApp, fnv } = await import('./ws-card-rulings.mjs');
    const app = await loadApp(ROOT);
    const deal = await import(pathToFileURL(join(ROOT, 'js/modules/page-deal.js')).href);
    const place = deal.retryPlace || ((at, k, fixed) => (k >= fixed ? at + 6 * (k - fixed + 1) + (k % 5) : at));     // (a tree older than the shared rule)
    for (const k of ['log', 'warn', 'info', 'debug']) console[k] = () => {};
    const kit = await import(pathToFileURL(join(ROOT, 'js/modules/sheet/index.js')).href);
    try { await import(pathToFileURL(join(ROOT, 'js/modules/print-generate.js')).href); } catch (e) { /* providers only */ }
    const live = [];
    for (const c of Object.keys(app.data.SKILLS)) for (const s of app.data.SKILLS[c]) if (!s.retired && !s.tombstone) live.push({ c, s: s.v, key: `${c}:${s.v}`, label: s.l || '' });
    const want = arg('--skill', '').split(',').map((x) => x.trim()).filter(Boolean);
    const missing = want.filter((k) => !live.some((x) => x.key === k));
    if (missing.length) { say(`${TOOL}: no live skill ${missing.join(', ')}`); process.exit(2); }
    const run = want.length ? live.filter((x) => want.includes(x.key)) : live;
    const N = Number(arg('--n', want.length ? 2000 : 240)), PER = Number(arg('--per-value', want.length ? 200 : 24));
    if (!(N > 0) || !(PER >= 0)) { say(`${TOOL}: --n and --per-value need numbers`); process.exit(2); }

    const found = new Map(), stats = {};
    let made = 0, judged = 0;
    for (const x of run) {
        const N0 = withinOf(x.s, x.label), base = fnv(x.key), st = stats[x.key] = { made: 0, judged: 0, none: 0 };
        const find = (kind, text, opts, seed) => {
            const id = `${x.key}|${kind}`, e = found.get(id) || { skill: x.key, kind, count: 0, examples: [] };
            e.count++; if (e.examples.length < 3) e.examples.push(`${text}${Object.keys(opts).length ? ` [${JSON.stringify(opts)}]` : ''} (seed ${seed})`); found.set(id, e);
        };
        const sets = [{ opts: {}, n: N }];
        let offered = []; try { offered = app.so.offeredOptionsFor(x.c, x.s) || []; } catch (e) { find('ANSWER', `the option list threw: ${e.message}`, {}, 0); }
        if (PER) for (const o of offered) for (const v of o.values || []) sets.push({ opts: { [o.id]: o.multi ? [v.v ?? v.value ?? v] : v.v ?? v.value ?? v }, n: PER });
        const provider = (() => { try { return kit.getProvider(x.c, x.s); } catch (e) { return null; } })();
        for (const { opts, n } of sets) {
            const pool = new Set(), pages = [];
            for (let p = 0; p < n; p += PAGE) {
                const page = [];
                for (let i = 0; i < Math.min(PAGE, n - p); i++) {
                    let q = null, sig = null, seed = 0;
                    for (let k = 0; k <= TRIES; k++) {
                        seed = (base + p * 7 + i + 7919 * k) >>> 0;
                        try { q = app.gq.generateQuestionFor({ category: x.c, skill: x.s, opts, seed, itemIndex: place(i, k, TRIES / 2), itemCount: PAGE }); } catch (e) { find('ANSWER', `the generator threw: ${e.message}`, opts, seed); q = null; break; }
                        if (!q) break;
                        sig = sigOf(q); if (!page.some((y) => y.sig === sig)) break;
                    }
                    st.made++; made++;
                    if (!q) { st.none++; continue; }
                    page.push({ sig, q, seed }); pool.add(sig);
                    for (const t of answerFaults(q)) find('ANSWER', t, opts, seed);
                    for (const t of choiceFaults(q)) find('CHOICES', t, opts, seed);
                    const k = keyOf(q);
                    if (q.cell && q.cell.template === 'part-whole') {       // a drawing: the key added up from the numbers in its boxes, at both sizes
                        st.judged++; judged++;
                        for (const size of ['L', 'M']) {
                            const draw = (state) => kit.renderCell(q, { mode: state === 'blank' ? 'print' : 'key', size, look: 'ican', state });
                            for (const t of partsFaults(q, draw('blank'), draw('answered'))) find('KEY', `${size}: ${t}`, opts, seed);
                        }
                    } else if (k) { st.judged++; judged++; if (!k.ok) find('KEY', k.why, opts, seed); const r = k.ok && rangeFault(N0, k.sum); if (r) find('RANGE', r, opts, seed); }
                    if (provider && typeof provider.wrongAnswer === 'function') {
                        let w = null; try { w = provider.wrongAnswer(q); } catch (e) { find('WRONG', `wrongAnswer threw: ${e.message}`, opts, seed); }
                        const wv = w && typeof w === 'object' ? w.value : w;
                        if (wv !== null && wv !== undefined && typeof q.ans !== 'object' && !(w && w.slots) && (String(wv).trim() === String(q.ans).trim() || (typeof q.ans === 'number' && same(num(wv), num(q.ans))))) find('WRONG', `"${plain(q.text).slice(0, 60)}": the wrong answer ${wv} is the right one`, opts, seed);
                    }
                }
                pages.push(page);
            }
            if (pool.size >= 3 * PAGE) for (const page of pages) { const seen = new Set(); for (const y of page) { if (seen.has(y.sig)) find('REPEATS', `"${plain(y.q.text).slice(0, 70)}" twice on one page of ${PAGE}`, opts, y.seed); seen.add(y.sig); } }
        }
    }
    const list = [...found.values()];
    const file = join(HERE, 'design/audit/baselines/maths-first.json');
    const pins = !has('--no-baseline') && existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : { faults: {} };
    if (has('--write-baseline')) {
        const keep = Object.fromEntries(Object.entries(pins.faults).filter(([k]) => !run.some((x) => k.startsWith(`${x.key}|`))));
        for (const f of list) keep[`${f.skill}|${f.kind}`] = f.examples[0];
        writeFileSync(file, JSON.stringify({ note: 'Known faults ws-maths-first found on live skills (kind per skill, with one example). It may only shrink: fix the skill, then --write-baseline --skill <it>.', faults: Object.fromEntries(Object.entries(keep).sort()) }, null, 1) + '\n');
        say(`${TOOL}: wrote ${Object.keys(keep).length} pinned fault(s)`); process.exit(0);
    }
    const fresh = list.filter((f) => !pins.faults[`${f.skill}|${f.kind}`]);
    for (const f of list) { const p = !fresh.includes(f); if (p && !want.length) continue; say(`  ${p ? 'pinned' : 'FAIL  '} ${f.kind} ${f.skill}: ${f.count} problem(s)`); for (const e of f.examples) say(`           ${e}`); }
    if (want.length) for (const x of run) { const s = stats[x.key]; say(`  ${x.key}: ${s.made} problems, ${s.judged} keys worked out again${s.judged < s.made - s.none ? `, ${s.made - s.none - s.judged} not a printed sum (key not checked here)` : ''}${s.none ? `, ${s.none} refused` : ''}`); }
    if (arg('--json', null)) writeFileSync(resolve(arg('--json')), JSON.stringify({ tool: TOOL, stats, faults: list }, null, 1));
    const sum = `${run.length} skill(s), ${made} problems, ${judged} keys worked out again${list.length - fresh.length ? `, ${list.length - fresh.length} pinned fault(s)` : ''}`;
    say(`${TOOL}: ${fresh.length ? `FAIL (${fresh.length}; ${sum})` : `OK (${sum})`}`);
    process.exit(fresh.length && !has('--report-only') ? 1 : 0);
}
main().catch((e) => { say(`${TOOL}: ERROR ${e && e.stack || e}`); process.exit(2); });
