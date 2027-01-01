#!/usr/bin/env node
// ws-lesson-player — the lesson player's gate (design/cards/lesson-player/lesson-player.md D10; lane lf-hosts, slice 1:
// I do on the board, the part bar jumping, D11 built in). Modes (default: every slice-1 mode):
//
//   --unit       node: PLAYER_PARTS order, parseLaunch / launchSearch round-trip for every part id, planLesson is the
//                same twice for every library lesson x 2 seeds, I do steps == the provider's workedSteps (M-LP1: never
//                invented), the Say line holds only the example's numbers (P-17); browser: SEED PARITY - the player's I do
//                example == the printed anchor chart's example for the same seed (buildSheet, the lesson print screen's
//                request AND the White Rose screen's skill-keyed request), M-LP2
//   --render     every width (tests/lib/ws-screen-widths.cjs + 1920 for the board) x every I do step: no horizontal scroll,
//                board controls >= 64 px (every pill and button), cell ink only #000 / #fff / #949494, Andika in the cell,
//                no emoji anywhere in the player, H13 (no empty band >= 30 % in the cell, read on its ink primitives; the
//                Steps column sized to its content: no empty band under its last row), digit floor (>= the host's SP floor
//                and >= 80 % of the board target 104 px x scale)
//   --reveal     n Next presses = n distinct cell states; each state has grey (newest) ink; Back restores the state before;
//                Right / Space / PageDown next, Left / PageUp back (clicker keys); R reads the step's words (+ the Say line on
//                the last step); the Say band is absent before the last step and == "Say: " + sayLineOf after it; Esc leaves
//   --any-part   PLAYER-ANY-PART: every part id opens directly by URL (?part=) at that part; the part bar jumps to every
//                other part and the URL follows; Next / Back step across parts (a not-yet-built part is navigable)
//   --leave      (critic r1 F1, F6-F8) Leave >= 64 / 48 px on every part stage and on the 'No such lesson' stage (no live
//                pills there), Leave closes as Esc does; the unknown name shown literally; mode=pupil -> Board; the I do tick
//                only after its last step
//   --stage-fill (lf-hosts player critic r2 F1 / F2, root cause under the round cap; lead ruling A22 2026-11-20) - in --render
//                and --reveal, at every width and step: the cell's top == the Steps' top +-4 px (Steps beside the cell) or the
//                cell directly under the chip row +-4 px; < 30 % of the stage (inside its padding) outside the cell and the
//                Steps; .mq-lp-say >= 95 % of the cell's inner width, below the drawing; the Say band's frame and "Say:"
//                label from step 1, its line text only after the last step; digits >= the signed size and <= 1.25 x it; the
//                cell inside the stage on every side; no orphan mode pill on the "No such lesson" screen. ON by default on
//                this tree; a backtest checkout (MQ_ROOT set) runs it only with --stage-fill, so the rows pinned before A22
//                (ink-still, dot-card, stage-h13-digits) keep judging the contract their commits were built to.
//   --hops-below (lf-hosts player critic r3 F1; lead ruling A26 2026-11-20) - in --render, at every width and step: the
//                count-on hops box never sits above the drawing, and where it overlaps the drawing's columns it starts at least
//                0.5 of a digit height below the drawing's foot (the answer row); beside the drawing (no shared column) is fine.
//                ON by default on this tree; a backtest checkout (MQ_ROOT set) runs it only with --hops-below.
//                A26b (lead 2026-11-20): at 820 portrait ONLY, the answer row + the hops' room under it is reserved room (H13:
//                <= 35 % without it, <= 47 % with it, and the last step inks all of it - a check of its own).
//   --slice2     (lane lf-hosts slice 2: Warm-up + We do, both modes) - ON by default on this tree; a backtest checkout (MQ_ROOT
//                set) runs it only with --slice2, so the slice-1 rows keep judging the contract their commits were built to. Adds:
//                --render  Warm-up and We do (every item, every rung) and the I do, in BOARD and PUPIL mode, at every width: the
//                          slice-1 checks (no scroll, cell ink, Andika, emoji, H13, Leave) + stage-fill (cell top level with the Steps /
//                          the stage top, < 30 % of the stage empty, the cell inside the stage), the digit window [signed, 1.25 x]
//                          (board 156 / 104 / 83, pupil the card scale 56 / 48), every button AND answer input >= 64 px (board) /
//                          48 px (pupil)
//                --hints   We do: items open at rungs 1 -> 2 -> 3, a correct Check moves the next item down a rung, a wrong Check
//                          keeps it (P-ON-7), Hint never writes into an input (P-ON-8), live per-digit marks (SP-31), the black ink
//                          never moves between rungs; rung 1 = grey working + the next step's sentence, rung 2 = the sentence,
//                          rung 3 = "What comes next?" + its Steps row highlighted; the board drives the rung with Hint / Next;
//                          Warm-up: Check marks it, a miss shows the "If missed" line; pupil I do reads itself only with sound on (A17)
//                --any-part  Warm-up and We do open as cells by URL in both modes; pupil mode resumes at the last part reached;
//                          You do / Exit ticket stay "coming soon" and navigable
//                --unit    D2: partSeed(S, part, i) = S+100+i / S+200+i / S+300+i / S+900+i; the player's Warm-up and We do items ==
//                          the printed packet's own Warm-up and Guided items for the same seed (buildSheet, P-ON-5)
//   SLICE 2 critic r1 checks (on in --hints / --render on this tree; on a backtest checkout only with their own flag; a flag
//   alone runs that check alone):
//   --column-grade  pupil 820 / 1024 / 1280, every Warm-up and We do item: autofocus on the ONES box (the right-most, SP-32);
//                   a blank Check says "Type your answer first" and grades nothing; the right digit(s) one column to the left
//                   are graded WRONG (per column, never the boxes joined); a wrong digit keeps the We do rung (P-ON-7)
//   --board-ink     board 1920 / 1366 / 1024, every We do item: no black mark moves > 1 px on any rung change (Hint, Show me)
//   --showme        pupil: after two wrong Checks on an item the Hint control reads "Show me" and opens rung 1 (P-ON-7)
//   --rung1-marks   board: every We do item at rung 1 draws the chart's state-1 grey kinds and keeps all that rung 2 drew (the
//                   dot card); nothing else (critic s2 r2 replaced r1 F4: the most-helped rung may not show less help)
//   --feedback      pupil: a wrong Check is told in words with no colour word, with a non-colour mark (a drawn tick / cross)
//                   in the feedback strip; an unused box (blank is right) never carries a cross
//   --warmup-bond   board, every width, every Warm-up item: digits >= the signed size (no "takes the whole stage" pass) and
//                   >= 0.25 of a digit clear under the drawing's lowest ink inside the cell
//   --pupil-fill    pupil 1280 / 1366 / 1920, Warm-up / We do: < 30 % of the room between the top bar and the bottom bar
//                   outside the card (cell, Steps, feedback); digits in [56, 70] px (I do: measured and noted, not judged)
//   --pupil-fill-all pupil at EVERY width (820 / 1024 too) and the I do judged too: Warm-up / We do < 30 % outside the card, I do
//                   < 40 % (its cell is its content's height, as on the board; --render holds the stage to < 30 %); digits at the
//                   board's size at every width
//   --hint-words    pupil and board, We do at every rung: the strip never offers a hint while the Hint button is off (rung 1),
//                   before a Check, after a wrong Check and after Show me; two crossed boxes are told as boxes
//   --slot-frame    an answer input never paints over its slot's rounded frame, and a digit selected for typing over stays
//                   black on white (SP-2)
//   SLICE 2 critic r2 checks:
//   --board-keys    board: after a blank, a wrong and a right Check typed in a box, the clicker's Right still moves on; Answer
//                   clears an earlier verdict and hides again
//   --warmup-live   Warm-up: no mark on a box before Check (SP-31: live marks are for Guided items)
//   --short-window  1366 x 650 (a Chromebook window), both modes: digits >= 85 % of the signed size, the longest wrong-answer
//                   words, every mark and the cell inside the stage, no mark over another box
//   --youdo         a pupil's You do is the practice card with the lesson's six new questions; the board saves nothing (D9)
//   --exit          three new items, no help or mark before the one Check, one "Lesson exit" row, the board saves nothing (D7)
//   --card-in-lesson  the practice card in the lesson (critic s3 r1): marks on their box, Check in sight, the caret never lost
//   --every-lesson  every library lesson at 1366 x 650: every part plays - each item has its inputs, none over a
//                   printed digit, the Steps, cell and strip inside the stage, digits >= 56 px - and the board's
//                   Answer is right on Check (--every-board / --every-pupil: one mode alone)
//   --every-exit    every lesson's Exit ticket typed by a pupil: 2 of 3, kept on Next / Back, no mark before the Check
//   SLICE 2 critic board r2 / pupil r1 checks:
//   --retry         a wrong answer can be put right with ordinary taps and keys: tap the box, or type over it, or Backspace;
//                   changing it clears the verdict; a shown answer can be typed over (board)
//   --help-stays    pupil: Hint keeps the caret; after two wrong Checks Show me is offered in both parts and says something
//                   without writing in a box; the bar never changes height (820 too)
//   --screen-words  no paper verb (BD-11), lesson code or clicker key on a pupil's item; the ones-first cue; the equal-numbers
//                   note only where the numbers are equal; We do Steps of a division lesson carry neither the I do's numbers
//                   nor the answer
//   ON-SCREEN KEYPAD (lead ruling A30: before pupils use pupil mode):
//   --keypad        pupil, Warm-up / We do, every width + 1366 x 650: 0-9 and Delete, each >= 64 px, named, clear of the cell, the
//                   strip, the Steps and the bars; the device's own keyboard stays down; every item answered with taps alone
//                   (touch taps at 820 / 1024), a wrong one put right with Delete, the caret kept in its box; nothing typed after
//                   Right; the keyboard still works. No keypad on the board, in I do or in a part that is not built
//   --keypad-touch  touch as pupils do it (critic keypad r1): two overlapping taps, a hand resting on
//                   the cell and a finger that slides 20 px inside a key all write their digit once; turning the tablet, or Next then
//                   Back, keeps the typing place; Delete empties the answer from any box; Check sits beside Next
//   --exit / --sheet-to-play / packet page ids: later slices (3, 5 / 4) - reported NOT IN THIS SLICE, never passed
//
//   --widths 1280,1920   override the widths (default SCREEN_WIDTHS + 1920)   --shots <dir>  write PNGs (dsf 2)
//   --lesson <id|slug>   default add-within-10 (the slice-1 lesson, D8)
// MQ_ROOT=<checkout> serves and imports another tree (ws-backtest commit-pair rows).
// Prints `ws-lesson-player: OK` / `ws-lesson-player: FAIL`.

