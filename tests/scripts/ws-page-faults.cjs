// ws-page-faults — three faults that reached printed pages (2026-12-31), each read off the built page:
//   CHART-CLIP     rounding on a number line: every number line of the lesson (its end labels too) lies inside its cell; the
//                  last chart panel's labels ran under the Say band, a Guided cell drew a second line over the next problem.
//   DECIMAL-KEY    + and - decimals in columns: ONE answer place a problem (no extra "Answer: ____"), and the digits the key
//                  writes there read as the answer (it wrote 5.2 + 4.8 = 1.0). DECIMAL-TITLE: "adding decimals".
//   STORY-PICTURE  How Many Times as Many?: the place chart shows the story's own two numbers, and no other numeral.
//
//   node tests/scripts/ws-page-faults.cjs                      # MQ_ROOT=<tree> reads another checkout
// Prints `ws-page-faults: OK` / `FAIL (n)` last; exits 1 on FAIL.
const H = require('../lib/ws-harness.cjs');

const ROUND = ['rounding_visual', 'round_nl_thousands', 'round_nl_ten_thousands', 'round_nl_hundred_thousands'];
const SEEDS = [11, 4242];

(async () => {
    const app = await H.open({ seed: 1, lock: 'ws-page-faults' });
    const bad = [];
    let read = 0;
    try {
        const run = (fn, ...a) => app.page.evaluate(fn, ...a);
        await run(() => {
            window.__sheet = async (role, c, k, seed, extra = {}) => window.buildSheet({ role, sections: [{ skills: [{ categoryId: c, skillId: k }], ...extra }], size: 'L', seed, key: true });
            // lay a built sheet out in a frame, as the print window does
            window.__lay = async (html) => {
                document.querySelectorAll('iframe.wsf').forEach((f) => f.remove());
                const f = document.createElement('iframe');
                f.className = 'wsf'; f.style.cssText = 'position:fixed;left:0;top:0;width:900px;height:1200px';
                document.body.appendChild(f);
                await new Promise((ok) => { f.onload = ok; f.srcdoc = window.sheetDocument(html, 't', { paper: 'A4' }); });
                await f.contentDocument.fonts.ready;
                return f.contentDocument;
            };
        });
        for (const k of ROUND) for (const seed of SEEDS) {
            const r = await run(async (k, seed) => {
                const s = await window.__sheet('lesson', 'number_sense', k, seed);
                const out = []; let n = 0;
                for (const [side, html] of [['pupil', s.pupilHtml], ['key', s.keyHtml]]) {
                    const d = await window.__lay(html);
                    d.querySelectorAll('.ws-cell').forEach((c, i) => {
                        const b = c.getBoundingClientRect();
                        // (`.mq-lround-line` and the kit's rounding line: any svg of the cell, and every answer place)
                        c.querySelectorAll('svg, [data-ws-slot]').forEach((e) => {
                            const x = e.getBoundingClientRect(); n++;
                            if (x.bottom > b.bottom + 1 || x.right > b.right + 1 || x.left < b.left - 1) out.push(`${side} cell ${i + 1}: ${e.tagName.toLowerCase()} runs ${Math.round(Math.max(x.bottom - b.bottom, x.right - b.right, b.left - x.left))} px out of its cell`);
                        });
                    });
                }
                return { out, n };
            }, k, seed);
            read += r.n;
            if (!r.n) bad.push(`CHART-CLIP ${k} seed ${seed}: no drawing read`);
            r.out.forEach((m) => bad.push(`CHART-CLIP ${k} seed ${seed}: ${m}`));
        }
        for (const k of ['add_decimal', 'sub_decimal']) for (const role of ['pre-skill-check', 'independent']) for (const seed of SEEDS) {
            const r = await run(async (k, role, seed) => {
                const s = await window.__sheet(role, 'decimals', k, seed);
                const d = await window.__lay(s.keyHtml);
                const out = []; let n = 0;
                const title = s.title || '';
                if (/work with/i.test(d.body.textContent)) out.push(`DECIMAL-TITLE ${title}`);
                d.querySelectorAll('.ws-cell').forEach((c) => {
                    const st = c.querySelector('.stack .stack-answer');
                    if (!st) return;
                    n++;
                    const rows = [...c.querySelectorAll('.stack-row')].map((x) => x.textContent.replace(/[^\d.]/g, '')).filter((t) => /\d/.test(t)).map(Number);
                    const want = /[−-]/.test((c.querySelector('.stack .op') || {}).textContent || '') ? rows[0] - rows[1] : rows[0] + rows[1];   // (a Pre-skill check of subtracting deals adding)
                    const got = st.textContent.replace(/[^\d.]/g, '');
                    if (c.querySelector('[data-ws-stamp]')) out.push(`DECIMAL-KEY a second answer place: ${rows.join(', ')}`);
                    if (!/^\d+\.\d+$/.test(got) || Math.abs(Number(got) - want) > 1e-6) out.push(`DECIMAL-KEY ${rows.join(', ')}: the key's row reads "${got}", not ${want.toFixed(2)}`);
                });
                return { out, n };
            }, k, role, seed);
            read += r.n;
            if (!r.n) bad.push(`DECIMAL-KEY ${k} ${role} seed ${seed}: no column read`);
            r.out.forEach((m) => bad.push(`${m} (${k} ${role} seed ${seed})`));
        }
        for (const role of ['independent', 'lesson']) for (const seed of SEEDS) {
            const r = await run(async (role, seed) => {
                const s = await window.__sheet(role, 'placevalue', 'ten_times_story', seed);
                const d = await window.__lay(s.pupilHtml);
                const out = []; let n = 0;
                d.querySelectorAll('.ws-cell').forEach((c) => {
                    const m = /has ([\d,]+) stickers?\. \w+ has ([\d,]+) sticker/.exec(c.textContent);
                    if (!m) return;
                    n++;
                    const rows = [...c.querySelectorAll('.pv-times-chart tr')].slice(1).map((t) => t.textContent.replace(/\D/g, ''));
                    const want = [m[1], m[2]].map((x) => x.replace(/,/g, ''));
                    if (rows.join() !== want.join()) out.push(`the story says ${want.join(' and ')}, the picture shows ${rows.join(' and ') || 'another number'}`);
                });
                return { out, n };
            }, role, seed);
            read += r.n;
            if (!r.n) bad.push(`STORY-PICTURE ${role} seed ${seed}: no story read`);
            r.out.forEach((m) => bad.push(`STORY-PICTURE ${role} seed ${seed}: ${m}`));
        }
    } finally { await app.close(); }
    bad.forEach((m) => console.log(m));
    console.log(`ws-page-faults: ${bad.length ? `FAIL (${bad.length})` : 'OK'} (${read} drawings and problems read)`);
    process.exitCode = bad.length ? 1 : 0;
})().catch((e) => { console.error(e); console.log('ws-page-faults: FAIL (error)'); process.exit(1); });
