#!/usr/bin/env node
// ws-build-sheet — the ONE PAGE a builder reads for a kind of drawing, and the skill's WIDEST numbers to try first.
// (Speed-up tips 2 and 3 of 2026-12-31. A signed card is 35 to 80 KB; most of what a builder gets wrong fits on one page.)
//
//   node tests/scripts/ws-build-sheet.mjs --card pv                    # prints the page of design/cards/pv
//   node tests/scripts/ws-build-sheet.mjs --write [--card pv]          # writes design/cards/<id>/ONE_PAGE.md (every card without --card)
//   node tests/scripts/ws-build-sheet.mjs --check                      # GATE: every card has its page, each at most 4 KB; a page behind today's skills is named, not failed
//   node tests/scripts/ws-build-sheet.mjs --widest cat:skill --out w.json     # the widest problem, on every page type at M and L, for
//                                                                      # ws-grade-render.cjs --sample w.json --out <dir>
//   node tests/scripts/ws-build-sheet.mjs --self-test
//
// Every number is read from the repository when the page is written: sizes from sheet/tokens.js, widths from the drawing's own
// footprint, faults from design/status/defect-findings.csv (the critics' findings, counted by class), rules and mistakes from the
// card. Nothing on the page is typed by hand, so a wrong line is fixed at its source and the page written again.
// WIDEST: 300 problems at the defaults and 60 under every offered option value; the widest is the one whose drawing asks for the most
// millimetres at L, then the one with the most digits. It is a sample: a case dealt less than once in 300 can be missed.
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const TOOL = 'ws-build-sheet';
const A = process.argv.slice(2);
const has = (f) => A.includes(f);
const arg = (f, d) => { const i = A.indexOf(f); return i >= 0 && i + 1 < A.length ? A[i + 1] : d; };
const say = (s) => process.stdout.write(s + '\n');
const MAX = 4096;
const CARDS = join(ROOT, 'design/cards');

// what a class of fault means to a builder, and the check that finds it (design/status/defect-classes.md, in plain words)
const FAULT = {
    SPACE: ['Empty space: a cell with a band 30 % empty, a page half used, a problem alone on a page', 'ws-empty-band'],
    SIZE: ['Digits or a drawing too small, or the same size at M and L', 'ws-screen-ink-size'],
    SLOT: ['The answer box is the wrong shape or too small for the widest answer', 'ws-print-lint L-ANSAREA'],
    CLIP_OVERLAP: ['Something is cut off, or two things touch', 'ws-print-lint L-OVERFLOW'],
    SCREEN_PARITY: ['Screen and paper differ: another answer area, a paper word on screen', 'ws-screen-slots'],
    INSTRUCTION: ['The instruction, steps or Say line do not fit the problem shown', 'ws-instr-slots'],
    INK_FONT: ['A grey, a line weight or a font that is not in the kit', 'ws-print-lint L-INK'],
    GIVEAWAY: ['The question shows its own answer', 'ws-node-lint L3'],
    KEY: ['The answer key is wrong, missing, or not the same page as the pupil\'s', 'ws-maths-first, ws-key-json'],
    PATTERN: ['Answers follow a pattern down the page', 'ws-node-lint L10'], REPEAT: ['The same problem twice on a page', 'ws-maths-first'],
    NAME_CONTENT: ['A problem the skill\'s name does not promise, or wrong maths', 'ws-content-audit, ws-maths-first'],
    NOTATION: ['× ÷ − or a fraction written the wrong way', 'ws-node-lint NOTATION'], MISSING: ['A page type, size or option that cannot be made', 'ws-coverage-matrix'],
    PEDAGOGY: ['It teaches two new things at once, or a support disappears too early', 'critic only'], VISUAL_DESIGN: ['The picture does not show the idea', 'ws-visual-quality'],
    STEPS_LAYOUT: ['Steps squeezed beside the drawing', 'ws-print-lint'], VIEWPORT: ['It does not fit the Chromebook or tablet screen', 'ws-chromebook-fit'], PLAIN_WORDS: ['A hard word in pupil text', 'ws-plain-words'],
};

