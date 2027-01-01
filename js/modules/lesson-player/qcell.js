// js/modules/lesson-player/qcell.js
// A LESSON ITEM OF ANY KIND (slice 4): a column sum, a story with its work rows, a table, a choice, a word, a fraction. The
// quiz's own question cell (answer-cell.js: the paper's drawing, each blank an input) on the lesson's stage. The player keeps
// one cell per item for the whole lesson, so what a pupil wrote is still there on Next, Back or a turned tablet; it marks
// nothing by itself - the player asks for a verdict on Check.
//
//   makeQCell(q, {id})  -> {el, mount(), inputs(), value(), empty(), partial(), right(), fill(), clear(), mark(), unmark(), typed}

import { quizQuestionData, quizAnswerText } from '../quiz-take.js';
import { answerCellHTML, mountAnswerCell, answerIsRight, answerIsPartial, isMultiSelect } from '../answer-cell.js';
import { monoCell, fitTwinRows } from '../screen-cell.js';
import { renderMultiSelectCheck } from '../widgets/multi-select-check.js';

const shown = (e) => !!e && e.type !== 'hidden' && e.getClientRects().length > 0;
const say = (el, types) => types.forEach((t) => el.dispatchEvent(new Event(t, { bubbles: true })));

export function makeQCell(q, { id }) {
    const qd = Object.assign(quizQuestionData(q), { skillId: q.skillId, categoryId: q.categoryId });
    const { kindName, instrHtml, cellBody } = answerCellHTML(qd, { skillId: q.skillId, categoryId: q.categoryId, id });
    const el = document.createElement('div');
    el.className = 'qt-question-card mq-lp-qhost';
    el.dataset.mqBlind = '1';   // (nothing turns green before the lesson's own Check)
    el.innerHTML = `<div class="mq-qtpaper mq-scell">${instrHtml ? `<div class="mq-instr">${instrHtml}</div>` : ''}<div class="ws-cell mq-scell mq-mono qt-cell" data-ws-cell="${kindName}">${cellBody}</div></div>`;
    const cell = el.querySelector('.qt-cell');
    let mounted = false;
    const main = () => el.querySelector(`#${id}`);
    const api = {
        el, qd, q, ans: qd.ans,
        mount() {
            if (mounted) return;
            mounted = true;
            if (kindName === 'msc') mountTiles();
            mountAnswerCell(cell, qd, { id, autofocus: false });
            monoCell(cell);
            // (an old drawing's picture heading, "abc Solve for Unknown": the question above it says it already)
            el.querySelectorAll('.mq-emoji').forEach((e) => { const h = e.parentElement; if (h && h !== cell && h.textContent.trim().length < 40 && !h.querySelector('input, svg')) h.remove(); else e.remove(); });
            fitTwinRows(cell);
            // ("x = ?" on its own line with a second answer box under it: the box takes the question mark's place)
            const ask = [...el.querySelectorAll('.qt-visual-aid span')].find((x) => x.textContent.trim() === '?' && /border-bottom/.test(x.getAttribute('style') || '')), box = main();
            if (ask && box && box.type !== 'hidden' && shown(box) && !ask.querySelector('*')) { ask.replaceWith(box); el.querySelectorAll('.qt-answer-area').forEach((x) => { x.style.display = 'none'; }); }
            // (the browser offers no old answers in a lesson)
            el.querySelectorAll('input').forEach((x) => { x.setAttribute('autocomplete', 'off'); });
        },
        /** The boxes the pupil types in, in reading order: the answer's own, then a story's work boxes are left out. */
        inputs() { return [...el.querySelectorAll('input:not([type=hidden]):not([disabled])')].filter(shown); },
        answers() {
            const all = api.inputs(), own = all.filter((x) => x.matches('.mq-qt-digit, .mq-cellslot, .mq-slot, .area-model-input, .area-model-total'));
            return own.length ? own : all;
        },
        value() { const m = main(); return m ? String(m.value || '').trim() : ''; },
        empty() { return !api.value().replace(/[,\s()]/g, ''); },
        partial() { return answerIsPartial(el, api.value()); },
        // (an area model is right only when every part is: its total alone is not the skill)
        right() {
            if (api.empty() || !answerIsRight(qd, api.value())) return false;
            return !q.areaModelData || api.mark(true).bad === 0;
        },
        text() { const t = quizAnswerText(qd, qd.ans); return /^\d{4,}$/.test(t) ? Number(t).toLocaleString('en-US') : t; },
        fill() { fillStory(api); const ok = fill(api, String(qd.ans)); if (ok) fillRows(api); return ok; },
        clear() {
            api.unmark();
            el.querySelectorAll('input:not([type=hidden])').forEach((x) => { if (x.value) { x.value = ''; say(x, ['input', 'change']); } });
            el.querySelectorAll('[aria-pressed="true"]').forEach((b) => b.click());
            const m = main();
            if (m && m.value) { m.value = ''; say(m, ['input']); }
        },
        mark(dry = false) {
            const a = api.answers(), want = wantsOf(api, a);
            let bad = 0;
            a.forEach((x, j) => {
                if (!want) return;
                const w = want[j], v = String(x.value || '').trim();
                const m = v === w || (v !== '' && w !== '' && v.replace(/,/g, '') === w.replace(/,/g, '')) ? (v ? 'ok' : '') : 'bad';
                if (!dry) x.dataset.mqLp = m;
                if (m === 'bad') bad += 1;
            });
            // (a story told wrong: the wrong number, sign or step in its work is crossed too)
            const work = dry || api.right() ? [] : [...el.querySelectorAll('input.mq-wwork[data-mq-expect]')].filter((x) => shown(x) && x.value && x.getAttribute('data-mq-expect') && x.value !== x.getAttribute('data-mq-expect'));
            work.forEach((x) => { x.dataset.mqLp = 'bad'; });
            return { boxes: a.length + work.length, bad: bad + work.length };
        },
        unmark() { el.querySelectorAll('[data-mq-lp]').forEach((x) => { delete x.dataset.mqLp; }); },
    };
    /** "Click ALL": the widget's tiles; the chosen ids, joined by commas, are the answer. */
    function mountTiles() {
        const host = el.querySelector('.qt-msc-host'), hidden = main();
        renderMultiSelectCheck(qd, host);
        const sub = host.querySelector('.msc-submit'), grid = host.querySelector('.msc-grid'), n = host.querySelector('.msc-counter');
        if (sub) sub.remove();
        if (n) n.remove();
        if (grid) grid.addEventListener('click', () => { hidden.value = [...grid.querySelectorAll('.msc-opt.selected')].map((t) => t.dataset.id).join(','); });
    }
    return api;
}

