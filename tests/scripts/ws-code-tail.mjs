#!/usr/bin/env node
// ws-code-tail — CODE-TAIL: two branches never ship one share code (speed-audit 2026-11-20 rule 14).
// Share codes are pinned by hand in js/modules/skill-codes-frozen.js. Two lanes that each take "the next free codes" take the
// SAME ones, and git merges both lines cleanly when they sit in different places of the table: the app then opens the wrong
// skill for one of them. On 2026-12-31 four unmerged branches all claimed ZK.
//
//   node tests/scripts/ws-code-tail.mjs                  this tree against origin/master (node + git only, < 1 s)
//   node tests/scripts/ws-code-tail.mjs --next 3         the next 3 free codes after the tail of this tree and master
//   node tests/scripts/ws-code-tail.mjs --branches       also list the codes that unmerged origin/claude/* branches claim twice
//                                                        (report only: whoever ships second re-takes its codes)
//   node tests/scripts/ws-code-tail.mjs --ref <r>        compare with another ref (default origin/master)
//   node tests/scripts/ws-code-tail.mjs --root <dir>     judge another checkout
//   node tests/scripts/ws-code-tail.mjs --fixture f.json {tree: "<table text>", master: "<table text>"}
//   node tests/scripts/ws-code-tail.mjs --self-test
//
// FAILS on:  DUP    one code pinned for two skills in this tree, or one skill pinned twice
//            TAKEN  a code this tree gives a new skill is already another skill's on master (re-take it: --next)
//            MOVED  a skill master pins has another code here (a lost one is ws-code-snapshot's)
// ws-merge-master runs it on every merged tree, so the second lane to merge finds out before it commits.
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const TOOL = 'ws-code-tail';
export const TABLE = 'js/modules/skill-codes-frozen.js';
const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';   // data.js buildSkillCodes: no I, O, 0, 1

