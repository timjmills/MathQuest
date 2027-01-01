#!/usr/bin/env node
// ws-sheet-page - the gate on how the page checks open a printed sheet (tests/lib/ws-sheet-page.cjs, 2027-01-01).
//
//   node tests/scripts/ws-sheet-page.cjs            # one browser, about 20 s
//
//   NO-APP      a sheet's tab loads the sheet's own stylesheets and fonts and nothing else: no script of the app (the old way
//               started the whole app, several hundred requests, behind every page)
//   SAME        three sheets (a pupil page, a key, a page of clocks) measure exactly as they do the old way (MQ_SHEET_SLOW):
//               every element's box, in print
//   FONT-LATE   a font that arrives 1.5 s late is waited for, also a weight the page does not use yet,
//               and again after the switch to print, which starts the faces over
//   FIRST-PRINT the measuring frame holds no stylesheet link without an address: such a link never reports that it loaded, and
//               every session's first print waited the full 4 seconds for it
//   USERS       no NEW check loads the app's own address in a file that writes documents into a tab. The places that do are
//               counted in STILL_OLD, which may only shrink, and a converted file keeps its calls to the opener (USES). A check that uses the opener loads it at the top of its file, and ws-slot-clip's --doc-fixture runs
// Prints `ws-sheet-page: OK` / `ws-sheet-page: FAIL (n)`.
const fs = require('fs');
const path = require('path');
const H = require('../lib/ws-harness.cjs');
const SHEET = require('../lib/ws-sheet-page.cjs');

