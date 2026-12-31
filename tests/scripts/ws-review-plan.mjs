// ws-review-plan — WHO reviews WHAT: turns a list of clean skills into independent critics that run side by side.
// (owner 2026-12-31: one critic per 2-3 skills side by side; after a fix only what failed plus a sample; look-alikes together,
// 3-6 at a time, every time. The bar does not move: 8 or more on all four RUBRIC criteria on every page. RUBRIC "How a page
// counts as graded", "Splitting a review" and "Narrow re-check" are the rules; this tool only applies them.)
//
//   node tests/scripts/ws-review-plan.mjs --lane <lane> --round <n> --skills a:b,c:d,... [--out dir] [--run <run>]
//        the plan: look-alikes (ws-copy-light's nomination) grouped 3-6 on one passed template, everything else 2-3 to a critic.
//        Writes into <out> (default tests/audit-runs/review-plan/<lane>-r<n>): plan.json, and per critic N
//          critic-N.sample.json         the pages that critic grades (ws-grade-render --sample format)
//          critic-N.sample-anchor.json  a shared review only: the anchor's same pages, for step 1 "same drawing?"
//          critic-N.md                  the filled brief to paste
//        and prints the render commands (the lane runs them BEFORE the critics start; critics only read pictures).
//   node tests/scripts/ws-review-plan.mjs --verdict <golden-name>[,<golden-name>]
//        PASS only when EVERY page of each manifest has all four scores at 8 or more and no hard cap; lists every other page.
//   node tests/scripts/ws-review-plan.mjs --self-test      # grouping, pages, verdict; no app, no browser (the narrow re-check's page split and
//                                                          the rule-set version of tests/lib/ws-golden.cjs are tested here too)
//
// A plan never skips a page role, size, host or option value for a skill on its FULL critic: fullPages() below.
// Last line `ws-review-plan: OK|FAIL ...`; exit 1 on FAIL, 2 on usage.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { loadApp, liveKeys, skillInfo, verdictOf, criticRoute, batchCheck, buildSample, anchorSample, templatesOf, templateOfDrawing, fnv, WIDTHS } from './ws-copy-light.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const TOOL = 'ws-review-plan';
const G = createRequire(import.meta.url)('../lib/ws-golden.cjs');
export const FULL_MAX = 3;            // a full critic holds 2-3 skills (1 only when one is left on its own)
export const FULL_PAGES = 130;        // ... and 2, not 3, when three would pass this many pages (a 50-minute review timed out on a full matrix)
export const SHARED = [3, 6];         // a shared look-alike review holds 3-6

/** `n` things dealt into groups of at most `max`, as even as possible (7 by 3 -> 3, 2, 2; 4 by 3 -> 2, 2). Pure. */
export function evenGroups(list, max) {
    const k = Math.ceil(list.length / max);
    const out = [];
    for (let i = 0, at = 0; i < k; i++) { const n = Math.ceil((list.length - at) / (k - i)); out.push(list.slice(at, at + n)); at += n; }
    return out;
}

/**
 * The critics of one round. `items` = [{info, verdict}]. Look-alikes (criticRoute SHARED) are grouped by the template they
 * share, 3-6 to a critic, each group held to batchCheck; 1 or 2 look-alikes on a template still take the light brief, one
 * critic for both. Every other skill goes to a FULL critic, 2-3 to each, skills on the same template kept together. Pure.
 * -> [{n, kind: 'full' | 'shared' | 'narrow', template, skills}]
 */
export function groupReviews(items) {
    const main = (i) => {   // the template a skill draws most
        const c = {};
        for (const d of templatesOf(i.info)) c[templateOfDrawing(d)] = (c[templateOfDrawing(d)] || 0) + i.info.templates[d];
        return Object.entries(c).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map(([t]) => t)[0] || '~';
    };
    const by = (list) => { const m = new Map(); for (const i of list) { const t = main(i); if (!m.has(t)) m.set(t, []); m.get(t).push(i); } return m; };
    const critics = [];
    const full = items.filter((i) => criticRoute(i.verdict) !== 'SHARED');
    for (const [template, list] of by(items.filter((i) => criticRoute(i.verdict) === 'SHARED'))) {
        for (const g of evenGroups(list, SHARED[1])) {
            const ok = g.length >= SHARED[0] && batchCheck(g.map((x) => x.info), g.map((x) => x.verdict)).ok;
            critics.push({ kind: ok ? 'shared' : 'narrow', template, skills: g.map((x) => x.info.key) });
        }
    }
    const ordered = [...by(full)].sort((a, b) => b[1].length - a[1].length || (a[0] < b[0] ? -1 : 1)).flatMap(([, l]) => l);
    const mean = full.length ? full.reduce((n, i) => n + fullPages(i.info).length, 0) / full.length : 0;
    for (const g of evenGroups(ordered, mean * FULL_MAX > FULL_PAGES ? FULL_MAX - 1 : FULL_MAX)) critics.push({ kind: 'full', template: null, skills: g.map((x) => x.info.key) });
    return critics.map((c, i) => ({ n: i + 1, ...c }));
}

