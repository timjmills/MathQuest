// THE LESSON NUMBERS GATE (2027-01-01): a White Rose lesson opens on the numbers its title names.
// The live lesson "Divide a 1-digit number by 10" opened on 335 ÷ 10 and "Divide a 2-digit number by 10" on 436 ÷ 10: the
// lesson's link (data/curriculum/links/<YEAR>.json) asked its skill for no number size, and no gate read the title.
//
// For every lesson of the White Rose screen whose TITLE names a size, the first items of its first skill (the one printLesson
// prints, with the lesson's own options and seed) are dealt and read against the title:
//   DIGITS  "a 2-digit number by 10", "two 4-digit numbers", "a 1-digit number from a 2-digit number": every operand has that
//           many digits ("up to", "1- or 2-digit": at most / one of them)
//   BAND    "to 1,000", "within 20": no number past it, and at least one past a tenth of it (a "to 100,000" lesson that
//           opens on 4-digit numbers is the lesson before it)
//   LIST    "6, 7 and 8", "(10-13)", "from 20 to 50": the item's number is one of them
//   STEP    "Count in 10s": the item counts by 10
// Mismatches waiting for a new option are in tests/fixtures/lesson-numbers-known.json, each with what it needs. That list only
// shrinks: a listed lesson that passes now FAILS as stale, so the line comes off with the fix.
//
//   node tests/scripts/ws-lesson-numbers.mjs              the gate (node only, about 2 s)
//   node tests/scripts/ws-lesson-numbers.mjs --self-test  the title rules on planted lessons
//   --list  print every lesson judged · --write-known  rewrite the known list (reasons kept)
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = process.env.MQ_ROOT ? path.resolve(process.env.MQ_ROOT) : path.resolve(HERE, '../..');
const KNOWN = path.resolve(HERE, '../fixtures/lesson-numbers-known.json');
const has = (k) => process.argv.includes('--' + k);
const TOOL = 'ws-lesson-numbers';
const ITEMS = 4;

/* ------------------------------------------------------------------ the rules (pure) */
const int = (s) => Number(String(s).replace(/,/g, ''));
const WORDN = { one: 1, two: 2, three: 3, four: 4 };
/** What a title promises about the numbers, or null. */
export function claimOf(title) {
    const t = String(title).replace(/[–—−]/g, '-').replace(/\b(one|two|three|four)-digit/gi, (m, w) => `${WORDN[w.toLowerCase()]}-digit`);
    let m;
    if ((m = /\bCount in (\d+)s$/i.exec(t))) return { kind: 'STEP', step: int(m[1]) };
    if (/digit/i.test(t) && /^(add|subtract|multiply|divide)\b/i.test(t)) {
        const sizes = (s) => { const r = /(\d)- or (\d)-digit/.exec(s); return r ? [int(r[1]), int(r[2])] : (/(\d)-digit/.exec(s) || []).slice(1).map(int); };
        const upTo = /\bup to\b/i.test(t);
        if (/^(multiply|divide)/i.test(t) && (m = /^(.*?)\bby\b(.*)$/i.exec(t))) return { kind: 'DIGITS', first: sizes(m[1]), second: sizes(m[2]), upTo };
        if ((m = /^subtract (.*?)\bfrom\b(.*)$/i.exec(t))) return { kind: 'DIGITS', first: sizes(m[2]), second: sizes(m[1]), upTo };
        if (/(\d)-digit and (\d)-digit/i.test(t)) { const r = /(\d)-digit and (\d)-digit/i.exec(t); return { kind: 'DIGITS', pair: [int(r[1]), int(r[2])].sort() }; }
        const s = sizes(t);
        if (s.length) return { kind: 'DIGITS', first: s, second: s, upTo };
    }
    if (/^(find|subitise|represent|composition of|understand|build numbers|continue patterns|count from)\b/i.test(t)) {
        if ((m = /\((\d+) ?- ?(\d+)\)/.exec(t)) || (m = /\bfrom (\d+) to (\d+)/i.exec(t))) return { kind: 'LIST', lo: int(m[1]), hi: int(m[2]) };
        if ((m = /\b(\d+)(?:, (\d+))? and (\d+)$/.exec(t))) return { kind: 'LIST', lo: int(m[1]), hi: int(m[3]) };
    }
    // (not "Bonds to 100", "to the nearest 10", "Write 5 to 10 ..." or a shape's sides)
    if (/nearest|bonds? |double|digital/i.test(t)) return null;
    if ((m = /\b(?:numbers?(?: line)?(?: on a number line)?|amounts?|count(?: on)?|objects|add|subtract|line)\b.*?\b(?:to|within) (\d[\d,]*)\b(?! ?(?:minutes|decimal|digit))/i.exec(t)) && int(m[1]) >= 10) return { kind: 'BAND', top: int(m[1]) };
    return null;
}
const digits = (n) => String(Math.trunc(Math.abs(n))).length;
/** Why an item set breaks a claim, or ''. Items: {text, nums (the numbers it asks with), one (the number it is about)}. */
export function breaks(claim, items) {
    if (claim.kind === 'STEP') { const x = items.find((q) => !new RegExp(`\\bby ${claim.step}s?\\b`).test(q.text)); return x ? `"${x.text}" does not count by ${claim.step}` : ''; }
    if (claim.kind === 'DIGITS') {
        for (const q of items) {
            if (q.nums.length < 2) continue;
            const [a, b] = q.nums.map(digits);
            if (claim.pair) { if ([a, b].sort().join() !== claim.pair.join()) return `"${q.text}"`; continue; }
            const ok = (n, want) => !want.length || (claim.upTo ? n <= Math.max(...want) : want.includes(n));
            if (!ok(a, claim.first) || !ok(b, claim.second)) return `"${q.text}"`;
        }
        return '';
    }
    if (claim.kind === 'LIST') { const x = items.find((q) => Number.isFinite(q.one) && (q.one < claim.lo || q.one > claim.hi)); return x ? `"${x.text}" is about ${x.one}` : ''; }
    const all = items.flatMap((q) => q.nums);
    if (!all.length) return '';
    const big = Math.max(...all);
    if (big > claim.top) return `it deals ${big}, past ${claim.top}`;
    return big <= claim.top / 10 ? `the biggest opening number is ${big}, the size of an earlier lesson` : '';
}

