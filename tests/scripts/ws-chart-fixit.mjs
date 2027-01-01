// ws-chart-fixit - the multiplication chart on an Error Analysis page. Browser, one node rule.
//
//   node tests/scripts/ws-chart-fixit.mjs [--skill cat:a,...] [--root DIR] [--sizes M,L]
//
//   FIX-FITS    nothing of an item - its "Fix it" boxes, its second chart - passes the sides or foot of its cell, for every chart task,
//               as the default window, with every square empty, and as the whole 5 x 5, 10 x 10 and 12 x 12 chart
//   FIX-FEW     an item has four fix boxes or fewer, and on the key of a wrong item each is written
//   SPLIT-FAST  splitLike answers in under 200 ms for a 30-number list with one number left out (it never came back, and the print screen
//               froze on a whole shaded chart), and still splits a full list
// (2027-01-01: one box for each empty square ran 79 to 4,400 mm off the page.) Prints `ws-chart-fixit: OK` / `FAIL`.
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const TOOL = 'ws-chart-fixit';
const args = process.argv.slice(2);
const arg = (f, d) => { const i = args.indexOf(f); return i >= 0 && i + 1 < args.length ? args[i + 1] : d; };
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(arg('--root', process.env.MQ_ROOT || join(HERE, '..', '..')));
if (ROOT !== resolve(join(HERE, '..', '..')) && !process.env.MQ_ROOT) process.env.MQ_ROOT = ROOT;
const only = String(arg('--skill', arg('--skills', ''))).split(',').map((s) => s.trim()).filter(Boolean);
const SKILLS = ['mult_chart', 'mult_chart_easy', 'mult_chart_shade', 'mult_chart_pattern', 'mult_chart_headers']
    .filter((k) => !only.length || only.includes(`multiplication:${k}`) || only.includes(k));
if (!SKILLS.length) { console.log(`${TOOL}: OK (n/a: no multiplication chart in scope)`); process.exit(0); }
const SIZES = String(arg('--sizes', 'M,L')).split(',').map((x) => x.trim()).filter(Boolean);
const out = [];

// SPLIT-FAST, in a process of its own, so a pattern that never ends can be stopped
const nums = Array.from({ length: 30 }, (_, i) => String(4 * (i + 1)));
const src = `import { splitLike } from ${JSON.stringify(pathToFileURL(join(ROOT, 'js/modules/sheet/roles/error-analysis.js')).href)};
const n = ${JSON.stringify(nums)}, glue = ['', ...Array(29).fill(', '), ''];
const t = Date.now(); const miss = splitLike(n.slice(0, -1).join(', '), glue, 30); const ms = Date.now() - t;
const full = splitLike(n.join(', '), glue, 30);
console.log(JSON.stringify({ miss, ms, full: !!full && full.join() === n.join() }));`;
const r0 = spawnSync(process.execPath, ['--input-type=module', '-e', src], { encoding: 'utf8', timeout: 8000 });
let sp = null;
try { sp = JSON.parse(r0.stdout.trim().split('\n').pop()); } catch (e) { sp = null; }
const splitOk = !!sp && sp.miss === null && sp.ms < 200 && sp.full;
if (!splitOk) out.push(`SPLIT-FAST: ${sp ? JSON.stringify(sp).slice(0, 120) : 'no answer in 8 s'}`);

const SHAPES = [{}, { missing: 100 }, { chart: 'whole', band: 25 }, { chart: 'whole', band: 100 }, { chart: 'whole', band: 144 }];
const jobs = [];
for (const size of SIZES) for (const skill of SKILLS) {
    if (skill !== 'mult_chart') { jobs.push({ size, skill, opts: {} }); continue; }
    for (const task of ['fill', 'headers', 'shade', 'pattern', 'even']) for (const s of SHAPES) {
        if (task === 'even' && s.chart) continue;                         // (no Error Analysis page: the app says so)
        if (task === 'shade' && s.chart && !splitOk) continue;            // (the page would never finish)
        jobs.push({ size, skill, opts: { task, ...s } });
    }
}
const read = () => {
    const faults = [];
    const pupil = [...document.querySelectorAll('.pupil [data-ws-cell]')], keys = [...document.querySelectorAll('.key [data-ws-cell]')];
    const boxes = (c) => [...c.querySelectorAll('.mq-fixslot [data-ws-slot^="ea-ans"]')];
    pupil.forEach((cell, k) => {
        const r = cell.getBoundingClientRect();
        let over = 0;
        for (const e of cell.querySelectorAll('*')) { const b = e.getBoundingClientRect(); if (b.width) over = Math.max(over, b.right - r.right, r.left - b.left, b.bottom - r.bottom); }
        if (over > 0.75) faults.push(`FIX-FITS problem ${k + 1}: runs ${((over / 96) * 25.4).toFixed(1)} mm past its cell`);
        const n = boxes(cell).length;
        if (n > 4) faults.push(`FIX-FEW problem ${k + 1}: ${n} fix boxes`);
        const fixed = keys[k] && keys[k].querySelector('[data-ws-slot="ea-fix"]');
        if (fixed && fixed.textContent.trim() && boxes(keys[k]).some((b) => !b.textContent.trim())) faults.push(`FIX-FEW problem ${k + 1}: the key leaves a fix box empty`);
    });
    return { n: pupil.length, faults };
};
const H = createRequire(import.meta.url)(join(HERE, '..', 'lib', 'ws-harness.cjs'));
const app = await H.open({});
let sheet = null, items = 0;
try {
    for (const j of jobs) {
        const where = `${j.skill} ${JSON.stringify(j.opts)} ${j.size}`;
        const html = await app.page.evaluate(async (a) => {
            try {
                const s = await window.buildSheet({ role: 'error-analysis', sections: [{ skills: [{ categoryId: 'multiplication', skillId: a.skill, opts: a.opts }], columns: 'auto' }], size: a.size, look: 'auto', paper: 'A4', seed: 1, form: 'A', key: true, anchors: 'off' });
                return '<!doctype html>' + window.sheetDocument(`<div class="pupil">${s.pupilHtml}</div><div class="key">${s.keyHtml}</div>`, 'chart', { paper: 'A4' });
            } catch (e) { return `ERR ${e.message}`; }
        }, j);
        if (html.startsWith('ERR ')) { out.push(`${where}: no page (${html.slice(4, 120)})`); continue; }
        if (!sheet) { sheet = await app.browser.newPage(); await sheet.setViewport({ width: 900, height: 1200, deviceScaleFactor: 1 }); await sheet.goto(app.page.url(), { waitUntil: 'domcontentloaded' }); await sheet.emulateMediaType('print'); }
        await sheet.setContent(html, { waitUntil: 'load', timeout: 60000 });
        await sheet.evaluate(() => document.fonts.ready);
        const r = await sheet.evaluate(read);
        items += r.n;
        if (!r.n) out.push(`${where}: no problem on the page`);
        for (const f of r.faults) out.push(`${where}: ${f}`);
    }
} finally { if (sheet) await sheet.close().catch(() => {}); await app.close(); }
for (const f of out.slice(0, 25)) console.log(`  ${f}`);
console.log(out.length ? `${TOOL}: FAIL (${out.length} finding(s))` : `${TOOL}: OK (FIX-FITS, FIX-FEW, SPLIT-FAST; ${jobs.length} pages, ${items} problems)`);
process.exit(out.length ? 1 : 0);