/**
 * Every page a FULL critic grades of one skill (RUBRIC route 1): every offered role at M and L, every offered host (the
 * practice card at every screen width, the worksheet and quiz at 1280), and every offered option value once at M on the
 * independent page (or the first offered role) and once on the practice card. Pure.
 */
export function fullPages(info) {
    const base = 10000 + (fnv(info.key) % 80000);
    const pages = [];
    const add = (p) => pages.push({ n: pages.length + 1, role: null, size: null, seed: base + pages.length, host: 'print', width: null, option: null, value: null, opts: null, ...p });
    for (const role of info.roles) for (const size of ['M', 'L']) add({ role, size });
    for (const host of info.hosts) for (const width of host === 'practice-card' ? WIDTHS : [1280]) add({ host, width });
    const role = info.roles.includes('independent') ? 'independent' : info.roles[0];
    for (const v of info.variants) {
        if (role) add({ role, size: 'M', option: v.option, value: v.value, opts: v.opts });
        if (info.hosts.includes('practice-card')) add({ host: 'practice-card', width: 1280, option: v.option, value: v.value, opts: v.opts });
    }
    return pages;
}

/** The verdict of one golden manifest: {pass, pages, low: [{id, min, why}]}. A page with no score is not a pass. Pure. */
export function verdictOfManifest(m) {
    const low = [];
    for (const p of m.pages || []) {
        const v = p.scores ? ['C1', 'C2', 'C3', 'C4'].map((k) => Number(p.scores[k])) : null;
        if (!v || v.some((x) => !Number.isFinite(x))) low.push({ id: p.id, min: null, why: p.scores ? 'a score is missing' : 'never graded' });
        else if (Math.min(...v) < 8) low.push({ id: p.id, min: Math.min(...v), why: `lowest ${Math.min(...v)}` });
        else if ((p.caps || []).length) low.push({ id: p.id, min: Math.min(...v), why: `hard cap ${p.caps.join(' ')}` });
    }
    return { pass: !!(m.pages || []).length && !low.length, pages: (m.pages || []).length, low };
}

