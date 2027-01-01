// ws-chart-reason - the multiplication chart on a Reason It page (A and B: one finished chart is right, one is not). Browser.
//
//   node tests/scripts/ws-chart-reason.mjs [--skill cat:a,...] [--root DIR] [--seeds 2] [--sizes M,L]
//
// Every task of the chart (fill, row and column numbers, shade, even, row pattern), as a small window, the default window and the
// whole 5 x 5, 10 x 10 and 12 x 12 chart, plus the two preset skills:
//   CHART-FITS    no part of a chart (or the rule line under it) passes the sides or foot of its A / B panel, and no panel the cell
//   CHART-PAIR    the panel the key rings is right and the other one holds a mistake, read from the page: row number x column
//                 number against every product, and the shading against the number asked for
//   CHART-TWO     the page holds two problems or more
// (2026-12-31: shade page 8-10 mm past its box at M / L; whole charts ran 50 mm past it and over each other.)
// Prints `ws-chart-reason: OK` / `FAIL`.
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const TOOL = 'ws-chart-reason';
const args = process.argv.slice(2);
const arg = (f, d) => { const i = args.indexOf(f); return i >= 0 && i + 1 < args.length ? args[i + 1] : d; };
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(arg('--root', process.env.MQ_ROOT || join(HERE, '..', '..')));
if (ROOT !== resolve(join(HERE, '..', '..')) && !process.env.MQ_ROOT) process.env.MQ_ROOT = ROOT;
const only = String(arg('--skill', arg('--skills', ''))).split(',').map((s) => s.trim()).filter(Boolean);
const SKILLS = ['mult_chart', 'mult_chart_easy', 'mult_chart_shade', 'mult_chart_pattern', 'mult_chart_headers']
    .filter((k) => !only.length || only.includes(`multiplication:${k}`) || only.includes(k));
if (!SKILLS.length) { console.log(`${TOOL}: OK (n/a: no multiplication chart in scope)`); process.exit(0); }
const SEEDS = Math.max(1, Number(arg('--seeds', 2)) || 2);
const SIZES = String(arg('--sizes', 'M,L')).split(',').map((x) => x.trim()).filter(Boolean);
const H = createRequire(import.meta.url)(join(HERE, '..', 'lib', 'ws-harness.cjs'));
const SHEET = createRequire(import.meta.url)(join(HERE, '..', 'lib', 'ws-sheet-page.cjs'));

const SHAPES = [{}, { winRows: 2, winCols: 3 }, { chart: 'whole', band: 25 }, { chart: 'whole', band: 100 }, { chart: 'whole', band: 144 }];
const jobs = [];
for (const size of SIZES) for (let seed = 1; seed <= SEEDS; seed++) for (const skill of SKILLS) {
    if (skill !== 'mult_chart') { jobs.push({ size, seed, skill, opts: {} }); continue; }
    for (const task of ['fill', 'headers', 'shade', 'even', 'pattern']) for (const s of SHAPES) jobs.push({ size, seed, skill, opts: { task, ...s } });
}

