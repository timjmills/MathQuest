#!/usr/bin/env node
// ws-level-pages — what a printed page of a LEVEL-SET skill shows (owner request, 2026-11-21: "the page mixes every level
// ticked"). Browser: each page is built through window.buildSheet and read from its DOM (every ".pv-compare" problem).
//
//   tests/scripts/mq-browser-run.sh node tests/scripts/ws-level-pages.cjs [--only MIX-ON-PAGE] [--sizes M,L] [--roles guided]
//   MQ_ROOT=<tree> ...
//
// MIX-ON-PAGE   on every worksheet kind, every level ticked is on the printed problems, when the page has at least that many.
// INK-IN-PAGE   no printed character of a pupil page is right of its page's frame (7-digit numbers, long step captions).
// TRUE-WORDS    a page that deals decimals never prints the whole-number rule ("More digits wins", "more digits is bigger"
//               without "whole"): 0.45 has more digits than 0.5 and is smaller.
// SAYS-MIX      the teacher line at the foot of a mixed page names the mix; a page with one level ticked has no such words.
// ONE-LINE      on the online worksheet (1366 and 820 wide) "a ( ) b" stands on one line: no second number under the first.
// CELL-CLOSED   no cell's work runs past its cell: in print the overflow paints over the rule under it, and the box loses its
//               divider and its bottom border (critic r1 D2 / D3).
// TWO-COLS      a page never stands in one column when its widest problem takes under 45 % of the row (critic r1 D1).
// SIGN-ROOM     on Reason It the numbers stand 2.4 mm or more from the circle, and every problem of a page has one layout (r1 D4).
// (MIX-ON-PAGE runs six seeds on Error analysis and Reason It, whose few problems missed a level on half the seeds, r1 D6)
// ZERO-RULE     a page prints "No digit there? It is 0." when, and only when, it can deal pairs with different numbers of places
//               (critic r2 N1: a lesson asked 76.6 ( ) 76.60 and never taught it; N3: the step on a page with no such pair).
// PANEL-FITS    on Reason It no number crosses its panel's border (172,928.38 ( ) 789,428.12 at L; critic r4 D1).
// STEP-MODEL    a page that deals decimals models a decimal pair with the same whole part (Guided, Opener; r4 D3).
// STEP-COVERS   its Steps decide every pair, 576 and 595 too: the first different digit from the left (r4 D2, r5 D2).
// KEY-SAME      the key's worked example and first lesson try carry the pupil page's marks in the same places (r6 D2).
// LENGTHS-LIVE  "different digit counts" ticked deals such a pair, and the missing-0 step has a pair that needs it (r7 D5).
// EDGE-ROOM     the Guided Model's marked line, its grey underline too, keeps 1.9 mm from its cell's rules (r9 D2).
// EXAMPLE-FITS  with examples on the page (role `anchors`: independent, anchors sections) every example's line stands inside its
//               own column (ws-slot-clip ex-group, 2026-12-31: two 7-digit numbers printed over the next state).
// RULE-MID      a lesson's Rule box stands in the middle of its band, 1 mm clear of its rules (r11 D2).
// STRIP-CLEAR   a lesson strip's descenders end 0.4 mm or more over the rule under it (r11 D1).
// EQ-PRINTED    a lesson that teaches "=" prints an equal pair (r11 D3).
// ROW-LOOSE     a stacked Guided row of a lesson has under 30 % white over and under its line (r10 D1).
// ROW-PULLED    a lesson's one-line compare cell is never pulled past 31 mm by the Steps beside it (r9 D1).
// CIRCLE-LEVEL  the circles of the Guided page's first row, the Model's too, stand within 1 mm (r8 D1).
// HINT-WRAP     a hint never leaves one word on its last line (r7 D4).
// MODEL-MARKS   the Guided and Opener Model draws its working, and the first try's hint never shows the sign (r5 D3, D4).
// MODEL-FULL    a Scripted Model of states that leave room for a second example prints it: never 60 % white (r4 D4).
// BODY-FITS     no band or grid of a page reaches its foot (a second worked example of 7-digit numbers ran over it).
// FOOT-CLEAR    nothing at the foot of a page overlaps: a three-line teacher line pushed the page number onto the copyright (N2).
// SKIP-CLEAR    in a quiz at 1366 the Skip button covers neither the question number nor the skill tag (M1).
// Prints `ws-level-pages: OK` / `FAIL (n)` last; exits 1 on FAIL.
const H = require('../lib/ws-harness.cjs');
const argv = process.argv.slice(2);
const arg = (k, d) => { const i = argv.indexOf('--' + k); return i > -1 ? argv[i + 1] : d; };
const list = (v) => String(v || '').split(',').filter(Boolean);
const ONLY = arg('only', '') ? list(arg('only')) : null;
const on = (id) => !ONLY || ONLY.includes(id);
const ROLES = list(arg('kinds', '') || arg('roles', 'independent,more-practice,guided,scripted-model,opener,lesson,test,review,error-analysis,true-false,reason-it,stretch,mixed-practice,anchors'));
const SIZES = list(arg('sizes', 'M,L'));
const CASES = [
    ['three sizes', 'compare', { band: [99, 999, 9999] }],
    ['whole and decimal', 'compare', { dp: [0, 2] }],
    ['decimals', 'compare', { dp: [2], lengths: 'some' }],
    ['millions and decimal', 'compare', { band: [9999999], dp: [0, 1] }],
    ['ten million', 'compare_to_ten_million', {}],
    ['one size', 'compare', { band: [999], dp: [0] }],
    ['every size', 'compare', { band: [99, 999, 9999, 99999, 999999] }],
    ['decimals and whole, some shorter', 'compare', { dp: [0, 1, 2], lengths: 'some' }],
    ['decimals, some shorter', 'compare', { dp: [1, 3], lengths: 'mixed' }],
    ['both options', 'compare', { band: [99, 9999999], dp: [0, 2] }],
    ['both, with gaps', 'compare', { band: [99, 999, 99999, 9999999], dp: [0, 2, 3] }],
    ['one size', 'compare', { band: [9999] }],
];
// (the marks of the worked example and the first try: which, and where on the page to 0.5 mm)
const MARKS_IN = "(() => { const mm = 96 / 25.4, p = document.querySelector('.ws-page').getBoundingClientRect(), all = []; document.querySelectorAll('.ws-page').forEach((pg) => { const o = pg.getBoundingClientRect(); pg.querySelectorAll('.pv-compare [data-pv-mark], .pv-compare:has([data-pv-mark]) [data-ws-slot]').forEach((m) => { const b = m.getBoundingClientRect(); all.push((m.dataset.pvMark || 'circle') + '@' + Math.round((b.left - o.left) / mm) + ',' + Math.round((b.top - o.top) / mm)); }); }); return all.join(' '); })()";
const levelOf = (s) => { const d = (s.split('.')[1] || '').length; return { dp: d, n: s.split('.')[0].replace(/,/g, '').length }; };