/** A review's golden name: it keeps the round it was planned in, through every re-check of it. */
const NAME = (lane, round, n) => `${lane}-r${round}-c${n}`;
/** The filled brief of one critic. Pure. */
export function briefOf(c, { lane, round, run, dir, verdicts }) {
    const name = NAME(lane, round, c.n);
    const anchors = [...new Set(c.skills.flatMap((k) => (verdicts.find((v) => v.skill === k) || { anchors: [] }).anchors.map((a) => a.anchor)))];
    const file = c.kind === 'full' ? null : c.kind === 'shared' ? 'critic-batch.md' : 'critic-copy-light.md';
    const L = [`# Critic ${c.n}, lane ${lane}, round ${round}: ${c.kind === 'full' ? 'FULL review' : c.kind === 'shared' ? 'shared look-alike review' : 'narrow look-alike review'}`, '',
        'You are an independent critic. You did not build this work. Agent profile: `mq-opus-medium`.', '',
        `Skills (${c.skills.length}): ${c.skills.map((k) => `\`${k}\``).join(', ')}.${c.template ? ` Template: \`${c.template}\`. Anchor: ${anchors.map((a) => `\`${a}\``).join(', ')}.` : ''}`,
        'Other critics are grading the other skills of this round at the same time. Grade only yours.', '',
        '## Read', '', `- \`design/audit/RUBRIC.md\` sections 2 to 6.1 (criteria, anchors, caps, output, bar questions)${c.kind === 'full' ? ', and the signed card of each skill' : ''}.`];
    if (file) L.push(`- \`design/lessons-first/briefs/${file}\`${file === 'critic-batch.md' ? ' and `critic-copy-light.md`' : ''}. Step 1 is "same drawing?": a skill that fails it is marked ESCALATE and leaves this review.`);
    L.push('- `design/lessons-first/briefs/README.md` "Critic briefs" (legibility is scored; the screen hosts).', '',
        '## Pictures (already rendered: read them, do not render again)', '',
        `- Your pages: \`design/audit/golden/${name}/renders/\`; the page ids are in \`design/audit/golden/${name}/manifest.json\` (\`pages[].id\` and \`pages[].render\`).`);
    if (c.kind !== 'full') L.push(`- The anchor's same pages, for step 1: \`${dir}/critic-${c.n}-anchor/\`.`);
    L.push('', '## The bar', '', '8 or more on C1 Ease of use, C2 Educational value, C3 Spacing and layout and C4 Standard fidelity, on every page, with no hard cap. One 7 fails that skill, and only that skill.', '',
        '## Output', '',
        `Write \`design/audit/runs/${run}/critic-${c.n}-r${round}.jsonl\`, one line per page, and append after EACH SKILL so that a stopped review keeps what it graded:`, '',
        '`{"page":"<page id>","scores":{"C1":9,"C2":8,"C3":8,"C4":9},"caps":[],"defects":[{"id":"D1","criterion":"C3","where":"cell 4","what":"observed vs expected, measured","fix":"what to change, where"}]}`', '',
        `Then \`design/audit/runs/${run}/critic-${c.n}-r${round}.md\`: a verdict per skill (PASS / FAIL${c.kind === 'full' ? '' : ' / ESCALATE: full critic'}), its lowest score per criterion, the numbered defects, and the two rule-00 lists.`,
        '', 'If you have worked 40 minutes, finish the skill you are on, write what you have and say which skills are left. The lead gives those to a fresh critic.', '');
    return L.join('\n');
}

