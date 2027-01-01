#!/usr/bin/env node
// ws-shift-chart: the decimal shift chart of "Multiply and Divide by 10, 100, 1,000" (option "Digits in the first number").
// Every rule is a fault the first review found:
//   RUN     1-digit items never go 4, 5, 6 (or 6, 5, 4): a pupil could count instead of divide
//   SIZES   a page of 1- and 2-digit numbers takes turns, so Guided holds one of each
//   ZERO    every 0 the answer adds is named by the page's steps and by the worked steps
//   STATE   each Model state after the first draws something new, and the last one shows the answer
//   POINT   finished work never ends in a bare point (80.)
//   WIDTH   the columns carry a minimum width, so a narrow cell never squeezes them
//   SCREEN  (--screen, a browser) card, worksheet and quiz type into the chart's own row: no second answer place, the digits
//           join with the point, a missing 0 is never right
//   GAP     (--screen) on the printed Model each chart stands at least 3 mm above the line under it
//   node tests/scripts/ws-shift-chart.mjs [--screen]       (about 2 s; about 15 s with --screen)
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = process.env.MQ_ROOT ? path.resolve(process.env.MQ_ROOT) : path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
globalThis.window = globalThis;
const log = console.log; console.log = () => {};
const imp = (f) => import(path.join(ROOT, 'js/modules', f));
const { generateQuestionFor } = await imp('generate-question.js');
await imp('pv-support-cell.js');
const S = await imp('sheet/index.js');
const C = await imp('sheet/contract.js');
await imp('sheet/providers/pv.js');
const L = await imp('support-ladder.js');
const { sizeTurns } = await imp('sheet/lesson-pages/common.js').catch(() => ({}));
console.log = log;
const fails = new Map();
const fail = (rule, why) => { const l = fails.get(rule) || []; l.push(why); fails.set(rule, l); };
const deal = (o, seed, i) => generateQuestionFor({ category: 'placevalue', skill: 'place_value_10x', opts: { op: '/', power: [10], decimals: true, ...o }, seed: seed + i, itemIndex: i });
const plain = (h) => String(h).replace(/<[^>]+>/g, '');
const P = C.getProvider('placevalue', 'place_value_10x');
for (let seed = 1; seed <= 200; seed++) {
    const n = Array.from({ length: 27 }, (_, i) => deal({ digits: '1' }, seed * 101, i).pv.n);
    for (let i = 2; i < n.length; i++) if (Math.abs(n[i] - n[i - 1]) === 1 && n[i] - n[i - 1] === n[i - 1] - n[i - 2]) { fail('RUN', `seed ${seed * 101}: ${n.slice(i - 2, i + 1).join(', ')}`); break; }
    for (let b = 0; b < 27; b += 9) if (new Set(n.slice(b, b + 9)).size !== 9) fail('RUN', `seed ${seed * 101}: a number comes back before all nine are used`);
}
{
    const items = Array.from({ length: 12 }, (_, i) => ({ q: deal({ digits: '1-2' }, 900, i) })).filter((_, i) => i !== 1 && i !== 3);
    const t = sizeTurns ? sizeTurns(items).map((it) => String(it.q.pv.n).length) : [];
    if (t.length !== 10 || t.slice(0, 8).some((v, i) => v !== (i % 2 ? 2 : 1))) fail('SIZES', `sizes ${t.join(' ') || 'no turns'}`);
}
for (const [digits, power] of [['1', 10], ['2', 10], ['1', 100], ['2', 100], ['1-2', 100], ['1-2', 1000]]) for (let i = 0; i < 8; i++) {
    const q = deal({ digits, power: [power] }, 4242, i); const at = `${q.pv.n} ÷ ${power}`;
    const text = String(q.ans);
    const added = text.startsWith('0.') ? ['ones', ...['tenths', 'hundredths', 'thousandths'].slice(0, /^0\.(0*)/.exec(text)[1].length)] : [];
    const worked = P.workedSteps(q);
    const words = worked.map((s) => s.text).join(' ');
    const steps = P.strings({ categoryId: 'placevalue', skillId: 'place_value_10x', q }).steps.join(' ');
    const help = L.workedStepsFor(q).map((x) => (x && x.text) || x).join(' ');
    if (added.length && !/Write 0/.test(help)) fail('ZERO', `${at}: the screen's help never says to write the 0`);
    if (added.length && !/Write 0/.test(L.hintFor(q))) fail('ZERO', `${at}: the hint never says to write the 0`);
    for (const pl of added) { if (!L.hintFor(q).includes(pl)) fail('ZERO', `${at}: the hint never names the empty ${pl}`); if (!words.includes(pl)) fail('ZERO', `${at}: the worked steps never name the empty ${pl}`); if (!steps.includes(pl)) fail('ZERO', `${at}: the Steps never name the empty ${pl}`); }
    const t = S.getCell('pv-support');
    const ctx = S.resolveCtx({ mode: 'print', size: 'L', look: 'ican', state: 'blank' });
    const rowOf = (h) => { const r = /data-ws-slot="answer"[^>]*>([\s\S]*?)<\/tr>/.exec(h); return r ? plain(r[1].replace(/<\/td>/g, '|')) : ''; };
    if (typeof t.stepState !== 'function') fail('STATE', `${at}: the chart draws no states`);
    else {
        const rows = worked.map((_, k) => rowOf(t.stepState(q.cell.payload, worked, k, ctx)));
        const inked = worked.map((_, k) => t.stepState(q.cell.payload, worked, k, ctx));
        for (let k = 1; k < 4; k++) if (inked[k] === inked[k - 1]) fail('STATE', `${at}: "${worked[k].text}" changes nothing`);
        if (rows[3].replace(/\|/g, '') !== text) fail('STATE', `${at}: the last state reads ${rows[3]}`);
    }
    const w = P.wrongAnswer(q);
    if (w) { const r = rowOf(S.renderCell(q.cell, { ...ctx, state: 'wrong', wrong: { value: w.value } })); if (/\.\|*$/.test(r)) fail('POINT', `${at}: finished work reads ${r}`); }
    const html = S.renderCell(q.cell, ctx);
    if (!html.includes(`max(0.55em, ${ctx.metrics.zonePt}pt)`)) fail('WIDTH', `${at}: the place letters may fall under the label size`);
    if (!/border-top:1\.5pt/.test(html)) fail('WIDTH', `${at}: the chart has no 1.5 pt outline`);
    if ((html.match(/min-width:1\.3em/g) || []).length < 8) fail('WIDTH', `${at}: a column has no minimum width`);
}
if (process.argv.includes('--screen')) {
    const { createRequire } = await import('module');
    const H = createRequire(import.meta.url)(path.join(ROOT, 'tests/lib/ws-harness.cjs'));
    const app = await H.open({ seed: 1 });
    try {
        const open = async (digits, power) => {
            // (a right answer moves on by itself after a moment: wait for that card before this one is drawn)
            await new Promise((r) => setTimeout(r, 2500));
            const q = await app.page.evaluate(({ digits, power }) => {
                const st = window.state;
                Object.assign(st, { category: 'placevalue', skill: 'place_value_10x', range: 100, decimalPlaces: 0, gameMode: 'practice', isMixedMode: false, skillOptions: { op: '/', power: [power], decimals: true, digits } });
                window.showView('gameView');
                st.currentQ = window.generateQuestion();
                window.renderQuestion();
                return { text: st.currentQ.text, ans: String(st.currentQ.ans) };
            }, { digits, power });
            await new Promise((r) => setTimeout(r, 400));
            return q;
        };
        for (const [digits, power, type] of [['1', 100, 'no zero'], ['1', 10, 'places'], ['2', 10, 'places'], ['1', 100, 'places'], ['1', 10, 'through']]) {
            const q = await open(digits, power);
            const boxes = await app.page.$$('#questionCard input.mq-cellslot');
            const at = `${q.text} (${type})`;
            const box = boxes[0] && await boxes[0].boundingBox();
            if (boxes.length !== 4) { fail('SCREEN', `${at}: ${boxes.length} boxes in the chart, not one a place`); continue; }
            if (box.width < 48 || box.height < 48) fail('SCREEN', `${at}: a box is ${Math.round(box.width)} x ${Math.round(box.height)} px`);
            const [ip, fp] = q.ans.split('.');
            if (type === 'through') { await boxes[0].click(); await app.page.keyboard.type(q.ans); } else {
                const want = ['', ip, ...fp];
                for (let i = 0; i < 4; i++) if (want[i] && !(type === 'no zero' && i === 2)) { await boxes[i].click(); await app.page.keyboard.type(want[i]); }
            }
            const got = await app.page.evaluate(() => document.getElementById('answerInput').value);
            if (type === 'no zero' ? Number(got) === Number(q.ans) || !got.includes('?') : got !== q.ans) fail('SCREEN', `${at}: the boxes read "${got}", the answer is ${q.ans}`);
        }
        // GAP: on the printed Model every chart stands 3 mm clear of the line under it (the Say band at size L).
        for (const size of ['M', 'L']) for (const digits of ['1', '2']) {
            const gaps = await app.page.evaluate(async ({ size, digits }) => {
                const r = await window.buildSheet({ role: 'scripted-model', size, look: 'ican', paper: 'A4', seed: 5, sections: [{ skills: [{ categoryId: 'placevalue', skillId: 'place_value_10x', opts: { op: '/', power: [10], decimals: true, digits } }], count: 1 }] });
                const f = document.createElement('iframe');
                f.style.cssText = 'width:210mm;height:297mm';
                document.body.appendChild(f);
                await new Promise((ok) => { f.onload = ok; f.srcdoc = window.sheetDocument(r.pupilHtml, 'gap', { paper: 'A4' }); });
                await f.contentDocument.fonts.ready;
                const out = [...f.contentDocument.querySelectorAll('tr[data-ws-slot="answer"]')].map((tr) => {
                    let cell = tr.parentElement;
                    while (cell && !cell.querySelector('.mq-steptext')) cell = cell.parentElement;
                    return cell ? (cell.getBoundingClientRect().bottom - tr.getBoundingClientRect().bottom) * 25.4 / 96 : -1;
                });
                f.remove();
                return out;
            }, { size, digits });
            if (gaps.length < 4 || Math.min(...gaps) < 3) fail('GAP', `Model ${size}, ${digits}-digit: ${gaps.map((g) => g.toFixed(1)).join(', ')} mm under the charts`);
            else if (process.env.GAPS) console.log(size, digits, gaps);
        }
    } finally { await app.close(); }
}
let n = 0;
for (const [rule, l] of fails) { n += l.length; console.log(`  FAIL ${rule} (${l.length}): ${l.slice(0, 2).join(' ; ')}`); }
console.log(n ? `ws-shift-chart: FAIL (${n} findings)` : 'ws-shift-chart: OK (200 seeds, 48 items)');
process.exit(n ? 1 : 0);
