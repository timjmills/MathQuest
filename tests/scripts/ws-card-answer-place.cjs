// The answer place on the practice card: its width, its marks, its words and its number pad.
//
//   node tests/scripts/ws-card-answer-place.cjs              # everything (~1 min)
//   node tests/scripts/ws-card-answer-place.cjs --only width # width | marks | words | pad
//   node tests/scripts/ws-card-answer-place.cjs --all        # width: every live skill, not the sample (~3 min)
//
// WIDTH  (SL-2) the one typed answer place of a skill is as wide for its shortest answer as for its longest.
// MARKS  after a wrong Check each red box's cross is seen whole: nothing is drawn over it.
// WORDS  after a wrong Check of boxes that check themselves the card says so in words, until the pupil types on.
// PAD    the on-screen number pad keeps every digit under overlapping thumbs, a resting hand and a sliding finger, and
//        writes one digit for one tap, one click and one key press.
// Ends `ws-card-answer-place: OK` or `FAIL` (exit 1).
const { open } = require('../lib/ws-harness.cjs');
const arg = (k) => { const i = process.argv.indexOf('--' + k); return i > -1 ? process.argv[i + 1] : ''; };
const ONLY = arg('only'), ALL = process.argv.includes('--all');
const on = (k) => !ONLY || ONLY === k;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const WIDTH = ['algebra:algebra_word_mixed_plain', 'algebra:tape_diagram', 'algebra:write_equation_story', 'fraction_operations:frac_word_mixed',
    'number_sense:nearest_10', 'number_sense:nearest_1000', 'placevalue:value', 'order_of_operations:paren_multi', 'measurement:length_metric',
    'conversions:p_to_d', 'graphs:bar_graph_how_many_more', 'addition:add_sub_10s', 'addition:comparison_word', 'subtraction:unknown_start_wp'];
const MARKS = ['subtraction:sub_100_mixed', 'subtraction:sub_1k_regroup', 'addition:add_100_regroup', 'multiplication:area_model_mult'];
const WORDS = ['multiplication:area_model_mult', 'patterns:count_by_step_up'];
const fails = [];
const bad = (k, m) => { fails.push(`${k}: ${m}`); console.log(`  FAIL ${k}: ${m}`); };

