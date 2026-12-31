#!/usr/bin/env node
// ws-level-sets — tick-one-or-more LEVEL options do what the panel says (owner request, 2026-11-21: Compare Numbers "Numbers to"
// and "Decimals"). Node only; every skill whose options hold a level set (skill-options.js levelSetOption) is checked.
//
//   node tests/scripts/ws-level-sets.mjs                    # every check
//   node tests/scripts/ws-level-sets.mjs --only MIX-LEVELS  [--root <tree>]
//   node tests/scripts/ws-level-sets.mjs --write-pin --root <master tree>     # OLD-SAME: hash the items a tree deals
//
// MIX-LEVELS    with any two or more levels ticked, every ticked level (and every combination of two sets) is dealt within the
//               first page of items, evenly (counts differ by at most one), and nothing that is not ticked is dealt.
// WITHIN        no number is over its level's bound, and a decimal has exactly the ticked places as its longest.
// DIGIT-COUNTS  same / different / mixed: all the same count, all different, or both on one page of 12 (a decimal: its places).
// DEC-TRAPS     each decimal page of 12 whose digit counts differ (or are mixed) holds an "=" with a trailing zero or "longer is not bigger" (the shorter one greater).
// OPEN-SKILL    one tick that is a skill of its own opens it (levelSwitch), its share code is that skill's bare code, adding a
//               tick goes back to the host with both ticks, and no other single tick or mix switches anything.
// SET-CODE      every single tick, pair and the full set of each level option survives a share code; one tick is written as the
//               old one-choice control wrote it ("B9999"), so an old link opens on that one tick.
// KEEP-ONE      the last tick cannot be taken off, and None gives the standard tick.
// SAYS-MIX      several ticks are named in the summary line, "and" before the last, "mixed" after it.
// OLD-SAME      a page made before (the standard page and every old option value) deals the same items, by a pinned hash.
import { loadApp, fnv } from './ws-card-rulings.mjs';
import { fileURLToPath, pathToFileURL } from 'url';
import { dirname, resolve } from 'path';
import { readFileSync, writeFileSync, existsSync } from 'fs';

const argv = process.argv.slice(2);
const arg = (k, d) => { const i = argv.indexOf('--' + k); return i > -1 ? argv[i + 1] : d; };
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(arg('root', process.env.MQ_ROOT || resolve(HERE, '..', '..')));
const PIN = resolve(HERE, '../baselines/level-sets-old.json');
const ONLY = arg('only', '') ? arg('only').split(',') : null;
const on = (id) => !ONLY || ONLY.includes(id);
const quiet = (fn) => { const s = {}; for (const k of ['log', 'warn', 'info', 'debug', 'error']) { s[k] = console[k]; console[k] = () => {}; } try { return fn(); } finally { Object.assign(console, s); } };

const { gq, data, so } = await loadApp(ROOT);
const M = (p) => import(pathToFileURL(resolve(ROOT, 'js/modules', p)).href);
const codec = await M('skill-option-codec.js');
const presets = await M('skill-presets.js');
const bad = [];
const fail = (id, msg) => { bad.push(`${id} ${msg}`); };

const deal = (cat, skill, opts, n = 12, tag = '') => Array.from({ length: n }, (_, i) => quiet(() =>
    gq.generateQuestionFor({ category: cat, skill, opts, seed: (fnv(`${cat}:${skill}${tag}`) + i) >>> 0, itemIndex: i, itemCount: n })));

// ---- OLD-SAME: what a tree deals for the option values the one-choice controls had
const OLD = [{}, ...[99, 999, 9999, 99999, 999999].flatMap((band) => [{ band }, { band, lengths: 'mixed' }]), { closeness: 'close' }, { closeness: 'far' }, { lengths: 'mixed' }];
const oldHash = () => Object.fromEntries(OLD.map((o) => [JSON.stringify(o), fnv(JSON.stringify(deal('placevalue', 'compare', o, 30).map((q) => [q.text, q.ans, q.cell && q.cell.payload && [q.cell.payload.a, q.cell.payload.b]])))]));
if (argv.includes('--write-pin')) { writeFileSync(PIN, JSON.stringify(oldHash(), null, 1) + '\n'); console.log(`ws-level-sets: pin written from ${ROOT}`); process.exit(0); }
if (on('OLD-SAME')) {
    const pin = existsSync(PIN) ? JSON.parse(readFileSync(PIN, 'utf8')) : {};
    const now = oldHash();
    for (const k of Object.keys(now)) if (pin[k] !== now[k]) fail('OLD-SAME', `placevalue:compare ${k}: the items of an old page changed`);
}

