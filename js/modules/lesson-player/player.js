// js/modules/lesson-player/player.js
// THE LESSON PLAYER SCREEN, slice 1 (design/cards/lesson-player/lesson-player.md D8 with D11 built in; lane lf-hosts):
// I do on the board for a library lesson, opened by URL (?lesson=<id or slug>&part=<part>&s=<seed>&mode=board).
//
//   - The plan comes from plan.js (pure); the I do example is the ANCHOR CHART's own example, taken from the chart's own
//     build (print-sheet.js buildSheet, chartRequest) - the screen and the printed packet show the same problem (D2).
//   - Each state is the chart's own state drawing (sheet/lesson-pages/chart.js stateDrawing: the newest marks grey, the
//     earlier ones black, P-LC-9) inside the black-and-white Andika screen cell (.mq-scell, SP-1/SP-2); every coloured
//     thing is chrome outside it (SP-30; INK-30 for the step numerals only).
//   - Steps reveal one at a time (Next / Back, Right / Space / PageDown, Left / PageUp - what clickers send); the Say band
//     appears, filled, only after the last step (P-17, BD-8) and is absent before it (no grey stub).
//   - Read aloud is on demand on the board (D6): the button or R reads the current step's words (and the Say line on the
//     last step); speech stops on every navigation.
//   - The part bar (D11) jumps to any part; a part this slice does not play opens a navigable "coming soon" stage.
//     Each part's place is kept for the session; the URL follows the part (?part=), so a link opens that part.
//
//
// Slice 2 (lane lf-hosts): Warm-up and We do, in BOTH modes, one cell at a time (D11: a part steps on the board with the
// same Next / Back / clicker keys). Their items are the printed lesson sheet's own Warm-up and Guided items for the seed
// (res.lesson.teach.warmQs / weDoQs, P-ON-5); the player deals its own (generateQuestionFor at D2's S+100+i / S+200+i) only
// where the packet prints no such band. Each answer slot of the kit drawing becomes an input in place (one per digit where
// the paper slot has digit places), with live per-digit marks (SP-31, chrome: data-ws-feedback, SP-30). We do runs the hint
// fade (P-ON-7): item i opens at rung i+1 - board: the teacher drives the rung with Hint / Next; pupil: a right Check moves
// the next item down a rung, a wrong one keeps it - and no hint ever writes into a box (P-ON-8). Pupil mode is the board's
// scale (D5), saves only the part reached and resumes there (D4); its I do reads itself, only while sound is on (D6, A17).
//
// Slice 3: You do and Exit ticket, six and three new questions of the practice skill (plan.js dealPractice). A pupil's You do IS
// the practice card, lent to this stage (youdo.js, D9); on the board, where nothing may be saved, the same six step through the
// item cell. The Exit ticket is a test (P-ON-10): no hint, no mark until the whole set is checked, once; then the score, saved
// as one history row and three answers of the skill (D7) - a pupil's only: the board never saves (M-LP4).

import { refreshActiveBox } from '../active-box.js';
import { planLesson, parseLaunch, launchSearch, chartRequest, PLAYER_PARTS, PART_IDS, partOf, lessonSeedOf, BUILT_MODES, partSeed, RUNG3_WORDS, WARM_MAX, WEDO_MAX, YOUDO_N, EXIT_N, dealPractice } from './plan.js';
import { makeQCell } from './qcell.js';
import { startRun, stopRun, lendView, returnView } from './youdo.js';
import { updateSkillProgress } from '../progress.js';
import { saveLessonExit } from '../game-flow.js';
import { CASE_TESTS } from '../sheet/lesson-arch/index.js';
import { stopSpeaking, speakExplanation } from '../hints-speech.js';
import { weDoRender } from '../sheet/lesson-pages/we-do.js';
import { state as appState } from '../state.js';
import { savePersistentData } from '../storage.js';
import { stateDrawing, chartLayout } from '../sheet/lesson-pages/chart.js';
import { panelHops } from '../sheet/lesson-arch/fact.js';
import { lessonData } from '../lessons/library.js';
import { stepMarker, stateGroups } from '../sheet/lesson-pages/common.js';
import { resolveCtx } from '../sheet/index.js';
import { toScreenInstruction as screenInstruction } from '../sheet/contract.js';
import { SHEET_ENGINE_CSS } from '../sheet/roles/practice.js';
import { workedStepsOf } from '../sheet/anchors.js';

