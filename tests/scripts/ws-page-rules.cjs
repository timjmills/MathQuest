// The rules of a page AS PRINTED (PDF, not the screen): lane lf-algebra, critic round 2, 2026-12-31.
//
//   node tests/scripts/ws-page-rules.cjs --skill cat:skill,... [--role guided,...] [--size M,L] [--seed 32886,...] [--only RULE] [--verbose]
//   MQ_ROOT=<tree> ... serves another checkout (ws-backtest commit-pair)
//
//   FOOT-RULE    every band and every grid ends on a printed rule, and a rule stands between two one-column rows (D2: a cell a hair too
//                tall painted its white over both, in print only)
//   HEAD-CLEAR   no letter tail of a band or table heading stands on the rule under it: 1 px clear or more at 150 dpi (MT-N1, MT-N2, MN-N2)
//   CHECK-FOOT   a Pre-skill check leaves no more than 20 % of its page white under the last band (D7, S3)
//   EXAMPLE-SHOWN  a page asked for worked examples prints one, or a note says why not (mult_three_missing_factor at L: the page fill used
//                up the last example and the note still promised it)
//   EXAMPLE-ONE    a sheet of four skills with examples gives this skill two problems or more after its example
//
// Prints a line per finding, then `ws-page-rules: OK` or `FAIL (n)`. Needs pdftoppm (as ws-grade-render does).
const fs = require('fs'), os = require('os'), path = require('path');
const { execFile } = require('child_process');
const { open } = require('../lib/ws-harness.cjs');
const SHEET = require('../lib/ws-sheet-page.cjs');
const FONTS = require('../lib/ws-fonts.cjs');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > -1 ? process.argv[i + 1] : d; };
const SKILLS = arg('skill', arg('skills', '')).split(',').filter(Boolean);
const ROLES = arg('role', 'pre-skill-check,opener,scripted-model,guided,independent,stretch,lesson').split(',');
const SIZES = arg('size', 'M,L').split(',');
const ONLY = arg('only', '') ? arg('only', '').split(',') : null;
const SEEDS = arg('seed', '32886').split(',').map(Number);
const VERBOSE = process.argv.includes('--verbose');
const DPI = 150, PX = DPI / 25.4;
const finds = [];
const add = (rule, where, msg) => { if (!ONLY || ONLY.includes(rule)) finds.push(`${rule.padEnd(11)} ${where}: ${msg}`); };
const run = (cmd, a) => new Promise((ok, no) => execFile(cmd, a, (e) => (e ? no(e) : ok())));
const pgm = (f) => { const d = fs.readFileSync(f), m = /^P5\s+(\d+)\s+(\d+)\s+255\s/.exec(d.subarray(0, 40).toString('latin1')); return { w: +m[1], h: +m[2], at: (x, y) => d[m[0].length + y * +m[1] + x] }; };

