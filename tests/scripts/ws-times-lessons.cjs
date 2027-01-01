// ws-times-lessons — TIMES-LESSON: every White Rose times-table step has its own lesson and its pages teach THAT table.
//
//   node tests/scripts/ws-times-lessons.cjs [--sizes M,L] [--seeds 4242] [--lessons Y4.B4.S2,...] [--by option]
//
// Seventeen steps (Y2.B5, Y3.B3, Y4.B4) share the skill multiplication:mult_facts; before this check the skill passed and not one
// of the steps had a lesson, and the plain lesson drew four copies of one bare fact. `--by option` asks for the lesson as the
// teacher's White Rose page does (the skill, its `constant`, the step number) instead of by its id. For each lesson x size x seed:
//   OWN       the step has its own record, four pages, titled for its table
//   DRAWN     each of the four worked panels draws the fact's array, its rows the groups and its dots the table, and no two alike
//   TABLE     every times fact holds the table's number; no 0 or 1 anywhere; a division fact has a whole answer
//   REPEAT    no fact printed twice on one page; the sheet's tries are never a fact the chart worked, turned round or not
//   ROWS      a try's array has the fact's groups as rows and the table as dots
//   INDEP     the lesson sheet keeps its Independent row
//   INSIDE    no drawing runs past its cell (measured)
//   RUN       two steps of one table do not open on the same fact
// Prints `ws-times-lessons: OK (n)` / `FAIL (n)`.
'use strict';
const { open } = require('../lib/ws-harness.cjs');

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > -1 ? process.argv[i + 1] : d; };
const STEPS = [['Y2.B5.S9', 2], ['Y2.B5.S13', 10], ['Y2.B5.S15', 5], ['Y3.B3.S6', 3], ['Y3.B3.S8', 3], ['Y3.B3.S9', 4], ['Y3.B3.S11', 4],
    ['Y3.B3.S12', 8], ['Y3.B3.S14', 8], ['Y4.B4.S2', 6, 1], ['Y4.B4.S3', 6], ['Y4.B4.S4', 9, 1], ['Y4.B4.S5', 9], ['Y4.B4.S7', 7, 1], ['Y4.B4.S8', 7],
    ['Y4.B4.S9', 11], ['Y4.B4.S10', 12]];
const only = arg('lessons', '').split(',').filter(Boolean);
const SIZES = arg('sizes', 'M,L').split(',');
const SEEDS = arg('seeds', '4242').split(',').map(Number);
const BY = arg('by', 'id');

// In the page: build, lay out in a frame, read.
const READ = async (a) => {
    try {
        const r = await window.buildSheet(Object.assign({ role: 'lesson', size: a.size, paper: 'A4', seed: a.seed, key: { on: true }, practicePages: 1, mixed: true },
            a.by === 'option' ? { lessonVariant: a.variant, sections: [{ skills: [{ categoryId: 'multiplication', skillId: 'mult_facts', opts: a.array ? { constant: [a.table], support: ['array'] } : { constant: [a.table] } }] }] }
                : { lessonId: a.id, sections: [{ skills: [] }] }));
        const f = document.createElement('iframe');
        f.style.cssText = 'position:fixed;left:0;top:0;width:900px;height:1200px;visibility:hidden';
        f.srcdoc = window.sheetDocument(r.pupilHtml, 'pupil', { paper: 'A4' });
        document.body.appendChild(f);
        await new Promise((ok) => { f.onload = ok; });
        const d = f.contentDocument;
        await Promise.race([d.fonts.ready, new Promise((ok) => setTimeout(ok, 5000))]);
        const fact = (c) => {
            const v = c.querySelector('.ws-fact');
            if (v) {
                const t = [...v.children].filter((s) => !s.matches('.ws-factans, .rule')).map((s) => s.textContent.trim()).join(' ').split(/([×+−÷])/);
                return { op: t[1], a: Number(t[0].replace(/\s/g, '')), b: Number(String(t[2]).replace(/\s/g, '')) };
            }
            const e = /(\d+)\s*([×+−÷])\s*(\d+)\s*=/.exec(c.textContent.replace(/\s+/g, ' ').replace(/^.*?(?=\d+\s*÷)/, '')) ;
            const q = c.querySelector('.ws-eq');
            const m = q && /(\d+)([×+−÷])(\d+)=/.exec(q.textContent.replace(/\s/g, ''));
            return m ? { op: m[2], a: Number(m[1]), b: Number(m[3]) } : e ? { op: e[2], a: Number(e[1]), b: Number(e[3]) } : null;
        };
        const arr = (c) => { const s = c.querySelector('svg.mq-tarray'); if (s) return [Number(s.dataset.rows), Number(s.dataset.perRow)]; const g = c.querySelector('svg.ws-factcue-svg'); const m = g && /(\d+) rows? of (\d+)/.exec(g.getAttribute('aria-label') || ''); return m ? [Number(m[1]), Number(m[2])] : null; };
        const out = (c) => { const box = c.getBoundingClientRect(); return [...c.querySelectorAll('svg, .ws-fact, .ws-eq, .ws-line')].some((s) => { const b = s.getBoundingClientRect(); return b.width > 0 && (b.right > box.right + 1 || b.left < box.left - 1 || b.bottom > box.bottom + 1); }); };
        const read = (c) => ({ f: fact(c), r: arr(c), out: out(c) });
        const P = [...d.querySelectorAll('.ws-page')];
        const res = {
            own: r.pageCount, title: (d.querySelector('.ws-title') || {}).textContent || '',
            panels: [...(P[0] || d).querySelectorAll('.mq-cstate')].map((c) => Object.assign(read(c), { mark: c.querySelector('.mq-cdraw') ? c.querySelector('.mq-cdraw').innerHTML : '' })),
            finals: [...(P[0] || d).querySelectorAll('.mq-cfinalcell')].map(read),
            pages: P.slice(1).map((p) => [...p.querySelectorAll('.ws-cell.fact, .ws-cell[data-ws-cell="equation"]')].map(read)),
            indep: /Independent Practice/.test((P[1] || d.body).textContent),
        };
        res.panels.forEach((p, i, all) => { p.same = all.findIndex((q) => q.mark === p.mark) < i; });
        res.panels.forEach((p) => { delete p.mark; });
        f.remove();
        return res;
    } catch (e) { return { error: String((e && e.message) || e) }; }
};