/** RFC-4180 rows of a CSV as objects. Pure. */
export function csv(text) {
    const rows = [[]]; let cell = '', q = false;
    for (let i = 0; i < text.length; i++) {
        const c = text[i];
        if (q) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; } else if (c === '"') q = true;
        else if (c === ',') { rows[rows.length - 1].push(cell); cell = ''; } else if (c === '\n') { rows[rows.length - 1].push(cell); cell = ''; rows.push([]); } else if (c !== '\r') cell += c;
    }
    if (cell || rows[rows.length - 1].length) rows[rows.length - 1].push(cell);
    const [head, ...body] = rows.filter((r) => r.length > 1);
    return body.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])));
}
/** The five classes a builder of these drawings meets most. Under 20 findings of its own, every drawing's are counted. Pure. */
export function topFaults(rows, templates, families, n = 5) {
    const known = rows.filter((r) => FAULT[r.class]);
    let own = known.filter((r) => templates.includes(r.template) || families.includes(r.family)), from = 'this drawing';
    if (own.length < 20) { own = known.filter((r) => r.template); from = own.length < 20 ? 'every page' : 'every kit drawing (this one has too few findings of its own)'; }
    const by = new Map(); for (const r of own) by.set(r.class, (by.get(r.class) || 0) + 1);
    return { from, total: own.length, top: [...by].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, n) };
}
/** Is x wider than y? {mm, digits}. Pure. */
export const wider = (x, y) => !y || x.mm > y.mm || (x.mm === y.mm && x.digits > y.digits);

const plain = (h) => String(h == null ? '' : h).replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]*>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&\w+;/g, ' ').replace(/\s+/g, ' ').trim();
let _app = null;
const appOf = async () => _app || (_app = await (await import('../lib/ws-drawing-variants.mjs')).loadApp(ROOT));

/** The skill's widest dealt problem: {mm: {M, L}, digits, text, opts, seed, template}. */
export async function widest(key) {
    const app = await appOf(), [category, skill] = key.split(':');
    const keep = { ...console }; console.log = console.warn = console.error = console.info = () => {};
    try {
        const sets = [{ opts: {}, n: 300 }];
        for (const o of app.so.offeredOptionsFor(category, skill) || []) {
            const vals = o.type === 'bool' ? [true, false] : (o.values || []).map((v) => (v && typeof v === 'object' ? v.v : v));
            for (const v of vals) sets.push({ opts: { [o.id]: o.type === 'set' ? [v] : v }, n: 60 });
        }
        const at = (q, size) => { try { const c = app.pg.kitCellSpec(q); const f = app.kit.cellFootprint({ ...q, cell: c || q.cell }, app.kit.resolveCtx({ mode: 'print', size, look: 'ican' })); return f ? Math.round(Math.max(f.inkWMm || 0, f.wMm || 0)) : 0; } catch (e) { return 0; } };
        let best = null;
        for (const { opts, n } of sets) for (let i = 0; i < n; i++) {
            let q = null; const seed = 1000 + i;
            try { q = app.gq.generateQuestionFor({ category, skill, opts, seed, itemIndex: i % 12, itemCount: 12 }); } catch (e) { continue; }
            if (!q) continue;
            q = Object.assign({ skillId: skill, categoryId: category }, q);
            const me = { mm: at(q, 'L'), digits: (`${plain(q.text)} ${typeof q.ans === 'object' ? '' : q.ans}`.match(/\d/g) || []).length };
            if (wider(me, best)) best = { ...me, q, opts, seed };
        }
        if (!best) return null;
        const c = app.pg.kitCellSpec(best.q);
        return { mm: { M: at(best.q, 'M'), L: best.mm }, digits: best.digits, text: plain(best.q.text).slice(0, 70), ans: typeof best.q.ans === 'object' ? '' : String(best.q.ans).slice(0, 30), opts: best.opts, seed: best.seed, template: c ? c.template : 'not in the kit yet' };
    } finally { Object.assign(console, keep); }
}

const cardIds = () => readdirSync(CARDS, { withFileTypes: true }).filter((d) => d.isDirectory() && existsSync(join(CARDS, d.name, 'card.json'))).map((d) => d.name).sort();

