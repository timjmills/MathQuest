#!/usr/bin/env node
// ws-range-answer-unit — the shared "any answer in this range is right" check (js/modules/range-answer.js) and every
// screen host that must ask it (lane numberline, 2027-01-01).
//
//   node tests/scripts/ws-range-answer-unit.mjs        last line `ws-range-answer-unit: OK | FAIL`
//
//   EDGES   both ends of the range are right, one past each end is wrong; commas and spaces do not matter
//   OFF     an item with no range, or a malformed one, is left to the host's own check (null)
//   DEAL    every estimate number_line_scales deals, at every "Numbers to", accepts exactly the answer ± one tenth of its line,
//           its key prints that range, its answer is inside it and its wrong answer outside it; no other task has a range
//   QUIZ    slotAnswerMatches (the quiz) gives the same verdict at both edges, from the stored question
//   HOSTS   answer-check.js, worksheet.js and screen-cell.js ask rangeVerdict (the source names it in each grader)
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const say = (s) => process.stdout.write(`${s}\n`);
const bad = []; let n = 0;
const eq = (name, got, want) => { n++; if (JSON.stringify(got) !== JSON.stringify(want)) bad.push(`${name}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`); };
const imp = (p) => import(pathToFileURL(join(ROOT, p)).href);

const { loadApp } = await import('./ws-card-rulings.mjs');
const app = await loadApp(ROOT);
const { rangeVerdict } = await imp('js/modules/range-answer.js');
const q = { ans: 70, acceptRange: [60, 80] };
for (const [v, want] of [['60', true], ['80', true], ['70', true], [60, true], ['59', false], ['81', false], ['', false], ['about 70', false]]) eq(`EDGES ${v}`, rangeVerdict(v, q), want);
const m = { ans: 7000000, acceptRange: [6000000, 8000000] };
eq('EDGES commas', [rangeVerdict('6,000,000', m), rangeVerdict('8 000 000', m), rangeVerdict('5,999,999', m), rangeVerdict('8,000,001', m)], [true, true, false, false]);
for (const x of [null, {}, { ans: 70 }, { ans: 70, acceptRange: [60] }, { ans: 70, acceptRange: ['60', '80'] }, { ans: 70, acceptRange: [80, 60] }]) eq(`OFF ${JSON.stringify(x)}`, rangeVerdict('70', x), null);

const kit = await imp('js/modules/sheet/index.js');
await imp('js/modules/print-generate.js');
const { slotAnswerMatches } = await imp('js/modules/screen-cell.js');
const { quizQuestionData } = await imp('js/modules/quiz-take.js');
const prov = kit.getProvider('number_sense', 'number_line_scales');
for (const band of [10, 20, 50, 100, 1000, 10000, 100000, 1000000, 10000000]) {
    for (const task of ['estimate', 'read', 'mark', 'missing']) {
        for (let i = 0; i < 24; i++) {
            const it = app.gq.generateQuestionFor({ category: 'number_sense', skill: 'number_line_scales', opts: { lineTask: [task], band }, seed: 400 + i, itemIndex: i % 12, itemCount: 12 });
            const p = it.cell.payload, r = it.acceptRange;
            if (task !== 'estimate') { eq(`DEAL ${task} ${band} has no range`, r === undefined, true); continue; }
            const tenth = (p.hi - p.lo) / 10;
            eq(`DEAL ${band} range`, r, [it.ans - tenth, it.ans + tenth]);
            eq(`DEAL ${band} key text`, it.printAnswer, `about ${it.ans.toLocaleString('en-US')}: ${r[0].toLocaleString('en-US')} to ${r[1].toLocaleString('en-US')} is right`);
            const w = Number(prov.wrongAnswer(it).value);
            eq(`DEAL ${band} wrong answer ${w} outside ${r}`, w < r[0] || w > r[1], true);
            const stored = JSON.parse(JSON.stringify(quizQuestionData(it)));
            eq(`QUIZ ${band} edges`, [r[0], r[1], r[0] - 1, r[1] + 1].map((v) => slotAnswerMatches(String(v), stored)), [true, true, false, false]);
        }
    }
}
const count = (f) => (readFileSync(join(ROOT, f), 'utf8').match(/rangeVerdict\(/g) || []).length;
eq('HOSTS practice card: check, type-in check, review', count('js/modules/answer-check.js') >= 6, true);
eq('HOSTS online worksheet: live and Check all', count('js/modules/worksheet.js') >= 3, true);
eq('HOSTS live green and the quiz', count('js/modules/screen-cell.js') >= 2, true);
for (const b of bad.slice(0, 12)) say(`  ${b}`);
say(`ws-range-answer-unit: ${bad.length ? `FAIL (${bad.length} of ${n})` : `OK (${n} checks)`}`);
process.exit(bad.length ? 1 : 0);
