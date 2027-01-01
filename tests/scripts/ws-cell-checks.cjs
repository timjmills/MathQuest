// ws-cell-checks - the fast sheet gate of lane lf-ops critic r1 (build #4, 2026-11-07): every page role and option value
// the skill's SIGNED spec card offers, at S / M / L, through buildSheet -> sheetDocument, checked in the printed document
// (no PDF, no raster: a few seconds a page). Checks (tests/lib/ws-cell-checks.cjs):
//   OVERFLOW  a cell, the body or the page overflowing; an element leaving its cell or the page (check 2: Reason It
//             arrays and count rows ran out of the A / B boxes and off the page on all three skills, and precritic's
//             ws-grade-render --gate ran lesson / test / independent only)
//   WAYS-GAP  two ways of one problem stand clearly apart (lf-algebra r1 D8)
//   TAGINK    tag over the slot's answer (check 9)               KEYJOIN   one slot, two answers, on the key (check 8)
//   SIZE-S    S = M layout with smaller drawings (check 4)
//
//   node tests/scripts/ws-cell-checks.cjs --skills multiplication:mult_properties --card            # card roles x S/M/L
//   node tests/scripts/ws-cell-checks.cjs --skills multiplication:mult_properties --card --card-opts # + every option value
//                                          (option values on --opt-roles, default lesson,independent,guided,test,review)
//   node tests/scripts/ws-cell-checks.cjs --skills k --card --card-opts --variant band=10   # + only that option value
//   node tests/scripts/ws-cell-checks.cjs --skills k --roles reason-it,test --size S,L --opts '{"forms":[1]}'
//   node tests/scripts/ws-cell-checks.cjs --rules OVERFLOW,TAGINK   # only these rules count
//   node tests/scripts/ws-cell-checks.cjs --skills k --card --card-opts --h13-abs [--rule-skills k]   # + H13-ABS on option pages (opt-in, N6)
//   node tests/scripts/ws-cell-checks.cjs --skills k --card --card-opts --words-rules [--rule-skills k]  # + the number-name rules
//                                          CLAIM-INK, MODEL-ANSWER, WORDS-TEXT, WORDS-BREAK, ROW-SLOT-Y (opt-in, critic nwf r1)
//   node tests/scripts/ws-cell-checks.cjs --self-test              # planted pages, each rule must fire / stay quiet
//   node tests/scripts/ws-cell-checks.cjs --lone-page-probe "cat:skill role SIZE" [--ruled capacity.json]   # LONE-PAGE ruling probe
// MQ_ROOT=<tree> serves another checkout (ws-backtest commit-pair rows); the card plan is read from that tree.
// Last line `ws-cell-checks: OK (...)` / `FAIL - n finding(s) ...`; exit 1 on FAIL (--report-only: 0).
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const H = require('../lib/ws-harness.cjs');
const { cellChecksInPage, sizeSFindings } = require('../lib/ws-cell-checks.cjs');
const { wordsChecksInPage } = require('../lib/ws-words-cells.cjs');

