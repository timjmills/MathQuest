// ws-page-faults — faults that reached printed pages (2026-12-31 on), each read off the built page:
//   CHART-CLIP     rounding on a number line: every number line of the lesson (its end labels too) lies inside its cell; the
//                  last chart panel's labels ran under the Say band, a Guided cell drew a second line over the next problem.
//   DECIMAL-KEY    + and - decimals in columns: ONE answer place a problem (no extra "Answer: ____"), and the digits the key
//                  writes there read as the answer (it wrote 5.2 + 4.8 = 1.0). DECIMAL-TITLE: "adding decimals".
//   STORY-PICTURE  How Many Times as Many?: the place chart shows the story's own two numbers, and no other numeral.
//   TIMES-KEY      10 times / one tenth: every box of a True or False, Reason It and Error Analysis page holds ONE value, one
//                  choice is ringed, nothing leaves its cell, and the key's fix (or its A / B) is the right answer, worked out here
//                  from the underlined digits; the same box rule on the lesson (its last line ran onto the panel's rule).
//   FORM-FIT       the value lessons at M and L, in the default and the unit form: every chart, line and answer box stays inside its
//                  cell on the lesson, its Mixed page and Reason It (unit form charts crossed their boxes; at L the Mixed page's
//                  number-tab drop pushed the last answer box out of the row), and the key's
//                  answer fits its line ("8 thousands" ran over "The answer is"). FORM-WORDS: a unit form page asks for no circle.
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
        const FORMS = [];
        for (const size of ['M', 'L']) {
            for (const k of ['one_tenth_value', 'ten_times_value']) for (const role of ['lesson', 'reason-it']) {
                FORMS.push([k, role, size, { form: 'unit' }]);
                if (role === 'lesson') FORMS.push([k, role, size, {}]);
            }
            FORMS.push(['digit_value_unit_form', 'lesson', size, {}]);
        }
        for (const [k, role, size, opts] of FORMS) {
            const r = await run(async (k, role, size, opts) => {
                const s = await window.buildSheet({ role, sections: [{ skills: [{ categoryId: 'placevalue', skillId: k, opts }] }], size, seed: 4242, key: true, ...(role === 'lesson' ? { mixed: true, practicePages: 1 } : {}) });
                const out = []; let n = 0;
                for (const [side, html] of [['pupil', s.pupilHtml], ['key', s.keyHtml]]) {
                    const d = await window.__lay(html);
                    if (opts.form === 'unit' && !d.querySelector('.pv-times') && /Circle 10 times/.test(d.body.textContent)) out.push(`FORM-WORDS ${side}: asks for a circle, with nothing to circle`);
                    d.querySelectorAll('.ws-cell').forEach((c, i) => {
                        const b = c.getBoundingClientRect();
                        c.querySelectorAll('svg, table, [data-ws-slot]').forEach((e) => {
                            const x = e.getBoundingClientRect(); if (!x.width) return; n++;
                            const past = Math.max(x.bottom - b.bottom, x.right - b.right, b.left - x.left);
                            if (side === 'key' && e.matches('[data-ws-slot]') && e.scrollWidth > e.clientWidth + 2) out.push(`FORM-FIT key cell ${i + 1}: the answer "${e.textContent.trim()}" is wider than its place`);
                            if (past > 1) out.push(`FORM-FIT ${side} ${(c.closest('.ws-page') || c).dataset.wsSheet || ''} cell ${i + 1}: ${e.tagName.toLowerCase()} runs ${(past * 25.4 / 96).toFixed(1)} mm past its cell`);
                        });
                    });
                }
                return { out, n };
            }, k, role, size, opts);
            const at = `${k} ${role} ${size} ${JSON.stringify(opts)}`;
            read += r.n;
            if (!r.n) bad.push(`FORM-FIT ${at}: no drawing read`);
            r.out.forEach((m) => bad.push(`${m} (${at})`));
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
        const TIMES = [];
        for (const k of ['one_tenth_value', 'ten_times_value']) for (const size of ['M', 'L']) for (const seed of SEEDS) {
            for (const role of ['true-false', 'reason-it', 'error-analysis', 'lesson']) TIMES.push([k, role, size, seed, {}]);
            TIMES.push([k, 'reason-it', size, seed, { tenValues: false, tenChoice: 'four' }]);
        }
        for (const [k, role, size, seed, opts] of TIMES) {
            const r = await run(async (k, role, size, seed, opts) => {
                const s = await window.buildSheet({ role, sections: [{ skills: [{ categoryId: 'placevalue', skillId: k, opts }] }], size, seed, key: true });
                const d = await window.__lay(s.keyHtml);
                const out = []; let n = 0;
                const txt = (e) => e.textContent.replace(/\s+/g, ' ').trim();
                const ringed = (e) => { const b = d.defaultView.getComputedStyle(e); return parseFloat(b.borderTopWidth) > 0 && !/rgba\(0, 0, 0, 0\)|transparent/.test(b.borderTopColor); };
                // one drawing: what its underlined digits are worth, and what its boxes and its ring say
                const read = (w) => {
                    const rows = [...w.querySelectorAll('.pv-times-chart tr')].slice(1).map((tr) => {
                        const ds = [...tr.children].filter((td) => !td.querySelector('[data-ws-slot]') && /^\d$/.test(txt(td)));
                        const i = ds.findIndex((td) => td.querySelector('span'));
                        return Number(txt(ds[i])) * 10 ** (ds.length - 1 - i);
                    });
                    return { rows, rel: rows[0] > rows[1] ? '10 times' : 'one tenth of', boxes: [...w.querySelectorAll('[data-ws-slot^="v"]')].map(txt), rings: [...w.querySelectorAll('.pv-choice')].filter(ringed).map(txt) };
                };
                const num = (t) => Number(t.replace(/,/g, ''));
                const right = (x) => x.boxes.every((b, i) => num(b) === x.rows[i]) && x.rings[0] === x.rel;
                d.querySelectorAll('.ws-cell').forEach((c, i) => {
                    // (the lesson's Warm-up too: "worth [ ] x [ ]" wrapped at L and its boxes ran into the next band)
                    if (role === 'lesson' && [...c.querySelectorAll('[data-ws-slot]')].some((e) => e.getBoundingClientRect().bottom > c.getBoundingClientRect().bottom + 1)) out.push(`cell ${i + 1}: an answer box runs out of its cell`);
                    const works = [...c.querySelectorAll('.pv-times')].filter((w) => w.querySelector('.pv-times-chart'));
                    if (!works.length) return;
                    const say = (m) => out.push(`cell ${i + 1}: ${m}`);
                    works.forEach((w) => {
                        n++;
                        const b = (w.closest('.mq-abbox') || c).getBoundingClientRect();
                        const over = [...w.querySelectorAll('td, .pv-times-say > div, .pv-choice')].filter((e) => { const x = e.getBoundingClientRect(); return x.bottom > b.bottom - 1 || x.right > b.right + 1 || x.left < b.left - 1; });
                        if (over.length) say(`"${txt(over[0])}" runs out of its box`);
                    });
                    if (role === 'lesson') return;
                    const got = works.map(read);
                    got.forEach((x) => {
                        x.boxes.forEach((t) => { if (!/^\d{1,3}(,\d{3})*$/.test(t)) say(`a worth box reads "${t}", not one value`); });
                        if (x.rings.length !== 1) say(`${x.rings.length} choices ringed`);
                    });
                    const marked = (id) => { const e = c.querySelector(`[data-ws-slot="${id}"]`); return !!(e && e.hasAttribute('data-ws-key-ans')); };
                    if (role === 'reason-it') {
                        if (marked('ri-a') !== right(got[0]) || marked('ri-b') !== right(got[1]) || right(got[0]) === right(got[1])) say('the key circles the wrong one of A and B');
                        return;
                    }
                    const id = role === 'true-false' ? 'tf' : 'ea';
                    const ok = right(got[0]);
                    if (marked(id === 'tf' ? 'tf-true' : 'ea-ok') !== ok) say('the key judges the work wrongly');
                    const fix = [...c.querySelectorAll(`[data-ws-slot^="${id}-ans"]`)].filter((e) => e.hasAttribute('data-ws-key-ans')).map(txt);
                    const want = ok ? '' : [...got[0].rows.map((v) => v.toLocaleString('en-US')), got[0].rel].join(' | ');
                    if (fix.join(' | ') !== want) say(`the key's fix reads "${fix.join(' | ')}", not "${want}"`);
                });
                return { out, n };
            }, k, role, size, seed, opts);
            const at = `${k} ${role} ${size}${opts.tenChoice ? ' four choices' : ''} seed ${seed}`;
            read += r.n;
            if (!r.n) bad.push(`TIMES-KEY ${at}: no drawing read`);
            r.out.forEach((m) => bad.push(`TIMES-KEY ${at}: ${m}`));
        }
    } finally { await app.close(); }
    bad.forEach((m) => console.log(m));
    console.log(`ws-page-faults: ${bad.length ? `FAIL (${bad.length})` : 'OK'} (${read} drawings and problems read)`);
    process.exitCode = bad.length ? 1 : 0;
})().catch((e) => { console.error(e); console.log('ws-page-faults: FAIL (error)'); process.exit(1); });
