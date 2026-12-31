#!/usr/bin/env node
// ws-page-prints — a FINGERPRINT of everything a skill draws, so ws-precritic --between knows which pages a fix changed.
//
//   node tests/scripts/ws-page-prints.cjs --skills a:b,c:d --json out.json      # hash this tree (or MQ_ROOT's)
//   node tests/scripts/ws-page-prints.cjs --diff old.json new.json              # which skill x role, and which screens, differ
//
// Per skill it hashes (sha1), never lays out or prints a PDF, so it takes a small part of the time of the checks it saves:
//   print   every role buildSheet composes x M, L x seeds 4242 and 1, pupil page and key, at the defaults; and M, seed 4242
//           under every option value that changes the drawing (tests/lib/ws-drawing-variants.mjs, the list role-cover renders);
//           Independent, Guided, Scripted Model and Lesson under every other offered value too, Independent with worked examples
//   screen  for 12 seeded items at the defaults and 4 under each of those values: the whole question record, the practice
//           card as the page draws it, and the worked solution
//   --cover f1,f2  also say, per skill, which parts of these source files the drawing never ran (V8 block coverage): a fix inside
//           such a part shows on no page here, so ws-precritic must not take "no page changed" as proof
// A role the skill does not offer hashes its refusal, so a role that starts (or stops) being offered reads as changed.
// It proves nothing about a seed it did not deal: the full run before going live is what covers those.
// Last line `ws-page-prints: OK ...` / `FAIL ...`; exit 1 on FAIL.
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');

const TOOL = 'ws-page-prints';
const HERE_ROOT = path.resolve(__dirname, '..', '..');
const A = process.argv.slice(2);
const arg = (k, d = null) => { const i = A.indexOf('--' + k); return i >= 0 && i + 1 < A.length ? A[i + 1] : d; };
const sha = (s) => crypto.createHash('sha1').update(String(s)).digest('hex').slice(0, 16);

/** {skill: {roles: [changed roles], screen: bool}} between two prints; a skill only one of them holds is all changed. Pure. */
function diffPrints(a, b) {
    const out = {};
    for (const k of new Set([...Object.keys(a.skills || {}), ...Object.keys(b.skills || {})])) {
        const x = (a.skills || {})[k], y = (b.skills || {})[k];
        if (!x || !y) { out[k] = { roles: Object.keys((x || y).print), screen: true }; continue; }
        out[k] = { roles: [...new Set([...Object.keys(x.print), ...Object.keys(y.print)])].filter((r) => x.print[r] !== y.print[r]), screen: x.screen !== y.screen };
    }
    return out;
}
/** Per character: 0 never run, 1 run, 2 module level (it ran at load, and says nothing about one skill). As [[from, to, kind], ...]. Pure. */
function paint(functions, len) {
    const c = new Uint8Array(len).fill(2);
    const rs = functions.flatMap((f) => f.ranges.map((r) => ({ s: r.startOffset, e: Math.min(r.endOffset, len), n: r.count ? 1 : 0, whole: r.startOffset === 0 && r.endOffset >= len - 1 })));
    rs.sort((a, b) => a.s - b.s || b.e - a.e || a.n - b.n);
    for (const r of rs) if (!r.whole) c.fill(r.n, r.s, r.e);
    const out = [];
    for (let i = 0; i < len; i++) { const l = out[out.length - 1]; if (l && l[2] === c[i]) l[1] = i + 1; else out.push([i, i + 1, c[i]]); }
    return out;
}
module.exports = { diffPrints, paint };

