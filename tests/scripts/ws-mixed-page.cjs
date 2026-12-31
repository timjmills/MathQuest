// The mixed-number partition's pages (fractions:mixed_numbers_intro and its presets): what critic round 1 found, as rules.
//
//   node tests/scripts/ws-mixed-page.cjs [--skill fractions:mixed_numbers_intro,...] [--only RULE,RULE] [--verbose]
//   MQ_ROOT=<tree> ... serves another checkout (ws-backtest commit-pair)
//
//   WHOLE-BOX      a blank mixed number prints a whole box beside its fraction bar (WDS 6), on every paper page that has one
//   BOXED-ANSWER   True or False? and Reason It are answered in boxes, the key's digits at the working digit size (>= 20 pt)
//   PAGE-HOLDS     every page's last rule is on the page, and nothing stands past the page's foot (page 1 too)
//   TEACH-BARS     the Opener's Model and every drawing of lesson page 1 show the bars, and the words beside them count them
//   STRETCH-COUNT  every Stretch row is another pair of the number's parts, none the example; count and tick follow the full count
//   STRETCH-TABLE  its two columns are equal, 45 mm or more, its rows two writing lines tall, its parts numbers and fractions
//   FRACTION-ONCE  no fraction twice on a page before every fraction of the set was used
//   WHOLE-VARY     no three items in a row hold the same whole when the band has more than one
//   TAG-OVER       "<Name> wrote:" stands over the diagram the pupil wrote in
//   EA-TWO         an Error Analysis page holds two items or more
//   EA-FIX         "Fix it" for a split asks for the wholes + the fraction, never the mixed number printed in the cell
//   TITLE-FORM     no title joins two verbs ("name a mixed number ... and split it": its "-ing" form was not English)
//   WARM-DIFFER    the lesson's two Warm-up pictures are two different pictures
//   PANELS         Reason It: A's and B's drawings stand inside their own panels, the panels are one width down the page, two items a page
//   LABEL-PT       "wholes" / "fraction" print at 10 pt or more on every page, the lesson's zoomed panels too
//   HINT-P1        the first try of a Guided page 1 keeps its grey step line at L as at M
//   CHECK-SEEN     CHECK ends within one 1280 x 900 window of the play view's top, for every option value of the practice card
//
// Prints a line per finding, then `ws-mixed-page: OK` or `FAIL (n)`.
const { open, hideOverlays } = require('../lib/ws-harness.cjs');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > -1 ? process.argv[i + 1] : d; };
const HOST = 'fractions:mixed_numbers_intro', W = 'fractions:write_mixed_from_parts', N = 'fractions:name_mixed_from_model';
const asked = arg('skill', arg('skills', [HOST, W, N].join(','))).split(',').filter((k) => [HOST, W, N].includes(k));
const ONLY = arg('only', '') ? arg('only', '').split(',') : null;
const VERBOSE = process.argv.includes('--verbose');
const SEEDS = [1, 86631, 86616, 32886, 87485];
const finds = [];
const add = (rule, where, msg) => { if (!ONLY || ONLY.includes(rule)) finds.push(`${rule.padEnd(14)} ${where}: ${msg}`); };