import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { existsSync, mkdirSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = process.env.MQ_ROOT ? resolve(process.env.MQ_ROOT) : resolve(HERE, '..', '..');
const H = require(join(HERE, '..', 'lib', 'ws-harness.cjs'));
const SW = require(join(HERE, '..', 'lib', 'ws-screen-widths.cjs'));
const TOOL = 'ws-lesson-player';
const argv = process.argv.slice(2);
const arg = (k, d = null) => { const i = argv.indexOf(k); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
const MODES = ['unit', 'render', 'reveal', 'any-part', 'leave'];
// SLICE 2 (Warm-up + We do, both modes): on by default on this tree; a backtest checkout runs it only with --slice2
const S2 = argv.includes('--slice2') || !process.env.MQ_ROOT;
// SLICE 3 (You do + Exit ticket): on by default on this tree; a backtest checkout runs it only with --slice3
const S3 = argv.includes('--slice3') || !process.env.MQ_ROOT;
// SLICE 4 (every part of every lesson plays): on by default on this tree; a backtest checkout judges it only with --slice4
const S4 = argv.includes('--slice4') || !process.env.MQ_ROOT;
const LATER = Object.assign(S2 ? {} : { hints: 'slice 2 (We do)' }, S3 ? {} : { exit: 'slice 3 (Exit ticket)', youdo: 'slice 3 (You do)' }, { 'sheet-to-play': 'slice 5 (D12 itemsFor)' });
if (S2 && !MODES.includes('hints')) MODES.push('hints');
if (S3) MODES.push('youdo', 'exit');
let modes = MODES.filter((m) => argv.includes(`--${m}`));
const later = Object.keys(LATER).filter((m) => argv.includes(`--${m}`));
// SLICE 2 critic r1 (lf-hosts player s2 critic r1 F1-F7): each check is part of its parent mode on this tree; a backtest
// checkout (MQ_ROOT set) runs one only when its own flag is given; a flag alone runs that check alone.
const R1 = { 'column-grade': 'hints', 'board-ink': 'hints', showme: 'hints', 'rung1-marks': 'hints', feedback: 'hints', 'hint-words': 'hints', 'slot-frame': 'render', 'board-keys': 'hints', 'warmup-live': 'hints', 'short-window': 'render', 'every-lesson': 'any-part', 'every-exit': 'exit', retry: 'hints', 'help-stays': 'hints', 'screen-words': 'hints', 'warmup-bond': 'render', 'pupil-fill': 'render', 'pupil-fill-all': 'render', keypad: 'hints', 'keypad-touch': 'hints', 'card-in-lesson': 'youdo' };
const r1Given = Object.keys(R1).filter((k) => argv.includes(`--${k}`));
if (!modes.length && !later.length && !r1Given.length) modes = MODES.slice();
const r1On = (k) => r1Given.includes(k) || (!process.env.MQ_ROOT && modes.includes(R1[k]));
const LESSON = arg('--lesson', 'add-within-10');
// A22 (lead ruling 2026-11-20): the stage-fill / Say-band contract; see --stage-fill above
const A22 = argv.includes('--stage-fill') || !process.env.MQ_ROOT;
// A26 (lead ruling 2026-11-20): the hops go below the answer row (or beside the drawing), never above it; see --hops-below
const A26 = argv.includes('--hops-below') || !process.env.MQ_ROOT;
// A30-5 (lead ruling 2026-11-21): pupil mode never creates a progress record to store the part reached; on by default on
// this tree, a backtest checkout runs it only with --a30 (so lesson-player-s2-any-part keeps judging deac66eaa's contract)
const A30 = argv.includes('--a30') || !process.env.MQ_ROOT;
const BOARD_W = 1920;
const WIDTHS = SW.widthsArg(process.argv, [...SW.SCREEN_WIDTHS, BOARD_W]);
const HEIGHT = (w) => (w === BOARD_W ? 1080 : SW.heightOf(w));
// The signed cell-digit size per width (card drawing.sizes, D5): board 104 px at 1280 / 1366, x1.5 at 1920; the tablet
// (820 / 1024) board at the player's tablet scale 0.8 (83 px; the card names no tablet figure). Critic r1 F4: >= this.
const DIGIT_TARGET = (w) => (w >= 1600 ? 156 : w >= 1200 ? 104 : 83);
const SHOTS = arg('--shots');
const fails = [];
const notes = [];
const fail = (mode, msg) => { fails.push(`${mode}: ${msg}`); console.log(`  FAIL ${mode}: ${msg}`); };
const ok = (mode, msg) => console.log(`  ok   ${mode}: ${msg}`);

for (const m of later) notes.push(`--${m}: NOT IN SLICE 1 (${LATER[m]}); not run, not passed`);

/* ================================================================ --unit (node half) */
async function unitNode() {
    const planPath = join(ROOT, 'js/modules/lesson-player/plan.js');
    if (!existsSync(planPath)) { fail('unit', 'no js/modules/lesson-player/plan.js (no lesson player in this tree)'); return null; }
    const P = await import(pathToFileURL(planPath).href);
    const L = await import(pathToFileURL(join(ROOT, 'js/modules/lessons/library.js')).href);
    const A = await import(pathToFileURL(join(ROOT, 'js/modules/sheet/anchors.js')).href);
    const ids = P.PLAYER_PARTS.map((p) => p.id).join(',');
    if (ids !== 'warmup,ido,wedo,youdo,exit') fail('unit', `part order ${ids}`); else ok('unit', 'part order Warm-up, I do, We do, You do, Exit ticket');
    for (const part of P.PART_IDS) {
        const l = P.parseLaunch(`?lesson=${LESSON}&part=${part}&s=77&mode=board`);
        const back = P.parseLaunch(P.launchSearch(l));
        if (!l || l.part !== part || l.seed !== 77 || !back || back.part !== part || back.lesson !== l.lesson) fail('unit', `launch ?part=${part} did not round-trip`);
    }
    ok('unit', `every part id parses from ?part= and round-trips (${P.PART_IDS.length})`);
    const def = P.parseLaunch(`?lesson=${LESSON}`);
    if (!def || def.seed !== P.lessonSeedOf(def.lesson) || def.part !== 'ido') fail('unit', 'a bare ?lesson= link does not open I do at the packet seed (D2)');
    let n = 0;
    for (const id of Object.keys(L.LESSONS)) {
        for (const s of [P.lessonSeedOf(id), 12345]) {
            const a = JSON.stringify(P.planLesson(id, { seed: s }));
            const b = JSON.stringify(P.planLesson(id, { seed: s }));
            if (a !== b) fail('unit', `planLesson(${id}, ${s}) differs between two calls`);
            n++;
        }
    }
    ok('unit', `planLesson deterministic for ${n / 2} library lessons x 2 seeds`);
    return { P, L, A };
}

/** I do == the provider's steps; Say only the example's numbers. */
function checkIdo(mods, exampleQ) {
    const { P, L, A } = mods;
    const plan = P.planLesson(LESSON, { example: exampleQ });
    const ido = plan.parts.find((p) => p.part === 'ido');
    const ws = A.workedStepsOf({ q: exampleQ });
    if (!ido || ido.steps.length !== ws.length || ido.steps.some((s, i) => s.words !== ws[i].text)) fail('unit', `I do steps != workedSteps (${ido ? ido.steps.length : 0} vs ${ws.length})`);
    else ok('unit', `I do = ${ws.length} worked steps of ${exampleQ.text} (the provider's own words)`);
    if (ws.length < 2) fail('unit', 'M-LP1: the example has fewer than 2 worked steps');
    const nums = new Set((String(exampleQ.text).match(/\d+/g) || []).concat(String(exampleQ.ans)));
    const sayNums = String(ido.say).match(/\d+/g) || [];
    if (!ido.say) fail('unit', 'no Say line (P-17)');
    else if (sayNums.some((x) => !nums.has(x))) fail('unit', `Say "${ido.say}" has a number not in ${exampleQ.text} = ${exampleQ.ans}`);
    else ok('unit', `Say "${ido.say}" holds only the example's numbers`);
    const data = L.lessonData(LESSON);
    const names = (data.steps || []).map((s) => s.text);
    if (names.length && ido.steps.some((s, i) => names[i] && s.name !== names[i])) fail('unit', 'the Steps strip names differ from the routine steps');
}

/* ================================================================ browser */
async function openPlayer(width, part = 'ido', extra = '', view = {}) {
    const h = await H.open({ viewport: Object.assign({ width, height: HEIGHT(width), deviceScaleFactor: SHOTS ? 2 : 1 }, view), pagePath: `/index.html?lesson=${encodeURIComponent((/&lesson=([^&]+)/.exec(extra) || [])[1] || LESSON)}&part=${part}${/[?&]?mode=/.test(extra) ? '' : '&mode=board'}${extra}`, lock: TOOL });
    try {
        // (fail fast where no player exists - a tree before slice 1 - then give the lesson build its time)
        await H.waitFor(h.page, () => typeof window.openLessonPlayer === 'function' && !!document.getElementById('mqLessonPlayer'), 15000, 'lesson player opened');
        await H.waitFor(h.page, () => window.lessonPlayerState && !window.lessonPlayerState.__mqStub && window.lessonPlayerState().ready, 90000, 'lesson player ready');
    } catch (e) { await h.close(); throw e; }
    await new Promise((r) => setTimeout(r, 150));
    return h;
}
const state = (page) => page.evaluate(() => window.lessonPlayerState());
const press = async (page, key) => { await page.keyboard.press(key); await new Promise((r) => setTimeout(r, 120)); };

async function unitBrowser(mods) {
    let h;
    try { h = await openPlayer(1280); } catch (e) { fail('unit', `the player did not open (${e.message.split('\n')[0]})`); return; }
    try {
        const r = await h.page.evaluate(async (lesson) => {
            const P = await import('/js/modules/lesson-player/plan.js');
            const ps = await import('/js/modules/print-sheet.js');
            const W = await import('/js/modules/wrm-links.js');
            const st = window.lessonPlayerState();
            const id = P.resolveLessonId(lesson);
            const req = P.chartRequest(id, st.seed);
            const a = await ps.buildSheet(req);
            // the White Rose screen's own request (teacher-wrm.js: skill-keyed, its seed and variant)
            const ref = P.planLesson(id).practice;
            const b = await ps.buildSheet({ role: 'lesson', sections: [{ skills: [{ categoryId: ref.categoryId, skillId: ref.skillId, opts: ref.opts || {} }] }], practicePages: 1, mixed: false,
                size: 'M', look: 'auto', paper: 'A4', header: { name: true, date: true, score: true, title: true }, key: { on: true, placement: 'end', style: 'copy' },
                seed: W.wrmLessonSeed({ step: id, key: id }), lessonVariant: W.wrmLessonVariant({ step: id, key: id }) });
            const q = a.lesson.chart.exampleQs[0];
            return { player: st.example, chartA: a.lesson.example, chartB: b.lesson.example, seed: st.seed, wrmSeed: W.wrmLessonSeed({ step: id, key: id }), q: JSON.parse(JSON.stringify(q)) };
        }, LESSON);
        if (r.seed !== r.wrmSeed) fail('unit', `D2: the player's default seed ${r.seed} is not the lesson's packet seed ${r.wrmSeed}`);
        if (r.player !== r.chartA || r.player !== r.chartB) fail('unit', `M-LP2 seed parity: I do ${r.player} vs anchor chart ${r.chartA} (print screen) / ${r.chartB} (White Rose screen)`);
        else ok('unit', `seed parity: I do ${r.player} == the anchor chart's example on both print screens (seed ${r.seed})`);
        if (mods) checkIdo(mods, r.q);
        if (h.problems.length) fail('unit', `console errors: ${h.problems.map((p) => p.text).join(' | ').slice(0, 300)}`);
    } finally { await h.close(); }
}

/** Measure the open I do (in the page). */
function measureInPage() {
    const r = document.getElementById('mqLessonPlayer');
    const out = { problems: [] };
    const doc = document.documentElement;
    out.hscroll = Math.max(doc.scrollWidth, document.body.scrollWidth) > window.innerWidth + 1 || r.scrollWidth > r.clientWidth + 1;
    out.mode = r.dataset.mode;
    // the Leave control (critic r1 F1): visible on every stage
    const lv = r.querySelector('[data-act="leave"]');
    const lq = lv && lv.getBoundingClientRect();
    out.leave = lv && lv.offsetParent !== null && getComputedStyle(lv).visibility !== 'hidden' ? { w: lq.width, h: lq.height } : null;
    // stage-level H13 (critic r1 F4): the largest band of the stage (rows, then columns) that no content block covers
    const stgEl = r.querySelector('.mq-lp-stage');
    if (stgEl) {
        const sq = stgEl.getBoundingClientRect();
        const blocks = [...stgEl.querySelectorAll('.mq-lp-steps, .mq-lp-cell, .mq-lp-msg')].map((e) => e.getBoundingClientRect()).filter((q) => q.width > 1 && q.height > 1);
        const band = (lo, hi, spans) => { let cur = lo, g = 0; for (const [a, b] of spans.sort((x, y) => x[0] - y[0])) { g = Math.max(g, a - cur); cur = Math.max(cur, b); } return Math.max(g, hi - cur) / Math.max(1, hi - lo); };
        out.stageBandY = band(sq.top, sq.bottom, blocks.map((q) => [q.top, q.bottom]));
        out.stageBandX = band(sq.left, sq.right, blocks.map((q) => [q.left, q.right]));
    }
    out.small = [...r.querySelectorAll('button, .mq-lp-cell input')].filter((b) => b.offsetParent !== null && getComputedStyle(b).visibility !== 'hidden').map((b) => { const q = b.getBoundingClientRect(); return { t: b.tagName === 'INPUT' ? `input ${b.getAttribute('aria-label') || ''}` : b.textContent.trim(), w: q.width, h: q.height }; });
    out.part = r.dataset.part || '';
    const EMOJI = /\p{Extended_Pictographic}/u;
    const walker = document.createTreeWalker(r, NodeFilter.SHOW_TEXT);
    const emo = [];
    for (let n = walker.nextNode(); n; n = walker.nextNode()) if (EMOJI.test(n.nodeValue)) emo.push(n.nodeValue.trim());
    out.emoji = emo;
    const cell = r.querySelector('.mq-lp-cell');
    out.cell = !!cell;
    if (!cell) return out;
    // nothing clipped: the cell ends inside the stage (content never runs under the presenter bar)
    const stg = r.querySelector('.mq-lp-stage').getBoundingClientRect();
    out.clip = Math.round(cell.getBoundingClientRect().bottom - stg.bottom);
    // ink colours and fonts inside the cell (INK-1, L7)
    const allowed = new Set(['rgb(0, 0, 0)', 'rgb(255, 255, 255)', 'rgb(148, 148, 148)', 'rgba(0, 0, 0, 0)', 'none', 'transparent', 'currentcolor']);
    const bad = new Set();
    const fonts = new Set();
    const cr = cell.getBoundingClientRect();
    const inkY = [];
    const addInk = (q) => { if (q.width > 0.5 && q.height > 0.5 && q.bottom > cr.top && q.top < cr.bottom) inkY.push([Math.max(q.top, cr.top), Math.min(q.bottom, cr.bottom)]); };
    for (const el of cell.querySelectorAll('*')) {
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden') continue;
        // (SP-30: feedback marks are chrome, data-ws-feedback, outside INK-1)
        if (el.closest('[data-ws-feedback]')) continue;
        const hasText = [...el.childNodes].some((c) => c.nodeType === 3 && c.nodeValue.trim());
        if (hasText) { if (!allowed.has(cs.color)) bad.add(`color ${cs.color}`); fonts.add(cs.fontFamily.split(',')[0].replace(/["']/g, '').trim()); }
        for (const s of ['Top', 'Right', 'Bottom', 'Left']) if (parseFloat(cs[`border${s}Width`]) > 0 && cs[`border${s}Style`] !== 'none' && !allowed.has(cs[`border${s}Color`])) bad.add(`border ${cs[`border${s}Color`]}`);
        if (el instanceof SVGElement) {
            for (const p of ['fill', 'stroke']) { const v = cs[p]; if (v && !allowed.has(v) && !/url\(/.test(v)) bad.add(`${p} ${v}`); }
            if (['path', 'text', 'rect', 'circle', 'ellipse', 'line', 'polygon', 'polyline'].includes(el.tagName)) addInk(el.getBoundingClientRect());
        } else {
            if (cs.backgroundColor && !allowed.has(cs.backgroundColor)) bad.add(`background ${cs.backgroundColor}`);
            const q = el.getBoundingClientRect();
            if (parseFloat(cs.borderTopWidth) > 0 && cs.borderTopStyle !== 'none') addInk({ top: q.top, bottom: q.top + parseFloat(cs.borderTopWidth), width: q.width, height: parseFloat(cs.borderTopWidth) });
            if (parseFloat(cs.borderBottomWidth) > 0 && cs.borderBottomStyle !== 'none') addInk({ top: q.bottom - parseFloat(cs.borderBottomWidth), bottom: q.bottom, width: q.width, height: parseFloat(cs.borderBottomWidth) });
            if (parseFloat(cs.borderLeftWidth) > 0 && cs.borderLeftStyle !== 'none' && el !== cell) addInk(q);
        }
        for (const c of el.childNodes) if (c.nodeType === 3 && c.nodeValue.trim()) { const rg = document.createRange(); rg.selectNodeContents(c); for (const q of rg.getClientRects()) addInk(q); }
    }
    out.badInk = [...bad];
    out.fonts = [...fonts];
    // H13: the largest band of the cell's inner height with no ink (above, between, below)
    const bw = parseFloat(getComputedStyle(cell).borderTopWidth) || 0;
    const top = cr.top + bw;
    const bottom = cr.bottom - bw;
    const spans = inkY.map(([a, b]) => [Math.max(a, top), Math.min(b, bottom)]).filter(([a, b]) => b > a).sort((x, y) => x[0] - y[0]);
    let cur = top;
    let gap = 0;
    for (const [a, b] of spans) { gap = Math.max(gap, a - cur); cur = Math.max(cur, b); }
    let at = null;
    cur = top;
    for (const [a, b] of spans) { if (a - cur >= gap - 0.01 && at === null) at = [cur, a]; cur = Math.max(cur, b); }
    if (bottom - cur > gap) { gap = bottom - cur; at = [cur, bottom]; }
    if (at === null) at = [cur, cur + gap];
    gap = Math.max(gap, bottom - cur);
    out.band = (bottom - top) > 0 ? gap / (bottom - top) : 0;
    out.bandAt = at.map((v) => v - top);
    out.inkAt = spans.map(([a, b]) => [a - top, b - top]);
    out.cellH = Math.round(bottom - top);
    // the Steps column: no empty band under its last row
    const sc = r.querySelector('.mq-lp-steps');
    if (sc) {
        const kids = [...sc.querySelectorAll('.mq-lp-step, .mq-lp-chant, h2')];
        const last = Math.max(...kids.map((k) => k.getBoundingClientRect().bottom));
        const sq = sc.getBoundingClientRect();
        const pad = parseFloat(getComputedStyle(sc).paddingBottom) + parseFloat(getComputedStyle(sc).borderBottomWidth);
        out.stepsFoot = sq.bottom - pad - last;
        out.stepsH = sq.height;
    }
    // the digits as drawn: the largest digit text's font size x its zoom
    let dpx = 0;
    for (const el of r.querySelectorAll('.mq-lp-draw *')) {
        const own = [...el.childNodes].some((c) => c.nodeType === 3 && /\d/.test(c.nodeValue));
        if (!own) continue;
        let z = 1;
        for (let a = el; a && a !== r; a = a.parentElement) z *= parseFloat(getComputedStyle(a).zoom) || 1;
        dpx = Math.max(dpx, parseFloat(getComputedStyle(el).fontSize) * z);
    }
    for (const el of r.querySelectorAll('.mq-lp-draw input')) {
        let z = 1;
        for (let a = el; a && a !== r; a = a.parentElement) z *= parseFloat(getComputedStyle(a).zoom) || 1;
        dpx = Math.max(dpx, parseFloat(getComputedStyle(el).fontSize) * z);
    }
    out.digitPx = dpx;
    {
        // how much of the cell's work area the drawing takes (card §3: a drawing too big for the stage takes the whole stage)
        const wk = r.querySelector('.mq-lp-cell .mq-lp-work'), dz = r.querySelector('.mq-lp-cell .mq-lp-draw');
        if (wk && dz) { const a = wk.getBoundingClientRect(), b = dz.getBoundingClientRect(), cs = getComputedStyle(wk); const ih = a.height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom), iw = a.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); out.drawFill = { h: ih > 0 ? b.height / ih : 0, w: iw > 0 ? b.width / iw : 0 }; }
    }
    out.k = parseFloat(getComputedStyle(r).getPropertyValue('--lp-k')) || 1;
    // the Say band: its frame, its label and its line (A22: the frame and label from step 1, the line after the last step)
    const sayEl = r.querySelector('.mq-lp-say');
    const sayLineEl = sayEl && sayEl.querySelector('.mq-lp-say-line');
    const sayAll = sayEl ? sayEl.textContent.replace(/\s+/g, ' ').trim() : '';
    const sayLine = sayLineEl ? sayLineEl.textContent.trim() : sayAll.replace(/^Say:\s*/, '');
    out.say = sayLine ? sayAll : '';
    out.sayLine = sayLine;
    if (sayEl) {
        const sq = sayEl.getBoundingClientRect();
        const cs = getComputedStyle(sayEl);
        const lab = sayEl.querySelector('b');
        const dq = (r.querySelector('.mq-lp-draw') || cell).getBoundingClientRect();
        const innerW = cell.clientWidth;
        out.sayBand = { w: sq.width, innerW, ratio: innerW ? sq.width / innerW : 0, top: sq.top, drawBottom: dq.bottom, visible: cs.display !== 'none' && cs.visibility !== 'hidden' && sq.height > 1,
            frame: parseFloat(cs.borderTopWidth) > 0 && cs.borderTopStyle !== 'none', label: !!lab && /^Say:$/.test(lab.textContent.trim()) && lab.getBoundingClientRect().height > 1 };
    } else out.sayBand = null;
    // the stage around the cell (A22): the cell's top against the Steps', and how much of the stage neither covers
    {
        const stEl = r.querySelector('.mq-lp-stage');
        const sq = stEl.getBoundingClientRect();
        const scs = getComputedStyle(stEl);
        const L = sq.left + parseFloat(scs.paddingLeft), R = sq.right - parseFloat(scs.paddingRight);
        const T = sq.top + parseFloat(scs.paddingTop), B = sq.bottom - parseFloat(scs.paddingBottom);
        const area = (q) => Math.max(0, Math.min(q.right, R) - Math.max(q.left, L)) * Math.max(0, Math.min(q.bottom, B) - Math.max(q.top, T));
        const stp = r.querySelector('.mq-lp-steps');
        const pq = stp ? stp.getBoundingClientRect() : null;
        const fbs = [...r.querySelectorAll('.mq-lp-stage .mq-lp-fb, .mq-lp-stage .mq-lp-pad')].filter((e) => e.offsetParent !== null).map((e) => e.getBoundingClientRect());
        out.stageEmpty = 1 - (area(cr) + (pq ? area(pq) : 0) + fbs.reduce((a, q) => a + area(q), 0)) / Math.max(1, (R - L) * (B - T));
        out.stageTopD = cr.top - T;
        out.cellOut = Math.max(0, sq.left - cr.left, cr.right - sq.right, sq.top - cr.top, cr.bottom - sq.bottom);
        if (pq) {
            const beside = pq.right <= cr.left + 1;
            const gapY = parseFloat(getComputedStyle(stEl).rowGap) || 0;
            out.align = beside ? { beside: true, d: cr.top - pq.top } : { beside: false, d: cr.top - (pq.bottom + gapY), gapY };
        }
    }
    // the count-on hops box against the drawing (A26): above, below or beside, in px
    {
        const hp = r.querySelector('.mq-lp-hops');
        const dr = r.querySelector('.mq-lp-draw');
        if (hp && dr && getComputedStyle(hp).display !== 'none') {
            const hq = hp.getBoundingClientRect(), dq = dr.getBoundingClientRect();
            // (rel*: from the cell's inner top, as bandAt / inkAt, for the A26b reserved room)
            if (hq.width > 1 && hq.height > 1) out.hops = { overlapX: Math.min(hq.right, dq.right) - Math.max(hq.left, dq.left), top: hq.top, bottom: hq.bottom, drawTop: dq.top, drawBottom: dq.bottom, relTop: hq.top - top, relBottom: hq.bottom - top, relDrawTop: dq.top - top, relDrawBottom: dq.bottom - top };
        }
    }
    out.draw = (r.querySelector('.mq-lp-draw') || {}).innerHTML || '';
    out.grey = !!r.querySelector('.mq-lp-draw :is([data-ws-ink="trace"], [data-ws-mark="trace"])') || [...r.querySelectorAll('.mq-lp-draw *')].some((e) => { const c = getComputedStyle(e); return c.color === 'rgb(148, 148, 148)' || (parseFloat(c.borderTopWidth) > 0 && c.borderTopColor === 'rgb(148, 148, 148)') || c.fill === 'rgb(148, 148, 148)' || c.stroke === 'rgb(148, 148, 148)' || /#949494/i.test(e.getAttribute('fill') || '') || /#949494/i.test(e.getAttribute('stroke') || ''); });
    return out;
}

/** Every black mark of the drawing (cell drawing + hops), keyed by kind + text + its nth occurrence (critic r1 F3). */
function inkMarksInPage() {
    const r = document.getElementById('mqLessonPlayer');
    const roots = [...r.querySelectorAll('.mq-lp-cell .mq-lp-draw, .mq-lp-cell .mq-lp-hops')];
    const BLACK = 'rgb(0, 0, 0)';
    const out = [];
    const seen = {};
    const add = (key, q) => { if (!(q.width > 0.5 || q.height > 0.5)) return; seen[key] = (seen[key] || 0) + 1; out.push({ key: `${key}#${seen[key]}`, x: q.left, y: q.top, w: q.width, h: q.height }); };
    for (const root of roots) {
        for (const el of root.querySelectorAll('*')) {
            const cs = getComputedStyle(el);
            if (cs.display === 'none' || cs.visibility === 'hidden') continue;
            if (el instanceof SVGElement) {
                if (!['path', 'text', 'rect', 'circle', 'ellipse', 'line', 'polygon', 'polyline'].includes(el.tagName)) continue;
                const black = (cs.fill === BLACK && el.tagName !== 'line') || (cs.stroke === BLACK && parseFloat(cs.strokeWidth) > 0);
                if (black) add(`S:${el.tagName}:${(el.textContent || '').trim()}`, el.getBoundingClientRect());
                continue;
            }
            for (const c of el.childNodes) if (c.nodeType === 3 && c.nodeValue.trim() && cs.color === BLACK) { const rg = document.createRange(); rg.selectNodeContents(c); add(`T:${c.nodeValue.trim()}`, rg.getBoundingClientRect()); }
            for (const side of ['Top', 'Bottom', 'Left', 'Right']) if (parseFloat(cs[`border${side}Width`]) > 0 && cs[`border${side}Style`] !== 'none' && cs[`border${side}Color`] === BLACK) add(`B:${side}:${el.className && el.className.baseVal === undefined ? el.className : ''}`, el.getBoundingClientRect());
        }
    }
    return out;
}

/**
 * The dot card's place against the digits, on screen and on the printed chart panel of the same state (critic r1 F2): every
 * digit's centre from the card's centre, in card heights. The chart is drawn in its own document (sheetDocument: the
 * print stylesheet), so the check never borrows the player's CSS.
 */
async function cueVsChart(page, lesson) {
    return page.evaluate(async (lessonArg) => {
        const rel = (draw) => {
            const cue = draw && draw.querySelector('.mq-cue');
            if (!cue) return null;
            const cq = cue.getBoundingClientRect();
            const cx = cq.left + cq.width / 2, cy = cq.top + cq.height / 2;
            const out = {};
            const seen = {};
            const doc = draw.ownerDocument;
            const walker = doc.createTreeWalker(draw, NodeFilter.SHOW_TEXT);
            for (let n = walker.nextNode(); n; n = walker.nextNode()) {
                const t = n.nodeValue.trim();
                if (!/^\d+$/.test(t) || n.parentElement.closest('.mq-cue, .mq-hops, .mq-chops, svg')) continue;
                const rg = doc.createRange(); rg.selectNodeContents(n);
                const q = rg.getBoundingClientRect();
                seen[t] = (seen[t] || 0) + 1;
                out[`${t}#${seen[t]}`] = [((q.left + q.width / 2) - cx) / cq.height, ((q.top + q.height / 2) - cy) / cq.height];
            }
            return out;
        };
        const P = await import('/js/modules/lesson-player/plan.js');
        const ps = await import('/js/modules/print-sheet.js');
        const st = window.lessonPlayerState();
        const id = P.resolveLessonId(lessonArg);
        const res = await ps.buildSheet(P.chartRequest(id, st.seed));
        const fr = document.createElement('iframe');
        fr.style.cssText = 'position:fixed;left:-5000px;top:0;width:900px;height:1300px;border:0;';
        document.body.appendChild(fr);
        await new Promise((ok) => { fr.onload = ok; fr.srcdoc = ps.sheetDocument(res.pupilHtml, 'chart'); });
        await new Promise((ok) => setTimeout(ok, 400));
        try { await fr.contentDocument.fonts.ready; } catch (e) { /* no fonts api */ }
        const panels = [...fr.contentDocument.querySelectorAll('.mq-cstate')].slice(0, st.steps).map((p) => rel(p.querySelector('.mq-cdraw')));
        const notes = [...fr.contentDocument.querySelectorAll('.mq-cnote')].map((e) => e.textContent.trim());
        fr.remove();
        return { panels, notes };
    }, lesson);
}
const cueOnScreen = (page) => page.evaluate(() => {
    const draw = document.querySelector('#mqLessonPlayer .mq-lp-cell .mq-lp-draw');
    const cue = draw && draw.querySelector('.mq-cue');
    if (!cue) return null;
    const cq = cue.getBoundingClientRect();
    const cx = cq.left + cq.width / 2, cy = cq.top + cq.height / 2;
    const out = {};
    const seen = {};
    const walker = document.createTreeWalker(draw, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const t = n.nodeValue.trim();
        if (!/^\d+$/.test(t) || n.parentElement.closest('.mq-cue, .mq-hops, .mq-chops, svg')) continue;
        const rg = document.createRange(); rg.selectNodeContents(n);
        const q = rg.getBoundingClientRect();
        seen[t] = (seen[t] || 0) + 1;
        out[`${t}#${seen[t]}`] = [((q.left + q.width / 2) - cx) / cq.height, ((q.top + q.height / 2) - cy) / cq.height];
    }
    return out;
});

/** Ink never moves (F3), the dot card sits where the chart puts it (F2), every chart step note is on screen (F5). */
async function stillAndChart(w) {
    let h;
    try { h = await openPlayer(w); } catch (e) { fail('reveal', `${w}: the player did not open (${e.message.split('\n')[0]})`); return; }
    try {
        const { page } = h;
        const st = await state(page);
        const chart = await cueVsChart(page, LESSON);
        let prev = null;
        let moved = 0;
        let cueBad = 0;
        let cueSeen = 0;
        const shownNotes = [];
        for (let k = 0; k < st.steps; k++) {
            const marks = await page.evaluate(inkMarksInPage);
            if (prev) {
                const at = new Map(marks.map((m) => [m.key, m]));
                for (const m of prev) {
                    const n = at.get(m.key);
                    if (!n) continue;
                    if (Math.abs(n.x - m.x) > 1 || Math.abs(n.y - m.y) > 1) { moved++; if (moved <= 4) fail('reveal', `${w} step ${k} -> ${k + 1}: F3 black mark ${m.key} moved ${Math.round(n.x - m.x)}, ${Math.round(n.y - m.y)} px`); }
                }
            }
            prev = marks;
            const scr = await cueOnScreen(page);
            const pap = chart.panels[k];
            if (pap && !scr) { cueBad++; fail('reveal', `${w} step ${k + 1}: F2 the chart panel draws the dot card, the screen does not`); }
            if (pap && scr) {
                cueSeen++;
                for (const key of Object.keys(pap)) {
                    const a = pap[key], b = scr[key];
                    if (!b) continue;
                    const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
                    if (d > 0.35) { cueBad++; fail('reveal', `${w} step ${k + 1}: F2 digit ${key} sits (${b.map((v) => v.toFixed(2)).join(', ')}) card heights from the dot card on screen, (${a.map((v) => v.toFixed(2)).join(', ')}) on the chart`); }
                }
            }
            shownNotes.push(await page.evaluate(() => (document.querySelector('#mqLessonPlayer .mq-lp-cell') || {}).textContent || ''));
            if (k < st.steps - 1) await press(page, 'ArrowRight');
        }
        if (!moved) ok('reveal', `${w}: F3 no black mark moved across ${st.steps} steps`);
        if (!cueBad && cueSeen) ok('reveal', `${w}: F2 the dot card sits where the chart puts it (${cueSeen} states)`);
        const missing = chart.notes.filter((n) => !shownNotes.some((t) => t.replace(/\s+/g, ' ').includes(n.replace(/\s+/g, ' '))));
        if (missing.length) fail('reveal', `${w}: F5 chart step note(s) not on screen: ${missing.map((n) => `"${n}"`).join(', ')}`);
        else ok('reveal', `${w}: F5 every chart step note on screen (${chart.notes.length})`);
    } finally { await h.close(); }
}

/** A22 (lf-hosts player critic r2 F1 / F2, root cause): the stage around the cell, the Say band, the digit window. */
function stageFill(tag, m, target) {
    const mode = 'render';
    if (!m.align) fail(mode, `${tag}: A22 no Steps strip to align the cell with`);
    else if (Math.abs(m.align.d) > 4) fail(mode, `${tag}: A22 F1 the cell top is ${m.align.d.toFixed(0)} px from ${m.align.beside ? "the Steps' top" : 'directly under the chip row'} (+-4)`);
    if (m.stageEmpty >= 0.30) fail(mode, `${tag}: A22 F1 ${(m.stageEmpty * 100).toFixed(1)} % of the stage is outside the cell and the Steps (< 30 %)`);
    if (m.cellOut > 1) fail(mode, `${tag}: A22 the cell runs ${m.cellOut.toFixed(0)} px past the stage`);
    if (m.mode === 'board' && m.digitPx > target * 1.25 + 1) fail(mode, `${tag}: A22 digits ${m.digitPx.toFixed(0)} px over 1.25 x the signed ${target} px`);
    if (m.mode === 'board' && m.digitPx < target - 1) fail(mode, `${tag}: A22 digits ${m.digitPx.toFixed(0)} px under the signed ${target} px`);
    const sb = m.sayBand;
    if (!sb || !sb.visible) fail(mode, `${tag}: A22 F2 no Say band (its frame and "Say:" label show from step 1)`);
    else {
        if (!sb.frame || !sb.label) fail(mode, `${tag}: A22 F2 the Say band lacks its ${!sb.frame ? 'frame (rule)' : '"Say:" label'}`);
        if (sb.ratio < 0.95) fail(mode, `${tag}: A22 F2 the Say band is ${(sb.ratio * 100).toFixed(1)} % of the cell's inner width (full width: >= 95 %)`);
        if (sb.top < sb.drawBottom - 1) fail(mode, `${tag}: A22 F2 the Say band starts ${(sb.drawBottom - sb.top).toFixed(0)} px above the drawing's foot (it sits below the drawing)`);
    }
}

/** A26 (lf-hosts player critic r3 F1): the hops never above the drawing, never within 0.5 digit of it in a shared column. */
function hopsBelow(tag, m) {
    const hp = m.hops;
    if (!hp) return;
    const d = m.digitPx * 0.5;
    if (hp.overlapX <= 0) return;
    if (hp.top < hp.drawTop) fail('render', `${tag}: A26 the count-on hops sit above the drawing (hops ${Math.round(hp.top)}-${Math.round(hp.bottom)} px, drawing from ${Math.round(hp.drawTop)} px, ${Math.round(hp.overlapX)} px of shared columns): they read as a top row of the sum`);
    else if (hp.top < hp.drawBottom + d - 0.5) fail('render', `${tag}: A26 the count-on hops start ${Math.round(hp.top - hp.drawBottom)} px under the drawing's foot in its columns (>= 0.5 digit, ${Math.round(d)} px)`);
}

/**
 * A26b (lead ruling 2026-11-20): the reserved room of the 820-portrait stacked I do - from the band's top (inside the drawing,
 * under its rule) to the hops' foot - and the band left with it inked; null anywhere else (another width, landscape, the
 * hops not under the drawing, a band that does not start in the drawing's answer row). Scoped here on purpose.
 */
function a26bReserved(w, m, last) {
    if (w !== 820 || HEIGHT(w) <= w || !m.hops || !last || !last.hops) return null;
    const hp = m.hops;
    const [a] = m.bandAt;
    if (hp.top < hp.drawBottom || a < hp.relDrawTop || a > hp.relDrawBottom) return null;
    const res = [a, hp.relBottom];
    const spans = [...m.inkAt, res].sort((x, y) => x[0] - y[0]);
    let cur = 0, gap = 0;
    for (const [p, q] of spans) { gap = Math.max(gap, p - cur); cur = Math.max(cur, q); }
    gap = Math.max(gap, m.cellH - cur);
    const hits = (lo, hi) => last.inkAt.some(([p, q]) => q > lo + 2 && p < hi - 2);
    const lastAns = hits(a, hp.relDrawBottom), lastHops = hits(hp.relTop, hp.relBottom);
    return { rest: m.cellH ? gap / m.cellH : 0, lastAns, lastHops, lastInks: lastAns && lastHops };
}

/** A22 minor 2: the "No such lesson" screen shows no orphan mode pill. */
async function unknownLessonPill() {
    const h = await H.open({ viewport: { width: 1280, height: 900 }, pagePath: `/index.html?lesson=${encodeURIComponent('no-such-lesson-x')}&mode=board`, lock: TOOL });
    try {
        try { await H.waitFor(h.page, () => !!document.querySelector('#mqLessonPlayer .mq-lp-stage-msg'), 15000, 'message stage'); } catch (e) { fail('render', 'A22 unknown lesson: no message stage'); return; }
        const pill = await h.page.evaluate(() => { const e = document.querySelector('#mqLessonPlayer .mq-lp-mode'); if (!e) return ''; const cs = getComputedStyle(e); return e.offsetParent !== null && cs.visibility !== 'hidden' && cs.display !== 'none' ? e.textContent.trim() : ''; });
        if (pill) fail('render', `A22 minor 2: the "No such lesson" screen shows an orphan "${pill}" mode pill`);
        else ok('render', 'A22: the "No such lesson" screen shows no mode pill');
    } finally { await h.close(); }
}

async function render() {
    for (const w of WIDTHS) {
        let h;
        try { h = await openPlayer(w); } catch (e) { fail('render', `${w}: the player did not open (${e.message.split('\n')[0]})`); continue; }
        try {
            const st = await state(h.page);
            const floor = Math.max(SW.DIGIT_FLOOR[w] || 56, 0);
            const ms = [];
            const bands = [];
            for (let k = 0; k < st.steps; k++) {
                const m = await h.page.evaluate(measureInPage);
                const tag = `${w} step ${k + 1}/${st.steps}`;
                if (m.hscroll) fail('render', `${tag}: horizontal scroll`);
                const min = m.mode === 'board' ? 64 : 48;
                const small = m.small.filter((b) => b.h < min - 0.5 || b.w < min - 0.5);
                if (small.length) fail('render', `${tag}: controls under ${min} px: ${small.map((b) => `${b.t} ${Math.round(b.w)}x${Math.round(b.h)}`).join(', ')}`);
                if (m.emoji.length) fail('render', `${tag}: emoji in the player: ${m.emoji.join(' ')}`);
                if (!m.cell) { fail('render', `${tag}: no screen cell`); continue; }
                if (m.clip > 1) fail('render', `${tag}: the cell runs ${m.clip} px past the stage (clipped under the bar)`);
                if (m.badInk.length) fail('render', `${tag}: cell ink not #000/#fff/#949494: ${m.badInk.join(', ')}`);
                if (m.fonts.some((f) => !/^Andika$/i.test(f))) fail('render', `${tag}: non-Andika type in the cell: ${m.fonts.join(', ')}`);
                ms.push(m);
                if (m.band >= 0.30) bands.push({ k, tag, m });
                if (m.stepsFoot !== undefined && m.stepsFoot > 6) fail('render', `${tag}: H13 the Steps column has ${Math.round(m.stepsFoot)} px empty under its last row`);
                const target = DIGIT_TARGET(w);
                if (m.digitPx < floor) fail('render', `${tag}: digits ${m.digitPx.toFixed(0)} px under the ${floor} px floor`);
                if (m.mode === 'board' && m.digitPx < target - 1) fail('render', `${tag}: F4 board digits ${m.digitPx.toFixed(0)} px under the signed ${target} px`);
                if (!m.leave) fail('render', `${tag}: F1 no visible Leave control`);
                else if (m.leave.w < min - 0.5 || m.leave.h < min - 0.5) fail('render', `${tag}: F1 Leave ${Math.round(m.leave.w)}x${Math.round(m.leave.h)} under ${min} px`);
                if (m.stageBandY >= 0.30 || m.stageBandX >= 0.30) fail('render', `${tag}: F4 stage H13 empty band ${(Math.max(m.stageBandY, m.stageBandX) * 100).toFixed(1)} % of the stage (rows ${(m.stageBandY * 100).toFixed(1)} %, columns ${(m.stageBandX * 100).toFixed(1)} %)`);
                if (k > 0 && ms[0] && Math.abs(ms[0].cellH - m.cellH) > 1) fail('render', `${tag}: F4 the cell is ${m.cellH} px tall, ${ms[0].cellH} px at step 1 (the cell grows: fix it at its largest state)`);
                if (A22) stageFill(tag, m, target);
                if (A26) hopsBelow(tag, m);
                console.log(`       ${tag}: band ${(m.band * 100).toFixed(1)} %, stage band ${(Math.max(m.stageBandY, m.stageBandX) * 100).toFixed(1)} %, steps foot ${Math.round(m.stepsFoot || 0)} px, cell ${m.cellH} px, digits ${m.digitPx.toFixed(0)} px (target ${target})${A22 ? `, stage empty ${(m.stageEmpty * 100).toFixed(1)} %, cell top ${m.align ? `${m.align.beside ? 'vs Steps top' : 'under chips'} ${m.align.d.toFixed(1)}` : '-'} px, Say ${m.sayBand ? `${(m.sayBand.ratio * 100).toFixed(1)} % wide` : 'none'}` : ''}`);
                if (SHOTS) { mkdirSync(SHOTS, { recursive: true }); await h.page.screenshot({ path: join(SHOTS, `ido-board-${w}-step${k + 1}.png`) }); }
                if (k < st.steps - 1) await press(h.page, 'ArrowRight');
            }
            // H13, with PT-MOD-3 (lead ruling 2026-11-12, as ws-empty-band reads a Scripted Model): a state that is not the last
            // is excused when its band is <= 35 % AND a later state draws ink in that band (the room kept for a later mark: the
            // cell is top-aligned at one zoom, so a later mark lands where the band is). The last state is never excused.
            // PT-MOD-3 + A22 (lead 2026-11-20): the full-width Say band shows its frame and "Say:" label from step 1 with its line
            // empty; that line's room, inked after the last step, is reserved room a later step inks - not an empty band.
            for (const { k, tag, m } of bands) {
                const later = ms.slice(k + 1);
                const [a, b] = m.bandAt;
                const inked = later.some((x) => x.inkAt.some(([p, q]) => q > a + 2 && p < b - 2));
                if (k < ms.length - 1 && m.band <= 0.35 && inked) { notes.push(`${tag}: band ${(m.band * 100).toFixed(1)} % excused (PT-MOD-3: a later step inks it)`); continue; }
                // A26b (lead ruling 2026-11-20, as A22(a)): ONLY in this player at 820 portrait, where A26 puts the hops under the
                // answer row, the answer row plus the hops' room below it is reserved room later steps ink, not an empty band:
                // the band with that room taken out stays <= 35 %, with it <= 47 %, and the LAST step inks all of it (both the
                // answer row and the hops). Never at another width, never outside ws-lesson-player.
                const res = a26bReserved(w, m, ms[ms.length - 1]);
                if (k < ms.length - 1 && res && m.band <= 0.47 && res.rest <= 0.35) {
                    if (!res.lastInks) fail('render', `${tag}: A26b the last step does not ink all of the reserved room (answer row ${res.lastAns ? 'inked' : 'EMPTY'}, hops ${res.lastHops ? 'inked' : 'EMPTY'})`);
                    else notes.push(`${tag}: band ${(m.band * 100).toFixed(1)} % excused (A26b, 820 portrait only: the answer row + the hops' room below it is reserved room the last step inks; ${(res.rest * 100).toFixed(1)} % without it)`);
                    continue;
                }
                fail('render', `${tag}: H13 empty band ${(m.band * 100).toFixed(1)} % of the cell (${m.cellH} px)`);
            }
            if (SHOTS) {
                // the part bar after a jump (I do -> You do -> back to I do keeps its step)
                await h.page.click('.mq-lp-pill[data-part="youdo"]');
                await new Promise((r) => setTimeout(r, 150));
                await h.page.screenshot({ path: join(SHOTS, `partbar-jump-youdo-${w}.png`) });
                await h.page.click('.mq-lp-pill[data-part="ido"]');
                await new Promise((r) => setTimeout(r, 150));
                await h.page.screenshot({ path: join(SHOTS, `partbar-back-ido-${w}.png`) });
            }
            if (h.problems.length) fail('render', `${w}: console errors: ${h.problems.map((p) => p.text).join(' | ').slice(0, 300)}`);
            ok('render', `${w}: ${st.steps} steps measured`);
        } finally { await h.close(); }
    }
    if (A22) notes.push('PT-MOD-3 (A22, lead 2026-11-20): the Say band (full width under the cell) shows its frame and "Say:" label from step 1; its empty line is reserved room the last step inks, not an empty band');
    if (A22) await unknownLessonPill();
}

async function reveal() {
    let h;
    try { h = await openPlayer(1280); } catch (e) { fail('reveal', `the player did not open (${e.message.split('\n')[0]})`); return; }
    try {
        const { page } = h;
        const st0 = await state(page);
        const n = st0.steps;
        const draws = [];
        const nextKeys = ['ArrowRight', 'Space', 'PageDown'];
        for (let k = 0; k < n; k++) {
            const m = await page.evaluate(measureInPage);
            draws.push(m.draw);
            if (!m.grey) fail('reveal', `step ${k + 1}: no grey (newest) mark (P-LC-9)`);
            const last = k === n - 1;
            if (!last && m.say) fail('reveal', `step ${k + 1}: the Say band shows before the last step`);
            if (last && m.say.replace(/\s+/g, ' ').trim() !== `Say: ${st0.say}`) fail('reveal', `last step: Say band "${m.say.trim()}" != "Say: ${st0.say}"`);
            if (A22) {
                const sb = m.sayBand;
                if (!sb || !sb.visible || !sb.frame || !sb.label) fail('reveal', `step ${k + 1}: A22 F2 the Say band's frame and "Say:" label are not shown (they show from step 1)`);
                if (!last && m.sayLine) fail('reveal', `step ${k + 1}: A22 the Say line "${m.sayLine}" shows before the last step`);
            }
            await press(page, 'r');
            const s = await state(page);
            const words = await page.evaluate(() => (document.querySelector('.mq-lp-words') || {}).textContent || '');
            const want = [words, last ? `Say: ${st0.say}` : ''].filter(Boolean).join(' ');
            if (s.spoke !== want) fail('reveal', `step ${k + 1}: R read "${s.spoke}" not "${want}"`);
            if (s.step !== k) fail('reveal', `step ${k + 1}: state says step ${s.step + 1}`);
            if (!last) await press(page, nextKeys[k % nextKeys.length]);
        }
        if (new Set(draws).size !== n) fail('reveal', `${n} reveals drew ${new Set(draws).size} distinct states`);
        else ok('reveal', `${n} reveals = ${n} distinct cell states, each with its grey newest mark; Say only after the last${A22 ? ' (A22: its frame and label from step 1)' : ''}`);
        // Back restores (Left, then PageUp)
        const backKeys = ['ArrowLeft', 'PageUp'];
        for (let k = n - 1; k > 0; k--) {
            await press(page, backKeys[k % 2]);
            const d = await page.evaluate(() => document.querySelector('.mq-lp-draw').innerHTML);
            if (d !== draws[k - 1]) fail('reveal', `Back to step ${k}: the drawing is not step ${k}'s`);
        }
        ok('reveal', 'Back (Left / PageUp) restores every earlier state; Next on Right / Space / PageDown; R reads the step');
        // the last step's Next moves to the next part; Esc leaves
        for (let k = 0; k < n; k++) await press(page, 'ArrowRight');
        const s2 = await state(page);
        if (s2.part !== 'wedo') fail('reveal', `Next after the last step went to ${s2.part}, not We do`);
        await press(page, 'Escape');
        const gone = await page.evaluate(() => !document.getElementById('mqLessonPlayer') && !/lesson=/.test(location.search));
        if (!gone) fail('reveal', 'Esc did not leave the player'); else ok('reveal', 'Next after the last step -> We do; Esc leaves (URL cleaned)');
        if (h.problems.length) fail('reveal', `console errors: ${h.problems.map((p) => p.text).join(' | ').slice(0, 300)}`);
    } finally { await h.close(); }
    for (const w of [1280, BOARD_W, 820]) await stillAndChart(w);
}

const leaveBox = (page) => page.evaluate(() => {
    const b = document.querySelector('#mqLessonPlayer [data-act="leave"]');
    if (!b || b.offsetParent === null || getComputedStyle(b).visibility === 'hidden') return null;
    const q = b.getBoundingClientRect();
    return { w: q.width, h: q.height };
});

/**
 * Critic r1 F1 (Leave on every stage, closing like Esc; the message stage leaves no dead pills), F6 (the lesson name as
 * typed, escaped once), F7 (mode=pupil: not built, so Board with no Pupil pill), F8 (the I do tick only after its last step).
 */
async function leaveAndMarks() {
    const leaveOk = async (page, tag, minPx) => {
        const b = await leaveBox(page);
        if (!b) { fail('leave', `${tag}: F1 no visible Leave control`); return false; }
        if (b.w < minPx - 0.5 || b.h < minPx - 0.5) fail('leave', `${tag}: F1 Leave ${Math.round(b.w)}x${Math.round(b.h)} under ${minPx} px`);
        return true;
    };
    // every built / not-yet-built part stage, at the board (64) and on a tablet (48)
    for (const [w, minPx] of [[1280, 64], [820, 48]]) {
        let h;
        try { h = await openPlayer(w, 'ido'); } catch (e) { fail('leave', `${w}: the player did not open`); continue; }
        try {
            const { page } = h;
            for (const part of ['warmup', 'ido', 'wedo', 'youdo', 'exit']) {
                await page.click(`.mq-lp-pill[data-part="${part}"]`);
                await new Promise((r) => setTimeout(r, 100));
                await leaveOk(page, `${w} ${part}`, minPx);
            }
            await page.click('.mq-lp-pill[data-part="ido"]');
            await new Promise((r) => setTimeout(r, 100));
            if (await leaveBox(page)) {
                await page.click('#mqLessonPlayer [data-act="leave"]');
                await new Promise((r) => setTimeout(r, 200));
                const gone = await page.evaluate(() => !document.getElementById('mqLessonPlayer') && !/lesson=/.test(location.search) && !document.body.classList.contains('mq-lp-open'));
                if (!gone) fail('leave', `${w}: F1 Leave did not close the player (as Esc does)`);
                else ok('leave', `${w}: F1 Leave on every part stage (>= ${minPx} px); Leave closes the player`);
            }
        } finally { await h.close(); }
    }
    // the "No such lesson" stage: Leave shown, no dead pills, the typed name shown literally (escaped once)
    {
        const raw = '<b>x';
        const h = await H.open({ viewport: { width: 1280, height: 900 }, pagePath: `/index.html?lesson=${encodeURIComponent(raw)}&mode=board`, lock: TOOL });
        try {
            const { page } = h;
            try { await H.waitFor(page, () => !!document.querySelector('#mqLessonPlayer .mq-lp-stage-msg'), 15000, 'message stage'); } catch (e) { fail('leave', 'unknown lesson: no message stage'); }
            const m = await page.evaluate((rawArg) => {
                const r = document.getElementById('mqLessonPlayer');
                if (!r) return null;
                const msg = r.querySelector('.mq-lp-stage').textContent;
                const live = [...r.querySelectorAll('.mq-lp-pill')].filter((b) => b.offsetParent !== null && getComputedStyle(b).visibility !== 'hidden' && !b.disabled);
                return { literal: msg.includes(`“${rawArg}”`), entity: /&lt;|&gt;|&amp;/.test(msg), injected: !!r.querySelector('.mq-lp-stage b'), livePills: live.length, msg: msg.trim().slice(0, 120) };
            }, raw);
            if (!m) fail('leave', 'unknown lesson: no player');
            else {
                if (!m.literal || m.entity || m.injected) fail('leave', `F6 unknown lesson name not shown literally: "${m.msg}"`);
                else ok('leave', `F6 the unknown lesson name shows literally ("${raw}"), escaped once, no markup`);
                if (m.livePills) fail('leave', `F1 the message stage shows ${m.livePills} live part pills that do nothing`);
            }
            if (await leaveOk(page, 'unknown lesson', 64)) {
                await page.click('#mqLessonPlayer [data-act="leave"]');
                await new Promise((r) => setTimeout(r, 200));
                if (await page.evaluate(() => !!document.getElementById('mqLessonPlayer'))) fail('leave', 'F1 Leave did not close the "No such lesson" stage');
                else ok('leave', 'F1 the "No such lesson" stage: Leave shown and closes it; no dead pills');
            }
        } finally { await h.close(); }
    }
    // mode=pupil (not built in slice 1): Board, with no Pupil pill
    {
        let h;
        try { h = await openPlayer(1280, 'ido', '&mode=pupil'); } catch (e) { fail('leave', 'mode=pupil: the player did not open'); h = null; }
        if (h) {
            try {
                const m = await h.page.evaluate(() => { const r = document.getElementById('mqLessonPlayer'); return { mode: r.dataset.mode, pill: (r.querySelector('.mq-lp-mode') || {}).textContent || '', url: location.search }; });
                if (S2) {
                    // (slice 2 builds pupil mode: mode=pupil opens it, and says so)
                    if (m.mode !== 'pupil' || !/pupil/i.test(m.pill) || !/mode=pupil/.test(m.url)) fail('leave', `S2 mode=pupil opened the ${m.mode} layout (pill "${m.pill}", url ${m.url})`);
                    else ok('leave', 'S2 mode=pupil opens pupil mode (Pupil pill, the URL keeps mode=pupil)');
                } else if (m.mode !== 'board' || /pupil/i.test(m.pill)) fail('leave', `F7 mode=pupil shows "${m.pill}" in the ${m.mode} layout (pupil mode is not built: Board, no Pupil pill)`);
                else ok('leave', 'F7 mode=pupil opens the Board (pupil mode not built), no Pupil pill');
            } finally { await h.close(); }
        }
    }
    // the I do tick only after its last step has been reached
    {
        let h;
        try { h = await openPlayer(1280, 'ido'); } catch (e) { fail('leave', 'tick: the player did not open'); h = null; }
        if (h) {
            try {
                const { page } = h;
                const tick = () => page.evaluate(() => { const b = document.querySelector('.mq-lp-pill[data-part="ido"]'); return /\u2713/.test(b.textContent) || b.classList.contains('is-done'); });
                await page.click('.mq-lp-pill[data-part="wedo"]');
                await new Promise((r) => setTimeout(r, 100));
                const early = await tick();
                await page.click('.mq-lp-pill[data-part="ido"]');
                await new Promise((r) => setTimeout(r, 100));
                const st = await state(page);
                for (let k = 0; k < st.steps - 1; k++) await press(page, 'ArrowRight');
                await page.click('.mq-lp-pill[data-part="wedo"]');
                await new Promise((r) => setTimeout(r, 100));
                const late = await tick();
                if (early) fail('leave', 'F8 the I do pill shows its tick after a visit that never reached the last step');
                if (!late) fail('leave', 'F8 the I do pill shows no tick after its last step was reached');
                if (!early && late) ok('leave', 'F8 the I do tick appears only once its last step has been reached');
            } finally { await h.close(); }
        }
    }
}

async function anyPart() {
    const parts = ['warmup', 'ido', 'wedo', 'youdo', 'exit'];
    for (const part of parts) {
        let h;
        try { h = await openPlayer(1280, part); } catch (e) { fail('any-part', `?part=${part}: the player did not open (${e.message.split('\n')[0]})`); continue; }
        try {
            const { page } = h;
            const s = await state(page);
            const cur = await page.evaluate(() => (document.querySelector('.mq-lp-pill[aria-current]') || {}).dataset?.part || '');
            const shows = await page.evaluate(() => (document.querySelector('.mq-lp-cell, .mq-lp-stage #questionPaper') ? 'cell' : document.querySelector('[data-soon]') && document.querySelector('.mq-lp-stage [data-soon]') ? 'soon' : 'none'));
            const want = part === 'ido' || (S2 && (part === 'warmup' || part === 'wedo')) || S3 ? 'cell' : 'soon';
            if (s.part !== part || cur !== part || shows !== want) fail('any-part', `?part=${part} opened ${s.part} (bar ${cur}, stage ${shows})`);
            // the part bar jumps to every other part; the URL follows
            for (const to of parts.filter((x) => x !== part)) {
                await page.click(`.mq-lp-pill[data-part="${to}"]`);
                await new Promise((r) => setTimeout(r, 100));
                const t = await state(page);
                const url = await page.evaluate(() => new URLSearchParams(location.search).get('part'));
                if (t.part !== to || url !== to) fail('any-part', `from ${part}: the part bar did not jump to ${to} (state ${t.part}, url ${url})`);
            }
            if (h.problems.length) fail('any-part', `?part=${part}: console errors: ${h.problems.map((p) => p.text).join(' | ').slice(0, 300)}`);
        } finally { await h.close(); }
    }
    // Next / Back across parts, through a not-yet-built part, and the I do place kept for the session
    let h;
    try { h = await openPlayer(1280, 'warmup'); } catch (e) { fail('any-part', 'warmup did not open'); return; }
    try {
        const { page } = h;
        // (S2: Next steps through the Warm-up's items first, as through the I do's steps)
        if (S2) { const w0 = await state(page); for (let i = 1; i < (w0.items || 1); i++) await press(page, 'ArrowRight'); }
        await press(page, 'ArrowRight');
        let s = await state(page);
        if (s.part !== 'ido' || s.step !== 0) fail('any-part', `Next from Warm-up went to ${s.part} step ${s.step + 1}`);
        await press(page, 'ArrowRight');
        await page.click('.mq-lp-pill[data-part="exit"]');
        await new Promise((r) => setTimeout(r, 100));
        await press(page, 'ArrowLeft');
        s = await state(page);
        if (s.part !== 'youdo') fail('any-part', `Back from Exit ticket went to ${s.part}`);
        await page.click('.mq-lp-pill[data-part="ido"]');
        await new Promise((r) => setTimeout(r, 100));
        s = await state(page);
        if (s.part !== 'ido' || s.step !== 1) fail('any-part', `a jump back to I do did not keep its step (step ${s.step + 1}, want 2)`);
        ok('any-part', 'PLAYER-ANY-PART: every part opens by ?part=, the part bar jumps to every part (URL follows), Next / Back cross parts, I do keeps its step');
    } finally { await h.close(); }
    notes.push('PLAYER-ANY-PART packet page ids (anchor chart, Guided, Independent ...): slice 4, not in slice 1');
}


/* ================================================================ slice 2: Warm-up + We do, both modes (S2) */
const PUPIL_DIGIT = (w) => (w >= 1200 ? 56 : 48);
// (this tree: pupil mode draws at the board's size at every width; a backtest checkout keeps the card scale it was built to)
const targetOf = (w, mode) => (mode === 'pupil' && process.env.MQ_ROOT ? PUPIL_DIGIT(w) : DIGIT_TARGET(w));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const gotoPart = async (page, part) => { await page.click(`.mq-lp-pill[data-part="${part}"]`); await sleep(160); };
/** Press a presenter-bar control by its act (a hidden or disabled one is a miss: false). */
const act = async (page, a) => { const okd = await page.evaluate((x) => { const b = document.querySelector(`#mqLessonPlayer .mq-lp-bar [data-act="${x}"]`); if (!b || b.disabled || b.hidden || b.offsetParent === null) return false; b.click(); return true; }, a); await sleep(160); return okd; };
const inputsOf = (page) => page.evaluate(() => [...document.querySelectorAll('#mqLessonPlayer .mq-lp-cell input')].map((i) => i.value));
/** Type an answer into the cell's boxes, right-aligned (one box: the whole answer), as the pupil does. */
const fillAns = (page, v) => page.evaluate((val) => {
    const ins = [...document.querySelectorAll('#mqLessonPlayer .mq-lp-cell input')];
    const d = String(val);
    const set = (e, x) => { e.value = x; e.dispatchEvent(new Event('input', { bubbles: true })); };
    if (ins.length === 1) { set(ins[0], d); return ins.length; }
    const pad = ins.length - d.length;
    ins.forEach((e, i) => set(e, i >= pad ? d.charAt(i - pad) : ''));
    return ins.length;
}, v);
/** The live per-digit marks (SP-31): each box's data-mq-lp ('ok' / 'bad' / ''), and a badge drawn for each mark. */
const liveMarks = (page) => page.evaluate(() => [...document.querySelectorAll('#mqLessonPlayer .mq-lp-cell input')].map((i) => ({ v: i.value, mark: i.dataset.mqLp || '', badge: !!(i.parentElement && i.parentElement.querySelector(`[data-ws-feedback][data-for="${i.id}"]`)) })));
const greyCount = (page) => page.evaluate(() => [...document.querySelectorAll('#mqLessonPlayer .mq-lp-draw *')].filter((e) => !e.closest('[data-ws-feedback]')).filter((e) => { const c = getComputedStyle(e); return e.matches('[data-ws-ink="trace"], [data-ws-mark="trace"]') || c.color === 'rgb(148, 148, 148)' && [...e.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim()) || c.fill === 'rgb(148, 148, 148)' || c.stroke === 'rgb(148, 148, 148)'; }).length);

/** One measured item state (Warm-up / We do / pupil I do), judged against slice 2's contract. */
function checkS2(tag, m, w, mode, part) {
    const mode0 = 'render';
    if (m.hscroll) fail(mode0, `${tag}: horizontal scroll`);
    const min = mode === 'board' ? 64 : 48;
    const small = m.small.filter((b) => b.h < min - 0.5 || b.w < min - 0.5);
    if (small.length) fail(mode0, `${tag}: targets under ${min} px: ${small.map((b) => `${b.t} ${Math.round(b.w)}x${Math.round(b.h)}`).join(', ')}`);
    if (m.emoji.length) fail(mode0, `${tag}: emoji in the player: ${m.emoji.join(' ')}`);
    if (!m.cell) { fail(mode0, `${tag}: no screen cell`); return; }
    if (m.part !== part) fail(mode0, `${tag}: the stage shows ${m.part}, not ${part}`);
    if (m.clip > 1) fail(mode0, `${tag}: the cell runs ${m.clip} px past the stage`);
    if (m.badInk.length) fail(mode0, `${tag}: cell ink not #000/#fff/#949494: ${m.badInk.join(', ')}`);
    if (m.fonts.some((f) => !/^Andika$/i.test(f))) fail(mode0, `${tag}: non-Andika type in the cell: ${m.fonts.join(', ')}`);
    if (m.band >= 0.30 && !m.a26b) fail(mode0, `${tag}: H13 empty band ${(m.band * 100).toFixed(1)} % of the cell (${m.cellH} px)`);
    if (m.stepsFoot !== undefined && m.stepsFoot > 6) fail(mode0, `${tag}: H13 the Steps column has ${Math.round(m.stepsFoot)} px empty under its last row`);
    const t = targetOf(w, mode);
    // (card §3: "a drawing too big for the stage takes the whole stage" - under the signed size only when the drawing already
    // fills its work area's height or width, so no room was left; reported as a note, never silently)
    const full = m.drawFill && (m.drawFill.h >= 0.9 || m.drawFill.w >= 0.9);
    if (m.digitPx < t - 1 && full) notes.push(`${tag}: digits ${m.digitPx.toFixed(0)} px under the signed ${t} px - the drawing takes the whole stage (${(m.drawFill.h * 100).toFixed(0)} % of the height, ${(m.drawFill.w * 100).toFixed(0)} % of the width)`);
    else if (m.digitPx < t - 1) fail(mode0, `${tag}: digits ${m.digitPx.toFixed(0)} px under the signed ${t} px`);
    if (m.digitPx > t * 1.25 + 1) fail(mode0, `${tag}: digits ${m.digitPx.toFixed(0)} px over 1.25 x the signed ${t} px`);
    if (!m.leave) fail(mode0, `${tag}: no visible Leave control`);
    else if (m.leave.w < min - 0.5 || m.leave.h < min - 0.5) fail(mode0, `${tag}: Leave ${Math.round(m.leave.w)}x${Math.round(m.leave.h)} under ${min} px`);
    if (m.stageEmpty >= 0.30) fail(mode0, `${tag}: ${(m.stageEmpty * 100).toFixed(1)} % of the stage is outside the cell and the Steps (< 30 %)`);
    if (m.cellOut > 1) fail(mode0, `${tag}: the cell runs ${m.cellOut.toFixed(0)} px past the stage`);
    if (m.align) { if (Math.abs(m.align.d) > 4) fail(mode0, `${tag}: the cell top is ${m.align.d.toFixed(0)} px from ${m.align.beside ? "the Steps' top" : 'directly under the chip row'} (+-4)`); }
    else if (Math.abs(m.stageTopD) > 4) fail(mode0, `${tag}: the cell top is ${m.stageTopD.toFixed(0)} px under the stage's top (+-4)`);
    console.log(`       ${tag}: band ${(m.band * 100).toFixed(1)} %, stage empty ${(m.stageEmpty * 100).toFixed(1)} %, cell ${m.cellH} px, digits ${m.digitPx.toFixed(0)} px (signed ${t})`);
}

async function shotS2(page, w, mode, name) {
    if (!SHOTS) return;
    if (!((mode === 'board' && (w === 1920 || w === 1280)) || (mode === 'pupil' && (w === 1024 || w === 820)))) return;
    mkdirSync(SHOTS, { recursive: true });
    await page.screenshot({ path: join(SHOTS, `${name}.png`) });
}

async function renderS2() {
    for (const mode of ['board', 'pupil']) {
        for (const w of WIDTHS) {
            let h;
            try { h = await openPlayer(w, 'warmup', `&mode=${mode}`); } catch (e) { fail('render', `S2 ${mode} ${w}: the player did not open (${e.message.split('\n')[0]})`); continue; }
            try {
                const { page } = h;
                const st0 = await state(page);
                if (st0.mode !== mode) fail('render', `S2 ${w}: mode=${mode} opened ${st0.mode}`);
                const parts = mode === 'pupil' ? ['ido', 'warmup', 'wedo'] : ['warmup', 'wedo'];
                for (const part of parts) {
                    await gotoPart(page, part);
                    let st = await state(page);
                    if (st.part !== part) { fail('render', `S2 ${mode} ${w}: ${part} did not open`); continue; }
                    if (part === 'ido') {
                        const ms = [];
                        for (let k = 0; k < st.steps; k++) {
                            ms.push(await page.evaluate(measureInPage));
                            await shotS2(page, w, mode, `ido-${mode}-${w}-step${k + 1}`);
                            if (k < st.steps - 1) await press(page, 'ArrowRight');
                        }
                        ms.forEach((m, k) => {
                            // (A26b, as on the board: at 820 portrait the answer row + the hops' room is reserved room the last step inks)
                            const res = k < ms.length - 1 ? a26bReserved(w, m, ms[ms.length - 1]) : null;
                            m.a26b = !!(res && res.lastInks && m.band <= 0.47 && res.rest <= 0.35);
                            checkS2(`${mode} ${w} ido step ${k + 1}/${st.steps}`, m, w, mode, part);
                        });
                        continue;
                    }
                    const n = st.items || 0;
                    if (!n) { fail('render', `S2 ${mode} ${w}: ${part} has no items`); continue; }
                    for (let i = 0; i < n; i++) {
                        st = await state(page);
                        if (st.item !== i) fail('render', `S2 ${mode} ${w} ${part}: expected item ${i + 1}, at ${st.item + 1}`);
                        if (part === 'warmup') {
                            const m = await page.evaluate(measureInPage);
                            checkS2(`${mode} ${w} warmup item ${i + 1}/${n}`, m, w, mode, part);
                            await shotS2(page, w, mode, `warmup-${mode}-${w}-item${i + 1}`);
                        } else {
                            let cellH = null;
                            for (let guard = 0; guard < 4; guard++) {
                                st = await state(page);
                                const m = await page.evaluate(measureInPage);
                                checkS2(`${mode} ${w} wedo item ${i + 1}/${n} rung ${st.rung}`, m, w, mode, part);
                                if (cellH !== null && Math.abs(cellH - m.cellH) > 1) fail('render', `S2 ${mode} ${w} wedo item ${i + 1}: the cell is ${m.cellH} px at rung ${st.rung}, ${cellH} px before (it must not jump between rungs)`);
                                cellH = m.cellH;
                                await shotS2(page, w, mode, `wedo-${mode}-${w}-item${i + 1}-rung${st.rung}`);
                                if (st.rung <= 1) break;
                                if (!(await act(page, 'hint'))) { fail('render', `S2 ${mode} ${w} wedo item ${i + 1}: no Hint control at rung ${st.rung}`); break; }
                            }
                        }
                        if (i < n - 1 && !(await act(page, 'next'))) fail('render', `S2 ${mode} ${w} ${part}: no Next to item ${i + 2}`);
                    }
                }
                if (h.problems.length) fail('render', `S2 ${mode} ${w}: console errors: ${h.problems.map((p) => p.text).join(' | ').slice(0, 300)}`);
                ok('render', `S2 ${mode} ${w}: ${parts.join(', ')} measured`);
            } finally { await h.close(); }
        }
    }
}

async function hintsS2() {
    const M = 'hints';
    // PUPIL: the rung follows the pupil (P-ON-7), Hint never writes (P-ON-8), live per-digit marks (SP-31), ink still
    {
        let h;
        try { h = await openPlayer(1280, 'wedo', '&mode=pupil'); } catch (e) { fail(M, `pupil We do did not open (${e.message.split('\n')[0]})`); h = null; }
        if (h) try {
            const { page } = h;
            let st = await state(page);
            if (st.items < 2 || st.items > 3) fail(M, `We do has ${st.items} items (2-3)`);
            const plan = st.plan && st.plan.wedo;
            if (!plan || plan.some((it, i) => it.rung !== Math.min(3, i + 1))) fail(M, `the plan's rungs are ${plan ? plan.map((x) => x.rung).join(',') : '-'} (1, 2, 3)`);
            // item 1 at rung 1: grey working + the next step's sentence; Hint at rung 1 writes nothing
            if (st.rung !== 1) fail(M, `item 1 opens at rung ${st.rung}, not 1`);
            if (!(await greyCount(page))) fail(M, 'rung 1: no grey working marks in the cell');
            if (!st.words || st.words !== st.nextSentence) fail(M, `rung 1: the words "${st.words}" are not the next step's sentence "${st.nextSentence}"`);
            await press(page, 'h');
            if ((await inputsOf(page)).some(Boolean)) fail(M, 'P-ON-8: a hint wrote into an answer box (item 1)');
            // a right answer: every typed box marked right, live
            await fillAns(page, st.itemAns);
            let lm = await liveMarks(page);
            if (lm.filter((x) => x.v).some((x) => x.mark !== 'ok' || !x.badge)) fail(M, `SP-31: the right answer ${st.itemAns} is not marked right per digit, live (${JSON.stringify(lm)})`);
            await act(page, 'check');
            st = await state(page);
            if (st.checked !== 'right') fail(M, `Check on the right answer: ${st.checked}`);
            await act(page, 'next');
            st = await state(page);
            if (st.item !== 1 || st.rung !== 2) fail(M, `after a right item 1: item ${st.item + 1} at rung ${st.rung} (want item 2 at rung 2)`);
            if (!st.words || st.words !== st.nextSentence) fail(M, `rung 2: the words "${st.words}" are not the next step's sentence`);
            const g2 = await greyCount(page);
            const ink2 = await page.evaluate(inkMarksInPage);
            // a wrong answer: the wrong digit marked live; Check keeps the rung
            const wrong = String(Number(st.itemAns) + 1);
            await fillAns(page, wrong);
            lm = await liveMarks(page);
            if (!lm.some((x) => x.mark === 'bad' && x.badge)) fail(M, `SP-31: the wrong answer ${wrong} shows no live wrong-digit mark (${JSON.stringify(lm)})`);
            if (SHOTS) { mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: join(SHOTS, 'wedo-pupil-1280-wrong-live.png') }); }
            await act(page, 'check');
            if (SHOTS) await page.screenshot({ path: join(SHOTS, 'wedo-pupil-1280-wrong-checked.png') });
            st = await state(page);
            if (st.checked !== 'wrong' || st.rung !== 2) fail(M, `a wrong Check: ${st.checked}, rung ${st.rung} (want wrong, rung kept at 2)`);
            const before = await inputsOf(page);
            await act(page, 'hint');
            st = await state(page);
            const after = await inputsOf(page);
            if (st.rung !== 1) fail(M, `Hint at rung 2 opened rung ${st.rung} (want 1)`);
            if (JSON.stringify(before) !== JSON.stringify(after)) fail(M, `P-ON-8: Hint changed the answer boxes ${JSON.stringify(before)} -> ${JSON.stringify(after)}`);
            if (!((await greyCount(page)) > g2)) fail(M, 'rung 1 (after Hint) draws no more grey working than rung 2');
            const ink1 = await page.evaluate(inkMarksInPage);
            const at = new Map(ink1.map((x) => [x.key, x]));
            const moved = ink2.filter((x) => { const y = at.get(x.key); return y && (Math.abs(y.x - x.x) > 1 || Math.abs(y.y - x.y) > 1); });
            if (moved.length) fail(M, `ink-still: ${moved.length} black mark(s) moved between rung 2 and rung 1 (${moved[0].key})`);
            await fillAns(page, st.itemAns);
            await act(page, 'check');
            await act(page, 'next');
            st = await state(page);
            if (st.items === 3) {
                if (st.item !== 2 || st.rung !== 3) fail(M, `after a right item 2: item ${st.item + 1} at rung ${st.rung} (want item 3 at rung 3)`);
                const hl = await page.evaluate(() => { const e = document.querySelector('#mqLessonPlayer .mq-lp-steps .mq-lp-step.is-now'); return e ? e.textContent.trim() : ''; });
                if (st.words !== 'What comes next?' || !hl) fail(M, `rung 3: words "${st.words}", highlighted Steps row "${hl}" (want "What comes next?" and the next step's row)`);
            }
            if (h.problems.length) fail(M, `pupil: console errors: ${h.problems.map((p) => p.text).join(' | ').slice(0, 300)}`);
        } finally { await h.close(); }
    }
    // PUPIL: a wrong item keeps the rung for the next item
    {
        let h;
        try { h = await openPlayer(1280, 'wedo', '&mode=pupil'); } catch (e) { h = null; fail(M, 'pupil We do (2) did not open'); }
        if (h) try {
            const { page } = h;
            let st = await state(page);
            await fillAns(page, String(Number(st.itemAns) + 1));
            await act(page, 'check');
            await act(page, 'next');
            st = await state(page);
            if (st.item !== 1 || st.rung !== 1) fail(M, `after a wrong item 1 the next item opens at rung ${st.rung} (P-ON-7: a wrong Check keeps the rung, 1)`);
            else ok(M, 'pupil: rungs 1 -> 2 -> 3 on right items, a wrong Check keeps the rung, Hint writes nothing, live per-digit marks, ink still');
        } finally { await h.close(); }
    }
    // BOARD: the teacher drives the rung with Hint / Next; Show answer is the teacher's (A), never a hint
    {
        let h;
        try { h = await openPlayer(1280, 'wedo', '&mode=board'); } catch (e) { h = null; fail(M, 'board We do did not open'); }
        if (h) try {
            const { page } = h;
            let st = await state(page);
            const seen = [];
            for (let i = 0; i < st.items; i++) {
                st = await state(page);
                seen.push(`${st.item + 1}@${st.rung}`);
                if (st.rung !== Math.min(3, i + 1)) fail(M, `board item ${i + 1} opens at rung ${st.rung} (want ${Math.min(3, i + 1)})`);
                while (st.rung > 1) {
                    const r0 = st.rung;
                    await act(page, 'hint');
                    st = await state(page);
                    if (st.rung !== r0 - 1) { fail(M, `board Hint at rung ${r0} -> ${st.rung}`); break; }
                    if ((await inputsOf(page)).some(Boolean)) fail(M, `P-ON-8: board Hint wrote into an answer box (item ${i + 1})`);
                }
                if (i < st.items - 1) await act(page, 'next');
            }
            if (!(await act(page, 'show'))) fail(M, 'board: no Show answer control on We do');
            else { const v = (await inputsOf(page)).join(''); st = await state(page); if (v !== String(st.itemAns)) fail(M, `board Show answer shows "${v}", not ${st.itemAns}`); }
            ok(M, `board: items open at rungs ${seen.join(', ')}, Hint lowers the rung and writes nothing, Show answer reveals`);
        } finally { await h.close(); }
    }
    // WARM-UP (board): Check marks it; a miss shows the "If missed" line (the Prerequisite Check's route), in chrome. It names a
    // lesson code for the teacher; a pupil gets Show me instead (--help-stays, --screen-words; critic pupil r1 F7)
    {
        let h;
        try { h = await openPlayer(1280, 'warmup', '&mode=board'); } catch (e) { h = null; fail(M, 'board Warm-up did not open'); }
        if (h) try {
            const { page } = h;
            let st = await state(page);
            await fillAns(page, String(Number(st.itemAns) + 1));
            await act(page, 'check');
            st = await state(page);
            const fb = await page.evaluate(() => { const e = document.querySelector('#mqLessonPlayer .mq-lp-fb'); return e && e.offsetParent !== null ? e.textContent.replace(/\s+/g, ' ').trim() : ''; });
            if (st.checked !== 'wrong') fail(M, `Warm-up wrong Check: ${st.checked}`);
            if (st.ifMissed && !/If missed/.test(fb)) fail(M, `Warm-up miss: no "If missed" line (feedback "${fb}")`);
            if (!st.ifMissed) notes.push(`Warm-up item 1 (${st.itemText}) has no Prerequisite Check route: no "If missed" line expected`);
            await fillAns(page, st.itemAns);
            await act(page, 'check');
            st = await state(page);
            if (st.checked !== 'right') fail(M, `Warm-up right Check: ${st.checked}`);
            else ok(M, `Warm-up: Check marks it, a miss shows "${fb.slice(0, 80)}"`);
        } finally { await h.close(); }
    }
    // PUPIL I do reads itself, only while sound is on (D6, A17)
    {
        let h;
        try { h = await openPlayer(1280, 'ido', '&mode=pupil'); } catch (e) { h = null; fail(M, 'pupil I do did not open'); }
        if (h) try {
            const { page } = h;
            await page.evaluate(() => { window.setTTS(false); window.speechSynthesis && (window.speechSynthesis.speak = () => {}); });
            await press(page, 'ArrowRight');
            let st = await state(page);
            if (st.autoSpoke) fail(M, `A17: pupil I do spoke "${st.autoSpoke}" with sound off`);
            await page.evaluate(() => window.setTTS(true));
            await press(page, 'ArrowLeft');
            st = await state(page);
            const words = await page.evaluate(() => (document.querySelector('.mq-lp-words') || {}).textContent || '');
            if (!st.autoSpoke || !st.autoSpoke.startsWith(words)) fail(M, `D6: pupil I do with sound on did not read "${words}" (spoke "${st.autoSpoke}")`);
            else ok(M, 'pupil I do reads each step itself with sound on, never with sound off (A17)');
        } finally { await h.close(); }
    }
}

async function anyPartS2() {
    const M = 'any-part';
    for (const mode of ['board', 'pupil']) {
        for (const part of ['warmup', 'ido', 'wedo', 'youdo', 'exit']) {
            let h;
            try { h = await openPlayer(1280, part, `&mode=${mode}`); } catch (e) { fail(M, `S2 ${mode} ?part=${part}: did not open`); continue; }
            try {
                const { page } = h;
                const s0 = await state(page);
                const shows = await page.evaluate(() => (document.querySelector('.mq-lp-cell, .mq-lp-stage #questionPaper') ? 'cell' : document.querySelector('.mq-lp-stage [data-soon]') ? 'soon' : 'none'));
                const want = ['youdo', 'exit'].includes(part) && !S3 ? 'soon' : 'cell';
                if (s0.part !== part || s0.mode !== mode || shows !== want) fail(M, `S2 ${mode} ?part=${part} opened ${s0.part} (${s0.mode}, stage ${shows}, want ${want})`);
                for (const to of ['warmup', 'ido', 'wedo', 'youdo', 'exit'].filter((x) => x !== part)) {
                    await gotoPart(page, to);
                    const t = await state(page);
                    if (t.part !== to) fail(M, `S2 ${mode} from ${part}: the part bar did not jump to ${to}`);
                }
            } finally { await h.close(); }
        }
    }
    // pupil mode resumes at the last part reached (D4); a link with ?part= opens that part
    let h;
    try { h = await openPlayer(1280, 'wedo', '&mode=pupil'); } catch (e) { fail(M, 'S2 resume: pupil did not open'); return; }
    try {
        const { page } = h;
        // lead ruling A30-5: with no progress record for the lesson's practice skill, reaching a part creates NONE
        const made = await page.evaluate(() => { const sk = window.lessonPlayerState().practice; const sp = (window.state && window.state.skillProgress) || {}; return { sk, has: !!sp[sk] }; });
        if (!A30) { /* A30-5 off on this backtest checkout */ }
        else if (!made.sk) fail(M, 'A30-5: the player exposes no practice skill');
        else if (made.has) fail(M, `A30-5: reaching a part created a progress record for ${made.sk} (lead ruling: never create a 0-attempt record)`);
        else ok(M, 'A30-5: no progress record is created just to store the part reached');
        // resume needs a record the pupil already has (A30-5): give one, as a pupil who has practised the skill has, then reach We do again
        await page.evaluate(async (lesson) => {
            const sk = window.lessonPlayerState().practice;
            window.state.skillProgress[sk] = window.state.skillProgress[sk] || { correct: 1, total: 1, streak: 1, bestStreak: 1, mastery: 0, lastPracticed: Date.now(), history: [] };
            window.closeLessonPlayer(); await window.openLessonPlayer(`?lesson=${encodeURIComponent(lesson)}&part=wedo&mode=pupil`);
        }, LESSON);
        await H.waitFor(page, () => window.lessonPlayerState().ready, 90000, 'reopened at We do');
        await page.evaluate(async (lesson) => { history.replaceState({}, '', `/index.html?lesson=${encodeURIComponent(lesson)}&mode=pupil`); window.closeLessonPlayer(); await window.openLessonPlayer(`?lesson=${encodeURIComponent(lesson)}&mode=pupil`); }, LESSON);
        await H.waitFor(page, () => window.lessonPlayerState().ready, 90000, 'resumed');
        const s = await state(page);
        if (s.part !== 'wedo') fail(M, `D4: pupil mode reopened at ${s.part}, not the last part reached (We do)`);
        else ok(M, 'S2: Warm-up and We do open as cells by URL in both modes, the part bar jumps, pupil mode resumes at the last part reached, You do and Exit open too');
    } finally { await h.close(); }
}

/** D2 seeds and paper parity of the Warm-up and We do (browser). */
async function unitS2(mods) {
    const { P } = mods;
    if (typeof P.partSeed !== 'function') { fail('unit', 'D2: plan.js has no partSeed(S, part, i)'); return; }
    const S = 1000;
    const want = { warmup: 1100, wedo: 1200, youdo: 1300, exit: 1900 };
    for (const [k, v] of Object.entries(want)) if (P.partSeed(S, k, 0) !== v || P.partSeed(S, k, 2) !== v + 2) fail('unit', `D2: partSeed(S, ${k}, i) != S + ${v - S} + i`);
    let h;
    try { h = await openPlayer(1280, 'wedo'); } catch (e) { fail('unit', 'S2: the player did not open'); return; }
    try {
        const r = await h.page.evaluate(async (lesson) => {
            const P2 = await import('/js/modules/lesson-player/plan.js');
            const ps = await import('/js/modules/print-sheet.js');
            const st = window.lessonPlayerState();
            const res = await ps.buildSheet(P2.chartRequest(P2.resolveLessonId(lesson), st.seed));
            const t = (res.lesson && res.lesson.teach) || {};
            return { plan: st.plan, warm: (t.warmQs || []).map((l) => l.map((q) => ({ text: q.text, ans: q.ans, seed: q.seed }))), wedo: (t.weDoQs || []).map((q) => ({ text: q.text, ans: q.ans, seed: q.seed })) };
        }, LESSON);
        const pw = (r.plan && r.plan.warmup) || [], pd = (r.plan && r.plan.wedo) || [];
        const paperWarm = r.warm.map((l) => l[0]).filter(Boolean).slice(0, 3);
        const same = (a, b) => a.length === b.length && a.every((x, i) => x.text === b[i].text && String(x.ans) === String(b[i].ans) && x.seed === b[i].seed);
        if (!pw.length) fail('unit', 'S2: the plan has no Warm-up items');
        else if (paperWarm.length && !same(pw, paperWarm)) fail('unit', `P-ON-5: Warm-up ${pw.map((x) => x.text).join(' | ')} != the packet's ${paperWarm.map((x) => x.text).join(' | ')}`);
        else ok('unit', `Warm-up = the packet's own (${pw.map((x) => `${x.text} [seed ${x.seed}]`).join('; ')})`);
        if (!pd.length) fail('unit', 'S2: the plan has no We do items');
        else if (r.wedo.length && !same(pd, r.wedo)) fail('unit', `P-ON-5: We do ${pd.map((x) => x.text).join(' | ')} != the packet's Guided ${r.wedo.map((x) => x.text).join(' | ')}`);
        else ok('unit', `We do = the packet's Guided cells (${pd.map((x) => `${x.text} [seed ${x.seed}]`).join('; ')})`);
    } finally { await h.close(); }
}

/* ================================================================ slice 2 critic r1 (F1-F7) */
const boxesOf = (page) => page.evaluate(() => {
    const ins = [...document.querySelectorAll('#mqLessonPlayer .mq-lp-cell input.mq-lp-in')];
    const a = document.activeElement;
    const xs = ins.map((e) => e.getBoundingClientRect().right);
    const right = xs.length ? xs.indexOf(Math.max(...xs)) : -1;
    return { n: ins.length, vals: ins.map((e) => e.value), focused: ins.indexOf(a), right };
});
/** Put one value per box (left to right), as typed. */
const setBoxes = (page, vals) => page.evaluate((v) => {
    [...document.querySelectorAll('#mqLessonPlayer .mq-lp-cell input.mq-lp-in')].forEach((e, i) => { e.value = v[i] || ''; e.dispatchEvent(new Event('input', { bubbles: true })); });
}, vals);
const fbText = (page) => page.evaluate(() => { const e = document.querySelector('#mqLessonPlayer .mq-lp-fb'); return e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; });
/** The wrong-answer feedback: its words, a non-colour mark in the strip, crosses on unused boxes (blank is right). */
const fbInfo = (page, ans) => page.evaluate((a) => {
    const fb = document.querySelector('#mqLessonPlayer .mq-lp-fb');
    const ins = [...document.querySelectorAll('#mqLessonPlayer .mq-lp-cell input.mq-lp-in')];
    const unused = ins.length > 1 ? ins.length - String(a).length : 0;
    const crossed = (i) => i.dataset.mqLp === 'bad' || !!(i.parentElement && i.parentElement.querySelector(`[data-ws-feedback][data-for="${i.id}"][data-mark="bad"]`));
    const mk = fb && fb.querySelector('svg, [data-fb-mark]');
    return { text: fb ? fb.textContent.replace(/\s+/g, ' ').trim() : '', mark: !!(mk && mk.getBoundingClientRect().width > 4), crossUnused: ins.slice(0, Math.max(0, unused)).filter((i) => !i.value && crossed(i)).length };
}, ans);
const greyKinds = (page) => page.evaluate(() => {
    const out = new Set();
    const GREY = 'rgb(148, 148, 148)';
    for (const e of document.querySelectorAll('#mqLessonPlayer .mq-lp-cell .mq-lp-draw *')) {
        if (e.closest('[data-ws-feedback]')) continue;
        const c = getComputedStyle(e);
        if (c.visibility === 'hidden' || c.display === 'none') continue;
        const q = e.getBoundingClientRect();
        if (q.width < 1 && q.height < 1) continue;
        const grey = e.matches('[data-ws-ink="trace"], [data-ws-mark="trace"]') || (c.color === GREY && [...e.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim()))
            || c.fill === GREY || c.stroke === GREY || (c.borderTopColor === GREY && parseFloat(c.borderTopWidth) > 0 && c.borderTopStyle !== 'none');
        if (grey) out.add(e.closest('.mq-cue') ? 'cue' : e.closest('.mq-hops, .mq-chops') ? 'hops' : 'mark');
    }
    return [...out].sort();
});
const inkMoved = (a, b) => { const at = new Map(b.map((x) => [x.key, x])); return a.filter((x) => { const y = at.get(x.key); return y && (Math.abs(y.x - x.x) > 1 || Math.abs(y.y - x.y) > 1); }); };

/** F1: autofocus on the ones box, per-column grading, blank Check, a wrong digit keeps the rung (pupil, every item). */
async function columnGrade() {
    const M = 'column-grade';
    let bad = 0, wrongCol = 0;
    for (const w of [820, 1024, 1280]) {
        for (const part of ['warmup', 'wedo']) {
            let h;
            try { h = await openPlayer(w, part, '&mode=pupil'); } catch (e) { fail(M, `${w} ${part}: did not open`); bad++; continue; }
            try {
                const { page } = h;
                let st = await state(page);
                for (let i = 0; i < st.items; i++) {
                    st = await state(page);
                    const tag = `pupil ${w} ${part} item ${i + 1} (${st.itemText} = ${st.itemAns})`;
                    const b = await boxesOf(page);
                    if (!b.n) { fail(M, `${tag}: no answer box`); bad++; continue; }
                    if (b.focused !== b.right) { fail(M, `${tag}: SP-32 the caret is in box ${b.focused + 1} of ${b.n}, not the ones box (box ${b.right + 1}, the right-most)`); bad++; }
                    await act(page, 'check');
                    const t0 = await fbText(page);
                    const s0 = await state(page);
                    if (!/Type your answer first/i.test(t0) || s0.checked) { fail(M, `${tag}: a blank Check said "${t0}" (graded ${s0.checked || 'nothing'})`); bad++; }
                    const ans = String(st.itemAns);
                    if (b.n > ans.length) {
                        // the right digits, one column to the left (a ones digit typed into the tens box)
                        const v = Array(b.n).fill('');
                        for (let j = 0; j < ans.length; j++) v[b.n - ans.length - 1 + j] = ans.charAt(j);
                        await setBoxes(page, v);
                        await act(page, 'check');
                        const s1 = await state(page);
                        wrongCol++;
                        if (s1.checked !== 'wrong') { fail(M, `${tag}: "${v.map((x) => x || '_').join('|')}" (the answer one column to the left) graded ${s1.checked}, not wrong`); bad++; }
                    }
                    // a wrong digit in the right column keeps the rung (P-ON-7)
                    const r0 = st.rung;
                    await fillAns(page, String((Number(ans) + 1) % 10 === Number(ans) ? Number(ans) + 2 : Number(ans) + 1));
                    await act(page, 'check');
                    const s2 = await state(page);
                    if (s2.checked !== 'wrong') { fail(M, `${tag}: a wrong answer graded ${s2.checked}`); bad++; }
                    if (part === 'wedo' && s2.rung !== r0) { fail(M, `${tag}: a wrong Check moved the rung ${r0} -> ${s2.rung}`); bad++; }
                    await fillAns(page, ans);
                    await act(page, 'check');
                    if (i < st.items - 1) await act(page, 'next');
                }
            } finally { await h.close(); }
        }
    }
    if (!wrongCol) notes.push(`${M}: no item had a spare column to type into (the wrong-column case did not run)`);
    if (!bad) ok(M, `pupil 820 / 1024 / 1280: the caret starts in the ones box, a blank Check grades nothing, the answer one column left is wrong (${wrongCol} items), a wrong digit keeps the rung`);
}

/** F2 (board ink still on every rung change) and, at 1366 board, F3 (Show me). */
async function boardInk() {
    const M = 'board-ink';
    let bad = 0;
    for (const w of [1920, 1366, 1024]) {
        let h;
        try { h = await openPlayer(w, 'wedo', '&mode=board'); } catch (e) { fail(M, `${w}: did not open`); bad++; continue; }
        try {
            const { page } = h;
            let st = await state(page);
            for (let i = 0; i < st.items; i++) {
                st = await state(page);
                let prev = await page.evaluate(inkMarksInPage);
                while (st.rung > 1) {
                    const r0 = st.rung;
                    if (!(await act(page, 'hint'))) { fail(M, `board ${w} item ${i + 1}: no Hint at rung ${r0}`); bad++; break; }
                    st = await state(page);
                    const now = await page.evaluate(inkMarksInPage);
                    const mv = inkMoved(prev, now);
                    if (mv.length) { const y = now.find((x) => x.key === mv[0].key); fail(M, `board ${w} item ${i + 1} rung ${r0} -> ${st.rung}: ${mv.length} black mark(s) moved (${mv[0].key} by ${Math.round(y.x - mv[0].x)}, ${Math.round(y.y - mv[0].y)} px)`); bad++; }
                    prev = now;
                }
                if (i < st.items - 1) await act(page, 'next');
            }
            // Show me on the board: the last item back at its opening rung is not reachable (rungs only fall); a fresh open
            // of item 3 (rung 3), two wrong Checks, Show me
            await page.evaluate(() => window.closeLessonPlayer());
        } finally { await h.close(); }
        try { h = await openPlayer(w, 'wedo', '&mode=board'); } catch (e) { continue; }
        try {
            const { page } = h;
            await act(page, 'next'); await act(page, 'next');
            let st = await state(page);
            const before = await page.evaluate(inkMarksInPage);
            for (let k = 0; k < 2; k++) { await fillAns(page, String(Number(st.itemAns) + 1)); await act(page, 'check'); }
            await act(page, 'hint');
            st = await state(page);
            const mv = inkMoved(before, await page.evaluate(inkMarksInPage));
            if (mv.length) { fail(M, `board ${w} item 3: Show me moved ${mv.length} black mark(s) (${mv[0].key})`); bad++; }
        } finally { await h.close(); }
    }
    if (!bad) ok(M, 'board 1920 / 1366 / 1024: no black mark moved on any rung change (Hint, Show me)');
}

/** F3: after two wrong Checks, "Show me" opens rung 1 (P-ON-7). */
async function showMe() {
    const M = 'showme';
    let h;
    try { h = await openPlayer(1280, 'wedo', '&mode=pupil'); } catch (e) { fail(M, 'pupil We do did not open'); return; }
    try {
        const { page } = h;
        let st = await state(page);
        for (let i = 0; i < st.items - 1; i++) { st = await state(page); await fillAns(page, st.itemAns); await act(page, 'check'); await act(page, 'next'); }
        st = await state(page);
        const r0 = st.rung;
        if (r0 < 2) { fail(M, `the last item opens at rung ${r0}; Show me needs a rung above 1`); return; }
        for (let k = 0; k < 2; k++) { await fillAns(page, String(Number(st.itemAns) + 1)); await act(page, 'check'); }
        const lbl = await page.evaluate(() => { const b = document.querySelector('#mqLessonPlayer .mq-lp-bar [data-act="hint"]'); return b && !b.hidden ? b.textContent.trim() : ''; });
        if (lbl !== 'Show me') fail(M, `after two wrong Checks the hint control reads "${lbl}", not "Show me"`);
        await act(page, 'hint');
        st = await state(page);
        if (st.rung !== 1) fail(M, `P-ON-7: Show me at rung ${r0} opened rung ${st.rung}, not rung 1`);
        else ok(M, `two wrong Checks at rung ${r0} -> "Show me" -> rung 1`);
    } finally { await h.close(); }
}

/** F4: rung 1 draws only the chart's state-1 marks (the I do step 1), never a later step's (the dot card). */
async function rung1Marks() {
    const M = 'rung1-marks';
    let h;
    try { h = await openPlayer(1280, 'ido', '&mode=board'); } catch (e) { fail(M, 'board did not open'); return; }
    try {
        const { page } = h;
        const chart1 = await greyKinds(page);
        await gotoPart(page, 'wedo');
        let st = await state(page);
        let bad = 0;
        for (let i = 0; i < st.items; i++) {
            st = await state(page);
            let two = [];
            while (st.rung > 1) { two = await greyKinds(page); if (!(await act(page, 'hint'))) break; st = await state(page); }
            const k = await greyKinds(page);
            const extra = k.filter((x) => !chart1.includes(x) && x !== 'cue');
            const lost = two.filter((x) => !k.includes(x));
            if (lost.length) { fail(M, `item ${i + 1}: the last hint takes ${lost.join(', ')} away`); bad++; }
            if (!k.length) { fail(M, `item ${i + 1} rung 1 draws no grey working`); bad++; }
            if (extra.length) { fail(M, `item ${i + 1} rung 1 draws grey ${extra.join(', ')} - the chart's state 1 draws only ${chart1.join(', ') || 'nothing'}`); bad++; }
            if (i < st.items - 1) await act(page, 'next');
        }
        if (!bad) ok(M, `every We do item at rung 1 keeps the help of the rung before and adds the chart's state-1 marks (${chart1.join(', ')})`);
    } finally { await h.close(); }
}

/** F6: the wrong-answer feedback in words + a non-colour mark; no cross on an unused box. */
async function feedbackCheck() {
    const M = 'feedback';
    let bad = 0;
    for (const part of ['warmup', 'wedo']) {
        let h;
        try { h = await openPlayer(1024, part, '&mode=pupil'); } catch (e) { fail(M, `${part}: did not open`); bad++; continue; }
        try {
            const { page } = h;
            let st = await state(page);
            for (let i = 0; i < st.items; i++) {
                st = await state(page);
                const ans = String(st.itemAns);
                await fillAns(page, String(Number(ans) + 1 === 10 && ans.length === 1 ? Number(ans) - 1 : Number(ans) + 1));
                await act(page, 'check');
                const f = await fbInfo(page, ans);
                const tag = `pupil 1024 ${part} item ${i + 1}`;
                if (!/Not yet/i.test(f.text)) { fail(M, `${tag}: a wrong Check says "${f.text}" (no "Not yet")`); bad++; }
                if (/\b(red|green|orange|blue)\b/i.test(f.text)) { fail(M, `${tag}: the feedback leans on colour: "${f.text}"`); bad++; }
                if (!f.mark) { fail(M, `${tag}: no non-colour mark (drawn cross) in the feedback strip`); bad++; }
                if (f.crossUnused) { fail(M, `${tag}: ${f.crossUnused} unused box(es) (blank is right) carry a cross`); bad++; }
                if (i < st.items - 1) await act(page, 'next');
            }
        } finally { await h.close(); }
    }
    if (!bad) ok(M, 'a wrong Check is told in words (no colour word) with a drawn cross in the strip; no unused box is crossed');
}

/** F5: board Warm-up digits >= the signed size at every width, >= 0.25 digit clear under the drawing's lowest ink. */
async function warmupBond() {
    const M = 'warmup-bond';
    let bad = 0;
    for (const w of WIDTHS) {
        let h;
        try { h = await openPlayer(w, 'warmup', '&mode=board'); } catch (e) { fail(M, `${w}: did not open`); bad++; continue; }
        try {
            const { page } = h;
            let st = await state(page);
            for (let i = 0; i < st.items; i++) {
                st = await state(page);
                const m = await page.evaluate(measureInPage);
                const foot = await page.evaluate(() => {
                    const cell = document.querySelector('#mqLessonPlayer .mq-lp-cell');
                    const cq = cell.getBoundingClientRect();
                    const inner = cq.bottom - (parseFloat(getComputedStyle(cell).borderBottomWidth) || 0);
                    let low = -Infinity;
                    // (ink only: SVG shapes, bordered boxes, answer inputs, text - never a layout box's empty padding)
                    for (const e of cell.querySelectorAll('.mq-lp-draw *')) {
                        if (e.closest('[data-ws-feedback]')) continue;
                        const c = getComputedStyle(e);
                        if (c.display === 'none' || c.visibility === 'hidden') continue;
                        const q = e.getBoundingClientRect();
                        if (!(q.width > 0.5 && q.height > 0.5)) continue;
                        const shape = e instanceof SVGElement && ['path', 'text', 'rect', 'circle', 'ellipse', 'line', 'polygon', 'polyline'].includes(e.tagName);
                        const border = !(e instanceof SVGElement) && ['Top', 'Bottom', 'Left', 'Right'].some((sd) => parseFloat(c[`border${sd}Width`]) > 0 && c[`border${sd}Style`] !== 'none');
                        if (shape || border || e.tagName === 'INPUT') low = Math.max(low, q.bottom);
                        // (a digit in a writing box is drawn inside the box: its text line box, taller than the glyph, is clipped to it)
                        for (const n of e.childNodes) if (n.nodeType === 3 && n.nodeValue.trim()) { const rg = document.createRange(); rg.selectNodeContents(n); low = Math.max(low, border ? Math.min(q.bottom, rg.getBoundingClientRect().bottom) : rg.getBoundingClientRect().bottom); }
                    }
                    return inner - low;
                });
                const t = DIGIT_TARGET(w);
                const tag = `board ${w} warm-up item ${i + 1} (${st.itemText})`;
                if (m.digitPx < t - 1) { fail(M, `${tag}: digits ${m.digitPx.toFixed(0)} px under the signed ${t} px`); bad++; }
                if (foot < 0.25 * m.digitPx - 0.5) { fail(M, `${tag}: ${foot.toFixed(0)} px under the drawing's lowest ink (want >= 0.25 digit, ${(0.25 * m.digitPx).toFixed(0)} px)`); bad++; }
                console.log(`       ${tag}: digits ${m.digitPx.toFixed(0)} px (signed ${t}), foot ${foot.toFixed(0)} px`);
                if (i < st.items - 1) await act(page, 'next');
            }
        } finally { await h.close(); }
    }
    if (!bad) ok(M, `board Warm-up at ${WIDTHS.join(' / ')}: digits >= signed, >= 0.25 digit clear under the drawing`);
}

/** F7: the pupil card fills the stage on a computer (A22b): < 30 % of the room between the bars outside the card. */
async function pupilFill(all = false) {
    const M = all ? 'pupil-fill-all' : 'pupil-fill';
    let bad = 0;
    for (const w of WIDTHS.filter((x) => all || x >= 1200)) {
        let h;
        try { h = await openPlayer(w, 'ido', '&mode=pupil'); } catch (e) { fail(M, `${w}: did not open`); bad++; continue; }
        try {
            const { page } = h;
            for (const part of ['ido', 'warmup', 'wedo']) {
                if (part !== 'ido') await gotoPart(page, part);
                // (the I do card is measured and reported, not judged: its step-1 reserved rows (answer row, hops, Say line)
                // bind it to H13 before it can fill the stage at the 70 px cap - open for a lead ruling)
                const f = await page.evaluate(() => {
                    const r = document.getElementById('mqLessonPlayer');
                    const T = r.querySelector('.mq-lp-top').getBoundingClientRect().bottom, B = r.querySelector('.mq-lp-bar').getBoundingClientRect().top;
                    const W = window.innerWidth;
                    const area = (q) => Math.max(0, Math.min(q.right, W) - Math.max(q.left, 0)) * Math.max(0, Math.min(q.bottom, B) - Math.max(q.top, T));
                    const used = [...r.querySelectorAll('.mq-lp-stage .mq-lp-cell, .mq-lp-stage .mq-lp-steps, .mq-lp-stage .mq-lp-fb, .mq-lp-stage .mq-lp-pad')].filter((e) => e.offsetParent !== null).reduce((a, e) => a + area(e.getBoundingClientRect()), 0);
                    return { empty: 1 - used / Math.max(1, W * (B - T)), digit: Number(r.dataset.digitPx) || 0 };
                });
                const tag = `pupil ${w} ${part}`;
                if (part === 'ido' && all && f.empty >= 0.40) { fail(M, `${tag}: ${(f.empty * 100).toFixed(1)} % of the room between the bars is outside the I do card and its Steps (< 40 %: its cell is its content's height, the board's A22 contract, judged < 30 % of the stage by --render)`); bad++; }
                else if (part === 'ido' && all) { /* within the board's contract */ }
                else if (f.empty >= 0.30 && part === 'ido') notes.push(`${tag}: ${(f.empty * 100).toFixed(1)} % of the room between the bars is outside the I do card (H13-bound at step 1; not judged, open for the lead)`);
                else if (f.empty >= 0.30) { fail(M, `${tag}: ${(f.empty * 100).toFixed(1)} % of the room between the bars is outside the card (< 30 %)`); bad++; }
                const [lo, hi] = !process.env.MQ_ROOT || all ? [0.85 * DIGIT_TARGET(w), DIGIT_TARGET(w) * 1.25] : [56, 70];   // (0.85: a drawing that fills the stage's height, --render's own note)
                if (part === 'ido' && !all) { /* the I do's size: --pupil-fill-all */ } else if (f.digit < lo - 1 || f.digit > hi + 1) { fail(M, `${tag}: digits ${f.digit} px outside [${lo}, ${Math.round(hi)}]`); bad++; }
                console.log(`       ${tag}: ${(f.empty * 100).toFixed(1)} % outside the card, digits ${f.digit} px`);
            }
        } finally { await h.close(); }
    }
    if (!bad) ok(M, all ? 'pupil I do, Warm-up and We do fill the stage at every width (< 30 % outside)' : 'the pupil Warm-up / We do card fills the stage on a computer (< 30 % outside it), digits in their window');
}

async function boardKeys() {
    const M = 'board-keys';
    let bad = 0;
    for (const part of ['warmup', 'wedo']) for (const kind of ['blank', 'wrong', 'right']) {
        const h = await openPlayer(1366, part, '&mode=board');
        try {
            const { page } = h;
            const st = await state(page);
            const ans = String(st.itemAns);
            await page.click('.mq-lp-cell input.mq-lp-in:last-of-type');
            const ins = await page.$$('.mq-lp-cell input.mq-lp-in');
            await ins[ins.length - 1].click();
            if (kind === 'right') { if (ins.length > 1 && ans.length > 1) await fillAns(page, ans); else await page.keyboard.type(ans); }
            if (kind === 'wrong') await page.keyboard.type(String((Number(ans.slice(-1)) + 1) % 10));
            await page.keyboard.press('Enter');
            await sleep(120);
            const s1 = await state(page);
            if ((s1.checked || 'blank') !== kind) { fail(M, `${part}: a ${kind} Check graded "${s1.checked}"`); bad++; }
            await press(page, 'ArrowRight');
            const s2 = await state(page);
            if (s2.part === s1.part && s2.item === s1.item) { fail(M, `${part}: after a ${kind} Check the clicker's Next does nothing`); bad++; }
            if (kind === 'right') {
                await press(page, 'ArrowLeft');
                await press(page, 'a');
                const look = () => page.evaluate(() => ({ v: document.querySelector('.mq-lp-cellwrap').dataset.verdict || '', b: document.querySelectorAll('.mq-lp-badge').length, t: [...document.querySelectorAll('.mq-lp-cell input.mq-lp-in')].map((x) => x.value).join('') }));
                const a = await look();
                if (a.v || a.b || a.t !== ans) { fail(M, `${part}: the shown answer reads "${a.t}" with verdict "${a.v}" and ${a.b} mark(s)`); bad++; }
                await press(page, 'a');
                if ((await look()).t) { fail(M, `${part}: Answer does not hide again`); bad++; }
            }
        } finally { await h.close(); }
    }
    if (!bad) ok(M, 'board: Next works after a blank, wrong and right Check; Answer clears the verdict and hides again');
}

/** The answer boxes, left to right, and their verdict. */
const boxLook = (page) => page.evaluate(() => ({ v: [...document.querySelectorAll('.mq-lp-cell input.mq-lp-in')].map((x) => x.value), verdict: document.querySelector('.mq-lp-cellwrap').dataset.verdict || '', fb: document.querySelector('.mq-lp-fb').textContent, focus: document.activeElement && document.activeElement.matches('.mq-lp-in') ? [...document.querySelectorAll('.mq-lp-cell input.mq-lp-in')].indexOf(document.activeElement) : -1 }));
/** Click box j (from the right, 0 = ones) with one real tap. */
const tapBox = async (page, j = 0) => { const ins = await page.$$('.mq-lp-cell input.mq-lp-in'); await ins[ins.length - 1 - j].click(); };
/** Type an answer the way the screen asks: ones first in digit boxes, else as read. */
const typeAns = async (page, ans) => { const n = (await inputsOf(page)).length; await page.keyboard.type(n > 1 ? [...ans].reverse().join('') : ans); };
const offBy = (ans) => ans.slice(0, -1) + String((Number(ans.slice(-1)) + 1) % 10);

async function retry() {
    const M = 'retry';
    let bad = 0;
    const no = (m) => { fail(M, m); bad++; };
    await Promise.all([['pupil', 'warmup'], ['pupil', 'wedo'], ['board', 'warmup'], ['board', 'wedo']].map(async ([mode, part]) => {
        const h = await openPlayer(1366, part, `&mode=${mode}`);
        try {
            const { page } = h, at = (i) => `${mode} ${part} item ${i + 1}`;
            const n = (await state(page)).items;
            for (let i = 0; i < n; i++) {
                const ans = String((await state(page)).itemAns), wrong = offBy(ans);
                await tapBox(page); await typeAns(page, wrong);
                await act(page, 'check');
                if ((await state(page)).checked !== 'wrong') no(`${at(i)}: "${wrong}" is not told as wrong`);
                await tapBox(page);
                const a = await boxLook(page);
                if (a.v[a.v.length - 1]) no(`${at(i)}: a tap on the wrong box does not empty it`);
                if (a.verdict || /Not yet/.test(a.fb)) no(`${at(i)}: the old verdict stays while the answer is changed`);
                for (let q = 0; q < 3; q++) await page.keyboard.press('Backspace');
                await tapBox(page); await typeAns(page, ans.length > 1 && a.v.length > 1 ? ans.slice(-1) : ans);
                await act(page, 'check');
                const b = await state(page);
                if (b.checked !== 'right') no(`${at(i)}: the right answer after a tap is judged "${b.checked}" (boxes ${(await boxLook(page)).v.join('|')})`);
                if (mode === 'board') {
                    await act(page, 'show'); await tapBox(page); await typeAns(page, wrong);
                    const c = await boxLook(page);
                    if (c.v.join('') !== wrong) no(`${at(i)}: a shown answer cannot be typed over (${c.v.join('|')})`);
                }
                if (i < n - 1) await act(page, 'next');
            }
            if (mode === 'pupil' && part === 'wedo') {
                while ((await state(page)).item > 0) await act(page, 'back');
                const ans = String((await state(page)).itemAns), ones = ans.slice(-1), bad1 = String((Number(ones) + 1) % 10);
                for (const [how, keys] of [['typed over', []], ['after Backspace', ['Backspace']]]) {
                    await page.evaluate(() => document.querySelectorAll('.mq-lp-cell input.mq-lp-in').forEach((x) => { x.value = ''; x.dispatchEvent(new Event('input', { bubbles: true })); }));
                    await tapBox(page); await page.keyboard.type(bad1);
                    for (const x of keys) await page.keyboard.press(x);
                    await page.keyboard.type(ones);
                    const v = (await boxLook(page)).v;
                    if (v[v.length - 1] !== ones || (v.length > 1 && ans.length === 1 && v[v.length - 2])) no(`${at(0)}: a wrong digit ${how} leaves ${v.join('|')}`);
                }
                const v0 = await boxLook(page);
                if (v0.v.length > 1 && v0.focus === v0.v.length - 2) { await page.keyboard.press('Backspace'); if ((await boxLook(page)).focus !== v0.v.length - 1) no(`${at(0)}: Backspace in the empty tens box does not go back to the ones (SP-20)`); }
            }
        } catch (e) { no(`${mode} ${part}: ${e.message}`); } finally { await h.close(); }
    }));
    if (!bad) ok(M, 'a wrong answer is put right by a tap, by typing over it and by Backspace, in both parts and modes; its verdict goes');
}

/** The keypad and what it must keep clear of, as drawn. */
const padLook = (page) => page.evaluate(() => {
    const R = (e) => { const q = e.getBoundingClientRect(); return { x: q.left, y: q.top, r: q.right, b: q.bottom, w: q.width, h: q.height }; };
    const seen = (e) => e.offsetParent !== null && getComputedStyle(e).visibility !== 'hidden';
    const keys = [...document.querySelectorAll('.mq-lp-pad [data-key]')].filter(seen);
    return {
        keys: keys.map((e) => Object.assign(R(e), { key: e.dataset.key, name: e.getAttribute('aria-label') || e.textContent.trim(), off: e.disabled, font: parseFloat(getComputedStyle(e).fontSize) })),
        clear: ['.mq-lp-top', '.mq-lp-bar', '.mq-lp-cell', '.mq-lp-fb', '.mq-lp-steps'].flatMap((q) => [...document.querySelectorAll(q)].filter(seen).map((e) => Object.assign(R(e), { q }))),
        modes: [...document.querySelectorAll('.mq-lp-cell input.mq-lp-in')].map((e) => e.getAttribute('inputmode')),
        W: innerWidth, H: innerHeight,
    };
});

async function keypad() {
    const M = 'keypad';
    let bad = 0;
    const no = (m) => { fail(M, m); bad++; };
    const views = [...WIDTHS.filter((w) => w !== BOARD_W).map((w) => [w, HEIGHT(w)]), [1366, 650]];
    const one = async ([w, hh, part]) => {
        const at = `pupil ${w}x${hh} ${part}`, touch = w < 1200;
        const h = await openPlayer(w, part, '&mode=pupil', { height: hh, hasTouch: touch });
        try {
            const { page } = h;
            const tap = async (key) => {
                const e = await page.$(`.mq-lp-pad [data-key="${key}"]`);
                if (!e) throw new Error(`no ${key} key`);
                if (touch) await e.tap(); else await e.click();
                await sleep(40);
            };
            const tapAns = async (ans) => { const n = (await inputsOf(page)).length; for (const d of n > 1 ? [...ans].reverse() : [...ans]) await tap(d); };
            const p = await padLook(page);
            if (p.keys.map((k) => k.key).sort().join() !== '0,1,2,3,4,5,6,7,8,9,del') { no(`${at}: the keypad shows [${p.keys.map((k) => k.key).join(' ')}], not 0-9 and Delete`); return; }
            for (const k of p.keys) {
                if (k.w < 63.5 || k.h < 63.5) no(`${at}: key ${k.key} is ${k.w.toFixed(0)} x ${k.h.toFixed(0)} px (>= 64)`);
                if (k.font < 28 && k.key !== 'del') no(`${at}: key ${k.key} is written at ${k.font} px (>= 28)`);
                if (!k.name) no(`${at}: key ${k.key} has no name`);
                if (k.x < 0 || k.y < 0 || k.r > p.W || k.b > p.H) no(`${at}: key ${k.key} is cut by the window`);
                for (const c of p.clear) if (Math.min(k.r, c.r) - Math.max(k.x, c.x) > 0.5 && Math.min(k.b, c.b) - Math.max(k.y, c.y) > 0.5) no(`${at}: key ${k.key} lies over ${c.q}`);
                for (const o of p.keys) if (o !== k && Math.min(k.r, o.r) - Math.max(k.x, o.x) > -5.5 && Math.min(k.b, o.b) - Math.max(k.y, o.y) > -5.5) no(`${at}: keys ${k.key} and ${o.key} are under 6 px apart`);
            }
            const n = (await state(page)).items;
            for (let i = 0; i < n; i++) {
                const it = `${at} item ${i + 1}`, ans = String((await state(page)).itemAns), wrong = offBy(ans);
                const l0 = await padLook(page);
                if (l0.modes.some((m) => m !== 'none')) no(`${it}: the device's own keyboard would open over the question (inputmode ${l0.modes.join()})`);
                await tapAns(wrong);
                const a = await boxLook(page);
                if (Number(a.v.join('')) !== Number(wrong)) no(`${it}: tapping ${wrong} writes "${a.v.join('|')}"`);
                if (a.focus < 0) no(`${it}: a tap on the keypad takes the caret out of its box`);
                await act(page, 'check');
                if ((await state(page)).checked !== 'wrong') no(`${it}: "${wrong}" is not told as wrong`);
                // Delete: one press takes one digit off, the last one typed first, until the answer is empty
                await tapBox(page, Math.max(0, a.v.filter(Boolean).length - 1));
                for (let q = 0; q < a.v.length + 2; q++) {
                    const b0 = (await boxLook(page)).v.join('').length;
                    if (!b0) break;
                    await tap('del');
                    const b1 = (await boxLook(page)).v.join('').length;
                    if (b1 !== b0 - 1) { no(`${it}: one Delete takes ${b0 - b1} digits off`); break; }
                }
                if ((await boxLook(page)).v.join('')) no(`${it}: Delete does not empty the answer`);
                // the caret lost (a tap on empty stage): the next key still writes
                await page.evaluate(() => { if (document.activeElement) document.activeElement.blur(); });
                await tapAns(ans);
                await act(page, 'check');
                const r = await state(page);
                if (r.checked !== 'right') no(`${it}: ${ans} by taps is judged "${r.checked}" (${(await boxLook(page)).v.join('|')})`);
                const done = await padLook(page);
                if (done.keys.some((k) => !k.off)) no(`${it}: the keys stay on after Right`);
                if (i < n - 1) { await act(page, 'next'); if ((await padLook(page)).keys.some((k) => k.off)) no(`${it}: the keys stay off on the next item`); }
            }
            await act(page, 'back');
            await page.evaluate(() => document.querySelectorAll('.mq-lp-cell input.mq-lp-in').forEach((x) => { x.value = ''; x.dispatchEvent(new Event('input', { bubbles: true })); }));
            await tapBox(page); await page.keyboard.type('4');
            if (!/4/.test((await boxLook(page)).v.join(''))) no(`${at}: the keyboard no longer types`);
            for (const q of ['ido', 'youdo']) { await gotoPart(page, q); if ((await padLook(page)).keys.length) no(`${at}: a keypad shows in ${q}`); }
            if (SHOTS) { mkdirSync(SHOTS, { recursive: true }); await gotoPart(page, part); await page.screenshot({ path: join(SHOTS, `keypad-${w}x${hh}-${part}.png`) }); }
        } catch (e) { no(`${at}: ${e.message}`); } finally { await h.close(); }
    };
    const jobs = views.flatMap(([w, hh]) => ['warmup', 'wedo'].map((part) => [w, hh, part]));
    await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) await one(jobs.shift()); }));
    const b = await openPlayer(1280, 'warmup', '&mode=board');
    try { if ((await padLook(b.page)).keys.length) no('board: a keypad shows'); if ((await padLook(b.page)).modes.some((m) => m !== 'numeric')) no('board: the answer boxes lost their own keyboard'); } finally { await b.close(); }
    if (!bad) ok(M, 'pupil: every item answered, put right and emptied with taps on the keypad alone, at every size; none on the board or outside Warm-up / We do');
}

/** Critic keypad r1: a pupil's real touches, and the typing place kept over a turn of the tablet and Next / Back. */
async function keypadTouch() {
    const M = 'keypad-touch';
    let bad = 0;
    const no = (m) => { fail(M, m); bad++; };
    const one = async (lesson, part, w, hh) => {
        const at = `pupil ${w}x${hh} ${lesson} ${part}`;
        const h = await openPlayer(w, part, `&mode=pupil${lesson === LESSON ? '' : `&lesson=${lesson}`}`, { height: hh, hasTouch: true });
        try {
            const { page } = h;
            const cdp = await page.createCDPSession();
            const spot = (q) => page.evaluate((x) => { const r = document.querySelector(x).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, q);
            const key = (d) => spot(`.mq-lp-pad [data-key="${d}"]`);
            const touch = async (type, pts) => { await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map((p, i) => ({ x: p.x, y: p.y, id: p.id === undefined ? i : p.id })) }); await sleep(40); };
            const tap = async (d) => { await (await page.$(`.mq-lp-pad [data-key="${d}"]`)).tap(); await sleep(40); };
            const val = async () => (await boxLook(page)).v;
            const empty = () => page.evaluate(() => { const x = [...document.querySelectorAll('.mq-lp-cell input.mq-lp-in')]; x.forEach((e) => { e.value = ''; e.dispatchEvent(new Event('input', { bubbles: true })); }); x[x.length - 1].focus(); });
            const boxes = (await val()).length, two = boxes > 1 ? '35' : '53';
            // two thumbs: the second key goes down before the first is lifted
            const a = Object.assign(await key(5), { id: 0 }), b = Object.assign(await key(3), { id: 1 });
            await empty(); await touch('touchStart', [a]); await touch('touchStart', [a, b]); await touch('touchEnd', [b]); await touch('touchEnd', []); await sleep(80);
            if ((await val()).join('') !== two) no(`${at}: overlapping taps on 5 and 3 write "${(await val()).join('|')}"`);
            // a hand resting on the question
            const palm = Object.assign(await spot('.mq-lp-instr'), { id: 0 });
            await empty(); await touch('touchStart', [palm]); await touch('touchStart', [palm, b]); await touch('touchEnd', [palm]); await touch('touchEnd', []); await sleep(80);
            if ((await val()).join('') !== '3') no(`${at}: with a hand resting on the screen, a tap on 3 writes "${(await val()).join('|')}"`);
            // a finger that slides inside the key, and a plain tap: once each
            await empty(); await touch('touchStart', [b]); await touch('touchMove', [{ x: b.x + 10, y: b.y, id: 1 }]); await touch('touchMove', [{ x: b.x + 20, y: b.y, id: 1 }]); await touch('touchEnd', []); await sleep(80);
            if ((await val()).join('') !== '3') no(`${at}: a finger sliding 20 px on key 3 writes "${(await val()).join('|')}"`);
            await empty(); await tap(3);
            if ((await val()).join('') !== '3') no(`${at}: one tap on 3 writes "${(await val()).join('|')}"`);
            // assistive technology presses a key without a pointer
            await empty(); await page.evaluate(() => document.querySelector('.mq-lp-pad [data-key="4"]').click());
            if ((await val()).join('') !== '4') no(`${at}: a key pressed by assistive technology writes "${(await val()).join('|')}"`);
            // the tablet turned, the caret lost, and Next then Back, each half way through the answer
            for (const how of ['turn', 'lost caret', 'next and back']) {
                await empty(); await tap(5);
                if (how === 'turn') { await page.setViewport({ width: hh, height: w, deviceScaleFactor: 1, hasTouch: true }); await sleep(500); }
                else if (how === 'lost caret') await page.evaluate(() => document.activeElement.blur());
                else { await act(page, 'next'); await act(page, 'back'); }
                await tap(3);
                if ((await val()).join('') !== two) no(`${at}: 5, ${how}, 3 writes "${(await val()).join('|')}"`);
                if (how === 'turn') { await page.setViewport({ width: w, height: hh, deviceScaleFactor: 1, hasTouch: true }); await sleep(500); }
            }
            // a wrong answer half put right, the tablet turned: the next digit still goes to the box it was meant for
            const ans = String((await state(page)).itemAns);
            if (boxes > 1 && ans.length === 2) {
                await empty(); for (const d of [...ans].reverse()) await tap((Number(d) + 1) % 10);
                await act(page, 'check'); await tap(ans[1]);
                await page.setViewport({ width: hh, height: w, deviceScaleFactor: 1, hasTouch: true }); await sleep(500);
                await tap(ans[0]);
                if ((await val()).join('') !== ans) no(`${at}: ${ans} put right digit by digit with a turn between writes "${(await val()).join('|')}"`);
                await page.setViewport({ width: w, height: hh, deviceScaleFactor: 1, hasTouch: true }); await sleep(500);
            }
            // Check answers a tap while a hand rests on the question, once
            await empty(); await tap(3);
            const chk = Object.assign(await spot('.mq-lp-check'), { id: 1 });
            await touch('touchStart', [palm]); await touch('touchStart', [palm, chk]); await touch('touchEnd', [palm]); await touch('touchEnd', []); await sleep(120);
            if (!(await state(page)).checked) no(`${at}: with a hand resting on the screen, Check does nothing`);
            // Delete from the ones box empties the whole answer
            await empty(); await tap(3); await tap(5); await tapBox(page);
            for (let q = 0; q < 2; q++) await tap('del');
            if ((await val()).join('')) no(`${at}: two Deletes from the ones box leave "${(await val()).join('|')}"`);
            await tap(5); await tap(3);
            const w1 = await val();
            if (w1.join('') !== two || (boxes > 1 && w1[boxes - 1] !== '5')) no(`${at}: 5, 3 after Delete emptied the answer writes "${w1.join('|')}"`);
            const g = await page.evaluate(() => { const c = document.querySelector('.mq-lp-check').getBoundingClientRect(), n = document.querySelector('.mq-lp-next').getBoundingClientRect(); return { gap: n.left - c.right, dy: Math.abs(n.top - c.top) }; });
            if (g.gap < 0 || g.gap > 40 || g.dy > 4) no(`${at}: Check is ${Math.round(g.gap)} px from Next, not beside it`);
        } catch (e) { no(`${at}: ${e.message}`); } finally { await h.close(); }
    };
    await Promise.all([one('skill:division:div_facts', 'warmup', 820, 1180), one(LESSON, 'warmup', 1024, 768), one(LESSON, 'wedo', 820, 1180)]);
    if (!bad) ok(M, 'overlapping taps, a resting hand and a sliding finger write each digit once; a turned tablet or Next and Back keep the typing place; Delete empties the answer');
}