function selfTest() {
    let n = 0; const bad = [];
    const eq = (name, got, want) => { n++; if (JSON.stringify(got) !== JSON.stringify(want)) bad.push(`${name}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`); };
    eq('groups of at most 3, even', [1, 2, 3, 4, 5, 7, 10].map((k) => evenGroups(Array(k).fill(0), 3).map((g) => g.length)), [[1], [2], [3], [2, 2], [3, 2], [3, 2, 2], [3, 3, 2, 2]]);
    const it = (key, tpl, look) => ({ info: { key, templates: { [`${tpl}@1`]: 8 }, roles: ['independent'], hosts: [], variants: [], items: 8 }, verdict: { skill: key, lookAlike: look, anchors: look ? [{ template: tpl, anchor: 'z:a', confirm: [] }] : [], reasons: look ? [] : ['new'] } });
    const g = groupReviews([it('a:1', 'fact', true), it('a:2', 'clock', false), it('a:3', 'fact', true), it('a:4', 'fact', true), it('a:5', 'pv', true), it('a:6', 'clock', false), it('a:7', 'bar', false), it('a:8', 'clock', false), it('a:9', 'bar', false)]);
    eq('look-alikes on one template together', g[0], { n: 1, kind: 'shared', template: 'fact', skills: ['a:1', 'a:3', 'a:4'] });
    eq('a lone look-alike keeps the narrow brief', g[1], { n: 2, kind: 'narrow', template: 'pv', skills: ['a:5'] });
    eq('the rest 2-3 to a full critic, same template together', g.slice(2).map((c) => [c.kind, c.skills]), [['full', ['a:2', 'a:6', 'a:8']], ['full', ['a:7', 'a:9']]]);
    eq('every skill has exactly one critic', g.flatMap((c) => c.skills).sort(), ['a:1', 'a:2', 'a:3', 'a:4', 'a:5', 'a:6', 'a:7', 'a:8', 'a:9']);
    const seven = groupReviews(Array.from({ length: 7 }, (_, i) => it(`b:${i}`, 'fact', true)));
    eq('7 look-alikes: two shared reviews, none over 6', seven.map((c) => [c.kind, c.skills.length]), [['shared', 4], ['shared', 3]]);
    const heavy = Array.from({ length: 6 }, (_, i) => { const x = it(`c:${i}`, 'clock', false); x.info.roles = Array.from({ length: 17 }, (_, r) => `r${r}`); x.info.hosts = ['practice-card']; x.info.variants = [{}, {}, {}, {}, {}]; return x; });
    eq('heavy full reviews: 2 skills to a critic', groupReviews(heavy).map((c) => c.skills.length), [2, 2, 2]);
    const info = { key: 'a:1', roles: ['independent', 'test'], hosts: ['practice-card', 'online-worksheet', 'quiz'], variants: [{ option: 'band', value: '20', opts: { band: 20 } }] };
    const p = fullPages(info);
    eq('full: every role at M and L', info.roles.every((r) => ['M', 'L'].every((s) => p.some((x) => x.role === r && x.size === s && !x.option))), true);
    eq('full: the card at every width, worksheet and quiz at 1280', [p.filter((x) => x.host === 'practice-card' && !x.option).map((x) => x.width), p.filter((x) => x.host === 'quiz').map((x) => x.width)], [WIDTHS, [1280]]);
    eq('full: each option value on paper and on screen', p.filter((x) => x.option === 'band').map((x) => x.host), ['print', 'practice-card']);
    const S = (a, b, c, d) => ({ C1: a, C2: b, C3: c, C4: d });
    eq('verdict: all 8+ passes', verdictOfManifest({ pages: [{ id: 'x', scores: S(8, 9, 8, 10) }] }).pass, true);
    eq('verdict: one 7, a cap, a missing score, an ungraded page and an empty manifest never pass', [
        verdictOfManifest({ pages: [{ id: 'x', scores: S(8, 9, 7, 10) }] }), verdictOfManifest({ pages: [{ id: 'x', scores: S(9, 9, 9, 9), caps: ['H5'] }] }),
        verdictOfManifest({ pages: [{ id: 'x', scores: { C1: 9 } }] }), verdictOfManifest({ pages: [{ id: 'x' }] }), verdictOfManifest({ pages: [] })].map((v) => v.pass), [false, false, false, false, false]);
    const b = briefOf(g[0], { lane: 'l', round: 1, run: 'l', dir: 'd', verdicts: [it('a:1', 'fact', true).verdict] });
    eq('the brief names the bar, the skills and the drawing check', [/8 or more on C1 Ease of use/.test(b), /`a:4`/.test(b), /same drawing\?/.test(b), /mq-opus-medium/.test(b)], [true, true, true, true]);
    // the narrow re-check (tests/lib/ws-golden.cjs recheckSplit): which pages a fresh critic grades after a fix
    const P = (id, o = {}) => ({ id, contentHash: 'h', pixelHash: 'p', ...o });
    const W = (id, sc, o = {}) => P(id, { scores: sc, scoreSource: { run: 'r', round: 1, ruleSet: 'R', contentHash: o.contentHash || 'h' }, ...o });
    const ok = S(8, 8, 8, 8);
    const ctx = { ruleSet: 'R', round: 2, maxAge: 2 };
    const ids = (x) => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, v.map((p) => p.id)]));
    eq('re-check: every page lands in exactly one group', ids(G.recheckSplit(
        [P('low'), P('cap'), P('partial'), P('dom', { contentHash: 'h2' }), P('css', { pixelHash: 'p2' }), P('nopic', { pixelHash: null }), P('new'), P('none'), P('stands'), P('fixed', { contentHash: 'h2' })],
        [W('low', S(9, 9, 3, 9)), W('cap', ok, { caps: ['H5'] }), W('partial', { C1: 9 }), W('dom', ok), W('css', ok), W('nopic', ok), P('none'), W('stands', ok), W('fixed', S(7, 9, 9, 9)), W('gone', ok)], ctx)),
    { failed: ['low', 'cap', 'partial', 'fixed'], changed: ['dom', 'css', 'nopic'], added: ['new'], stale: [], ungraded: ['none'], standing: ['stands'], removed: ['gone'] });
    eq('re-check: a grading-rule change or an old score does not stand', [G.recheckSplit([P('a')], [W('a', ok)], { ...ctx, ruleSet: 'R2' }).stale.length, G.recheckSplit([P('a')], [W('a', ok)], { ...ctx, round: 5 }).stale.length], [1, 1]);
    const LL = 'design/audit/LESSONS_LEARNED.md', RU = 'design/audit/RUBRIC.md';
    const ll = '# L\npreface\n## The recurring failure classes\n| L1 | x |\n## Process rules\n17. y\n### L18 rule\nz\n## a lane log\nq';
    const ru = '# R\n**8 or more**\n## 2. The four criteria\n### C1\nq\n## How a page counts as graded\nroute\n### sub\ns\n## Narrow re-check (o)\nt\n## 6. What the critic returns\nu';
    eq('rule set: LESSONS_LEARNED counts its failure classes only', G.gradingText(LL, ll), '## The recurring failure classes\n| L1 | x |\n### L18 rule\nz');
    eq('rule set: RUBRIC counts everything but its review-process sections', G.gradingText(RU, ru), '# R\n**8 or more**\n## 2. The four criteria\n### C1\nq\n## 6. What the critic returns\nu');
    eq('rule set: the standards count whole', G.gradingText('PEDAGOGY_STANDARD.md', ll), ll);
    for (const x of bad) console.log(`  self-test FAIL: ${x}`);
    console.log(`${TOOL} --self-test: ${bad.length ? `FAIL (${bad.length} of ${n})` : `OK (${n} cases: grouping, full pages, verdict, brief, narrow re-check, rule set)`}`);
    return bad.length ? 1 : 0;
}