const argv = process.argv.slice(2);
const arg = (k, d) => { const i = argv.indexOf('--' + k); return i > -1 ? argv[i + 1] : d; };
const has = (k) => argv.includes('--' + k);
const ROOT = H.ROOT;
const list = (v) => String(v || '').split(',').map((s) => s.trim()).filter(Boolean);
const RULES = list(arg('rules', 'OVERFLOW,TAGINK,KEYJOIN,SIZE-S,PUPILTAG,SIGNMATCH,EA-ROWX,EA-PAD,RI-DISTINCT,KEYFIT,LONE-PAGE,ABTAG,TITLE-RANGE,SENTENCE-FRAME,SM-STATE-PARITY,WAYS-GAP'));
// SM-STATE-PARITY (lf-ops critic cbt r3 m3, P-1): a Scripted Model draws as many states (.mq-smstate) at L as at M, for the same
// skill, options and seed - count_by_tables at L merged steps 2 and 3 into one state (3 at L, 4 at M) to save a page.
// SENTENCE-FRAME (lf-ops critic cbt r3 m2): an instruction that says "Finish the sentence" needs a sentence frame on the page - a
// frame (.mq-frame) that is not a list of write lines (.mq-framelist, "Answer: __, __, __"). The count_by_tables True or False?
// page said "Finish the sentence." over "Answer:" lines only.
// TITLE-RANGE (lf-ops critic cbt r3 m1): an "I Can count ... by As to Bs" / "by As, Bs and Cs" title names exactly the steps the
// page PRINTS (its count rows' step tabs, data-ws-steptab): a range's ends are the min / max step printed, a list is the set
// printed. The Opener dealt 2s to 5s at M (2s to 4s at L) under "I Can count by 2s to 7s", and the key copied it. Pages with
// no step tab, or a title naming no "by Ns", are not judged; nor is the lesson, whose I Can is the lesson's goal over its
// several parts (the anchor chart names every table; the practice rows are a sample). The key's title is held to the pupil page's tabs too.
// --h13-abs (OPT-IN; critic lf-placevalue r2 N6, lead ruling D1): H13-ABS counts too, measured on every OPTION-VALUE page
// (--card-opts; --h13-abs-all: every page); --rule-skills a:b,c:d limits it to those skills (ws-precritic opt-in-rules.json)
const H13ABS = has('h13-abs') || has('h13-abs-all');
if (H13ABS && !RULES.includes('H13-ABS')) RULES.push('H13-ABS');
const RULE_SKILLS = list(arg('rule-skills', ''));
const h13On = (j) => H13ABS && (has('h13-abs-all') || !!j.variant) && (!RULE_SKILLS.length || RULE_SKILLS.includes(j.k));
// TITLE and LESSON-OPT (lf-ops critic r1 check 7) are OPT-IN: --rules ...,TITLE,LESSON-OPT (opt-in-rules.json lane lf-ops-props)
// --words-rules (OPT-IN; critic lf-placevalue nwf r1 N2 / N4 / N5 / N7 / N8, lead ruling D1): the number-name cell's checks
// (tests/lib/ws-words-cells.cjs: CLAIM-INK, MODEL-ANSWER, WORDS-TEXT, WORDS-BREAK, ROW-SLOT-Y), judged on --rule-skills
const WORDS_RULES = ['CLAIM-INK', 'MODEL-ANSWER', 'WORDS-TEXT', 'WORDS-BREAK', 'ROW-SLOT-Y'];
// (an explicit --rules list stays the list: a backtest row proves one rule alone)
if (has('words-rules') && !arg('rules', null)) for (const r of WORDS_RULES) if (!RULES.includes(r)) RULES.push(r);
const wordsOn = (j) => has('words-rules') && (!RULE_SKILLS.length || RULE_SKILLS.includes(j.k));
const SIZES = list(arg('size', 'M,L')); // owner 2026-11-13: sizes M and L (S dropped; an explicit S still runs)
// the titles a signed card decided ({skill, opts, iCan, source}); the TITLE rule holds the page to them
const DECIDED = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'tests', 'fixtures', 'precritic', 'card-titles.json'), 'utf8')).titles || []; } catch (e) { try { return JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'fixtures', 'precritic', 'card-titles.json'), 'utf8')).titles || []; } catch (e2) { return []; } } })();
const OPT_ROLES = list(arg('opt-roles', 'lesson,independent,guided,test,review'));
const hash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const optsKey = (o) => (o ? JSON.stringify(o) : '');

// LONE-PAGE ruled capacities (lead 2026-11-13, r9): a page the lead ruled to hold fewer (design/audit/baselines/capacity.json
// `ruled`, key "cat:skill role SIZE") passes LONE-PAGE with a note when it prints at least its ruled count; every other lone page
// still fails. --ruled <file> reads another table (the backtest's fixtures).
const RULED_FILE = path.resolve(arg('ruled', path.join(__dirname, '..', '..', 'design', 'audit', 'baselines', 'capacity.json')));
let RULED = {};
try { RULED = JSON.parse(fs.readFileSync(RULED_FILE, 'utf8')).ruled || {}; } catch (e) { RULED = {}; }
const ruledNotes = [];
/** The LONE-PAGE finding of a page printing `perPage` where its role holds `ceiling` ([] when none, or when ruled). */
function lonePage(key, perPage, ceiling) {
    if (!(Number(perPage) === 1 && Number(ceiling) >= 2)) return [];
    const r = key && RULED[key];
    if (r && Number(perPage) >= Number(r.items)) { ruledNotes.push(`${key}: ${perPage} item(s) a page, ruled ${r.items} (${r.reason})`); return []; }
    return [{ rule: 'LONE-PAGE', msg: `one item a page where the role holds ${ceiling} (H5)` }];
}