/** Every wrong pattern of a two-box answer, three misses each: the words end in something to do. */
async function wrongWordsAct(no) {
    const h = await openPlayer(1366, 'wedo', '&mode=board');
    try {
        const { page } = h;
        const ans = String((await state(page)).itemAns), bad1 = offBy(ans);
        await act(page, 'check'); await tapBox(page); await page.keyboard.type(bad1);
        if (/Type your answer first/.test((await boxLook(page)).fb)) no('board wedo: "Type your answer first." stays after a digit is typed');
        for (const v of [['', bad1], [ans, ''], [bad1, bad1], ['1', ans]]) for (let k = 0; k < 3; k++) {
            await setBoxes(page, v); await act(page, 'check');
            const t = (await boxLook(page)).fb;
            if (!/(Try again|Type|Or press Show me|Clear|Fill|press Show me|ask for a hint)[^.]*\.$/.test(t)) no(`board wedo: "${v.join('|')}" miss ${k + 1} ends with nothing to do ("${t}")`);
        }
    } finally { await h.close(); }
}

/**
 * Pupil r3: over many seeds, a Warm-up's / We do's Show me never hides a number the question gives, nor states the answer;
 * the I do at 820 leaves no side of the cell over 35 % blank (H13 "or width"); after Right a stray digit changes nothing.
 */