/** In the page: put one question on the practice card. */
function card(c, k, q) {
    Object.assign(window.state, { quizMode: false, mapMode: false, category: c, skill: k, gameMode: 'practice', isMixedMode: false, hasAnswered: false, questionHistory: [], currentQAttempts: 0, qCount: 1, score: 0, lastAnswerCorrect: false, currentQ: q });
    window.showView('gameView');
    window.renderQuestion();
}
async function widths(page) {
    const list = ALL ? await page.evaluate(() => Object.entries(window.SKILLS).flatMap(([c, l]) => l.filter((s) => s.v && !s.retired && !/_mixed$|_all$/.test(c) && !/mixed|_all$/.test(s.v)).map((s) => `${c}:${s.v}`))) : WIDTH;
    for (const id of list) {
        const [c, k] = id.split(':');
        const by = await page.evaluate(async (c, k, src) => {
            const draw = (0, eval)('(' + src + ')'), by = {};
            for (let seed = 101; seed < 125; seed++) {
                let q = null;
                try { q = window.generateQuestionFor({ category: c, skill: k, seed }); } catch (e) { /* ws-content-audit's job */ }
                if (!q || (q.options && q.options.length) || !/^(number|text)$/.test(q.answerType || 'number')) continue;
                const len = String(q.ans).length;
                if (by[len]) continue;
                draw(c, k, q);
                await new Promise((r) => setTimeout(r, 50));
                const e = document.getElementById('answerInput');
                if (e && e.getBoundingClientRect().width && e.classList.contains('mq-slot')) by[len] = [e.style.getPropertyValue('--mq-n'), Math.round(e.getBoundingClientRect().width), e.classList.contains('mq-slot--text')];
            }
            return by;
        }, c, k, card.toString());
        // (a worded answer's place is set smaller than a number's: each kind is compared with its own)
        for (const text of [false, true]) {
            const rows = Object.entries(by).filter(([, v]) => v[2] === text);
            if (new Set(rows.map(([, v]) => v[0])).size > 1) bad('WIDTH', `${id} sets its answer place by the answer: ${rows.map(([l, v]) => `${l} characters ${v[1]} px`).join(', ')}`);
        }
    }
    console.log(`width: ${list.length} skills`);
}
/** Type a wrong answer of the right length in every box, press Check, and read the marks and the words. */
async function wrong(page, id, vw) {
    const [c, k] = id.split(':');
    await page.setViewport({ width: vw, height: 1000, deviceScaleFactor: 1 });
    await page.evaluate((c, k, src) => (0, eval)('(' + src + ')')(c, k, window.generateQuestionFor({ category: c, skill: k, seed: 3 })), c, k, card.toString());
    await sleep(450);
    await page.evaluate(async () => {
        const q = window.state.currentQ, vis = (e) => e.getBoundingClientRect().width > 0;
        const col = [...document.querySelectorAll('#questionCard .column-answer-input')].filter(vis), d = String(q.ans).padStart(col.length, ' ');
        const wrongOf = (v) => (/\d/.test(v) ? String(v).replace(/\d$/, (x) => (+x + 1) % 10) : '1');
        const boxes = col.length ? col.map((e, i) => [e, wrongOf(d[i])])
            : [...document.querySelectorAll('#questionCard .area-model-input, #questionCard .area-model-total')].filter(vis).map((e) => [e, wrongOf(e.dataset.answer)])
                .concat([...document.querySelectorAll('#questionCard .gf-cell')].map((e) => [e, wrongOf(String(q.gridFill.cells.find((x) => x.row === +e.dataset.row && x.col === +e.dataset.col).value))]));
        for (const [e, v] of boxes) { e.focus(); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); await new Promise((r) => setTimeout(r, 20)); }
    });
    const b = await page.$('#qcCheckBtn.mq-show');
    if (!b) return bad('MARKS', `${id} ${vw}: no Check to press`);
    await b.click();
    await sleep(800);
    return page.evaluate(() => {
        const fb = document.getElementById('feedbackArea');
        const marks = [...document.querySelectorAll('.mq-live-badge[data-kind="bad"]')].map((m) => {
            const r = m.getBoundingClientRect();
            m.style.pointerEvents = 'auto';
            const seen = [[4, 4], [14, 4], [9, 9], [4, 14], [14, 14]].filter(([x, y]) => document.elementFromPoint(r.left + x, r.top + y) === m).length;
            m.style.pointerEvents = '';
            return seen;
        });
        return { marks, words: fb && getComputedStyle(fb).display !== 'none' ? fb.textContent.trim() : '' };
    });
}
async function pad(page) {
    await page.setViewport({ width: 820, height: 1180, deviceScaleFactor: 1, hasTouch: true });
    await page.evaluate(async () => {
        const h = document.createElement('div');
        h.id = 'padTest'; h.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#fff;';
        h.innerHTML = '<p id="palm" style="height:120px">How many?</p><div></div>';
        document.body.appendChild(h);
        // (the app's own copy of the module: the import map adds its version)
        const m = await import(new URL('js/modules/widgets/numpad-input.js', document.baseURI).href);
        m.renderNumpadInput({ ans: 53, text: 'How many?' }, h.lastChild);
    });
    await sleep(300);
    const cdp = await page.createCDPSession();
    const spot = (s) => page.evaluate((x) => { const r = document.querySelector(x).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, s);
    const touch = async (type, pts) => { await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts }); await sleep(40); };
    const val = async (want, what) => {
        await sleep(80);
        const v = await page.evaluate(() => { const e = document.querySelector('#padTest .np-input'), v = e.value; e.value = ''; return v; });
        if (v !== want) bad('PAD', `${what} writes "${v}", not "${want}"`);
        await sleep(600);
    };
    const key = (d, id) => spot(`#padTest [data-key="${d}"]`).then((p) => ({ ...p, id }));
    const a = await key(5, 0), b = await key(3, 1), palm = { ...(await spot('#palm')), id: 0 };
    await touch('touchStart', [a]); await touch('touchStart', [a, b]); await touch('touchEnd', [b]); await touch('touchEnd', []);
    await val('53', 'overlapping taps on 5 and 3');
    await touch('touchStart', [palm]); await touch('touchStart', [palm, b]); await touch('touchEnd', [palm]); await touch('touchEnd', []);
    await val('3', 'a tap on 3 with a hand resting on the screen');
    await touch('touchStart', [b]); await touch('touchMove', [{ ...b, x: b.x + 10 }]); await touch('touchMove', [{ ...b, x: b.x + 20 }]); await touch('touchEnd', []);
    await val('3', 'a finger that slides on 3');
    await (await page.$('#padTest [data-key="3"]')).tap(); await sleep(40); await (await page.$('#padTest [data-key="3"]')).tap();
    await val('33', 'two taps on 3');
    await page.mouse.click(a.x, a.y);
    await val('5', 'a mouse click on 5');
    await page.focus('#padTest [data-key="5"]'); await page.keyboard.press('Enter');
    await val('5', 'Enter on the 5 key');
    console.log('pad: 6 ways to press');
}

(async () => {
    const app = await open({ seed: 1, viewport: { width: 1280, height: 900, deviceScaleFactor: 1 } });
    const { page } = app;
    try {
        if (on('width')) await widths(page);
        if (on('marks')) for (const id of MARKS) for (const vw of [1280, 820]) {
            const r = await wrong(page, id, vw);
            if (r && !r.marks.length) bad('MARKS', `${id} ${vw}: a wrong Check shows no cross`);
            if (r) r.marks.forEach((n, i) => { if (n < 5) bad('MARKS', `${id} ${vw}: cross ${i + 1} is part hidden (${n} of 5 points seen)`); });
        }
        if (on('words')) for (const id of WORDS) {
            const r = await wrong(page, id, 1280);
            if (r && !/not yet/i.test(r.words)) bad('WORDS', `${id}: a wrong Check says ${r.words ? `"${r.words}"` : 'nothing'}`);
        }
        if (on('pad')) await pad(page);
    } finally { await app.close(); }
    console.log(fails.length ? `ws-card-answer-place: FAIL (${fails.length})` : 'ws-card-answer-place: OK');
    process.exit(fails.length ? 1 : 0);
})().catch((e) => { console.error(e); console.log('ws-card-answer-place: FAIL'); process.exit(1); });
