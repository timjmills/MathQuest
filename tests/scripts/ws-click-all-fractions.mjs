#!/usr/bin/env node
// ws-click-all-fractions - GATE (TY-7, TY-6): no "Click ALL ..." item shows a slash fraction or a hyphen minus, in any skill.
//
//   node tests/scripts/ws-click-all-fractions.mjs [--root <checkout>]     (no browser, ~10 s)
//
// 1. stackFractions (js/modules/utils.js) on known texts: fractions, mixed numbers, dates, rates, tags and drawings.
// 2. Every live skill is dealt 40 items; for each multi-select-check item the PAPER cell (formatProblemForPrint), the question
//    line, the hint and the tiles as the screens draw them (renderMultiSelectCheck) hold no slash fraction in their text, every tile keeps its label's
//    numbers in order, and the item's own data (text, labels, answer ids) still reads "3/4": saved quizzes and checking rely on it.
import { pathToFileURL, fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const at = process.argv.indexOf('--root');
const ROOT = resolve(at > 0 ? process.argv[at + 1] : join(dirname(fileURLToPath(import.meta.url)), '..', '..'));
const M = (p) => pathToFileURL(join(ROOT, 'js', 'modules', p)).href;
const stub = () => new Proxy(function () {}, {
    get: (t, k) => (k === Symbol.toPrimitive ? () => '' : k === 'length' ? 0 : k === Symbol.iterator ? undefined : stub()),
    apply: () => stub(), construct: () => stub(), set: () => true,
});
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.sessionStorage = globalThis.localStorage;
globalThis.window = globalThis;
globalThis.document = stub();
const say = console.log;
console.log = console.warn = console.error = console.info = console.debug = () => {};

const fails = [];
const text = (h) => String(h).replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
const BAD = /[\da-z] ?\/ ?\d|\d - \d/;
const { stackFractions = (s) => s, clickAllHtml = (q, s) => s } = await import(M('utils.js'));

const same = ['3/4/2020', '60 km/h', 'a 7-year-old', '<a href="x/3/4">go</a>', '<svg><text>1/2</text></svg>', '5 < 6', ''];
same.forEach((s) => { if (stackFractions(s) !== s) fails.push(`unit: "${s}" changed to ${stackFractions(s)}`); });
for (const [s, want] of [['1/2', '1 2'], ['3/4 - 1/4', '3 4 − 1 4'], ['12/100 of 5.', '12 100 of 5.'], ['n / 4', 'n 4'], ['1/2, 3/4.', '1 2 , 3 4 .'], ['5 < 6/7', '5 < 6 7']]) {
    const got = text(stackFractions(s).replace(/5 < /, '5 &lt; ')).replace('&lt;', '<');
    if (got !== want) fails.push(`unit: "${s}" reads "${got}", expected "${want}"`);
}
if (!/nowrap">2<span/.test(stackFractions('2 1/2'))) fails.push('unit: a mixed number keeps its whole beside its fraction');

const gq = await import(M('generate-question.js'));
const { SKILLS } = await import(M('data.js'));
const pg = await import(M('print-generate.js'));
const { renderMultiSelectCheck } = await import(M('widgets/multi-select-check.js'));
/** The tiles the widget draws, without a browser: the first innerHTML it writes. */
function tiles(q) {
    let html = '';
    const box = { set innerHTML(v) { html = html || v; }, get innerHTML() { return html; }, querySelector: () => stub() };
    try { renderMultiSelectCheck(q, box); } catch (e) { /* only the wiring needs a DOM */ }
    return html.match(/<button type="button" class="msc-opt[\s\S]*?<\/button>/g) || [];
}

let items = 0, withFrac = 0;
const skills = new Set();
for (const [category, list] of Object.entries(SKILLS)) for (const s of list) {
    if (!s || s.retired || !s.v) continue;
    for (let i = 0; i < 40; i++) {
        let q = null;
        try { q = gq.generateQuestionFor({ category, skill: s.v, seed: 1000 + i * 7, itemIndex: i, itemCount: 40 }); } catch (e) { continue; }
        if (!q || q.answerType !== 'multi-select-check' || !Array.isArray(q.options)) continue;
        items++;
        const key = `${category}:${s.v} #${i}`;
        const labels = q.options.map((o) => String(o.label ?? ''));
        if (BAD.test(text([q.text, ...labels].join(' | ')))) { withFrac++; skills.add(`${category}:${s.v}`); }
        const before = JSON.stringify([q.text, labels, q.ans]);
        const drawn = tiles(q);
        if (drawn.length !== labels.length) fails.push(`${key}: ${drawn.length} tiles for ${labels.length} options`);
        drawn.forEach((h, k) => {
            if (BAD.test(text(h))) fails.push(`${key}: tile "${text(h)}"`);
            const nums = (t) => (t.match(/\d+/g) || []).join(' ');
            if (nums(text(h)) !== nums(text(labels[k]))) fails.push(`${key}: tile "${text(h)}" is not "${labels[k]}"`);
        });
        for (const [where, t] of [['question', q.text], ['hint', q.hint || '']]) if (BAD.test(text(clickAllHtml(q, t)))) fails.push(`${key}: ${where} "${text(clickAllHtml(q, t)).slice(0, 90)}"`);
        if (JSON.stringify([q.text, q.options.map((o) => String(o.label ?? '')), q.ans]) !== before) fails.push(`${key}: drawing the item changed its data`);
        let paper = '';
        try { paper = pg.formatProblemForPrint({ ...q }, 0, 2, '', false); } catch (e) { fails.push(`${key}: paper ${e.message}`); }
        const m = BAD.exec(text(paper));
        if (m) fails.push(`${key}: paper "${text(paper).slice(Math.max(0, m.index - 20), m.index + 25)}"`);
    }
}
if (items < 300 || withFrac < 100) fails.push(`only ${items} "Click ALL" items (${withFrac} with fractions) dealt: the sweep no longer reaches them`);
fails.slice(0, 25).forEach((f) => say(`  ${f}`));
say(`ws-click-all-fractions: ${items} "Click ALL" items, ${withFrac} with fractions in ${skills.size} skills`);
say(`ws-click-all-fractions: ${fails.length ? `FAIL (${fails.length})` : 'OK'}`);
process.exit(fails.length ? 1 : 0);