async function pupilR3(no) {
    const h = await openPlayer(820, 'ido', '&mode=pupil');
    try {
        const { page } = h;
        const n = (await state(page)).steps;
        for (let k = 0; k < n; k++) {
            const b = await page.evaluate(() => {
                const c = document.querySelector('.mq-lp-cell').getBoundingClientRect();
                let l = Infinity, r = 0;
                for (const e of document.querySelectorAll('.mq-lp-work *')) {
                    if (getComputedStyle(e).visibility === 'hidden') continue;
                    if (![...e.childNodes].some((x) => x.nodeType === 3 && x.nodeValue.trim())) continue;
                    const g = document.createRange(); g.selectNodeContents(e); const q = g.getBoundingClientRect();
                    if (q.width) { l = Math.min(l, q.left); r = Math.max(r, q.right); }
                }
                return { left: (l - c.left) / c.width, right: (c.right - r) / c.width };
            });
            if (Math.max(b.left, b.right) > 0.35) no(`pupil 820 I do step ${k + 1}: ${Math.round(b.left * 100)} % blank on the left, ${Math.round(b.right * 100)} % on the right (H13, 35 %)`);
            await act(page, 'next');
        }
        await gotoPart(page, 'wedo');
        const ans = String((await state(page)).itemAns);
        await tapBox(page); await typeAns(page, ans); await act(page, 'check'); await page.keyboard.type('4');
        if ((await state(page)).checked !== 'right') no('pupil: a stray digit after Right undoes the answer');
        const bad = await page.evaluate(async () => {
            const { showOf } = await import('/js/modules/lesson-player/plan.js');
            if (!showOf) return ['no showOf'];
            const { generateQuestionFor: gen } = await import('/js/modules/generate-question.js');
            const { workedStepsOf } = await import('/js/modules/sheet/anchors.js');
            const { LESSONS, lessonData, practiceRef } = await import('/js/modules/lessons/library.js');
            const refs = new Map();
            for (const id of Object.keys(LESSONS)) for (const x of [...((lessonData(id) || {}).skills || []), practiceRef(id)]) if (x) { const key = x.key || `${x.categoryId}:${x.skillId}`; refs.set(key, x.opts || {}); }
            const out = [];
            for (const [key, opts] of refs) for (let s = 1; s <= 12; s++) {
                const [category, skill] = key.split(':');
                let q; try { q = gen({ category, skill, opts, seed: s }); } catch (e) { continue; }
                if (!q || !/^\d+$/.test(String(q.ans))) continue;
                const text = String(q.text).replace(/<[^>]*>/g, ' '), nums = text.match(/\d+/g) || [];
                const steps = workedStepsOf({ q: Object.assign(q, { categoryId: category, skillId: skill }) }) || [];
                const t = showOf(steps, 0, q);
                if (new RegExp(`=\\s*${q.ans}(?!\\d)`).test(t)) out.push(`${key} seed ${s} states ${q.ans}: ${t}`);
                if (nums.includes(String(q.ans)) && /\b(is|are) \?/.test(t) && !/\b(is|are) \?/.test(steps.map((x) => x.text).join(' '))) out.push(`${key} seed ${s} hides a given number: ${t}`);
            }
            return out;
        });
        bad.slice(0, 5).forEach((x) => no(`Show me: ${x}`));
    } finally { await h.close(); }
}

