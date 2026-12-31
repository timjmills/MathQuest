// ws-card-rulings — does the generator obey the spec card's NUMERIC rulings, and does the option panel offer nothing
// the card says is not offered? (pilot-su-c critic r1: D1 "zero cases flood the 2-digit pages" broke card §9.4, and
// D6 "the option panel offers the band option" broke card §7; no machine check read the card.)
//
//   node tests/scripts/ws-card-rulings.mjs --skill subtraction:sub_100_no_regroup            # the cards that rule on it
//   node tests/scripts/ws-card-rulings.mjs --card design/cards/subtraction/subtraction.md   # every skill the card rules on
//   node tests/scripts/ws-card-rulings.mjs --rulings tests/fixtures/precritic/pilot-su-c/rulings.json --root <tree>
//   node tests/scripts/ws-card-rulings.mjs --skill a:b --check rulings     # only the numeric rulings (300 items a skill)
//   node tests/scripts/ws-card-rulings.mjs --skill a:b --check offered     # only the not-offered list (no generation)
//   node tests/scripts/ws-card-rulings.mjs --self-test                     # the predicates and the block parser, no app
//
// OPTIONS
//   --root <dir>      the app tree to load (default MQ_ROOT, else this repository)
//   --n N             items per (ruling scope, option set) (default 300), seeds 1..N mixed with the skill key (fnv),
//                     generateQuestionFor({category, skill, opts, seed, itemIndex}) — so a run is reproducible
//   --json <file>     the results as JSON        --report-only   print everything, exit 0
//
// THE RULINGS BLOCK (machine-readable; one per card, in the card's markdown, beside its spec-card comment)
//   <!-- rulings
//   { "v": 1,
//     "skills": ["subtraction:sub_50_no_regroup", ...],          the skills the card rules on (category:skill)
//     "rulings": [ { "id": "R-BAND-50", "source": "§9.2", "skills": ["subtraction:sub_50_no_regroup"],
//                    "opts": {"zeros": "off"},                    option values to sample with (default: the defaults)
//                    "assert": "<kind>", ...args } ],
//     "notOffered": [ { "id": "N-BAND", "source": "§7", "skills": [...], "option": "band" },
//                     { "id": "N-ACROSS", "option": "notation", "values": ["across"] } ] }
//   -->
//   A ruling or notOffered entry without "skills" applies to every skill of the block. The same JSON may also sit in a
//   fenced ```rulings block, or in a .json file given with --rulings (a fixture; the card is not edited).
//   ASSERT KINDS (every item of the sample must pass, except maxShare / minShare which bound a share of the sample)
//     range      {of: "a"|"b"|"ans", min, max}           the number is inside [min, max]
//     digits     {of, eq | min | max}                      its digit count (eq may be "a" / "b": the same as that number's)
//     noRegroup  {op: "-"|"+"}                             "-": every digit of b is at most the digit above it (aligned
//                                                          right); "+": no column sum reaches 10
//     boxes      {eq}                                      the answer strip's box count (q.cell.payload.ansDigits)
//     maxShare   {when, max}  minShare {when, min}         the share of items where the predicate holds
//   PREDICATES (when)
//     "zeroCase"    a column leaves 0 or the answer is shorter than the minuend (an answer digit, read at the minuend's
//                   width, is 0) — card "zero cases" (n − n, 40 − 20, 47 − 42)
//     "columnZero"  an answer digit inside the answer's own length is 0      "ansShorter"  fewer answer digits than a
//     {"eq": ["b", 1]}   a field equals a number (or another field: ["a", "b"])
//     {"is": ["ans", "even"]}  a field equals a word (or one of a list of words), case-insensitive (lf-algebra r2:
//                   word answers - "even" / "odd", "true" / "false" - and payload tags such as payload.about)
//   FIELDS: "a", "b", "ans", or "payload.<path>" (lf-algebra r2): the item's q.cell.payload read by its dotted path
//     ("payload.a", "payload.about", "payload.terms.length"). A ruling that names a payload field or an "is" test reads
//     every item WITH its payload and its answer as written (a word answer stays a word), so items that are not
//     "a op b" (a parity fact, a feature sentence) are checked, never skipped.
//   The operands come from q.cell.payload.operands, else q.a / q.b, else the first "a − b" / "a + b" of q.text; ans
//   is q.ans. An item none of these read is a FAIL (the ruling cannot be checked), never a skip.
//   NOT OFFERED: offeredOptionsFor(category, skill) (js/modules/skill-options.js: what the panel shows) must not carry
//   the option id (no "values"), or must not carry any of the listed values. An entry with "roles" (a role-scoped hidden
//   decision, card §7a) instead needs the option's `hiddenOnRoles` to hide every listed value on every listed role.
//
// Last line `ws-card-rulings: OK (...)` or `ws-card-rulings: FAIL - ...`; exit 1 on FAIL (0 with --report-only), 2 on a
// usage / setup error. A --skill scope that no card rules on prints `ws-card-rulings: NO-RULINGS (...)`, exit 4:
// nothing was checked, which ws-precritic reports as SKIPPED, never PASS. A scope where only SOME skills have a check of
// the kind run (a skill no block lists, or a listed skill no ruling / notOffered entry applies to) prints
// `ws-card-rulings: INCOMPLETE - not checked: <skills> (...)`, exit 2 (critic r6 D3), which ws-precritic reports as
// INCOMPLETE, never PASS; a broken ruling is still FAIL (exit 1), naming the unchecked skills too.
import { pathToFileURL } from 'node:url';
import { join, resolve, dirname, relative } from 'node:path';
import { readFileSync, readdirSync, existsSync, writeFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const TOOL = 'ws-card-rulings';
const HERE = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const argv = process.argv.slice(2);
const has = (f) => argv.includes(f);
const arg = (f, d) => { const i = argv.indexOf(f); return i >= 0 && i + 1 < argv.length ? argv[i + 1] : d; };
const argAll = (f) => argv.flatMap((a, i) => (a === f && i + 1 < argv.length ? String(argv[i + 1]).split(',') : [])).map((s) => s.trim()).filter(Boolean);
const ROOT = resolve(arg('--root', process.env.MQ_ROOT || HERE));
const N = +arg('--n', '300');
const CHECK = arg('--check', 'all');
const say = (...a) => process.stdout.write(a.join(' ') + '\n');
const usage = (m) => { say(`${TOOL}: ${m}`); say(`${TOOL}: FAIL - usage`); process.exit(2); };

/* ------------------------------------------------------------------ the block */
export function parseRulings(text, file = '') {
    const m = /<!--\s*rulings\s*\n([\s\S]*?)-->/.exec(text) || /```rulings\s*\n([\s\S]*?)```/.exec(text);
    const raw = m ? m[1] : (/\.json$/.test(file) ? text : null);
    if (raw == null) return null;
    let j;
    try { j = JSON.parse(raw); } catch (e) { throw new Error(`${file}: the rulings block is not JSON (${e.message})`); }
    // A card with no skills of its own (a host or tool card, e.g. the lesson player, "skills": []) and no rulings has
    // nothing to check: it is skipped, not an error (lead 2026-11-21: it crashed the gate for EVERY skill on master).
    if (Array.isArray(j.skills) && !j.skills.length && !(j.rulings || []).length) return null;
    if (!Array.isArray(j.skills) || !j.skills.length) throw new Error(`${file}: the rulings block has no "skills"`);
    for (const k of j.skills) if (!/^[a-z0-9_]+:[a-z0-9_]+$/i.test(k)) throw new Error(`${file}: "${k}" is not category:skill`);
    const KINDS = new Set(['range', 'digits', 'noRegroup', 'boxes', 'maxShare', 'minShare']);
    // (a "when" must be a known predicate: a typo'd one would throw only at check time)
    (j.rulings || []).forEach((r, i) => {
        if (!r.id) r.id = `R${i + 1}`;
        if (!KINDS.has(r.assert)) throw new Error(`${file}: ruling ${r.id}: unknown assert "${r.assert}" (${[...KINDS].join(', ')})`);
        for (const k of r.skills || []) if (!j.skills.includes(k)) throw new Error(`${file}: ruling ${r.id} names ${k}, which is not in the block's "skills"`);
    });
    (j.notOffered || []).forEach((n, i) => { if (!n.id) n.id = `N${i + 1}`; if (!n.option) throw new Error(`${file}: notOffered ${n.id} has no "option"`); });
    j.file = file;
    return j;
}

/**
 * The block's "todo" list (written by ws-spec-card): the card's prose rulings that no entry encodes. Reported, never
 * checked and never counted as a pass: a block with only todo entries still ends NO-RULINGS (SKIPPED in precritic).
 */
export function proseTodoLines(blocks) {
    return blocks.filter((b) => Array.isArray(b.todo)).map((b) => `  ${b.file}: rulings block present, ${b.todo.length} prose ruling(s) not machine-checked${b.todo.length ? ` (${b.todo.map((x) => x.source || x.id).join(', ')})` : ''}`);
}

/** Every rulings block under design/cards of the tree. */
export function cardBlocks(root) {
    const dir = join(root, 'design', 'cards');
    const out = [];
    if (!existsSync(dir)) return out;
    const walk = (d) => {
        for (const n of readdirSync(d)) {
            const p = join(d, n);
            if (statSync(p).isDirectory()) walk(p);
            // cards live in design/cards/<template or family>/; the top-level README / RULE_INDEX document the format
            // (their example block is not a card), so only files in a sub-folder are read
            else if (/\.md$/.test(n) && d !== dir) { const b = parseRulings(readFileSync(p, 'utf8'), relative(root, p)); if (b) out.push(b); }
        }
    };
    walk(dir);
    return out;
}

/* ------------------------------------------------------------------ predicates */
const digitsOf = (n) => String(Math.abs(Math.trunc(n))).length;
export const PRED = {
    zeroCase: (x) => { const w = digitsOf(x.a); const s = String(x.ans).padStart(w, '0'); return s.includes('0'); },
    columnZero: (x) => String(x.ans).includes('0'),
    ansShorter: (x) => digitsOf(x.ans) < digitsOf(x.a),
};
// ==== lf-algebra r2 (2026-11-07) BEGIN: the payload / word-answer reader (fieldOf, needsRaw; rawItem below) ====
/** A field of an item: "a" / "b" / "ans", or "payload.<dotted path>" read from the item's payload. */
export function fieldOf(x, f) {
    if (!x) return undefined;
    if (typeof f === 'string' && f.startsWith('payload.')) return f.slice(8).split('.').reduce((o, k) => (o == null ? undefined : o[k]), x.payload);
    return x[f];
}
/** Does the ruling read a payload field or a word (then items are read whole: rawItem)? */
export const needsRaw = (r) => /"payload\./.test(JSON.stringify(r || {})) || !!(r && r.when && r.when.is);
// ==== lf-algebra r2 END (fieldOf, needsRaw) ====
export function predicate(when) {
    if (typeof when === 'string') { if (!PRED[when]) throw new Error(`unknown predicate "${when}"`); return PRED[when]; }
    if (when && Array.isArray(when.eq)) { const [f, v] = when.eq; return (x) => fieldOf(x, f) === (typeof v === 'string' ? fieldOf(x, v) : v); }
    if (when && Array.isArray(when.is)) {
        const [f, v] = when.is;
        const words = (Array.isArray(v) ? v : [v]).map((w) => String(w).trim().toLowerCase());
        return (x) => words.includes(String(fieldOf(x, f) == null ? '' : fieldOf(x, f)).trim().toLowerCase());
    }
    throw new Error(`unknown predicate ${JSON.stringify(when)}`);
}
export function itemPasses(r, x) {
    switch (r.assert) {
        // (lf-algebra r2: range / digits / is read their field through fieldOf, so "payload.<path>" works)
        case 'range': { const v = fieldOf(x, r.of); return typeof v === 'number' && v >= r.min && v <= r.max; }
        case 'digits': {
            const d = digitsOf(fieldOf(x, r.of));
            const eq = typeof r.eq === 'string' ? digitsOf(fieldOf(x, r.eq)) : r.eq;
            return (eq == null || d === eq) && (r.min == null || d >= r.min) && (r.max == null || d <= r.max);
        }
        case 'noRegroup': {
            const A = String(x.a).split('').reverse().map(Number), B = String(x.b).split('').reverse().map(Number);
            if ((r.op || '-') === '-') return x.a >= x.b && B.every((d, k) => d <= (A[k] || 0));
            return A.every((d, k) => d + (B[k] || 0) <= 9) && B.every((d, k) => d + (A[k] || 0) <= 9);
        }
        case 'boxes': return x.boxes === r.eq;
        default: return true;
    }
}
const fmtItem = (x) => (x && x.payload
    ? `[${x.payload.task || ''}${Array.isArray(x.payload.operands) ? ` ${x.payload.operands.join(', ')}` : ''}] → ${x.ans}`
    : `${x.a} ${x.op || '−'} ${x.b} = ${x.ans}${x.boxes != null ? ` [${x.boxes} boxes]` : ''}`);

// ==== lf-algebra r2 BEGIN: rawItem ====
/** An item read whole (a ruling on a payload field or a word): its operands where it has them, its payload, its answer
 *  as written (a number when it is one, else the word); null only when there is no item. */
export function rawItem(q) {
    if (!q) return null;
    const base = readItem(q, { listAns: true }) || {};
    const one = String(q.ans).replace(/(\d),(\d{3})(?!\d)/g, '$1$2');
    const ans = /^\s*-?\d+(\.\d+)?\s*$/.test(one) ? Number(one) : String(q.ans);
    return Object.assign({}, base, { ans, payload: (q.cell && q.cell.payload) || {} });
}
// ==== lf-algebra r2 END: rawItem ====

/** {a, b, ans, boxes, op} from a generated question, or null. */
export function readItem(q, { listAns = false } = {}) {
    if (!q) return null;
    const p = q.cell && q.cell.payload;
    let a, b, op;
    if (p && Array.isArray(p.operands) && p.operands.length >= 2) { [a, b] = p.operands.map(Number); op = p.op; }
    else if (Number.isFinite(q.a) && Number.isFinite(q.b)) { a = q.a; b = q.b; }
    else {
        const m = /([\d,]+)\s*([−\-+])\s*([\d,]+)/.exec(String(q.text || ''));
        if (m) { a = +m[1].replace(/,/g, ''); b = +m[3].replace(/,/g, ''); op = m[2]; }
    }
    // (lf-algebra r1) a list answer (a function table's "10, 14, 15") reads as NaN: the item still carries its a / b, so a
    // ruling on a or b is checked; a ruling `of: "ans"` fails on NaN (never a silent pass)
    const one = String(q.ans).replace(/(\d),(\d{3})(?!\d)/g, '$1$2');
    const ans = /^\s*-?\d+(\.\d+)?\s*$/.test(one) ? Number(one) : NaN;
    if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
    // (only the rulings check reads such items: ws-dealer-uniform, which deals operands evenly, keeps a numeric answer)
    if (!Number.isFinite(ans) && !(listAns && Number.isFinite(q.a) && Number.isFinite(q.b))) return null;
    return { a, b, ans, op, boxes: p && p.ansDigits != null ? +p.ansDigits : null };
}

/**
 * A VALUE item (lf-placevalue, 2026-11-07; lead ruling): skills with no "a op b" (place value: "What is the underlined
 * digit worth?" -> 600) are read for a range ruling that opts in with "read": "value". {ans: Number(q.ans) without commas
 * (null when not a number), n / digit / place from q.pv (gen-pv.js), else null}. Rulings without "read" use readItem only.
 */
export function readValueItem(q) {
    if (!q) return null;
    const num = (v) => { const n = Number(String(v === undefined || v === null ? '' : v).replace(/,/g, '')); return String(v === undefined || v === null ? '' : v).trim() !== '' && Number.isFinite(n) ? n : null; };
    const pv = q.pv || {};
    const x = { ans: num(q.ans), n: num(pv.n), digit: num(pv.digit), place: num(pv.place) };
    return Object.values(x).some((v) => v !== null) ? x : null;
}
const fmtValue = (x) => `n ${x.n} -> ${x.ans}`;

/* ------------------------------------------------------------------ self-test */
function selfTest() {
    const fails = [];
    const t = (c, m) => { if (!c) fails.push(m); };
    t(PRED.zeroCase({ a: 33, b: 32, ans: 1 }), 'zeroCase 33-32');
    // value items (read: "value", lf-placevalue): q.ans and q.pv without operands
    const vx = readValueItem({ text: 'What is the underlined digit worth?', ans: '1,600', pv: { n: 4623, digit: 6, place: 100 } });
    t(vx && vx.ans === 1600 && vx.n === 4623 && vx.digit === 6 && vx.place === 100, 'readValueItem reads q.ans and q.pv');
    t(readItem({ text: 'What is the underlined digit worth?', ans: 600 }) === null, 'readItem still needs operands');
    t(itemPasses({ assert: 'range', of: 'ans', min: 1, max: 900 }, { ans: 600 }), 'value range 600 in 1..900');
    t(!itemPasses({ assert: 'range', of: 'ans', min: 1, max: 900 }, { ans: 1600 }), 'value range 1600 not in 1..900');
    t(!itemPasses({ assert: 'range', of: 'ans', min: 1, max: 900 }, { ans: null }), 'a non-number answer breaks a range');
    t(readValueItem({ text: 'Which place?', ans: 'hundreds', pv: {} }) === null, 'nothing numeric: unreadable');
    t(PRED.zeroCase({ a: 40, b: 20, ans: 20 }), 'zeroCase 40-20');
    t(!PRED.zeroCase({ a: 47, b: 21, ans: 26 }), 'not zeroCase 47-21');
    t(PRED.zeroCase({ a: 4567, b: 4321, ans: 246 }), 'zeroCase shorter answer');
    t(itemPasses({ assert: 'noRegroup' }, { a: 47, b: 21 }), 'noRegroup 47-21');
    t(!itemPasses({ assert: 'noRegroup' }, { a: 42, b: 27 }), 'regroup 42-27');
    t(!itemPasses({ assert: 'noRegroup', op: '+' }, { a: 47, b: 25 }), 'add regroup 47+25');
    t(itemPasses({ assert: 'digits', of: 'b', eq: 'a' }, { a: 47, b: 21 }), 'digits eq a');
    t(!itemPasses({ assert: 'digits', of: 'b', eq: 'a' }, { a: 47, b: 2 }), 'digits b shorter');
    t(itemPasses({ assert: 'range', of: 'a', min: 21, max: 50 }, { a: 50 }), 'range edge');
    t(predicate({ eq: ['b', 1] })({ b: 1 }), 'eq b 1');
    t(predicate({ eq: ['a', 'b'] })({ a: 3, b: 3 }), 'eq a b');
    const it = readItem({ text: '4,367 − 2,244 = ?', ans: 2123 });
    t(it && it.a === 4367 && it.b === 2244, 'readItem from comma text');
    t(readItem({ cell: { payload: { operands: [57, 23], op: '-', ansDigits: 2 } }, ans: 34 }).boxes === 2, 'readItem boxes');
    t(readItem({ a: 20, b: 4, ans: '8, 12, 16' }, { listAns: true }).a === 20 && Number.isNaN(readItem({ a: 20, b: 4, ans: '8, 12, 16' }, { listAns: true }).ans), 'readItem list answer: a / b read, ans NaN');
    t(readItem({ a: 20, b: 4, ans: '8, 12, 16' }) === null, 'readItem list answer without listAns: unreadable (dealer-uniform)');
    t(readItem({ text: 'Find the rule.', ans: '8, 12' }) === null, 'readItem list answer, no operands: unreadable');
    t(readItem({ text: '4,367 − 2,244 = ?', ans: '2,123' }).ans === 2123, 'readItem thousands-comma answer');
    // (lf-algebra r2) payload fields and word answers
    const par = rawItem({ ans: 'even', cell: { payload: { task: 'parity', a: 6, b: 7, about: 'parity', terms: [1, 2, 3] } } });
    t(par && par.ans === 'even' && fieldOf(par, 'payload.a') === 6 && fieldOf(par, 'payload.terms.length') === 3, 'rawItem keeps a word answer and reads payload paths');
    t(itemPasses({ assert: 'range', of: 'payload.a', min: 2, max: 10 }, par) && !itemPasses({ assert: 'range', of: 'payload.a', min: 7, max: 10 }, par), 'range on a payload field');
    t(!itemPasses({ assert: 'range', of: 'payload.missing', min: 0, max: 10 }, par), 'range on a missing payload field fails (never a silent pass)');
    t(predicate({ is: ['ans', 'Even'] })(par) && !predicate({ is: ['ans', 'odd'] })(par) && predicate({ is: ['payload.about', ['ones', 'parity']] })(par), 'is: case-insensitive word / word list');
    t(needsRaw({ assert: 'range', of: 'payload.a' }) && needsRaw({ assert: 'maxShare', when: { is: ['ans', 'odd'] } }) && !needsRaw({ assert: 'range', of: 'a' }), 'needsRaw: payload fields and is-tests read items whole');
    t(rawItem({ ans: '42', a: 6, b: 7 }).ans === 42, 'rawItem: a numeric answer stays a number');
    const blk = parseRulings('x\n<!-- rulings\n{"v":1,"skills":["a:b"],"rulings":[{"assert":"range","of":"a","min":1,"max":9}],"notOffered":[{"option":"band"}]}\n-->\n', 'card.md');
    t(blk && blk.rulings[0].id === 'R1' && blk.notOffered[0].id === 'N1', 'parse block');
    t(parseRulings('no block', 'x.md') === null, 'no block -> null');
    let threw = false; try { parseRulings('<!-- rulings\n{"skills":["a:b"],"rulings":[{"assert":"bogus"}]}\n-->', 'y.md'); } catch (e) { threw = true; }
    t(threw, 'unknown assert throws');
    // D3 (critic r6): a partial scope is INCOMPLETE (exit 2, the unchecked skills named), never OK
    const okR = (key, kind = 'ruling') => ({ ok: true, key, kind, id: 'R1' });
    const part = finalVerdict({ results: [okR('s:a')], keys: ['s:a', 'add:b'], unruled: ['add:b'], check: 'rulings' });
    t(part.code === 2 && /^ws-card-rulings: INCOMPLETE - not checked: add:b /.test(part.line), `partial scope (one skill without rulings) is INCOMPLETE, exit 2 (${part.line})`);
    const noOff = finalVerdict({ results: [okR('s:a'), okR('s:p')], keys: ['s:a', 's:p'], check: 'offered' });
    t(noOff.code === 4, 'offered: no notOffered results at all is NO-RULINGS');
    const half = finalVerdict({ results: [okR('s:a', 'offered'), okR('s:p', 'ruling')], keys: ['s:a', 's:p'], check: 'offered' });
    t(half.code === 2 && half.unchecked.join() === 's:p', 'a skill in the block with no entry of the kind checked is not checked');
    const both = finalVerdict({ results: [okR('s:a'), Object.assign(okR('s:a'), { ok: false })], keys: ['s:a', 'add:b'], unruled: ['add:b'], check: 'rulings' });
    t(both.code === 1 && /not checked: add:b/.test(both.line), 'a broken ruling is FAIL and still names the unchecked skill');
    t(finalVerdict({ results: [okR('s:a'), okR('add:b')], keys: ['s:a', 'add:b'], check: 'rulings' }).code === 0, 'every skill checked is OK');
    for (const f of fails) say(`  self-test FAIL: ${f}`);
    say(fails.length ? `${TOOL}: FAIL - self-test (${fails.length})` : `${TOOL}: OK (self-test, 28 cases)`);
    process.exit(fails.length ? 1 : 0);
}

/* ------------------------------------------------------------------ the app in node */
export async function loadApp(root) {
    const M = (p) => pathToFileURL(join(root, 'js', 'modules', p)).href;
    const stub = () => new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => '' : k === 'length' ? 0 : k === Symbol.iterator ? undefined : stub()), apply: () => stub(), construct: () => stub(), set: () => true });
    const store = {};
    globalThis.localStorage = { getItem: (k) => (k in store ? store[k] : null), setItem(k, v) { store[k] = String(v); }, removeItem(k) { delete store[k]; } };
    globalThis.sessionStorage = globalThis.localStorage; globalThis.window = globalThis; globalThis.document = stub();
    const quiet = {};
    for (const k of ['log', 'warn', 'error', 'info', 'debug']) { quiet[k] = console[k]; console[k] = () => {}; }
    try {
        const gq = await import(M('generate-question.js'));
        const data = await import(M('data.js'));
        const so = await import(M('skill-options.js'));
        for (const side of ['skill-options-derived.js', 'skill-options-pools.js', 'skill-presets.js']) { try { await import(M(side)); } catch (e) { /* not in this tree */ } }
        return { gq, data, so };
    } finally { for (const k of Object.keys(quiet)) console[k] = quiet[k]; }
}
export const fnv = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

