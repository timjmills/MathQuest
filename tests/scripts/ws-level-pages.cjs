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
// Prints `ws-level-pages: OK` / `FAIL (n)` last; exits 1 on FAIL.
const H = require('../lib/ws-harness.cjs');
const argv = process.argv.slice(2);
const arg = (k, d) => { const i = argv.indexOf('--' + k); return i > -1 ? argv[i + 1] : d; };
const list = (v) => String(v || '').split(',').filter(Boolean);
const ONLY = arg('only', '') ? list(arg('only')) : null;
const on = (id) => !ONLY || ONLY.includes(id);
const ROLES = list(arg('roles', 'independent,more-practice,guided,scripted-model,opener,lesson,test,review,error-analysis,true-false,reason-it,stretch,mixed-practice'));
const SIZES = list(arg('sizes', 'M,L'));
const CASES = [
    ['three sizes', 'compare', { band: [99, 999, 9999] }],
    ['whole and decimal', 'compare', { dp: [0, 2] }],
    ['decimals', 'compare', { dp: [2], lengths: 'some' }],
    ['millions and decimal', 'compare', { band: [9999999], dp: [0, 1] }],
    ['ten million', 'compare_to_ten_million', {}],
    ['every size', 'compare', { band: [99, 999, 9999, 99999, 999999] }],
    ['one size', 'compare', { band: [9999] }],
];
const levelOf = (s) => { const d = (s.split('.')[1] || '').length; return { dp: d, n: s.split('.')[0].replace(/,/g, '').length }; };

(async () => {
    const app = await H.open({});
    const page = app.page;
    const bad = [];
    const sheet = await app.browser.newPage();
    await sheet.setViewport({ width: 900, height: 1200 });
    await sheet.goto(page.url(), { waitUntil: 'domcontentloaded' });
    let built = 0;
    for (const [tag, skillId, opts] of CASES) for (const role of ROLES) for (const size of SIZES) {
        const r = await page.evaluate(async ({ role, size, skillId, opts }) => {
            try {
                const r = await window.buildSheet({ role, sections: [{ skills: [{ categoryId: 'placevalue', skillId, opts }], columns: 'auto' }], size, look: 'auto', paper: 'A4', seed: 4242, form: 'A', key: true, anchors: 'off' });
                return { html: window.sheetDocument(r.pupilHtml, 't', { paper: 'A4' }) };
            } catch (e) { return { error: String((e && e.message) || e).slice(0, 160) }; }
        }, { role, size, skillId, opts });
        const at = `${tag} ${role} ${size}`;
        if (r.error) { if (!/No Stretch for this skill yet/i.test(r.error)) bad.push(`BUILD ${at}: ${r.error}`); continue; }
        built++;
        await sheet.setContent(r.html, { waitUntil: 'load', timeout: 60000 });
        const got = await sheet.evaluate(async () => {
            await document.fonts.ready;
            const pairs = [...document.querySelectorAll('.pv-compare')].map((el) => (el.innerText.replace(/\d+ digits?/g, ' ').match(/\d[\d,]*(?:\.\d+)?/g) || []).slice(0, 2));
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
            return { pairs, out: [...new Set(out)], text: document.body.innerText.replace(/\s+/g, ' '), pages: pages.length };
        });
        if (on('INK-IN-PAGE') && got.out.length) bad.push(`INK-IN-PAGE ${at}: ${got.out.slice(0, 3).map((x) => `"${x}"`).join(', ')}`);
        const dec = (opts.dp || []).some((d) => d > 0);
        const uniq = [...new Set(got.pairs.filter((p) => p.length === 2).map((p) => p.join('|')))].map((p) => p.split('|').map(levelOf));
        if (on('MIX-ON-PAGE') && role !== 'scripted-model') {   // (a Scripted Model is ONE worked example)
            const want = [];
            for (const d of opts.dp || [0]) for (const b of opts.band || [skillId === 'compare' ? 999 : 9999999]) want.push([d, b]);
            const has = ([d, b]) => uniq.some(([x, y]) => Math.max(x.dp, y.dp) === d && Math.max(x.n, y.n) === Math.max(1, String(b).length - (d ? 1 : 0)));
            const miss = want.filter((w) => !has(w));
            if (uniq.length >= want.length && miss.length) bad.push(`MIX-ON-PAGE ${at}: ${uniq.length} problems, none with ${miss.map(([d, b]) => `${d} places to ${b}`).join(' / ')}`);
        }
        if (on('TRUE-WORDS') && dec && (/More digits wins/i.test(got.text) || /(?<!whole parts: )more digits is bigger/i.test(got.text))) bad.push(`TRUE-WORDS ${at}: "${(got.text.match(/.{0,30}more digits (?:wins|is bigger).{0,20}/i) || [''])[0]}"`);
        const mixed = Object.values(opts).some((v) => Array.isArray(v) && v.length > 1);
        if (on('SAYS-MIX') && mixed !== /Mixed: /.test(got.text)) bad.push(`SAYS-MIX ${at}: the foot ${mixed ? 'does not name the mix' : 'names a mix on a one-level page'}`);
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
    bad.forEach((b) => console.log(`  FAIL ${b}`));
    console.log(bad.length ? `ws-level-pages: FAIL (${bad.length})` : `ws-level-pages: OK (${built} pages)`);
    await H.close?.(app);
    process.exit(bad.length ? 1 : 0);
})().catch((e) => { console.error(e); console.log('ws-level-pages: FAIL (crash)'); process.exit(1); });