async function main() {
    if (A.includes('--diff')) {
        const [o, n] = A.slice(A.indexOf('--diff') + 1).map((f) => JSON.parse(fs.readFileSync(f, 'utf8')));
        for (const [k, v] of Object.entries(diffPrints(o, n))) console.log(`${k}: ${v.roles.length ? `pages changed: ${v.roles.join(', ')}` : 'no page changed'}; screens ${v.screen ? 'changed' : 'the same'}`);
        return console.log(`${TOOL}: OK (diff)`);
    }
    const keys = (arg('skills') || '').split(',').filter(Boolean);
    const outFile = arg('json');
    if (!keys.length || !outFile) { console.log(`usage: ${TOOL} --skills cat:skill[,..] --json out.json | --diff old.json new.json`); console.log(`${TOOL}: FAIL (usage)`); process.exitCode = 2; return; }
    const t0 = Date.now();
    // the variant list is always this tree's, so an older tree (MQ_ROOT) is asked for the same pages
    const r = spawnSync(process.execPath, [path.join(HERE_ROOT, 'tests/lib/ws-drawing-variants.mjs'), '--skill', keys.join(',')], { cwd: HERE_ROOT, encoding: 'utf8', maxBuffer: 64 << 20 });
    let dv;
    try { dv = JSON.parse(String(r.stdout).trim().split('\n').pop()); } catch (e) { throw new Error(`no drawing variants: ${(r.stderr || r.stdout || '').slice(0, 200)}`); }
    const { open, ROOT } = require('../lib/ws-harness.cjs');
    const app = await open({ seed: 1, protocolTimeout: 600000 });
    const res = { skills: {} };
    try {
        const roles = await app.page.evaluate(async () => ['independent', 'more-practice', ...Object.keys((await import('./js/modules/sheet/roles/index.js')).ROLE_MODULES)]);
        const cover = (arg('cover') || '').split(',').filter(Boolean);
        let cdp = null;
        const known = new Map();   // every function of the app, from its load: later counts name only the ones that ran
        if (cover.length) { cdp = await app.page.createCDPSession(); await cdp.send('Profiler.enable'); await cdp.send('Profiler.startPreciseCoverage', { callCount: true, detailed: true });
            await app.page.reload({ waitUntil: 'load' });
            await app.page.waitForFunction(() => typeof window.generateQuestion === 'function' && window.state, { timeout: 60000 });
            await app.page.evaluate(() => Promise.all([window.__mqLoadDeferred, window.__mqLoadWorksheet].filter(Boolean).map((f) => f().then(() => true, () => false))));
            for (const x of (await cdp.send('Profiler.takePreciseCoverage')).result) known.set(x.url, x.functions.map((f) => ({ ranges: [{ ...f.ranges[0], count: 0 }] })));
        }
        for (const k of keys) {
            if (cdp) await cdp.send('Profiler.takePreciseCoverage');   // the counters start again for this skill
            const mine = dv.find((x) => x.skill === k) || {};
            const variants = (mine.variants || []).map((v) => v.opts), rest = (mine.same || []).map((v) => v.opts).filter(Boolean);
            const [categoryId, skillId] = k.split(':');
            const print = {};
            for (const role of [...new Set(roles)].filter((x) => x !== 'detailed-lesson')) {
                const html = await app.page.evaluate(async ({ role, categoryId, skillId, variants, rest }) => {
                    const jobs = [];
                    for (const size of ['M', 'L']) for (const seed of [4242, 1]) jobs.push({ size, seed, opts: undefined });
                    for (const opts of variants) jobs.push({ size: 'M', seed: 4242, opts });
                    // every other value the skill offers, where most drawing code runs (a decimals value can draw a step the defaults never do)
                    if (['independent', 'guided', 'scripted-model', 'lesson'].includes(role)) for (const opts of rest) jobs.push({ size: 'M', seed: 4242, opts });
                    // worked examples printed on the page
                    if (role === 'independent') for (const anchors of ['top', 'sections', 'side']) for (const opts of [undefined, ...variants]) jobs.push({ size: 'M', seed: 4242, opts, anchors });
                    let out = '';
                    for (const j of jobs) {
                        try {
                            if (window.__wsReseed) window.__wsReseed(j.seed);
                            const s = await window.buildSheet({ role, sections: [{ skills: [{ categoryId, skillId, ...(j.opts ? { opts: j.opts } : {}) }], columns: 'auto' }], size: j.size, look: 'auto', paper: 'A4', seed: j.seed, form: 'A', key: true, ...(j.anchors ? { anchors: j.anchors } : {}) });
                            out += `${s.pupilHtml || ''}\u0001${s.keyHtml || ''}\u0002`;
                        } catch (e) { out += `refused: ${(e && e.message) || e}\u0002`; }
                    }
                    return out;
                }, { role, categoryId, skillId, variants, rest });
                print[role] = sha(html.replace(/https?:\/\/127\.0\.0\.1:\d+/g, 'ORIGIN'));
            }
            const screen = await app.page.evaluate(async ({ categoryId, skillId, variants }) => {
                const st = window.state;
                const gen = (await import('./js/modules/generate-question.js')).generateQuestionFor;
                const sol = (await import('./js/modules/solution-display.js')).generateSolutionSteps;
                let out = '';
                for (const opts of [undefined, ...variants]) for (let i = 0; i < (opts ? 4 : 12); i++) {
                    try {
                        if (window.__wsReseed) window.__wsReseed(9000 + i);
                        const q = gen({ category: categoryId, skill: skillId, opts, seed: 9000 + i, itemIndex: i, itemCount: 12 });
                        out += JSON.stringify(q);
                        try { out += JSON.stringify(sol(q)); } catch (e) { out += 'no solution'; }
                        if (i < 4) {
                            st.category = categoryId; st.skill = skillId; st.gameMode = 'practice'; st.isMixedMode = false;
                            if (window.showView) window.showView('gameView');
                            st.currentQ = q; window.renderQuestion();
                            out += (document.querySelector('#questionPaper') || document.querySelector('#questionCard') || {}).outerHTML || '';
                        }
                    } catch (e) { out += `refused: ${(e && e.message) || e}`; }
                }
                return out;
            }, { categoryId, skillId, variants });
            res.skills[k] = { print, screen: sha(screen.replace(/https?:\/\/127\.0\.0\.1:\d+/g, 'ORIGIN')) };
            if (cdp) {
                const { result } = await cdp.send('Profiler.takePreciseCoverage');
                res.skills[k].cover = {};
                for (const f of cover) {
                    const src = fs.existsSync(path.join(ROOT, f)) ? fs.readFileSync(path.join(ROOT, f), 'utf8') : '';
                    const hit = result.filter((x) => { try { return decodeURIComponent(new URL(x.url).pathname) === `/${f}`; } catch (e) { return false; } });
                    res.skills[k].cover[f] = paint([...known].filter(([u]) => { try { return decodeURIComponent(new URL(u).pathname) === `/${f}`; } catch (e) { return false; } }).flatMap(([, x]) => x).concat(hit.flatMap((x) => x.functions)), src.length);
                }
            }
        }
    } finally { await app.close(); }
    fs.mkdirSync(path.dirname(path.resolve(outFile)), { recursive: true });
    fs.writeFileSync(outFile, JSON.stringify(res, null, 1) + '\n');
    console.log(`${TOOL}: OK (${keys.length} skill(s), ${((Date.now() - t0) / 1000).toFixed(0)} s)`);
}
if (require.main === module) main().catch((e) => { console.error(e); console.log(`${TOOL}: FAIL (${String((e && e.message) || e).slice(0, 200)})`); process.exitCode = 1; });