/** The boxes' own key where the item has one: an area model's parts and total, a sentence's blanks, the paper key's parts. */
function keysOf(q) {
    const am = q.areaModelData, pl = (q.cell && q.cell.payload) || {};
    if (am) {
        const rows = pl.rows || am.rowParts || [am.multiplier], cols = pl.parts || am.colParts || (am.parts || []).map((x) => x.value);
        return rows.flatMap((a) => cols.map((b) => String(a * b))).concat(String(am.product));
    }
    const sets = q.inlineBlanksData && q.inlineBlanksData.acceptedSets;
    if (Array.isArray(sets) && sets[0]) return sets[0].map(String);
    return Array.isArray(q.keyParts) ? q.keyParts.map(String) : null;
}

/** Long multiplication: the two working rows, written with the answer (the carries are the pupil's own notes). */
function fillRows(api) {
    const rows = [...api.el.querySelectorAll('input.mq-opswork-row')], m = String(api.q.text || '').replace(/,/g, '').match(/(\d+)\s*×\s*(\d+)/);
    if (!rows.length || !m) return;
    const b = m[2].padStart(2, '0'), part = [+m[1] * +b.slice(-1), +m[1] * +b.slice(0, -1) * 10];
    rows.forEach((x) => {
        const at = (x.getAttribute('aria-label') || '').match(/row (\d), place (\d+)/);
        if (!at) return;
        const d = String(part[at[1] - 1]).padStart(2, '0');
        x.value = d.charAt(d.length - 1 - at[2]);
        say(x, ['input']);
    });
}

