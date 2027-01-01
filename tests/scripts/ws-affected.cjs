#!/usr/bin/env node
// ws-affected --self-test — the rules of `ws-precritic --between` (tests/lib/ws-affected.cjs) on planted cases, no browser: a check
// is carried only when nothing it reads changed; a red stays red; the memory survives, forgets and re-reads what it should.
//   node tests/scripts/ws-affected.cjs --self-test
// Last line `ws-affected --self-test: OK (n cases)` / `FAIL (n)`.
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const A = require('../lib/ws-affected.cjs');
const { diffPrints } = require('./ws-page-prints.cjs');

const bad = []; let n = 0;
const eq = (name, got, want) => { n++; if (JSON.stringify(got) !== JSON.stringify(want)) bad.push(`${name}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`); };

/* the decision: `ch` = the changed files */
const print = { scoped: true, pages: true, screens: false, roles: null }, both = { ...print, screens: true }, screen = { ...both, pages: false }, wide = { ...print, scoped: false };
const same = { roles: [], screen: false };
const run = (ch, reads, pages, over = {}) => {
    const prev = { 'js/modules/sheet/a.js': '1' }, now = { ...prev }; for (const f of ch) now[f] = 'new';
    const v = A.mustRun({ entry: { state: 's', cmd: 'c' }, prev, now, cmd: 'c', reads, own: new Set(['tests/scripts/ws-x.cjs', 'tests/lib/ws-y.cjs']), mentions: (f) => f === 'tests/fixtures/pin.json', pages, ...over });
    return v ? v.roles || 'all' : null;
};
const KIT = 'js/modules/sheet/a.js';
eq('nothing changed', run([], both, same), null);
eq('a button check, a drawing changed', run(['js/modules/sheet/cells/pv.js'], { ...wide, tool: 'ws-skip' }, same), null);
eq('a button check, the app changed too', run(['js/modules/sheet/cells/pv.js', 'js/modules/game-control.js'], { ...wide, tool: 'ws-skip' }, same), 'all');
eq('another wide check, a drawing changed', run(['js/modules/sheet/cells/pv.js'], { ...wide, tool: 'ws-boot-smoke' }, same), 'all');
eq('no earlier result', run([], both, same, { entry: undefined }), 'all');
eq('its state is lost', run([], both, same, { prev: null }), 'all');
eq('its command changed', run([], both, same, { cmd: 'd' }), 'all');
eq('its script changed', run(['tests/scripts/ws-x.cjs'], both, same), 'all');
eq('its library changed', run(['tests/lib/ws-y.cjs'], both, same), 'all');
eq('another check changed', run(['tests/scripts/ws-other.cjs'], both, same), null);
eq('its pin changed', run(['tests/fixtures/pin.json'], both, same), 'all');
eq('another pin changed', run(['tests/fixtures/other.json'], both, same), null);
eq('kit code, no page of ours changed', run([KIT], both, same), null);
eq('kit code, the Guided page changed', run([KIT], print, { roles: ['guided'], screen: false }), ['guided']);
eq('... but this check reads Test pages', run([KIT], { ...print, roles: ['test'] }, { roles: ['guided'], screen: false }), null);
eq('... and a screen check is left alone', run([KIT], screen, { roles: ['guided'], screen: false }), null);
eq('kit code, the screens changed', run([KIT], screen, { roles: [], screen: true }), 'all');
eq('kit code, pages not compared', run([KIT], print, null), 'all');
eq('kit code, a check about more than our skills', run([KIT], wide, same), 'all');
eq('page style', [run(['css/sheet-kit.css'], print, same), run(['css/sheet-kit.css'], screen, same)], ['all', 'all']);
eq('screen style', [run(['css/screen-cell.css'], print, same), run(['css/screen-cell.css'], screen, same)], [null, 'all']);
eq('teacher style', [run(['css/teacher-shell.css'], both, same), run(['css/teacher-shell.css'], wide, same)], [null, 'all']);
eq('screen host code', [run(['js/modules/screen-cell.js'], print, same), run(['js/modules/screen-cell.js'], both, same)], [null, 'all']);
eq('a new app file nobody has classed', run(['js/modules/brand-new.js'], screen, same), 'all');
eq('teacher code', [run(['js/modules/teacher-shell.js'], both, same), run(['js/modules/teacher-shell.js'], wide, same)], [null, 'all']);

