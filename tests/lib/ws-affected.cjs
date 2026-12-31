// ws-affected — which checks a fix affects, for `ws-precritic --between` (owner 2026-12-31: between review rounds run only the
// checks a fix affects, then the full set once before going live; the 8/10 bar is unchanged).
//
// A check's last result is CARRIED (it is not run again) only when nothing it reads has changed since. A carried pass is CARRIED;
// a carried failure stays a FAIL. Everything else runs: a check with no result, a check whose own script, library, pin, fixture
// or command changed, and a check whose skill's pages or screens changed. When this file cannot tell, the check runs.
//
//   the memory    <git dir>/mq-checks/: ledger.json holds, per check and skill (role-cover: and page role), the state of the
//                 files at its last pass; a failure takes the entry away. Local to the clone, never committed: in a fresh
//                 clone `--last <run.json>` seeds it from an earlier run's --json, else every check runs.
//   what changed  the git blob hash of every file a check can read (so a merge, a rebase or an uncommitted edit all count)
//   which pages   tests/scripts/ws-page-prints.cjs hashes every page role and the screens of each skill at both states: a
//                 shared-code change that leaves a skill's Guided page alike leaves the Guided checks alone
//   what they miss  the comparison deals a fixed set of problems. When nothing of the lane's change to a file ran in any of them (V8
//                 coverage says), every page and screen check of that skill runs; when only part ran, the pages decide and the run names the file. A change that only came in with a master merge is not held to that:
//                 master's own gates covered it, and the full run before going live covers it again
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const sha1 = (b) => crypto.createHash('sha1').update(b).digest('hex');
// the files a check can read; prose, audit runs and lane status are not among them (the quick node checks read those, and always run)
const READS = /^(js|css|data|tests)\/|^index\.html$|^design\/(cards|audit\/baselines|audit\/matrix)\/|^design\/lessons-first\/queue\.json$/;
const APP = /^(js|css|data)\/|^index\.html$/;
// stylesheets the printed page does not load (print-sheet.js SHEET_CSS lists the ones it does)
const PRINT_CSS = /^css\/(brand|variables|base|ui-components|word-problem-visuals|print-worksheet|sheet-kit)\.css$|^css\/fonts\//;
const TEACHER_CSS = /^css\/(teacher[\w-]*|my-worksheets|google-export|lesson-player|student-explorer|simple-print)\.css$/;
// code that draws questions and pages: a change here is judged by the page prints, for screens too
const DRAWS = /^js\/modules\/(sheet|lessons)\/|^js\/modules\/(gen-[\w-]+|generate-question|data|skill-options[\w-]*|skill-option-[\w-]+|skill-presets|print-sheet|print-generate|page-deal|svg-[\w-]+|count-rows|solution-display|number-family-check)\.js$/;
// code no question, page or play screen reads (the teacher site and the pure registries)
const ELSEWHERE = /^js\/modules\/(teacher-[\w-]+|my-worksheets|sheet-library|redesign-passed|lessons-passed|standards[\w-]*|wrm[\w-]*|build-[\w-]+|visual-catalogue|search-terms|skill-finder|links-data|site-lessons-db|google-classroom|student-explorer)\.js$|^js\/modules\/lesson-player\//;
const SCREENISH = /renderScreen|questionPaper|questionCard|worksheetView|quizTake|gameView|startGame|renderQuestion|screenTwin|kitCellTwin|screenInstruction|screen-cell/;
const PRINTISH = /buildSheet|print-lint|grade-render|empty-band/;
// node checks that are slow because they render pages; every other node check is quick and always runs
const PAGE_NODE = new Set(['ws-coverage-matrix', 'ws-sibling-compare', 'ws-slot-clip']);
// drivers named in many scripts' text; a change to one is no change to the check
const DRIVERS = /^tests\/(scripts\/(ws-precritic[\w-]*|ws-backtest|ws-deploy-gates|ws-page-prints|ws-review-plan|ws-merge-master)\.|lib\/ws-affected)/;
// checks of what the app's buttons and settings do, on fixed skills of their own: a change to a question's drawing or numbers cannot reach them
const BUTTONS = new Set(['ws-skip', 'ws-end-run', 'ws-no-size-s']);
const QUESTION = /^js\/modules\/(sheet\/cells\/|gen-)[\w-]+\.js$/;
// the page roles a check reads when its command names none
const DEFAULT_ROLES = { 'ws-print-lint': ['independent'], 'ws-lesson-fill': ['lesson'], 'ws-lesson-pages': ['lesson'], 'ws-fixit-words': ['error-analysis'], 'ws-tof-stem': ['true-false'] };