/** TITLE-RANGE: the steps an I Can title names ({kind: 'range', lo, hi} | {kind: 'list', set}) or null. */
const TITLE_RANGE_SKIP = new Set(['lesson', 'detailed-lesson']);
/** SENTENCE-FRAME: `info` = {finish: the page says "Finish the sentence", frames: sentence frames, lists: list frames}. */
function sentenceFrameFindings(info) {
    if (!info || !info.finish || info.frames > 0) return [];
    return [{ rule: 'SENTENCE-FRAME', msg: `the instruction says "Finish the sentence" but the page has no sentence frame (${info.lists} list frame(s) "Answer: __, __") (critic cbt r3 m2)` }];
}
/** SM-STATE-PARITY over the runs: a scripted-model page's state count at L equals the count at M (same skill and options). */
function smStateParity(runs) {
    const out = [];
    for (const l of runs.filter((r) => r.role === 'scripted-model' && r.size === 'L' && Number.isFinite(r.smStates))) {
        const mm = runs.find((r) => r.role === 'scripted-model' && r.size === 'M' && r.skill === l.skill && r.optsKey === l.optsKey && Number.isFinite(r.smStates));
        if (mm && mm.smStates > 0 && l.smStates !== mm.smStates) out.push({ rule: 'SM-STATE-PARITY', msg: `${l.skill} scripted-model${l.optsKey ? ' ' + l.optsKey : ''}: ${l.smStates} state(s) at L against ${mm.smStates} at M - a step merged or dropped at one size (P-1; critic cbt r3 m3)` });
    }
    return out;
}
function titleSteps(title) {
    const t = String(title || '').replace(/\u2013/g, '-');
    if (!/^I Can\b/i.test(t)) return null;
    const m = t.match(/\bby ((?:\d[\d,]*s(?:, | and | to )?)+)/i);
    if (!m) return null;
    const nums = (m[1].match(/\d[\d,]*(?=s)/g) || []).map((x) => Number(x.replace(/,/g, '')));
    if (!nums.length) return null;
    return / to \d/.test(m[1]) && nums.length === 2 ? { kind: 'range', lo: nums[0], hi: nums[1] } : { kind: 'list', set: nums };
}
/** TITLE-RANGE findings for a page titled `title` whose count rows print the step tabs `tabs` (strings: "7", "+7", "-7"). */
function titleRangeFindings(title, tabs) {
    const want = titleSteps(title);
    const got = [...new Set((tabs || []).map((x) => Number(String(x).replace(/[^\d]/g, ''))).filter((v) => v > 0))].sort((a, b) => a - b);
    if (!want || !got.length) return [];
    const lo = got[0], hi = got[got.length - 1];
    if (want.kind === 'range' ? (want.lo !== lo || want.hi !== hi) : (want.set.slice().sort((a, b) => a - b).join() !== got.join()))
        return [{ rule: 'TITLE-RANGE', msg: `the title "${title}" names ${want.kind === 'range' ? `${want.lo}s to ${want.hi}s` : want.set.map((v) => v + 's').join(', ')}, but the page prints the steps ${got.join(', ')} (critic cbt r3 m1)` }];
    return [];
}
async function checkDoc(sheet, html, ctx) {
    await sheet.setContent(html, { waitUntil: 'load', timeout: 60000 });
    await sheet.waitForFunction(() => document.documentElement.getAttribute('data-ws-fonts') === 'ready', { timeout: 15000 }).catch(() => {});
    await sheet.evaluate(() => document.fonts && document.fonts.ready);
    const r = await sheet.evaluate(cellChecksInPage, ctx);
    if (ctx.words) r.findings = r.findings.concat(await sheet.evaluate(wordsChecksInPage, { role: ctx.role, key: ctx.key }));
    return r;
}

