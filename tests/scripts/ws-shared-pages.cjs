// ws-shared-pages — a practice sheet of several skills prints the pages asked for, each one filled (2027-01-01).
//   Four skills with 2 pages asked printed FIVE pages: one row stretched down the whole first page, the rest 22-45 % full. Each skill's
//   rows for all the pages were placed before the next skill's (js/modules/print-sheet.js shareRows / splitIntoPages).
//   PAGES  as many pages as asked (every set here fits its skills on one page, except `tall`, whose skills need two)
//   FULL   every page is at least MIN % full: first grid's top to the last grid's foot, of the room down to the body's foot
//   EVERY  every page holds every skill (not `tall`)      ROW  no cell is taller than a third of the page, unless it is a `tall` one
//   ORDER  the problems are numbered 1 to N, none twice, and the key has the same pages
//
//   node tests/scripts/ws-shared-pages.cjs                      # MQ_ROOT=<tree> reads another checkout
// Prints `ws-shared-pages: OK` / `FAIL (n)` last; exits 1 on FAIL.
const H = require('../lib/ws-harness.cjs');

const MIN = 75;
const SETS = {
    four: ['addition:add_100_regroup', 'placevalue:expand', 'multiplication:mult_facts', 'subtraction:sub_1k_regroup'],
    three: ['multiplication:mult_facts', 'placevalue:expand', 'addition:add_100_regroup'],
    two: ['addition:add_100_regroup', 'subtraction:sub_1k_regroup'],
    facts: ['addition:add_facts', 'subtraction:sub_facts', 'multiplication:mult_facts'],
    tall: ['algebra:tape_diagram', 'multiplication:mult_facts', 'addition:add_100_regroup', 'placevalue:expand'],
};

(async () => {
    const app = await H.open({ seed: 1, lock: 'ws-shared-pages' });
    const bad = [];
    let read = 0;
    try {
        for (const size of ['M', 'L']) for (const [name, ids] of Object.entries(SETS)) for (const asked of [1, 2, 3, 'A,B']) {
            const letters = typeof asked === 'string' ? asked.split(',') : null;
            if (letters && name === 'tall') continue;   // (a letter is one page; skills too tall to share one run over)
            const r = await app.page.evaluate(async (ids, size, asked, letters) => {
                const skills = ids.map((x) => { const [categoryId, skillId] = x.split(':'); return { categoryId, skillId, opts: {} }; });
                const s = await window.buildSheet({ role: letters ? 'more-practice' : 'independent', letters: letters || undefined, size, seed: 4242, key: true, sections: [{ pages: letters ? undefined : asked, skills }] });
                document.querySelectorAll('iframe.wsf').forEach((f) => f.remove());
                const f = document.createElement('iframe');
                f.className = 'wsf'; f.style.cssText = 'position:fixed;left:0;top:0;width:900px;height:1200px';
                document.body.appendChild(f);
                await new Promise((ok) => { f.onload = ok; f.srcdoc = window.sheetDocument(s.pupilHtml, 't', { paper: 'A4' }); });
                await f.contentDocument.fonts.ready;
                const box = (e) => e.getBoundingClientRect();
                return {
                    keyPages: s.keyPageCount, twice: s.items.length - new Set(s.items.map((it) => `${it.letter || ''}${it.sig}`)).size, items: s.items.length,
                    pages: [...f.contentDocument.querySelectorAll('.ws-page')].map((p) => {
                        const grids = [...p.querySelectorAll('.ws-grid')];
                        const top = box(grids[0]).top, foot = box(p.querySelector('.ws-body')).bottom;
                        return {
                            fill: Math.round(100 * (Math.max(...grids.map((g) => box(g).bottom)) - top) / (foot - top)), grids: grids.length,
                            tallest: Math.round(100 * Math.max(...[...p.querySelectorAll('.ws-grid > .ws-cell')].map((c) => box(c).height)) / (foot - top)),
                            tabs: [...p.querySelectorAll('.ws-cell > .ws-tab')].map((t) => Number(t.textContent)).filter((t) => t > 0),
                        };
                    }),
                };
            }, ids, size, asked, letters);
            read += r.pages.length;
            const say = (m) => bad.push(`${m} (${name}, size ${size}, ${letters ? `letters ${asked}` : `${asked} page${asked > 1 ? 's' : ''}`})`);
            const want = letters ? letters.length : name === 'tall' ? Math.max(2, asked) : asked;
            if (r.pages.length !== want) say(`PAGES ${r.pages.length} printed, ${want} asked`);
            if (r.keyPages !== r.pages.length) say(`ORDER the key has ${r.keyPages} pages, the sheet ${r.pages.length}`);
            if (r.twice) say(`ORDER ${r.twice} problems printed twice`);
            let next = 1;
            r.pages.forEach((p, i) => {
                if (p.fill < MIN) say(`FULL page ${i + 1} is ${p.fill} % full`);
                if (name !== 'tall' && p.grids < ids.length) say(`EVERY page ${i + 1} holds ${p.grids} of ${ids.length} skills`);
                if (name !== 'tall' && p.tallest > 34) say(`ROW page ${i + 1} has a cell ${p.tallest} % of the page tall`);
                if (letters) next = 1;
                for (const t of p.tabs) if (t !== next++) { say(`ORDER page ${i + 1}: number ${t} where ${next - 1} belongs`); next = t + 1; }
            });
            if (!letters && next - 1 !== r.items) say(`ORDER ${next - 1} numbers for ${r.items} problems`);
        }
    } finally { await app.close(); }
    bad.forEach((m) => console.log(m));
    console.log(`ws-shared-pages: ${bad.length ? `FAIL (${bad.length})` : 'OK'} (${read} pages read)`);
    process.exitCode = bad.length ? 1 : 0;
})().catch((e) => { console.error(e); console.log('ws-shared-pages: FAIL (error)'); process.exit(1); });
