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
//        --full a:b[,c:d]   these skills take a full critic whatever the nomination says (a skill a critic ESCALATED).
//   node tests/scripts/ws-review-plan.mjs --verdict [<golden-name>,...] [--plan <plan.json>]
//        skill by skill: PASS only when every page has all four scores at 8 or more and no hard cap, everything asked for was
//        rendered, no re-check is open and the skill was not escalated (or its full review, named here too, passed). With
//        --plan every planned review and skill must be there.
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
export const FULL_PICTURES = 240;     // ... and never more pictures than this, answer keys counted (a full-matrix critic timed out at 50 minutes)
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
    const heavy = (g) => g.length > 1 && g.reduce((n, i) => n + pictures(fullPages(i.info)), 0) > FULL_PICTURES;
    let groups = evenGroups(ordered, FULL_MAX);
    if (groups.some(heavy)) groups = evenGroups(ordered, FULL_MAX - 1);
    groups = groups.flatMap((g) => (heavy(g) ? g.map((x) => [x]) : [g]));   // a very heavy skill has a critic of its own
    for (const g of groups) critics.push({ kind: 'full', template: null, skills: g.map((x) => x.info.key) });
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

/** Pictures a critic reads for a page list: a printed page brings its answer key (more when a role runs to two pages). Pure. */
export const pictures = (pages) => pages.reduce((n, p) => n + (p.host === 'print' ? 2 : 1), 0);

/**
 * The verdict of a round's reviews, skill by skill. `reviews` = [{name, m (manifest), open (a re-check not yet imported), asked}];
 * `planned` = every skill of the plan. A skill passes only when, in EVERY review that holds it, each page has four scores of 8
 * or more and no hard cap, every page the PLAN asked for is there with its answer key (`asked`: the review's sample file, else the
 * list the manifest kept; never what the render happened to produce), no re-check is open, and it was not escalated. An
 * escalated skill passes only through a FULL review that holds it and passes; the look-alike review it left then stops
 * counting for it (and never held up the other skills). Pure.
 * -> {pass, pages, notes: [..], skills: [{skill, pass, why: [..]}]}
 */
export function verdictOfReviews(reviews, planned = []) {
    const by = new Map(planned.map((k) => [k, []]));
    const notes = [];
    let pages = 0;
    for (const { name, m, open, asked: planAsked } of reviews) {
        const asked = planAsked || m.asked || [];
        const skillOf = (id) => String(id).split('|')[0];
        const missing = (m.missing || []).filter((x) => !x.note);
        const known = new Set((m.missing || []).map((x) => x.id));
        const parts = new Map();
        for (const p of m.pages || []) { const u = G.unitKeyOf(p.id); if (!parts.has(u)) parts.set(u, new Set()); parts.get(u).add(/\|key\|p\d+$/.test(p.id) ? 'key' : 'page'); }
        for (const x of asked) {
            if (known.has(x.id)) continue;
            const got = parts.get(x.id);
            if (!got) missing.push({ id: x.id, why: 'in the plan, never rendered' });
            else if (!/\|screen\|/.test(x.id) && got.size < 2) missing.push({ id: x.id, why: got.has('key') ? 'only its answer key was rendered' : 'its answer key was not rendered' });
        }
        for (const x of (m.missing || []).filter((y) => y.note)) notes.push(`${name}: ${x.id}: ${x.why}`);
        pages += (m.pages || []).length;
        for (const k of new Set([...(m.skills || []), ...(m.pages || []).map((p) => skillOf(p.id)), ...missing.map((x) => skillOf(x.id))])) {
            const own = (m.pages || []).filter((p) => skillOf(p.id) === k);
            const why = [];
            if (open) why.push('a re-check is open: its grades are not imported');
            for (const x of missing) if (skillOf(x.id) === k) why.push(`MISSING ${x.id}: ${x.why}`);
            if (!own.length) why.push('no page rendered');
            for (const p of own) {
                const v = p.scores ? ['C1', 'C2', 'C3', 'C4'].map((c) => Number(p.scores[c])) : null;
                if (!v || v.some((x) => !(x >= 1 && x <= 10))) why.push(`${p.id}: ${p.scores ? 'a score is missing (correct the line, then import the file again with --replace)' : 'never graded'}`);
                else if (Math.min(...v) < 8) why.push(`${p.id}: lowest ${Math.min(...v)}`);
                else if (p.scoreSource && p.scoreSource.contentHash && p.scoreSource.contentHash !== p.contentHash) why.push(`${p.id}: graded on another render`);
                else if ((p.caps || []).length) why.push(`${p.id}: hard cap ${p.caps.join(' ')}`);
            }
            if (!by.has(k)) by.set(k, []);
            by.get(k).push({ name, full: / full$/.test(String(m.review || '')), escalated: (m.escalated || {})[k] || null, why });
        }
    }
    const skills = [...by].map(([skill, rs]) => {
        if (!rs.length) return { skill, pass: false, why: ['planned, but no review named here holds it'] };
        const rescued = rs.some((x) => x.full && !x.escalated && !x.why.length);
        const why = rs.flatMap((x) => (x.escalated ? (rescued ? [] : [`${x.name}: ${x.escalated} (it needs a full review: ws-review-plan --full ${skill})`]) : x.why.map((w) => `${x.name}: ${w}`)));
        return { skill, pass: !why.length, why };
    });
    return { pass: skills.length > 0 && skills.every((x) => x.pass), pages, notes, skills };
}