function selfTest() {
    // planted documents: a fixture page each rule must fire on, and a control it must stay quiet on
    const page = (cells) => `<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0}.ws-page{width:210mm;height:297mm;overflow:hidden;position:relative}.ws-body{height:270mm}.c{display:flex;flex-direction:column;border:1pt solid #000;box-sizing:border-box;position:relative}.b{display:inline-block;border:0.75pt solid #000;height:9mm;box-sizing:border-box;font:20pt sans-serif;text-align:center}.ws-tab{position:absolute;left:0;top:0;width:6mm;height:6mm}</style></head><body><div class="ws-page"><div class="ws-body">${cells}</div></div></body></html>`;
    const dots = '<svg width="30mm" height="20mm" viewBox="0 0 30 20"><circle cx="5" cy="5" r="2" fill="#000"/><circle cx="25" cy="15" r="2" fill="#000"/></svg>';
    const cell = ({ t = 'arrays', h = 60, gapMm = 2, w = 15, val = '', tag = '', width = 90 } = {}) => `<div class="c" data-ws-cell="${t}" style="height:${h}mm;width:${width}mm"><span class="ws-tab" data-ws-label="tab">1</span>${dots}<div style="height:${gapMm}mm"></div><div><span class="b" data-ws-slot="a" ${tag ? 'data-ws-tagged="1" ' : ''}style="width:${w}mm;position:relative">${tag ? `<i class="mq-slottag" style="position:absolute;left:0.5mm;top:0.5mm;font:bold 14pt sans-serif">${tag}</i>` : ''}${val}</span></div></div>`;
    return [
        { name: 'tag over the grey answer (TAGINK)', html: page(cell({ h: 36, val: '<span style="color:#888">10</span>', tag: 'A', w: 15 })), want: 'TAGINK' },
        { name: 'tag outside the box (TAGINK control)', html: page(cell({ h: 36, val: '<span style="color:#888;padding-left:8mm">10</span>', tag: 'A', w: 22 })), want: null, rules: ['TAGINK'] },
        { name: 'two answers in one key slot (KEYJOIN)', html: page(cell({ h: 36, val: '15, 15' })), want: 'KEYJOIN', key: true },
        { name: 'a redraw zone printing a list (KEYJOIN open-zone control)', html: page(cell({ h: 36, val: '' }).replace('</div></div>', '<span data-ws-slot="ea-draw" data-ws-shape="open">12, 15, 18</span></div></div>')), want: null, key: true, rules: ['KEYJOIN'] },
        { name: 'grey pupil work with no label (PUPILTAG)', html: page(cell({ h: 36, val: '' }).replace('</div></div>', '<span class="mq-pupil" style="color:#949494">48</span></div></div>')), want: 'PUPILTAG' },
        { name: 'grey pupil work under "Sam wrote:" (PUPILTAG control)', html: page(cell({ h: 36, val: '' }).replace('</div></div>', '<div style="position:relative"><span class="mq-pupiltag" style="display:block;font:10pt sans-serif;line-height:1">Sam wrote:</span><span class="mq-pupil" style="display:block;margin-top:2mm;font:20pt sans-serif;line-height:1;color:#949494">48</span></div></div></div>')), want: null, rules: ['PUPILTAG'] },
        { name: 'a "Sam wrote:" label 20 mm over its work (PUPILTAG distance)', html: page(cell({ h: 60, val: '' }).replace('</div></div>', '<div><span class="mq-pupiltag" style="display:block">Sam wrote:</span><span class="mq-pupil" style="display:block;margin-top:20mm;color:#949494">48</span></div></div></div>')), want: 'PUPILTAG' },
        { name: 'an added answer under the minus sign (SIGNMATCH)', html: page(cell({ h: 36, val: '' }).replace('</div></div>', '<div class="mq-abbox">11 − 2 = 13</div></div></div>')), want: 'SIGNMATCH', role: 'reason-it' },
        { name: 'Reason It panels A and B show the same work (RI-DISTINCT)', html: page(cell({ h: 36, val: '' }).replace('</div></div>', '<div class="mq-abbox"><span class="mq-abtag">A</span>85 - 56 = 29</div><div class="mq-abbox"><span class="mq-abtag">B</span>85 - 56 = 29</div></div></div>')), want: 'RI-DISTINCT', role: 'reason-it' },
        { name: 'a Reason It tag on the first term (ABTAG)', html: page(cell({ h: 36, val: '' }).replace('</div></div>', '<div class="mq-abbox" style="position:relative;padding:0"><span class="mq-abtag" style="position:absolute;left:0;top:0;width:8mm;height:8mm">A</span><span style="display:inline-block;margin-left:5mm;border:1px solid #000;width:10mm">9</span></div><div class="mq-abbox">x</div></div></div>')), want: 'ABTAG', role: 'reason-it' },
        { name: 'a Reason It tag clear of the work (ABTAG control)', html: page(cell({ h: 36, val: '' }).replace('</div></div>', '<div class="mq-abbox" style="position:relative;padding:0"><span class="mq-abtag" style="position:absolute;left:0;top:0;width:8mm;height:8mm">A</span><span style="display:inline-block;margin-left:12mm;border:1px solid #000;width:10mm">9</span></div><div class="mq-abbox">y</div></div></div>')), want: null, role: 'reason-it', rules: ['ABTAG'] },
        { name: 'Reason It panels differ (RI-DISTINCT control)', html: page(cell({ h: 36, val: '' }).replace('</div></div>', '<div class="mq-abbox"><span class="mq-abtag">A</span>85 - 56 = 29</div><div class="mq-abbox"><span class="mq-abtag">B</span>85 - 56 = 39</div></div></div>')), want: null, role: 'reason-it', rules: ['RI-DISTINCT'] },
        { name: 'a miscount under its own sign (SIGNMATCH control)', html: page(cell({ h: 36, val: '' }).replace('</div></div>', '<div class="mq-abbox">11 − 2 = 8</div></div></div>')), want: null, role: 'reason-it', rules: ['SIGNMATCH'] },
        { name: 'a key word past its line (KEYFIT)', html: page(cell({ h: 36, val: '' }).replace('</div></div>', '<span data-ws-slot="x" class="ws-line" style="display:inline-block;width:8mm;white-space:nowrap;overflow:visible">hundreds</span></div></div>')), want: 'KEYFIT', key: true },
        { name: 'a key word on its line (KEYFIT control)', html: page(cell({ h: 36, val: '' }).replace('</div></div>', '<span data-ws-slot="x" class="ws-line" style="display:inline-block;width:40mm;white-space:nowrap">hundreds</span></div></div>')), want: null, key: true, rules: ['KEYFIT'] },
        ...[4, 24].map((gap) => ({ name: `two ways ${gap} px apart (WAYS-GAP${gap > 9 ? ' control' : ''})`, want: gap > 9 ? null : 'WAYS-GAP', rules: ['WAYS-GAP'],
            html: page(`<div data-ws-chain="both">${[0, gap].map((g) => `<div class="ws-mt-chain" style="margin-top:${g}px">${'<div class="ws-mt-expr" style="height:40px">2</div>'.repeat(3)}</div>`).join('')}</div>`) })),
        { name: 'one answer a key slot (KEYJOIN control)', html: page(cell({ h: 36, val: '15' })), want: null, key: true, rules: ['KEYJOIN'] },
        // (cell 60 mm: dots 20 mm + gap 2 + slot 9 = 31 mm of ink, a 29 mm band >= 0.30 x 60 = 18 mm; the 36 mm control: 5 mm < 10.8 mm)
        { name: 'empty band under the lowest ink (H13-ABS, opt-in)', html: page(cell({ h: 60, val: '7' })), want: 'H13-ABS', h13abs: true },
        { name: 'a row sized to its ink (H13-ABS control)', html: page(cell({ h: 36, val: '7' })), want: null, h13abs: true, rules: ['H13-ABS'] },
        { name: 'the 60 mm cell with the rule off (H13-ABS opt-in control)', html: page(cell({ h: 60, val: '7' })), want: null, rules: ['H13-ABS'] },
        { name: 'off the page (OVERFLOW)', html: page(`<div class="c" data-ws-cell="arrays" style="height:30mm;width:90mm;margin-left:-20mm">${dots}</div>`), want: 'OVERFLOW' },
    ];
}