(async () => {
    const jobs = [];
    for (const [id, table, array] of STEPS) if (!only.length || only.includes(id)) for (const size of SIZES) for (const seed of SEEDS) jobs.push({ id, table, array: !!array, size, seed, by: BY, variant: Number(id.split('.S')[1]) });
    const fails = [], opens = {};
    const check = (j, r) => {
        const tag = `${j.id} (${j.table}s) ${j.size} seed ${j.seed}`;
        const bad = (k, s) => fails.push(`${k} ${tag}: ${s}`);
        if (r.error) { bad('OWN', `not composed (${r.error})`); return; }
        const say = (f) => (f ? `${f.a} ${f.op} ${f.b}` : 'no fact');
        const pair = (f) => [f.a, f.b].sort((x, y) => x - y).join('x');
        const groups = (f) => (f.op === '÷' ? f.a / f.b : f.b === j.table ? f.a : f.b);
        if (r.own !== 4) bad('OWN', `${r.own} pages, not 4`);
        if (!new RegExp(`by ${j.table}$`).test(r.title.trim())) bad('OWN', `titled "${r.title}"`);
        if (r.panels.length !== 4) bad('DRAWN', `${r.panels.length} worked panels`);
        for (const [i, p] of [...r.panels, ...r.finals].entries()) {
            if (!p.f || !p.r) { bad('DRAWN', `panel ${i + 1} has ${p.f ? 'no array' : 'no fact'}`); continue; }
            if (p.r[0] !== groups(p.f) || p.r[1] !== j.table) bad('DRAWN', `panel ${i + 1}: ${say(p.f)} beside ${p.r.join(' rows of ')}`);
            if (p.same) bad('DRAWN', `panel ${i + 1} is an earlier panel again`);
        }
        const all = [...r.panels, ...r.finals, ...r.pages.flat()];
        if (all.some((c) => c.out)) bad('INSIDE', all.filter((c) => c.out).map((c) => say(c.f)).join(', '));
        for (const c of all) {
            if (!c.f) { bad('TABLE', 'a cell with no fact'); continue; }
            if ([c.f.a, c.f.b].some((v) => !(v >= 2))) bad('TABLE', say(c.f));
            if (c.f.op === '×' && c.f.a !== j.table && c.f.b !== j.table) bad('TABLE', `${say(c.f)} is not a ${j.table}s fact`);
            if (c.f.op === '÷' && c.f.a % c.f.b) bad('TABLE', `${say(c.f)} has a remainder`);
        }
        r.pages.forEach((cells, i) => {
            const seen = new Set();
            for (const c of cells) { if (!c.f) continue; const s = say(c.f); if (seen.has(s)) bad('REPEAT', `${s} twice on page ${i + 2}`); seen.add(s); }
            for (const c of cells) if (c.r && c.f && (c.r[0] !== groups(c.f) || c.r[1] !== j.table)) bad('ROWS', `${say(c.f)} beside ${c.r.join(' rows of ')}`);
        });
        const worked = new Set([...r.panels, ...r.finals].filter((p) => p.f && p.f.op === '×').map((p) => pair(p.f)));
        for (const c of r.pages[0] || []) if (c.f && worked.has(pair(c.f))) bad('REPEAT', `the sheet tries ${say(c.f)}, which the chart works`);
        if (!r.indep) bad('INDEP', 'no Independent row');
        const o = opens[`${j.table} ${j.size} ${j.seed}`] = opens[`${j.table} ${j.size} ${j.seed}`] || {};
        const first = say(r.panels[0] && r.panels[0].f);
        for (const [id, f] of Object.entries(o)) if (f === first) bad('RUN', `opens on ${first}, as ${id} does`);
        o[j.id] = first;
    };
    const workers = Math.min(2, jobs.length);
    const queue = jobs.slice();
    await Promise.all(Array.from({ length: workers }, async () => {
        const app = await open({ seed: 1 });
        try { for (let j = queue.shift(); j; j = queue.shift()) check(j, await app.page.evaluate(READ, j)); } finally { await app.close(); }
    }));
    for (const f of fails) console.log('  ' + f);
    console.log(`ws-times-lessons: ${fails.length ? 'FAIL' : 'OK'} (${fails.length ? fails.length : jobs.length})`);
    process.exitCode = fails.length ? 1 : 0;
})().catch((e) => { console.error(e); process.exit(2); });