/** The [skill, code] pairs of the FROZEN_SKILL_CODES literal, in order, duplicates kept (an import would hide them). Pure. */
export function readTable(text) {
    const m = /FROZEN_SKILL_CODES\s*=\s*\{([\s\S]*?)\n\};/.exec(String(text || '').replace(/\r\n/g, '\n'));
    if (!m) return [];
    const body = m[1].split('\n').map((l) => l.replace(/^\s*\/\/.*$/, '').replace(/,\s*\/\/.*$/, ',')).join('\n');
    return [...body.matchAll(/["']([\w-]+:[\w-]+)["']\s*:\s*["'](\w+)["']/g)].map((x) => [x[1], x[2]]);
}
/** Findings of `tree` against `master` (both readTable lists). Pure. */
export function judge(tree, master) {
    const out = [], byCode = new Map(), byKey = new Map(), M = new Map(master), owner = new Map(master.map(([k, c]) => [c, k]));
    for (const [k, c] of tree) {
        if (byKey.has(k)) out.push({ rule: 'DUP', msg: `${k} is pinned twice (${byKey.get(k)} and ${c})` });
        if (byCode.has(c) && byCode.get(c) !== k) out.push({ rule: 'DUP', msg: `${c} is pinned for both ${byCode.get(c)} and ${k}` });
        else if (!M.has(k) && owner.has(c) && !tree.some(([t, tc]) => t === owner.get(c) && tc === c)) out.push({ rule: 'TAKEN', msg: `${c}, given to ${k}, is ${owner.get(c)}'s on master` });
        byKey.set(k, c); if (!byCode.has(c)) byCode.set(c, k);
    }
    // (a table cut before master's newest codes is a branch that has not merged master, not a move: only a changed code fails)
    for (const [k, c] of master) if (byKey.has(k) && byKey.get(k) !== c) out.push({ rule: 'MOVED', msg: `${k} was ${c}, now ${byKey.get(k)}` });
    return out;
}
const idx = (c) => CHARS.indexOf(c[0]) * CHARS.length + CHARS.indexOf(c[1]);
/** The next n codes no table owns, going on from where the last lane stopped (`tables[0]`'s last pinned code). Pure. */
export function nextCodes(n, ...tables) {
    const used = new Set(tables.flat().map(([, c]) => c)), out = [], size = CHARS.length ** 2;
    let i = tables[0].length ? idx(tables[0][tables[0].length - 1][1]) : -1;
    for (let k = 0; k < size && out.length < n; k++) { i = (i + 1) % size; const c = CHARS[Math.floor(i / CHARS.length)] + CHARS[i % CHARS.length]; if (!used.has(c)) out.push(c); }
    return out;
}
/** Codes claimed by more than one branch for different skills: [{code, claims: [[branch, skill]]}]. Pure. */
export function claims(master, branches) {
    const M = new Map(master), by = new Map();
    for (const [b, t] of branches) for (const [k, c] of t) if (!M.has(k)) { if (!by.has(c)) by.set(c, []); by.get(c).push([b, k]); }
    return [...by].filter(([c, l]) => new Set(l.map((x) => x[1])).size > 1 || master.some(([, mc]) => mc === c)).map(([code, l]) => ({ code, claims: l })).sort((a, b) => idx(a.code) - idx(b.code));
}

function selfTest() {
    const T = (...l) => `// "x:in_comment": "ZZ"\nexport const FROZEN_SKILL_CODES = {\n${l.map(([k, c]) => `    "${k}": "${c}",`).join('\n')}\n};\nexport const FROZEN_CATEGORY_ORDER = {\n "a": ["b"],\n};\n`;
    const m = [['a:one', 'ZH'], ['b:two', 'ZJ']], bad = [];
    let n = 0;
    const eq = (name, got, want) => { n++; if (JSON.stringify(got) !== JSON.stringify(want)) bad.push(`${name}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`); };
    const rules = (t, mm = m) => judge(readTable(T(...t)), mm).map((x) => x.rule);
    eq('reads the pairs, no comments, no order table', readTable(T(...m)), m);
    eq('CRLF', readTable(T(...m).replace(/\n/g, '\r\n')), m);
    eq('the same table', rules(m), []);
    eq('a new free code', rules([...m, ['c:new', 'ZK']]), []);
    eq('both lanes merged at one code', rules([...m, ['c:new', 'ZK'], ['a:other', 'ZK']]), ['DUP']);
    eq('one skill twice', rules([...m, ['b:two', 'ZK']]), ['DUP', 'MOVED']);
    eq('a code master gave away since', rules([...m, ['c:new', 'ZK']], [...m, ['d:shipped', 'ZK']]), ['TAKEN']);
    eq('a branch that only lacks master\'s newest', rules(m, [...m, ['d:shipped', 'ZK']]), []);
    eq('a moved code', rules([['a:one', 'ZK'], ['b:two', 'ZJ']]), ['MOVED']);
    eq('next codes skip I and O, and the used ones', nextCodes(3, m, [['q:x', 'ZL']]), ['ZK', 'ZM', 'ZN']);
    eq('next codes wrap after Z9', nextCodes(1, [['a:one', 'Z9']]), ['2A']);
    eq('claims: two branches, one code', claims(m, [['p', [...m, ['c:n', 'ZK']]], ['q', [...m, ['d:n', 'ZK'], ['e:n', 'ZL']]]]).map((x) => x.code), ['ZK']);
    eq('claims: one skill on two branches is one claim', claims(m, [['p', [['c:n', 'ZK']]], ['q', [['c:n', 'ZK']]]]), []);
    for (const b of bad) console.log(`  FAIL ${b}`);
    console.log(bad.length ? `${TOOL} --self-test: FAIL (${bad.length} of ${n})` : `${TOOL} --self-test: OK (${n} cases)`);
    return bad.length ? 1 : 0;
}

function main(args) {
    const val = (k, d) => { const i = args.indexOf(k); return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : d; };
    if (args.includes('--self-test')) return selfTest();
    const ROOT = resolve(val('--root', process.env.MQ_ROOT || join(dirname(fileURLToPath(import.meta.url)), '..', '..')));
    const git = (a) => { try { return execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return null; } };
    const ref = val('--ref', 'origin/master');
    let treeText, masterText;
    if (args.includes('--fixture')) { const f = JSON.parse(readFileSync(resolve(val('--fixture')), 'utf8')); treeText = f.tree; masterText = f.master; }
    else {
        const f = join(ROOT, TABLE);
        treeText = existsSync(f) ? readFileSync(f, 'utf8') : '';
        masterText = git(['show', `${ref}:${TABLE}`]);
        if (masterText === null) { console.log(`${TOOL}: FAIL (cannot read ${ref}:${TABLE}; run git fetch origin master)`); return 1; }
    }
    const tree = readTable(treeText), master = readTable(masterText);
    if (!tree.length || !master.length) { console.log(`${TOOL}: FAIL (no codes read from ${tree.length ? ref : 'this tree'}: is FROZEN_SKILL_CODES still a plain literal?)`); return 1; }
    if (args.includes('--branches')) {
        const refs = (git(['for-each-ref', '--no-merged', ref, '--format=%(refname:short)', 'refs/remotes/origin/claude']) || '').split('\n').filter(Boolean);
        const list = refs.map((r) => [r.replace(/^origin\//, ''), readTable(git(['show', `${r}:${TABLE}`]) || '')]);
        const c = claims(master, list);
        console.log(`  ${c.length} code(s) claimed twice on ${refs.length} unmerged branch(es) (report only; the second to ship re-takes its codes)`);
        for (const x of c) console.log(`    ${x.code}: ${master.filter(([, mc]) => mc === x.code).map(([k]) => `${k} (master); `).join('')}${x.claims.map(([b, k]) => `${k} (${b})`).join('; ')}`);
    }
    const bad = judge(tree, master);
    for (const b of bad) console.log(`  FAIL ${b.rule}: ${b.msg}`);
    if (bad.length || args.includes('--next')) console.log(`  next free codes: ${nextCodes(Number(val('--next', 5)) || 5, master, tree).join(' ')}`);
    console.log(bad.length ? `${TOOL}: FAIL (${bad.length} finding(s))` : `${TOOL}: OK (${tree.length} pinned codes, each one skill's; ${tree.length - master.filter(([k]) => tree.some(([t]) => t === k)).length} new against ${args.includes('--fixture') ? 'the fixture' : ref})`);
    return bad.length ? 1 : 0;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exit(main(process.argv.slice(2)));