// ---- EQ-EARLY: a page of the newer levels (10,000,000, decimals, several ticked) deals an equal pair within its first five items: a
// lesson's practice page holds as few as five same-length pairs, and it teaches "All the same? Write =." (critic r11 D3)
if (on('EQ-EARLY')) for (const [skill, o] of [['compare_to_ten_million', {}], ['compare', { band: [9999999] }], ['compare', { band: [99, 9999999] }], ['compare', { dp: [2], lengths: 'equal' }]]) {
    let none = 0;
    for (let k = 0; k < 40; k++) if (!deal('placevalue', skill, o, 5, `eq${k}`).some((q) => q.ans === '=')) none++;
    if (none) fail('EQ-EARLY', `placevalue:${skill} ${JSON.stringify(o)}: ${none} of 40 pages have no "=" in their first five items`);
}

// ---- the skills with level sets
const live = [];
for (const [cat, list] of Object.entries(data.SKILLS)) for (const s of Array.isArray(list) ? list : []) {
    if (so.levelSetDefs && so.levelSetDefs(cat, s.v).length) live.push([cat, s.v]);
}
if (!live.length) fail('MIX-LEVELS', 'no skill has a level set');
const subsets = (vals) => { const out = []; for (let m = 1; m < 1 << vals.length; m++) out.push(vals.filter((_, i) => m & (1 << i))); return out; };
const places = (x) => (String(x).split('.')[1] || '').length;
const digits = (x) => String(x).split('.')[0].length;