export async function sheetOf(id) {
    const card = JSON.parse(readFileSync(join(CARDS, id, 'card.json'), 'utf8')), app = await appOf(), T = app.kit.SIZES, m = T.M, l = T.L;
    const L = [`# ${card.title}: the builder's page`, '', `<!-- GENERATED by node tests/scripts/ws-build-sheet.mjs --write --card ${id}. Do not edit. The signed card (${id}.md) wins where they differ. -->`, ''];
    if (card.template && card.template.source) L.push(`**Drawn by** \`${card.template.source}\` (template \`${card.template.id}\`).`, '');
    L.push('## Sizes', '', '| | M | L |', '|---|---|---|', `| Digits | ${m.digitPt} pt | ${l.digitPt} pt |`, `| Words | ${m.textPt} pt | ${l.textPt} pt |`, `| Smallest label (10 pt on Error Analysis) | ${m.letterPt} pt | ${l.letterPt} pt |`,
        `| Answer box, one digit high | ${m.answerMm} mm | ${l.answerMm} mm |`, `| Room to write | ${m.writeMm} mm | ${l.writeMm} mm |`, '', 'Page width 186 mm: a half box is 93 mm, a third 62 mm, a quarter 46 mm. On screen an answer box is at least 48 px. Read sizes from `ctx.metrics`; never shrink to fit.', '');
    const live = new Set(Object.entries((await import('../../js/modules/data.js')).SKILLS).flatMap(([c, a]) => a.map((s) => `${c}:${s.v}`)));
    const skills = ((card.skills && card.skills.include) || []).filter((k) => live.has(k));
    const wide = [];
    for (const k of skills) { const w = await widest(k); if (w) wide.push({ k, w }); }
    wide.sort((a, b) => b.w.mm.L - a.w.mm.L || b.w.digits - a.w.digits || (a.k < b.k ? -1 : 1));
    if (wide.length) {
        L.push('## The widest problems: draw these first', '', '| Skill | Problem | Needs at M / L |', '|---|---|---|');
        for (const { k, w } of wide.slice(0, 4)) L.push(`| \`${k}\` | ${w.text.replace(/\|/g, '/')}${w.ans ? ` → ${w.ans.replace(/\|/g, '/')}` : ''}${Object.keys(w.opts).length ? ` (\`${JSON.stringify(w.opts)}\`)` : ''} | ${w.mm.L ? `${w.mm.M} / ${w.mm.L} mm` : 'measured in the browser'} |`);
        L.push('', `Every page type at M and L, before any other skill is built: \`ws-build-sheet --widest ${wide[0].k} --out w.json\`, then \`ws-grade-render --sample w.json --out <dir>\`.`, '');
    }
    const f = topFaults(csv(readFileSync(join(ROOT, 'design/status/defect-findings.csv'), 'utf8')), (card.findingsMatch && card.findingsMatch.templates) || [], (card.findingsMatch && card.findingsMatch.families) || []);
    L.push('## The five most common faults', '', `Counted from ${f.total} critic findings on ${f.from}.`, '');
    f.top.forEach(([c, n], i) => L.push(`${i + 1}. ${FAULT[c][0]} (${n}). Check: ${FAULT[c][1]}.`));
    const core = (card.ruleGroups || []).filter((g) => g.core).flatMap((g) => g.rules || []);
    L.push('', '## Before you draw', '', '1. `ws-maths-first --skill <cat:skill>` is OK: wrong maths costs seconds here and a review round later.', '2. The widest problem above fits on every page type at M and L.', `3. Core rules, quoted in \`${id}.md\` section 4a: ${core.slice(0, 14).join(', ')}${core.length > 14 ? ` and ${core.length - 14} more` : ''}.`);
    const mis = (card.misconceptions || []).slice(0, 3).map((x) => x.error);
    if (mis.length) L.push(`4. Mistakes the wrong answers come from: ${mis.join('; ')}.`);
    return L.join('\n') + '\n';
}