eq('the fix sits in code no page drew', run([KIT], { ...print, roles: ['test'] }, { roles: ['guided'], screen: false, unseen: KIT }), 'all');

/* code the comparison did not draw: kinds 0 never ran, 1 ran, 2 module level */
const H = (o, c) => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'wsa-')); fs.writeFileSync(`${d}/a`, o); fs.writeFileSync(`${d}/b`, c); let t = ''; try { execFileSync('git', ['diff', '--no-index', '-U0', `${d}/a`, `${d}/b`], { encoding: 'utf8' }); } catch (e) { t = e.stdout; } fs.rmSync(d, { recursive: true }); return A.changedRanges(o, c, A.hunksOf(t)).map(([s, e]) => c.slice(s, e)); };
eq('only the changed part of a line', H('x ? 0.8 : 1;\n', 'x ? 0.5 : 1;\n'), ['5']);
eq('comments and blank lines are no change', H('a;\n// one\nb;\n', 'a;\n// two\n\nb;\n'), []);
eq('added lines', H('a;\nb;\n', 'a;\nnew();\nb;\n'), ['new();']);
eq('a removed line leaves a mark', H('a;\ngone();\nb;\n', 'a;\nb;\n').length, 1);
const cov = [[0, 10, 2], [10, 20, 1], [20, 30, 0]], none = [[0, 30, 2]];
eq('it ran', A.unseen([[12, 13]], { a: cov }, 'a', false), null);
eq('it never ran', A.unseen([[22, 23]], { a: cov }, 'a', true), 'all');
eq('one edit ran, one did not', A.unseen([[12, 13], [22, 23]], { a: cov }, 'a', true), 'part');
eq('part of it never ran', A.unseen([[12, 23]], { a: cov }, 'a', true), 'all');
eq('a word table: seen only when something changed', [A.unseen([[2, 3]], { a: cov }, 'a', true), A.unseen([[2, 3]], { a: cov }, 'a', false)], [null, 'all']);
eq('another skill ran it', A.unseen([[22, 23]], { a: cov, b: [[0, 30, 1]] }, 'a', false), null);
eq('a file only the other skill uses', A.unseen([[22, 23]], { a: none, b: cov }, 'a', false), null);
eq('a file nobody used', [A.unseen([[2, 3]], { a: none, b: none }, 'a', false), A.unseen([[2, 3]], { a: none, b: none }, 'b', false)], ['all', 'all']);

/* the page comparison */
eq('page prints', diffPrints({ skills: { a: { print: { x: 1, y: 1 }, screen: 1 } } }, { skills: { a: { print: { x: 1, y: 2, z: 1 }, screen: 1 }, b: { print: { x: 1 }, screen: 1 } } }), { a: { roles: ['y', 'z'], screen: false }, b: { roles: ['x'], screen: true } });

/* pins: only what they say about our skill */
const pin = (o) => A.jsonFor(JSON.stringify({ limit: 3, documents: [{ id: 'a:b', n: 1 }, { id: 'c:d', n: o }], skills: { 'a:b': 1, 'c:d': o } }), ['a:b']);
eq('another skill\'s pin moves', pin(1) === pin(2), true);
eq('our pin moves', A.jsonFor('{"skills":{"a:b":1}}', ['a:b']) === A.jsonFor('{"skills":{"a:b":2}}', ['a:b']), false);
eq('a plain setting moves', A.jsonFor('{"limit":1}', ['a:b']) === A.jsonFor('{"limit":2}', ['a:b']), false);
eq('a:b is not a:b_c', A.jsonFor('{"skills":{"a:b_c":1}}', ['a:b']) === A.jsonFor('{"skills":{"a:b_c":2}}', ['a:b']), true);