async function helpStays() {
    const M = 'help-stays';
    let bad = 0;
    const no = (m) => { fail(M, m); bad++; };
    await Promise.all([[1366, 'wedo'], [820, 'wedo'], [820, 'warmup']].map(async ([w, part]) => {
        const h = await openPlayer(w, part, '&mode=pupil');
        try {
            const { page } = h;
            const bar = () => page.evaluate(() => { const q = (s) => document.querySelector(s).getBoundingClientRect(); return { h: Math.round(q('.mq-lp-bar').height), over: q('.mq-lp-fb').bottom - q('.mq-lp-bar').top }; });
            const n = (await state(page)).items;
            let bar0 = 0;
            for (let i = 0; i < n; i++) {
                const tag = `${w} ${part} item ${i + 1}`;
                for (const a of ['read', 'hint']) {
                    if (part === 'warmup' && a === 'hint') continue;
                    if (a === 'hint' && (await state(page)).rung > 1) continue;
                    await tapBox(page);
                    const q = await page.evaluate((x) => { const e = document.querySelector(`.mq-lp-bar [data-act="${x}"]`).getBoundingClientRect(); return [e.x + e.width / 2, e.y + e.height / 2]; }, a);
                    await page.mouse.click(q[0], q[1]); await sleep(80); await page.keyboard.type('7');
                    if (!(await inputsOf(page)).join('').includes('7')) no(`${tag}: after ${a} a typed digit goes nowhere`);
                    if (a === 'read' && !(await state(page)).spoke.includes(String((await state(page)).itemText).replace(/<[^>]*>/g, '').trim().slice(0, 5))) no(`${tag}: Read aloud does not say the question ("${(await state(page)).spoke}")`);
                    for (let z = 0; z < 3; z++) await page.keyboard.press('Backspace');
                }
                if (!bar0) bar0 = (await bar()).h; else if ((await bar()).h !== bar0) no(`${tag}: the bar is ${(await bar()).h} px high, ${bar0} px on item 1`);
                const st = await state(page), ans = String(st.itemAns), h0 = (await bar()).h;
                if (part === 'wedo' && st.rung > 1) {
                    await page.click('.mq-lp-bar [data-act="hint"]'); await sleep(150);
                    const f = await boxLook(page);
                    if (f.focus < 0) no(`${tag}: Hint takes the caret out of the box`);
                }
                for (let k = 0; k < 2; k++) { await page.evaluate(() => document.querySelectorAll('.mq-lp-cell input.mq-lp-in').forEach((x) => { x.value = ''; x.dispatchEvent(new Event('input', { bubbles: true })); })); await tapBox(page); await typeAns(page, offBy(ans)); await page.click('.mq-lp-bar [data-act="check"]'); await sleep(80); }
                const b = await page.evaluate(() => { const x = document.querySelector('.mq-lp-bar [data-act="hint"]'); return { t: x.textContent, on: !x.disabled && getComputedStyle(x).visibility === 'visible' && x.offsetWidth > 0 }; });
                if (!b.on || b.t !== 'Show me') no(`${tag}: no Show me after two wrong Checks ("${b.t}", ${b.on ? 'on' : 'off'})`);
                else {
                    const v0 = (await inputsOf(page)).join('|');
                    await page.click('.mq-lp-bar [data-act="hint"]'); await sleep(120);
                    const s = await boxLook(page);
                    if (/Not yet/.test(s.fb) || s.fb.length < 8) no(`${tag}: Show me says nothing new ("${s.fb}")`);
                    if (new RegExp(`(=|\\bis)\\s*${ans}(?!\\d)`).test(s.fb)) no(`${tag}: Show me states the answer ("${s.fb}")`);
                    if ((await inputsOf(page)).join('|') !== v0) no(`${tag}: Show me writes in a box`);
                    if (i === 0) ok(M, `${tag}: Show me says "${s.fb}"`);
                }
                const z = await bar();
                if (part === 'wedo' && i < n - 1) { const r0 = st.rung; await tapBox(page); await typeAns(page, ans); await act(page, 'check'); await act(page, 'next'); const r1 = (await state(page)).rung; if (r1 > r0) no(`${tag}: after two misses the next item starts with less help (rung ${r0} -> ${r1})`); await act(page, 'back'); }
                if (z.h !== h0 || z.over > 0.5) no(`${tag}: the bar went ${h0} -> ${z.h} px; the strip runs ${Math.round(z.over)} px under it`);
                if (i < n - 1) await act(page, 'next');
            }
        } catch (e) { no(`${w} ${part}: ${e.message}`); } finally { await h.close(); }
    }));
    await wrongWordsAct(no);
    await pupilR3(no);
    if (!bad) ok(M, 'Every wrong answer ends in an action; Hint and Read aloud keep the caret; Show me comes after two wrong Checks in both parts; the bar keeps its height');
}

