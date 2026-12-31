// SOL-TEXT (lf-placevalue, 2026-11-20; HINT-NO-BLANK r3 critic R3-3, R3-4): the Show Solution popup
// (solution-display.js generateSolutionSteps) prints readable text for every live skill.
//
//   SOL-OBJECT   no step contains "[object", "undefined" or "NaN" (R3-3: round_sort_* printed "Answer: [object Object]")
//   SOL-PROBLEM  the "Problem:" line is a faithful restatement: not empty, no gap "?" and no "__" blank, and any "=" of the
//                question kept, except a trailing "= ___" the restatement may drop (R3-4: "673 + ? + ___"). A Problem line that IS the question text (plain(q.text)) is
//                always fine, box glyphs and all: only built-up strings are judged.
//   SOL-DROPPED  (R3-3 / R3-4 follow-up, speed-audit "SOL leftovers") the lines the generateSolutionSteps wrapper had to repair: a
//                branch line it left out ("[object", undefined, NaN) or a "Problem:" line it swapped for the question. The pupil sees
//                clean text, but the branch under it is still broken (often its Answer line is the one that went). Counted per skill
//                at 4 seeds against DROPPED_PIN (tests/fixtures/solution-text-dropped.json), shrink-only: a count above its pin, or
//                a skill with no pin, FAILS; a full run also FAILS a pin that is now too high. Judged at the 4 pinned seeds only.
//                --no-pins ignores the pin (every leftover fails); --write-pins rewrites the file from a full run.
//
// Sweep: every live skill (tombstones skipped), SEEDS seeds each, seeded as ws-hint-no-blank (hash("cat:skill") + i*7919).
//   node tests/scripts/ws-solution-text.cjs [--skill cat:skill[,..]] [--category cat] [--seeds 4] [--only SOL-OBJECT|SOL-PROBLEM|SOL-DROPPED]
//                                           [--no-pins] [--write-pins] [--report-only] [--verbose]
// Prints `ws-solution-text: OK` or `ws-solution-text: FAIL` (exit 1 on FAIL unless --report-only).
const fs = require('fs');
const path = require('path');
const { open, ROOT } = require('../lib/ws-harness.cjs');

const argv = process.argv.slice(2);
const arg = (k, d) => { const i = argv.indexOf('--' + k); return i > -1 ? argv[i + 1] : d; };
const has = (k) => argv.includes('--' + k);
const SKILL = arg('skill', '');
const CATEGORY = arg('category', '');
const N_SEEDS = Math.max(1, parseInt(arg('seeds', '4'), 10) || 4);
const REPORT_ONLY = has('report-only');
const VERBOSE = has('verbose');
const ONLY = new Set(arg('only', 'SOL-OBJECT,SOL-PROBLEM,SOL-DROPPED').split(',').map((s) => s.trim()).filter(Boolean));

// Shrink-only pins: skills of other lanes that still fail because of their OWN generator, keyed by owning lane.
const PINS = {};
const PIN_FILE = path.join(__dirname, '..', 'fixtures', 'solution-text-dropped.json');
const DROPPED_PIN = has('no-pins') ? {} : JSON.parse(fs.readFileSync(PIN_FILE, 'utf8')).skills;
const PIN_SEEDS = 4;

/** Import solution-display.js with its un-wrapped buildSolutionSteps exposed, as a sibling module (its imports resolve), so the
 *  wrapper's repairs can be counted without an export the app does not need. */