const ROOT_ID = 'mqLessonPlayer';
// (drawn triangles, not the arrow characters, which a tablet may draw as emoji)
const TRI_LEFT = '<svg class="mq-lp-tri" viewBox="0 0 10 12" width="0.8em" height="0.9em" aria-hidden="true"><path d="M10 0 L0 6 L10 12 Z" fill="currentColor"/></svg>';
const TRI_RIGHT = '<svg class="mq-lp-tri" viewBox="0 0 10 12" width="0.8em" height="0.9em" aria-hidden="true"><path d="M0 0 L10 6 L0 12 Z" fill="currentColor"/></svg>';
const esc = (s) => String(s === undefined || s === null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** The player's session state (one player at a time). Exposed read-only through lessonPlayerState() for the gates. */
let S = null;

function rootEl() { return document.getElementById(ROOT_ID); }

/* ============================================================== open / close */

/**
 * Open the player. `launch`: a query string ('?lesson=...') or {lesson, part, seed, mode}. Resolves once the first part
 * is drawn (the lesson build takes a few seconds; a "Getting the lesson ready" stage shows meanwhile).
 */
export async function openLessonPlayer(launch = (typeof location !== 'undefined' ? location.search : '')) {
    const l = typeof launch === 'string' ? parseLaunch(launch) : Object.assign({ part: 'ido', mode: 'board' }, launch || {});
    if (!l || !l.lesson) {
        S = null;
        mountShell({ title: 'Lesson', mode: 'board' });
        // (critic r1 F6: the name as typed, as TEXT - stageMessage sets textContent, so it is escaped once, never parsed)
        stageMessage('No such lesson', `There is no lesson called “${(l && l.raw) || ''}”. Check the link.`);
        return lessonPlayerState();
    }
    stopRun();
    if (!BUILT_MODES.includes(l.mode)) l.mode = 'board';
    if (l.seed === undefined || l.seed === null) l.seed = lessonSeedOf(l.lesson);
    // (D4: a pupil link with no ?part= resumes at the last part reached)
    if (l.mode === 'pupil' && !l.partGiven) { const back = reachedOf(l.lesson); if (back && PART_IDS.includes(back)) l.part = back; }
    S = { launch: l, plan: null, part: PART_IDS.includes(l.part) ? l.part : 'ido', pos: {}, visited: new Set(), done: new Set(), ready: false, spoke: '', autoSpoke: '', item: null, fit: null,
        hosts: { warmup: [], wedo: [], youdo: [], exit: [] }, exit: null, youdo: null, vals: {}, cells: {}, checked: {}, wrongs: {}, rungs: {}, starts: {}, shown: {} };
    mountShell({ title: 'Lesson', mode: l.mode });
    stageMessage('Getting the lesson ready…', 'The worked example is being made from the lesson.');
    try {
        const ps = await import('../print-sheet.js');
        const res = await ps.buildSheet(chartRequest(l.lesson, l.seed));
        const exQ = res && res.lesson && res.lesson.chart && (res.lesson.chart.exampleQs || [])[0];
        // (slice 2: the lesson sheet's own Warm-up and Guided items - built with the chart by the same request)
        const teach = (res && res.lesson && res.lesson.teach) || {};
        let warmQs = (teach.warmQs || []).filter((x) => x && x.length);
        let weDoQs = (teach.weDoQs || []).filter(Boolean);
        if (!warmQs.length || !weDoQs.length) ({ warmQs, weDoQs } = await dealOwn(l, warmQs, weDoQs));
        const { youDoQs, exitQs, tries } = await dealSets(l, ps, [exQ, ...weDoQs]);
        const setInstr = teach.weDoInstr || (youDoQs[0] && ps.lessonPlayerItem(youDoQs[0]).cellPrompt) || '';
        S.plan = planLesson(l.lesson, { seed: l.seed, mode: l.mode, example: exQ || null, title: (res && res.title) || '', warmQs, weDoQs, warmInstr: teach.warmInstr || [], weDoInstr: teach.weDoInstr || '', youDoQs, exitQs, setInstr });
        S.chartExample = (res && res.lesson && res.lesson.example) || '';
        S.item = exQ ? ps.lessonPlayerItem(exQ) : null;
        S.hosts.warmup = warmQs.slice(0, WARM_MAX).map((list) => ps.lessonPlayerItem(list[0]));
        S.hosts.wedo = weDoQs.slice(0, WEDO_MAX).map((q) => ps.lessonPlayerItem(q));
        S.youDoQs = youDoQs;
        S.tries = tries || 0;
        S.hosts.youdo = youDoQs.map((q) => ps.lessonPlayerItem(q));
        S.hosts.exit = exitQs.map((q) => ps.lessonPlayerItem(q));
        S.qs = { warmup: warmQs.slice(0, WARM_MAX).map((list) => list[0]), wedo: weDoQs.slice(0, WEDO_MAX), youdo: youDoQs, exit: exitQs };
        // (slice 4: an item whose drawing has one plain answer slot is typed in that drawing; any other kind is the quiz's own cell)
        for (const p of S.plan.parts) if (ITEM_PARTS.includes(p.part)) { p.built = p.items.length > 0; p.items.forEach((it, i) => { it.cell = !answerable(p.part, i); }); }
        S.ready = true;
    } catch (e) {
        console.warn('[lesson-player] the lesson did not build', e);
        stageMessage('The lesson did not load', 'Reload the page to try again.');
        return lessonPlayerState();
    }
    setTitle(S.plan.title || 'Lesson');
    goPart(S.part);
    return lessonPlayerState();
}

export function closeLessonPlayer() {
    try { stopSpeaking(); } catch (e) { /* no speech */ }
    stopRun();
    const r = rootEl();
    if (r) r.remove();
    document.removeEventListener('keydown', onKey, true);
    window.removeEventListener('resize', onResize);
    document.body.classList.remove('mq-lp-open');
    S = null;
    try {
        const p = new URLSearchParams(location.search);
        ['lesson', 'part', 's', 'mode'].forEach((k) => p.delete(k));
        const q = p.toString();
        history.replaceState({}, document.title, location.pathname + (q ? `?${q}` : '') + location.hash);
    } catch (e) { /* no history */ }
}

/** What the gates read: the part, the step, the plan's I do, the last spoken text. */
export function lessonPlayerState() {
    if (!S) return { open: !!rootEl(), ready: false };
    const ido = S.plan ? S.plan.parts.find((p) => p.part === 'ido') : null;
    return {
        open: !!rootEl(), ready: S.ready, lesson: S.launch.lesson, seed: S.launch.seed, mode: S.launch.mode, part: S.part,
        step: S.pos.ido || 0, steps: ido ? ido.steps.length : 0, say: ido ? ido.say : '', example: ido && ido.example ? ido.example.text : '',
        chartExample: S.chartExample || '', spoke: S.spoke, visited: [...S.visited], title: S.plan ? S.plan.title : '',
        parts: S.plan ? S.plan.parts.map((p) => ({ part: p.part, built: !!p.built })) : [],
        autoSpoke: S.autoSpoke || '',
        practice: (S.plan && S.plan.practice && S.plan.practice.skillId) || '',
        plan: S.plan ? { warmup: partPlan('warmup').items.map((x) => ({ text: x.text, ans: x.ans, seed: x.seed })), wedo: partPlan('wedo').items.map((x) => ({ text: x.text, ans: x.ans, seed: x.seed, rung: x.rung })),
            youdo: partPlan('youdo').items.map((x) => ({ text: x.text, ans: x.ans, seed: x.seed })), exit: partPlan('exit').items.map((x) => ({ text: x.text, ans: x.ans, seed: x.seed })) } : null,
        youdo: S.youdo ? Object.assign({}, S.youdo) : null, exit: S.exit ? Object.assign({}, S.exit) : null,
        ...itemState(),
    };
}

/** The open item part's state (Warm-up / We do), for the gates. */
function itemState() {
    if (!S || !S.plan || !isItemPart(S.part)) return {};
    const p = partPlan(S.part);
    const i = S.pos[S.part] || 0;
    const it = p.items[i] || {};
    const k = `${S.part}:${i}`;
    return { item: i, items: p.items.length, rung: S.part === 'wedo' ? rungOf(i) : 0, itemAns: it.ans, itemText: it.text, checked: S.checked[k] || '',
        wrongChecks: S.wrongs[k] || 0, words: S.part === 'wedo' ? wordsOf(i) : '', show: it.show || '', names: it.names || [], nextSentence: S.part === 'wedo' ? it.sentence || '' : '', ifMissed: S.part === 'warmup' ? it.ifMissed || null : null };
}

/* ============================================================== the shell */

function mountShell({ title, mode }) {
    let r = rootEl();
    if (r) r.remove();
    r = document.createElement('div');
    r.id = ROOT_ID;
    r.className = 'mq-lp';
    r.setAttribute('role', 'dialog');
    r.setAttribute('aria-modal', 'true');
    r.setAttribute('aria-label', 'Lesson player');
    r.dataset.mode = BUILT_MODES.includes(mode) ? mode : 'board';
    r.innerHTML = `
<header class="mq-lp-top">
  <h1 class="mq-lp-title">${esc(title)}</h1>
  <span class="mq-lp-mode">${mode === 'pupil' ? 'Pupil' : 'Board'}</span>
  <nav class="mq-lp-rail" aria-label="Lesson parts">${PLAYER_PARTS.map((p) => `<button type="button" class="mq-lp-pill" data-part="${p.id}"${p.built ? '' : ' data-soon'}>${esc(p.name)}</button>`).join('')}</nav>
  <button type="button" class="mq-lp-leave" data-act="leave" aria-label="Leave the lesson">Leave</button>
</header>
<main class="mq-lp-stage" aria-live="polite"></main>
<footer class="mq-lp-bar">
  <button type="button" class="mq-lp-btn" data-act="back" aria-label="Back one step">${TRI_LEFT} Back</button>
  <button type="button" class="mq-lp-btn" data-act="read" aria-label="Read this step aloud">Read aloud</button>
  <button type="button" class="mq-lp-btn" data-act="hint" aria-label="Hint" hidden>Hint</button>
  <button type="button" class="mq-lp-btn mq-lp-check" data-act="check" aria-label="Check the answer" hidden>Check</button>
  <button type="button" class="mq-lp-btn" data-act="show" aria-label="Show the answer" hidden>Answer</button>
  <span class="mq-lp-count" aria-live="polite"></span>
  <div class="mq-lp-keys" aria-hidden="true"${mode === 'pupil' ? ' hidden' : ''}>→ / Space / clicker: next · ← back<br>R read · H hint${mode === 'pupil' ? '' : ' · A answer'} · Esc leave</div>
  <button type="button" class="mq-lp-btn mq-lp-next" data-act="next"></button>
</footer>`;
    document.body.appendChild(r);
    document.body.classList.add('mq-lp-open');
    // the chart's own drawing rules (sheet/lesson-css.js, scoped to the kit's .ws-sheet), once per page
    // (critic r1 F2: the WHOLE engine stylesheet - it carries the lesson rules AND the dot card's place beside its addend,
    // .mq-cuewrap / .mq-cue - so the screen lays the chart's drawing out as the paper does)
    if (!document.getElementById('mqLessonPlayerKitCss')) {
        const css = document.createElement('style');
        css.id = 'mqLessonPlayerKitCss';
        css.textContent = SHEET_ENGINE_CSS;
        document.head.appendChild(css);
    }
    r.querySelector('.mq-lp-top').addEventListener('click', (e) => {
        if (e.target.closest('[data-act="leave"]')) { closeLessonPlayer(); return; }
        const b = e.target.closest('[data-part]');
        if (b && !r.dataset.idle) goPart(b.dataset.part);
    });
    // (critic keypad r2 K2: a pupil's Check answers the finger as it lands, as the keys do - a hand resting on the question
    // stops the browser's click; the click of the same touch is then not a second Check)
    let touched = 0;
    r.querySelector('.mq-lp-check').addEventListener('pointerdown', (e) => {
        if (e.pointerType !== 'touch' || !S || S.launch.mode !== 'pupil') return;
        touched = Date.now();
        checkItem();
    });
    r.querySelector('.mq-lp-bar').addEventListener('click', (e) => {
        const b = e.target.closest('[data-act]');
        if (!b) return;
        if (b.dataset.act === 'check' && touched && Date.now() - touched < 3000) { touched = 0; return; }
        // (a checked Exit ticket is the end: Finish leaves the lesson - by a press only, never a stray Space)
        if (b.dataset.act === 'next') { if (S && S.part === 'exit' && S.exit) closeLessonPlayer(); else next(); }
        else if (b.dataset.act === 'back') back();
        else if (b.dataset.act === 'read') readAloud();
        else if (b.dataset.act === 'hint') hint();
        else if (b.dataset.act === 'check') checkItem();
        else if (b.dataset.act === 'show') showAnswer();
    });
    // (a pupil's caret stays in its box while a button is pressed, so the next digit typed still lands)
    r.querySelector('.mq-lp-bar').addEventListener('mousedown', (e) => { if (S && S.launch.mode === 'pupil' && cellInputs().includes(document.activeElement)) e.preventDefault(); });
    document.removeEventListener('keydown', onKey, true);
    document.addEventListener('keydown', onKey, true);
    window.removeEventListener('resize', onResize);
    window.addEventListener('resize', onResize);
    return r;
}

function setTitle(t) {
    const h = rootEl() && rootEl().querySelector('.mq-lp-title');
    if (h) h.textContent = t;
}

function stageMessage(head, body) {
    const st = rootEl() && rootEl().querySelector('.mq-lp-stage');
    if (!st) return;
    st.className = 'mq-lp-stage mq-lp-stage-msg';
    st.innerHTML = '<div class="mq-lp-msg"><h2></h2><p></p></div>';
    st.querySelector('h2').textContent = head;
    st.querySelector('p').textContent = body;
    // (critic r1 F1: no part to show - the presenter buttons and the part pills hide (none would do anything); Leave stays)
    rootEl().dataset.idle = '1';
    const bar = rootEl().querySelector('.mq-lp-bar');
    if (bar) bar.dataset.idle = '1';
}

/* ============================================================== navigation */

function partIndex(id) { return PART_IDS.indexOf(id); }

function goPart(id, { at = null } = {}) {
    if (!S || !S.ready || !PART_IDS.includes(id)) return;
    try { stopSpeaking(); } catch (e) { /* no speech */ }
    if (S.part && S.part !== id) S.visited.add(S.part);
    S.part = id;
    if (at === 'end' && id === 'ido') S.pos.ido = Math.max(0, idoPart().steps.length - 1);
    else if (at === 'start' && id === 'ido') S.pos.ido = 0;
    else if (at === 'end' && isItemPart(id)) S.pos[id] = Math.max(0, partPlan(id).items.length - 1);
    else if (at === 'start' && isItemPart(id)) S.pos[id] = 0;
    if (S.pos[id] === undefined) S.pos[id] = 0;
    // (the URL follows the part, D11: a copied link opens this part; replaceState, so Back in the browser leaves the player)
    try { history.replaceState({}, document.title, location.pathname + launchSearch(Object.assign({}, S.launch, { part: id })) + location.hash); } catch (e) { /* no history */ }
    S.launch.part = id;
    if (S.launch.mode === 'pupil') saveReached(S.launch.lesson, id);
    render();
}

function next() {
    if (!S || !S.ready) return;
    try { stopSpeaking(); } catch (e) { /* no speech */ }
    if (S.part === 'ido') {
        const n = idoPart().steps.length;
        if ((S.pos.ido || 0) < n - 1) { S.pos.ido = (S.pos.ido || 0) + 1; render(); return; }
    }
    if (isItemPart(S.part)) {
        const n = partPlan(S.part).items.length;
        if ((S.pos[S.part] || 0) < n - 1) { S.pos[S.part] = (S.pos[S.part] || 0) + 1; render(); return; }
    }
    const i = partIndex(S.part);
    if (i < PART_IDS.length - 1) goPart(PART_IDS[i + 1], { at: 'start' });
}

function back() {
    if (!S || !S.ready) return;
    try { stopSpeaking(); } catch (e) { /* no speech */ }
    if (S.part === 'ido' && (S.pos.ido || 0) > 0) { S.pos.ido -= 1; render(); return; }
    if (isItemPart(S.part) && (S.pos[S.part] || 0) > 0) { S.pos[S.part] -= 1; render(); return; }
    const i = partIndex(S.part);
    if (i > 0) goPart(PART_IDS[i - 1], { at: 'end' });
}

function onKey(e) {
    if (!rootEl()) return;
    // (the You do's practice card has its own keys)
    if (cardOn()) return;
    const t = e.target;
    const inInput = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
    if (inInput && !['Enter', 'Tab'].includes(e.key)) return;
    const k = e.key;
    if (k === 'Tab') return;
    let done = true;
    if (k === 'Enter') { if (isItemPart(S && S.part)) checkItem(); else if (!inInput) next(); else done = false; }
    else if (k === 'ArrowRight' || k === ' ' || k === 'Spacebar' || k === 'PageDown') next();
    else if ((k === 'h' || k === 'H') && isItemPart(S && S.part)) hint();
    else if ((k === 'a' || k === 'A') && isItemPart(S && S.part) && S.launch.mode === 'board') showAnswer();
    else if (k === 'ArrowLeft' || k === 'PageUp') back();
    else if (k === 'r' || k === 'R') readAloud();
    else if (k === 'Escape') closeLessonPlayer();
    else done = false;
    if (done) { e.preventDefault(); e.stopPropagation(); }
}

let resizeT = 0;
function onResize() {
    clearTimeout(resizeT);
    resizeT = setTimeout(() => { if (S && S.ready) { S.fit = null; if (S.part === 'ido' || isItemPart(S.part) || (S.part === 'exit' && S.exit) || cardOn()) render(); } }, 60);
}

/* ============================================================== read aloud (D6: on demand on the board) */

function currentSpeech() {
    if (!S || !S.ready) return '';
    if (isItemPart(S.part)) {
        const i = S.pos[S.part] || 0;
        const it = partPlan(S.part).items[i] || {};
        const fb = S.fb && S.fb[`${S.part}:${i}`];
        // (the item itself, the help it shows, and a Show me still in the strip)
        return [S.part === 'wedo' ? '' : screenInstruction(it.instr || ''), plainQ(it.text), S.part === 'wedo' ? wordsOf(i) : '', fb && fb.kind === 'show' ? fb.text : ''].filter(Boolean).join(' ');
    }
    if (S.part === 'exit' && S.exit) return `You got ${S.exit.score} of ${S.exit.of} right.`;
    if (S.part === 'youdo' && S.youdo && S.youdo.done) return `You got ${S.youdo.score} of ${S.youdo.of} right.`;
    if (S.part !== 'ido') return `${(partOf(S.part) || {}).name || ''}. Coming soon.`;
    const p = idoPart();
    const k = S.pos.ido || 0;
    const st = p.steps[k];
    if (!st) return '';
    const last = k === p.steps.length - 1;
    return [st.words, last && p.say ? `Say: ${p.say}` : ''].filter(Boolean).join(' ');
}

function readAloud() {
    const text = currentSpeech();
    if (!text) return;
    S.spoke = text;
    const r = rootEl();
    if (r) r.dataset.spoke = text;
    try { stopSpeaking(); } catch (e) { /* no speech */ }
    // On the board the teacher's press IS the request (D6: on demand): spoken through the app's one voice path.
    try { if (typeof window.speak === 'function') window.speak(text); } catch (e) { /* no voice */ }
}

/* ============================================================== rendering */

function idoPart() { return S.plan.parts.find((p) => p.part === 'ido'); }

function render() {
    const r = rootEl();
    if (!r || !S || !S.ready) return;
    r.dataset.part = S.part;
    // the part bar: the current part, the parts already visited this session, the parts this slice does not play yet
    r.querySelectorAll('.mq-lp-pill').forEach((b) => {
        const id = b.dataset.part;
        const def = partOf(id);
        const on = id === S.part;
        if (on) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
        b.classList.toggle('is-on', on);
        // (critic r1 F8: the tick only once the part was finished - for I do, its last step reached)
        const built = partBuilt(id);
        b.toggleAttribute('data-soon', !built);
        const tick = !on && S.done.has(id) && built;
        b.classList.toggle('is-done', tick);
        b.textContent = def.name + (tick ? ' ✓' : '');
        b.setAttribute('aria-label', `${def.name}${built ? '' : ' (coming soon)'}${on ? ', showing' : ''}`);
    });
    const bar = r.querySelector('.mq-lp-bar');
    delete bar.dataset.idle;
    delete r.dataset.idle;
    if (S.part === 'ido' && idoPart().steps.length && (S.pos.ido || 0) >= idoPart().steps.length - 1) S.done.add('ido');
    syncButtons(r);
    if (!cardOn()) { if (cardWatch) { cardWatch.disconnect(); cardWatch = null; } returnView(); delete r.dataset.run; }
    if (S.part === 'ido') renderIdo(r);
    else if (S.part === 'youdo' && partBuilt('youdo') && S.launch.mode === 'pupil') renderCard(r);
    else if (S.part === 'exit' && S.exit) renderExitResult(r);
    else if (isItemPart(S.part)) renderItem(r, S.part);
    else renderSoon(r, S.part);
}

function nextLabel() {
    const i = partIndex(S.part);
    const p = idoPart();
    if (S.part === 'ido' && (S.pos.ido || 0) < p.steps.length - 1) return 'Next step';
    if (isItemPart(S.part) && (S.pos[S.part] || 0) < partPlan(S.part).items.length - 1) return 'Next item';
    return i < PART_IDS.length - 1 ? `Next: ${partOf(PART_IDS[i + 1]).name}` : S.exit ? 'Finish' : 'End of lesson';
}

function setBar(count) {
    const r = rootEl();
    const i = partIndex(S.part);
    const atStart = i === 0 && !(S.part === 'ido' && (S.pos.ido || 0) > 0) && !(isItemPart(S.part) && (S.pos[S.part] || 0) > 0);
    const atEnd = i === PART_IDS.length - 1 && !S.exit && !(isItemPart(S.part) && (S.pos[S.part] || 0) < partPlan(S.part).items.length - 1);
    r.querySelector('.mq-lp-count').innerHTML = count;
    const nb = r.querySelector('.mq-lp-next');
    const lbl = nextLabel();
    nb.innerHTML = `${esc(lbl)} ${TRI_RIGHT}`;
    nb.setAttribute('aria-label', lbl);
    nb.disabled = atEnd;
    r.querySelector('[data-act="back"]').disabled = atStart;
}

function drawCtx() {
    return Object.assign(resolveCtx({ mode: 'print', size: 'L', look: 'ican', state: 'blank' }), { cellLiveMm: 170 });
}

/**
 * State k as the anchor chart draws its panel (sheet/lesson-pages/chart.js stateItems): the chart's own state drawing of
 * the chart's own example item, and - in a 'row' chart (2-3 states) - the count-on hops beside the words, not inside the
 * drawing (the chart's panelHops), so the screen shows the printed panel.
 */
function statePieces(group) {
    const it = S.item;
    if (!it) return { draw: '', hops: '', variant: 'col' };
    const steps = workedStepsOf(it);
    if (!steps.length) {
        let html = '';
        try { html = it.render(drawCtx(), { cols: 2, shown: it.q && it.q.ans !== undefined ? String(it.q.ans) : undefined, ink: 'trace' }); } catch (e) { html = ''; }
        return { draw: html, hops: '', variant: 'col' };
    }
    const groups = stateGroups(steps);
    const { variant } = chartLayout(groups.length, lessonData(S.plan.id));
    const ctx = Object.assign(drawCtx(), variant === 'row' ? {} : { hops: true });
    let draw = '';
    try { draw = stateDrawing(it, steps, groups, group, ctx); } catch (e) { console.warn('[lesson-player] state', e); }
    let hops = '';
    if (variant === 'row') { try { hops = panelHops(it, steps, groups, group); } catch (e) { hops = ''; } }
    return { draw, hops, variant };
}

const kit = (html) => `<div class="mq-lp-zoom"><div class="ws-sheet ws-L ws-ican mq-lp-kit"><div class="mq-cdraw">${html}</div></div></div>`;

/** A step's words, and its note in bold under them as the chart draws it (critic r1 F5: "Same numbers? Start with either."). */
const wordsHtml = (st) => (st ? `<p class="mq-lp-words">${esc(st.words)}</p>${st.note ? `<p class="mq-lp-note">${esc(st.note)}</p>` : ''}` : '');

/**
 * The Say band (P-17, BD-8): the FULL-WIDTH strip under the drawing that closes the cell, as on the card and the printed
 * chart (lead ruling A22, 2026-11-20). Its frame and "Say:" label show from step 1 with the line empty; the line fills after
 * the last step. Its height is the filled line's from step 1 (fitDrawing), so nothing moves when it fills.
 */
const sayHtml = (p, last) => (!p.say ? '' : `<div class="mq-lp-say"><b>Say:</b> <span class="mq-lp-say-line"${last ? '' : ' aria-hidden="true"'}>${last ? esc(p.say) : ''}</span></div>`);

function renderIdo(r) {
    const st = r.querySelector('.mq-lp-stage');
    const p = idoPart();
    const n = p.steps.length;
    const k = Math.min(S.pos.ido || 0, Math.max(0, n - 1));
    const cur = p.steps[k];
    const last = k === n - 1;
    st.className = 'mq-lp-stage mq-lp-stage-ido';
    const instr = (S.item && S.item.cellPrompt) || '';
    const pc = statePieces(cur ? cur.group : 0);
    const stepsHtml = p.steps.map((s, i) => {
        const cls = i === k ? 'is-now' : i > k ? 'is-later' : 'is-done';
        return `<li class="mq-lp-step ${cls}"${i === k ? ' aria-current="step"' : ''}><span class="mq-lp-n">${stepMarker(i + 1)}</span><span class="mq-lp-t">${esc(String(s.name).replace(/\u00a0/g, ' '))}</span></li>`;
    }).join('');
    const chant = p.chant ? `<p class="mq-lp-chant"><b>Rule:</b> ${esc(p.chant)}</p>` : '';
    // (critic r1 F3 / F4: every box keeps the size of its LARGEST state from step 1 - the drawing, the words, the hops and
    // the Say band's room - so the cell never grows and no mark already drawn moves; fitDrawing sets the sizes)
    st.innerHTML = `
<aside class="mq-lp-steps" aria-label="Steps"><h2>Steps</h2><ol>${stepsHtml}</ol>${chant}</aside>
<section class="mq-lp-cellwrap">
  <div class="mq-scell mq-lp-cell" role="group" aria-label="Worked example, step ${k + 1} of ${n}" data-step="${k + 1}" data-steps="${n}">
    ${instr ? `<div class="mq-lp-instr">${esc(instr)}</div>` : ''}
    <div class="mq-lp-work" data-variant="${pc.variant}">
      <div class="mq-lp-group">
        <div class="mq-lp-draw">${kit(pc.draw)}</div>
        <div class="mq-lp-side"><div class="mq-lp-wordsbox">${wordsHtml(cur)}</div>${pc.variant === 'row' ? `<div class="mq-lp-hops">${pc.hops ? kit(pc.hops) : ''}</div>` : ''}</div>
      </div>
    </div>
    ${sayHtml(p, last)}
  </div>
</section>`;
    setBar(n ? `Step ${k + 1} of ${n}${last && p.say ? ' <span class="mq-lp-together">· Say it together</span>' : ''}` : 'Worked example');
    fitDrawing();
    if (S.launch.mode === 'pupil') autoRead();
}

/** D6 + A17: pupil I do reads each step itself through the sound toggle (speakExplanation: nothing while sound is off). */
function autoRead() {
    const text = currentSpeech();
    S.autoSpoke = '';
    if (!text) return;
    try { if (speakExplanation(text)) S.autoSpoke = text; } catch (e) { /* no voice */ }
}

function renderSoon(r, id) {
    const st = r.querySelector('.mq-lp-stage');
    const def = partOf(id);
    st.className = 'mq-lp-stage mq-lp-stage-soon';
    st.style.height = '';
    st.innerHTML = `<div class="mq-lp-msg mq-lp-soon" data-soon="${esc(id)}"><h2>${esc(def.name)}: coming soon</h2>`
        + `<p>This part of the lesson is being built.</p><p>Use the part bar, or Back and Next, to move to another part.</p></div>`;
    setBar(esc(def.name));
}

/* ============================================================== sizing (critic r1 F3 / F4) */

const kOf = (r) => parseFloat(getComputedStyle(r).getPropertyValue('--lp-k')) || 1;
// The signed cell-digit size (card drawing.sizes, D5): board 104 px at 1280 / 1366, x1.5 at 1920 (156 px); the tablet board
// at the player's tablet scale (--lp-k 0.8: 83 px - the card names no tablet figure).
const digitTarget = (r) => 104 * kOf(r);
// Pupil mode draws at the board's size at every width (one drawing for both modes): the smaller card scale left up to 70 % of a
// tablet's screen and 60 % of a computer's empty.

const basePxOf = () => (resolveCtx({ mode: 'print', size: 'L', look: 'ican' }).metrics.digitPt || 28) * (4 / 3);

/**
 * Size the I do once per viewport: ONE zoom for every state (the digits never jump), the drawing at the signed digit size,
 * and every box at its largest state's size, so the cell is the same from step 1 and no mark moves (F3, F4). When the
 * drawing does not fit at the signed size, the layout gives room first - the Steps strip collapses to chips, the words and
 * hops go under the drawing - and only then does the zoom fall (content never shrinks while room is left, card D5).
 */
function fitDrawing() {
    const r = rootEl();
    if (!r || !S || !r.querySelector('.mq-lp-work')) return;
    const key = `${window.innerWidth}x${window.innerHeight}`;
    if (!S.fit || S.fit.key !== key) S.fit = Object.assign(solveFit(r), { key });
    applyFit(r, S.fit);
}

/** The largest state of every box, measured at zoom 1 (drawing, hops) or at a given width (words). */
function measureStates(r) {
    const p = idoPart();
    const groups = p.steps.length ? [...new Set(p.steps.map((s) => s.group))] : [0];
    const sizer = document.createElement('div');
    sizer.className = 'mq-lp-sizer';
    sizer.setAttribute('aria-hidden', 'true');
    sizer.style.cssText = 'position:absolute;left:-99999px;top:0;visibility:hidden;';
    sizer.innerHTML = groups.map((g) => { const pc = statePieces(g); return `<div class="mq-lp-sz">${kit(pc.draw)}<div class="mq-lp-szh">${pc.hops ? kit(pc.hops) : ''}</div></div>`; }).join('');
    r.appendChild(sizer);
    let wD = 1, hD = 1, wH = 0, hH = 0;
    sizer.querySelectorAll('.mq-lp-sz').forEach((el) => {
        const d = el.firstElementChild.getBoundingClientRect();
        // (the drawing's box ends at its lowest INK, not at the template's own bottom padding: that padding is white the
        // cell would carry as a band under the answer row - critic r1 F4, H13)
        let inkB = 0;
        for (const x of el.firstElementChild.querySelectorAll('*')) {
            if (x.children.length && !(x instanceof SVGGraphicsElement && x.tagName !== 'svg' && x.tagName !== 'g')) continue;
            const q = x.getBoundingClientRect();
            if (q.width > 0.5 && q.height > 0.5) inkB = Math.max(inkB, q.bottom - d.top);
        }
        wD = Math.max(wD, d.width); hD = Math.max(hD, inkB > 0 ? Math.min(d.height, inkB + 1) : d.height);
        const hz = el.querySelector('.mq-lp-szh .mq-lp-zoom');
        if (hz) { const q = hz.getBoundingClientRect(); wH = Math.max(wH, q.width); hH = Math.max(hH, q.height); }
    });
    // the words of every step (and its note) at a width: natural one-line width, longest word, height at a width
    const wb = document.createElement('div');
    wb.className = 'mq-lp-wordsbox';
    sizer.innerHTML = '';
    sizer.appendChild(wb);
    const steps = p.steps.length ? p.steps : [null];
    wb.style.width = 'max-content';
    let natW = 0;
    steps.forEach((st) => { wb.innerHTML = wordsHtml(st); natW = Math.max(natW, wb.getBoundingClientRect().width); });
    wb.style.width = 'min-content';
    let minW = 0;
    steps.forEach((st) => { wb.innerHTML = wordsHtml(st); minW = Math.max(minW, wb.getBoundingClientRect().width); });
    const cache = {};
    const wordsH = (w) => {
        const kw = Math.round(w);
        if (cache[kw] !== undefined) return cache[kw];
        wb.style.width = `${kw}px`;
        let h = 0;
        steps.forEach((st) => { wb.innerHTML = wordsHtml(st); h = Math.max(h, wb.getBoundingClientRect().height); });
        cache[kw] = h;
        return h;
    };
    const p2 = idoPart();
    const sb = document.createElement('div');
    sb.className = 'mq-lp-say';
    sb.innerHTML = p2.say ? `<b>Say:</b> <span class="mq-lp-say-line">${esc(p2.say)}</span>` : '';
    // (the filled band, full width at the cell's inner width - A22)
    sizer.appendChild(sb);
    const sayCache = {};
    const sayH = (w) => {
        if (!p2.say) return 0;
        const kw = Math.round(w);
        if (sayCache[kw] === undefined) { sb.style.width = `${kw}px`; sayCache[kw] = sb.getBoundingClientRect().height; }
        return sayCache[kw];
    };
    return { wD, hD, wH, hH, natW: Math.ceil(natW) + 2, minW: Math.ceil(minW) + 2, wordsH, sayH, done: () => sizer.remove() };
}

function setLayout(r, { chips, stack }) {
    if (chips) r.dataset.chips = '1'; else delete r.dataset.chips;
    const work = r.querySelector('.mq-lp-work');
    if (stack) work.dataset.stack = '1'; else delete work.dataset.stack;
}

// A26 (lead ruling 2026-11-20; critic r3 F1): stacked, the hops' top margin under the drawing - with the group's gap,
// 0.6 of a drawn digit, so they read as the count-on under the sum's answer, never as a row of the sum.
// (pupil: the words stand between the sum and the hops, so no drop is needed)
const hopsDrop = (z, k) => (S && S.launch.mode === 'pupil' ? 0 : 1) * Math.max(0, 0.6 * basePxOf() * z - 14 * k);

function solveFit(r) {
    const p = idoPart();
    const k = kOf(r);
    const want = digitTarget(r) / basePxOf();
    const m = measureStates(r);
    const cell = r.querySelector('.mq-lp-cell');
    const wrap = r.querySelector('.mq-lp-cellwrap');
    const work = r.querySelector('.mq-lp-work');
    let sayH = 0;
    const row = work.dataset.variant === 'row';
    const gap = 32 * k, gapS = 10 * k;
    const tablet = window.matchMedia('(max-width: 1199px)').matches;
    // (A22: the zoom may grow ABOVE the signed size by up to +25 %, only to fill free stage room; never below it)
    const cap = want * 1.25;
    const layouts = tablet ? [{ chips: 1, stack: 0 }, { chips: 1, stack: 1 }]
        : [{ chips: 0, stack: 0 }, { chips: 1, stack: 0 }, { chips: 0, stack: 1 }, { chips: 1, stack: 1 }];
    const sizeAt = (lay, availW, availH) => {
        for (let z = cap; z >= 0.2; z *= 0.985) {
            const hops = m.hH ? gapS + m.hH * z : 0;
            if (row && !lay.stack) {
                const sideW = Math.max(m.wH * z, Math.min(m.natW, availW - gap - m.wD * z));
                if (m.wD * z + gap + sideW > availW + 0.5 || sideW < m.minW) continue;
                const wh = m.wordsH(sideW);
                const h = Math.max(m.hD * z, wh + hops);
                if (h > availH + 0.5) continue;
                return { z, sideW, wordsH: wh, groupW: m.wD * z + gap + sideW, groupH: h };
            }
            const sideW = Math.min(availW, Math.max(m.wH * z, m.natW, m.wD * z));
            if (Math.max(m.wD, m.wH) * z > availW + 0.5) continue;
            const wh = m.wordsH(sideW);
            // (A26: stacked, the hops sit under the answer row, a group gap plus hopsDrop(z) below the drawing's foot)
            const h = m.hD * z + gapS * 1.4 + wh + (m.hH ? gapS * 1.4 + hopsDrop(z, k) + m.hH * z : 0);
            if (h > availH + 0.5) continue;
            return { z, sideW, wordsH: wh, groupW: Math.max(m.wD * z, sideW), groupH: h };
        }
        return null;
    };
    let best = null;
    let atSigned = null;
    const say = cell.querySelector('.mq-lp-say');
    for (const lay of layouts) {
        setLayout(r, lay);
        cell.style.height = `${wrap.clientHeight}px`;
        // the Say band's room: the filled line's height at the cell's inner width (A22: full width, from step 1)
        sayH = say ? m.sayH(cell.clientWidth) : 0;
        if (say) say.style.height = `${Math.ceil(sayH)}px`;
        const wcs = getComputedStyle(work);
        const availW = work.clientWidth - parseFloat(wcs.paddingLeft) - parseFloat(wcs.paddingRight);
        const availH = work.clientHeight - parseFloat(wcs.paddingTop) - parseFloat(wcs.paddingBottom);
        const f = sizeAt(lay, availW, availH);
        if (!f) continue;
        const cand = Object.assign({ lay, sayH, stageH: wrap.clientHeight, chromeH: cell.offsetHeight - availH }, f);
        if (!best || f.z > best.z + 1e-4) best = cand;
        // (the Steps stay beside the cell while a layout with them there holds the signed size; among those, the one whose
        // zoom grows furthest into the free room, up to the cap, wins - A22)
        if (f.z >= want - 1e-4 && (!lay.chips || tablet) && (!atSigned || f.z > atSigned.z + 1e-4)) atSigned = cand;
    }
    if (atSigned) best = atSigned;
    m.done();
    if (!best) best = { lay: layouts[layouts.length - 1], z: 0.2, sideW: 0, wordsH: 0, groupW: 0, groupH: 0, sayH, stageH: wrap.clientHeight, chromeH: 0 };
    best.wD = m.wD; best.hD = m.hD; best.wH = m.wH; best.hH = m.hH;
    // The cell: its content's height (its largest state), top-aligned with the Steps (A22), so none of the stage's spare
    // room adds to the step-1 band inside the cell (cell H13); at most the stage.
    const c = best.chromeH + best.groupH;
    best.cellH = Math.min(best.stageH, Math.ceil(c) + 2);
    return best;
}

function applyFit(r, f) {
    setLayout(r, f.lay);
    const z = String(+f.z.toFixed(4));
    r.querySelectorAll('.mq-lp-cell .mq-lp-zoom').forEach((el) => { el.style.zoom = z; });
    const cell = r.querySelector('.mq-lp-cell');
    cell.style.height = `${Math.floor(f.cellH)}px`;
    const draw = r.querySelector('.mq-lp-draw');
    draw.style.width = `${Math.ceil(f.wD * f.z)}px`;
    draw.style.height = `${Math.ceil(f.hD * f.z)}px`;
    const side = r.querySelector('.mq-lp-side');
    side.style.width = `${Math.ceil(f.sideW)}px`;
    const wbx = r.querySelector('.mq-lp-wordsbox');
    wbx.style.minHeight = `${Math.ceil(f.wordsH)}px`;
    // (A26: stacked, the side box dissolves (display: contents), so the words carry its width and the hops their drop)
    wbx.style.width = f.lay.stack ? `${Math.ceil(f.sideW)}px` : '';
    // (pupil, stacked: a cue card still to come leaves the drawing's right side blank, so the group stands a little to the right)
    const grp = r.querySelector('.mq-lp-group'), ido = idoPart(), lastSt = ido.steps[ido.steps.length - 1];
    const late = S.launch.mode === 'pupil' && f.lay.stack && lastSt && /mq-cue/.test(statePieces(lastSt.group).draw);
    grp.style.transform = late ? `translateX(${Math.round(Math.max(0, cell.clientWidth - f.groupW) * 0.13)}px)` : '';
    const hops = r.querySelector('.mq-lp-hops');
    if (hops) {
        hops.style.marginTop = f.lay.stack ? `${Math.ceil(hopsDrop(f.z, kOf(r)))}px` : '';
        hops.style.width = `${Math.ceil(f.wH * f.z)}px`;
        hops.style.height = `${Math.ceil(f.hH * f.z)}px`;
        hops.style.display = f.hH ? '' : 'none';
    }
    const room = r.querySelector('.mq-lp-cell .mq-lp-say');
    if (room) room.style.height = `${Math.ceil(f.sayH)}px`;
    r.dataset.digitPx = String(Math.round(basePxOf() * f.z));
    r.dataset.digitTarget = String(Math.round(digitTarget(r)));
}


/* ============================================================== slice 2: Warm-up and We do (item parts) */

const ITEM_PARTS = ['warmup', 'wedo', 'youdo', 'exit'];
/** The part shows one item cell now (a pupil's You do is the practice card; a checked Exit ticket is its result). */
function isItemPart(id) { return ITEM_PARTS.includes(id) && partPlan(id).built !== false && !(id === 'youdo' && S.launch.mode === 'pupil') && !(id === 'exit' && S.exit); }
const PART_LABEL = { warmup: 'Warm-up', wedo: 'We do', youdo: 'You do', exit: 'Exit ticket' };
/** A pupil's Exit ticket: a test - no marks, no hint, one Check for the whole set. */
const isTest = () => !!S && S.part === 'exit' && S.launch.mode === 'pupil';
/**
 * Can this item be answered in its own drawing? One answer slot, empty on paper, holding a whole number - the drawings
 * adoptSlots turns into inputs. Every other kind (a stack, a table, a choice, a word, a number-sentence frame) is a question
 * cell with inputs of its own (qcell.js), never a box over the sum.
 */
function answerable(part, i) {
    const it = (partPlan(part).items || [])[i];
    if (!it || !/^\d+$/.test(String(it.ans).trim())) return false;
    // (an answer that is drawn, not typed, needs its own tool)
    if (/^\s*(Draw|Shade|Colou?r|Trace|Cut|Glue|Sort|Join|Match)\b/i.test(part === 'wedo' ? partPlan(part).instr || it.text : it.instr || it.text)) return false;
    const box = document.createElement('div');
    box.innerHTML = itemDrawing(part, i, 2);
    if (box.querySelector('.ws-legacy')) return false;      // (an old print drawing: small digits and paper-only lines)
    const slots = [...box.querySelectorAll('[data-ws-slot]')].filter((e) => e.getAttribute('data-ws-slot') !== 'draw');
    return slots.length === 1 && /^(ans|answer)$/.test(slots[0].getAttribute('data-ws-slot')) && !slots[0].textContent.trim();
}
/** The question cell of item i, made once and kept for the whole lesson (what the pupil wrote stays in it); null = its own drawing. */
function cellOf(part, i) {
    const it = partPlan(part).items[i];
    if (!it || !it.cell) return null;
    const k = `${part}:${i}`;
    if (!S.cells[k]) S.cells[k] = makeQCell(S.qs[part][i], { id: `mqlpq-${part}-${i}` });
    return S.cells[k];
}
/** The question cell on the stage now, or null. */
const cellNow = () => (S && S.plan && isItemPart(S.part) ? cellOf(S.part, S.pos[S.part] || 0) : null);
const partBuilt = (id) => !!(partOf(id) || {}).built && !(S && S.plan && partPlan(id).built === false);
function partPlan(id) { return (S && S.plan && S.plan.parts.find((p) => p.part === id)) || { items: [] }; }
const plainQ = (t) => String(t || '').replace(/<[^>]*>/g, '').replace(/\?(?=\s*$)/, '?').trim();

/** D4 / D7: the part a pupil reached, kept on the lesson's practice-skill progress record (no new store). */
function reachedRec(lesson, make) {
    const ref = S && S.plan ? S.plan.practice : null;
    const sk = (ref && ref.skillId) || '';
    if (!sk || !appState.skillProgress) return null;
    if (!appState.skillProgress[sk] && make) appState.skillProgress[sk] = { correct: 0, total: 0, streak: 0, bestStreak: 0, mastery: 0, lastPracticed: null, history: [] };
    return appState.skillProgress[sk] || null;
}
function reachedOf(lesson) {
    try {
        for (const rec of Object.values(appState.skillProgress || {})) if (rec && rec.lessonReached && rec.lessonReached[lesson]) return rec.lessonReached[lesson];
    } catch (e) { /* no progress */ }
    return null;
}
function saveReached(lesson, part) {
    try {
        // lead ruling A30-5: store only on a record the pupil already has; never create a 0-attempt record
        const rec = reachedRec(lesson, false);
        if (!rec) return;
        rec.lessonReached = Object.assign({}, rec.lessonReached || {}, { [lesson]: part });
        savePersistentData();
    } catch (e) { /* not saved */ }
}

/**
 * The player's own deal, ONLY where the printed packet has no Warm-up or Guided band (D2 seeds: Warm-up S+100+i, We do
 * S+200+i): one item per prerequisite skill, and three of the practice skill.
 */
async function dealOwn(l, warmQs, weDoQs) {
    let gen = null;
    try { gen = (await import('../generate-question.js')).generateQuestionFor; } catch (e) { gen = null; }
    const { lessonData: ld, practiceRef } = await import('../lessons/library.js');
    const deal = (ref, seed) => { try { const [category, skill] = String(ref.key || `${ref.categoryId}:${ref.skillId}`).split(':'); const q = gen({ category, skill, opts: ref.opts || {}, seed }); return q ? Object.assign(q, { categoryId: q.categoryId || category, skillId: q.skillId || skill, seed: q.seed !== undefined ? q.seed : seed }) : null; } catch (e) { return null; } };
    const data = ld(l.lesson) || {};
    if (gen && !warmQs.length) warmQs = (data.skills || []).slice(0, WARM_MAX).map((ref, i) => [deal(ref, partSeed(l.seed, 'warmup', i))]).filter((x) => x[0]);
    const pr = practiceRef(l.lesson);
    if (gen && !weDoQs.length && pr) weDoQs = [0, 1, 2].map((i) => deal(pr, partSeed(l.seed, 'wedo', i))).filter(Boolean);
    return { warmQs, weDoQs };
}

/** How many times this lesson's Exit ticket was already finished here (D7: its rows in the session history). */
const triesOf = (l) => (appState.sessionHistory || []).filter((h) => h && h.type === 'lesson-exit' && h.lessonId === l.lesson && Number(h.seed) === Number(l.seed)).length;

/** The You do's six and the Exit ticket's three: the practice skill as the lesson sets it (its Practice page's first block). */
async function dealSets(l, ps, before) {
    const { lessonData: ld, practiceRef } = await import('../lessons/library.js');
    const { generateQuestionFor } = await import('../generate-question.js');
    const pr = practiceRef(l.lesson);
    if (!pr) return { youDoQs: [], exitQs: [] };
    const data = ld(l.lesson) || {};
    const block = (data.practiceBlocks || [])[0];
    const opts = Object.assign({}, pr.opts || {}, (block && block.opts) || {});
    const keyOf = (q) => `${plainQ(q.text)}|${q.ans}|${JSON.stringify((q.cell && q.cell.payload) || '')}`;
    const met = before.filter(Boolean).map(keyOf);
    let again = 0;
    const set = (part, n, wants = null) => {
        const qs = dealPractice(part, l.seed, n, { keyOf, met, wants, again, deal: (seed, k) => { try { return generateQuestionFor({ category: pr.categoryId, skill: pr.skillId, opts, seed, itemIndex: k, itemCount: n, range: 100 }); } catch (e) { return null; } } });
        met.push(...qs.map(keyOf));
        return qs;
    };
    const youDoQs = set('youdo', YOUDO_N);
    // (one Exit item per case of the lesson where it names three: round up, round down, ends in 5)
    const cases = (data.guided || []).map((c) => CASE_TESTS[c]).filter(Boolean);
    const wants = cases.length === EXIT_N ? cases.map((t) => (q) => { try { return !!t(ps.lessonPlayerItem(q)); } catch (e) { return false; } }) : null;
    // (a ticket already checked on this device - its answers were shown - is never asked again: a later try has new questions)
    again = l.mode === 'pupil' ? triesOf(l) : 0;
    return { youDoQs, exitQs: set('exit', EXIT_N, wants), tries: again };
}

/** P-ON-7: a right item = one rung less help on the next; still wrong = the same rung; two misses on it = one rung more help. */
const fadeOf = (i) => { const n = S.wrongs[`wedo:${i}`] || 0; return n >= 2 ? -1 : S.checked[`wedo:${i}`] === 'right' ? 1 : 0; };

/** We do: the item's rung now (P-ON-7). Board: the plan's (item i at i+1); pupil: one down per item answered right. */
function startRung(i) {
    if (S.starts[i] !== undefined) return S.starts[i];
    const plan = partPlan('wedo').items;
    let r = (plan[i] && plan[i].rung) || 1;
    if (S.launch.mode === 'pupil') r = i === 0 ? 1 : Math.max(1, Math.min(3, startRung(i - 1) + fadeOf(i - 1)));
    S.starts[i] = r;
    return r;
}
function rungOf(i) { return S.rungs[i] !== undefined ? S.rungs[i] : startRung(i); }
// (rung 1 is the next step's marks in the drawing; a question cell has no such drawing, so its rung 1 says the steps after it too)
const wordsAt = (it, rung) => (rung >= 3 ? RUNG3_WORDS : screenInstruction([it.sentence || '', it.cell && rung <= 1 && it.show !== it.sentence ? it.show || '' : ''].filter(Boolean).join(' ')));
function wordsOf(i) { return wordsAt(partPlan('wedo').items[i] || {}, rungOf(i)); }

function syncButtons(r) {
    const item = isItemPart(S.part);
    if (item) syncPad(r);
    const show = (a, on) => { const b = r.querySelector(`.mq-lp-bar [data-act="${a}"]`); if (b) b.hidden = !on; };
    const kNow = `${S.part}:${S.pos[S.part] || 0}`;
    const missed2 = (S.wrongs[kNow] || 0) >= 2;
    // (Warm-up is a probe: no hint, but "Show me" after two wrong Checks (SP-40); its room is kept so the bar never re-wraps)
    show('read', !cardOn());
    show('hint', item && S.part !== 'exit');
    show('check', item && (!isTest() || (S.pos.exit || 0) === partPlan('exit').items.length - 1));
    show('show', item && S.launch.mode === 'board');
    const sb = r.querySelector('.mq-lp-bar [data-act="show"]');
    if (sb && item) { const on = !!S.shown[`${S.part}:${S.pos[S.part] || 0}`]; sb.textContent = on ? 'Hide' : 'Answer'; sb.setAttribute('aria-label', on ? 'Hide the answer' : 'Show the answer'); }
    const hb = r.querySelector('.mq-lp-bar [data-act="hint"]');
    if (S.part === 'wedo') {
        const i = S.pos.wedo || 0;
        // (P-ON-7: after two wrong Checks the app offers "Show me" - rung 1 for that item, then its next step in words)
        hb.textContent = missed2 && (rungOf(i) > 1 || canShow()) ? 'Show me' : 'Hint';
        hb.disabled = rungOf(i) <= 1 && !(missed2 && canShow());
        delete hb.dataset.wait;
    } else if (item) {
        hb.textContent = 'Show me';
        const on = missed2 && canShow();
        hb.disabled = !on;
        if (on) delete hb.dataset.wait; else hb.dataset.wait = '1';
    }
}

/** Hint (H; the board's rung control): one rung more help on this item; never writes into a box (P-ON-8). */
const showText = () => { const it = partPlan(S.part).items[S.pos[S.part] || 0] || {}; return it.show || ''; };
const canShow = () => !!showText();
function hint() {
    if (!S || !isItemPart(S.part) || S.part === 'exit') return;
    const i = S.pos[S.part] || 0;
    if (S.part !== 'wedo' || rungOf(i) <= 1) {
        // "Show me" with no rung left: the item's next step in words, in the strip and read aloud - never in a box (P-ON-8)
        if ((S.wrongs[`${S.part}:${i}`] || 0) < 2 || !canShow()) return;
        try { stopSpeaking(); } catch (e) { /* no speech */ }
        feedback(showText(), 'show');
        if (S.launch.mode === 'pupil') { focusCaret(true); try { speakExplanation(showText()); } catch (e) { /* no voice */ } }
        return;
    }
    try { stopSpeaking(); } catch (e) { /* no speech */ }
    keepVals();
    // (P-ON-7, critic s2 r1 F3: after two wrong Checks the control is "Show me" - rung 1 for that item, not one rung down)
    S.rungs[i] = (S.wrongs[`wedo:${i}`] || 0) >= 2 ? 1 : rungOf(i) - 1;
    // (the button gives up the focus before it can be switched off, or the browser takes the caret out of the box with it)
    if (document.activeElement && rootEl().contains(document.activeElement)) document.activeElement.blur();
    render();
    // (Show me gives the whole help at once: the marks of rung 1 and the next step's words in the strip)
    const more = (S.wrongs[`wedo:${i}`] || 0) >= 2 ? showText() : '';
    if (more) feedback(more, 'show');
    if (S.launch.mode === 'pupil') { const t = [wordsOf(i), more].filter(Boolean).join(' '); try { speakExplanation(t); } catch (e) { /* no voice */ } }
}

function cellInputs() { const r = rootEl(), c = cellNow(); return c ? c.inputs() : r ? [...r.querySelectorAll('.mq-lp-cell input.mq-lp-in')] : []; }
function keepVals() { if (S && isItemPart(S.part) && !cellNow()) S.vals[`${S.part}:${S.pos[S.part] || 0}`] = cellInputs().map((x) => x.value); }
const valueOf = () => cellInputs().map((x) => x.value.trim()).join('');
// (the digit boxes of an answer slot, right-aligned: the right-most is the ones box)
const PLACE_NAMES = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands'];
const digitBoxes = () => { const c = cellNow(); if (c) return c.el.querySelector('input.mq-qt-digit') ? c.answers() : null; const ins = cellInputs(); return ins.length > 1 && ins.every((x) => x.dataset.digit === '1') ? ins : null; };

/**
 * Critic s2 r1 F1: an answer in digit boxes is judged PER COLUMN - each box against its own place (a ones digit typed into
 * the tens box is wrong, and a box the answer does not use is right only when blank); one box judges the whole value.
 * Returns {right, wrongs: [{place, why}]} (why: 'empty' | 'extra' | 'digit').
 */
function judge(ans) {
    const dig = digitBoxes();
    if (!dig) { const v = valueOf(); return { right: String(ans).trim() === v || (v !== '' && Number(v) === Number(ans)), wrongs: [] }; }
    const wrongs = [];
    dig.forEach((x, j) => {
        const want = String(x.dataset.want || ''), v = x.value.trim();
        if (v === want) return;
        wrongs.push({ place: PLACE_NAMES[dig.length - 1 - j] || 'digit', why: !v ? 'empty' : !want ? 'extra' : 'digit' });
    });
    return { right: !wrongs.length, wrongs };
}

/**
 * Critic s2 r1 F6: the wrong answer told in words (never by colour), naming each box by its place; short enough for one line
 * of the strip (its height is reserved, so a long message costs the drawing its size).
 */
const HINT_TAIL = ' Try again, or ask for a hint.';
const BLANK_WORDS = 'Type your answer first.';
const RETRY_TAIL = ' Try again.';
const SHOW_TAIL = ' Try again, or press Show me.';
function wrongWords(wrongs) {
    const names = (why) => wrongs.filter((w) => w.why === why).map((w) => w.place).reverse();
    const list = (a) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}` : a[0]);
    const bad = names('digit'), empty = names('empty'), extra = names('extra');
    // (what is wrong, then what to DO: every message ends in an action)
    const out = [];
    if (bad.length) out.push(`The ${list(bad)} ${bad.length > 1 ? 'digits are' : 'digit is'} not right.`);
    if (empty.length && extra.length && !bad.length) out.push(`Type the answer in the ${list(empty)} ${empty.length > 1 ? 'boxes' : 'box'}.`);
    else if (empty.length) out.push(bad.length ? `Fill the ${list(empty)} box.` : `The ${list(empty)} ${empty.length > 1 ? 'boxes are' : 'box is'} empty. Type a digit there.`);
    else if (extra.length) out.push(`Clear the ${list(extra)} ${extra.length > 1 ? 'boxes' : 'box'}.`);
    return out.join(' ');
}

/** The whole wrong-answer message (the strip adds the drawn cross). A hint is offered only while there is one: not at rung 1. */
function wrongMsg(wrongs, part, it, canHint = true, missed2 = false) {
    // (the lesson code is for the teacher: board only)
    const miss = part === 'warmup' && S.launch.mode === 'board' && it && it.ifMissed ? ` If missed: lesson ${it.ifMissed.lesson}, “${it.ifMissed.title || it.ifMissed.lesson}”.` : '';
    return `Not yet. ${wrongWords(wrongs)}${wrongs.length > 1 ? (missed2 && it && it.show ? ' Or press Show me.' : wrongs.every((w) => w.why === 'digit') ? RETRY_TAIL : '') : wrongs.length && wrongs[0].why !== 'digit' ? '' : missed2 && it && it.show ? SHOW_TAIL : part === 'wedo' && canHint ? HINT_TAIL : RETRY_TAIL}${miss}`.replace('.  ', '. ');
}

/**
 * SP-32: the caret's box - after a wrong Check the right-most wrong box, else the next box to fill (SP-20: the right-most
 * empty one, the ones box at first), so a turned tablet or Next and Back never puts the next digit over one typed before.
 */
function caretBox() {
    const ins = cellInputs();
    if (!ins.length) return null;
    const qc = cellNow();
    // (an untouched question cell starts where the drawing starts: a story's first number, a working row's ones)
    if (qc && ins.every((x) => !x.value)) { if (!ins.includes(document.activeElement)) refreshActiveBox(); const a = ins.find((x) => x.classList.contains('mq-active-box')); if (a) return a; }
    if (qc && !digitBoxes()) { const own = qc.answers(); return own.find((x) => x.dataset.mqLp === 'bad') || own.find((x) => !x.value) || own[0]; }
    const byRight = (qc ? qc.answers() : ins).slice().sort((a, b) => a.getBoundingClientRect().right - b.getBoundingClientRect().right);
    const wrong = byRight.filter((x) => x.dataset.mqLp === 'bad');
    if (wrong.length) return wrong[wrong.length - 1];
    // (the box the pupil was in, unless nothing is typed yet)
    const was = qc ? null : ins[(S.caret || {})[`${S.part}:${S.pos[S.part] || 0}`]];
    if (was && valueOf()) return was;
    const empty = byRight.filter((x) => !x.value);
    return empty.length ? empty[empty.length - 1] : byRight[0];
}
function focusCaret(select) {
    const b = caretBox();
    if (!b) return;
    try { b.focus({ preventScroll: true }); if (select) b.select(); } catch (e) { /* no focus */ }
}

/** Give the keys back to the page: Next, Back, H and A are ignored inside a box (D6). */
function releaseBox() { const a = document.activeElement; if (a && cellInputs().includes(a)) a.blur(); }

/** Check (Enter): the whole answer judged; right / wrong in chrome (SP-33); a wrong one keeps the rung (P-ON-7). */
function checkItem() {
    if (!S || !isItemPart(S.part)) return;
    if (isTest()) { if ((S.pos.exit || 0) < partPlan('exit').items.length - 1) next(); else checkExit(); return; }
    const i = S.pos[S.part] || 0;
    const it = partPlan(S.part).items[i] || {};
    const k = `${S.part}:${i}`;
    const qc = cellNow();
    const v = qc ? (qc.empty() ? '' : qc.value()) : valueOf();
    // (the board: the keys belong to the teacher's clicker, so a Check always leaves the boxes; a pupil's caret goes to a box)
    if (S.launch.mode === 'board') releaseBox();
    if (!v) { feedback(BLANK_WORDS, ''); if (S.launch.mode === 'pupil') focusCaret(false); return; }
    if (qc && qc.partial() && !qc.right()) { feedback(FILL_WORDS, ''); if (S.launch.mode === 'pupil') focusCaret(false); return; }
    const jd = qc ? { right: qc.right(), wrongs: [] } : judge(it.ans);
    const right = jd.right;
    S.checked[k] = right ? 'right' : 'wrong';
    if (!right) S.wrongs[k] = (S.wrongs[k] || 0) + 1;
    else markDone(S.part);
    keepVals();
    const qm = qc && !right ? qc.mark() : null;
    if (!qc) cellInputs().forEach((x) => markInput(x, true));
    const cell = rootEl().querySelector('.mq-lp-cell');
    if (cell) cell.closest('.mq-lp-cellwrap').dataset.verdict = S.checked[k];
    feedback(right ? 'Right!' : qc ? cellWrong(qm, it, S.part === 'wedo' && rungOf(i) > 1, S.wrongs[k] >= 2) : wrongMsg(jd.wrongs, S.part, it, S.part === 'wedo' && rungOf(i) > 1, S.wrongs[k] >= 2), right ? 'right' : 'wrong');
    syncButtons(rootEl());
    // (a right answer lets go of the caret, so a stray digit cannot undo it)
    if (S.launch.mode === 'pupil') { if (right) releaseBox(); else focusCaret(true); }
}

const FILL_WORDS = 'Fill every box first.';
/** A question cell's wrong answer in words: how many boxes are not right, where the answer falls into boxes; then what to do. */
function cellWrong(m, it, canHint, missed2) {
    const which = m && m.boxes > 1 && m.bad ? (m.bad === 1 ? ' One box is not right.' : ` ${m.bad} boxes are not right.`) : '';
    const miss = S.part === 'warmup' && S.launch.mode === 'board' && it.ifMissed ? ` If missed: lesson ${it.ifMissed.lesson}, “${it.ifMissed.title || it.ifMissed.lesson}”.` : '';
    return `Not yet.${which}${missed2 && it.show ? SHOW_TAIL : S.part === 'wedo' && canHint ? HINT_TAIL : RETRY_TAIL}${miss}`;
}

/** Show answer (A, board only): the teacher's reveal - the answer written in the boxes, marked as shown; again hides it. */
function showAnswer() {
    if (!S || !isItemPart(S.part) || S.launch.mode !== 'board') return;
    const i = S.pos[S.part] || 0;
    const it = partPlan(S.part).items[i] || {};
    const k = `${S.part}:${i}`;
    releaseBox();
    // (a reveal is not a verdict: an earlier Check's ring, marks and words go)
    delete S.checked[k];
    const cell = rootEl().querySelector('.mq-lp-cellwrap');
    if (cell) delete cell.dataset.verdict;
    S.shown[k] = !S.shown[k];
    const qc = cellNow();
    if (qc) { S.filling = true; qc.clear(); if (S.shown[k]) qc.fill(); S.filling = false; }
    const ins = qc ? [] : cellInputs();
    if (!qc) fillBoxes(ins, S.shown[k] ? String(it.ans) : '');
    ins.forEach((x) => { if (S.shown[k]) x.dataset.mqShown = '1'; else delete x.dataset.mqShown; clearMark(x); });
    keepVals();
    if (S.shown[k]) { markDone(S.part); feedback(`The answer is ${qc ? qc.text() : it.ans}.`, 'shown'); } else feedback(promptOf(S.part, S.part === 'wedo' ? rungOf(i) : 0), '');
    syncButtons(rootEl());
}

/** An item part is finished (its pill's tick) once every item was answered right or shown. */
function markDone(part) {
    if (partPlan(part).items.every((x, i) => S.checked[`${part}:${i}`] === 'right' || S.shown[`${part}:${i}`])) S.done.add(part);
}

function fillBoxes(ins, val) {
    if (ins.length === 1) { ins[0].value = val; return; }
    const pad = ins.length - val.length;
    ins.forEach((e, j) => { e.value = j >= pad ? val.charAt(j - pad) : ''; });
}

/** The item is answered by typing (else by pressing a choice). */
const typedNow = () => { const c = cellNow(); return !c || c.inputs().length > 0; };
/** The strip's words before a Check. */
const promptOf = (part, rung) => (isTest() ? `Show what you know. ${digitBoxes() ? 'Type the ones digit first' : typedNow() ? 'Type your answer' : 'Choose your answer'}${(S.pos.exit || 0) < partPlan('exit').items.length - 1 ? '.' : ', then press Check.'}` : S.launch.mode === 'pupil' ? (digitBoxes() ? 'Type the ones digit first. Then press Check.' : `${typedNow() ? 'Type' : 'Choose'} your answer, then press Check.`)
    : part !== 'wedo' ? 'Answer together, then Check.' : rung > 1 ? 'Work it together. Hint gives more help.' : 'Work it together, then Check.');

function feedback(text, kind) {
    const fb = rootEl() && rootEl().querySelector('.mq-lp-fb');
    if (!fb) return;
    fb.hidden = false;
    // (critic s2 r1 F6: a right / wrong verdict carries a drawn tick / cross beside its words - never colour alone)
    const mark = kind === 'right' ? BADGE_OK : kind === 'wrong' ? BADGE_BAD : '';
    fb.innerHTML = mark ? `<span class="mq-lp-fbmark" data-fb-mark="${kind}" aria-hidden="true">${mark}</span>` : '';
    const sp = document.createElement('span');
    sp.className = 'mq-lp-fbtext';
    sp.textContent = text;
    fb.appendChild(sp);
    fb.dataset.kind = kind || '';
    if (S && isItemPart(S.part)) S.fb = Object.assign(S.fb || {}, { [`${S.part}:${S.pos[S.part] || 0}`]: { text, kind } });
}

const BADGE_OK = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3.5 10.5l4.2 4.2L16.5 5.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const BADGE_BAD = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';

/**
 * The live mark of one box (SP-31, Guided items: as typed). A digit box judges its own place (the answer right-aligned in
 * the boxes); a whole-answer box judges a finished value, and a prefix still being typed stays unmarked. `final`: the
 * Check's judgement (a prefix is then wrong). The mark is chrome: an outline and a badge outside the box (SP-30).
 * Live marks are for We do (Guided); a Warm-up box is marked by Check only, and unmarked again as it is retyped.
 */
function clearMark(el) {
    el.dataset.mqLp = '';
    const b = el.parentElement && el.parentElement.querySelector(`[data-ws-feedback][data-for="${el.id}"]`);
    if (b) b.remove();
}
function markInput(el, final) {
    const want = String(el.dataset.want || '');
    const v = el.value.trim();
    let m = '';
    if (v) {
        if (el.dataset.digit === '1') m = v === want ? 'ok' : 'bad';
        else m = v === want ? 'ok' : (!final && want.startsWith(v)) ? '' : 'bad';
    } else if (final && want) m = 'bad';
    el.dataset.mqLp = m;
    const host = el.parentElement;
    let b = host && host.querySelector(`[data-ws-feedback][data-for="${el.id}"]`);
    if (!m) { if (b) b.remove(); return; }
    if (!b && host) { b = document.createElement('span'); b.className = 'mq-lp-badge'; b.setAttribute('data-ws-feedback', ''); b.dataset.for = el.id; b.setAttribute('aria-hidden', 'true'); host.appendChild(b); }
    if (b) { b.dataset.mark = m; b.innerHTML = m === 'ok' ? BADGE_OK : BADGE_BAD; }
}

/** Move the caret `d` places along the digit boxes (-1 = one place left); true when there was a box to go to. */
function stepBox(inp, d) {
    const ins = cellInputs(), to = ins[ins.indexOf(inp) + d];
    if (!inp.isConnected || !to) return false;
    try { to.focus({ preventScroll: true }); to.select(); } catch (e) { /* no focus */ }
    return true;
}

/**
 * The on-screen keypad (pupil mode, Warm-up / We do; lead ruling A30): 1-9 in counting order, 0 and Delete, chrome outside
 * the cell. A key writes into the caret's box exactly as the same key on a keyboard does (one 'input' path, adoptSlots), and
 * the boxes keep the device's own keyboard down (inputmode none), so nothing ever covers the question.
 */
const hasPad = () => !!S && S.launch.mode === 'pupil' && (!cellNow() || !!cellNow().digits);
const DEL_ICON = '<svg viewBox="0 0 28 20" aria-hidden="true"><path d="M9 2h15a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H9L2 10z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M13 6.5l7 7M20 6.5l-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
function padHtml() {
    const key = (d) => `<button type="button" class="mq-lp-key" data-key="${d}" tabindex="-1">${d}</button>`;
    return `<div class="mq-lp-pad" role="group" aria-label="Number keys" aria-live="off">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(key).join('')}<button type="button" class="mq-lp-key mq-lp-key-del" data-key="del" tabindex="-1" aria-label="Delete">${DEL_ICON}<span>Delete</span></button></div>`;
}
function bindPad(pad) {
    // (critic keypad r1 F1: a key writes as the finger lands, each finger for itself - the browser makes a click only of one
    // clean tap, so two thumbs, a resting hand or a finger that slides lost the digit; a click with no finger behind it is
    // assistive technology's. A press never takes the caret out of its box)
    const pressed = new Map();
    const keyAt = (e) => { const b = e.target.closest('[data-key]'); return b && !b.disabled ? b : null; };
    pad.addEventListener('pointerdown', (e) => {
        const b = keyAt(e);
        if (!b || e.button > 0) return;
        pressed.set(b, Infinity);
        b.classList.add('is-down');
        setTimeout(() => b.classList.remove('is-down'), 160);
        padKey(b.dataset.key);
    });
    pad.addEventListener('mousedown', (e) => e.preventDefault());
    // (the click of a press comes just after it ends; a later one is a press of its own)
    const lift = () => pressed.forEach((t, b) => { if (t === Infinity) pressed.set(b, Date.now()); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((t) => pad.addEventListener(t, lift));
    pad.addEventListener('click', (e) => { const b = keyAt(e); if (b && !(Date.now() - pressed.get(b) < 500)) padKey(b.dataset.key); });
}
function padKey(key) {
    const ins = cellInputs();
    if (!ins.includes(document.activeElement)) focusCaret(!!ins.length && caretBox().dataset.mqLp === 'bad');
    let inp = document.activeElement;
    if (!ins.includes(inp)) return;
    if (key === 'del') {
        // (one press, one digit: from an empty digit box it takes the one typed before it, a place to the right)
        for (let j = ins.indexOf(inp); !inp.value && ins[j + 1];) inp = ins[j += 1];
        // (nothing left there: the nearest digit to the left, so Delete always empties the answer)
        for (let j = ins.indexOf(inp); !inp.value && j > 0;) inp = ins[j -= 1];
        if (!inp.value) return;
        try { inp.focus({ preventScroll: true }); } catch (e) { /* no focus */ }
        inp.value = inp.value.slice(0, -1);
        inp.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'deleteContentBackward' }));
        // (an emptied answer starts again at the ones box)
        if (!valueOf()) focusCaret(false);
        return;
    }
    const a = inp.selectionStart, b = inp.selectionEnd;
    // (a full box of a question cell: the new digit replaces the old one)
    if (cellNow() && inp.maxLength > 0 && a === b && inp.value.length >= inp.maxLength) inp.value = key;
    else inp.value = a !== b ? inp.value.slice(0, a) + key + inp.value.slice(b) : inp.value + key;
    inp.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: key }));
}
/** The keys rest once the answer is right, as the caret does: a stray tap cannot undo it. */
function syncPad(r) {
    const off = S.checked[`${S.part}:${S.pos[S.part] || 0}`] === 'right';
    r.querySelectorAll('.mq-lp-pad [data-key]').forEach((b) => { b.disabled = off; });
}

/** An answer being changed is no longer checked or shown: its verdict, ring and words go, and a shown answer's other digits. */
function retouch(inp) {
    if (!S || !isItemPart(S.part) || !inp.isConnected) return;
    const i = S.pos[S.part] || 0, k = `${S.part}:${i}`;
    const old = S.fb && S.fb[k];
    if (!S.checked[k] && !S.shown[k]) { if (old && (old.text === BLANK_WORDS || old.text === FILL_WORDS)) feedback(promptOf(S.part, S.part === 'wedo' ? rungOf(i) : 0), ''); return; }
    const qc = cellNow();
    if (S.shown[k] && !qc) cellInputs().forEach((x) => { delete x.dataset.mqShown; if (x !== inp) x.value = ''; });
    delete S.checked[k]; S.shown[k] = false;
    const wrap = rootEl().querySelector('.mq-lp-cellwrap');
    if (wrap) delete wrap.dataset.verdict;
    if (qc) qc.unmark(); else cellInputs().forEach((x) => { if (S.part === 'wedo') markInput(x, false); else clearMark(x); });
    feedback(promptOf(S.part, S.part === 'wedo' ? rungOf(i) : 0), '');
    syncButtons(rootEl());
}

/** The answer slot of a kit drawing becomes the pupil's input(s) in place: one per digit place where the slot has them. */
function adoptSlots(root, want, part, i) {
    const slots = [...root.querySelectorAll('[data-ws-slot]')].filter((e) => /^(ans|answer)$/.test(e.getAttribute('data-ws-slot')));
    const slot = slots[0];
    if (!slot) return 0;
    const places = [...slot.children].filter((c) => c.tagName === 'SPAN' && !c.children.length && !c.textContent.trim());
    const mk = (id, label, digit, wantV, max) => {
        const inp = document.createElement('input');
        inp.type = 'text'; inp.className = 'mq-lp-in'; inp.id = id;
        // (a digit box takes one more character than it keeps, so a digit typed in a full box replaces the old one)
        inp.setAttribute('inputmode', hasPad() ? 'none' : 'numeric'); inp.setAttribute('autocomplete', 'off'); inp.setAttribute('maxlength', String(digit ? 2 : max));
        inp.setAttribute('aria-label', label);
        inp.dataset.want = wantV; if (digit) inp.dataset.digit = '1';
        inp.addEventListener('focus', () => { if (S) (S.caret = S.caret || {})[`${part}:${i}`] = cellInputs().indexOf(inp); });
        inp.addEventListener('input', (e) => {
            const v = inp.value.replace(/[^0-9]/g, '');
            const typed = String(e.data || '').replace(/[^0-9]/g, '');
            inp.value = v.length > max && digit ? (typed.slice(-1) || v.slice(-1)) : v.slice(0, max);
            retouch(inp);
            if (part === 'wedo') markInput(inp, false); else clearMark(inp);
            keepVals();
            // (SP-20, column entry, ones first: a digit moves the caret one place left - but a digit marked wrong keeps it, so
            // the next digit typed replaces it)
            if (digit && inp.value && inp.dataset.mqLp !== 'bad') stepBox(inp, -1);
        });
        // (SP-32: a tap on a wrong or a shown box empties it; a right box never changes)
        inp.addEventListener('click', () => {
            if (!inp.value || (inp.dataset.mqLp !== 'bad' && !inp.dataset.mqShown)) return;
            inp.value = ''; retouch(inp); clearMark(inp); keepVals();
        });
        // (SP-20: Backspace in an empty box goes back one place to the right)
        inp.addEventListener('keydown', (e) => {
            if (!digit) return;
            const d = e.key === 'Backspace' && !inp.value ? 1 : e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
            if (d && stepBox(inp, d)) e.preventDefault();
        });
        return inp;
    };
    const w = String(want);
    slot.classList.add('mq-lp-slot');
    if (places.length >= w.length && places.length > 1) {
        slot.classList.add('mq-lp-slot-digits');
        const pad = places.length - w.length;
        places.forEach((sp, j) => { sp.classList.add('mq-lp-place'); sp.appendChild(mk(`mqlp-${part}-${i}-${j}`, `answer, ${PLACE_NAMES[places.length - 1 - j] || 'next'} digit`, true, j >= pad ? w.charAt(j - pad) : '', 1)); });
        return places.length;
    }
    slot.textContent = '';
    slot.classList.add('mq-lp-slot-one');
    slot.appendChild(mk(`mqlp-${part}-${i}-0`, 'answer', false, w, Math.max(2, w.length)));
    return 1;
}

/** The drawing of an item at its rung (We do: the printed Guided cell - rung 1 its cell 1, step 1's marks grey). */
function itemDrawing(part, i, rung) {
    const it = S.hosts[part][i];
    if (!it) return '';
    const ctx = drawCtx();
    let html = '';
    try { html = part === 'wedo' ? weDoRender(it, rung <= 1 ? 0 : 1, 170)(ctx, { cols: 2 }) : it.render(ctx, { cols: 2 }); } catch (e) { console.warn('[lesson-player] item', e); return ''; }
    // (each rung keeps the help of the one above it: rung 1 adds step 1's marks to the dot card, it never takes the card away)
    return screenBond(html);
}

/**
 * Critic s2 r1 F5: a number bond on the board, compact - the part boxes 0.35 of a box under the whole (paper 0.9) and the
 * digits 0.75 of a box (paper 0.52; RP-60 fixes neither), so the bond reaches the signed board digit with room under it
 * at 1366 x 768. Screen only: the printed bond is untouched.
 */
function screenBond(html) {
    if (!/viewBox="0 0 4\.2 2\.9"/.test(html)) return html;
    const U = '([0-9.]+mm|var\\(--mq-bond, [0-9.]+mm\\))';
    return html.replace(/viewBox="0 0 4\.2 2\.9"/g, 'viewBox="0 0 4.2 2.35"')
        .replace(/ y2="1\.9"/g, ' y2="1.35"')
        .replace(new RegExp(`height:calc\\(${U} \\* 2\\.9\\)`, 'g'), 'height:calc($1 * 2.35)')
        .replace(new RegExp(`top:calc\\(${U} \\* 1\\.9\\)`, 'g'), 'top:calc($1 * 1.35)')
        .replace(new RegExp(`font-size:calc\\(${U} \\* 0\\.52\\)`, 'g'), 'font-size:calc($1 * 0.75)');
}

/* ============================================================== slice 3: You do (the practice card) and the Exit ticket */

/** The practice card is on the stage now. */
const cardOn = () => !!S && !!S.ready && S.part === 'youdo' && S.launch.mode === 'pupil' && partBuilt('youdo') && !(S.youdo && S.youdo.done);

/** A pupil's You do: the practice card on the stage until its run ends, then its score. */
function renderCard(r) {
    const st = r.querySelector('.mq-lp-stage');
    st.style.height = '';
    st.style.scrollPaddingBottom = '';
    if (S.youdo && S.youdo.done) {
        const y = S.youdo;
        st.className = 'mq-lp-stage mq-lp-stage-result';
        st.innerHTML = `<div class="mq-lp-result"><h2>You got ${y.score} of ${y.of} right.</h2>`
            + `<ol class="mq-lp-marks" aria-label="Your problems">${y.marks.map((m, i) => `<li class="mq-lp-mark" data-mark="${m === 'correct' ? 'ok' : 'none'}"><span>${i + 1}</span>${m === 'correct' ? BADGE_OK : ''}<em>${m === 'correct' ? 'Right' : 'Skipped'}</em></li>`).join('')}</ol>`
            + `${partBuilt('exit') ? '<p>Next, do the Exit ticket on your own.</p>' : ''}</div>`;
        setBar('Finished');
        return;
    }
    if (st.querySelector('#gameView')) { fitCard(st); return; }
    returnView();
    st.className = 'mq-lp-stage mq-lp-stage-card';
    st.innerHTML = '';
    // (the app's own pop-ups - a hint, a solution - open over the lesson while the card is on)
    r.dataset.run = '1';
    lendView(st);
    setBar('');
    if (!S.youdo) {
        S.youdo = { done: false, score: 0, of: S.youDoQs.length, marks: [] };
        const me = S;
        startRun({ ref: S.plan.practice, questions: S.youDoQs, onEnd: (res) => {
            if (S !== me) return;
            S.youdo = Object.assign({ done: true }, res);
            S.done.add('youdo');
            render();
        } });
        lendView(st);
    }
    fitCard(st);
}

/**
 * The practice card drawn as big as its problem allows: the whole card zoomed (at most to the signed digit size of the
 * lesson, about 1.7 x), chosen when a problem opens; help that opens later makes it smaller rather than push Check off
 * the stage. Below 1 x it is never drawn - then the stage scrolls, as the practice screen does.
 */
let cardWatch = null;
function fitCard(st) {
    const v = st.querySelector('#gameView');
    if (cardWatch) { cardWatch.disconnect(); cardWatch = null; }
    if (!v) return;
    let q = null, z = 1, since = 0;
    const fits = () => st.scrollHeight <= st.clientHeight + 1 && st.scrollWidth <= st.clientWidth + 1 && [...v.querySelectorAll('#questionPaper, .mq-qactions')].every((e) => e.scrollWidth <= e.clientWidth + 2);
    // (the pinned row and the feedback words over it: their heights, so the words sit on the row and a box that takes the
    // caret is scrolled clear of both)
    const pin = () => {
        const h = (e) => (e && e.offsetParent ? e.getBoundingClientRect().height : 0);
        const row = Math.max(h(v.querySelector('#questionCard > .mq-qactions')), h(v.querySelector('#questionCard > .next-btn-container')));
        st.style.setProperty('--lp-row', `${Math.floor(row / (parseFloat(v.style.zoom) || 1))}px`);
        st.style.scrollPaddingBottom = `${Math.ceil(row + h(document.getElementById('feedbackArea')) + 16)}px`;
    };
    const fit = () => {
        if (!v.isConnected || v.parentElement !== st || !v.offsetParent) return;
        pin();
        const now = appState.currentQ;
        // (a new problem takes a moment to settle - fonts, its own fit: until then it may still grow)
        if (now !== q) { q = now; since = Date.now(); [250, 600, 1000].forEach((ms) => setTimeout(fit, ms)); }
        if (Date.now() - since < 1100 && !appState.currentQAttempts) z = 1.7;
        v.style.zoom = String(z);
        while (z > 1 && !fits()) { z = Math.max(1, +(z - 0.05).toFixed(2)); v.style.zoom = String(z); }
        pin();
    };
    let due = 0;
    cardWatch = new ResizeObserver(() => { cancelAnimationFrame(due); due = requestAnimationFrame(fit); });
    [st, v, document.getElementById('questionCard'), document.getElementById('feedbackArea')].forEach((e) => e && cardWatch.observe(e));
    fit();
}

/** The one Check of a pupil's Exit ticket: all three judged at once, saved once (D7). An empty answer is asked for first. */
function checkExit() {
    keepVals();
    const items = partPlan('exit').items;
    const given = items.map((it, i) => (cellOf('exit', i) ? [cellOf('exit', i).empty() ? '' : cellOf('exit', i).value()] : S.vals[`exit:${i}`] || []).map((v) => String(v || '').trim()));
    const empty = given.map((g, i) => (g.join('') ? 0 : i + 1)).filter(Boolean);
    if (empty.length && S.exitAsked === empty.join() && Date.now() - S.exitAskedAt < 1500) return;      // (a double press: the words are still to be read)
    if (empty.length && S.exitAsked !== empty.join()) {
        S.exitAsked = empty.join();
        S.exitAskedAt = Date.now();
        feedback(`${empty.length > 1 ? `Items ${empty.slice(0, -1).join(', ')} and ${empty[empty.length - 1]} have` : `Item ${empty[0]} has`} no answer yet. Go back, or press Check to finish.`, '');
        focusCaret(false);
        return;
    }
    try { stopSpeaking(); } catch (e) { /* no speech */ }
    const marks = items.map((it, i) => {
        const qc = cellOf('exit', i);
        if (qc) return { given: given[i].join(''), ans: qc.text(), ok: qc.right(), place: '' };
        const ans = String(it.ans), typed = given[i].join(''), ok = sameAnswer(given[i], ans);
        // (the right digits in the wrong boxes: said as that, not as a wrong number)
        return { given: typed, ans, ok, place: !ok && typed === ans ? PLACE_NAMES[ans.length - 1] : '' };
    });
    const score = marks.filter((m) => m.ok).length;
    S.exit = { score, of: items.length, marks };
    S.done.add('exit');
    const sk = S.plan.practice && S.plan.practice.skillId;
    try {
        if (sk) marks.forEach((m) => updateSkillProgress(sk, m.ok));
        saveLessonExit({ lessonId: S.plan.id, title: S.plan.title, seed: S.plan.seed, score, of: items.length, attempt: (S.tries || 0) + 1 });
        // (the skill has a record now, so the part reached can be kept with it, D4)
        saveReached(S.launch.lesson, 'exit');
    } catch (e) { console.warn('[lesson-player] the Exit ticket was not saved', e); }
    render();
}
/** Digit boxes are judged place by place (a digit in the wrong box is wrong), one box as a number. */
function sameAnswer(g, ans) {
    if (g.length < 2) { const v = g.join(''); return v !== '' && Number(v) === Number(ans); }
    const pad = g.length - ans.length;
    return g.every((v, j) => v === (j >= pad ? ans.charAt(j - pad) : ''));
}

/** The checked Exit ticket: the score, then each item as the pupil left it, its mark, and the answer where it was missed. */
function renderExitResult(r) {
    const st = r.querySelector('.mq-lp-stage');
    const x = S.exit, again = x.score <= 1;
    st.style.height = '';
    st.className = 'mq-lp-stage mq-lp-stage-result mq-lp-stage-exitdone';
    st.innerHTML = `<div class="mq-lp-result"><h2>You got ${x.score} of ${x.of} right.</h2>