(async () => {
    if (!asked.length) { console.log('ws-mixed-page: OK (no mixed-number partition in scope)'); return 0; }
    const app = await open({ viewport: { width: 1700, height: 1200, deviceScaleFactor: 1 } });
    const { page } = app;
    let pages = 0;
    const read = async (key, role, size, seed, opts) => {
        const r = await page.evaluate(async ({ key, role, size, seed, opts }) => {
            const [categoryId, skillId] = key.split(':');
            let b;
            try { b = await window.buildSheet({ role, sections: [{ skills: [Object.assign({ categoryId, skillId }, opts ? { opts } : {})], columns: 'auto' }], size, paper: 'A4', seed, key: true }); } catch (e) { return { error: String(e.message || e) }; }
            if (!b || !b.pupilHtml) return { error: 'no sheet' };
            const load = async (html) => {
                const f = document.createElement('iframe');
                f.style.cssText = 'position:fixed;left:0;top:0;width:1000px;height:1300px;visibility:hidden';
                document.body.append(f);
                await new Promise((res) => { f.onload = res; f.srcdoc = window.sheetDocument(html, 't'); });
                await f.contentDocument.fonts.ready;
                return f;
            };
            const facts = (f) => {
                const d = f.contentDocument, V = f.contentWindow, mm = 96 / 25.4;
                const zoomOf = (e) => { let z = 1; for (let x = e; x && x.nodeType === 1; x = x.parentElement) z *= Number(V.getComputedStyle(x).zoom) || 1; return z; };
                const pt = (e) => parseFloat(V.getComputedStyle(e).fontSize) * zoomOf(e) * 0.75;
                const R = (e) => e.getBoundingClientRect();
                return [...d.querySelectorAll('.ws-page')].map((p) => {
                    const pr = R(p);
                    const foot = p.querySelector('.ws-foot, .ws-footer, footer');
                    const cells = [...p.querySelectorAll('.ws-cell, .fm-pw, .fm-pw-bars, .mq-pupiltag, .fm-pw-label')];
                    const footTop = foot ? R(foot).top : pr.bottom;
                    const words = p.innerText || p.textContent;
                    const diag = [...p.querySelectorAll('.fm-pw')];
                    return {
                        over: Math.max(0, ...cells.map((c) => R(c).bottom - footTop), ...[...p.querySelectorAll('.mq-askline,.mq-closing')].map((l) => R(l).bottom + 2 * mm - R(l.closest('.ws-cell') || p).bottom)) / mm,
                        clipped: cells.filter((c) => { for (let x = c.parentElement; x && x !== p; x = x.parentElement) { const cs = V.getComputedStyle(x); if (/hidden|clip/.test(cs.overflowY) && R(c).bottom > R(x).bottom + 2) return true; } return false; }).length,
                        words,
                        title: ((p.querySelector('.ws-title, h1, .ws-ican') || {}).textContent || '').trim(),
                        rows: p.querySelectorAll('.fm-pw-row').length,
                        hints: p.querySelectorAll('.mq-hintline').length,
                        noBars: [...p.querySelectorAll('.fm-pw-row')].filter((r) => !r.querySelector('.fm-pw-bars')).length,
                        stepWords: [...p.querySelectorAll('.mq-stepszone, .mq-cwords, .mq-ctailw')].map((e) => e.textContent).join(' '),
                        // a blank whole box: a bordered box for the wholes, left of the fraction slot
                        wholes: [...p.querySelectorAll('.fm-pw-whole[data-ws-slot-group]')].map((w) => {
                            const kids = [...w.querySelectorAll('*')].filter((e) => { const cs = V.getComputedStyle(e); return parseFloat(cs.borderLeftWidth) > 0 && parseFloat(cs.borderRightWidth) > 0 && parseFloat(cs.borderTopWidth) > 0 && parseFloat(cs.borderBottomWidth) > 0 && cs.borderLeftStyle !== 'none' && !/255, 255, 255|rgba\(0, 0, 0, 0\)/.test(cs.borderLeftColor); });
                            return kids.length;
                        }),
                        labels: [...p.querySelectorAll('.fm-pw-label')].map(pt),
                        ans: [...p.querySelectorAll('[data-ws-slot^="ri-ans"], [data-ws-slot^="tf-"], [data-ws-slot^="ea-ans"]')].map((e) => ({ id: e.getAttribute('data-ws-slot'), shape: e.getAttribute('data-ws-shape') || '', pt: pt(e), t: e.textContent.trim(), left: parseFloat(V.getComputedStyle(e).borderLeftWidth) > 0 })),
                        fixText: [...p.querySelectorAll('.mq-fixslot')].map((e) => e.textContent.replace(/\s+/g, '')),
                        panels: [...p.querySelectorAll('.mq-abbox')].map((b) => { const br = R(b); const dr = [...b.querySelectorAll('.fm-pw-whole, .fm-pw-part')].map(R); return { w: br.width / mm, out: Math.max(0, ...dr.map((q) => Math.max(br.left - q.left, q.right - br.right))) / mm }; }),
                        eaItems: p.querySelectorAll('.mq-judge-work').length,
                        tags: [...p.querySelectorAll('.mq-pupiltag')].map((t, i) => { const c = t.closest('.mq-judge-work') || p; const dg = c.querySelector('.fm-pw .fm-pw-whole') || diag[i]; if (!dg) return null; const a = R(t), b = R(dg); return Math.abs((a.left + a.right) / 2 - (b.left + b.right) / 2) / mm; }).filter((x) => x !== null),
                        warm: [...p.querySelectorAll('svg[aria-label], .k2-svg[aria-label]')].filter((s) => !s.closest('.fm-pw-row')).map((s) => s.getAttribute('aria-label')),
                        table: (() => {
                            const t = p.querySelector('.mq-stretch table');
                            if (!t) return null;
                            const cell = (td) => { const fr = td.querySelector('.mq-frac'); if (!fr) return td.textContent.trim(); const parts = [...fr.children].map((x) => x.textContent.trim()); const all = td.textContent.trim(); const whole = all.slice(0, all.indexOf(parts[0] + parts[1])).trim(); return `${whole ? whole + ' ' : ''}${parts[0]}/${parts[1]}`; };
                            const trs = [...t.querySelectorAll('tr')].filter((r) => r.querySelector('td'));
                            return { cols: [...trs[0].children].map((c) => R(c).width / mm), rowH: Math.min(...trs.map((r) => R(r).height)) / mm, rows: trs.map((r) => [...r.children].map(cell)), prompt: (p.querySelector('.mq-prompt') || {}).textContent || '',
                                also: p.querySelectorAll('.mq-stalso > span').length ? p.querySelectorAll('.mq-stalso > span').length - 1 : 0, found: ((p.querySelector('[data-ws-slot="st-found"]') || {}).textContent || '').trim(), all: !!(p.querySelector('[data-ws-slot="st-all"]') || { textContent: '' }).textContent.trim() };
                        })(),
                    };
                });
            };
            const f1 = await load(b.pupilHtml), pupil = facts(f1); f1.remove();
            const f2 = await load(b.keyHtml || ''), keyp = facts(f2); f2.remove();
            const items = (b.plan && b.plan.items) || [];
            return { pupil, key: keyp, items: items.length };
        }, { key, role, size, seed, opts });
        pages++;
        if (r.error) add('PAGE-HOLDS', `${key} ${role} ${size} seed ${seed}`, r.error);
        return r.error ? null : r;
    };
    const UNIT = { half: 2, halves: 2, third: 3, thirds: 3, quarter: 4, quarters: 4, fifth: 5, fifths: 5, sixth: 6, sixths: 6, eighth: 8, eighths: 8 };
    const valOf = (s0) => { const s = String(s0).replace(/^(?:(\d+) and )?(\d+) ([a-z]+)$/, (m, a, b, u) => (UNIT[u] ? `${a ? a + ' ' : ''}${b}/${UNIT[u]}` : m)); let t = 0, d0 = 1; const m = /^(?:(\d+)\s+)?(\d+)\/(\d+)$/.exec(s); if (m) { t = (Number(m[1]) || 0) + Number(m[2]) / Number(m[3]); d0 = Number(m[3]); } else if (/^\d+$/.test(s)) t = Number(s); else return null; return { t, d: d0 }; };
    const OPTS = { [HOST]: [null, { mnTask: 'ones' }, { mnDenoms: 'to-8' }], [W]: [null, { mnDenoms: 'to-8' }], [N]: [null, { mnDenoms: 'to-8' }] };

    for (const key of asked) {
        const roles = ['independent', 'opener', 'guided', 'scripted-model', 'error-analysis', 'true-false', 'reason-it', 'stretch', 'lesson', 'review'];
        for (const role of roles) for (const size of ['M', 'L']) for (const [oi, opts] of OPTS[key].entries()) for (const seed of oi ? [1] : SEEDS.slice(0, role === 'lesson' ? 3 : 5)) {
            const at = `${key} ${role} ${size}${opts ? ' ' + JSON.stringify(opts) : ''} seed ${seed}`;
            const r = await read(key, role, size, seed, opts);
            if (!r) continue;
            r.pupil.concat(r.key).forEach((p, i) => {
                const w = `${at} ${i < r.pupil.length ? 'pupil' : 'key'} p${(i % r.pupil.length) + 1}`;
                if (p.over > 0.5) add('PAGE-HOLDS', w, `${p.over.toFixed(1)} mm past the page's foot`);
                if (p.clipped) add('PAGE-HOLDS', w, `${p.clipped} drawing(s) cut by their cell`);
                if (p.wholes.some((n) => n < 1)) add('WHOLE-BOX', w, `${p.wholes.filter((n) => n < 1).length} blank mixed number(s) without a whole box`);
                const small = p.labels.filter((x) => x < 9.95);
                if (small.length) add('LABEL-PT', w, `labels at ${Math.min(...small).toFixed(1)} pt`);
                if (/\band split\b/.test(p.title) || /I Can [a-z]+ [^.\n]*\band split\b/.test(p.words)) add('TITLE-FORM', w, 'the title joins two verbs');
                if (p.tags.some((x) => x > 4)) add('TAG-OVER', w, `"wrote:" ${Math.max(...p.tags).toFixed(0)} mm off the diagram's centre`);
            });
            const p1 = r.pupil[0];
            if (role === 'opener' || role === 'lesson') {
                if (!p1.rows || p1.noBars) add('TEACH-BARS', at, `${p1.noBars} of ${p1.rows} drawing(s) on page 1 without the bars`);
                if (!/\bbars?\b/i.test(p1.stepWords) && key !== W) add('TEACH-BARS', at, 'the words on page 1 never name the bars');
                if (role === 'opener' && !/\bbars?\b/i.test(p1.stepWords)) add('TEACH-BARS', at, 'the Steps never name the bars');
            }
            if (role === 'lesson') for (const p of r.pupil) { if (p.warm.length >= 2 && new Set(p.warm).size < p.warm.length) add('WARM-DIFFER', at, `the same picture twice (${p.warm[0]})`); }
            if (role === 'guided' && !p1.hints) add('HINT-P1', at, 'the first try prints without its grey step line');
            if (role === 'error-analysis') {
                const n = r.pupil.reduce((a, p) => a + p.eaItems, 0);
                if (n < 2) add('EA-TWO', at, `${n} item on the page`);
                if (key === HOST && !opts && r.key.some((p) => p.fixText.some((t) => !/\+/.test(t)))) add('EA-FIX', at, 'the fix is the mixed number the cell prints');
            }
            if (role === 'true-false' || role === 'reason-it') {
                const id = /^(ri-ans|tf-ans)/;
                const a = r.pupil.flatMap((p) => p.ans.filter((x) => id.test(x.id))), k = r.key.flatMap((p) => p.ans.filter((x) => id.test(x.id) && /\d/.test(x.t)));
                if (!a.length || a.some((x) => !x.left)) add('BOXED-ANSWER', at, 'the answer is written on a line');
                if (k.some((x) => x.pt < 20)) add('BOXED-ANSWER', at, `key digits at ${Math.min(...k.map((x) => x.pt)).toFixed(0)} pt`);
            }
            if (role === 'reason-it') {
                const b = r.pupil.concat(r.key).flatMap((p) => p.panels), n = r.pupil.reduce((x, p) => x + p.panels.length, 0) / 2;
                if (b.some((x) => x.out > 0.1)) add('PANELS', at, `a drawing runs ${Math.max(...b.map((x) => x.out)).toFixed(0)} mm out of its panel`);
                if (Math.max(...b.map((x) => x.w)) - Math.min(...b.map((x) => x.w)) > 1.5) add('PANELS', at, `panels ${[...new Set(b.map((x) => x.w.toFixed(0)))].join(' / ')} mm wide`);
                if (n < 2) add('PANELS', at, `${n} item on the page`);
            }
            if (role === 'stretch') {
                const T = r.key[0].table, P = r.pupil[0].table;
                if (!T) { add('STRETCH-COUNT', at, 'no table'); continue; }
                if (Math.abs(P.cols[0] - P.cols[1]) > 1 || Math.min(...P.cols) < 45) add('STRETCH-TABLE', at, `columns ${P.cols.map((x) => x.toFixed(0)).join(' / ')} mm`);
                if (Math.abs(P.cols[1] - T.cols[1]) > 1) add('STRETCH-TABLE', at, 'the key\'s columns are not the pupil page\'s');
                if (P.rowH < (size === 'L' ? 19 : 14.9)) add('STRETCH-TABLE', at, `rows ${P.rowH.toFixed(1)} mm`);
                const v = T.rows.map((x) => x.map(valOf));
                // (critic stretch-r6 SX1, P-TH-17: the key lists every way, up to 12 - in the table or beside "I found")
                const F0 = /^(?:(\d+)\s*)?(\d+)\/(\d+)$/.exec(String(T.rows[0][2] || '').trim());
                const ways = F0 ? Math.floor((Number(F0[1] || 0) * Number(F0[3]) + Number(F0[2])) / 2) : 0;
                if (!ways) add('STRETCH-COUNT', at, `no number in the check column ("${T.rows[0][2]}")`);
                else if (ways <= 12 && T.rows.length + T.also !== ways) add('STRETCH-COUNT', at, `the key lists ${T.rows.length + T.also} of ${ways} ways`);
                const worded = T.rows.flat().find((x) => /[a-z]/i.test(x));
                if (worded) add('STRETCH-TABLE', at, `parts in words: "${worded}"`);
                if (v.some((x) => x.some((y) => !y))) { add('STRETCH-COUNT', at, 'a part that is no number'); continue; }
                const sig = v.map((x) => x.map((y) => y.t.toFixed(4)).sort().join('+'));
                if (new Set(sig).size < sig.length) add('STRETCH-COUNT', at, `the same pair twice: ${T.rows.map((x) => x.join(' and ')).join('; ')}`);
                const sum = v[0][0].t + v[0][1].t, d = Math.max(...v[0].map((y) => y.d));
                if (v.some((x) => Math.abs(x[0].t + x[1].t - sum) > 1e-6)) add('STRETCH-COUNT', at, 'a row does not make the number');
                const total = Math.floor(Math.round(sum * d) / 2);
                if (Number(T.found) !== T.rows.length || T.all !== (T.rows.length >= total)) add('STRETCH-COUNT', at, `says ${T.found}, "all" ${T.all ? 'checked' : 'not checked'}; ${T.rows.length} shown of ${total}`);
            }
        }
        // node-side deal: a page's fractions, eight places
        const deal = await page.evaluate(({ key, sets }) => sets.map((opts) => [3, 11, 86605, 32875, 87472].map((seed) => { const [category, skill] = key.split(':'); return Array.from({ length: 4 }, (_, i) => { const p = window.generateQuestionFor({ category, skill, opts: opts || {}, seed: seed + i, itemIndex: i }).cell.payload; return `${p.n}/${p.d}`; }); })), { key, sets: [null, { mnWholes: 1 }, { mnWholes: 5, model: 'none' }, { mnDenoms: 'to-8' }] });
        // WHOLE-VARY (critic r2 V1): wherever the band allows, any three items in a row hold two wholes or more
        const wsets = await page.evaluate(({ key, sets }) => sets.map((opts) => [3, 11, 86605, 32875, 87472, 1, 32886, 86616].map((seed) => { const [category, skill] = key.split(':'); return Array.from({ length: 8 }, (_, i) => { const p = window.generateQuestionFor({ category, skill, opts: opts || {}, seed: seed + i, itemIndex: i }).cell.payload; return [p.w, p.most]; }); })), { key, sets: OPTS[key] });
        wsets.forEach((t, i) => t.forEach((pg) => { if (pg[0][1] > 1 && pg.some((x, k) => k > 1 && x[0] === pg[k - 1][0] && x[0] === pg[k - 2][0])) add('WHOLE-VARY', `${key} set ${i}`, pg.map((x) => x[0]).join(', ')); }));
        deal.forEach((s, i) => s.forEach((pg) => { if (new Set(pg).size < pg.length) add('FRACTION-ONCE', `${key} set ${i}`, pg.join(', ')); }));
        // the practice card at a Chromebook's window, every option value at its widest number
        await page.setViewport({ width: 1280, height: 900, deviceScaleFactor: 1 });
        const cards = key === HOST ? [{}, { mnTask: 'ones' }, { mnTask: 'ones', mnDenoms: 'to-8' }, { mnForm: 'eq' }, { mnTask: 'ones', mnForm: 'eq', mnWholes: 5 }, { model: 'none', mnWholes: 5 }] : [{}, { mnDenoms: 'to-8' }];
        for (const opts of cards) {
            await hideOverlays(page);
            await page.evaluate(({ key, opts }) => {
                const [category, skill] = key.split(':'), st = window.state;
                Object.assign(st, { category, skill, range: 100, decimalPlaces: 0, gameMode: 'practice', isMixedMode: false });
                window.showView('gameView');
                let q; for (let s = 1; s < 300; s++) { q = window.generateQuestionFor({ category, skill, opts, seed: s }); if (q.cell.payload.w >= (opts.mnWholes || 3)) break; }
                st.currentQ = q; window.renderQuestion(); window.scrollTo(0, 0);
            }, { key, opts });
            await new Promise((r) => setTimeout(r, 500));
            const y = await page.evaluate(() => { const b = [...document.querySelectorAll('#gameView button')].find((x) => /^\s*check/i.test(x.textContent) && x.getBoundingClientRect().height); return b ? Math.round(b.getBoundingClientRect().bottom - document.querySelector('#gameView').getBoundingClientRect().top) : null; });
            if (y === null || y > 900) add('CHECK-SEEN', `${key} card 1280 x 900 ${JSON.stringify(opts)}`, y === null ? 'no CHECK' : `CHECK ends ${y} px under the play view's top`);
        }
        await page.setViewport({ width: 1700, height: 1200, deviceScaleFactor: 1 });
    }
    await app.close();
    (VERBOSE ? finds : finds.slice(0, 60)).forEach((f) => console.log('  ' + f));
    const by = {}; finds.forEach((f) => { const k = f.split(/\s/)[0]; by[k] = (by[k] || 0) + 1; });
    console.log(`ws-mixed-page: ${finds.length ? `FAIL (${finds.length}: ${Object.entries(by).map(([k, n]) => `${k} ${n}`).join(', ')})` : `OK (${pages} sheets of ${asked.length} skill(s), every rule)`}`);
    return finds.length ? 1 : 0;
})().then((c) => process.exit(c)).catch((e) => { console.log(`ws-mixed-page: FAIL (${e.stack || e})`); process.exit(1); });