/** A story's work: its number sentence or steps, the signs and the unit word, each place holding its own key. */
function fillStory(api) {
    api.el.querySelectorAll('input.mq-wwork[data-mq-expect]').forEach((x) => { const v = x.getAttribute('data-mq-expect'); if (v) { x.value = v; say(x, ['input']); } });
    api.el.querySelectorAll('button.mq-wwop[data-mq-expect="1"]').forEach((b) => b.click());
    api.el.querySelectorAll('.mq-wwunit[data-mq-expect]').forEach((line) => {
        const want = line.getAttribute('data-mq-expect').toLowerCase(), cell = line.closest('.mq-wwanswer');
        const b = cell && [...cell.querySelectorAll('button.mq-wwword')].find((w) => (w.getAttribute('data-mq-word') || w.textContent).trim().toLowerCase() === want);
        if (b) b.click();
    });
}

/** What each answer box should hold, or null when the answer does not fall into the boxes one by one. */
function wantsOf(api, boxes) {
    const ans = String(api.ans), n = boxes.length;
    // (a long multiplication is written from the ones: its boxes stand in the page in that order, each named "answer 4 of 4")
    const at = boxes.map((x) => { const m = (x.getAttribute('aria-label') || '').match(/^answer (\d+) of (\d+)$/); return m && +m[2] === n ? m[1] - 1 : -1; });
    if (n > 1 && at.every((x) => x >= 0) && at.some((x, j) => x !== j)) {
        const w = wantsOf(api, at.map((x, j) => boxes[at.indexOf(j)]));
        return w && at.map((x) => w[x]);
    }
    if (!n || isMultiSelect(api.qd)) return null;
    const keys = keysOf(api.q);
    if (keys && keys.length === n) return keys;
    if (n === 1) return [ans];
    if (boxes.every((x) => x.matches('.mq-qt-digit')) || (/^\d+$/.test(ans) && boxes.every((x) => x.maxLength === 1 || x.maxLength === 2))) {
        const pad = n - ans.length;
        return pad < 0 ? null : boxes.map((x, j) => (j >= pad ? ans.charAt(j - pad) : ''));
    }
    const sets = [ans.split(/\s*,\s+/), ans.split(/\s*[,;]\s*/), ans.match(/\d[\d,]*(?:\.\d+)?/g) || []];
    return sets.find((x) => x.length === n) || null;
}

/** Write the right answer into the boxes, or press its choice; false when this kind is told in words only. */
function fill(api, ans) {
    const a = api.answers(), want = wantsOf(api, a);
    if (want) {
        a.forEach((x, j) => { x.value = want[j]; say(x, ['input', 'change']); });
        if (api.right()) return true;
        a.forEach((x) => { x.value = ''; say(x, ['input', 'change']); });
    }
    const ids = isMultiSelect(api.qd) ? ans.split(',').map((s) => s.trim()) : null;
    const btns = [...api.el.querySelectorAll('button, [role="button"], [role="checkbox"], [data-mq-tick], .msc-opt')].filter((b) => b.getClientRects().length);
    for (const b of btns) {
        const t = b.textContent.trim().toLowerCase(), v = String(b.dataset.value || b.dataset.sign || '').toLowerCase();
        if (ids ? !ids.includes(b.dataset.id) : t !== ans.toLowerCase() && v !== ans.toLowerCase()) continue;
        b.click();
        if (!ids && api.right()) return true;
    }
    return api.right();
}