eq('names a data file', [A.names("read('design/audit/baselines/print-lint.M.json')", 'design/audit/baselines/print-lint.M.json'), A.names("'tests/lib/x'", 'tests/lib/new.cjs'), A.names('x', 'tests/fixtures/precritic/other.json'), A.names("'page-fill'", 'tests/fixtures/precritic/page-fill/a.json'), A.names("'ws-card-plan.mjs'", 'design/cards/pv/pv.md')], [true, false, false, true, true]);

/* what a check reads, from its command */
const G = (tool, args, kind = 'browser') => ({ id: 'x', file: `/r/tests/scripts/${tool}.cjs`, args, kind });
const R = (g, src) => { const r = A.readsOf(g, ['a:b', 'a:c'], src); return [r.node, r.scoped, r.pages, r.screens, r.roles]; };
eq('print-lint', R(G('ws-print-lint', ['--skills', 'a:b,a:c']), 'buildSheet'), [false, true, true, false, ['independent']]);
eq('a page check with a role', R(G('ws-z', ['--skills', 'a:b', '--roles', 'test,review']), 'buildSheet'), [false, true, true, false, ['test', 'review']]);
eq('a screen check', R(G('ws-z', ['--skills', 'a:b']), 'renderScreen('), [false, true, false, true, null]);
eq('neither word: both', R(G('ws-z', ['--skill', 'b', '--category', 'a']), ''), [false, true, true, true, null]);
eq('it also names another skill', R(G('ws-z', ['--skills', 'q:r', '--skills', 'a:b']), 'buildSheet')[1], false);
eq('a detailed lesson', R(G('ws-z', ['--lesson', 'g3', '--skills', 'a:b']), 'buildSheet')[1], false);
eq('no skill named', R(G('ws-z', []), 'buildSheet')[1], false);
eq('a quick node check', R(G('ws-z', ['--skill', 'a:b'], 'node'), '')[0], true);
eq('the matrix is not quick', R(G('ws-coverage-matrix', ['--skills', 'a:b'], 'node'), 'buildSheet')[0], false);
const key = (args, logs) => A.commandKey(G('ws-role-cover', args), logs, '/r');
eq('same command, other logs, skills, shard, roles', key(['--skill', 'a:b', '--shard', '1/2', '--roles', 'test', '--out', '/l1/role-cover-1'], '/l1') === key(['--skill', 'a:b,a:c', '--shard', '2/3', '--out', '/l2/role-cover-2'], '/l2'), true);
eq('another rule list', A.commandKey(G('ws-z', ['--rules', 'A']), '/l', '/r') === A.commandKey(G('ws-z', ['--rules', 'A,B']), '/l', '/r'), false);
eq('a printed command reads back', A.splitCmd("tests/scripts/mq-browser-run.sh node tests/scripts/ws-z.cjs --opts '{\"a\": 1}' --skills a:b"), ['--opts', '{"a": 1}', '--skills', 'a:b']);
eq('a check follows what it loads', [...A.closure(A_ROOT(), path.join(A_ROOT(), 'tests/scripts/ws-role-cover.mjs')).keys()].filter((f) => /ws-(print-lint|empty-band|grade-render|harness|drawing-variants)\./.test(f)).length, 5);
function A_ROOT() { return path.resolve(__dirname, '..', '..'); }