for (const [cat, skill] of live) {
    const at = `${cat}:${skill}`;
    const defs = so.levelSetDefs(cat, skill);
    const pr = presets.presetOf(cat, skill);
    const host = pr ? pr.skillId : skill;

    if (at === 'placevalue:compare') {
        const bands = defs.find((d) => d.id === 'band').values.map((x) => x.v);
        const dps = defs.find((d) => d.id === 'dp').values.map((x) => x.v);
        const cases = [...subsets(bands).map((band) => ({ band })), ...subsets(dps).map((dp) => ({ dp })), { band: [99, 999], dp: [0, 2] }, { band: [9999, 9999999], dp: [0, 1, 3] }, { band: bands, dp: dps }];
        for (const o of cases) {
            const combos = so.levelCombos(cat, skill, o);
            const n = Math.max(12, combos.length * 2);
            const items = deal(cat, skill, o, n);
            const count = new Map(combos.map((c) => [JSON.stringify(c), 0]));
            items.forEach((q, i) => {
                const c = combos[i % combos.length];
                const [a, b] = [q.pv.a, q.pv.b];
                const dp = Math.max(places(a), places(b));
                const most = Math.max(Number(a), Number(b));
                if (on('WITHIN') && (most > c.band || dp !== c.dp)) fail('WITHIN', `${JSON.stringify(o)} item ${i + 1}: ${q.text} is not to ${c.band} with ${c.dp} places`);
                // a whole item of a level has that level's digit count in its bigger number, so the levels can be told apart
                if (c.dp === 0 ? digits(Math.max(Number(a), Number(b))) === String(c.band).length : dp === c.dp) count.set(JSON.stringify(c), count.get(JSON.stringify(c)) + 1);
            });
            if (on('MIX-LEVELS')) { const v = [...count.values()]; if (Math.min(...v) < 1 || Math.max(...v) - Math.min(...v) > 1) fail('MIX-LEVELS', `${JSON.stringify(o)}: ${JSON.stringify([...count])}`); }
        }
        if (on('DIGIT-COUNTS')) for (const base of [{}, { band: [99] }, { band: [9999999] }, { band: [999, 99999] }, { dp: [2] }, { dp: [1] }, { dp: [0, 3] }]) for (const lengths of ['equal', 'mixed', 'some']) {
            const got = deal(cat, skill, { ...base, lengths }, 24).map((q) => {
                const { a, b } = q.pv;
                return (places(a) || places(b) ? places(a) === places(b) : digits(a) === digits(b)) ? 'same' : q.ans === '=' ? 'eq' : 'diff';
            }).filter((x) => x !== 'eq');   // (0.5 = 0.50 counts as neither)
            const same = got.filter((x) => x === 'same').length, diff = got.length - same;
            const ok = lengths === 'equal' ? diff === 0 : lengths === 'mixed' ? same === 0 : same >= got.length / 4 && diff >= got.length / 4;
            if (!ok) fail('DIGIT-COUNTS', `${JSON.stringify({ ...base, lengths })}: ${same} the same, ${diff} different`);
        }
        if (on('DEC-TRAPS')) for (const dp of [1, 2, 3]) for (const lengths of ['mixed', 'some']) {
            const items = deal(cat, skill, { dp: [dp], lengths }, 12);
            const zero = items.some((q) => q.ans === '=' && String(q.pv.a) !== String(q.pv.b));
            const longer = items.some((q) => q.ans !== '=' && places(q.pv.a) !== places(q.pv.b) && (places(q.pv.a) < places(q.pv.b)) === (q.ans === '>'));
            if (!zero && !longer) fail('DEC-TRAPS', `dp ${dp}, ${lengths}: no trap in 12 items (${items.map((q) => q.text).join('; ')})`);
        }
    }

    if (on('OPEN-SKILL') && !pr) {
        const own = presets.presetsOfHost(cat, skill).map((id) => ({ id, p: presets.presetOf(cat, id) })).filter(({ p }) => Object.keys(p.opts).every((k) => defs.some((d) => d.id === k)));
        for (const { id, p } of own) {
            const to = so.levelSwitch(cat, skill, p.opts);
            if (!to || to.skillId !== id || Object.keys(to.opts).length) fail('OPEN-SKILL', `${at} ${JSON.stringify(p.opts)} opens ${JSON.stringify(to)}, not ${id}`);
            const k = Object.keys(p.opts)[0];
            const def = defs.find((d) => d.id === k);
            const more = [...p.opts[k], def.default.find((v) => !p.opts[k].includes(v))];
            const back = so.levelSwitch(cat, id, { [k]: more });
            const want = so.normalizeOptions(cat, skill, { [k]: more })[k];
            if (!back || back.skillId !== skill || JSON.stringify(so.normalizeOptions(cat, skill, back.opts)[k]) !== JSON.stringify(want)) fail('OPEN-SKILL', `${cat}:${id} with ${JSON.stringify(more)} goes to ${JSON.stringify(back)}, not ${skill} with both`);
            if (so.levelSwitch(cat, id, {})) fail('OPEN-SKILL', `${cat}:${id} at its own settings leaves itself`);
        }
        const names = new Set(own.map(({ p }) => JSON.stringify(so.normalizeOptions(cat, skill, p.opts))));
        for (const d of defs) for (const t of subsets(d.values.map((x) => x.v))) {
            if (names.has(JSON.stringify(so.normalizeOptions(cat, skill, { [d.id]: t })))) continue;
            const to = so.levelSwitch(cat, skill, { [d.id]: t });
            if (to) fail('OPEN-SKILL', `${at} ${d.id} ${JSON.stringify(t)} switched to ${to.skillId}`);
        }
    }

    if (on('SET-CODE')) for (const d of defs) for (const t of subsets(d.values.map((x) => x.v))) {
        const want = so.packOptions(cat, skill, { [d.id]: t });
        const pay = codec.encodeOptionPayload(cat, skill, want);
        const back = so.packOptions(cat, skill, codec.decodeOptionPayload(cat, skill, pay) || {});
        if (JSON.stringify(back) !== JSON.stringify(want)) fail('SET-CODE', `${at} ${d.id} ${JSON.stringify(t)} → "${pay}" → ${JSON.stringify(back)}`);
        if (t.length === 1 && d.id === 'band' && Object.keys(want).length && pay !== `B${t[0]}`) fail('SET-CODE', `${at} band ${t[0]} is written "${pay}", not the old "B${t[0]}"`);
    }

    if (on('KEEP-ONE') && so.isLevelSet) {
        const ui = await M('skill-options-ui.js');
        for (const d of defs) {
            const one = { [d.id]: [d.values[1].v] };
            if (ui.applyOptionEdit({ ...one }, defs, 'toggle', d.id, 1)[d.id].length !== 1) fail('KEEP-ONE', `${at} ${d.id}: the last tick came off`);
            if (JSON.stringify(ui.applyOptionEdit({ ...one }, defs, 'all', d.id, false)[d.id]) !== JSON.stringify(d.default)) fail('KEEP-ONE', `${at} ${d.id}: None does not give the standard tick`);
            if (JSON.stringify(so.normalizeOptions(cat, skill, { [d.id]: [] })[d.id]) !== JSON.stringify(d.default)) fail('KEEP-ONE', `${at} ${d.id}: an empty list is not the standard tick`);
        }
    }

    if (on('SAYS-MIX')) for (const d of defs) {
        const t = d.values.slice(0, 3);
        const text = so.describeOptions(cat, skill, { [d.id]: t.map((x) => x.v) });
        if (!text.includes(`${d.label}: ${t[0].l}, ${t[1].l} and ${t[2].l}, mixed`)) fail('SAYS-MIX', `${at}: "${text}"`);
    }
    void host;
}
bad.forEach((b) => console.log(`  FAIL ${b}`));
console.log(bad.length ? `ws-level-sets: FAIL (${bad.length})` : `ws-level-sets: OK (${live.map((x) => x.join(':')).join(', ')})`);
process.exitCode = bad.length ? 1 : 0;