(async () => {
    // --fixture f.html [--fixture-role r] [--fixture-key] [--rules R,..]: the checks on ONE saved page (ws-backtest fixture rows - a
    // finding with no failing commit, e.g. RI-DISTINCT / ABTAG); `ws-cell-checks: OK` / `FAIL - n finding(s)`
    if (arg('fixture', null)) {
        const app = await H.open({});
        const sheet = await app.browser.newPage();
        await sheet.setViewport({ width: 900, height: 1200 });
        const html = fs.readFileSync(path.resolve(arg('fixture')), 'utf8');
        await sheet.setContent(html, { waitUntil: 'load' });
        const r = await sheet.evaluate(cellChecksInPage, { role: arg('fixture-role', ''), key: has('fixture-key'), h13abs: false });
        const got = [...(r.problems.length ? r.problems.map((m) => ({ rule: 'OVERFLOW', msg: m })) : []), ...r.findings].filter((f) => RULES.includes(f.rule));
        for (const f of got) console.log(`  FAIL ${f.rule} ${f.msg}`);
        console.log(got.length ? `ws-cell-checks: FAIL - ${got.length} finding(s) on the fixture` : 'ws-cell-checks: OK (fixture, no finding)');
        await app.close();
        process.exit(got.length ? 1 : 0);
    }
    // --lone-page-probe "cat:skill role SIZE" [--ruled f]: LONE-PAGE on a planted one-item page of a role that holds 3 (no browser;
    // the backtest's proof that a ruled page passes and an unruled one still fails)
    if (arg('lone-page-probe', null)) {
        const f = lonePage(arg('lone-page-probe'), 1, 3);
        for (const n of ruledNotes) console.log(`  ruled ${n}`);
        for (const x of f) console.log(`  FAIL ${x.rule} ${arg('lone-page-probe')}: ${x.msg}`);
        console.log(f.length ? `ws-cell-checks: FAIL - ${f.length} finding(s) (LONE-PAGE probe)` : 'ws-cell-checks: OK (LONE-PAGE probe)');
        process.exit(f.length ? 1 : 0);
    }
    if (has('self-test')) {
        const app = await H.open({});
        const sheet = await app.browser.newPage();
        await sheet.setViewport({ width: 900, height: 1200 });
        let bad = 0;
        for (const t of selfTest()) {
            await sheet.setContent(t.html, { waitUntil: 'load' });
            const r = await sheet.evaluate(cellChecksInPage, { role: t.role || '', key: !!t.key, h13abs: !!t.h13abs });
            const got = [...new Set([...(r.problems.length ? ['OVERFLOW'] : []), ...r.findings.map((f) => f.rule)])];
            const scoped = t.rules ? got.filter((g) => t.rules.includes(g)) : got;
            const ok = t.want ? got.includes(t.want) : scoped.length === 0;
            if (!ok) bad++;
            console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${t.name}: ${got.join(', ') || '-'}${ok ? '' : ` (want ${t.want || 'none'})`}`);
        }
        const sz = sizeSFindings([{ skill: 'k', role: 'independent', size: 'S', perPage: 6, cols: 2, optsKey: '', cells: [{ tmpl: 'arrays', inkH: 30 }] }, { skill: 'k', role: 'independent', size: 'M', perPage: 6, cols: 2, optsKey: '', cells: [{ tmpl: 'arrays', inkH: 40 }] }]);
        const sz0 = sizeSFindings([{ skill: 'k', role: 'independent', size: 'S', perPage: 9, cols: 3, optsKey: '', cells: [{ tmpl: 'arrays', inkH: 30 }] }, { skill: 'k', role: 'independent', size: 'M', perPage: 6, cols: 2, optsKey: '', cells: [{ tmpl: 'arrays', inkH: 40 }] }]);
        const trCases = [['I Can count by 2s to 7s', ['2', '3', '4', '5'], 1], ['I Can count by 2s to 5s', ['2', '3', '4', '5'], 0],
            ['I Can count by 3s, 4s and 6s', ['3', '4', '6'], 0], ['I Can count by 3s, 4s and 6s', ['3', '4'], 1], ['I Can count back by 7s', ['−7'], 0],
            ['I Can count by 5s', ['10'], 1], ['I Can count by 2s to 12s', [], 0], ['Pre-skill check: counting', ['2', '9'], 0]];
        const sfCases = [[{ finish: true, frames: 0, lists: 4 }, 1], [{ finish: true, frames: 2, lists: 2 }, 0], [{ finish: false, frames: 0, lists: 4 }, 0]];
        const sfBad = sfCases.filter(([c, n]) => sentenceFrameFindings(c).length !== n);
        if (sfBad.length) bad++;
        console.log(`  ${sfBad.length ? 'FAIL' : 'ok  '} SENTENCE-FRAME: ${sfCases.length} cases`);
        const spBad = [[[{ role: 'scripted-model', size: 'M', skill: 'k', optsKey: '', smStates: 4 }, { role: 'scripted-model', size: 'L', skill: 'k', optsKey: '', smStates: 3 }], 1],
            [[{ role: 'scripted-model', size: 'M', skill: 'k', optsKey: '', smStates: 4 }, { role: 'scripted-model', size: 'L', skill: 'k', optsKey: '', smStates: 4 }], 0],
            [[{ role: 'scripted-model', size: 'L', skill: 'k', optsKey: '', smStates: 3 }], 0]].filter(([r, n]) => smStateParity(r).length !== n);
        if (spBad.length) bad++;
        console.log(`  ${spBad.length ? 'FAIL' : 'ok  '} SM-STATE-PARITY: 3 cases`);
        const trBad = trCases.filter(([t, tabs, n]) => titleRangeFindings(t, tabs).length !== n);
        if (trBad.length) bad++;
        console.log(`  ${trBad.length ? 'FAIL' : 'ok  '} TITLE-RANGE: ${trCases.length} titles against printed step tabs${trBad.length ? ` (wrong: ${trBad.map((c) => c[0]).join('; ')})` : ''}`);
        const szOk = sz.length === 1 && sz0.length === 0;
        if (!szOk) bad++;
        console.log(`  ${szOk ? 'ok  ' : 'FAIL'} S = M with smaller drawings (SIZE-S) and its control`);
        await app.close();
        console.log(bad ? `ws-cell-checks --self-test: FAIL (${bad})` : 'ws-cell-checks --self-test: OK');
        process.exit(bad ? 1 : 0);
    }
    const skills = list(arg('skills', arg('skill', '')));
    if (!skills.length) { console.log('usage: ws-cell-checks.cjs --skills cat:skill[,..] (--card [--card-opts] | --roles r1,r2) [--size S,M,L] [--opts json] | --self-test'); console.log('ws-cell-checks: FAIL (usage)'); process.exit(2); }
    // the jobs: [skill, role, size, opts]
    const jobs = [];
    const notes = [];
    let plans = [];
    if (has('card')) {
        const r = spawnSync(process.execPath, [path.join(__dirname, '..', 'lib', 'ws-card-plan.mjs'), '--root', ROOT, '--skill', skills.join(',')], { encoding: 'utf8' });
        try { plans = JSON.parse(String(r.stdout).trim().split('\n').pop()); } catch (e) { console.log(`ws-cell-checks: FAIL - cannot read the card plan: ${(r.stderr || '').slice(0, 300)}`); process.exit(2); }
    }
    const baseOpts = arg('opts', null) ? JSON.parse(arg('opts')) : null;
    for (const k of skills) {
        const plan = plans.find((p) => p.skill === k);
        if (has('card') && (!plan || !plan.cards.length)) { notes.push(`${k}: no signed card lists it (--card): roles from --roles`); }
        const roles = plan && plan.cards.length ? plan.roles : list(arg('roles', 'independent'));
        for (const role of roles) for (const size of SIZES) jobs.push({ k, role, size, opts: baseOpts });
        // (`--variant id=value`: only that card option value - a backtest row proves one value's pages on precritic's own plan)
        const vOnly = arg('variant', null);
        const vKeep = (v) => !vOnly || `${v.option}=${v.value}` === vOnly;
        if (plan && has('card-opts')) for (const v of plan.variants.filter(vKeep)) for (const role of OPT_ROLES.filter((r) => roles.includes(r))) for (const size of SIZES) jobs.push({ k, role, size, opts: Object.assign({}, baseOpts || {}, v.opts), variant: true });
    }
    console.log(`ws-cell-checks: ${jobs.length} page(s) - ${skills.join(', ')}${has('card') ? ' (card plan' + (has('card-opts') ? ' + option values' : '') + ')' : ''}`);
    for (const n of notes) console.log(`  note ${n}`);
    const app = await H.open({});
    const page = app.page;
    const sheet = await app.browser.newPage();
    await sheet.setViewport({ width: 900, height: 1200 });
    await sheet.goto(page.url(), { waitUntil: 'domcontentloaded' });
    const findings = [];
    const runs = [];
    const lessons = [];
    const t0 = Date.now();
    for (const j of jobs) {
        const [cat, id] = j.k.split(':');
        const seed = hash(`${cat}__${id}:${j.role}`) % 1000000;   // ws-grade-render's seed: the critic's pages
        const built = await page.evaluate(async ({ cat, id, role, size, seed, opts }) => {
            try {
                const r = await window.buildSheet({ role, sections: [{ skills: [Object.assign({ categoryId: cat, skillId: id }, opts ? { opts } : {})], columns: 'auto' }], size, look: 'auto', paper: 'A4', seed, form: 'A', key: true, anchors: 'off' });
                const f = Array.isArray(r.fits) ? r.fits[0] : (r.fits && r.fits.sections ? r.fits.sections[0] : r.fits);
                // TITLE (check 7): the provider's own I Can line for THESE options - the print path must print it
                let want = '';
                try { const pr = await import('./js/modules/sheet/roles/practice.js'); want = pr.skillWords({ categoryId: cat, skillId: id, opts: opts || undefined }).iCan; } catch (e) { want = ''; }
                const rule = (() => { const d = document.createElement('div'); d.innerHTML = r.pupilHtml; const el = d.querySelector('.mq-cchant span, .mq-lstripchant span, .mq-lchant'); return el ? el.textContent.trim() : ''; })();
                const tabs = (() => { const d = document.createElement('div'); d.innerHTML = r.pupilHtml; return [...d.querySelectorAll('[data-ws-steptab]')].map((e) => e.getAttribute('data-ws-steptab')); })();
                const keyTitle = (() => { const d = document.createElement('div'); d.innerHTML = r.keyHtml || ''; const el = d.querySelector('.mq-ican, [data-ws-title], h1'); return el ? el.textContent.trim() : ''; })();
                const sent = (() => { const d = document.createElement('div'); d.innerHTML = r.pupilHtml; return { finish: /Finish the sentence/i.test(d.textContent || ''), frames: d.querySelectorAll('.mq-frame:not(.mq-framelist)').length, lists: d.querySelectorAll('.mq-framelist').length }; })();
                const smStates = role === 'scripted-model' ? (() => { const d = document.createElement('div'); d.innerHTML = r.pupilHtml; return d.querySelectorAll('.mq-smstate').length; })() : null;
                return { smStates, sent, tabs, keyTitle, want, rule, pupil: window.sheetDocument(r.pupilHtml, r.title || 't', { paper: 'A4' }), key: window.sheetDocument(r.keyHtml, 'key', { paper: 'A4' }), title: r.title, perPage: f && f.perPage, ceiling: f && f.ceiling, count: f && f.count, cols: f && f.cols, pages: r.pageCount };
            } catch (e) { return e && e.unsupported ? { unsupported: e.message } : { error: String((e && e.stack) || e).slice(0, 300) }; }
        }, { cat, id, role: j.role, size: j.size, seed, opts: j.opts });
        const tag = `${j.k} ${j.role} ${j.size}${j.opts ? ' ' + optsKey(j.opts) : ''}`;
        if (built.unsupported) { console.log(`  n/a  ${tag}: ${built.unsupported.slice(0, 100)}`); continue; }
        if (built.error) { findings.push({ rule: 'ERROR', msg: `${tag}: ${built.error}` }); continue; }
        // TITLE (check 7, D-MP-8, D-CB-2): the page prints the provider's title for its options, a title a signed card
        // decided (tests/fixtures/precritic/card-titles.json) exactly, and never an option value ("(15 jumps)")
        if (RULES.includes('TITLE')) {
            const got = String(built.title || '').replace(/^(Test [AB]|More Practice [A-J]|Reason It|Review|Guided Practice)[:\s-]*/i, '');
            const dec = DECIDED.find((d) => d.skill === j.k && optsKey(d.opts || null) === optsKey(j.opts));
            if (/^I Can /.test(built.title || '') && built.want && built.title !== built.want && !(dec && built.title === dec.iCan)) findings.push({ rule: 'TITLE', msg: `${tag}: the page is titled "${built.title}" but the skill's strings for these options say "${built.want}": the title follows the options dealt (VQ-9, H17)` });
            if (dec && /^I Can /.test(built.title || '') && built.title !== dec.iCan) findings.push({ rule: 'TITLE', msg: `${tag}: the page is titled "${built.title}"; ${dec.source} decided "${dec.iCan}"` });
            if (/\(\d+ jumps\)|\(\w+=/.test(got)) findings.push({ rule: 'TITLE', msg: `${tag}: an option value in the title "${built.title}" (H17)` });
        }
        if (j.role === 'lesson') lessons.push({ k: j.k, size: j.size, opts: j.opts, want: built.want, rule: built.rule });
        const p = await checkDoc(sheet, built.pupil, { role: j.role, key: false, h13abs: h13On(j), words: wordsOn(j) });
        const kk = await checkDoc(sheet, built.key, { role: j.role, key: true, words: wordsOn(j) });
        const here = [
            ...p.problems.map((m) => ({ rule: 'OVERFLOW', msg: `pupil ${m}` })), ...kk.problems.map((m) => ({ rule: 'OVERFLOW', msg: `key ${m}` })),
            ...p.findings, ...kk.findings,
            // LONE-PAGE (critic r6c / r6d D1, H5): a page that holds ONE item where its role's ceiling is 2 or more and 2 or more were
            // dealt - a Grade 2 story printed one a sheet; content never shrinks, so the LAYOUT must fit them (ws-capacity-pin reads
            // only the passed skills)
            ...lonePage(j.opts ? '' : `${j.k} ${j.role} ${j.size}`, built.perPage, built.ceiling),
            ...sentenceFrameFindings(built.sent),
            ...(TITLE_RANGE_SKIP.has(j.role) ? [] : titleRangeFindings(built.title, built.tabs)),
            ...(!TITLE_RANGE_SKIP.has(j.role) && built.keyTitle && built.keyTitle !== built.title && /^I Can /.test(built.keyTitle) ? titleRangeFindings(built.keyTitle, built.tabs).map((f) => Object.assign({}, f, { msg: `key ${f.msg}` })) : []),
        ].filter((f) => RULES.includes(f.rule)).map((f) => Object.assign({}, f, { msg: `${tag}: ${f.msg}` }));
        findings.push(...here);
        runs.push({ smStates: built.smStates, skill: j.k, role: j.role, size: j.size, optsKey: optsKey(j.opts), perPage: built.perPage, cols: built.cols, cells: p.cells });
        console.log(`  ${here.length ? 'FAIL' : 'ok  '} ${tag}: ${built.pages}p ${built.cols}x? per ${built.perPage}${here.length ? ` - ${[...new Set(here.map((f) => f.rule))].join(', ')} (${here.length})` : ''}`);
    }
    if (RULES.includes('SIZE-S')) findings.push(...sizeSFindings(runs));
    if (RULES.includes('SM-STATE-PARITY')) findings.push(...smStateParity(runs));
    // LESSON-OPT (check 7 + speed-up 5): a lesson printed for an option value whose title differs from the default's
    // (another property, another kind) carries its own Rule - never the default lesson's (D-MP-7 / D-MP-8)
    if (RULES.includes('LESSON-OPT')) {
        for (const l of lessons.filter((x) => x.opts)) {
            const d = lessons.find((x) => x.k === l.k && x.size === l.size && !x.opts);
            if (d && l.want && d.want && l.want !== d.want && l.rule && l.rule === d.rule) findings.push({ rule: 'LESSON-OPT', msg: `${l.k} lesson ${l.size} ${optsKey(l.opts)}: titled "${l.want}" but its Rule is the default lesson's ("${l.rule}"): no lesson data for this option value (lessons/prereqs.js byOption)` });
        }
    }
    await app.close();
    const by = {};
    for (const f of findings) by[f.rule] = (by[f.rule] || 0) + 1;
    for (const n of ruledNotes) console.log(`  ruled ${n}`);
    for (const f of findings.slice(0, Number(arg('show', 60)))) console.log(`  FAIL ${f.rule} ${f.msg}`);
    const secs = Math.round((Date.now() - t0) / 1000);
    if (findings.length) console.log(`ws-cell-checks: FAIL - ${findings.length} finding(s) (${Object.entries(by).map(([k, v]) => `${k} ${v}`).join(', ')}) on ${runs.length} page(s), ${secs}s`);
    else console.log(`ws-cell-checks: OK (${runs.length} page(s), no finding; ${secs}s)`);
    process.exit(findings.length && !has('report-only') ? 1 : 0);
})().catch((e) => { console.error(e); console.log('ws-cell-checks: FAIL - ' + e.message); process.exit(1); });