/** A review's golden name: it keeps the round it was planned in, through every re-check of it. */
const NAME = (lane, round, n) => `${lane}-r${round}-c${n}`;
/** Step 1's list: the drawings of each look-alike its anchor never drew, alike ones on one line, with the option that draws them. Pure. */
export function confirmLines(c, verdicts, infos) {
    if (c.kind === 'full') return [];
    return c.skills.flatMap((k) => {
        const i = infos.find((x) => x.key === k) || {};
        const kinds = new Map();
        for (const a of (verdicts.find((v) => v.skill === k) || { anchors: [] }).anchors) for (const d of a.confirm || []) {
            const id = `${a.template}: ${(i.labels || {})[d] || 'no label'} | ${(i.seenAt || {})[d] ? `drawn with ${i.seenAt[d]}` : 'drawn at the defaults'}`;
            kinds.set(id, (kinds.get(id) || 0) + 1);
        }
        if (!kinds.size) return [`- \`${k}\`: none listed (every drawing was seen on the anchor). Still compare the pages.`];
        const rows = [...kinds].sort((x, y) => y[1] - x[1]).map(([id, n]) => { const [w, at] = id.split(' | '); return `  - ${w}, ${at}${n > 1 ? ` (${n} variants)` : ''}`; });
        return [`- \`${k}\`:`, ...rows.slice(0, 15), ...(rows.length > 15 ? [`  - and ${rows.length - 15} more kinds: judge them on the pages you have`] : [])];
    });
}
/** The filled brief of one critic. Pure. */
export function briefOf(c, { lane, round, run, dir, verdicts, infos = [] }) {
    const name = NAME(lane, round, c.n);
    const anchors = [...new Set(c.skills.flatMap((k) => (verdicts.find((v) => v.skill === k) || { anchors: [] }).anchors.map((a) => a.anchor)))];
    const confirm = confirmLines(c, verdicts, infos);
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
    if (c.kind !== 'full') L.push(`- The anchor's same pages, for step 1: \`${dir}/critic-${c.n}-anchor/\`.`, '', 'Drawings to confirm by eye first (the anchor was not seen drawing them):', '', ...confirm, '',
        'If a listed drawing is on none of your pages, say "not shown: <drawing>" in the report; the lane renders it before the skill passes.');
    L.push('', '## The bar', '', '8 or more on C1 Ease of use, C2 Educational value, C3 Spacing and layout and C4 Standard fidelity, on every page, with no hard cap. One 7 fails that skill, and only that skill.', '',
        '## Output', '',
        `Write \`design/audit/runs/${run}/critic-${c.n}-r${round}.jsonl\`, one line per page, and append after EACH SKILL so that a stopped review keeps what it graded:`, '',
        `Start from the lines of \`design/audit/golden/${c.golden}/renders/grade-sheet.jsonl\` and complete them. Copy \`page\` and \`render\` exactly: \`render\` names the picture you looked at, and a grade for another picture is refused.`, '',
        '`{"page":"<page id>","render":"<from the sheet>","scores":{"C1":9,"C2":8,"C3":8,"C4":9},"caps":[],"defects":[{"id":"D1","criterion":"C3","where":"cell 4","what":"observed vs expected, measured","fix":"what to change, where"}]}`', '',
        ...(c.kind === 'full' ? [] : ['For a skill you ESCALATE, add this line too (without it the verdict tool cannot know):', '', '`{"skill":"<cat:skill>","escalate":"full critic: <different drawing or layout defect>"}`', '']),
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
    const many = (n, roles) => Array.from({ length: n }, (_, i) => { const x = it(`c:${i}`, 'clock', false); x.info.roles = Array.from({ length: roles }, (_, r) => `r${r}`); return x; });
    eq('full reviews by pictures, keys counted: light 3, middling 2, very heavy alone', [groupReviews(many(6, 10)), groupReviews(many(6, 25)), groupReviews(many(3, 40))].map((g) => g.map((c) => c.skills.length)), [[3, 3], [2, 2, 2], [1, 1, 1]]);
    const info = { key: 'a:1', roles: ['independent', 'test'], hosts: ['practice-card', 'online-worksheet', 'quiz'], variants: [{ option: 'band', value: '20', opts: { band: 20 } }] };
    const p = fullPages(info);
    eq('full: every role at M and L', info.roles.every((r) => ['M', 'L'].every((s) => p.some((x) => x.role === r && x.size === s && !x.option))), true);
    eq('full: the card at every width, worksheet and quiz at 1280', [p.filter((x) => x.host === 'practice-card' && !x.option).map((x) => x.width), p.filter((x) => x.host === 'quiz').map((x) => x.width)], [WIDTHS, [1280]]);
    eq('full: each option value on paper and on screen', p.filter((x) => x.option === 'band').map((x) => x.host), ['print', 'practice-card']);
    const S = (a, b, c, d) => ({ C1: a, C2: b, C3: c, C4: d });
    const M = (pages, o = {}) => ({ name: 'n', m: { skills: ['a:1'], pages, ...o } });
    const good = { id: 'a:1|test|M|pupil|p1', scores: S(8, 9, 8, 10) };
    const V = (...r) => verdictOfReviews(r).pass;
    eq('verdict: all 8+ passes', V(M([good])), true);
    eq('verdict: one 7, a cap, a missing score, an ungraded page, an empty manifest and no review never pass', [
        V(M([{ ...good, scores: S(8, 9, 7, 10) }])), V(M([{ ...good, caps: ['H5'] }])), V(M([{ ...good, scores: { C1: 9 } }])), V(M([{ id: good.id }])), V(M([])), V()], [false, false, false, false, false, false]);
    eq('verdict (critic r1 D1): a page that did not render fails; a role the engine cannot compose is a note', [V(M([good], { missing: [{ id: 'a:1|screen|quiz|1280', why: 'render error' }] })), V(M([good], { missing: [{ id: 'a:1|fact-rows|M', why: 'n/a', note: true }] }))], [false, true]);
    eq('verdict (D2): an open re-check fails', V({ ...M([good]), open: true }), false);
    const E = M([good, { id: 'a:2|test|M|pupil|p1', scores: S(9, 9, 9, 9) }], { skills: ['a:1', 'a:2'], escalated: { 'a:1': 'full critic' } });
    const F = (sc) => ({ name: 'f', m: { skills: ['a:1'], review: 'review-plan full', pages: [{ ...good, scores: sc }] } });
    eq('verdict (D3): an escalated skill fails alone, and passes only through a full review that passes', [verdictOfReviews([E]).skills.map((x) => x.pass), V(E, F(S(8, 8, 8, 8))), V(E, F(S(7, 8, 8, 8))), V(E, M([good]))], [[false, true], true, false, false]);
    eq('verdict: a planned skill with no review fails', verdictOfReviews([M([good])], ['a:1', 'a:9']).skills.map((x) => x.pass), [true, false]);
    // what a render unit did not give (tests/lib/ws-golden.cjs missingOf)
    const meta = { skill: 'a:1', roles: { 'test-M': { role: 'test', size: 'M', pages: [1], keyPages: [1] }, 'x-M': { error: 'boom\nat' }, 'f-M': { unsupported: 'not a fact skill' }, 'k-M': { role: 'k', size: 'M', pages: [1], keyPages: [] } }, screen: { 'quiz-1280': { error: 'threw' }, 'card-820': { contentHash: 'h' } } };
    eq('missing: an error, no key, an unsupported role (a note only without a card), a host', [false, true].map((required) => G.missingOf(meta, { roles: ['test', 'x', 'f', 'k', 'gone'], sizes: ['M'], screens: ['quiz-1280', 'card-820', 'worksheet-1280'], required }, null).map((x) => `${x.id}${x.note ? ' (note)' : ''}`)),
        [' (note)', ''].map((n) => ['a:1|x|M', `a:1|f|M${n}`, 'a:1|k|M', 'a:1|gone|M', 'a:1|screen|quiz|1280', 'a:1|screen|worksheet|1280']));
    eq('a page belongs to its role or host', ['a:1|test|M|o:12|key|p2', 'a:1|screen|quiz|1280'].map(G.unitKeyOf), ['a:1|test|M|o:12', 'a:1|screen|quiz|1280']);
    // THE HARM TABLE (critics review-speed r1 and r2: seven ways to a false OK, each found one at a time). One review that passes,
    // run through the real import / re-render / re-check functions; every way of harming it must stop the verdict.
    {
        const sample = { skills: [{ skill: 'a:1', card: false, pages: [{ host: 'print', role: 'test', size: 'M' }, { host: 'print', role: 'guided', size: 'L', opts: { band: 20 } }, { host: 'quiz', width: 1280 }, { host: 'practice-card', width: 1366 }] }] };
        const asked = G.askedOf(sample);
        const recs = () => asked.flatMap((x) => (/screen/.test(x.id) ? [x.id] : [`${x.id}|pupil|p1`, `${x.id}|key|p1`]).map((id) => ({ id, skill: 'a:1', contentHash: 'h', pixelHash: 'p' })));
        eq('asked: ids as the renderer names them', asked.map((x) => x.id), ['a:1|test|M', `a:1|guided|L|o:${G.contentHash('{"band":20}').slice(0, 8)}`, 'a:1|screen|quiz|1280', 'a:1|screen|card|1366x768']);
        const key = (id, h = {}) => G.renderKeyOf({ contentHash: 'h', pixelHash: 'p', ...h });
        const line = (id, sc, o = {}) => JSON.stringify({ page: id, render: key(id), scores: sc, ...o });
        const nine = S(9, 9, 9, 9), seven = S(9, 7, 9, 9);
        const fresh = () => { const m = { skills: ['a:1'], round: 1, missing: [], asked, pages: recs() }; G.importScores(m, m.pages.map((p) => line(p.id, nine)), { run: 'r', round: 1 }); return m; };
        const next = (m, now, miss = []) => {   // --golden diff --recheck, as recheckDiff writes manifest.next.json
            const sp = G.recheckSplit(now, m.pages, { ruleSet: null, round: 2, maxAge: 2 });
            const st = new Map(sp.standing.map((p) => [p.id, p]));
            return { ...m, round: 2, missing: G.missingAfter(m, now, miss), pages: now.map((p) => (st.has(p.id) ? { ...p, scores: st.get(p.id).scores, scoreSource: st.get(p.id).scoreSource } : p)) };
        };
        const say = (m, o = {}) => verdictOfReviews([{ name: 'n', m, asked, ...o }], ['a:1']).pass;
        const quiz = 'a:1|screen|quiz|1280', test = 'a:1|test|M|pupil|p1';
        const imp = (m, L, o) => { G.importScores(m, L, o); return m; };
        const R1 = { run: 'r', round: 1 }, R2 = { run: 'r', round: 2 };
        eq('harm table: the unharmed review passes, and so does a clean fix', [say(fresh()), say(imp(next(imp(fresh(), [line(quiz, seven)], R1), recs()), [line(quiz, nine)], R2))], [true, true]);
        const harms = {
            'a 7': () => say(imp(fresh(), [line(quiz, seven)], R1)),
            'a hard cap': () => say(imp(fresh(), [line(quiz, nine, { caps: ['H5'] })], R1)),
            'an 11': () => say(imp(fresh(), [line(quiz, S(11, 9, 9, 9))], { ...R1, replace: true })),
            '7 then 9, one critic': () => say(imp(fresh(), [line(quiz, seven), line(quiz, nine)], R1)),
            '7 then 9, two critics': () => say(imp(imp(fresh(), [line(quiz, seven)], R1), [line(quiz, nine)], { run: 'other', round: 1 })),
            'escalated': () => say(imp(fresh(), ['{"skill":"a:1","escalate":"new drawing"}'], R1)),
            'escalated, then rendered again': () => { const m = imp(fresh(), ['{"skill":"a:1","escalate":"new drawing"}'], R1); const c = G.carryForward(m, recs()); return say({ ...m, escalated: c.escalated, pages: c.pages }); },
            'escalated, then re-checked': () => say(next(imp(fresh(), ['{"skill":"a:1","escalate":"new drawing"}'], R1), recs())),
            'a page never graded': () => { const m = fresh(); delete m.pages[0].scores; return say(m); },
            'half the plan rendered': () => { const m = fresh(); m.pages = m.pages.slice(0, 2); return say(m); },
            'half the plan rendered, no plan file': () => { const m = fresh(); m.pages = m.pages.slice(0, 2); return say(m, { asked: null }); },
            'an answer key not rendered': () => { const m = fresh(); m.pages = m.pages.filter((p) => p.id !== 'a:1|test|M|key|p1'); return say(m); },
            'a page that failed and then threw': () => say(next(imp(fresh(), [line(quiz, seven)], R1), recs().filter((p) => p.id !== quiz), [{ id: quiz, why: 'render error' }])),
            'a role that failed and is then refused by the engine': () => say(next(imp(fresh(), [line(test, seven)], R1), recs().filter((p) => !/test/.test(p.id)), [{ id: 'a:1|test|M', why: 'unsupported', note: true }])),
            'a role that failed and silently vanished': () => say(next(imp(fresh(), [line(test, seven)], R1), recs().filter((p) => !/test/.test(p.id)))),
            'a failed page the re-check critic skipped': () => say(next(imp(fresh(), [line(quiz, seven)], R1), recs())),
            'a changed page the re-check critic skipped': () => say(next(fresh(), recs().map((p) => (p.id === quiz ? { ...p, contentHash: 'h2' } : p)))),
            'a restyled page the re-check critic skipped': () => say(next(fresh(), recs().map((p) => (p.id === quiz ? { ...p, pixelHash: 'p2' } : p)))),
            'round 1 grades imported again over round 2': () => say(imp(imp(next(imp(fresh(), [line(quiz, seven)], R1), recs()), [line(quiz, seven)], R2), [line(quiz, nine)], R1)),
            'a page changed after grading, the same file imported again': () => { const m = fresh(); const c = G.carryForward(m, recs().map((p) => (p.id === quiz ? { ...p, pixelHash: 'p2' } : p))); return say(imp({ ...m, pages: c.pages }, [line(quiz, nine)], R1)); },
            'a re-check rendered twice, the first file imported': () => { const m = imp(fresh(), [line(quiz, seven)], R1); return say(imp(next(m, recs().map((p) => (p.id === quiz ? { ...p, contentHash: 'h3' } : p))), [line(quiz, nine, { render: key(quiz, { contentHash: 'h2' }) })], R2)); },
            'a re-check that widened: a standing page scores 6, and the next round is clean': () => {
                const m = next(fresh(), recs());
                const rest = G.recheckSheets(recs(), new Set([test])).rest.trim().split('\n').map((l) => JSON.parse(l)).find((x) => x.page === quiz);
                imp(m, [JSON.stringify({ ...rest, scores: S(9, 6, 9, 9) })], R2);
                return say(next(m, recs()));
            },
            'a key from another picture, in a review with no sample file': () => { const m = fresh(); m.asked = null; delete m.pages.find((p) => p.id === quiz).scores; return say(imp(m, [line(quiz, nine, { render: 'other' })], R1)); },
            'grades without the key of their picture': () => { const m = fresh(); delete m.pages.find((p) => p.id === quiz).scores; return say(imp(m, [JSON.stringify({ page: quiz, scores: nine })], R1)); },
            'a cap written as a word': () => say(imp(fresh(), [line(quiz, nine, { caps: 'H5' })], R1)),
            'a grade given to another render': () => { const m = fresh(); m.pages[0].contentHash = 'h9'; return say(m); },
            'a re-check still open': () => say(fresh(), { open: true }),
        };
        for (const [name, f] of Object.entries(harms)) eq(`harm table: ${name}`, f(), false);
        const kept = imp(fresh(), [line(quiz, seven, { defects: ['D1 too small'] }), line(quiz, nine)], R1).pages.find((p) => p.id === quiz);
        { const t = G.recheckSheets(recs(), new Set([test])); eq('the two sheets of a re-check hold every page once', (t.grade + t.rest).trim().split('\n').map((l) => JSON.parse(l).page).sort(), recs().map((p) => p.id).sort()); }
        eq('a line that says FAIL with four 9s is sent back', G.importScores(fresh(), [line(quiz, nine, { verdict: 'FAIL' })], R1).matched, 0);
        eq('a changed page, graded again from its new sheet, passes', say(imp(next(fresh(), recs().map((p) => (p.id === quiz ? { ...p, contentHash: 'h2' } : p))), [line(quiz, nine, { render: key(quiz, { contentHash: 'h2' }) })], R2)), true);
        eq('a review with no sample file still takes lines without a key', (() => { const m = fresh(); m.asked = null; return G.importScores(m, [JSON.stringify({ page: quiz, scores: nine })], R1).matched; })(), 1);
        eq('the defect text of the lower grade is kept', kept.defects, ['D1 too small']);
        eq('a role the engine never offered stays a note', say({ ...fresh(), pages: recs().filter((p) => !/test/.test(p.id)).map((p) => ({ ...p, scores: nine })), missing: [{ id: 'a:1|test|M', why: 'unsupported', note: true }] }), true);
    }
    const cv = [{ skill: 'a:1', anchors: [{ template: 'fact', anchor: 'z:a', confirm: ['fact@1', 'fact@2', 'fact@3'] }] }];
    eq('the brief lists the drawings to confirm, alike ones once', confirmLines({ kind: 'narrow', skills: ['a:1'] }, cv, [{ key: 'a:1', labels: { 'fact@1': 'op=-', 'fact@2': 'op=-', 'fact@3': 'op=/' }, seenAt: { 'fact@3': 'band=20' } }]), ['- `a:1`:', '  - fact: op=-, drawn at the defaults (2 variants)', '  - fact: op=/, drawn with band=20']);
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
    const ru = '# R\n**8 or more**\n## 2. The four criteria\n### C1\nq\n## How a page counts as graded\nroute\n### sub\ns\n## Splitting a review (o)\nv\n## Narrow re-check (o)\nt\n## 6. What the critic returns\nu';
    eq('rule set: LESSONS_LEARNED counts its failure classes only', G.gradingText(LL, ll), '## The recurring failure classes\n| L1 | x |\n### L18 rule\nz');
    eq('rule set: RUBRIC counts everything but its review-process sections', G.gradingText(RU, ru), '# R\n**8 or more**\n## 2. The four criteria\n### C1\nq\n## 6. What the critic returns\nu');
    eq('rule set: the standards count whole', G.gradingText('PEDAGOGY_STANDARD.md', ll), ll);
    for (const x of bad) console.log(`  self-test FAIL: ${x}`);
    console.log(`${TOOL} --self-test: ${bad.length ? `FAIL (${bad.length} of ${n})` : `OK (${n} cases: grouping, full pages, verdict, the harm table, brief, narrow re-check, rule set)`}`);
    return bad.length ? 1 : 0;
}

async function main() {
    const a = process.argv.slice(2);
    const get = (k) => { const i = a.indexOf(k); return i >= 0 && a[i + 1] && !/^--/.test(a[i + 1]) ? a[i + 1] : null; };
    if (a.includes('--self-test')) { process.exitCode = selfTest(); return; }
    const usage = (m) => { console.log(`${TOOL}: ${m}\nusage: --lane <lane> --round <n> --skills a:b,c:d [--out dir] [--run run] | --verdict [names] [--plan plan.json] | --self-test`); console.log(`${TOOL}: FAIL (usage)`); process.exitCode = 2; };
    if (a.includes('--verdict')) {
        const plan = get('--plan') ? JSON.parse(readFileSync(resolve(get('--plan')), 'utf8')) : null;
        const names = [...new Set([...(plan ? plan.critics.map((c) => c.golden) : []), ...(get('--verdict') || '').split(',').filter(Boolean)])];
        if (!names.length) return usage('--verdict needs golden names, or --plan <plan.json>');
        const reviews = [];
        const absent = [];
        for (const name of names) {
            const f = join(ROOT, 'design', 'audit', 'golden', name, 'manifest.json');
            const c = plan && plan.critics.find((x) => x.golden === name);
            const asked = c ? G.askedOf(JSON.parse(readFileSync(join(dirname(resolve(get('--plan'))), `critic-${c.n}.sample.json`), 'utf8'))) : null;
            if (existsSync(f)) reviews.push({ name, asked, m: JSON.parse(readFileSync(f, 'utf8')), open: existsSync(f.replace(/manifest\.json$/, 'manifest.next.json')) });
            else { absent.push(name); console.log(`FAIL ${name}: no ${relative(ROOT, f)}`); }
        }
        const v = verdictOfReviews(reviews, plan ? plan.critics.flatMap((c) => c.skills) : []);
        for (const x of v.skills) {
            console.log(`${x.pass ? 'PASS' : 'FAIL'} ${x.skill}`);
            for (const w of x.why.slice(0, 20)) console.log(`    ${w}`);
            if (x.why.length > 20) console.log(`    ... ${x.why.length - 20} more`);
        }
        for (const n of v.notes.slice(0, 20)) console.log(`note ${n}`);
        const bad = v.skills.filter((x) => !x.pass).length;
        const fail = absent.length || !v.pass;
        console.log(`${TOOL}: ${fail ? `FAIL (${bad} of ${v.skills.length} skill(s) not passed${absent.length ? `; ${absent.length} review(s) not found` : ''})` : `OK (${v.skills.length} skill(s), ${v.pages} pages, every score 8 or more)`}`);
        process.exitCode = fail ? 1 : 0;
        return;
    }
    const lane = get('--lane'), round = get('--round'), skills = [...new Set([get('--skills'), get('--full')].filter(Boolean).join(',').split(',').map((s) => s.trim()).filter(Boolean))];
    if (!lane || !/^[\w-]+$/.test(lane) || !/^\d+$/.test(round || '') || !skills.length) return usage('--lane, --round and --skills are needed');
    const forced = new Set((get('--full') || '').split(',').map((x) => x.trim()).filter(Boolean));
    const app = await loadApp(ROOT);
    const live = liveKeys(app.data);
    const dead = skills.filter((k) => !live.has(k));
    if (dead.length) return usage(`not live skills: ${dead.join(', ')}`);
    const passed = [];
    for (const k of [...app.rp.REDESIGN_PASSED].filter((x) => live.has(x))) passed.push(await skillInfo(app, ROOT, k));
    const items = [];
    for (const k of skills) { const info = passed.find((p) => p.key === k) || await skillInfo(app, ROOT, k); const v = verdictOf(info, passed); items.push({ info, verdict: forced.has(k) ? { ...v, lookAlike: false, reasons: ['asked for with --full'] } : v }); }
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
        for (const sk of sample.skills) sk.card = !!infoOf(sk.skill).hasCard;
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
        writeFileSync(join(out, `critic-${c.n}.md`), briefOf(c, { lane, round, run, dir, verdicts, infos }));
        console.log(`critic ${c.n}  ${c.kind.padEnd(6)} ${String(pictures(sample.skills.flatMap((x) => x.pages))).padStart(3)} pictures  ${c.skills.join(', ')}${c.template ? `  (template ${c.template}, anchor ${[...new Set(c.skills.flatMap((k) => verdicts.find((v) => v.skill === k).anchors.map((x) => x.anchor)))].join(', ')})` : ''}`);
    }
    for (const v of verdicts.filter((x) => !x.lookAlike)) console.log(`    ${v.skill} takes a full review: ${v.reasons[0]}`);
    writeFileSync(join(out, 'plan.json'), JSON.stringify({ tool: TOOL, lane, round: Number(round), run, critics, verdicts, commands: cmds }, null, 1) + '\n');
    console.log(`\n1. Render every page first (${cmds.length} runs, two at a time):`);
    for (const c of cmds) console.log(`   ${c}`);
    console.log(`2. Start all ${critics.length} critic(s) in ONE message, each with its own brief: ${critics.map((c) => `${dir}/critic-${c.n}.md`).join(', ')}`);
    console.log(`3. Import each one's grades, then read the verdict:`);
    for (const c of critics) console.log(`   node tests/scripts/ws-grade-render.cjs --golden-name ${c.golden} --scores design/audit/runs/${run}/critic-${c.n}-r${round}.jsonl --run ${run} --round ${round}`);
    console.log(`   node tests/scripts/ws-review-plan.mjs --verdict --plan ${dir}/plan.json`);
    console.log(`   A skill marked ESCALATE: ws-review-plan --lane ${lane} --round ${Number(round) + 1} --full <skill>, then add that review's name: --verdict <name> --plan ${dir}/plan.json`);
    console.log(`4. After a fix, only the failed reviews, narrowly (design/lessons-first/briefs/critic-recheck.md), same sample file:`);
    console.log(`   tests/scripts/mq-browser-run.sh node tests/scripts/ws-grade-render.cjs --sample ${dir}/critic-<N>.sample.json --golden diff --recheck --golden-name ${lane}-r${round}-c<N> --round ${Number(round) + 1}`);
    console.log(`${TOOL}: OK (${skills.length} skill(s), ${critics.length} critic(s) side by side: ${critics.filter((c) => c.kind === 'full').length} full, ${critics.filter((c) => c.kind !== 'full').length} look-alike; ${dir})`);
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main().catch((e) => { console.log(`${TOOL}: ${e && e.stack || e}`); console.log(`${TOOL}: FAIL (error)`); process.exitCode = 1; });