/* the file states and the memory, in a throwaway repository */
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ws-affected-'));
try {
    const w = (f, t) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), t); };
    const g = (...a) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', ...a], { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    g('init', '-q'); w('js/a.js', '1'); w('index.html', '<script src="js/a.js?v=aa">'); w('design/STATUS.md', 'x'); w('tests/t.js', '1'); g('add', '-A'); g('commit', '-qm', '1');
    const s1 = A.snapshot(dir), c1 = g('rev-parse', 'HEAD');
    eq('a clean tree is its commit', [A.changedFiles(s1.files, A.snapshotOf(dir, c1).files), s1.clean], [[], true]);
    w('index.html', '<script src="js/a.js?v=bb">'); w('design/STATUS.md', 'y');
    eq('a stamp and prose are no change', A.changedFiles(s1.files, A.snapshot(dir).files), []);
    w('js/a.js', '2'); w('js/new.js', '1'); fs.unlinkSync(path.join(dir, 'tests/t.js'));
    const s2 = A.snapshot(dir);
    eq('edited, added and deleted', [A.changedFiles(s1.files, s2.files), s2.clean], [['js/a.js', 'js/new.js', 'tests/t.js'], false]);
    g('add', '-A'); g('commit', '-qm', '2');
    eq('committing it changes nothing', A.changedFiles(s2.files, A.snapshot(dir).files), []);
    const L = new A.Ledger(dir);
    const id = L.addState(s2);
    L.addState(A.snapshot(dir));
    eq('the same files, committed since, can be drawn again', L.state(id).clean, true);
    L.record(id, [{ key: 'p', pass: true, cmd: 'c' }, { key: 'f', pass: false, sure: true, cmd: 'c', findings: 'why' }, { key: 't', pass: true, cmd: 'c' }]);
    L.record(id, [{ key: 't', pass: false, sure: false }]);
    const m = L.read();
    eq('a pass and a red are kept, a time-out is forgotten', [m.p.pass, m.f.pass, m.f.findings, 't' in m], [true, false, 'why', false]);
} finally { fs.rmSync(dir, { recursive: true, force: true }); }

for (const b of bad) console.log(`  FAIL ${b}`);
/* which old-fault rows run again */
{
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mq-rows-'));
    for (const d of ['tests/scripts', 'tests/lib']) fs.mkdirSync(path.join(dir, d), { recursive: true });
    fs.writeFileSync(path.join(dir, 'tests/scripts/ws-x.cjs'), "require('../lib/ws-lib.cjs'); read('pins-x.json');");
    fs.writeFileSync(path.join(dir, 'tests/scripts/ws-z.cjs'), '1;');
    fs.writeFileSync(path.join(dir, 'tests/lib/ws-lib.cjs'), '1;');
    const X = { id: 'x', kind: 'commit-pair', command: 'node tests/scripts/ws-x.cjs' }, Z = { id: 'z', kind: 'fixture', command: 'node tests/scripts/ws-z.cjs {fixture}', fail: { fixture: 'tests/fixtures/precritic/z.fail.mjs' } };
    const pick = (changed, before = [X, Z]) => A.affectedRows({ rows: [X, Z], before, changed, root: dir }).map((p) => p.row.id).join();
    eq('rows: nothing changed', pick([]), '');
    eq('rows: the app changed', pick(['js/modules/sheet/cells/pv.js']), '');
    eq('rows: its script changed', pick(['tests/scripts/ws-x.cjs']), 'x');
    eq('rows: its library changed', pick(['tests/lib/ws-lib.cjs']), 'x');
    eq('rows: its pin changed', pick(['tests/fixtures/pins-x.json']), 'x');
    eq('rows: its fixture changed', pick(['tests/fixtures/precritic/z.fail.mjs']), 'z');
    eq('rows: the table gained a row', pick(['tests/fixtures/precritic/backtests.json'], [X]), 'z');
    eq('rows: a row was edited', pick([], [{ ...X, expect: 1 }, Z]), 'x');
    fs.rmSync(dir, { recursive: true });
}

console.log(`ws-affected --self-test: ${bad.length ? `FAIL (${bad.length} of ${n})` : `OK (${n} cases)`}`);
process.exitCode = bad.length ? 1 : 0;
