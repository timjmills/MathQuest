// Progress saved: on the practice card, one answered question of every answer kind is saved to the skill's progress,
// right and wrong alike, exactly as today's practice row counts it.
//
//   node tests/scripts/ws-progress-saved.cjs                    # every kind, right and wrong
//   node tests/scripts/ws-progress-saved.cjs --kinds dual,coord-plot
//   node tests/scripts/ws-progress-saved.cjs --list             # the kinds and the skill each is tried on
//
// Each row deals one question of the kind, answers it as a pupil does (real typing and taps) and compares what was
// added to state.skillProgress with what was added to state.practiceLog. A kind that saves nothing, or saves a
// different count, is a finding. MIX: in a mix of skills the answer is saved under the question's own skill.
// QUEUE plays two skills from the pupil's queue and wants each answer under its own skill.
// It also fails when a skill deals an answer kind that has no row here. Ends `ws-progress-saved: OK` or `FAIL` (exit 1).
const fs = require('fs');
const path = require('path');
const { open } = require('../lib/ws-harness.cjs');

// The right-answer plan is ws-screen-answer's own (one place knows how each cell is answered).
const SA = fs.readFileSync(path.join(__dirname, 'ws-screen-answer.cjs'), 'utf8');
const PLAN = SA.slice(SA.indexOf('function PLAN('), SA.indexOf('\n}\n', SA.indexOf('function PLAN(')) + 2);

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > -1 ? process.argv[i + 1] : d; };
// kind: the skill it is tried on
const KINDS = {
    number: 'addition:add', text: 'comparing:compare_groups', choice: 'decimals:compare_decimal', symbol: 'fractions:compare',
    'multiple-choice': 'fractions:identify', 'fraction-input': 'fraction_operations:add_frac_like_nv',
    'ten-frame-build': 'composing:ten_frame_build', 'base10-build': 'composing:base10_build',
    'multi-select-check': 'composing:select_even_odd', 'compose-fraction-tiles': 'composing:compose_whole',
    'fact-family': 'addition:add_sub_fact_family', 'number-family': 'addition:number_families_add',
    'inline-blanks': 'placevalue:expand', 'area-model': 'multiplication:area_model_mult', 'box-division': 'division:box_division_easy',
    'interactive:ordering': 'decimals:order_decimals', 'shade-parts': 'fractions:shade_fraction', 'dnd-generic': 'fractions:order_fractions',
    'dual-fraction': 'fractions:mixed_improper_visual', 'number-line-place': 'fractions:graph_fractions', 'col-arith': 'decimals:add_decimal',
    'compose-shape-blocks': 'shapes_early:compose_hexagon', dual: 'area_perimeter:area_perimeter', 'hot-spot': 'angles_lines:symmetry',
    'place-symmetry-lines': 'angles_lines:place_symmetry_lines', 'image-hotspot': 'shapes_classify:hotspot_quads',
    'coord-plot': 'coordinates:coordinates_plot_q1', 'coord-input': 'coordinates:coordinates_read_q1', 'graph-builder': 'graphs:build_bar_graph',
    'grid-fill': 'patterns:count_by_step_up', 'number-line-extended': 'number_sense:place_on_number_line',
    'build-expr': 'algebra:build_expr_addsub', 'pv-build': 'placevalue:pv_disks_build', 'pv-digit-drag': 'placevalue:pv_digit_drag',
    'factor-pairs': 'number_theory:factors_identify', 'tchart-cells': 'number_theory:factor_tchart_easy',
    'factor-links': 'number_theory:factor_links_easy', 'multi-select': 'number_theory:multiples',
    'divisibility-sort': 'number_theory:divisibility_sort', 'vocab-match': 'all_mixed:grade_k_mixed',
};
// Kinds a pupil cannot hand in wrong: Submit opens only on a right model, or the boxes
// (a word match: the pair) finish by themselves once right.
const NO_WRONG = ['compose-fraction-tiles', 'compose-shape-blocks', 'box-division', 'grid-fill', 'factor-links', 'tchart-cells', 'col-arith', 'vocab-match'];
const only = (arg('kinds', '') || '').split(',').filter(Boolean);
if (process.argv.includes('--list')) { for (const [k, s] of Object.entries(KINDS)) console.log(k.padEnd(24), s); process.exit(0); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** In the page: deal one question of the kind and draw it on the practice card. */
function deal(c, k, kind, mix) {
    const st = window.state;
    let q = null;
    for (let seed = 1; seed < 400; seed++) {
        const t = window.generateQuestionFor({ category: c, skill: k, seed });
        if ((t.answerType || 'number') + (t.interactiveType ? ':' + t.interactiveType : '') === kind) { q = t; break; }
    }
    if (!q) return 'no question of this kind';
    if (mix) q.skillId = k;
    Object.assign(st, { quizMode: false, mapMode: false, category: mix ? 'all_mixed' : c, skill: mix ? 'custom_mixed' : k, gameMode: 'practice', isMixedMode: !!mix, hasAnswered: false, skillProgress: {}, practiceLog: {}, questionHistory: [], currentQAttempts: 0, qCount: 1, questionStartTime: Date.now(), currentQ: q });
    window.showView('gameView');
    window.renderQuestion();
    return '';
}
/** In the page: what has been saved since the deal. */
function saved() {
    const st = window.state, p = {}, l = {};
    for (const [k, v] of Object.entries(st.skillProgress)) p[k] = `${v.correct}/${v.total}`;
    for (const d of Object.values(st.practiceLog)) for (const [k, v] of Object.entries(d)) l[k] = `${v.c}/${v.c + v.w}`;
    return { p, l, score: st.score };
}
/** In the page: answer the question on the card, right or wrong, by taps and typing, then press its Check. */
async function answer(kind, right, press, planSrc) {
    const PLAN = (0, eval)('(' + planSrc + ')');
    const st = window.state, q = st.currentQ, card = document.getElementById('questionCard');
    const nap = (ms) => new Promise((r) => setTimeout(r, ms));
    const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
    const all = (s) => Array.from(card.querySelectorAll(s)).filter(vis);
    const ids = (s, list) => list.map((id) => card.querySelector(`${s}[data-id="${id}"]`));
    const tap = async (e) => { if (!e) throw new Error('nothing to tap'); if (e.click) e.click(); else e.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); await nap(25); };
    const type = async (e, v) => { e.focus(); e.value = String(v); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); await nap(25); };
    const other = (v) => (/\d$/.test(v) ? String(v).replace(/\d$/, (d) => (+d + 1) % 10) : 'zz');
    const fill = async (els, vals) => { for (let i = 0; i < els.length; i++) await type(els[i], right || i ? vals[i] : other(vals[i])); };
    const A = (s) => all(s).map((e) => [e, e.dataset.answer]);
    const own = {
        'compose-fraction-tiles': async () => { let need = q.targetNum / q.targetDen; for (const t of all('.cft-tile')) { const v = t.dataset.n / t.dataset.d; if (v <= need + 1e-9) { await tap(t); await tap(card.querySelector('[data-role="target"]')); need -= v; } } },
        'compose-shape-blocks': async () => { const t = all('.csb-tile'); for (let i = 0; i < q.snapPoints.length; i++) { const p = q.snapPoints[i]; await tap(t.find((e) => e.dataset.shape === p.shape && !e.classList.contains('csb-tile-placed'))); await tap(card.querySelector(`.csb-snap[data-snap="${p.id}"]`)); } },
        'box-division': async () => fill(A('.bx-roof, .bx-sub, .bx-rem').map((x) => x[0]), A('.bx-roof, .bx-sub, .bx-rem').map((x) => x[1])),
        'area-model': async () => fill(A('.area-model-input, .area-model-total').map((x) => x[0]), A('.area-model-input, .area-model-total').map((x) => x[1])),
        'number-family': async () => fill(all('.number-family-input'), all('.number-family-input').map((e) => e.dataset.answer)),
        'fact-family': async () => fill(all('.fact-family-input, .number-family-input'), all('.fact-family-input, .number-family-input').map((e) => e.dataset.answer)),
        'factor-links': async () => fill(all('.links-input'), all('.links-input').map((e) => e.dataset.answer)),
        'factor-pairs': async () => fill(all('.fp-input'), all('.fp-input').map((e) => e.dataset.answer)),
        'grid-fill': async () => { const g = all('.gf-cell'); await fill(g, g.map((e) => q.gridFill.cells.find((c) => c.row === +e.dataset.row && c.col === +e.dataset.col).value)); },
        'tchart-cells': async () => { const pairs = q.numberTheoryData.factorPairs; for (let i = 0; i < pairs.length; i++) for (const [side, k] of [['left', 0], ['right', 1]]) await type(card.querySelector(`.tc-input[data-row="${i}"][data-side="${side}"]`), right ? pairs[i][k] : 7); },
        'interactive:ordering': async () => { const v = right ? q.sortedNumbers : q.sortedNumbers.slice().reverse(); await fillAll(all('.order-input-box'), v); },
        'dnd-generic': async () => { const order = right ? q.ans : q.ans.slice().reverse(); for (let i = 0; i < order.length; i++) { await tap(card.querySelector(`.dnd-tile[data-id="${order[i]}"]`)); await tap(card.querySelector(`.dnd-slot[data-slot="${i}"]`)); } },
        'dual-fraction': async () => fill([card.querySelector('#mixedInput'), card.querySelector('#improperInput')], [q.dualFractionAnswers.mixed, q.dualFractionAnswers.improper]),
        dual: async () => fill(all('#perimeterInput, #areaInput'), all('#perimeterInput, #areaInput').map((e) => (/area/i.test(e.id) ? q.dualAnswers.area : q.dualAnswers.perimeter))),
        'number-line-place': async () => tap(card.querySelector(`.fnl-tick-target[data-tick="${right ? q.nlpCorrectTick : 0}"]`)),
        'col-arith': async () => { const d = String(q.ans.toFixed(q.decimalPlaces)).replace('.', ''), b = all('.ca-answer-input'); await fill(b.slice(-d.length), d.split('')); },
        'hot-spot': async () => { const bad = q.hotSpots.map((h) => h.id).filter((i) => !q.ans.includes(i)); for (const e of ids('.hs-region', right ? q.ans : bad.slice(0, 1))) await tap(e); },
        'place-symmetry-lines': async () => { const bad = q.candidateAngles.filter((a) => !q.ans.includes(a)); for (const a of right ? q.ans : bad.slice(0, q.ans.length)) await tap(card.querySelector(`.psl-cand[data-angle="${a}"]`)); },
        'image-hotspot': async () => { for (const e of right ? ids('.hot', q.ans) : ids('.hot', q.ans.slice(0, 1))) await tap(e); },
        'multi-select-check': async () => { for (const e of ids('.msc-opt', right ? q.ans : q.ans.slice(0, 1))) await tap(e); if (!right && q.ans.length === 1) await tap(all('.msc-opt').find((e) => !q.ans.includes(e.dataset.id))); },
        'multi-select': async () => { for (const e of all('.multiple-item').filter((x) => x.dataset.multiple === String(right))) { await tap(e); if (!right) break; } },
        'graph-builder': async () => { for (let i = 0; i < q.targetData.length; i++) for (let j = 0; j < q.targetData[i].value; j++) { await tap(card.querySelector(`.gb-plus[data-cat-idx="${i}"]`)); if (!right) return; } },
        'build-expr': async () => { const t = right ? q.targetExpression : q.targetExpression.slice().reverse(); for (let i = 0; i < t.length; i++) { await tap(all('.be-tile').find((e) => e.dataset.token === t[i] && !e.closest('.be-slot'))); await tap(card.querySelector(`.be-slot[data-slot="${i}"]`)); } },
        'fraction-input': async () => { await fill(all('#fiNum, #fiDen'), String(q.ans).split('/')); },
        'pv-digit-drag': async () => { const d = String(q.ans).split(''); await fill(all('.mq-cellslot'), d); },
        'divisibility-sort': async () => { const d = q.divisibilitySortData.divisor; for (const e of all('.div-sort-number')) { window.moveNumberToBox(e, (e.dataset.num % d === 0) === right ? 'yes' : 'no', d); await nap(25); } },
        'vocab-match': async () => { const l = q.vocabPairs.map((p) => p.id), r = right ? l : l.slice(1).concat(l[0]); for (let i = 0; i < l.length; i++) { await tap(card.querySelector(`.vmh-right[data-id="${r[i]}"]`)); await tap(card.querySelector(`.vmh-left[data-id="${l[i]}"]`)); } },
        'number-line-extended': async () => { const s = card.querySelector('.nle-svg') || card.querySelector('#visualAid svg'), r = s.getBoundingClientRect(), x = Array.from(s.querySelectorAll('line')).map((l) => l.getBoundingClientRect().left).sort((a, b) => a - b), v = right ? q.ans : q.ans === q.rangeMin ? q.rangeMax : q.rangeMin; s.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: x[0] + (x[x.length - 1] - x[0]) * (v - q.rangeMin) / (q.rangeMax - q.rangeMin), clientY: r.top + r.height / 2 })); },
    };
    async function fillAll(els, vals) { for (let i = 0; i < els.length; i++) await type(els[i], vals[i]); }
    try {
        if (own[kind]) await own[kind]();
        else {
            const r = PLAN('#questionPaper', { host: 'card' });
            if (r.error) return r.error;
            const steps = r.plan.filter((s) => s.check !== 'nl' && s.check !== 'work');
            const choices = all('.answer-btn, .mq-signtile, .mq-tickrow');
            if (!right && steps.length === 1 && steps[0].type === 'click' && choices.length > 1) await tap(choices.find((e) => e.dataset.sa !== steps[0].sa));
            else for (let i = 0; i < steps.length; i++) {
                const e = card.querySelector(`[data-sa="${steps[i].sa}"]`) || document.querySelector(`[data-sa="${steps[i].sa}"]`);
                if (steps[i].type === 'text') await type(e, right || i ? steps[i].value : other(steps[i].value));
                else if (right || i) await tap(e);              // (wrong: the first tap is left out)
            }
        }
    } catch (e) { return String(e.message || e); }
    await nap(right && !press ? 650 : 60);
    const logged = () => Object.keys(st.practiceLog).length || Object.keys(st.skillProgress).length;
    if (!logged() && !st.hasAnswered) {
        const b = ['#checkOrderBtn', '#checkPlacementBtn', '#checkDualFracBtn', '#imgHotspotSubmitBtn', '#tcSubmitBtn', '.fp-submit-btn', '.ms-submit-btn', '.dual-check-btn', '#qcCheckBtn.mq-show'].map((s) => card.querySelector(s) || document.querySelector(s)).find((e) => e && vis(e)) || all('[class*="-submit"]')[0];
        if (b) b.click();
    }
    await nap(600);
    return '';
}