(async () => {
    const app = await H.open({});
    const page = app.page;
    const bad = [];
    const sheet = await app.browser.newPage();
    await sheet.setViewport({ width: 900, height: 1200 });
    await sheet.goto(page.url(), { waitUntil: 'domcontentloaded' });
    let built = 0;
    for (const [tag, skillId, opts] of CASES) for (const role of ROLES) for (const size of SIZES) for (const seed of (/^(error-analysis|reason-it|guided|opener|scripted-model)$/.test(role) && [].concat(opts.band || [], opts.dp || []).length > 1 ? [4242, 5041, 5042, 5043, 5044, 5045] : [4242])) {
        const r = await page.evaluate(async ({ role, size, skillId, opts, seed }) => {
            try {
                const r = await window.buildSheet({ role: role === 'anchors' ? 'independent' : role, sections: [{ skills: [{ categoryId: 'placevalue', skillId, opts }], columns: 'auto' }], size, look: role === 'anchors' ? 'ican' : 'auto', paper: 'A4', seed, form: 'A', key: true, anchors: role === 'anchors' ? 'sections' : 'off' });
                return { html: window.sheetDocument(r.pupilHtml, 't', { paper: 'A4' }), key: /^(guided|opener|lesson)$/.test(role) ? window.sheetDocument(r.keyHtml, 't', { paper: 'A4' }) : '' };
            } catch (e) { return { error: String((e && e.message) || e).slice(0, 160) }; }
        }, { role, size, skillId, opts, seed });
        const at = `${tag} ${role} ${size}${seed === 4242 ? '' : ' seed ' + seed}`;
        if (r.error) { if (!/No Stretch for this skill yet/i.test(r.error)) bad.push(`BUILD ${at}: ${r.error}`); continue; }
        built++;
        await sheet.setContent(r.html, { waitUntil: 'load', timeout: 60000 });
        const marks = await sheet.evaluate(MARKS_IN);
        const got = await sheet.evaluate(async () => {
            await document.fonts.ready;
            // (the two numbers as written: the count over a number is not one, and a boxed digit is part of its number)
            const nums = (el) => [el.firstElementChild, el.lastElementChild].map((x) => { const k = x.cloneNode(true); k.querySelectorAll('[data-pv-mark="count"]').forEach((c) => c.remove()); return k.textContent.trim(); }).filter((t) => /^\d[\d,]*(\.\d+)?$/.test(t));
            const pairs = [...document.querySelectorAll('.pv-compare')].map((el) => nums(el));
            const pages = [...document.querySelectorAll('.ws-page')];
            const out = [];
            for (const p of pages) {
                const pr = p.getBoundingClientRect();
                const frame = p.querySelector('.ws-body') ? p.querySelector('.ws-body').getBoundingClientRect() : pr;
                const tw = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
                for (let n = tw.nextNode(); n; n = tw.nextNode()) {
                    if (!n.textContent.trim()) continue;
                    const g = document.createRange(); g.selectNodeContents(n);
                    for (const q of g.getClientRects()) if (q.width && (q.right > frame.right + 1 || q.left < frame.left - 1)) { out.push(n.textContent.trim().slice(0, 40)); break; }
                }
            }
            const mm = 96 / 25.4, box = (e) => e.getBoundingClientRect();
            const spill = [], oneCol = [], tight = [], shapes = new Set();
            document.querySelectorAll('.ws-grid > .ws-cell').forEach((c) => {
                const s = getComputedStyle(c), b = box(c);
                const need = (parseFloat(s.paddingTop) || 0) + (parseFloat(s.paddingBottom) || 0) + [...c.children].filter((k) => getComputedStyle(k).position !== 'absolute').reduce((n, k) => n + box(k).height, 0);
                if (c.querySelector('.pv-compare') && need > b.height + 0.05 * mm) spill.push(`${c.innerText.replace(/\s+/g, ' ').slice(0, 30)} (${((need - b.height) / mm).toFixed(1)} mm)`);
            });
            document.querySelectorAll('.ws-grid').forEach((g) => {
                const line = [...g.querySelectorAll(':scope > .ws-cell > .pv-cell > .pv-compare')];
                if (line.length < 4 || getComputedStyle(g).gridTemplateColumns.split(' ').length > 1) return;
                const w = Math.max(...line.map((l) => box(l.lastElementChild).right - box(l.firstElementChild).left - 0)) / box(g).width;
                if (w < 0.42) oneCol.push(`${line.length} in one column, the widest ${(w * 100).toFixed(0)} % of the row`);
            });
            document.querySelectorAll('.mq-ab').forEach((ab) => {
                const [A, B] = [...ab.querySelectorAll('.mq-abbox')].map(box);
                shapes.add(B && B.top > A.top + 4 ? 'A over B' : 'A beside B' + (ab.querySelector('.mq-abresp') && box(ab.querySelector('.mq-abresp')).top > A.bottom - 2 ? ', answer under' : ''));
                ab.querySelectorAll('.pv-compare').forEach((l) => { const [a, s, z] = [...l.children].map(box); const gap = Math.min(s.left - a.right, z.left - s.right) / mm; if (gap < 2.4) tight.push(`${l.innerText.replace(/\s+/g, ' ')} ${gap.toFixed(1)} mm`); });
            });
            const panel = [];
            document.querySelectorAll('.mq-abbox').forEach((b) => { const r = box(b); b.querySelectorAll('.pv-compare > *').forEach((k) => { const q = box(k); if (q.left < r.left + 1 * mm || q.right > r.right - 1 * mm) panel.push(k.innerText.trim()); }); });
            const blocks = [...document.querySelectorAll('.ws-page .ws-grid')], lastG = blocks[blocks.length - 1], foot0 = document.querySelector('.ws-foot') || document.querySelector('footer');
            const white = lastG && foot0 ? (box(foot0).top - box(lastG).bottom) / box(document.querySelector('.ws-page')).height : 0;
            const model = document.querySelector('.pv-compare') ? nums(document.querySelector('.pv-compare')) : [];
            const off = [];
            document.querySelectorAll('.mq-abbox').forEach((b) => { const r = box(b), l = b.querySelector('.pv-compare'); if (!l) return; const L = box(l.firstElementChild).left - r.left, R = r.right - box(l.lastElementChild).right; if (Math.abs(L - R) > 0.2 * r.width) off.push(l.innerText.replace(/\s+/g, ' ')); });
            const marked = !!document.querySelector('.pv-compare') && !!document.querySelector('.pv-compare').querySelector('[data-pv-box], [data-pv-mark="win"]');
            const hint = [...document.querySelectorAll('.mq-hintline')].map((h) => h.innerText).join(' ');
            const foot = [];
            document.querySelectorAll('.ws-page').forEach((p) => {
                const f = p.querySelector('.ws-foot') || p.querySelector('footer'); if (!f) { foot.push('no foot found'); return; }
                const rs = []; const tw = document.createTreeWalker(f, NodeFilter.SHOW_TEXT);
                for (let n = tw.nextNode(); n; n = tw.nextNode()) { if (!n.textContent.trim()) continue; const g = document.createRange(); g.selectNodeContents(n); for (const q of g.getClientRects()) rs.push([q, n]); }
                for (const [a, x] of rs) for (const [b, y] of rs) if (x !== y && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 3 && b.top < a.bottom - 3) foot.push(`"${x.textContent.trim().slice(0, 24)}" on "${y.textContent.trim().slice(0, 24)}"`);
            });
            const plain = [...document.querySelectorAll('.pv-compare')].filter((el) => !el.querySelector('[data-pv-box]')).map((el) => nums(el));   // (a worked model's boxed digit splits its number)
            const low = [...document.querySelectorAll('.ws-page')].filter((p) => { const f = p.querySelector('.ws-foot') || p.querySelector('footer'), b = p.querySelector('.ws-body'); if (!f || !b) return true; return [...b.querySelectorAll('.ws-grid, .ws-say, .ws-band, .ws-cell')].some((x) => box(x).bottom > box(f).top + 1); }).length;
            let lone = '';
            document.querySelectorAll('.mq-hintline').forEach((h) => { const n = h.firstChild; if (!n || n.nodeType !== 3) return; const lines = []; const t = n.textContent; for (let i = 0; i < t.length; i++) { const g = document.createRange(); g.setStart(n, i); g.setEnd(n, i + 1); const q = g.getClientRects()[0]; if (!q) continue; if (!lines.length || q.top > lines[lines.length - 1].top + 3) lines.push({ top: q.top, s: '' }); lines[lines.length - 1].s += t[i]; } if (lines.length > 1 && lines[lines.length - 1].s.trim().split(/\s+/).length < 2) lone = lines[lines.length - 1].s; });
            const row = [...document.querySelectorAll('.mq-hintline')].map((h) => h.closest('.ws-cell')).filter(Boolean);
            const tops = row.length ? [document.querySelector('.pv-compare'), ...row.map((c) => c.querySelector('.pv-compare'))].filter((e) => e && Math.abs(box(e.closest('.ws-cell')).top - box(row[0]).top) < 3).map((e) => box(e.querySelector('[data-ws-slot]')).top) : [];
            const gapT = tops.length ? (Math.max(...tops) - Math.min(...tops)) / mm : 0;
            const uneven = gapT > 1 ? gapT.toFixed(1) : '';
            const added = [...document.querySelectorAll('.pv-compare')].slice(0, 3).map((e) => [...e.querySelectorAll('[data-pv-mark="digit"] span[style*="949494"]')].map((x) => x.textContent.trim()).filter(Boolean).join('')).filter(Boolean).join(' ');
            const edges = [...document.querySelectorAll('.ws-cell .pv-compare')].filter((e) => e.querySelector('[data-pv-mark="win"]')).map((e) => { const c = box(e.closest('.ws-cell')), ws = [...e.querySelectorAll('[data-pv-mark="win"], [data-pv-box]')].map(box), l = { left: Math.min(...ws.map((w) => w.left), box(e.firstElementChild).left), right: Math.max(...ws.map((w) => w.right)) }; return Math.min(l.left - c.left, c.right - l.right) / mm; });
            const edge = edges.length ? Math.min(...edges) : 0;
            const pulled = [...document.querySelectorAll('.pv-compare')].filter((e) => !e.closest('.mq-chartgrid') && !e.closest('.ws-cell').querySelector('.ws-label, [data-ws-label]') && e.closest('.ws-cell')).map((e) => box(e.closest('.ws-cell')).height / mm).filter((h) => h > 31).map((h) => `a one-line cell ${h.toFixed(1)} mm tall`)[0] || '';
            // (stacked one-line rows of a lesson's Guided grid: the white over and under the circle's line, as a share of the row)
            const loose = [...document.querySelectorAll('.pv-compare')].filter((e) => { const c = e.closest('.ws-cell'), g = c && c.closest('.ws-grid'); return g && !g.classList.contains('mq-chartgrid') && c.classList.contains('mq-lvcenter') && !c.querySelector('[data-ws-label]') && getComputedStyle(g).gridTemplateColumns.split(' ').length === 1; }).map((e) => { const c = box(e.closest('.ws-cell')), t = box(e.querySelector('[data-ws-slot]')); k = e.querySelector('[data-pv-mark="count"]'); return Math.max((k ? box(k).top : t.top) - c.top, c.bottom - t.bottom) / c.height; }).filter((x) => x >= 0.3).map((x) => `a stacked Guided row ${Math.round(x * 100)} % empty on one side`)[0] || '';
            const ruleMid = [...document.querySelectorAll('.mq-cchant > span')].map((e) => { const b = box(e.closest('.ws-band')), r = box(e); return [(r.top - b.top) / mm, (b.bottom - r.bottom) / mm]; }).filter(([t, b]) => Math.min(t, b) < 1 || Math.abs(t - b) > 1).map(([t, b]) => `the Rule box stands ${t.toFixed(1)} mm under and ${b.toFixed(1)} mm over the band's rules`)[0] || '';
            const cx = document.createElement('canvas').getContext('2d');
            const strip = [...document.querySelectorAll('.ws-band > .ws-strip:not(.ws-strip--say)')].map((st) => { const sp = st.querySelector('b'); const cs = getComputedStyle(sp); cx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; const z = document.createElement('i'); z.style.cssText = 'display:inline-block;width:0;height:0'; sp.appendChild(z); const base = z.getBoundingClientRect().bottom; z.remove(); return (box(st).bottom - base - cx.measureText('gpqy').actualBoundingBoxDescent) / mm; }).filter((g) => g < 0.4).map((g) => `strip text ${g.toFixed(2)} mm from the rule under it`)[0] || '';
            const eq = [...document.querySelectorAll('.pv-compare')].some((e) => { const c = e.closest('.ws-cell').cloneNode(true); c.querySelectorAll('[data-ws-label]').forEach((x) => x.remove()); const k = [...c.querySelector('.pv-compare').children].filter((x) => !x.matches('[data-ws-slot]')).map((x) => x.textContent.trim()); return k.length === 2 && parseFloat(k[0].replace(/,/g, '')) === parseFloat(k[1].replace(/,/g, '')); });
            const exOut = [...document.querySelectorAll('.mq-anchor-state .pv-compare, .mq-anchor-one .pv-compare')].map((e) => { const h = box(e.closest('.mq-anchor-state, .mq-anchor')), l = box(e); return Math.max(h.left - l.left, l.right - h.right) / mm; }).filter((x) => x > -0.5).map((x) => `a worked example's line runs ${x.toFixed(1)} mm past its column`)[0] || '';
            return { exOut, ruleMid, strip, eq, loose, edge, pulled, uneven, added, lone, off, marked, hint, low, panel, white, model, plain, foot, spill, oneCol, tight, shapes: shapes.size, pairs, out: [...new Set(out)], text: document.body.innerText.replace(/\s+/g, ' '), pages: pages.length };
        });
        const dec = (opts.dp || []).some((d) => d > 0);
        if (on('BODY-FITS') && got.low) bad.push(`BODY-FITS ${at}: the work reaches the foot of the page`);
        if (on('PANEL-FITS') && got.panel.length) bad.push(`PANEL-FITS ${at}: ${got.panel[0]} crosses its panel`);
        got.marks = marks;
        if (on('MODEL-MARKS') && /^(guided|opener)$/.test(role)) {
            if (!got.marked) bad.push(`MODEL-MARKS ${at}: the Model shows its sign and no working`);
            if (/[<>=]|bigger/i.test(got.hint)) bad.push(`MODEL-MARKS ${at}: the hint gives the sign away: ${got.hint}`);
        }
        if (on('STEP-COVERS') && /^(guided|opener|lesson)$/.test(role) && !/Write.=/.test(got.text)) bad.push(`STEP-COVERS ${at}: no step for two equal numbers`);
        if (on('LENGTHS-LIVE') && /^(guided|opener|independent)$/.test(role) && opts.lengths && opts.lengths !== 'equal') {
            const cut = (x) => { const [w, f = ''] = x.replace(/,/g, '').split('.'); return [w, f]; };
            const two = got.pairs.filter((p) => p.length === 2).map((p) => p.map(cut));
            if (!two.some(([a, b]) => a[0].length !== b[0].length || a[1].length !== b[1].length)) bad.push(`LENGTHS-LIVE ${at}: "different digit counts" and every pair has the same`);
            const needs = ([a, b]) => { const n = Math.min(a[1].length, b[1].length); return a[0] === b[0] && a[1].length !== b[1].length && a[1].slice(0, n) === b[1].slice(0, n); };
            if (/It is 0\./.test(got.text) && !two.some(needs) && !/0/.test(got.model.join(''))) bad.push(`LENGTHS-LIVE ${at}: the missing-0 step and no pair that needs it`);
        }
        if (on('EDGE-ROOM') && got.edge && got.edge < 1.9) bad.push(`EDGE-ROOM ${at}: the Model's line stands ${got.edge.toFixed(1)} mm from its cell rule`);
        if (on('EXAMPLE-FITS') && got.exOut) bad.push(`EXAMPLE-FITS ${at}: ${got.exOut}`);
        if (on('RULE-MID') && role === 'lesson' && got.ruleMid) bad.push(`RULE-MID ${at}: ${got.ruleMid}`);
        if (on('STRIP-CLEAR') && role === 'lesson' && got.strip) bad.push(`STRIP-CLEAR ${at}: ${got.strip}`);
        if (on('EQ-PRINTED') && role === 'lesson' && !got.eq) bad.push(`EQ-PRINTED ${at}: the page teaches "=" and prints no equal pair`);
        if (on('ROW-LOOSE') && role === 'lesson' && got.loose) bad.push(`ROW-LOOSE ${at}: ${got.loose}`);
        if (on('ROW-PULLED') && role === 'lesson' && got.pulled) bad.push(`ROW-PULLED ${at}: ${got.pulled}`);
        if (on('CIRCLE-LEVEL') && got.uneven) bad.push(`CIRCLE-LEVEL ${at}: the circles of the first Guided row are ${got.uneven} mm apart`);
        if (on('LENGTHS-LIVE') && role === 'lesson' && opts.lengths && opts.lengths !== 'equal') {
            if (!/More (whole-part )?(digits )?(is bigger|wins)|More digits wins/i.test(got.text)) bad.push(`LENGTHS-LIVE ${at}: no line for two different digit counts`);
            if (dec && !/0$/.test(got.added)) bad.push(`LENGTHS-LIVE ${at}: the chart's example never puts on the missing 0`);
        }
        if (on('HINT-WRAP') && got.lone) bad.push(`HINT-WRAP ${at}: the hint's last line is "${got.lone}"`);
        if (on('KEY-SAME') && got.marks && r.key) {
            await sheet.setContent(r.key, { waitUntil: 'load', timeout: 60000 });
            const k = await sheet.evaluate(MARKS_IN);
            if (k !== got.marks) bad.push(`KEY-SAME ${at}: the key's worked marks are not the pupil page's (${got.marks.split(' ').filter((x) => !k.split(' ').includes(x)).slice(0, 4).join(' ')} / ${k.split(' ').filter((x) => !got.marks.split(' ').includes(x)).slice(0, 4).join(' ')})`);
        }
        if (on('PANEL-FITS') && got.off.length) bad.push(`PANEL-FITS ${at}: ${got.off[0]} stands to one side of its panel`);
        if (/^(guided|opener)$/.test(role) && dec) {
            if (on('STEP-MODEL') && !(got.model.length === 2 && got.model.some((x) => x.includes('.')) && got.model[0].split('.')[0] === got.model[1].split('.')[0])) bad.push(`STEP-MODEL ${at}: the Model is ${got.model.join(' and ')}`);
            if (on('STEP-COVERS') && /whole: \d/.test(got.text)) bad.push(`STEP-COVERS ${at}: a count label with no "digits"`);
            if (on('STEP-COVERS') && !/first different digit from the left/i.test(got.text)) bad.push(`STEP-COVERS ${at}: no step for different whole parts`);
        }
        if (on('MODEL-FULL') && role === 'scripted-model' && got.pairs.length > 3 && new Set(got.pairs.map((p) => p.join('|'))).size < 2) bad.push(`MODEL-FULL ${at}: both examples are ${got.model.join(' and ')}`);
        if (on('MODEL-FULL') && role === 'scripted-model' && got.white > 0.5) bad.push(`MODEL-FULL ${at}: ${(got.white * 100).toFixed(0)} % of the page is white`);
        if (on('FOOT-CLEAR') && got.foot.length) bad.push(`FOOT-CLEAR ${at}: ${got.foot[0]}`);
        if (on('ZERO-RULE') && /^(lesson|guided|opener)$/.test(role)) {
            const says = /It is 0\./.test(got.text), can = (opts.dp || []).some((d) => d > 0) && !!opts.lengths && opts.lengths !== 'equal';
            const uneven = got.plain.filter((p) => p.length === 2 && p.some((x) => x.includes('.')) && (p[0].split('.')[1] || '').length !== (p[1].split('.')[1] || '').length);
            if (uneven.length && !says) bad.push(`ZERO-RULE ${at}: asks ${uneven[0].join(' and ')} and never says "No digit there? It is 0."`);
            if (says !== can) bad.push(`ZERO-RULE ${at}: ${can ? 'pairs with a missing place, and no "No digit there? It is 0."' : 'the missing-0 step, and no pair that needs it'}`);
        }
        if (on('CELL-CLOSED') && got.spill.length) bad.push(`CELL-CLOSED ${at}: ${got.spill.slice(0, 2).join(', ')}`);
        if (on('TWO-COLS') && got.oneCol.length) bad.push(`TWO-COLS ${at}: ${got.oneCol[0]}`);
        if (on('SIGN-ROOM') && (got.tight.length || got.shapes > 1)) bad.push(`SIGN-ROOM ${at}: ${got.tight[0] || 'two layouts on one page'}`);
        if (on('INK-IN-PAGE') && got.out.length) bad.push(`INK-IN-PAGE ${at}: ${got.out.slice(0, 3).map((x) => `"${x}"`).join(', ')}`);
        const uniq = [...new Set(got.pairs.filter((p) => p.length === 2).map((p) => p.join('|')))].map((p) => p.split('|').map(levelOf));
        if (on('MIX-ON-PAGE') && role !== 'scripted-model') {   // (a Scripted Model is ONE worked example)
            const want = [];
            for (const d of opts.dp || [0]) for (const b of opts.band || [skillId === 'compare' ? 999 : 9999999]) want.push([d, b]);
            const has = ([d, b]) => uniq.some(([x, y]) => Math.max(x.dp, y.dp) === d && Math.max(x.n, y.n) === Math.max(1, String(b).length - (d ? 1 : 0)));
            const miss = want.filter((w) => !has(w));
            const both = (opts.dp || []).length > 1 && (opts.band || []).length > 1;
            if (both) {   // two options mixed: every TICK is on the page (4 sizes x 3 kinds are 12 combinations, more than a page shows evenly)
                const hit = want.filter(has);
                const lost = [...opts.band.filter((b) => !hit.some((w) => w[1] === b)).map((b) => `numbers to ${b}`), ...opts.dp.filter((d) => !hit.some((w) => w[0] === d)).map((d) => `${d} places`)];
                if (uniq.length >= Math.max(opts.band.length, opts.dp.length) && lost.length) bad.push(`MIX-ON-PAGE ${at}: ${uniq.length} problems, none with ${lost.join(' / ')}`);
            } else if (uniq.length >= want.length && miss.length) bad.push(`MIX-ON-PAGE ${at}: ${uniq.length} problems, none with ${miss.map(([d, b]) => `${d} places to ${b}`).join(' / ')}`);
        }
        if (on('TRUE-WORDS') && dec && (/More digits wins/i.test(got.text) || /more digits is bigger/i.test(got.text))) bad.push(`TRUE-WORDS ${at}: "${(got.text.match(/.{0,30}more digits (?:wins|is bigger).{0,20}/i) || [''])[0]}"`);
        const mixed = Object.values(opts).some((v) => Array.isArray(v) && v.length > 1);
        if (on('SAYS-MIX') && (role !== 'scripted-model' || !mixed) && mixed !== /Mixed: /.test(got.text))   // (one worked example names its own level)
            bad.push(`SAYS-MIX ${at}: the foot ${mixed ? 'does not name the mix' : 'names a mix on a one-level page'}`);
    }
    if (on('ONE-LINE')) for (const w of [1366, 820]) for (const [tag, skillId, opts] of CASES) {
        await page.setViewport({ width: w, height: 900 });
        const r = await page.evaluate(({ skillId, opts }) => {
            window.setSetOptions('placevalue', skillId, opts, { silent: true });
            const st = window.state;
            Object.assign(st, { category: 'placevalue', skill: skillId, gameMode: 'worksheet', isMixedMode: false, problemCount: 6 });
            window.initWorksheet();
            window.setSetOptions('placevalue', skillId, {}, { silent: true });
            const mid = (e) => { const b = e.getBoundingClientRect(); return b.top + b.height / 2; };
            return [...document.querySelectorAll('#worksheetGrid .pv-compare')].map((e) => ({ t: e.innerText.replace(/\s+/g, ' ').slice(0, 40), off: Math.abs(mid(e.firstElementChild) - mid(e.lastElementChild)) }));
        }, { skillId, opts });
        if (!r.length) bad.push(`ONE-LINE ${tag} ${w}: no compare card on the worksheet`);
        const w0 = r.find((x) => x.off > 6);
        if (w0) bad.push(`ONE-LINE ${tag} ${w}: "${w0.t}" is on two lines`);
    }
    if (on('SKIP-CLEAR')) {
        const q = await H.open({ student: true });
        for (const w of [1366, 1280, 820]) {
            await q.page.setViewport({ width: w, height: 768 });
            const r = await q.page.evaluate(async () => {
                document.body.classList.add('student-mode');
                const qs = [0, 1].map((i) => ({ id: i, skillId: 'compare_to_ten_million', points: 1, questionData: window.quizQuestionData(window.generateQuestionFor({ category: 'placevalue', skill: 'compare_to_ten_million', seed: 7 + i, itemIndex: i })) }));
                window.handleQuizURL(window.compressTestForURL({ id: null, name: 'Q', sections: [{ id: 0, label: 'A', layout: { columns: 2, spacing: 'normal' }, instructions: '', questions: qs }], settings: { timeLimit: null, randomOrder: false, showFeedback: 'end', allowRetry: false, passingScore: 70, sectionMode: 'sequential', shuffleWithinSections: false, printVersions: 1 } }));
                const n = document.getElementById('qtStudentName'); if (!n) return 'no quiz';
                n.value = 'A'; n.dispatchEvent(new Event('input')); window.startQuizTest();
                await new Promise((f) => setTimeout(f, 400));
                const box = (sel) => { const e = document.querySelector('#quizTakeView ' + sel); return e && e.getBoundingClientRect(); };
                const k = box('.qt-skip-btn'); if (!k || !k.width) return 'no Skip button';
                for (const sel of ['.qt-q-num', '.qt-q-skill', '.qt-flag-btn', '.qt-cell']) { const b = box(sel); if (b && b.width && k.left < b.right && b.left < k.right && k.top < b.bottom && b.top < k.bottom) return `Skip covers ${sel}`; }
                return '';
            });
            if (r) bad.push(`SKIP-CLEAR ${w}: ${r}`);
            if (process.env.SHOT) await q.page.screenshot({ path: `${process.env.SHOT}_${w}.png` });
        }
        await q.close();
    }
    bad.forEach((b) => console.log(`  FAIL ${b}`));
    console.log(bad.length ? `ws-level-pages: FAIL (${bad.length})` : `ws-level-pages: OK (${built} pages)`);
    await app.close();
    process.exit(bad.length ? 1 : 0);
})().catch((e) => { console.error(e); console.log('ws-level-pages: FAIL (crash)'); process.exit(1); });