function selfTest() {
    const q = (text, one) => ({ text, nums: (text.replace(/,(?=\d{3})/g, '').match(/\d+/g) || []).map(Number), one });
    const cases = [
        ['Divide a 1-digit number by 10', [q('335 ÷ 10 = ?')], 1], ['Divide a 1-digit number by 10', [q('7 ÷ 10 = ?')], 0],
        ['Divide a 2-digit number by 10', [q('436 ÷ 10 = ?')], 1], ['Divide a 2-digit number by 10', [q('34 ÷ 10 = ?')], 0],
        ['Divide a 1- or 2-digit number by 100', [q('7 ÷ 100 = ?'), q('34 ÷ 100 = ?')], 0], ['Divide a 1- or 2-digit number by 100', [q('274 ÷ 100 = ?')], 1],
        ['Multiply up to a 4-digit number by a 1-digit number', [q('706 × 4 = ?')], 0], ['Multiply a 3-digit number by a 2-digit number', [q('706 × 4 = ?')], 1],
        ['Subtract a 1-digit number from a 2-digit number (across a 10)', [q('41 − 27 = ?')], 1], ['Subtract a 1-digit number from a 2-digit number (across a 10)', [q('41 − 7 = ?')], 0],
        ['Add 2-digit and 3-digit numbers', [q('317 + 96 = ?')], 0], ['Add 2-digit and 3-digit numbers', [q('447 + 113 = ?')], 1],
        ['Numbers to 100,000', [q('5,987')], 1], ['Numbers to 100,000', [q('57,839')], 0], ['The number line to 50', [q('Tap 86')], 1],
        ['Find 6, 7 and 8', [q('How many?', 4)], 1], ['Find 6, 7 and 8', [q('How many?', 7)], 0], ['Build numbers beyond 10 (10 -13)', [q('', 15)], 1],
        ['Count from 20 to 50', [q('', 1)], 1], ['Count in 10s', [q('Skip count by 2s.')], 1], ['Count in 10s', [q('Skip count by 10s.')], 0],
    ];
    const bad = cases.filter(([t, it, want]) => { const c = claimOf(t); return !c || (breaks(c, it) ? 1 : 0) !== want; });
    for (const t of ['Round to the nearest 10', 'Bonds to 100 (tens)', 'Find 1, 10 or 100 more or less', 'Tell the time to 5 minutes']) if (claimOf(t)) bad.push([`${t}: no claim expected`]);
    for (const b of bad) console.log(`  FAIL ${b[0]}: ${b[1] ? b[1].map((x) => x.text).join(' ; ') : ''}`);
    console.log(bad.length ? `${TOOL} --self-test: FAIL (${bad.length})` : `${TOOL} --self-test: OK (${cases.length + 4} cases)`);
    return bad.length ? 1 : 0;
}