(async () => {
    const app = await open({ seed: 1, viewport: { width: 1280, height: 900, deviceScaleFactor: 1 } });
    const { page } = app;
    const fails = [];
    const cnt = (o) => Object.values(o).reduce(([c, t], v) => { const [a, b] = v.split('/').map(Number); return [c + a, t + b]; }, [0, 0]);
    const rows = Object.entries(KINDS).filter(([k]) => !only.length || only.includes(k));
    for (const [kind, ref] of rows) {
        const [c, k] = ref.split(':'), line = [];
        for (const way of ['right', 'wrong', 'mix']) {
            if (way === 'wrong' && NO_WRONG.includes(kind)) { line.push('wrong -'); continue; }
            await page.reload({ waitUntil: 'domcontentloaded' });
            await page.waitForFunction(() => typeof window.generateQuestionFor === 'function' && !!window.state && typeof window.renderQuestion === 'function', { timeout: 30000 });
            const e = await page.evaluate(deal, c, k, kind, way === 'mix') || (await sleep(450), await page.evaluate(answer, kind, way !== 'wrong', way === 'mix', PLAN));
            const s = await page.evaluate(saved);
            const [pc, pt] = cnt(s.p), [lc, lt] = cnt(s.l);
            let why = e;
            if (!why && !pt) why = lt ? 'progress not saved' : 'nothing saved';
            if (!why && (pc !== lc || pt !== lt)) why = `progress ${pc}/${pt}, practice row ${lc}/${lt}`;
            if (!why && way !== 'wrong' && !pc) why = 'the right answer was not saved as right';
            if (!why && way === 'wrong' && pc === pt) why = 'the wrong answer was not saved as wrong';
            if (!why && way === 'mix' && !s.p[k]) why = `saved under ${Object.keys(s.p)}`;
            line.push(`${way} ${why ? 'FAIL (' + why + ')' : 'ok'}`);
            if (why) fails.push(`${kind} ${way}: ${why}`);
        }
        console.log(`${kind.padEnd(24)} ${ref.padEnd(40)} ${line.join(' | ')}`);
    }
    // QUEUE: a pupil plays two skills from the queue; every answer lands under its own skill, none under the mix.
    if (!only.length || only.includes('queue')) {
        await page.reload({ waitUntil: 'domcontentloaded' });
        await page.waitForFunction(() => typeof window.startGame === 'function' && !!window.state && !!window.UnifiedSkills, { timeout: 30000 });
        const r = await page.evaluate(async () => {
            const st = window.state, nap = (ms) => new Promise((f) => setTimeout(f, ms)), want = {};
            st.skillProgress = {}; st.practiceLog = {};
            window.skillQueue.splice(0, window.skillQueue.length, { categoryId: 'addition', skillId: 'add' }, { categoryId: 'subtraction', skillId: 'subtract' });
            window.playSelectedSkills('practice');
            await nap(700);
            const mix = st.skill;
            for (let i = 0; i < 6; i++) {
                const id = st.currentQ.skillId;
                want[id] = (want[id] || 0) + 1;
                window.checkAnswer(String(st.currentQ.ans));
                window.nextQuestion();
                await nap(250);
            }
            return { mix, want, got: Object.fromEntries(Object.entries(st.skillProgress).map(([k, v]) => [k, v.total])) };
        });
        const same = r.mix === 'custom_mixed' && JSON.stringify(Object.entries(r.want).sort()) === JSON.stringify(Object.entries(r.got).sort());
        console.log(`${'queue'.padEnd(24)} ${'addition:add, subtraction:subtract'.padEnd(40)} ${same ? 'ok' : 'FAIL'} ${JSON.stringify(r)}`);
        if (!same) fails.push(`queue: saved ${JSON.stringify(r.got)}, answered ${JSON.stringify(r.want)}`);
    }
    if (!only.length) {
        const live = await page.evaluate(() => {
            const out = {};
            for (const [c, l] of Object.entries(window.SKILLS)) for (const s of l) {
                if (!s.v || s.retired) continue;
                for (let i = 1; i < 4; i++) { try { const q = window.generateQuestionFor({ category: c, skill: s.v, seed: i }); out[(q.answerType || 'number') + (q.interactiveType ? ':' + q.interactiveType : '')] = `${c}:${s.v}`; } catch (e) { /* ws-content-audit's job */ } }
            }
            return out;
        });
        for (const [k, s] of Object.entries(live)) if (!KINDS[k]) fails.push(`${s} deals the answer kind "${k}", which has no row in this check`);
    }
    await app.close();
    console.log(fails.length ? `\n${fails.join('\n')}\nws-progress-saved: FAIL (${fails.length})` : 'ws-progress-saved: OK');
    process.exit(fails.length ? 1 : 0);
})().catch((e) => { console.error(e); console.log('ws-progress-saved: FAIL'); process.exit(1); });