async function exposeRaw(page) {
    const src = fs.readFileSync(path.join(ROOT, 'js', 'modules', 'solution-display.js'), 'utf8');
    if (!/^function buildSolutionSteps\(/m.test(src)) throw new Error('SOL-DROPPED: solution-display.js has no buildSolutionSteps (the wrapped builder)');
    const onReq = (r) => (/\/__sol_raw\.js$/.test(r.url()) ? r.respond({ status: 200, contentType: 'text/javascript; charset=utf-8', body: `${src}\nexport { buildSolutionSteps as __raw };\n` }) : r.continue());
    await page.setRequestInterception(true);
    page.on('request', onReq);
    try { await page.evaluate(async () => { window.__solRaw = (await import('/js/modules/__sol_raw.js')).__raw; }); } finally { page.off('request', onReq); await page.setRequestInterception(false); }
}

function exitAfterFlush(code) {
    if (process.stdout.write('')) process.exit(code);
    else process.stdout.once('drain', () => process.exit(code));
}

(async () => {
    let app = null; let code = 0;
    try {
        app = await open({ seed: 1, lock: 'ws-solution-text' });
        if (ONLY.has('SOL-DROPPED')) await exposeRaw(app.page);
        const res = await app.page.evaluate(async ({ SKILL, CATEGORY, N_SEEDS }) => {
            const gq = await import('/js/modules/generate-question.js');
            const plain = (h) => String(h == null ? '' : h).replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
            const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
            const norm = (s) => plain(s).replace(/\s+/g, '').toLowerCase();
            // a gap "?": one that does not end a word/number (a question's own "?" follows a letter, digit or bracket)
            const GAP = /(^|[\s(=+\-−×÷*/:,<>])\?/;
            const want = SKILL ? new Set(SKILL.split(',').map((s) => s.trim()).filter(Boolean)) : null;
            const list = [];
            for (const [cat, skills] of Object.entries(window.SKILLS)) {
                if (!Array.isArray(skills) || (CATEGORY && cat !== CATEGORY)) continue;
                for (const s of skills) {
                    if (!s || !s.v || s.retired) continue;
                    if (want && !want.has(`${cat}:${s.v}`)) continue;
                    list.push({ cat, skill: s.v });
                }
            }
            const found = []; const errors = []; let items = 0;
            for (const { cat, skill } of list) {
                const key = `${cat}:${skill}`;
                for (let i = 0; i < N_SEEDS; i++) {
                    let q;
                    try { q = gq.generateQuestionFor({ category: cat, skill, seed: (hash(key) + i * 7919) >>> 0, itemIndex: i, itemCount: N_SEEDS }); }
                    catch (e) { errors.push(`${key} seed ${i}: generate threw ${e && e.message}`); continue; }
                    if (!q) continue;
                    items++;
                    let sol;
                    try { sol = window.generateSolutionSteps(q); } catch (e) { errors.push(`${key} seed ${i}: generateSolutionSteps threw ${e && e.message}`); continue; }
                    if (window.__solRaw) {
                        // the raw lines missing from the shown ones, in order (a swapped "Problem:" line is one repair)
                        let raw = [];
                        try { raw = window.__solRaw(q) || []; } catch (e) { errors.push(`${key} seed ${i}: buildSolutionSteps threw ${e && e.message}`); }
                        let j = 0;
                        for (const st of raw) {
                            if (sol[j] === st) { j++; continue; }
                            const prob = /^Problem\s*:/.test(plain(st));
                            if (prob && /^Problem\s*:/.test(plain(sol[j]))) j++;
                            found.push({ check: 'SOL-DROPPED', key, seed: i, text: plain(st).slice(0, 140), why: prob ? 'Problem line replaced' : 'line left out' });
                        }
                        if (j !== sol.length) errors.push(`${key} seed ${i}: SOL-DROPPED could not line up the raw and shown steps`);
                    }
                    const lines = (Array.isArray(sol) ? sol : []).map(plain);
                    lines.forEach((t, k) => {
                        const m = t.match(/\[object|\bundefined\b|\bNaN\b/);
                        if (m) found.push({ check: 'SOL-OBJECT', key, seed: i, text: t.slice(0, 140), why: m[0] });
                    });
                    const pl = lines.find((t) => /^Problem\s*:/.test(t));
                    if (pl != null) {
                        const body = pl.replace(/^Problem\s*:\s*/, '');
                        const qt = plain(q.text || q.question);
                        if (norm(body) === norm(qt)) continue;   // the question as asked: always fine
                        let why = '';
                        if (!body || body === 'Problem') why = 'empty';
                        else if (/_{2,}/.test(body)) why = 'blank __';
                        else if (GAP.test(body)) why = 'gap ?';
                        else if (/=/.test(qt.replace(/=\s*(_+|\?|[□☐▢])\s*[.?]?\s*$/, '')) && !/=/.test(body)) why = 'lost "="';   // a trailing "= ___" may go
                        if (why) found.push({ check: 'SOL-PROBLEM', key, seed: i, text: pl.slice(0, 140), why });
                    }
                }
            }
            return { found, errors, items, skills: list.length };
        }, { SKILL, CATEGORY, N_SEEDS });
        const pinned = new Set(Object.values(PINS).flat());
        let fail = false;
        console.log(`ws-solution-text: ${res.skills} skills, ${res.items} items, ${N_SEEDS} seeds`);
        for (const chk of ['SOL-OBJECT', 'SOL-PROBLEM']) {
            if (!ONLY.has(chk)) continue;
            const rows = res.found.filter((r) => r.check === chk);
            const keys = [...new Set(rows.map((r) => r.key))];
            const live = keys.filter((k) => !pinned.has(k));
            console.log(`${chk}: ${keys.length} skills, ${rows.length} items${keys.length - live.length ? ` (${keys.length - live.length} pinned)` : ''}`);
            for (const k of live) {
                const r = rows.filter((x) => x.key === k);
                console.log(`  FAIL ${chk} ${k} (${r.length} items): "${r[0].text}" [${r[0].why}]`);
                if (VERBOSE) r.slice(1).forEach((x) => console.log(`       seed ${x.seed}: "${x.text}" [${x.why}]`));
            }
            if (live.length) fail = true;
        }
        if (ONLY.has('SOL-DROPPED')) {
            const rows = res.found.filter((r) => r.check === 'SOL-DROPPED');
            const n = {};
            for (const r of rows) n[r.key] = (n[r.key] || 0) + 1;
            const total = rows.length, full = !SKILL && !CATEGORY;
            console.log(`SOL-DROPPED: ${Object.keys(n).length} skills, ${total} lines (pin ${Object.keys(DROPPED_PIN).length} skills, ${Object.values(DROPPED_PIN).reduce((a, b) => a + b, 0)} lines)`);
            if (N_SEEDS !== PIN_SEEDS) console.log(`  SOL-DROPPED not judged: the pin is for ${PIN_SEEDS} seeds, this run has ${N_SEEDS}`);
            else if (has('write-pins')) {
                if (!full) throw new Error('--write-pins needs a full run (no --skill / --category)');
                const old = JSON.parse(fs.readFileSync(PIN_FILE, 'utf8'));
                old.skills = Object.fromEntries(Object.keys(n).sort().map((k) => [k, n[k]]));
                fs.writeFileSync(PIN_FILE, `${JSON.stringify(old, null, 1)}\n`);
                console.log(`  pins written: ${path.relative(ROOT, PIN_FILE)}`);
            } else {
                for (const k of Object.keys(n)) if (n[k] > (DROPPED_PIN[k] || 0)) {
                    const r = rows.filter((x) => x.key === k);
                    console.log(`  FAIL SOL-DROPPED ${k}: ${n[k]} line(s), pin ${DROPPED_PIN[k] || 0}: "${r[0].text}" [${r[0].why}]`);
                    if (VERBOSE) r.slice(1).forEach((x) => console.log(`       seed ${x.seed}: "${x.text}" [${x.why}]`));
                    fail = true;
                }
                if (full) for (const k of Object.keys(DROPPED_PIN)) if ((n[k] || 0) < DROPPED_PIN[k]) { console.log(`  FAIL SOL-DROPPED pin ${k} is ${DROPPED_PIN[k]}, now ${n[k] || 0}: lower it (--write-pins)`); fail = true; }
            }
        }
        for (const e of res.errors) console.log(`  ERROR ${e}`);
        if (res.errors.length) fail = true;
        console.log(`ws-solution-text: ${fail ? 'FAIL' : 'OK'}`);
        code = fail && !REPORT_ONLY ? 1 : 0;
    } catch (e) {
        console.log(`ws-solution-text: ERROR ${e && e.stack || e}`);
        console.log('ws-solution-text: FAIL');
        code = 1;
    } finally {
        if (app) try { await app.close(); } catch (_) {}
    }
    exitAfterFlush(code);
})();