const { spawnSync } = require('child_process');
const TESTS = path.join(__dirname, '..');
// file -> how many places still load the app's address. Lower or delete a line when one is converted.
const STILL_OLD = {
    'scripts/key-options.cjs': 1,
    'scripts/support-numberline.cjs': 2,
    'scripts/ws-capacity-pin.cjs': 1,
    'scripts/ws-cell-checks.cjs': 1,
    'scripts/ws-fact-pages.cjs': 1,
    'scripts/ws-grade-render.cjs': 1,
    'scripts/ws-lesson-fill.cjs': 1,
    'scripts/ws-lesson-render.cjs': 1,
    'scripts/ws-lesson-samples.cjs': 3,
    'scripts/ws-level-pages.cjs': 1,
    'scripts/ws-partopts-shots.cjs': 1,
    'scripts/ws-print-lint.cjs': 3,
    'scripts/ws-psc-lint.mjs': 1,
    'scripts/ws-psc-review.mjs': 2,
    'scripts/ws-pv-compare-pages.cjs': 1,
    'scripts/ws-pv-identify-heads.cjs': 1,
    'scripts/ws-pv-words-pages.cjs': 1,
    'scripts/ws-screen-support-eq.cjs': 1,
    'scripts/ws-tape-diagram.mjs': 1,
    'scripts/ws-vocab-unit.mjs': 1
};
// file -> how many calls to the opener it holds at least
const USES = {
    'scripts/ws-detailed-lesson.cjs': 2,
    'scripts/ws-empty-band.cjs': 6,
    'scripts/ws-grade-render.cjs': 2,
    'scripts/ws-lesson-check.cjs': 2,
    'scripts/ws-lesson-hash.cjs': 2,
    'scripts/ws-page-rules.cjs': 2,
    'scripts/ws-partopts-unit.cjs': 2,
    'scripts/ws-print-lint.cjs': 2,
    'scripts/ws-screen-ink-size.cjs': 4,
    'scripts/ws-screen-slots.cjs': 2,
    'scripts/ws-slot-clip.cjs': 4,
    'lib/ws-ink.cjs': 2
};
// places in a file that writes documents into a tab (setContent, anywhere in it) which load the app's own address: page.url(),
// `${base}/index.html` or base + '/index.html'. A few of them open the app on purpose; they are counted too. Pure.
const oldWay = (src) => (/\.setContent\(/.test(src) ? [...src.matchAll(/\.goto\((?!new URL)[^\n]*?(?:page\.url\(\)|\/index\.html)/g)].length : 0);
const uses = (src) => [...src.matchAll(/\bSHEET\.(openBlank|setSheet)\(/g)].length;
// uses the opener but loads it inside a function (or never): the other functions of the file crash. Pure.
const badImport = (src) => { const use = /\bSHEET\.(openBlank|setSheet)\(/.test(src); const at = src.search(/^const SHEET = require\(/m); const fn = src.search(/^(async )?function /m); return use && (at < 0 || (fn > -1 && at > fn)); };

const boxes = () => [...document.querySelectorAll('body *')].map((e) => { const r = e.getBoundingClientRect(); return `${e.tagName} ${r.x.toFixed(2)} ${r.y.toFixed(2)} ${r.width.toFixed(2)} ${r.height.toFixed(2)}`; }).join('\n');

(async () => {
    const bad = [];
    for (const dir of ['scripts', 'lib']) for (const n of fs.readdirSync(path.join(TESTS, dir)).filter((x) => /\.[cm]?js$/.test(x))) {
        const f = `${dir}/${n}`;
        if (f === 'scripts/ws-sheet-page.cjs' || f === 'lib/ws-sheet-page.cjs') continue;
        const src = fs.readFileSync(path.join(TESTS, f), 'utf8');
        const c = oldWay(src), pin = STILL_OLD[f] || 0;
        if (c > pin) bad.push(`USERS tests/${f} writes a sheet over the app's own address in ${c} place(s), ${pin} known: use SHEET.openBlank + SHEET.setSheet`);
        if (c < pin) bad.push(`USERS tests/${f}: ${c} place(s) left, STILL_OLD says ${pin}: lower it`);
        if (uses(src) < (USES[f] || 0)) bad.push(`USERS tests/${f} calls the opener in ${uses(src)} place(s), it was ${USES[f]}: a converted page went back to the old way`);
        if (badImport(src)) bad.push(`USERS tests/${f} uses SHEET but does not load ws-sheet-page at the top of the file`);
    }
    if (oldWay("await sh.goto(page.url(), { waitUntil: 'x' });\n await sh.goto(base + '/index.html');\n const f = (t) => t.setContent(html)") !== 2 || oldWay('await SHEET.openBlank(sh, page.url());\n await SHEET.setSheet(sh, html)')
        || !badImport("async function a() {\nconst SHEET = require('x');\n}\nfunction b() { SHEET.setSheet(p, h); }") || badImport("const SHEET = require('x');\nfunction b() { SHEET.setSheet(p, h); }")) bad.push('USERS the patterns no longer tell right from wrong (fix the check)');
    const doc = spawnSync(process.execPath, [path.join(__dirname, 'ws-slot-clip.cjs'), '--doc-fixture', path.join(TESTS, 'fixtures/precritic/draw-cap/pass.html'), '--draw-cap'], { encoding: 'utf8', env: { ...process.env, MQ_BROWSER_LOCK: '0' } });
    if (!/^ws-slot-clip: OK/m.test(doc.stdout || '')) bad.push(`USERS ws-slot-clip --doc-fixture does not pass its good page: ${String(doc.stdout || doc.stderr).trim().split('\n').pop().slice(0, 160)}`);
    const app = await H.open({ seed: 1 });
    try {
        const built = await app.page.evaluate(async () => {
            const sheets = {};
            for (const [name, role, categoryId, skillId, half] of [['pupil page', 'guided', 'addition', 'add_100_regroup', 'pupilHtml'], ['key', 'error-analysis', 'multiplication', 'count_by_tables', 'keyHtml'], ['clocks', 'independent', 'measurement', 'time_5min', 'pupilHtml']]) {
                const r = await window.buildSheet({ role, sections: [{ skills: [{ categoryId, skillId }] }], size: 'L', key: true, seed: 5 });
                sheets[name] = window.sheetDocument(r[half], 'x');
            }
            const f = document.querySelector('iframe[data-mq-measure]');
            const links = f && f.contentDocument ? [...f.contentDocument.querySelectorAll('link[rel~="stylesheet"]')] : [];
            return { sheets, plain: window.sheetDocument('<p style="font-weight:400">Count on.</p>', 'x'), links: links.length, empty: links.filter((l) => !l.getAttribute('href') || l.href === document.baseURI).length };
        });
        if (!built.links) bad.push('FIRST-PRINT no measuring frame found (the print code changed: fix the check)');
        if (built.empty) bad.push(`FIRST-PRINT ${built.empty} stylesheet link(s) without an address in the measuring frame: the first print waits 4 s for each session`);
        const draw = async (html, { slow = false, fontDelay = 0 } = {}) => {
            if (slow) process.env.MQ_SHEET_SLOW = '1'; else delete process.env.MQ_SHEET_SLOW;
            const tab = await app.browser.newPage();
            const urls = [];
            try {
                tab.on('request', (r) => urls.push(r.url()));
                if (fontDelay) { await tab.setRequestInterception(true); tab.on('request', (r) => (/\.woff2/.test(r.url()) ? setTimeout(() => r.continue().catch(() => {}), fontDelay) : r.continue())); }
                await tab.setViewport({ width: 900, height: 1200, deviceScaleFactor: 1 });
                await SHEET.openBlank(tab, app.page.url());
                await SHEET.setSheet(tab, html);
                const before = await tab.evaluate(() => document.fonts.check('400 20px Andika') && document.fonts.check('700 20px Andika'));
                await tab.emulateMediaType('print');
                const font = before && await tab.evaluate(() => document.fonts.check('400 20px Andika') && document.fonts.check('700 20px Andika'));   // the switch to print starts the faces over
                return { urls, boxes: await tab.evaluate(boxes), font };
            } finally { await tab.close(); delete process.env.MQ_SHEET_SLOW; }
        };
        let n = 0, first = null, old = null;
        for (const [name, html] of Object.entries(built.sheets)) {
            const fast = await draw(html), slow = await draw(html, { slow: true });
            const js = fast.urls.filter((u) => /\.m?js(\?|$)/.test(u));
            if (js.length) bad.push(`NO-APP the ${name}'s tab loaded ${js.length} script(s) of the app, first ${js[0]}`);
            if (!slow.urls.some((u) => /\.js(\?|$)/.test(u))) bad.push('NO-APP the old way loads no script either: this check proves nothing now');
            if (fast.boxes.length < 1000 || fast.boxes !== slow.boxes) bad.push(`SAME the ${name} does not measure the same as it does with the app behind it`);
            n += fast.boxes.split('\n').length; first = first || fast; old = old || slow;
        }
        const late = await draw(Object.values(built.sheets)[0], { fontDelay: 1500 }), plain = await draw(built.plain, { fontDelay: 1500 });
        if (!late.font || late.boxes !== first.boxes) bad.push('FONT-LATE a late font was not waited for: the sheet was measured in another face');
        if (!plain.font) bad.push('FONT-LATE the bold weight was not asked for on a page that does not use it yet');
        console.log(`  ${first.urls.length} requests a page (${old.urls.length} the old way); ${n} boxes compared on ${Object.keys(built.sheets).length} sheets`);
    } finally { await app.close(); }
    for (const b of bad) console.log(`  FAIL ${b}`);
    console.log(`ws-sheet-page: ${bad.length ? `FAIL (${bad.length})` : 'OK'}`);
    process.exit(bad.length ? 1 : 0);
})().catch((e) => { console.error(e); console.log('ws-sheet-page: FAIL (crashed)'); process.exit(1); });