async function screenWords() {
    const M = 'screen-words';
    let bad = 0;
    const no = (m) => { fail(M, m); bad++; };
    const seen = (page) => page.evaluate(() => [...document.querySelectorAll('.mq-lp-instr, .mq-lp-step .mq-lp-t, .mq-lp-words, .mq-lp-note, .mq-lp-fb, .mq-lp-keys')].filter((e) => e.offsetWidth > 0).map((e) => e.textContent.trim()));
    await Promise.all(['pupil', 'board'].map(async (mode) => {
        const h = await openPlayer(1366, 'warmup', `&mode=${mode}`);
        try {
            const { page } = h;
            for (const part of ['warmup', 'wedo']) {
                await gotoPart(page, part);
                const n = (await state(page)).items;
                for (let i = 0; i < n; i++) {
                    const first = await seen(page);
                    if (mode === 'pupil' && (await inputsOf(page)).length > 1 && !first.some((t) => /ones digit first/.test(t))) no(`pupil ${part} item ${i + 1}: nothing says to type the ones first`);
                    await tapBox(page); await typeAns(page, offBy(String((await state(page)).itemAns))); await act(page, 'check');
                    for (const t of [...first, ...await seen(page)]) {
                        if (/(^|[.?!]\s+|\b(then|and)\s+)(write|circle|draw|shade|underline)\b/i.test(t)) no(`${mode} ${part} item ${i + 1}: paper verb in "${t}"`);
                        if (mode === 'pupil' && /Y\d\.B\d|clicker/i.test(t)) no(`pupil ${part} item ${i + 1}: teacher words in "${t}"`);
                    }
                    if (i < n - 1) await act(page, 'next');
                }
            }
            if (mode === 'pupil') {
                await gotoPart(page, 'ido');
                const st = await state(page), t = (await seen(page)).join(' / '), m = /(\d+)\s*\+\s*(\d+)/.exec(st.example);
                if (/clicker/.test(t)) no('pupil I do: the clicker key legend shows');
                if (m && m[1] !== m[2] && /Same numbers/.test(t)) no(`pupil I do: "Same numbers?" on ${m[0]}`);
            }
        } catch (e) { no(`${mode}: ${e.message}`); } finally { await h.close(); }
    }));
    const h = await openPlayer(1366, 'ido', '&mode=board&lesson=skill:division:div_facts').catch(() => null);
    if (h) {
        try {
            const { page } = h;
            await gotoPart(page, 'wedo');
            const n = (await state(page)).items || 0;
            for (let i = 0; i < n; i++) {
                const st = await state(page);
                const own = [...(String(st.itemText).match(/\d+/g) || []), ...String(st.words).match(/\d+/g) || []];
                const steps = await page.evaluate(() => [...document.querySelectorAll('.mq-lp-step .mq-lp-t')].map((e) => ({ t: e.textContent, over: e.getBoundingClientRect().right - e.closest('.mq-lp-steps').getBoundingClientRect().right })));
                if (new Set(steps.map((s) => s.t)).size < steps.length) no(`division We do item ${i + 1}: two Steps say the same (${steps.map((s) => s.t).join(' / ')})`);
                for (const s of steps) {
                    const nums = s.t.match(/\d+/g) || [];
                    if (nums.includes(String(st.itemAns)) && !own.includes(String(st.itemAns))) no(`division We do item ${i + 1}: a Step tells the answer ("${s.t}")`);
                    if (nums.some((x) => Number(x) > 12 && !own.includes(x))) no(`division We do item ${i + 1}: a Step carries another sum's numbers ("${s.t}" for ${st.itemText})`);
                    if (s.over > -4) no(`division We do item ${i + 1}: "${s.t}" runs past the Steps box`);
                }
                if (i < n - 1) await act(page, 'next');
            }
        } finally { await h.close(); }
    }
    if (!bad) ok(M, 'screen verbs, no lesson codes or clicker keys for a pupil, the ones-first cue, each item its own Steps');
}

async function warmupLive() {
    const M = 'warmup-live';
    let bad = 0;
    const h = await openPlayer(1366, 'warmup', '&mode=pupil');
    try {
        const { page } = h;
        const n = (await state(page)).items;
        for (let i = 0; i < n; i++) {
            const ans = String((await state(page)).itemAns);
            const marks = () => page.evaluate(() => document.querySelectorAll('.mq-lp-cell [data-ws-feedback]').length);
            for (const v of [String((Number(ans.slice(0, 1)) + 1) % 10), ans]) {
                await fillAns(page, v);
                if (await marks()) { fail(M, `item ${i + 1}: "${v}" is marked before Check`); bad++; }
            }
            await act(page, 'check');
            if (!(await marks())) { fail(M, `item ${i + 1}: no mark after Check`); bad++; }
            if (i < n - 1) await act(page, 'next');
        }
    } finally { await h.close(); }
    if (!bad) ok(M, 'a Warm-up box is marked by Check only');
}