/* ------------------------------------------------------------------ the lessons */
async function main() {
    if (has('self-test')) return selfTest();
    const store = new Map();
    globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
    globalThis.window = globalThis;
    const imp = (f) => import(path.join(ROOT, 'js/modules', f));
    const log = console.log; console.log = () => {};
    const { generateQuestionFor } = await imp('generate-question.js');
    const W = await imp('wrm-links.js');
    const { SKILLS } = await imp('data.js');
    const P = await imp('lessons/prereqs.js');
    console.log = log;
    const dir = path.join(ROOT, 'data/curriculum/links');
    for (const y of JSON.parse(fs.readFileSync(path.join(dir, 'index.json'), 'utf8')).years) W.addCuratedYear(JSON.parse(fs.readFileSync(path.join(dir, `${y}.json`), 'utf8')));
    const live = (k) => { const [c, s] = k.split(':'); return (SKILLS[c] || []).some((x) => x && x.v === s && !x.retired && !x.tombstone); };
    const plain = (s) => String(s ?? '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const numsIn = (s) => (s.replace(/,(?=\d{3}\b)/g, '').match(/\d+(\.\d+)?/g) || []).map(Number);
    const read = (q) => {
        const text = plain(q.text);
        const p = (q.cell && q.cell.payload) || {};
        const nums = numsIn(text).concat(Array.isArray(p.values) ? p.values.map(Number).filter(Number.isFinite) : []);
        const ans = Number(q.ans);
        // the number an item is about: a track's smallest (a track from 1 is not "from 20"), 10 and 3 more -> 13, a count's
        // answer, a bond's whole, else the number in the sentence
        let one = NaN;
        if (Array.isArray(p.values) && p.values.length) one = Math.min(...p.values.map(Number));
        else if (/\+/.test(text)) one = /\?\s*$/.test(text) && Number.isFinite(ans) && /=\s*\?/.test(text) ? ans : numsIn(text.split('=').pop())[0];
        else if (/10 and (\d+) more/.test(text)) one = ans;
        else if (/number make (\d+)/.test(text)) one = int(/number make (\d+)/.exec(text)[1]);
        else if (numsIn(text).length) one = numsIn(text)[0];
        else if (Number.isFinite(ans)) one = ans;
        return { text, nums: nums.length ? nums : Number.isFinite(ans) ? [ans] : [], one };
    };
    const seen = new Set(); const found = []; let judged = 0;
    for (const l of W.allLessons()) {
        const id = l.step || l.key;
        if (l.type === 'assessment' || seen.has(`${id}|${l.title}`)) continue;
        seen.add(`${id}|${l.title}`);
        const claim = claimOf(l.title);
        const d = claim && (W.linksFor(l).direct || []).find((x) => live(x.key));
        if (!d) continue;
        const [category, skill] = d.key.split(':');
        const items = [];
        for (let i = 0; i < ITEMS; i++) items.push(read(generateQuestionFor({ category, skill, opts: d.opts || {}, seed: W.wrmLessonSeed(l) + i, itemIndex: i })));
        judged++;
        const why = breaks(claim, items);
        if (has('list')) console.log(`  ${why ? 'x' : ' '} ${id} "${l.title}" ${claim.kind} ${d.key} ${JSON.stringify(d.opts || {})}: ${why || items.map((q) => q.text.slice(0, 40)).join(' ; ')}`);
        if (why) found.push({ id, title: l.title, kind: claim.kind, skill: d.key, why });
        // WARM-UP: a lesson on 1- or 2-digit numbers by 10 or 100 warms up on numbers of that size too (it printed 958,304)
        if (d.key === 'placevalue:place_value_10x') {
            const refs = P.earlierByOption ? P.earlierByOption(category, skill, d.opts) : null;
            const big = refs && Math.max(...refs.flatMap((r) => [0, 1, 2, 3].flatMap((i) => read(generateQuestionFor({ category: r.categoryId, skill: r.skillId, opts: r.opts, seed: i + 1, itemIndex: i })).nums)));
            if (!refs || big > 120) found.push({ id: `${id}:warm-up`, title: l.title, kind: 'WARM-UP', skill: d.key, why: refs ? `the Warm-up uses ${big}` : 'the Warm-up takes the skills listed before it, at their own size' });
        }
    }
    const known = (() => { try { return JSON.parse(fs.readFileSync(KNOWN, 'utf8')).lessons; } catch (e) { return {}; } })();
    if (has('write-known')) {
        const lessons = Object.fromEntries(found.map((f) => [f.id, { title: f.title, skill: f.skill, needs: (known[f.id] || {}).needs || 'TODO', opens: f.why }]));
        fs.writeFileSync(KNOWN, JSON.stringify({ about: 'ws-lesson-numbers: lessons that open on numbers their title does not name, and what each needs. The list only shrinks.', lessons }, null, 1) + '\n');
        console.log(`${TOOL}: wrote ${found.length} known lessons`);
        return 0;
    }
    const fresh = found.filter((f) => !known[f.id]);
    const stale = Object.keys(known).filter((id) => !found.some((f) => f.id === id));
    for (const f of fresh) console.log(`  FAIL ${f.kind} ${f.id} "${f.title}" (${f.skill}): ${f.why}`);
    for (const id of stale) console.log(`  FAIL STALE ${id} "${known[id].title}" passes now: take it off tests/fixtures/lesson-numbers-known.json`);
    const n = fresh.length + stale.length;
    console.log(n ? `${TOOL}: FAIL (${n} findings)` : `${TOOL}: OK (${judged} lessons whose title names a size, ${found.length} known and waiting)`);
    return n ? 1 : 0;
}
main().then((c) => process.exit(c), (e) => { console.log(`${TOOL}: FAIL (${(e && e.stack) || e})`); process.exit(1); });