async function main() {
    const a = process.argv.slice(2);
    const get = (k) => { const i = a.indexOf(k); return i >= 0 && a[i + 1] && !/^--/.test(a[i + 1]) ? a[i + 1] : null; };
    if (a.includes('--self-test')) { process.exitCode = selfTest(); return; }
    const usage = (m) => { console.log(`${TOOL}: ${m}\nusage: --lane <lane> --round <n> --skills a:b,c:d [--out dir] [--run run] | --verdict <golden-name> | --self-test`); console.log(`${TOOL}: FAIL (usage)`); process.exitCode = 2; };
    if (a.includes('--verdict')) {
        const names = (get('--verdict') || '').split(',').filter(Boolean);
        if (!names.length) return usage('--verdict needs a golden name');
        let fail = 0, total = 0;
        for (const nm of names) {
            const f = join(ROOT, 'design', 'audit', 'golden', nm, 'manifest.json');
            if (!existsSync(f)) { console.log(`FAIL ${nm}: no ${relative(ROOT, f)}`); fail++; continue; }
            const v = verdictOfManifest(JSON.parse(readFileSync(f, 'utf8')));
            total += v.pages; if (!v.pass) fail++;
            console.log(`${v.pass ? 'PASS' : 'FAIL'} ${nm}: ${v.pages - v.low.length} of ${v.pages} pages at 8 or more on all four`);
            for (const x of v.low.slice(0, 40)) console.log(`    ${x.id}: ${x.why}`);
            if (v.low.length > 40) console.log(`    ... ${v.low.length - 40} more`);
        }
        console.log(`${TOOL}: ${fail ? `FAIL (${fail} of ${names.length} review(s) not passed)` : `OK (${names.length} review(s), ${total} pages, every score 8 or more)`}`);
        process.exitCode = fail ? 1 : 0;
        return;
    }
    const lane = get('--lane'), round = get('--round'), skills = [...new Set((get('--skills') || '').split(',').map((s) => s.trim()).filter(Boolean))];
    if (!lane || !/^[\w-]+$/.test(lane) || !/^\d+$/.test(round || '') || !skills.length) return usage('--lane, --round and --skills are needed');
    const app = await loadApp(ROOT);
    const live = liveKeys(app.data);
    const dead = skills.filter((k) => !live.has(k));
    if (dead.length) return usage(`not live skills: ${dead.join(', ')}`);
    const passed = [];
    for (const k of [...app.rp.REDESIGN_PASSED].filter((x) => live.has(x))) passed.push(await skillInfo(app, ROOT, k));
    const items = [];
    for (const k of skills) { const info = passed.find((p) => p.key === k) || await skillInfo(app, ROOT, k); items.push({ info, verdict: verdictOf(info, passed) }); }
    const verdicts = items.map((i) => i.verdict);
    const critics = groupReviews(items);
    const run = get('--run') || lane;
    const out = resolve(get('--out') || join(ROOT, 'tests', 'audit-runs', 'review-plan', `${lane}-r${round}`));
    const dir = relative(ROOT, out);
    mkdirSync(out, { recursive: true });
    const infoOf = (k) => items.find((i) => i.info.key === k).info;
    const offers = (an, o, v) => (passed.find((p) => p.key === an) || { variants: [] }).variants.some((x) => x.option === o && String(x.value) === String(v));
    const cmds = [];
    for (const c of critics) {
        const infos = c.skills.map(infoOf);
        const sample = c.kind === 'full' ? { skills: infos.map((i) => ({ skill: i.key, pages: fullPages(i) })) } : buildSample(infos, { cap: c.kind === 'shared' ? 24 : 12, shared: c.kind === 'shared' });
        sample.pages = sample.skills.reduce((n, s) => n + s.pages.length, 0);
        c.pages = sample.pages; c.golden = NAME(lane, round, c.n);
        const sf = join(out, `critic-${c.n}.sample.json`);
        writeFileSync(sf, JSON.stringify({ tool: 'ws-copy-light', mode: `review-plan ${c.kind}`, ...sample }, null, 1) + '\n');
        cmds.push(`tests/scripts/mq-browser-run.sh node tests/scripts/ws-grade-render.cjs --sample ${relative(ROOT, sf)} --golden write --golden-name ${c.golden} --round ${round}`);
        if (c.kind !== 'full') {
            const af = join(out, `critic-${c.n}.sample-anchor.json`);
            writeFileSync(af, JSON.stringify({ tool: 'ws-copy-light', mode: 'anchor', ...anchorSample(sample, verdicts, offers) }, null, 1) + '\n');
            cmds.push(`tests/scripts/mq-browser-run.sh node tests/scripts/ws-grade-render.cjs --sample ${relative(ROOT, af)} --out ${dir}/critic-${c.n}-anchor`);
        }
        writeFileSync(join(out, `critic-${c.n}.md`), briefOf(c, { lane, round, run, dir, verdicts }));
        console.log(`critic ${c.n}  ${c.kind.padEnd(6)} ${String(c.pages).padStart(3)} pages  ${c.skills.join(', ')}${c.template ? `  (template ${c.template}, anchor ${[...new Set(c.skills.flatMap((k) => verdicts.find((v) => v.skill === k).anchors.map((x) => x.anchor)))].join(', ')})` : ''}`);
    }
    for (const v of verdicts.filter((x) => !x.lookAlike)) console.log(`    ${v.skill} takes a full review: ${v.reasons[0]}`);
    writeFileSync(join(out, 'plan.json'), JSON.stringify({ tool: TOOL, lane, round: Number(round), run, critics, verdicts, commands: cmds }, null, 1) + '\n');
    console.log(`\n1. Render every page first (${cmds.length} runs, two at a time):`);
    for (const c of cmds) console.log(`   ${c}`);
    console.log(`2. Start all ${critics.length} critic(s) in ONE message, each with its own brief: ${critics.map((c) => `${dir}/critic-${c.n}.md`).join(', ')}`);
    console.log(`3. Import each one's grades, then read the verdict:`);
    for (const c of critics) console.log(`   node tests/scripts/ws-grade-render.cjs --golden-name ${c.golden} --scores design/audit/runs/${run}/critic-${c.n}-r${round}.jsonl --run ${run} --round ${round}`);
    console.log(`   node tests/scripts/ws-review-plan.mjs --verdict ${critics.map((c) => c.golden).join(',')}`);
    console.log(`4. After a fix, only the failed reviews, narrowly (design/lessons-first/briefs/critic-recheck.md), same sample file:`);
    console.log(`   tests/scripts/mq-browser-run.sh node tests/scripts/ws-grade-render.cjs --sample ${dir}/critic-<N>.sample.json --golden diff --recheck --golden-name ${lane}-r${round}-c<N> --round ${Number(round) + 1}`);
    console.log(`${TOOL}: OK (${skills.length} skill(s), ${critics.length} critic(s) side by side: ${critics.filter((c) => c.kind === 'full').length} full, ${critics.filter((c) => c.kind !== 'full').length} look-alike; ${dir})`);
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main().catch((e) => { console.log(`${TOOL}: ${e && e.stack || e}`); console.log(`${TOOL}: FAIL (error)`); process.exitCode = 1; });