/** In the page: read every Reason It problem of the pupil page and its key. */
const read = () => {
    const mm = (px) => (px / 96) * 25.4;
    const faults = [];
    const cells = [...document.querySelectorAll('.pupil [data-ws-cell]')], keys = [...document.querySelectorAll('.key [data-ws-cell]')];
    const shaded = (td) => !/rgba\(0, 0, 0, 0\)|transparent|rgb\(255, 255, 255\)/.test(getComputedStyle(td).backgroundColor);
    const wrongIn = (box) => {
        const rows = [...box.querySelectorAll('table.k2-multgrid tr')].map((tr) => [...tr.children]);
        const n = (td) => Number(td.textContent.trim());
        const ask = /multiples of (\d+)/i.exec(box.textContent);
        const even = rows.some((r, i) => i && r.some((td, j) => j && shaded(td))) && !ask;
        const by = ask ? Number(ask[1]) : even ? 2 : 0;
        let bad = 0;
        rows.slice(1).forEach((r) => r.slice(1).forEach((td, j) => {
            if (n(r[0]) * n(rows[0][j + 1]) !== n(td)) bad++;
            if (by && (n(td) % by === 0) !== shaded(td)) bad++;
        }));
        const rule = /Across the (\d+) row,\s*add\s*(\d+)/.exec(box.textContent);
        if (rule && rule[1] !== rule[2]) bad++;
        return rows.length > 1 ? bad : -1;
    };
    cells.forEach((cell, k) => {
        const cr = cell.getBoundingClientRect(), boxes = [...cell.querySelectorAll('.mq-abbox')];
        if (boxes.length !== 2) { faults.push(`CHART-PAIR problem ${k + 1}: ${boxes.length} panels`); return; }
        const past = (e, r) => { const b = e.getBoundingClientRect(); return b.width ? Math.max(b.right - r.right, r.left - b.left, b.bottom - r.bottom) : 0; };
        let over = 0;
        for (const box of boxes) { const r = box.getBoundingClientRect(); over = Math.max(over, past(box, cr), ...[...box.querySelectorAll('*')].map((e) => past(e, r))); }
        if (over > 0.75) faults.push(`CHART-FITS problem ${k + 1}: runs ${mm(over).toFixed(1)} mm past its box`);
        const w = boxes.map(wrongIn);
        const ring = keys[k] && ['ri-a', 'ri-b'].findIndex((id) => { const s = keys[k].querySelector(`[data-ws-slot="${id}"]`); return s && (s.hasAttribute('data-ws-ink') || s.querySelector('[data-ws-ink]')); });
        if (!(ring === 0 || ring === 1)) faults.push(`CHART-PAIR problem ${k + 1}: the key rings no letter`);
        else if (w[ring] !== 0 || !(w[1 - ring] > 0)) faults.push(`CHART-PAIR problem ${k + 1}: the key rings ${'AB'[ring]}, mistakes read in A ${w[0]}, B ${w[1]}`);
    });
    return { n: cells.length, faults };
};

const out = [];
let problems = 0;
const app = await H.open({});
let sheet = null;
try {
    for (const j of jobs) {
        const where = `${j.skill} ${JSON.stringify(j.opts)} ${j.size} seed ${j.seed}`;
        const html = await app.page.evaluate(async (a) => {
            const s = await window.buildSheet({ role: 'reason-it', sections: [{ skills: [{ categoryId: 'multiplication', skillId: a.skill, opts: a.opts }], columns: 'auto' }], size: a.size, look: 'auto', paper: 'A4', seed: a.seed, form: 'A', key: true, anchors: 'off' });
            return '<!doctype html>' + window.sheetDocument(`<div class="pupil">${s.pupilHtml}</div><div class="key">${s.keyHtml}</div>`, 'chart', { paper: 'A4' });
        }, j);
        if (!sheet) { sheet = await app.browser.newPage(); await sheet.setViewport({ width: 900, height: 1200, deviceScaleFactor: 1 }); await SHEET.openBlank(sheet, app.page.url()); await sheet.emulateMediaType('print'); }
        await SHEET.setSheet(sheet, html);
        await sheet.evaluate(() => document.fonts.ready);
        const r = await sheet.evaluate(read);
        problems += r.n;
        if (r.n < 2) out.push(`${where}: CHART-TWO ${r.n} problem(s) on the page`);
        for (const f of r.faults) out.push(`${where}: ${f}`);
    }
} finally { if (sheet) await sheet.close().catch(() => {}); await app.close(); }
for (const f of out.slice(0, 25)) console.log(`  ${f}`);
console.log(out.length ? `${TOOL}: FAIL (${out.length} finding(s))` : `${TOOL}: OK (CHART-FITS, CHART-PAIR, CHART-TWO; ${jobs.length} pages, ${problems} problems)`);
process.exit(out.length ? 1 : 0);