(async () => {
    if (!SKILLS.length) { console.log('ws-page-rules: name the skills (--skill cat:skill,...)'); return 1; }
    const app = await open({ viewport: { width: 1000, height: 1200, deviceScaleFactor: 1 } });
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pagerules-'));
    const jobs = SKILLS.flatMap((key) => ROLES.flatMap((role) => SIZES.flatMap((size) => SEEDS.map((seed) => ({ key, role, size, seed })))));
    let pages = 0, n = 0;
    const one = async ({ key, role, size, seed }, tab) => {
        const at = `${key} ${role} ${size}${SEEDS.length > 1 ? ` seed ${seed}` : ''}`;
        const html = await app.page.evaluate(async ({ key, role, size, seed }) => {
            const [categoryId, skillId] = key.split(':');
            try { const b = await window.buildSheet({ role, sections: [{ skills: [{ categoryId, skillId }], columns: 'auto' }], size, paper: 'A4', seed, key: false }); return window.sheetDocument(b.pupilHtml, 'x'); } catch (e) { return { none: String(e.message || e) }; }
        }, { key, role, size, seed });
        if (html.none) { if (VERBOSE) console.log(`  (${at}: ${html.none.slice(0, 90)})`); return; }
        await SHEET.openBlank(tab, app.page.url());   // same origin: the page's fonts and styles resolve, without the app behind it
        await SHEET.setSheet(tab, html);
        await tab.emulateMediaType('print');
        const fw = await FONTS.awaitFonts(tab);
        if (FONTS.isEnvError(fw)) throw new Error(`fonts: ${FONTS.describe(fw)}`);
        const geo = await tab.evaluate(() => [...document.querySelectorAll('.ws-page')].map((p) => {
            const t = p.getBoundingClientRect(), mm = 96 / 25.4, box = (e) => { const r = e.getBoundingClientRect(); return { l: (r.left - t.left) / mm, r: (r.right - t.left) / mm, t: (r.top - t.top) / mm, b: (r.bottom - t.top) / mm }; };
            const foot = p.querySelector('.ws-foot'), bands = [...p.querySelectorAll('.ws-band')];
            const words = (e) => { const g = document.createRange(); g.selectNodeContents(e); const r = [...g.getClientRects()].filter((q) => q.width > 1); return r.length ? { l: (Math.min(...r.map((q) => q.left)) - t.left) / mm, r: (Math.max(...r.map((q) => q.right)) - t.left) / mm } : null; };
            const inner = [...p.querySelectorAll('.ws-band > .ws-grid')].flatMap((g) => { const c = [...g.children].filter((x) => x.classList.contains('ws-cell')).map(box); return c.slice(1).filter((q, i) => Math.abs(q.l - c[i].l) < 1 && q.t > c[i].b - 0.5 && q.r - q.l > 150).map((q) => Object.assign(q, { b: q.t, what: 'the line between two rows' })); });
            return {
                rules: bands.map((b) => Object.assign(box(b), { what: 'the foot rule of a band' })).concat(inner),
                heads: [...p.querySelectorAll('.ws-band > .ws-strip > b, .ws-band > .ws-strip > span, .mq-stretch th')].filter((e) => e.textContent.trim()).map((e) => { const w = words(e), s = box(e.closest('.ws-strip, th')); return w && { l: w.l, r: w.r, b: s.b, h: s.b - s.t, text: e.textContent.trim().slice(0, 40) }; }).filter(Boolean),
                white: foot && bands.length ? (box(foot).t - Math.max(...bands.map((b) => box(b).b))) / (t.height / mm) : 0,
            };
        }));
        const stem = path.join(dir, `s${n++}`);
        await tab.pdf({ path: stem + '.pdf', format: 'A4', printBackground: false, preferCSSPageSize: true });
        await run('pdftoppm', ['-r', String(DPI), '-gray', stem + '.pdf', stem]);
        const files = fs.readdirSync(dir).filter((f) => f.startsWith(path.basename(stem) + '-')).sort();
        geo.forEach((g, i) => {
            if (!files[i]) return;
            pages++;
            const im = pgm(path.join(dir, files[i])), w = `${at} p${i + 1}`;
            const ruleAt = (l, r, y) => { const x0 = Math.ceil(l * PX) + 3, x1 = Math.min(im.w, Math.floor(r * PX) - 3); let d = 0; for (let x = x0; x < x1; x++) if (im.at(x, y) < 150) d++; return d > 0.95 * (x1 - x0); };
            for (const q of g.rules) {
                let hit = false;
                for (let y = Math.round((q.b - 2) * PX); y <= (q.b + 2) * PX && !hit; y++) hit = y > 0 && y < im.h && ruleAt(q.l, q.r, y);
                if (!hit) add('FOOT-RULE', w, `${q.what} at ${q.b.toFixed(0)} mm is not printed`);
            }
            for (const q of g.heads) {
                // the rule: the first full dark row from 1.5 mm above the strip's foot down
                let y = Math.round((q.b - 1.5) * PX); const end = (q.b + 2) * PX;
                while (y < end && !ruleAt(q.l - 0.5, q.r + 0.5, y)) y++;
                if (y >= end) continue;
                let ink = 0; for (let x = Math.ceil(q.l * PX); x < q.r * PX; x++) if (im.at(x, y - 1) < 150 && im.at(x, y - 2) < 150) ink++;
                if (ink) add('HEAD-CLEAR', w, `"${q.text}" stands on the rule under it`);
            }
            if (process.env.PR_WHITE) console.log('  white', w, g.white.toFixed(2));
            if (role === 'pre-skill-check' && i === geo.length - 1 && g.white > 0.2) add('CHECK-FOOT', w, `${Math.round(g.white * 100)} % of the page is white under the last band`);
        });
        for (const f of files) fs.unlinkSync(path.join(dir, f));
        fs.unlinkSync(stem + '.pdf');
    };
    if (ROLES.includes('independent') && (!ONLY || ONLY.includes('EXAMPLE-SHOWN'))) for (const key of SKILLS) for (const size of SIZES) for (const anchors of ['side', 'sections']) {
        const r = await app.page.evaluate(async ({ key, size, anchors }) => {
            const [categoryId, skillId] = key.split(':');
            try { const b = await window.buildSheet({ role: 'independent', sections: [{ skills: [{ categoryId, skillId }], columns: 'auto' }], size, paper: 'A4', seed: 4242, key: false, anchors }); return { n: ((b.anchors && b.anchors.examples) || []).length, notes: [...(b.notes || []), ...((b.anchors && b.anchors.notes) || [])].join(' ') }; } catch (e) { return { err: String(e.message || e) }; }
        }, { key, size, anchors });
        if (!r.err && !r.n && !/without examples|no worked|no step/i.test(r.notes)) add('EXAMPLE-SHOWN', `${key} independent ${size} ${anchors}`, 'examples asked for, none printed and no note says so');
    }
    // EXAMPLE-ONE: on a sheet of four skills with worked examples, a skill whose example is followed by ONE problem only (critic layouts-r2 LY6)
    if (ROLES.includes('independent') && (!ONLY || ONLY.includes('EXAMPLE-ONE'))) for (const key of SKILLS) for (const size of SIZES) {
        const n = await app.page.evaluate(async ({ key, size }) => {
            const [categoryId, skillId] = key.split(':');
            const skills = [{ categoryId, skillId }, { categoryId: 'addition', skillId: 'add_facts' }, { categoryId: 'algebra', skillId: 'tape_diagram' }, { categoryId: 'area_perimeter', skillId: 'perimeter_intro' }];
            try {
                const b = await window.buildSheet({ role: 'independent', sections: [{ skills }], size, paper: 'A4', seed: 4242, key: false, anchors: 'sections' });
                return (b.items || []).filter((it) => it.section === 0).length;
            } catch (e) { return -2; }
        }, { key, size });
        if (VERBOSE) console.log(`  (EXAMPLE-ONE ${key} ${size}: ${n})`);
        if (n >= 0 && n < 2) add('EXAMPLE-ONE', `${key} four skills ${size}`, `${n} problem(s) of the skill on a sheet with worked examples`);
    }
    await Promise.all(Array.from({ length: 4 }, async () => { const tab = await app.browser.newPage(); while (jobs.length) await one(jobs.shift(), tab); await tab.close(); }));
    await app.close();
    fs.rmSync(dir, { recursive: true, force: true });
    finds.sort();
    (VERBOSE ? finds : finds.slice(0, 60)).forEach((f) => console.log('  ' + f));
    console.log(`ws-page-rules: ${finds.length ? `FAIL (${finds.length})` : `OK (${pages} printed pages of ${SKILLS.length} skill(s))`}`);
    return finds.length || !pages ? 1 : 0;
})().then((c) => process.exit(c)).catch((e) => { console.log(`ws-page-rules: FAIL (${e.stack || e})`); process.exit(1); });