/* ------------------------------------------------------------------ the state of the files */
const git = (root, args, input) => execFileSync('git', args, { cwd: root, encoding: 'utf8', input, maxBuffer: 256 << 20, stdio: ['pipe', 'pipe', 'ignore'] });
/** {commit, clean, files: {path: blob}} of the working tree as it is now (index.html without its ?v= stamps). */
function snapshot(root) {
    const files = {};
    for (const l of git(root, ['ls-files', '-s', '-z']).split('\0')) { const m = /^\d+ (\w+) \d\t(.*)$/s.exec(l); if (m && READS.test(m[2])) files[m[2]] = m[1]; }
    const touched = [];
    const st = git(root, ['status', '--porcelain', '-z', '--untracked-files=all', '--no-renames']).split('\0').filter(Boolean);
    for (const l of st) { const f = l.slice(3); if (READS.test(f)) touched.push(f); }
    for (const f of touched) { try { files[f] = sha1(Buffer.concat([Buffer.from(`blob ${fs.statSync(path.join(root, f)).size}\0`), fs.readFileSync(path.join(root, f))])); } catch (e) { delete files[f]; } }
    try { files['index.html'] = pageShell(fs.readFileSync(path.join(root, 'index.html'), 'utf8')); } catch (e) { /* none */ }
    return { commit: git(root, ['rev-parse', 'HEAD']).trim(), clean: !touched.some((f) => APP.test(f)), files };
}
/** The same for a commit, from git alone. */
function snapshotOf(root, commit) {
    const files = {};
    const full = git(root, ['rev-parse', '--verify', `${commit}^{commit}`]).trim();
    for (const l of git(root, ['ls-tree', '-r', '-z', full]).split('\0')) { const m = /^\d+ blob (\w+)\t(.*)$/s.exec(l); if (m && READS.test(m[2])) files[m[2]] = m[1]; }
    if (files['index.html']) files['index.html'] = pageShell(git(root, ['show', `${full}:index.html`]));
    return { commit: full, clean: true, files };
}
const stateId = (files) => sha1(JSON.stringify(Object.entries(files).sort())).slice(0, 16);
/** A printed command line back into arguments (single-quoted words whole). Pure. */
const splitCmd = (c) => (String(c).replace(/^.*?tests\/scripts\/ws-[\w-]+\.\w+ ?/, '').match(/'[^']*'|\S+/g) || []).map((w) => w.replace(/^'|'$/g, ''));
const pageShell = (html) => sha1(html.replace(/\?v=[\w.-]+/g, ''));
const changedFiles = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((f) => a[f] !== b[f]).sort();

/* ------------------------------------------------------------------ the ledger */
class Ledger {
    constructor(root, dir) {
        this.dir = dir || path.join(path.resolve(root, git(root, ['rev-parse', '--git-common-dir']).trim()), 'mq-checks');
        this.file = path.join(this.dir, 'ledger.json');
        for (const d of ['states', 'prints']) fs.mkdirSync(path.join(this.dir, d), { recursive: true });
    }
    read() { try { return JSON.parse(fs.readFileSync(this.file, 'utf8')); } catch (e) { return {}; } }
    state(id) { try { return JSON.parse(fs.readFileSync(path.join(this.dir, 'states', `${id}.json`), 'utf8')); } catch (e) { return null; } }
    addState(snap) {
        const id = stateId(snap.files);
        const f = path.join(this.dir, 'states', `${id}.json`);
        const had = this.state(id);
        if (!had || (!had.clean && snap.clean)) fs.writeFileSync(f, JSON.stringify(snap));
        return id;
    }
    /** entries: [{key, pass, sure, cmd, seconds, result, findings}] at state `id`. A result that proves nothing (a time-out) is taken away. */
    record(id, entries) {
        const all = this.read();   // read again just before writing: another run may have added to it
        for (const e of entries) { if (e.pass || e.sure) all[e.key] = { state: id, pass: !!e.pass, cmd: e.cmd, result: e.result, seconds: e.seconds, ...(e.pass ? {} : { findings: String(e.findings || '').slice(0, 300) }) }; else delete all[e.key]; }
        const tmp = `${this.file}.${process.pid}`;
        fs.writeFileSync(tmp, JSON.stringify(all, null, 1)); fs.renameSync(tmp, this.file);
    }
}

/* ------------------------------------------------------------------ what a check reads */
const toolOf = (g) => path.basename(g.file || '').replace(/\.[^.]+$/, '');
const familyOf = (id) => id.replace(/^role-cover-\d+$/, 'role-cover');
const argOf = (g, f) => { const i = g.args.indexOf(f); return i >= 0 ? String(g.args[i + 1] || '') : null; };
/** The command with this run's folder and its skill lists taken out: what must be the same for an old pass to stand. Pure. */
function commandKey(g, logs, root) {
    const drop = new Set(['--skill', '--skills', '--lessons', '--rule-skills', '--category', '--shard']);
    if (toolOf(g) === 'ws-role-cover') drop.add('--roles');
    const out = [];
    for (let i = 0; i < g.args.length; i++) { if (drop.has(g.args[i])) { i++; continue; } out.push(String(g.args[i]).split(logs).join('LOGS').split(`${root}/`).join('').replace(/role-cover-\d+/, 'role-cover')); }
    return `${toolOf(g)} ${out.join(' ')}`;
}
/** Files under tests/ a script runs or loads, itself included, followed to the end; `texts` = their code without comment lines. */
function closure(root, file) {
    const seen = new Map();
    const todo = [path.relative(root, file)];
    while (todo.length) {
        const f = todo.pop();
        if (seen.has(f)) continue;
        let src; try { src = fs.readFileSync(path.join(root, f), 'utf8'); } catch (e) { continue; }
        if (seen.size && DRIVERS.test(f)) continue;
        src = src.split('\n').filter((l) => !/^\s*(\/\/|\*|\/\*|#)/.test(l)).join('\n');
        seen.set(f, src);
        for (const m of src.matchAll(/\b((?:ws|options|browser|perf|refline|wrm|mq)-[\w-]+\.(?:cjs|mjs|js|sh|py))\b/g)) for (const d of ['tests/scripts', 'tests/lib']) if (fs.existsSync(path.join(root, d, m[1]))) todo.push(`${d}/${m[1]}`);
        for (const m of src.matchAll(/\b(ws-[\w-]+)\b(?!\.)/g)) if (/^tests\/scripts\//.test(f) && new RegExp(`(S|script|tool)\\w*\\(\\s*['"\`]${m[1]}['"\`]`).test(src)) for (const e of ['cjs', 'mjs']) if (fs.existsSync(path.join(root, 'tests/scripts', `${m[1]}.${e}`))) todo.push(`tests/scripts/${m[1]}.${e}`);
    }
    return seen;
}
/**
 * The old-fault rows (tests/fixtures/precritic/backtests.json) a branch must run again during its review rounds: the row is new or
 * edited, or a script, library or fixture its command reads changed. A commit-pair row runs today's check on two old commits, so a
 * change to the app or to a card cannot move it; a fixture row draws its fixture with today's kit, and an app change alone does not pick it either
 * (the deploy run holds those). -> [{row, why}]
 */
function affectedRows({ rows, before, changed, root }) {
    const old = new Map((before || []).map((r) => [r.id, JSON.stringify(r)]));
    const tests = changed.filter((f) => /^tests\/|^design\/audit\/baselines\//.test(f) && !/precritic\/backtests\.json$/.test(f));
    const memo = new Map();
    const load = (f) => { if (!memo.has(f)) memo.set(f, closure(root, path.join(root, f))); return memo.get(f); };
    const out = [];
    for (const row of rows) {
        if (old.get(row.id) !== JSON.stringify(row)) { out.push({ row, why: 'the row is new or edited' }); continue; }
        const text = JSON.stringify([row.command, row.fail, row.pass]);
        const direct = tests.find((f) => text.includes(f));
        if (direct) { out.push({ row, why: direct }); continue; }
        let hit = null;
        for (const m of new Set(text.match(/tests\/scripts\/[\w-]+\.\w+/g) || [])) {
            const src = load(m);
            hit = tests.find((f) => src.has(f)) || tests.find((f) => names([...src.values()].join('\n'), f));
            if (hit) break;
        }
        if (hit) out.push({ row, why: hit });
    }
    return out;
}
/** Does the code of a check name data file `f` (by its name, or by a folder of its own)? Scripts are followed by closure(), not here. Pure. */
function names(code, f) {
    if (/^tests\/(scripts|lib)\//.test(f)) return false;
    if (/\/ONE_PAGE\.md$/.test(f)) return false;      // the builder's page: no check reads it
    if (/^design\/cards\//.test(f)) return /ws-card-plan|ws-spec-card|design\/cards|'cards'/.test(code);
    const stem = path.basename(f).replace(/\.\w+$/, ''), dir = path.basename(path.dirname(f));
    return code.includes(stem) || (!['fixtures', 'precritic', 'baselines', 'matrix'].includes(dir) && code.includes(dir));
}
/** {node, pages, screens, scoped, roles} of a planned gate. `keys` = the run's skills. */
function readsOf(g, keys, src) {
    const tool = toolOf(g);
    const args = g.args.map(String);
    const bare = keys.map((k) => k.split(':')[1]);
    const named = args.flatMap((a, i) => (/^--(skills?|lessons)$/.test(args[i - 1] || '') ? a.split(',') : []));
    const others = named.filter((n) => !keys.includes(n) && !bare.includes(n));
    const scoped = named.length > 0 && !others.length && !args.includes('--lesson');
    const role = argOf(g, '--roles') || argOf(g, '--role');
    const noScreen = args.includes('--no-screen') || argOf(g, '--hosts') === 'none' || ['ws-role-cover', 'ws-print-lint', 'ws-coverage-matrix', 'ws-sibling-compare', 'ws-slot-clip'].includes(tool);
    const pages = PRINTISH.test(src) || !SCREENISH.test(src);
    return { tool, node: g.kind === 'node' && !PAGE_NODE.has(tool), scoped, pages, screens: !noScreen && (SCREENISH.test(src) || !PRINTISH.test(src)), roles: role ? role.split(',') : DEFAULT_ROLES[tool] || null };
}
/** The part of a JSON pin or fixture that speaks of these skills (plus its plain settings), for "did OUR pins change?". Pure. */
function jsonFor(text, keys) {
    let j; try { j = JSON.parse(text); } catch (e) { return null; }
    const own = (s) => keys.some((k) => String(s).split(/[^\w:]+/).includes(k));
    const pick = (v, top) => {
        if (v === null || typeof v !== 'object') return top || own(v) ? v : undefined;
        const out = [];
        for (const [k, x] of Object.entries(v)) {
            if (!Array.isArray(v) && own(k)) out.push([k, x]);
            else if (Array.isArray(v) && x && typeof x === 'object' && Object.values(x).some((y) => typeof y === 'string' && own(y))) out.push(x);
            else { const p = pick(x, top && !Array.isArray(v) && (x === null || typeof x !== 'object')); if (p !== undefined) out.push(Array.isArray(v) ? p : [k, p]); }
        }
        return out.length ? out : undefined;
    };
    return JSON.stringify(pick(j, true) || null);
}

/* ------------------------------------------------------------------ a change no page shows */
/** The parts of `cur` that are not in `old`, as [from, to] offsets into `cur`; comment and blank lines left out. Pure (git diff does the lines). */
function changedRanges(old, cur, hunks) {
    const at = [0]; for (const l of cur.split('\n')) at.push(at[at.length - 1] + l.length + 1);
    const A = old.split('\n'), B = cur.split('\n'), out = [];
    const quiet = (l) => /^\s*($|\/\/|\*|\/\*)/.test(l);
    for (const { oldAt, oldN, newAt, newN } of hunks) {
        if (oldN === newN) for (let i = 0; i < newN; i++) {
            const a = A[oldAt - 1 + i], b = B[newAt - 1 + i];
            if (quiet(b) && quiet(a)) continue;
            let s = 0; while (s < a.length && s < b.length && a[s] === b[s]) s++;
            let e = 0; while (e < a.length - s && e < b.length - s && a[a.length - 1 - e] === b[b.length - 1 - e]) e++;
            out.push([at[newAt - 1 + i] + s, Math.max(at[newAt - 1 + i] + s + 1, at[newAt - 1 + i] + b.length - e)]);
        } else if (newN) { for (let i = 0; i < newN; i++) if (!quiet(B[newAt - 1 + i])) out.push([at[newAt - 1 + i], at[newAt + i] - 1]); }
        else if (A.slice(oldAt - 1, oldAt - 1 + oldN).some((l) => !quiet(l))) out.push([Math.max(0, at[newAt] - 1), at[newAt]]);
    }
    return out;
}
const hunksOf = (diff) => [...diff.matchAll(/^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/gm)].map((m) => ({ oldAt: +m[1], oldN: m[2] === undefined ? 1 : +m[2], newAt: +m[3], newN: m[4] === undefined ? 1 : +m[4] }));
/**
 * Is this change to one file invisible in the page comparison of `skill`? `covers` = {skill: painted ranges of the file (ws-page-prints
 * --cover)} for every skill of the run; `moved` = did any page or screen of the skill change. A part no skill ran is invisible to every
 * skill that uses the file (to all of them when none does); a part another skill ran is that skill's. Module-level text (a table of
 * words) cannot be counted: it is taken as seen when something of the skill changed. Pure.
 * -> 'all' (no page shows any of the change: the comparison proves nothing, the checks run), 'part' (some of it shows: the pages
 * decide, and the run says which file holds a part only the full run can judge) or null
 */
function unseen(ranges, covers, skill, moved) {
    const kinds = (k, [s, e]) => (covers[k] || []).filter(([a, b]) => a < e && s < b).map((x) => x[2]);
    const uses = (k) => (covers[k] || []).some((x) => x[2] === 1);
    const all = Object.keys(covers);
    if (!ranges.length || (!uses(skill) && all.some(uses))) return null;
    const hid = ranges.filter((r) => !all.some((k) => { const t = kinds(k, r); return t.length && !t.includes(0) && (!t.includes(2) || (k === skill && moved)); }));
    return !hid.length ? null : hid.length === ranges.length ? 'all' : 'part';
}

/* ------------------------------------------------------------------ the decision */
/**
 * Must one check run again for one skill? Pure.
 *   entry    its last result {state, cmd} or undefined; prev / now  file maps; cmd  its command today
 *   reads    readsOf(); own  Set of the test files it runs; mentions(file) -> does the check read this data file for this skill?
 *   pages    what the page prints say changed for the skill since that state: {roles: [...], screen, unseen: file | null (none of its change shows)} or null (not known)
 * -> null (carry) or {why, roles: [...] | null}  (roles: only these page roles; null = all)
 */
function mustRun({ entry, prev, now, cmd, reads, own, mentions, pages }) {
    if (!entry) return { why: 'no earlier result', roles: null };
    if (!prev) return { why: 'the state it ran on is not on record', roles: null };
    if (entry.cmd !== cmd) return { why: 'its command changed', roles: null };
    const ch = changedFiles(prev, now);
    if (!ch.length) return null;
    const mine = ch.find((f) => own.has(f));
    if (mine) return { why: `the check itself changed (${mine})`, roles: null };
    const data = ch.find((f) => !APP.test(f) && !own.has(f) && mentions(f));
    if (data) return { why: `a file it reads changed (${data})`, roles: null };
    const app = ch.filter((f) => APP.test(f));
    if (!app.length) return null;
    if (BUTTONS.has(reads.tool) && app.every((f) => QUESTION.test(f))) return null;
    if (!reads.scoped) return { why: `the app changed (${app[0]}${app.length > 1 ? ` and ${app.length - 1} more` : ''}) and this check is not about these skills alone`, roles: null };
    const css = app.filter((f) => /^css\//.test(f));
    const pageCss = css.find((f) => PRINT_CSS.test(f)), screenCss = css.find((f) => !TEACHER_CSS.test(f) && !/^css\/print-worksheet\.css$/.test(f));
    if (reads.pages && pageCss) return { why: `the page style changed (${pageCss})`, roles: null };
    if (reads.screens && screenCss) return { why: `the screen style changed (${screenCss})`, roles: null };
    const code = app.filter((f) => !/^css\//.test(f));
    if (!code.length) return null;
    const host = code.find((f) => !DRAWS.test(f) && !ELSEWHERE.test(f));
    if (reads.screens && host) return { why: `the screen code changed (${host})`, roles: null };
    if (!pages) return { why: `app code changed (${code[0]}) and the pages were not compared`, roles: null };
    if (pages.unseen) return { why: `the fix changes code no compared page draws (${pages.unseen})`, roles: null };
    if (reads.screens && pages.screen) return { why: 'its screens changed', roles: null };
    if (reads.pages) {
        const hit = pages.roles.filter((r) => !reads.roles || reads.roles.includes(r));
        if (hit.length) return { why: `pages changed: ${hit.join(', ')}`, roles: hit };
    }
    return null;
}

module.exports = { affectedRows, names, changedRanges, hunksOf, unseen, snapshot, snapshotOf, changedFiles, Ledger, toolOf, familyOf, commandKey, closure, readsOf, jsonFor, mustRun, stateId, splitCmd, READS, APP, DRAWS, ELSEWHERE };