<div class="mq-lp-exits">${x.marks.map((m, i) => `<figure class="mq-lp-exitcell" data-mark="${m.ok ? 'ok' : 'bad'}"><div class="mq-scell mq-lp-mini"><div class="mq-lp-draw">${cellOf('exit', i) ? '<div class="mq-lp-zoom"></div>' : kit(itemDrawing('exit', i, 0))}</div></div>`
        + `<figcaption><span class="mq-lp-fbmark" aria-hidden="true">${m.ok ? BADGE_OK : BADGE_BAD}</span><span>${m.ok ? 'Right' : m.place ? `Not yet. Put the ${esc(m.ans.charAt(0))} in the ${m.place} box.` : `${m.given ? 'Not yet' : 'No answer'}. The answer is ${esc(m.ans)}.`}</span></figcaption></figure>`).join('')}</div>`
        + `${again ? '<div class="mq-lp-again"><p>Look at the steps again.</p><button type="button" class="mq-lp-btn mq-lp-reteach" data-act="reteach">Show me I do again</button></div>' : ''}</div>`;
    st.querySelectorAll('.mq-lp-mini').forEach((c, i) => {
        const qc = cellOf('exit', i);
        if (qc) { c.classList.add('mq-lp-mini-q'); c.querySelector('.mq-lp-zoom').appendChild(qc.el); qc.mount(); qc.el.inert = true; return; }
        adoptSlots(c, x.marks[i].ans, 'exitdone', i);
        const ins = [...c.querySelectorAll('input.mq-lp-in')];
        (S.vals[`exit:${i}`] || []).forEach((v, j) => { if (ins[j]) ins[j].value = v; });
        ins.forEach((e) => { e.disabled = true; e.tabIndex = -1; });
    });
    const b = st.querySelector('[data-act="reteach"]');
    if (b) b.addEventListener('click', () => goPart('ido', { at: 'start' }));
    setBar('Finished');
    fitMini(st);
}
/** One size for the three small cells: the largest at which every drawing fits its cell, at most the signed digit size. */
function fitMini(st) {
    const cells = [...st.querySelectorAll('.mq-lp-mini')];
    const zs = cells.map((c) => c.querySelector('.mq-lp-zoom'));
    let z = digitTarget(rootEl()) / basePxOf();
    cells.forEach((c, i) => {
        zs[i].style.zoom = '1';
        const q = zs[i].getBoundingClientRect(), cs = getComputedStyle(c);
        z = Math.min(z, (c.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)) / q.width, (c.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)) / q.height);
    });
    const box = st.querySelector('.mq-lp-exits');
    if (z >= 0.75 || box.dataset.list) { if (!box.dataset.list) zs.forEach((e) => { e.style.zoom = String(+z.toFixed(4)); }); return; }
    // (long problems would be too small to read three across: under each other at their own size, the page scrolls)
    box.dataset.list = '1';
    // (the three marks stand under the score too; a press brings its problem into view)
    const row = document.createElement('div');
    row.className = 'mq-lp-exitnav';
    S.exit.marks.forEach((m, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'mq-lp-exitgo';
        b.dataset.mark = m.ok ? 'ok' : 'bad';
        b.setAttribute('aria-label', `Problem ${i + 1}: ${m.ok ? 'right' : 'not yet'}`);
        b.innerHTML = `<span>${i + 1}</span><span class="mq-lp-fbmark" aria-hidden="true">${m.ok ? BADGE_OK : BADGE_BAD}</span>`;
        b.addEventListener('click', () => cells[i].scrollIntoView({ block: 'start' }));
        row.appendChild(b);
    });
    box.before(row);
    cells.forEach((c, i) => {
        const cs = getComputedStyle(c), w = c.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
        zs[i].style.zoom = '1';
        zs[i].style.width = 'max-content';
        zs[i].style.maxWidth = `${Math.floor(w)}px`;
    });
}

function renderItem(r, part) {
    const st = r.querySelector('.mq-lp-stage');
    delete r.dataset.tight;
    const pp = partPlan(part);
    const n = pp.items.length;
    const i = Math.min(S.pos[part] || 0, Math.max(0, n - 1));
    S.pos[part] = i;
    const it = pp.items[i] || {};
    st.className = `mq-lp-stage mq-lp-stage-item mq-lp-stage-${part}`;
    if (!n) { st.innerHTML = '<div class="mq-lp-msg"><h2>No items</h2><p>This lesson deals nothing for this part.</p></div>'; setBar(''); return; }
    const rung = part === 'wedo' ? rungOf(i) : 0;
    const qc = cellOf(part, i);
    const instr = qc ? '' : screenInstruction(part === 'wedo' ? (pp.instr || '') : (it.instr || plainQ(it.text)));
    const ido = idoPart();
    const stepsHtml = part === 'wedo' && ido.steps.length ? `<aside class="mq-lp-steps" aria-label="Steps"><h2>Steps</h2><ol>${(it.names && it.names.length ? it.names : ido.steps.map((s0) => s0.name)).map((name, j) => {
        const now = rung >= 3 && j === (it.hintStep || 0);
        return `<li class="mq-lp-step${now ? ' is-now' : ''}"${now ? ' aria-current="step"' : ''}><span class="mq-lp-n">${stepMarker(j + 1)}</span><span class="mq-lp-t">${esc(screenInstruction(name))}</span></li>`;
    }).join('')}</ol>${ido.chant ? `<p class="mq-lp-chant"><b>Rule:</b> ${esc(ido.chant)}</p>` : ''}</aside>` : '';
    const words = part === 'wedo' ? `<div class="mq-lp-side"><div class="mq-lp-wordsbox"><p class="mq-lp-words">${esc(wordsOf(i))}</p></div></div>` : '';
    const k = `${part}:${i}`;
    st.innerHTML = `${stepsHtml}