function selfTest() {
    const bad = []; let n = 0; const eq = (w, g, x) => { n++; if (JSON.stringify(g) !== JSON.stringify(x)) bad.push(`${w}: got ${JSON.stringify(g)}, want ${JSON.stringify(x)}`); };
    eq('csv: quotes, commas, new lines', csv('a,b\n"x, ""y""","1\n2"\nz,3\n'), [{ a: 'x, "y"', b: '1\n2' }, { a: 'z', b: '3' }]);
    const r = (c, t, k) => Array.from({ length: k }, () => ({ class: c, template: t, family: '' }));
    eq('its own faults', topFaults([...r('SLOT', 'pv', 15), ...r('SPACE', 'pv', 10), ...r('SIZE', 'x', 90)], ['pv'], []).top, [['SLOT', 15], ['SPACE', 10]]);
    eq('too few of its own: every drawing', topFaults([...r('SLOT', 'pv', 3), ...r('SIZE', 'x', 90)], ['pv'], []).top, [['SIZE', 90], ['SLOT', 3]]);
    eq('a class that is no page fault is left out', topFaults([...r('TAG_LINK', 'pv', 50), ...r('SLOT', 'pv', 20)], ['pv'], []).top, [['SLOT', 20]]);
    eq('wider: millimetres, then digits', [wider({ mm: 60, digits: 2 }, { mm: 50, digits: 9 }), wider({ mm: 50, digits: 9 }, { mm: 50, digits: 2 }), wider({ mm: 50, digits: 2 }, { mm: 50, digits: 2 }), wider({ mm: 0, digits: 0 }, null)], [true, true, false, true]);
    if (bad.length) say(bad.map((b) => `  ${b}`).join('\n'));
    say(`${TOOL} --self-test: ${bad.length ? `FAIL (${bad.length} of ${n})` : `OK (${n} cases)`}`); process.exit(bad.length ? 1 : 0);
}

async function main() {
    if (has('--self-test')) return selfTest();
    const key = arg('--widest', null);
    if (key) {
        const w = /^[\w]+:[\w]+$/.test(key) ? await widest(key) : null;
        if (!w) { say(`${TOOL}: no problem dealt for ${key}`); process.exit(2); }
        const { drawingVariantsFor } = await import('../lib/ws-drawing-variants.mjs');
        const { roles } = await drawingVariantsFor(await appOf(), ROOT, key);
        let n = 0; const pages = roles.flatMap((role) => ['M', 'L'].map((size) => ({ n: ++n, host: 'print', role, size, seed: w.seed, opts: w.opts })));
        say(`${key}: widest is "${w.text}"${w.ans ? ` → ${w.ans}` : ''}, ${JSON.stringify(w.opts)}, seed ${w.seed}, ${w.mm.L ? `${w.mm.M} / ${w.mm.L} mm at M / L` : `${w.digits} digits`}`);
        if (arg('--out', null)) { writeFileSync(resolve(arg('--out')), JSON.stringify({ tool: 'ws-copy-light', mode: 'widest', pages: n, skills: [{ skill: key, pages }] }, null, 1)); say(`${TOOL}: OK (${n} pages: ${roles.length} page types at M and L)`); } else say(`${TOOL}: OK`);
        process.exit(0);
    }
    const ids = arg('--card', null) ? arg('--card').split(',') : cardIds();
    const unknown = ids.filter((i) => !cardIds().includes(i));
    if (unknown.length) { say(`${TOOL}: no card ${unknown.join(', ')} (cards: ${cardIds().join(', ')})`); process.exit(2); }
    const bad = [];
    for (const id of ids) {
        const s = await sheetOf(id), file = join(CARDS, id, 'ONE_PAGE.md');
        if (Buffer.byteLength(s) > MAX) bad.push(`${id}: ${Buffer.byteLength(s)} bytes, more than one page (${MAX})`);
        if (has('--write')) writeFileSync(file, s);
        else if (has('--check')) { if (!existsSync(file)) bad.push(`${id}: no ONE_PAGE.md`); else if (readFileSync(file, 'utf8') !== s) say(`  STALE (not blocking) ${id}: ONE_PAGE.md differs from what --write --card ${id} gives today`); } else say(s);
    }
    for (const b of bad) say(`  ${b}`);
    say(`${TOOL}: ${bad.length ? `FAIL (${bad.length})` : `OK (${ids.length} card(s)${has('--write') ? ' written' : ''})`}`);
    process.exit(bad.length ? 1 : 0);
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main().catch((e) => { say(`${TOOL}: ERROR ${(e && e.stack) || e}`); process.exit(2); });