async function main() {
    if (has('--self-test')) return selfTest();
    const known = new Set(['--skill', '--card', '--rulings', '--root', '--n', '--check', '--json', '--report-only', '--self-test']);
    for (let i = 0; i < argv.length; i++) {
        if (!argv[i].startsWith('--')) continue;
        if (!known.has(argv[i])) usage(`unknown flag ${argv[i]}`);
        if (!['--report-only', '--self-test'].includes(argv[i])) i++;
    }
    if (!['all', 'rulings', 'offered'].includes(CHECK)) usage(`--check ${CHECK}: give rulings, offered or all`);
    if (!(N > 0)) usage('--n must be > 0');
    const T0 = Date.now();
    const scope = argAll('--skill');
    // ---- the blocks
    let blocks = [], emptyCards = 0;
    for (const f of argAll('--rulings').concat(argAll('--card'))) {
        const p = resolve(HERE, f);
        if (!existsSync(p)) usage(`${f}: no such file`);
        const text = readFileSync(p, 'utf8');
        const b = parseRulings(text, relative(HERE, p));
        // (a host or tool card's empty block - lesson-player, "skills": [] - has nothing to check: skipped here too; as a usage
        // error it failed ws-content-audit for EVERY skill, 2026-12-31)
        if (!b && /<!--\s*rulings\s*\n|```rulings\s*\n/.test(text)) { emptyCards++; continue; }
        if (!b) usage(`${f}: no rulings block (<!-- rulings {json} --> or a fenced \`\`\`rulings block); see the header of tests/scripts/${TOOL}.mjs`);
        blocks.push(b);
    }
    if (!blocks.length) {
        if (!scope.length && !emptyCards) usage('give --skill, --card or --rulings');
        blocks = cardBlocks(ROOT).filter((b) => b.skills.some((k) => scope.includes(k)));
    }
    const ruled = new Set(blocks.flatMap((b) => b.skills));
    const keys = scope.length ? scope : [...ruled];
    const unruled = keys.filter((k) => !ruled.has(k));
    if (!blocks.length) {
        say(`${TOOL}: no card under ${relative(HERE, join(ROOT, 'design', 'cards')) || 'design/cards'} has a rulings block for ${unruled.join(', ')}`);
        say(`${TOOL}: NO-RULINGS (${unruled.length} skill(s) in scope, nothing checked)`);
        process.exit(4);
    }
    const app = await loadApp(ROOT);
    const live = new Map();
    for (const [cat, list] of Object.entries(app.data.SKILLS)) for (const s of list || []) if (s && s.v && !s.retired) live.set(`${cat}:${s.v}`, s);
    const results = [];
    const fail = (o) => results.push(Object.assign({ ok: false }, o));
    const pass = (o) => results.push(Object.assign({ ok: true }, o));
    for (const b of blocks) {
        const inScope = (list) => (list && list.length ? list : b.skills).filter((k) => keys.includes(k));
        // ---- numeric rulings
        if (CHECK !== 'offered') for (const r of b.rulings || []) {
            for (const key of inScope(r.skills)) {
                const [category, skill] = key.split(':');
                if (!live.has(key)) { fail({ block: b.file, id: r.id, key, kind: 'ruling', msg: `${key} is not a live skill in ${ROOT === HERE ? 'this tree' : ROOT}` }); continue; }
                const items = [];
                let unread = 0, errors = 0, firstErr = '';
                for (let i = 0; i < N; i++) {
                    let q = null;
                    try { q = app.gq.generateQuestionFor({ category, skill, opts: r.opts || undefined, seed: (fnv(`${key}:${JSON.stringify(r.opts || {})}`) + i) >>> 0, itemIndex: i, itemCount: N }); } catch (e) { errors++; firstErr = firstErr || e.message; continue; }
                    const x = r.read === 'value' ? readValueItem(q) : needsRaw(r) ? rawItem(q) : readItem(q, { listAns: true });
                    if (!x) { unread++; continue; }
                    items.push(x);
                }
                const head = { block: b.file, id: r.id, key, kind: 'ruling', source: r.source || '', assert: r.assert, opts: r.opts || {} };
                if (errors || unread) { fail(Object.assign(head, { msg: `${errors} of ${N} item(s) threw${firstErr ? ` (${firstErr.slice(0, 80)})` : ''}, ${unread} unreadable (no operands): the ruling cannot be checked` })); continue; }
                if (r.assert === 'maxShare' || r.assert === 'minShare') {
                    const p = predicate(r.when);
                    const hits = items.filter(p);
                    const share = hits.length / items.length;
                    const ok = r.assert === 'maxShare' ? share <= r.max : share >= r.min;
                    const msg = `${typeof r.when === 'string' ? r.when : JSON.stringify(r.when)} on ${hits.length} of ${items.length} items (${(share * 100).toFixed(1)}%; ${r.assert === 'maxShare' ? 'at most' : 'at least'} ${((r.assert === 'maxShare' ? r.max : r.min) * 100).toFixed(0)}%)${hits.length ? `; e.g. ${hits.slice(0, 4).map(fmtItem).join(', ')}` : ''}`;
                    (ok ? pass : fail)(Object.assign(head, { msg, n: items.length, hits: hits.length }));
                } else {
                    const bad = items.filter((x) => !itemPasses(r, x));
                    const what = r.assert === 'range' ? `${r.of} in ${r.min}..${r.max}` : r.assert === 'digits' ? `${r.of} has ${r.eq != null ? `${r.eq} digit(s)` : `${r.min || 1}..${r.max || '∞'} digits`}` : r.assert === 'boxes' ? `${r.eq} answer box(es)` : `no regrouping (${r.op || '-'})`;
                    const msg = bad.length ? `${what}: ${bad.length} of ${items.length} items break it, e.g. ${bad.slice(0, 4).map(r.read === 'value' ? fmtValue : fmtItem).join(', ')}` : `${what}: all ${items.length} items`;
                    (bad.length ? fail : pass)(Object.assign(head, { msg, n: items.length, hits: bad.length }));
                }
            }
        }
        // ---- not offered
        if (CHECK !== 'rulings') for (const n of b.notOffered || []) {
            for (const key of inScope(n.skills)) {
                const [category, skill] = key.split(':');
                const head = { block: b.file, id: n.id, key, kind: 'offered', source: n.source || '', option: n.option };
                let offered;
                try { offered = app.so.offeredOptionsFor(category, skill) || []; } catch (e) { fail(Object.assign(head, { msg: `offeredOptionsFor threw: ${e.message}` })); continue; }
                const o = offered.find((d) => d && d.id === n.option);
                // a ROLE-SCOPED entry (card §7a `roles`, lead 2026-11-13): the panel still offers the values, but the option
                // must hide them on those roles (`hiddenOnRoles`, which print-sheet's optsForRole falls back from); the
                // role's deal itself is ws-role-hidden's (browser) check
                if (Array.isArray(n.roles) && n.roles.length) {
                    let def;
                    try { def = (app.so.optionsFor(category, skill) || []).find((d) => d && d.id === n.option); } catch (e) { def = null; }
                    if (!def) { pass(Object.assign(head, { msg: `${n.option} not an option (nothing to deal on ${n.roles.join(', ')})` })); continue; }
                    const vals = n.values || (def.values || []).map((v) => (v && typeof v === 'object' ? v.v : v));
                    const miss = [];
                    for (const r of n.roles) for (const v of vals) if (!((def.hiddenOnRoles || {})[r] || []).some((x) => String(x).split('@')[0] === String(v))) miss.push(`${r}:${v}`);
                    (miss.length ? fail : pass)(Object.assign(head, { msg: miss.length ? `${n.option} does not hide ${miss.join(', ')} on its roles (skill-options.js hiddenOnRoles), which the card hides there` : `${n.option} = ${vals.join(', ')} hidden on ${n.roles.join(', ')} (hiddenOnRoles)` }));
                    continue;
                }
                if (!o) { pass(Object.assign(head, { msg: `${n.option} not offered` })); continue; }
                if (!n.values) { fail(Object.assign(head, { msg: `offers "${n.option}" (${o.label || ''}${Array.isArray(o.values) ? `: ${o.values.map((v) => (v && typeof v === 'object' ? v.v : v)).join(' / ')}` : ''}), which the card lists as not offered` })); continue; }
                const vals = (o.values || []).map((v) => (v && typeof v === 'object' ? v.v : v));
                const banned = n.values.filter((v) => vals.some((x) => String(x) === String(v)));
                (banned.length ? fail : pass)(Object.assign(head, { msg: banned.length ? `offers ${n.option} = ${banned.join(', ')}, which the card lists as not offered` : `${n.option} offered without ${n.values.join(', ')}` }));
            }
        }
    }
    // ---- report
    const pad = (s, w) => String(s).padEnd(w);
    say(`${TOOL}: ${blocks.map((b) => b.file).join(', ')} on ${ROOT === HERE ? 'this tree' : ROOT}; ${keys.length} skill(s), ${N} items per ruling`);
    for (const r of results) say(`  ${r.ok ? 'ok  ' : 'FAIL'} ${pad(r.key, 36)} ${pad(r.id, 18)} ${r.source ? `(${r.source}) ` : ''}${r.msg}`);
    if (unruled.length) say(`  no rulings for: ${unruled.join(', ')} (not checked)`);
    for (const l of proseTodoLines(blocks)) say(l);
    const secs = ((Date.now() - T0) / 1000).toFixed(1);
    const v = finalVerdict({ results, keys, unruled, check: CHECK, secs });
    for (const k of v.unchecked.filter((k) => !unruled.includes(k))) say(`  no ${CHECK === 'offered' ? 'notOffered entry' : CHECK === 'rulings' ? 'ruling' : 'ruling or notOffered entry'} applies to ${k} (not checked)`);
    if (has('--json')) writeFileSync(resolve(arg('--json')), JSON.stringify({ tool: TOOL, root: ROOT, blocks: blocks.map((b) => b.file), skills: keys, unruled, unchecked: v.unchecked, n: N, results, verdict: v.line, seconds: +secs }, null, 1) + '\n');
    say(v.line);
    process.exit(has('--report-only') && v.code !== 4 ? 0 : v.code);
}

/**
 * The last line and exit code (pure; self-tested). Every skill in scope must have at least one check of the kind run
 * (--check rulings: a ruling; offered: a notOffered entry; all: either): a skill without one was NOT checked, so a run
 * that is otherwise clean is INCOMPLETE (exit 2, the skills named), never OK (critic r6 D3: a block that forgot the
 * preset read OK). A broken ruling is FAIL whatever else is unchecked. No check at all is NO-RULINGS (exit 4).
 */
export function finalVerdict({ results, keys, unruled = [], check = 'all', secs = '0.0' }) {
    const kind = check === 'offered' ? ['offered'] : check === 'rulings' ? ['ruling'] : ['ruling', 'offered'];
    const unchecked = keys.filter((k) => !results.some((r) => r.key === k && kind.includes(r.kind)));
    if (!results.some((r) => kind.includes(r.kind))) return { code: 4, unchecked, line: `${TOOL}: NO-RULINGS (the blocks hold no ${check === 'offered' ? 'notOffered entries' : check === 'rulings' ? 'rulings' : 'rulings or notOffered entries'} for the skills in scope; nothing checked)` };
    const bad = results.filter((r) => !r.ok);
    const nR = results.filter((r) => r.kind === 'ruling').length, nO = results.filter((r) => r.kind === 'offered').length;
    const tail = `${nR} ruling check(s), ${nO} not-offered check(s), ${keys.length - unchecked.length} of ${keys.length} skill(s) checked${unchecked.length ? `, ${unchecked.length} NOT checked (${unruled.filter((k) => unchecked.includes(k)).length} without a rulings block)` : ''}; ${secs} s`;
    if (bad.length) return { code: 1, unchecked, line: `${TOOL}: FAIL - ${bad.length} broken: ${[...new Set(bad.map((r) => `${r.id} ${r.key.split(':')[1]}`))].slice(0, 6).join('; ')}${unchecked.length ? `; not checked: ${unchecked.join(', ')}` : ''} (${tail})` };
    if (unchecked.length) return { code: 2, unchecked, line: `${TOOL}: INCOMPLETE - not checked: ${unchecked.join(', ')} (${tail})` };
    return { code: 0, unchecked, line: `${TOOL}: OK (${tail})` };
}
// (imported by ws-content-audit / ws-dealer-uniform for its parser, predicates and app loader: main runs only as a script)
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main().catch((e) => { say(`${TOOL}: ${e && e.stack || e}`); say(`${TOOL}: FAIL - error`); process.exit(2); });