<section class="mq-lp-cellwrap"${S.checked[k] ? ` data-verdict="${S.checked[k]}"` : ''}>
  <div class="mq-scell mq-lp-cell mq-lp-qcell${qc ? ' mq-lp-hosted' : ''}" role="group" aria-label="${esc(PART_LABEL[part])}, item ${i + 1} of ${n}" data-item="${i + 1}" data-rung="${rung}">
    ${instr ? `<div class="mq-lp-instr">${esc(instr)}</div>` : ''}
    <div class="mq-lp-work" data-variant="${part === 'wedo' ? 'row' : 'col'}">
      <div class="mq-lp-group"><div class="mq-lp-draw">${qc ? '<div class="mq-lp-zoom"></div>' : kit(itemDrawing(part, i, rung))}</div>${words}</div>
    </div>
  </div>
  <div class="mq-lp-fb" aria-live="polite"></div>
</section>`;
    if (qc) {
        st.querySelector('.mq-lp-zoom').appendChild(qc.el);
        mountCell(qc);
    }
    if (hasPad()) st.insertAdjacentHTML('beforeend', padHtml());
    if (hasPad()) { st.classList.add('has-pad'); bindPad(st.querySelector('.mq-lp-pad')); }
    const draw = st.querySelector('.mq-lp-draw');
    if (!qc) adoptSlots(draw, it.ans, part, i);
    const saved = qc ? null : S.vals[k];
    if (saved) cellInputs().forEach((x, j) => { if (saved[j] !== undefined) x.value = saved[j]; });
    if (S.shown[k] && !qc) cellInputs().forEach((x) => { x.dataset.mqShown = '1'; });
    if (!qc && (S.checked[k] || (part === 'wedo' && !S.shown[k]))) cellInputs().forEach((x) => markInput(x, !!S.checked[k]));
    const fbs = S.fb && S.fb[k];
    if (fbs && fbs.kind) feedback(rung <= 1 ? fbs.text.replace(HINT_TAIL, RETRY_TAIL) : fbs.text, fbs.kind);
    else feedback(promptOf(part, rung), '');
    const label0 = `Item ${i + 1} of ${n}`;
    setBar(esc(label0));
    syncButtons(r);
    if (qc) fitCell(r, part, i, qc); else fitItem(r, part, i);
    // (pupil: the caret waits in the ONES box - the right-most (SP-32; critic s2 r1 F1), or the right-most wrong box after a
    // wrong Check; the board is the teacher's clicker - nothing takes the keys from it)
    if (S.launch.mode === 'pupil') focusCaret(S.checked[k] === 'wrong');
    // (a long question is read from its top: the caret's first box may be further down)
    if (qc && qc.empty()) { const c = st.querySelector('.mq-lp-cell'), top = () => { if (c.isConnected && qc.empty()) c.scrollTop = 0; }; top(); requestAnimationFrame(() => requestAnimationFrame(top)); }
}

/**
 * Size an item part (one zoom for every rung of the item, so no mark moves and the cell never jumps): the drawing at the
 * signed digit size, up to +25 % to fill free room (A22), the words beside it where they fit, else under it. The cell
 * takes the stage's height, its content centred, in both modes.
 */
function fitItem(r, part, i) {
    const cell = r.querySelector('.mq-lp-cell');
    const wrap = r.querySelector('.mq-lp-cellwrap');
    const work = r.querySelector('.mq-lp-work');
    const zoomEl = r.querySelector('.mq-lp-draw > .mq-lp-zoom');
    // (a Steps strip taller than the stage would push the cell and the strip off the screen: it becomes the chip row)
    delete r.dataset.chips;
    delete r.dataset.tight;
    const st = r.querySelector('.mq-lp-stage'), steps = r.querySelector('.mq-lp-steps');
    // (the keypad's height follows the cell: an older cell's height must not hold the stage open while this one is measured)
    st.style.removeProperty('--lp-cellh');
    closeSteps(r, st, steps);
    if (!cell || !work || !zoomEl) return;
    const k = kOf(r);
    // the drawing's box and digit size at zoom 1, over every rung's drawing of this item (they keep one size)
    const sizer = document.createElement('div');
    sizer.className = 'mq-lp-sizer';
    sizer.style.cssText = 'position:absolute;left:-99999px;top:0;visibility:hidden;';
    const variants = part === 'wedo' ? [1, 2] : [0];
    sizer.innerHTML = variants.map((v) => `<div class="mq-lp-sz">${kit(itemDrawing(part, i, v))}</div>`).join('');
    r.appendChild(sizer);
    sizer.querySelectorAll('.mq-lp-sz').forEach((el) => adoptSlots(el, '0', 'sz', 0));
    let wD = 1, hD = 1, base = 0;
    sizer.querySelectorAll('.mq-lp-sz > .mq-lp-zoom').forEach((el) => { const q = el.getBoundingClientRect(); wD = Math.max(wD, q.width); hD = Math.max(hD, q.height); });
    for (const el of sizer.querySelectorAll('*')) {
        const own = el.tagName === 'INPUT' || [...el.childNodes].some((c) => c.nodeType === 3 && /\d/.test(c.nodeValue));
        if (own) base = Math.max(base, parseFloat(getComputedStyle(el).fontSize) || 0);
    }
    if (!(base > 0)) base = basePxOf();
    const want = digitTarget(r) / base;
    // (D5 targets: a digit box is >= 48 px wide at the least zoom the item may take - the digit tracks of the drawing widen on
    // screen where 0.72 em would be narrower; the sum's columns stay lined up, SP-12a spacing may differ)
    const minW = (r.dataset.mode === 'pupil' ? 48 : 64) / want;
    sizer.querySelectorAll('.mq-lp-sz').forEach((el) => widenPlaces(el, minW));
    widenPlaces(r.querySelector('.mq-lp-draw'), minW);
    // (a tall stage - a tablet held upright - puts a counting picture's answer box under the picture, not beside it)
    const portrait = wrap.clientHeight > wrap.clientWidth * (hasPad() ? 0.85 : 1.1);
    r.querySelectorAll('.mq-lp-draw, .mq-lp-sizer').forEach((el) => { if (portrait) el.dataset.portrait = '1'; else delete el.dataset.portrait; });
    wD = 1; hD = 1;
    sizer.querySelectorAll('.mq-lp-sz > .mq-lp-zoom').forEach((el) => { const q = el.getBoundingClientRect(); wD = Math.max(wD, q.width); hD = Math.max(hD, q.height); });
    sizer.remove();
    // (critic s2 r1 F5: a Warm-up drawing keeps 0.3 of a digit clear under its lowest ink - the bond's part boxes sat on the
    // cell's border)
    // (and a We do sum: its marks hang under the answer boxes, inside the cell)
    hD += (part === 'warmup' ? 0.3 : 0.36) * base;
    const cap = want * 1.25;
    const fb = r.querySelector('.mq-lp-fb');
    // (critic s2 r1 F2: the feedback strip keeps the height of the LONGEST message this item can show from the start, so a
    // wrong Check's longer words never shrink the cell - no black mark moves on Check, Hint or Show me)
    let fbH = 0;
    if (fb) {
        const keep = { html: fb.innerHTML, kind: fb.dataset.kind || '' };
        fb.style.minHeight = '';
        let hm = fb.getBoundingClientRect().height;
        const n = cellInputs().length;
        const worst = Array.from({ length: Math.max(1, n) }, (x, j) => ({ place: PLACE_NAMES[j] || 'digit', why: 'digit' }));
        const it = partPlan(part).items[i] || {};
        for (const t of [wrongMsg(n > 1 ? worst : [], part, it), wrongMsg(n > 1 ? worst.slice(0, 1) : [], part, it), wrongMsg(n > 1 ? worst : [], part, it, false, true), it.show || '']) {
            fb.dataset.kind = 'wrong';
            fb.innerHTML = `<span class="mq-lp-fbmark">${BADGE_BAD}</span><span class="mq-lp-fbtext"></span>`;
            fb.lastChild.textContent = t;
            hm = Math.max(hm, fb.getBoundingClientRect().height);
        }
        fb.innerHTML = keep.html; fb.dataset.kind = keep.kind;
        fb.style.minHeight = `${Math.ceil(hm)}px`;
        fbH = Math.ceil(hm) + parseFloat(getComputedStyle(wrap).rowGap || 0);
    }
    cell.style.height = '';
    const instrEl = cell.querySelector('.mq-lp-instr');
    const instrH = instrEl ? instrEl.getBoundingClientRect().height : 0;
    const wcs = getComputedStyle(work);
    const padX = parseFloat(wcs.paddingLeft) + parseFloat(wcs.paddingRight), padY = parseFloat(wcs.paddingTop) + parseFloat(wcs.paddingBottom);
    const bw = 2 * (parseFloat(getComputedStyle(cell).borderTopWidth) || 0);
    const availW = cell.clientWidth - padX;
    const stageH = wrap.clientHeight;
    const availH = stageH - fbH - instrH - padY - bw;
    const side = r.querySelector('.mq-lp-side');
    const wb = r.querySelector('.mq-lp-wordsbox');
    const gap = 32 * k;
    // (critic s2 r1 F2: the words column is sized for EVERY rung's words of the item - the sentence and "What comes next?" -
    // so its width, and the centred group with it, never change when the rung does: no black mark moves)
    const wordsNow = wb ? wb.innerHTML : '';
    const pi = part === 'wedo' ? (partPlan('wedo').items[i] || {}) : {};
    const wordSets = wb ? [...new Set([screenInstruction(pi.sentence || ''), RUNG3_WORDS, wordsOf(i)].filter(Boolean))].map((t) => `<p class="mq-lp-words">${esc(t)}</p>`) : [];
    const wordsAt = (w) => { if (!wb) return 0; wb.style.width = `${Math.max(40, Math.floor(w))}px`; let hh = 0; wordSets.forEach((x) => { wb.innerHTML = x; hh = Math.max(hh, wb.getBoundingClientRect().height); }); wb.innerHTML = wordsNow; return hh; };
    let natW = 0;
    if (wb) { wb.style.width = 'max-content'; wordSets.forEach((x) => { wb.innerHTML = x; natW = Math.max(natW, wb.getBoundingClientRect().width + 2); }); wb.innerHTML = wordsNow; }
    let best = null;
    for (let z = cap; z >= 0.2; z *= 0.985) {
        const dw = wD * z, dh = hD * z;
        // (one answer box's mark sits at its bottom-right corner: it stays inside the cell too)
        if (dw + (!digitBoxes() ? Math.max(0, 0.68 * base * z - padX) : 0) > availW + 0.5) continue;
        if (wb) {
            const sw = Math.min(natW, availW - gap - dw);
            if (sw >= Math.min(natW, 220 * k)) { const h = Math.max(dh, wordsAt(sw)); if (h <= availH + 0.5) { best = { z, stack: false, sw, h }; break; } }
            const sh = wordsAt(Math.min(availW, Math.max(dw, natW)));
            if (dh + 14 * k + sh <= availH + 0.5) { best = { z, stack: true, sw: Math.min(availW, Math.max(dw, natW)), h: dh + 14 * k + sh }; break; }
            continue;
        }
        if (dh <= availH + 0.5) { best = { z, stack: false, sw: 0, h: dh }; break; }
    }
    if (!best) best = { z: 0.2, stack: true, sw: availW, h: hD * 0.2 };
    if (best.stack) work.dataset.stack = '1'; else delete work.dataset.stack;
    zoomEl.style.zoom = String(+best.z.toFixed(4));
    const draw = r.querySelector('.mq-lp-draw');
    draw.style.width = `${Math.ceil(wD * best.z)}px`;
    draw.style.height = `${Math.ceil(hD * best.z)}px`;
    if (side && wb) { side.style.width = `${Math.ceil(best.sw)}px`; wb.style.width = `${Math.ceil(best.sw)}px`; wb.style.minHeight = `${Math.ceil(wordsAt(best.sw))}px`; }
    // the cell fills the stage, its content centred - on a tablet held upright only as far as its bands stay small (H13)
    let full = stageH - fbH;
    if (portrait) full = Math.min(full, Math.max(0.7 * full, best.h / 0.48 + instrH + bw));
    cell.style.height = `${Math.floor(full)}px`;
    // (the keypad beside the cell is as tall as the cell: css reads it)
    st.style.setProperty('--lp-cellh', `${Math.floor(full)}px`);
    r.dataset.digitPx = String(Math.round(base * best.z));
    r.dataset.digitTarget = String(Math.round(digitTarget(r)));
}

/** A question cell just put on the stage: wired once, and its typing or its choice takes an old verdict away. */
function mountCell(qc) {
    qc.mount();
    if (qc.ready) return;
    qc.ready = true;
    // (the lesson's keypad answers it when every box holds digits only; else the device's own keyboard)
    const ins = qc.inputs();
    qc.digits = ins.length > 0 && ins.every((x) => x.inputMode === 'numeric' || x.inputMode === 'none');
    if (qc.digits && S.launch.mode === 'pupil') ins.forEach((x) => x.setAttribute('inputmode', 'none'));
    // (a box sends its value again when the caret leaves it: only a changed answer takes a verdict away)
    const now = () => qc.inputs().map((x) => x.value).join('|') + [...qc.el.querySelectorAll('[aria-pressed="true"], [aria-checked="true"], .selected')].map((b) => b.textContent).join('|');
    qc.sig = now();
    const touched = (e) => { const was = qc.sig; qc.sig = now(); if (S && !S.filling && cellNow() === qc && was !== qc.sig) retouch(e.target); };
    qc.el.addEventListener('input', touched);
    qc.el.addEventListener('click', (e) => { if (e.target.closest('button, [role="button"], [role="checkbox"], .msc-opt')) touched(e); });
}

/** A Steps column a little too tall for the stage closes up first; only then is it the chip row, which takes the sum's height. */
function closeSteps(r, st, steps) {
    const tall = () => !!steps && steps.getBoundingClientRect().bottom > st.getBoundingClientRect().bottom - 4;
    delete r.dataset.tight;
    if (!tall()) return;
    r.dataset.tight = '1';
    if (tall()) { delete r.dataset.tight; r.dataset.chips = '1'; }
}

/**
 * Size a question cell: drawn as large as the stage takes (at most the signed digit size, 1.7 x), its words beside it where
 * they fit, else above it. Below 1 x it is never drawn: a longer problem scrolls inside its cell, the strip and keys stay.
 */
function fitCell(r, part, i, qc) {
    const cell = r.querySelector('.mq-lp-cell'), wrap = r.querySelector('.mq-lp-cellwrap'), work = r.querySelector('.mq-lp-work'), z = r.querySelector('.mq-lp-draw > .mq-lp-zoom');
    const st = r.querySelector('.mq-lp-stage'), steps = r.querySelector('.mq-lp-steps'), side = r.querySelector('.mq-lp-side'), wb = r.querySelector('.mq-lp-wordsbox');
    delete r.dataset.chips;
    st.style.removeProperty('--lp-cellh');
    closeSteps(r, st, steps);
    if (!cell || !z) return;
    const k = kOf(r), it = partPlan(part).items[i] || {};
    // (the strip keeps the height of its longest message from the start, so a Check moves nothing)
    const fb = r.querySelector('.mq-lp-fb'), keep = { html: fb.innerHTML, kind: fb.dataset.kind || '' };
    fb.style.minHeight = '';
    let hm = fb.getBoundingClientRect().height;
    for (const t of [cellWrong({ boxes: 2, bad: 2 }, it, true, true), it.show || '']) {
        fb.dataset.kind = 'wrong';
        fb.innerHTML = `<span class="mq-lp-fbmark">${BADGE_BAD}</span><span class="mq-lp-fbtext"></span>`;
        fb.lastChild.textContent = t;
        hm = Math.max(hm, fb.getBoundingClientRect().height);
    }
    fb.innerHTML = keep.html; fb.dataset.kind = keep.kind;
    fb.style.minHeight = `${Math.ceil(hm)}px`;
    const H = wrap.clientHeight - Math.ceil(hm) - parseFloat(getComputedStyle(wrap).rowGap || 0);
    cell.style.height = `${Math.floor(H)}px`;
    if (hasPad()) st.style.setProperty('--lp-cellh', `${Math.floor(H)}px`);
    const cs = getComputedStyle(work);
    const W = cell.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), availH = cell.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    const all = wb ? [1, 2, 3].map((n) => wordsAt(it, n)).sort((x, y) => y.length - x.length)[0] : '';
    const now = wb ? wb.innerHTML : '';
    const wordsH = (w) => { if (!wb) return 0; wb.style.width = `${Math.floor(w)}px`; wb.innerHTML = `<p class="mq-lp-words">${esc(all)}</p>`; const h = wb.scrollWidth > wb.clientWidth + 1 ? 1e5 : wb.getBoundingClientRect().height; wb.innerHTML = now; return h; };   // (an equation that does not fit the width: not this width)
    const gap = 24 * k;
    const sized = (zz, w) => { z.style.zoom = String(zz); z.style.width = `${Math.floor(w / zz)}px`; qc.el.style.width = 'auto'; return z.getBoundingClientRect().height; };
    const over = () => z.scrollWidth > z.clientWidth + 1 || [...qc.el.querySelectorAll('.qt-cell')].some((e) => e.scrollWidth > e.clientWidth + 1);
    let best = null;
    for (let zz = 1.7; zz >= 1 && !best; zz = +(zz - 0.05).toFixed(2)) {
        for (const f of wb ? [0.26, 0.34, 0.42] : []) {
            const sw = W * f, w = W - sw - gap;
            if (sw < 200 * k || w < 280 * zz || wordsH(sw) > availH) continue;
            if (sized(zz, w) <= availH && !over()) { best = { zz, stack: false, sw, w }; break; }
        }
        if (best) break;
        const top = wb ? wordsH(W) + gap / 2 : 0;
        if (sized(zz, W) <= availH - top && !over()) best = { zz, stack: true, sw: W, w: W };
    }
    // (too tall even at 1 x: the words stay beside it, so the question itself starts at the top of its cell)
    for (const f of !best && wb ? [0.34, 0.4, 0.46, 0.52] : []) {
        const sw = W * f, w = W - sw - gap;
        if (w >= 250 && wordsH(sw) < 1e5 && sized(1, w) && !over()) { best = { zz: 1, stack: false, sw, w }; break; }
    }
    if (!best) best = { zz: 1, stack: true, sw: W, w: W };
    setLayout(r, { chips: r.dataset.chips === '1', stack: best.stack && !!wb });
    if (wb) wb.style.width = `${Math.floor(best.sw)}px`;
    const h = sized(best.zz, best.w);
    r.dataset.cellZoom = String(best.zz);
    const words = wb ? wordsH(best.sw) : 0;
    // (a drawing that settles a moment later - a font, a box that grows when it is lit - is measured again)
    if (qc.ro) qc.ro.disconnect();
    if (typeof ResizeObserver !== 'undefined') {
        qc.ro = new ResizeObserver(() => {
            if (!S || !qc.el.isConnected || cellNow() !== qc || (qc.refits || 0) > 6) return;
            if (Math.abs(z.getBoundingClientRect().height - h) > 3) { qc.refits = (qc.refits || 0) + 1; fitCell(r, part, i, qc); }
        });
        qc.ro.observe(qc.el);
    }
    cell.dataset.long = (best.stack ? h + (wb ? words + gap / 2 : 0) : Math.max(h, words)) > availH + 1 ? '1' : '';
    if (words > availH) cell.dataset.longwords = '1'; else delete cell.dataset.longwords;
    moreBelow(cell);
}

/** A question longer than its cell says so: a "More" key at the end of the strip under it until the end is in view. */
function moreBelow(cell) {
    const wrap = cell.parentElement, fb = wrap.querySelector('.mq-lp-fb'), old = wrap.querySelector('.mq-lp-more');
    if (old) old.remove();
    if (!cell.dataset.long) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'mq-lp-more';
    b.innerHTML = 'More <span aria-hidden="true">▼</span>';
    b.addEventListener('click', () => { cell.scrollTop = cell.scrollHeight; });
    wrap.appendChild(b);
    const place = () => { b.style.top = `${fb.offsetTop + (fb.offsetHeight - b.offsetHeight) / 2}px`; b.style.left = `${fb.offsetLeft + fb.offsetWidth - b.offsetWidth - 6}px`; b.hidden = cell.scrollTop + cell.clientHeight >= cell.scrollHeight - 12; };
    cell.addEventListener('scroll', place);
    place();
}

/** Widen a fact's digit tracks so each digit box is at least `minPx` wide at zoom 1 (0.72 em on paper). */
function widenPlaces(root, minPx) {
    if (!root) return;
    root.querySelectorAll('.ws-fact').forEach((f) => {
        const fd = parseFloat(getComputedStyle(f).fontSize) || 0;
        if (!(fd > 0) || 0.72 * fd >= minPx) return;
        const em = (minPx / fd + 0.02).toFixed(3);
        const fix = (el) => { const g = el.style.gridTemplateColumns; if (g && /0\.72em/.test(g)) el.style.gridTemplateColumns = g.replace(/0\.72em/g, `${em}em`); };
        fix(f);
        f.querySelectorAll('[style*="grid-template-columns"]').forEach(fix);
    });
}

export default { openLessonPlayer, closeLessonPlayer, lessonPlayerState };