/** What must lie inside what, on the item now showing. */
const insideInPage = () => {
    const q = (e) => e.getBoundingClientRect();
    const st = q(document.querySelector('.mq-lp-stage')), cell = document.querySelector('.mq-lp-cell'), c = q(cell);
    const out = [];
    for (const e of document.querySelectorAll('.mq-lp-steps, .mq-lp-cell, .mq-lp-fb')) if (q(e).bottom > st.bottom + 1 || q(e).right > st.right + 1) out.push(`${e.className.split(' ')[0]} runs past the stage`);
    const fb = document.querySelector('.mq-lp-fb');
    if (fb && fb.scrollHeight > fb.clientHeight + 1) out.push('the strip cuts its words');
    // (slice 4: a question cell - any kind of answer, at its own size or larger; a longer one scrolls and says "More")
    if (cell.classList.contains('mq-lp-hosted')) {
        const seen = [...cell.querySelectorAll('input:not([type=hidden]), button, [role="button"], [role="radio"], [role="checkbox"], .msc-opt')].filter((e) => e.getClientRects().length);
        const z = Number(document.getElementById('mqLessonPlayer').dataset.cellZoom) || 0;
        if (z < 1) out.push(`the question is drawn at ${z} of its size`);
        if (cell.scrollWidth > cell.clientWidth + 2) out.push(`the question is ${cell.scrollWidth - cell.clientWidth} px wider than its cell`);
        const over = cell.scrollHeight > cell.clientHeight + 12, more = document.querySelector('.mq-lp-more');
        if (over && !(more && more.getClientRects().length)) out.push('the question runs on below its cell with no "More" key');
        return { out, boxes: seen.length, digit: 0, hosted: true, over };
    }
    const ins = [...cell.querySelectorAll('input.mq-lp-in')];
    for (const e of [...ins, ...cell.querySelectorAll('.mq-lp-badge, svg')]) { const b = q(e); if (b.width && (b.bottom > c.bottom + 0.5 || b.right > c.right + 0.5 || b.left < c.left - 0.5)) out.push(`${e.tagName.toLowerCase()}.${e.getAttribute('class') || ''} runs past the cell`); }
    for (const b of cell.querySelectorAll('.mq-lp-badge')) for (const x of ins) if (b.dataset.for !== x.id) { const a = q(b), d = q(x); if (Math.min(a.right, d.right) - Math.max(a.left, d.left) > 1 && Math.min(a.bottom, d.bottom) - Math.max(a.top, d.top) > 1) out.push('a mark lies on another box'); }
    // a printed character under an input: its line box covered by more than a third
    const w = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT);
    let t, covered = 0;
    while ((t = w.nextNode())) {
        if (!t.nodeValue.trim()) continue;
        const g = document.createRange(); g.selectNodeContents(t); const a = q(g);
        if (ins.some((x) => { const d = q(x); return Math.min(a.right, d.right) - Math.max(a.left, d.left) > 3 && Math.min(a.bottom, d.bottom) - Math.max(a.top, d.top) > a.height * 0.35; })) covered++;
    }
    if (covered) out.push(`${covered} printed text(s) under an answer box`);
    return { out, boxes: ins.length, digit: Number(document.getElementById('mqLessonPlayer').dataset.digitPx) || 0 };
};

async function shortWindow() {
    const M = 'short-window';
    let bad = 0;
    for (const mode of ['board', 'pupil']) for (const part of ['warmup', 'wedo']) {
        const h = await openPlayer(1366, part, `&mode=${mode}`);
        try {
            const { page } = h;
            await page.setViewport({ width: 1366, height: 650, deviceScaleFactor: 1 });
            await sleep(300);
            const n = (await state(page)).items;
            for (let i = 0; i < n; i++) {
                const b = await boxesOf(page);
                await setBoxes(page, Array(b.n).fill(String((Number(String((await state(page)).itemAns).slice(-1)) + 1) % 10 || 1)));
                await act(page, 'check');
                const m = await page.evaluate(insideInPage);
                const tag = `${mode} 1366x650 ${part} item ${i + 1}`;
                if (m.digit < 0.85 * 104) { fail(M, `${tag}: digits ${m.digit} px, under 85 % of the signed 104 px`); bad++; }
                for (const o of m.out) { fail(M, `${tag}: ${o}`); bad++; }
                if (i < n - 1) await act(page, 'next');
            }
        } finally { await h.close(); }
    }
    if (!bad) ok(M, '1366 x 650, board and pupil: digits >= 88 px, words, marks and cell all inside');
}

async function everyLesson() {
    const M = 'every-lesson';
    const L = await import(pathToFileURL(join(ROOT, 'js/modules/lessons/library.js')).href);
    const ids = Object.keys(L.LESSONS);
    let bad = 0;
    const played = { warmup: 0, wedo: 0, youdo: 0, exit: 0 };
    let hosted = 0;
    const PARTS = S3 ? ['warmup', 'wedo', 'youdo', 'exit'] : ['warmup', 'wedo'];
    const run = async (list, mode) => {
        const h = await H.open({ viewport: { width: 1366, height: 650, deviceScaleFactor: 1 } });
        try {
            const { page } = h;
            for (const id of list) for (const part of PARTS) {
                // (one open per lesson: the part bar plays the rest)
                if (part !== PARTS[0]) await page.evaluate((p) => document.querySelector(`.mq-lp-pill[data-part="${p}"]`).click(), part);
                else await page.evaluate(async (l, p, md) => { const m = await import('/js/modules/lesson-player/player.js'); await m.openLessonPlayer({ raw: l, lesson: l, part: p, partGiven: true, mode: md }); window.__lp = m.lessonPlayerState; }, id, part, mode);
                const n = await page.evaluate(() => window.__lp().items || 0);
                if (part === 'youdo' && mode === 'pupil') {
                    // (the practice card plays every kind of answer: each lesson's You do opens on it, its Check in sight)
                    await new Promise((res) => setTimeout(res, 250));
                    const c = await page.evaluate(cardInPage);
                    for (const o of c.out) { fail(M, `pupil ${id} youdo: ${o}`); bad++; }
                    continue;
                }
                if (!n && !S4 && await page.evaluate(() => !!document.querySelector('.mq-lp-soon'))) continue;
                if (!n) { fail(M, `${mode} ${id} ${part}: nothing to answer ("coming soon" or empty)`); bad++; continue; }
                if (mode === 'board') played[part]++;
                for (let i = 0; i < n; i++) {
                    const m = await page.evaluate(insideInPage);
                    const ans = await page.evaluate(() => String(window.__lp().itemAns));
                    if (!m.boxes) m.out.push('no answer box');
                    if (m.hosted) hosted++;
                    else if (S4 && m.digit < 56) m.out.push(`digits ${m.digit} px, under the 56 px floor`);
                    if (!m.hosted && !/^\d+$/.test(ans)) m.out.push(`the answer "${ans}" cannot be typed`);
                    for (const o of m.out) { fail(M, `${mode === 'pupil' ? 'pupil ' : ''}${id} ${part} item ${i + 1}: ${o}`); bad++; }
                    if (S4 && mode === 'board') {
                        // (the teacher's Answer fills the item, and the item's own judge calls that right)
                        const v = await page.evaluate(async () => { const c = (a2) => document.querySelector(`.mq-lp-bar [data-act="${a2}"]`).click(); c('show'); await new Promise((r) => setTimeout(r, 90)); c('check'); await new Promise((r) => setTimeout(r, 30)); return window.__lp().checked; });
                        if (v !== 'right') { fail(M, `${id} ${part} item ${i + 1}: Answer, then Check says "${v}" (${ans})`); bad++; }
                    }
                    if (mode === 'pupil' && part !== 'exit' && !m.hosted) {
                        // (a wrong Check: its longest marks and words stay inside too)
                        const m2 = await page.evaluate((a2) => { const x = [...document.querySelectorAll('.mq-lp-cell input.mq-lp-in')], e = x[x.length - 1]; e.value = x.length > 1 ? String((Number(a2.slice(-1)) + 1) % 10) : String(Number(a2) + 1); e.dispatchEvent(new Event('input', { bubbles: true })); document.querySelector('.mq-lp-check').click(); }, ans).then(() => page.evaluate(insideInPage));
                        for (const o of m2.out) { fail(M, `pupil ${id} ${part} item ${i + 1} after a wrong Check: ${o}`); bad++; }
                    }
                    if (i < n - 1) await page.evaluate(() => document.querySelector('.mq-lp-next').click());
                }
            }
        } finally { await h.close(); }
    };
    // (pupil too, with its keypad beside the cell; a backtest checkout from before the keypad judges the board alone)
    const md = process.env.MQ_ROOT ? ['board'] : ['board', 'pupil'];
    // (--every-board / --every-pupil: one mode alone, so the two can run side by side)
    const only = argv.includes('--every-board') ? ['board'] : argv.includes('--every-pupil') ? ['pupil'] : md;
    await Promise.all(only.flatMap((m) => Array.from({ length: only.length > 1 ? 2 : 3 }, (x, k, a) => k).map((k, x, a) => run(ids.filter((y, i) => i % a.length === k), m))));
    if (!bad) ok(M, `${ids.length} library lessons: Warm-up plays in ${played.warmup}, We do in ${played.wedo}, the board's You do in ${played.youdo} and Exit ticket in ${played.exit} (a pupil's You do in all); ${hosted} items are question cells; each item's Answer is right on Check`);
}

/**
 * Slice 4: every lesson's Exit ticket in pupil mode, TYPED: the board's Answer on the same seed is the key; items 1 and 3
 * are given right and item 2 wrong by one digit (or the other choice). 2 of 3, whatever the kind of question; what was typed
 * is still there after Next and Back; nothing is marked or turns green before the one Check; the checked problems are drawn
 * large enough to read. A wrong Check in We do crosses a box the pupil can see.
 */
async function everyExit() {
    const M = 'every-exit';
    const L = await import(pathToFileURL(join(ROOT, 'js/modules/lessons/library.js')).href);
    const ids = Object.keys(L.LESSONS).filter((id) => !argv.includes('--lesson') || id === LESSON);
    let bad = 0, n = 0;
    const no = (msg) => { fail(M, msg); bad++; };
    const PRESS = 'button, [role="button"], [role="radio"], [role="checkbox"], [aria-pressed], .msc-opt';
    const inputs = () => [...document.querySelectorAll('.mq-lp-cell input:not([type=hidden])')].map((x) => (x.getClientRects().length ? x.value : ''));
    const run = async (list) => {
        const h = await H.open({ viewport: { width: 1366, height: 650, deviceScaleFactor: 1 } });
        try {
            const { page } = h;
            await H.waitFor(page, () => typeof window.openLessonPlayer === 'function' && document.readyState === 'complete', 60000, 'app');
            const open = async (id, mode, part = 'exit') => { await page.evaluate((l, m, p) => window.openLessonPlayer({ lesson: l, part: p, partGiven: true, mode: m, seed: 777 }), id, mode, part); await wait(150); };
            const next = () => page.evaluate(() => document.querySelector('.mq-lp-next').click());
            for (const id of list) {
                await open(id, 'board');
                const key = [];
                for (let i = 0; i < 3; i++) {
                    key.push(await page.evaluate(async (PRESS) => {
                        document.querySelector('.mq-lp-bar [data-act="show"]').click();
                        await new Promise((r) => setTimeout(r, 90));
                        const c = document.querySelector('.mq-lp-cell'), on = (b) => b.getAttribute('aria-pressed') === 'true' || b.getAttribute('aria-checked') === 'true' || b.classList.contains('selected');
                        return { v: [...c.querySelectorAll('input:not([type=hidden])')].map((x) => (x.getClientRects().length ? x.value : '')), b: [...c.querySelectorAll(PRESS)].map(on), t: window.lessonPlayerState().itemText };
                    }, PRESS));
                    if (i < 2) await next();
                }
                await open(id, 'pupil');
                for (let i = 0; i < 3; i++) {
                    if ((await state(page)).itemText !== key[i].t) no(`${id} item ${i + 1}: the board and the pupil get different problems on one seed`);
                    const v = key[i].v.slice(), b = key[i].b.slice();
                    if (i === 1) {
                        let j = v.length - 1;
                        while (j >= 0 && !/\d$/.test(v[j])) j--;
                        if (j >= 0) v[j] = v[j].slice(0, -1) + ((Number(v[j].slice(-1)) + 1) % 10);
                        else if (b.some(Boolean)) { const a = b.indexOf(true); b[a] = false; b[a ? 0 : 1] = true; } else { j = v.findIndex(Boolean); v[j] = { A: 'B', '<': '>', '>': '<', '=': '<', ones: 'tens' }[v[j]] || (v[j].length === 1 ? 'A' : 'ones'); }
                    }
                    for (let j = 0; j < b.length; j++) if (b[j]) await page.evaluate((k, P) => document.querySelector('.mq-lp-cell').querySelectorAll(P)[k].click(), j, PRESS);
                    for (let j = 0; j < v.length; j++) if (v[j]) { await page.evaluate((k) => { const e = document.querySelectorAll('.mq-lp-cell input:not([type=hidden])')[k]; e.focus(); e.select(); }, j); await page.keyboard.type(v[j]); }
                    const early = await page.evaluate(() => document.querySelectorAll('.mq-lp-cell .mq-live-correct, .mq-lp-cell .mq-live-wrong, .mq-lp-cell [data-mq-lp="ok"], .mq-lp-cell [data-mq-lp="bad"], .mq-lp-cellwrap[data-verdict]').length);
                    if (early) no(`${id} item ${i + 1}: ${early} mark(s) before the Check`);
                    if (i === 0) {
                        await next(); await page.evaluate(() => document.querySelector('.mq-lp-bar [data-act="back"]').click());
                        const kept = (await page.evaluate(inputs)).join('|');
                        if (kept !== v.join('|')) no(`${id}: typed ${v.join('|')}, after Next and Back ${kept}`);
                    }
                    if (i < 2) await next();
                }
                await page.evaluate(() => document.querySelector('.mq-lp-check').click());
                await wait(80);
                const r = await page.evaluate(() => ({ x: window.lessonPlayerState().exit, z: Math.min(...[...document.querySelectorAll('.mq-lp-mini .mq-lp-zoom')].map((e) => Number(e.style.zoom))), wide: [...document.querySelectorAll('.mq-lp-mini')].filter((c) => { const d = c.querySelector('.mq-lp-zoom').getBoundingClientRect(), a = c.getBoundingClientRect(); return d.left < a.left - 1 || d.right > a.right + 1 || d.bottom > a.bottom + 1; }).length }));
                if (!r.x || r.x.score !== 2 || r.x.marks[1].ok) no(`${id}: two right and one wrong scored ${JSON.stringify(r.x)}`);
                if (r.z < 0.75) no(`${id}: the checked problems are drawn at ${r.z} of their size`);
                if (r.wide) no(`${id}: ${r.wide} checked problem(s) over their cell`);
                n++;
                // (We do, a wrong Check: every box counted as wrong is drawn as wrong)
                await open(id, 'pupil', 'wedo');
                const m = await page.evaluate(async () => {
                    const c = document.querySelector('.mq-lp-hosted');
                    if (!c) return null;
                    const xs = [...c.querySelectorAll('input:not([type=hidden])')].filter((x) => x.getClientRects().length && x.inputMode === 'none');
                    xs.forEach((x) => { x.value = '1'; x.dispatchEvent(new Event('input', { bubbles: true })); });
                    if (!xs.length) return null;
                    document.querySelector('.mq-lp-check').click();
                    await new Promise((r2) => setTimeout(r2, 60));
                    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
                    const marked = [...c.querySelectorAll('input[data-mq-lp="bad"]')];
                    return { v: window.lessonPlayerState().checked, marked: marked.length, unseen: marked.filter((x) => getComputedStyle(x).outlineStyle !== 'dashed').length };
                });
                if (m && m.v !== 'right' && (m.v !== 'wrong' || m.unseen)) no(`${id} We do, a wrong Check: verdict "${m.v}", ${m.unseen} of ${m.marked} wrong boxes not drawn as wrong`);
            }
            if (h.problems.length) no(`console errors: ${h.problems.map((p) => p.text).join(' | ').slice(0, 300)}`);
        } finally { await h.close(); }
    };
    await Promise.all([0, 1, 2, 3].map((k) => run(ids.filter((x, i) => i % 4 === k))));
    if (!bad) ok(M, `${n} lessons: three typed Exit answers score 2 of 3, are kept on Next and Back, show no mark before the Check and read at 0.75 or more of their size after it`);
}

/** The strip's words agree with the Hint button, and with the number of crossed boxes. */
async function hintWords() {
    const M = 'hint-words';
    let bad = 0, seen = 0;
    for (const mode of ['pupil', 'board']) {
        let h;
        try { h = await openPlayer(1024, 'wedo', `&mode=${mode}`); } catch (e) { fail(M, `${mode}: did not open`); bad++; continue; }
        try {
            const { page } = h;
            const look = async (tag) => {
                const f = await page.evaluate(() => { const b = document.querySelector('.mq-lp-bar [data-act="hint"]'); return { off: !b || b.disabled || b.hidden, text: document.querySelector('.mq-lp-fb').textContent, crosses: document.querySelectorAll('.mq-lp-badge[data-mark="bad"]').length }; });
                seen++;
                if (f.off && /hint/i.test(f.text)) { fail(M, `${tag}: "${f.text}" while the Hint button is off`); bad++; }
                if (/Not yet/.test(f.text) && f.crosses > 1 && /the box with/.test(f.text)) { fail(M, `${tag}: ${f.crosses} boxes crossed, told as one: "${f.text}"`); bad++; }
            };
            const n = (await state(page)).items;
            for (let i = 0; i < n; i++) {
                for (let g = 0; g < 4; g++) {
                    const st = await state(page);
                    const tag = `${mode} item ${i + 1} rung ${st.rung}`;
                    await look(tag);
                    const b = await boxesOf(page);
                    await setBoxes(page, Array(b.n).fill(String((Number(String(st.itemAns).slice(-1)) + 1) % 10 || 1)));
                    await act(page, 'check');
                    await look(`${tag} after a wrong Check`);
                    if (st.rung <= 1) break;
                    await act(page, 'hint');
                    await look(`${tag} after Hint`);
                }
                await fillAns(page, String((await state(page)).itemAns));
                await act(page, 'check');
                if (i < n - 1) await act(page, 'next');
            }
        } finally { await h.close(); }
    }
    if (!bad) ok(M, `the strip offers a hint only while there is one, and counts the crossed boxes (${seen} readings)`);
}

/** An input over a drawn slot never hides the slot's rounded corners; a selected digit stays black on white. */
async function slotFrame() {
    const M = 'slot-frame';
    let bad = 0, seen = 0;
    for (const mode of ['pupil', 'board']) for (const part of ['warmup', 'wedo']) {
        let h;
        try { h = await openPlayer(1280, part, `&mode=${mode}`); } catch (e) { fail(M, `${mode} ${part}: did not open`); bad++; continue; }
        try {
            const { page } = h;
            const n = (await state(page)).items;
            for (let i = 0; i < n; i++) {
                const xs = await page.evaluate(() => [...document.querySelectorAll('.mq-lp-cell input.mq-lp-in')].map((x) => {
                    const c = getComputedStyle(x), p = getComputedStyle(x.parentElement), s = getComputedStyle(x, '::selection');
                    const clear = (v) => v === 'transparent' || /, 0\)$/.test(v);
                    return { over: parseFloat(p.borderTopLeftRadius) > 0 && !clear(c.backgroundColor) && !(parseFloat(c.borderTopLeftRadius) > 0), sel: !clear(s.backgroundColor) && s.backgroundColor !== 'rgb(255, 255, 255)' ? s.backgroundColor : '', seld: clear(s.backgroundColor) };
                }));
                for (const x of xs) {
                    seen++;
                    if (x.over) { fail(M, `${mode} ${part} item ${i + 1}: a square white input covers the answer box's rounded corners`); bad++; }
                    if (x.sel) { fail(M, `${mode} ${part} item ${i + 1}: a selected digit is drawn on ${x.sel}`); bad++; }
                }
                if (i < n - 1) await act(page, 'next');
            }
        } finally { await h.close(); }
    }
    if (!bad) ok(M, `every answer input leaves its box's frame whole and a selected digit black on white (${seen} boxes)`);
}

/* ================================================================ slice 3: You do and Exit ticket */
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
/** The practice card on the stage, in the page: its cell drawn, every control in sight, nothing over the bars. */
function cardInPage() {
    const out = [], st = document.querySelector('.mq-lp-stage'), card = st && st.querySelector('#gameView #questionCard');
    if (!card) return { out: ['no practice card on the stage'] };
    const s = st.getBoundingClientRect(), paper = card.querySelector('#questionPaper').getBoundingClientRect();
    if (paper.width < 100 || paper.height < 40) out.push('the question is not drawn');
    if (st.scrollWidth > st.clientWidth + 1) out.push('the stage scrolls sideways');
    if (paper.left < s.left - 1 || paper.right > s.right + 1) out.push('the question is cut at the side');
    const small = [...card.querySelectorAll('.mq-qactions button')].filter((b) => b.offsetParent).map((b) => b.getBoundingClientRect()).filter((q) => q.height < 43.5 || q.width < 43.5).length;
    if (small) out.push(`${small} control(s) under 44 px`);
    const low = Math.max(...[...card.querySelectorAll('.mq-qactions button')].filter((b) => b.offsetParent).map((b) => b.getBoundingClientRect().bottom));
    const scrolls = st.scrollHeight > st.clientHeight + 1;
    if (low > s.bottom + 1 && !scrolls) out.push('a control is under the bar');
    // (what covers the lesson's Next: nothing of the app's own play screen)
    const n = document.querySelector('.mq-lp-next').getBoundingClientRect(), top = document.elementFromPoint(n.right - 12, n.bottom - 12);
    if (!top || !top.closest('.mq-lp-next')) out.push(`something covers Next (${top && (top.id || top.className)})`);
    return { out, scrolls };
}
const savedInPage = () => ({ rows: (window.state.sessionHistory || []).map((r) => Object.assign({}, r)), prog: JSON.parse(JSON.stringify(window.state.skillProgress || {})) });
const total = (o) => Object.values(o.prog).reduce((a, r) => a + (r.total || 0), 0);

/** D9: a pupil's You do is the practice card with the lesson's six questions; the board's saves nothing. */
async function youDo() {
    const M = 'youdo';
    let bad = 0;
    const no = (msg) => { fail(M, msg); bad++; };
    await Promise.all([[820, 1180], [1024, 768], [1280, 800], [1366, 650]].map(async ([w, h0]) => {
        const h = await openPlayer(w, 'youdo', '&mode=pupil', { height: h0 });
        try {
            const { page } = h;
            await wait(400);
            const tag = `${w}x${h0}`;
            const c = await page.evaluate(cardInPage);
            c.out.forEach((o) => no(`${tag}: ${o}`));
            if (c.scrolls) no(`${tag}: the first problem does not fit the stage`);
            const s0 = await state(page);
            const texts = s0.plan.youdo.map((x) => x.text);
            if (texts.length !== 6 || new Set(texts).size !== 6) no(`${tag}: You do deals ${texts.length} items, ${new Set(texts).size} different`);
            const met = [s0.example, ...s0.plan.wedo.map((x) => x.text)];
            if (texts.some((t) => met.includes(t))) no(`${tag}: You do repeats a problem of I do or We do`);
            const cur = () => page.evaluate(() => ({ text: window.state.currentQ && window.state.currentQ.text, ans: window.state.currentQ && window.state.currentQ.ans, n: window.state.qCount }));
            const give = async (v) => { await page.evaluate((x) => { const a = document.getElementById('answerInput'); a.focus(); a.value = String(x); a.dispatchEvent(new Event('input', { bubbles: true })); window.submitAnswer(); }, v); };
            if ((await cur()).text !== texts[0]) no(`${tag}: the card does not open on the lesson's first question`);
            if (w !== 1366) return;
            // a wrong try keeps the problem and offers help; a jump away and back keeps the run; Skip brings its problem back at the end
            await give(99); await wait(500);
            if ((await cur()).text !== texts[0]) no('a wrong try moved on');
            if (!(await page.evaluate(() => /not yet|try again/i.test(document.getElementById('feedbackArea').textContent)))) no('a wrong try got no words');
            (await page.evaluate(cardInPage)).out.forEach((o) => no(`after a wrong try: ${o}`));
            await gotoPart(page, 'ido');
            if (!(await page.evaluate(() => !document.querySelector('.mq-lp #gameView')))) no('the practice card stayed on I do');
            await gotoPart(page, 'youdo');
            if ((await cur()).text !== texts[0]) no('leaving the part and coming back lost the problem');
            const order = [];
            for (let i = 0; i < 6; i++) {
                for (let t = 0; t < 40 && (await cur()).text === order[order.length - 1]; t++) await wait(150);
                const q = await cur();
                order.push(q.text);
                if (i === 1) await page.evaluate(() => document.getElementById('skipQuestionBtn').click()); else await give(q.ans);
                await wait(300);
            }
            if (order.join() !== texts.join()) no(`the card played ${order.join(' | ')}, the lesson dealt ${texts.join(' | ')}`);
            // the return pass: the skipped problem comes back
            await wait(3300);
            const intro = await page.click('#skipReturnGo').then(() => true, () => false);
            for (let t = 0; t < 30 && (await cur()).text !== texts[1]; t++) await wait(150);
            if ((await cur()).text !== texts[1]) no(`the skipped problem did not come back (${(await cur()).text}, intro ${intro})`);
            else await give((await cur()).ans);
            for (let t = 0; t < 40 && !((await state(page)).youdo || {}).done; t++) await wait(150);
            await wait(200);
            const s1 = await state(page);
            if (!s1.youdo || !s1.youdo.done || s1.youdo.of !== 6) no(`the run did not end in the lesson (${JSON.stringify(s1.youdo)})`);
            const end = await page.evaluate(() => ({ home: !!document.querySelector('.container #gameView') && !document.querySelector('.mq-lp #gameView'), modal: [...document.querySelectorAll('.modal-overlay.active, .modal.active')].length, words: (document.querySelector('.mq-lp-result h2') || {}).textContent || '', run: !!window.state.lessonRun }));
            if (!end.home || end.run) no('the practice card was not put back after the run');
            if (end.modal) no('the app\'s own end screen opened over the lesson');
            if (!/^You got \d of 6 right\.$/.test(end.words)) no(`the end says "${end.words}"`);
            const sv = await page.evaluate(savedInPage);
            if (sv.rows.filter((r) => /Practice/.test(r.mode)).length !== 1 || sv.rows.some((r) => r.type === 'lesson-exit')) no(`You do saved ${sv.rows.length} row(s): ${sv.rows.map((r) => r.mode).join()}`);
            // the app's own practice still starts clean after a lesson
            await page.evaluate(() => { window.closeLessonPlayer(); });
            const after = await page.evaluate(() => ({ kept: !!window.state.lessonRun, mixed: !!window.state.mixedModeSettings, view: (document.querySelector('.view.active') || {}).id }));
            if (after.kept || after.mixed || after.view !== 'homeView') no(`after Leave: ${JSON.stringify(after)}`);
            if (h.problems.length) no(`console errors: ${h.problems.map((p) => p.text).join(' | ').slice(0, 300)}`);
        } finally { await h.close(); }
    }));
    // leaving half way: the run is saved as every left run is, once, and the card goes home; the board saves nothing
    const h = await openPlayer(1280, 'youdo', '&mode=pupil');
    try {
        await wait(300);
        await h.page.evaluate(() => { const a = document.getElementById('answerInput'); a.value = String(window.state.currentQ.ans); a.dispatchEvent(new Event('input', { bubbles: true })); window.submitAnswer(); });
        await wait(400);
        await h.page.click('.mq-lp-leave');
        await wait(3000);
        const r = await h.page.evaluate(() => ({ rows: window.state.sessionHistory.length, inc: !!(window.state.sessionHistory[0] || {}).incomplete, home: !!document.querySelector('.container #gameView'), view: (document.querySelector('.view.active') || {}).id, open: !!document.getElementById('mqLessonPlayer') }));
        if (r.rows !== 1 || !r.inc || !r.home || r.view !== 'homeView' || r.open) no(`Leave in the middle of You do: ${JSON.stringify(r)}`);
    } finally { await h.close(); }
    bad += await boardSavesNothing(M, 'youdo', 6);
    if (!bad) ok(M, 'a pupil\'s You do is the practice card with the lesson\'s six new questions (retry, Skip and its return, one practice row, card put back); the board steps the six and saves nothing');
}

/** Critic s3 r1: the practice card inside the lesson - marks on their box, Check in sight, the caret where the pupil is. */
async function cardInLesson() {
    const M = 'card-in-lesson';
    let bad = 0;
    const no = (msg) => { fail(M, msg); bad++; };
    const wrong = (page) => page.evaluate(() => { [...document.querySelectorAll('#gameView #questionPaper input:not([type=hidden])')].filter((e) => e.offsetParent).forEach((a) => { a.focus(); a.value = '77'; a.dispatchEvent(new Event('input', { bubbles: true })); }); document.getElementById('qcCheckBtn').click(); });
    const jobs = [[820, 1180, 'add-within-10'], [1280, 800, 'skill:placevalue:expand'], [1366, 650, 'Y4.B1.S14'], [1024, 768, 'add-within-10'], [1366, 650, 'skill:placevalue:expand']];
    const one = async ([w, h0, lesson]) => {
        const h = await openPlayer(w, 'youdo', `&lesson=${lesson}&mode=pupil`, { height: h0 });
        const tag = `${lesson} ${w}x${h0}`;
        try {
            const { page } = h;
            await wait(1300);
            const z = await page.evaluate(() => parseFloat(document.getElementById('gameView').style.zoom) || 1);
            if (z < 1.1) no(`${tag}: the card is drawn at ${z}, with room for more (F9)`);
            for (let t = 1; t <= 2; t++) {
                await wrong(page);
                await wait(1500);
                const m = await page.evaluate(() => {
                    const out = [], st = document.querySelector('.mq-lp-stage').getBoundingClientRect(), z = parseFloat(document.getElementById('gameView').style.zoom) || 1;
                    const boxes = [...document.querySelectorAll('#gameView #questionPaper input[data-mq-badge]')];
                    if (!boxes.length) out.push('no box carries a mark');
                    for (const el of boxes) {
                        const b = document.querySelector(`.mq-live-badge[data-id="${el.dataset.mqBadge}"]`), q = el.getBoundingClientRect(), p = b && b.getBoundingClientRect();
                        if (!p || p.left > q.right + 24 * z || p.right < q.left - 24 * z || p.top > q.bottom + 24 * z || p.bottom < q.top - 24 * z) out.push('a cross stands away from its box');
                    }
                    for (const mir of document.querySelectorAll('#questionCard .mq-wd-mirror')) {
                        const p = mir.getBoundingClientRect();
                        if (!boxes.some((el) => { const q = el.getBoundingClientRect(); return Math.abs(q.left - p.left) < 4 && Math.abs(q.top - p.top) < 4 && Math.abs(q.width - p.width) < 5; })) out.push('the red digits stand away from their box');
                    }
                    const c = document.getElementById('qcCheckBtn').getBoundingClientRect();
                    if (c.bottom > st.bottom + 1 || c.top < st.top) out.push('Check is out of sight');
                    const w = document.getElementById('feedbackArea').getBoundingClientRect(), row = document.querySelector('#questionCard > .mq-qactions').getBoundingClientRect(), sc = document.querySelector('.mq-lp-stage');
                    if (w.height < 5 || w.top < st.top || w.bottom > row.top + 3) out.push('the words of the Check are out of sight');
                    if (sc.scrollHeight > sc.clientHeight + 1 && row.bottom < st.bottom - 2) out.push(`content shows under the pinned buttons (${Math.round(st.bottom - row.bottom)} px)`);
                    if (/Next/.test(document.getElementById('feedbackArea').textContent)) out.push('the words name a Next button the card does not have');
                    return { out, mirrors: document.querySelectorAll('#questionCard .mq-wd-mirror').length };
                });
                m.out.forEach((o) => no(`${tag}, wrong try ${t}: ${o}`));
            }
            if (w === 1280) {
                // (F7: a kind of answer with no skill record of its own is still kept, on Leave too)
                await page.click('.mq-lp-leave'); await wait(200);
                const n = await page.evaluate(() => ((window.state.skillProgress || {}).expand || {}).total || 0);
                if (n < 1) no(`${tag}: the skill's record holds no answer`); // (1 per problem, or 1 per try once practice itself records this kind)
            }
        } finally { await h.close(); }
    };
    await Promise.all([jobs.slice(0, 3), jobs.slice(3)].map(async (l) => { for (const j of l) await one(j); }));
    // r3 R3-1: a right answer's card is one colour, its Next row too
    {
        const h = await openPlayer(1280, 'youdo', '&lesson=skill:placevalue:expand&mode=pupil');
        try {
            const { page } = h;
            await wait(600);
            const c = await page.evaluate(async () => {
                const n = String(window.state.currentQ.text + ' ' + (document.getElementById('questionPaper').textContent)).match(/\d{2,}/)[0], xs = [...document.querySelectorAll('#questionPaper input:not([type=hidden])')].filter((e) => e.offsetParent);
                xs.forEach((x, i) => { x.value = String(Number(n[i]) * 10 ** (n.length - 1 - i)); x.dispatchEvent(new Event('input', { bubbles: true })); });
                document.getElementById('qcCheckBtn').click();
                await new Promise((r) => setTimeout(r, 500));
                const card = document.getElementById('questionCard'), bg = (e) => getComputedStyle(e).backgroundColor;
                return { right: card.classList.contains('correct-bg'), card: bg(card), rows: [...card.querySelectorAll(':scope > .next-btn-container, :scope > .mq-qactions')].filter((e) => e.offsetParent).map(bg) };
            });
            if (!c.right || c.rows.some((b) => b !== c.card && b !== 'rgba(0, 0, 0, 0)')) no(`expand 1280x800, right answer: a block of another colour on the card (${JSON.stringify(c)})`);
        } finally { await h.close(); }
    }
    // r2 R2-2: a box that takes the caret is never under the pinned buttons
    {
        const h = await openPlayer(1280, 'youdo', '&lesson=skill:algebra:two_step_mult_div_first&mode=pupil');
        try {
            const { page } = h;
            await wait(1300);
            let seen = 0;
            for (let i = 0; i < 14; i++) {
                const c = await page.evaluate(() => { const a = document.activeElement; if (!a || !a.closest('#questionPaper') || a.tagName !== 'INPUT') return null; const q = a.getBoundingClientRect(), t = document.elementFromPoint(q.left + q.width / 2, q.bottom - 4); return !!t && (t === a || a.contains(t) || t.contains(a) || !t.closest('.mq-qactions, .mq-lp-bar, #feedbackArea')); });
                if (c !== null) seen++;
                if (c === false) { no(`two-step story 1280x800: the box in use is under the buttons (Tab ${i})`); break; }
                await page.keyboard.press('Tab'); await wait(60);
            }
            if (!seen) no('two-step story: no box took the caret');
        } finally { await h.close(); }
    }
    // r2 R2-1: the lent card comes home as it was lent, whichever way the lesson is left, and the app's practice takes typing
    for (const way of ['leave from Exit', 'finish the Exit ticket', 'leave from the card']) {
        const h = await openPlayer(1280, 'warmup', '&mode=pupil');
        try {
            const { page } = h;
            const looks = () => page.evaluate(() => [...document.getElementById('gameView').attributes].filter((a) => a.name !== 'class').map((a) => `${a.name}=${a.value}`).join(' ') + ` in ${document.getElementById('gameView').parentElement.className}`);
            const l0 = await looks();
            await gotoPart(page, 'youdo'); await wait(300);
            if (way !== 'leave from the card') await gotoPart(page, 'exit');
            if (way === 'finish the Exit ticket') { for (let i = 0; i < 3; i++) { await fillAns(page, String((await state(page)).itemAns)); if (i < 2) await act(page, 'next'); } await act(page, 'check'); await page.click('.mq-lp-next'); }
            else await page.click('.mq-lp-leave');
            await wait(300);
            const l1 = await looks();
            if (l1 !== l0) no(`${way}: the practice card came back changed (${l0} -> ${l1})`);
            await page.evaluate(() => { window.state.isMixedMode = true; window.state.mixedModeSettings = null; const c = document.getElementById('categorySelect'); c.innerHTML = '<option value="addition">Addition</option>'; const s = document.getElementById('skillSelect'); s.innerHTML = '<option value="add_facts">Facts</option>'; window.state.gameMode = 'practice'; window.startGame(); });
            await wait(900);
            await page.evaluate(() => { const f = [...document.querySelectorAll('button')].find((b) => /declineFullscreen/.test(b.getAttribute('onclick') || '') && b.offsetParent); if (f) f.click(); });
            await page.click('#answerInput').catch(() => {});
            await page.keyboard.type('7');
            const v = await page.evaluate(() => ({ v: document.getElementById('answerInput').value, view: (document.querySelector('.view.active') || {}).id }));
            if (v.view !== 'gameView' || v.v !== '7') no(`${way}: the app's own practice does not take typing (${JSON.stringify(v)})`);
        } finally { await h.close(); }
    }
    // F2: the next problem dealt behind another part never takes the typing
    const h = await openPlayer(1366, 'youdo', '&mode=pupil');
    try {
        const { page } = h;
        await wait(400);
        await page.evaluate(() => { const a = document.getElementById('answerInput'); a.value = String(window.state.currentQ.ans); a.dispatchEvent(new Event('input', { bubbles: true })); window.submitAnswer(); });
        await gotoPart(page, 'exit');
        await wait(3400);
        await page.keyboard.type('9');
        const r = await page.evaluate(() => ({ box: [...document.querySelectorAll('.mq-lp-cell input.mq-lp-in')].map((x) => x.value).join(''), hidden: document.getElementById('answerInput').value, n: window.state.qCount }));
        if (r.box !== '9' || r.hidden) no(`typing on the Exit ticket went to the hidden card (${JSON.stringify(r)})`);
        if (r.n !== 2) no(`the run did not go on (problem ${r.n})`);
        await gotoPart(page, 'youdo');
        await wait(200);
        const c = await page.evaluate(() => { const a = document.getElementById('answerInput'); a.focus(); return document.activeElement === a; });
        if (!c) no('back in You do the box cannot be typed in');
    } finally { await h.close(); }
    if (!bad) ok(M, 'the practice card fills the stage, its marks stand on their boxes at every size, Check stays in sight, the hidden card never takes the typing');
}

/** M-LP4: the class's answers on the board are nobody's score. */
async function boardSavesNothing(M, part, n) {
    let bad = 0;
    const h = await openPlayer(1280, part, '&mode=board');
    try {
        const { page } = h;
        const b0 = await page.evaluate(savedInPage);
        const s0 = await state(page);
        if (s0.items !== n) { fail(M, `board: ${s0.items} items, want ${n}`); bad++; }
        for (let i = 0; i < n; i++) {
            await fillAns(page, String((await state(page)).itemAns));
            await act(page, 'check');
            if ((await state(page)).checked !== 'right') { fail(M, `board item ${i + 1}: the right answer was not marked right`); bad++; }
            await act(page, 'show');
            if (i < n - 1) await act(page, 'next');
        }
        const b1 = await page.evaluate(savedInPage);
        if (b1.rows.length !== b0.rows.length || total(b1) !== total(b0)) { fail(M, `M-LP4: the board saved something (${b1.rows.length} rows, ${total(b1)} answers)`); bad++; }
    } finally { await h.close(); }
    return bad;
}

/** D7, P-ON-10: the Exit ticket is a test: no help, no marks before the one Check; one row, three answers. */
async function exitTicket() {
    const M = 'exit';
    let bad = 0;
    const no = (msg) => { fail(M, msg); bad++; };
    const cases = [[820, 1180, [1, 0, 1]], [1366, 650, [0, 0, 1]], [1024, 768, [1, 1, 1]], [1280, 800, [0, null, 0]]];
    await Promise.all(cases.map(async ([w, h0, plan]) => {
        const tag = `${w}x${h0}`, want = plan.filter((x) => x === 1).length;
        const h = await openPlayer(w, 'exit', '&mode=pupil', { height: h0 });
        try {
            const { page } = h;
            const s0 = await state(page);
            const texts = s0.plan.exit.map((x) => x.text), met = [s0.example, ...s0.plan.wedo.map((x) => x.text), ...s0.plan.youdo.map((x) => x.text)];
            if (texts.length !== 3 || new Set(texts).size !== 3) no(`${tag}: ${texts.length} items (${texts.join(' | ')})`);
            if (texts.some((t) => met.includes(t))) no(`${tag}: repeats a problem the pupil already met`);
            const help = () => page.evaluate(() => ({ hint: !document.querySelector('.mq-lp-bar [data-act="hint"]').hidden, check: !document.querySelector('.mq-lp-bar [data-act="check"]').hidden, marks: document.querySelectorAll('.mq-lp-cell [data-ws-feedback], .mq-lp-cell [data-mq-lp="ok"], .mq-lp-cell [data-mq-lp="bad"]').length, verdict: !!document.querySelector('.mq-lp-cellwrap[data-verdict]'), cue: document.querySelectorAll('.mq-lp-cell .mq-cue').length }));
            for (let i = 0; i < 3; i++) {
                const s = await state(page);
                if (plan[i] !== null) await fillAns(page, plan[i] ? String(s.itemAns) : offBy(String(s.itemAns)));
                const f = await help();
                if (f.hint || f.marks || f.verdict || f.cue) no(`${tag} item ${i + 1}: help or a mark before the Check (${JSON.stringify(f)})`);
                if (f.check !== (i === 2)) no(`${tag} item ${i + 1}: Check ${f.check ? 'shown' : 'missing'}`);
                if (i < 2) await act(page, 'next');
            }
            // going back keeps the answers; the empty item is asked for once
            await act(page, 'back'); await act(page, 'next');
            await act(page, 'check');
            if (plan.includes(null)) {
                const f = await page.evaluate(() => document.querySelector('.mq-lp-fb').textContent);
                if ((await state(page)).exit || !/Item 2 has no answer/.test(f)) no(`${tag}: an empty item was not asked for ("${f}")`);
                await act(page, 'check');
                if ((await state(page)).exit) no(`${tag}: a double press on Check finished past the question about the empty item`);
                await wait(1600);
                await act(page, 'check');
            }
            const x = (await state(page)).exit;
            if (!x || x.score !== want || x.of !== 3) no(`${tag}: score ${JSON.stringify(x)}, want ${want} of 3`);
            const look = await page.evaluate(() => { const st = document.querySelector('.mq-lp-stage'), s = st.getBoundingClientRect(); const over = [...st.querySelectorAll('h2, .mq-lp-mini, .mq-lp-mini .mq-lp-draw, figcaption, .mq-lp-again')].filter((e) => { const q = e.getBoundingClientRect(); return q.left < s.left - 1 || q.right > s.right + 1 || q.top < s.top - 1 || q.bottom > s.bottom + 1; }).length; const spill = [...st.querySelectorAll('.mq-lp-mini')].filter((c) => { const a = c.getBoundingClientRect(), b = c.querySelector('.mq-lp-zoom').getBoundingClientRect(); return b.left < a.left || b.right > a.right || b.top < a.top || b.bottom > a.bottom; }).length;
                return { head: (st.querySelector('h2') || {}).textContent, ok: st.querySelectorAll('[data-mark="ok"]').length, over, spill, blank: (s.bottom - Math.max(...[...st.querySelectorAll('.mq-lp-mini, figcaption, .mq-lp-again')].map((e) => e.getBoundingClientRect().bottom))) / s.height, again: !!st.querySelector('[data-act="reteach"]') }; });
            if (look.head !== `You got ${want} of 3 right.` || look.ok !== want) no(`${tag}: the result says "${look.head}" with ${look.ok} ticks`);
            if (look.over || look.spill) no(`${tag}: ${look.over} part(s) of the result off the stage, ${look.spill} drawing(s) over their cell`);
            if (look.blank >= 0.3) no(`${tag}: ${Math.round(look.blank * 100)} % of the stage under the result is empty`);
            if (look.again !== (want <= 1)) no(`${tag}: "I do again" ${look.again ? 'shown' : 'missing'} at ${want} of 3`);
            const sv = await page.evaluate(savedInPage);
            const row = sv.rows[0] || {};
            if (sv.rows.length !== 1 || row.type !== 'lesson-exit' || row.score !== `${want}/3` || row.of !== 3 || row.lessonId !== s0.lesson || row.seed !== s0.seed || !row.date) no(`${tag}: history ${JSON.stringify(sv.rows).slice(0, 300)}`);
            const rec = sv.prog[s0.practice] || {};
            if (rec.total !== 3 || rec.correct !== want) no(`${tag}: the skill's record is ${rec.correct}/${rec.total}, want ${want}/3`);
            // checked once: coming back, Enter and the part bar change nothing
            await gotoPart(page, 'wedo'); await gotoPart(page, 'exit'); await press(page, 'Enter');
            const sv2 = await page.evaluate(savedInPage);
            if (sv2.rows.length !== 1 || (sv2.prog[s0.practice] || {}).total !== 3) no(`${tag}: a second look saved again`);
            if (w === 1366) { await gotoPart(page, 'exit'); await press(page, ' '); if (!(await state(page)).open) no(`${tag}: a stray Space left the lesson`); }
            if (want === 2) { await page.click('.mq-lp-next'); await wait(150); if ((await state(page)).open) no(`${tag}: Finish did not leave the lesson`); }
            if (want <= 1) { await page.click('[data-act="reteach"]'); await wait(150); const s = await state(page); if (s.part !== 'ido' || s.step !== 0) no(`${tag}: "I do again" went to ${s.part} step ${s.step + 1}`); }
            // (F8) opened again: new problems, and its row says it is a second try
            if (w === 1366) {
                await page.goto(page.url().replace(/part=\w+/, 'part=exit'), { waitUntil: 'domcontentloaded' });
                await H.waitFor(page, () => window.lessonPlayerState && !window.lessonPlayerState.__mqStub && window.lessonPlayerState().ready, 60000, 'second try');
                const s2 = await state(page);
                if (s2.exit || s2.plan.exit.some((q) => texts.includes(q.text))) no(`${tag}: the second try asks ${s2.plan.exit.map((q) => q.text).join(' | ')} after ${texts.join(' | ')}`);
                // (F11: the right digit in the wrong box is told as that)
                for (let i = 0; i < 3; i++) { await page.evaluate((a) => { const xs = [...document.querySelectorAll('.mq-lp-cell input.mq-lp-in')]; xs[0].value = a; xs[0].dispatchEvent(new Event('input', { bubbles: true })); }, String((await state(page)).itemAns)); if (i < 2) await act(page, 'next'); }
                await act(page, 'check');
                const m = await page.evaluate(() => ({ cap: document.querySelector('figcaption').textContent, mode: window.state.sessionHistory[0].mode, n: window.state.sessionHistory.length }));
                if (!/in the ones box/.test(m.cap) || !/try 2/.test(m.mode) || m.n !== 2) no(`${tag}: second try ${JSON.stringify(m)}`);
            }
            // the teacher's Progress screen after a reload shows the row
            if (w === 1024) {
                await page.goto(`${page.url().split('?')[0]}`, { waitUntil: 'domcontentloaded' });
                await H.waitFor(page, () => window.state && (window.state.sessionHistory || []).length === 1 && typeof window.renderSessionHistory === 'function', 20000, 'history after a reload').catch(() => no('the row is gone after a reload'));
                const t = await page.evaluate(() => { window.renderSessionHistory(); return (document.getElementById('sessionHistoryTable') || {}).textContent || ''; });
                if (!/Lesson exit/.test(t) || !/3\/3/.test(t)) no(`the dashboard's session list has no "Lesson exit" row (${t.replace(/\s+/g, ' ').slice(0, 160)})`);
            }
            if (h.problems.length) no(`${tag}: console errors: ${h.problems.map((p) => p.text).join(' | ').slice(0, 300)}`);
        } finally { await h.close(); }
    }));
    // a lesson that names three cases asks one of each (round up, round down, ends in 5)
    const h = await openPlayer(1280, 'exit', '&lesson=Y4.B1.S14&mode=pupil');
    try {
        const e = (await state(h.page)).plan.exit.map((x) => (/(\d[\d,]*)/.exec(x.text.replace(/<[^>]*>/g, ' ')) || [])[1]).map((n) => Number(String(n).replace(/,/g, '')) % 10);
        if (!(e[0] > 5 && e[1] > 0 && e[1] < 5 && e[2] === 5)) no(`rounding: the three items end in ${e.join(', ')}, want one that rounds up, one that rounds down and one that ends in 5`);
    } finally { await h.close(); }
    bad += await boardSavesNothing(M, 'exit', 3);
    if (!bad) ok(M, 'three new items, no help or mark before the one Check, the right score, one "Lesson exit" row and three answers of the skill; the board saves nothing (D7)');
}

/* ================================================================ run */
(async () => {
    console.log(`${TOOL}: lesson ${LESSON}, modes ${modes.join(', ') || '-'}${modes.some((m) => m !== 'unit') ? `, widths ${WIDTHS.join(', ')}` : ''}`);
    let mods = null;
    try {
        if (modes.includes('unit')) { mods = await unitNode(); if (mods) { await unitBrowser(mods); if (S2) await unitS2(mods); } }
        if (modes.includes('render') && !fails.some((f) => /player did not open|no js\/modules\/lesson-player/.test(f))) { await render(); if (S2) await renderS2(); }
        if (modes.includes('reveal')) await reveal();
        if (modes.includes('hints') && S2) await hintsS2();
        if (modes.includes('any-part')) await anyPart();
        if (modes.includes('any-part') && S2) await anyPartS2();
        if (modes.includes('leave')) await leaveAndMarks();
        if (modes.includes('youdo') && S3) await youDo();
        if (modes.includes('exit') && S3) await exitTicket();
        if (r1On('column-grade')) await columnGrade();
        if (r1On('board-ink')) await boardInk();
        if (r1On('showme')) await showMe();
        if (r1On('rung1-marks')) await rung1Marks();
        if (r1On('feedback')) await feedbackCheck();
        if (r1On('warmup-bond')) await warmupBond();
        if (r1On('pupil-fill')) await pupilFill();
        if (r1On('pupil-fill-all')) await pupilFill(true);
        if (r1On('hint-words')) await hintWords();
        if (r1On('slot-frame')) await slotFrame();
        if (r1On('board-keys')) await boardKeys();
        if (r1On('warmup-live')) await warmupLive();
        if (r1On('retry')) await retry();
        if (r1On('keypad')) await keypad();
        if (r1On('keypad-touch')) await keypadTouch();
        if (r1On('card-in-lesson')) await cardInLesson();
        if (r1On('help-stays')) await helpStays();
        if (r1On('screen-words')) await screenWords();
        if (r1On('short-window')) await shortWindow();
        if (r1On('every-lesson')) await everyLesson();
        if (r1On('every-exit')) await everyExit();
    } catch (e) { fail('run', e.stack || String(e)); }
    for (const n of notes) console.log(`  note ${n}`);
    console.log(fails.length ? `${TOOL}: FAIL (${fails.length})` : `${TOOL}: OK`);
    process.exit(fails.length ? 1 : 0);
})();
