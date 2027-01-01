#!/usr/bin/env node
// ws-psc-review — the Pre-skill Check + Quick review checks (card design/cards/psc-review/PSC_REVIEW_CARD.md, signed by the
// lead 2026-11-20). Check first: each FAILS on master (no Quick review band yet); next week's build makes them PASS.
//
//   node tests/scripts/ws-psc-review.mjs                       # fixtures: add_facts M / L, div_facts M / L, mult_facts M / L, sub_wp_20 L
//   node tests/scripts/ws-psc-review.mjs --skills a:b,c:d --sizes M,L --seed 7
//   node tests/scripts/ws-psc-review.mjs --self-test            # the pure judges on planted plans, no browser
//   node tests/scripts/ws-psc-review.mjs --only PSC-SCORES      # judge only these rules (comma list)
//
// THE CONTRACT the build supplies (what these checks read):
//   plan.meta.review   [{skill: 'cat:id', domain: 'CC'|'OA'|'NBT'|'NF'|'MD-m'|'MD-d'|'G', n}] - the review items, in page order
//   plan.meta.checkFor / the request skill, and plan.meta.prereqs (['cat:id']) - the lesson skill and its prerequisites
//   pupil page: a band whose instruction reads "Quick review. Solve each one." and two scores, "Check __/n" and "Review __/m"
//   key page:   one [data-review-label] per review answer, its text "<Domain> · <skill label>"
//
// PSC-REVIEW-DOMAINS (fixture page with room left under the check):
//   R1 a "Quick review" band exists; R2 its items rotate the grade's allowed domains, none repeated before every allowed domain
//   has appeared (K: no NF; NF from grade 3); R3 no item is the lesson skill or a prerequisite; R4 two builds, same seed, identical.
// PSC-SCORES: S1 "Check __/n" with n = the check items; S2 "Review __/m" with m = the review items (summed over the review
//   bands: page 1 of a two-page check may carry one, lead A24 item 1b); S3 the key labels every review item with its domain and skill.
// PSC-REVIEW-GRADE (lead A24 item 5): every review item's grade lies in the pupil's grade down to two grades below.
// KEYLABEL-CLEAR (lead A24 item 5): on the key, each review label's box does not intersect its cell's ink box (the union of the
//   cell's painted parts, the label and the number tab aside), measured in the DOM.
// (lf-roles critic qreview r1, 2026-11-21 - each check first:)
// KEYLABEL-GREY: every [data-review-label] prints in the one grey (its computed colour is the --ws-grey token) and is not a key
//   answer (no [data-ws-key-ans] on it or an ancestor: the key ink's !important rule would paint it orange).
// KEYLABEL-WORDS: a label is ONE line and no word of it spans two line boxes (Range rects; "Operat/ions" in a side column).
// REVIEW-TAG-ID: each label's skill text is the label of THAT category + skill in SKILLS (fractions:identify was tagged
//   "Name the Place", placevalue:identify's label); a short tag is the domain name alone.
// REVIEW-INSTR: a review cell whose response is a choice / check / yes-no / shade / draw / circle slot prints its own verb
//   prompt ([data-review-prompt], a print verb first or a question) - "Quick review. Solve each one." does not say what to do.
// PSC-REVIEW-ORDER: every review item's number is after every check item's number (a review band on page 1 of a two-page
//   check was numbered 9-10 with the check's 11-16 on page 2).
// (lf-roles critic qreview r2, 2026-12-31 - each check first:)
// REVIEW-BANK: a review story cell prints no word bank holding a word the story never says ("boxes · days" beside a story of beads).
// REVIEW-GIVEAWAY: a "how many tens" review cell never asks for ONE ("One rod is one ten." over one rod says the answer; "1 tens").
// REVIEW-FORM: over every skill the band can deal, the prompt says what THIS item asks (one way to answer, the part / time / order asked for).
// REVIEW-REPEAT: no two items of one band are built on the same three numbers.
// REVIEW-PLURAL: a prompt that says "numbers" / "each number" has two or more answers to write ("Write the missing numbers." over one box).
// REVIEW-PROMPT-TOP: the prompts of one review row start at one height (within 1 mm).
// REVIEW-VARIES (critic qreview r3): over 8 seeds a review skill's answer changes. The band deals ONE item a skill, and a generator puts
//   its edge case at a page's first place, so Time to the Hour printed 12:00 on every sheet. Read on every candidate (meta.reviewFit.cands).
// PSC-FOOT-SKILLS: the teacher footer names no more skills than the page prints.
// KEYLABEL-FOOT: every key label stands in its cell's foot, one place on the whole key.
// PSC-TITLE-FIT (2027-01-01): the title stays inside the live width and prints on exactly the lines the plan reserved for it. A check
//   guessed the lines from the letter count: titles that print on one line gave up 6 mm, and some the Quick review with it.
// The R1 exemption: a page may stay without a band only while it is under 30 % white AND no whole row can be drawn (meta.reviewFit.rows).
import { createRequire } from 'module';
import path from 'path';
import { fileURLToPath } from 'url';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const arg = (k, d) => { const i = argv.indexOf(`--${k}`); return i > -1 ? argv[i + 1] : d; };

export const DOMAIN_ORDER = ['CC', 'OA', 'NBT', 'NF', 'MD-m', 'MD-d', 'G'];
/** The domains a grade allows (card: K has no Fractions; Fractions from grade 3; Counting & Cardinality is K only in CCSS but the
 *  card lists it for every grade as earlier-grade review). Pure. */
export const allowedDomains = (grade) => { const g = grade === 'K' ? 0 : Number(grade) || 0; return DOMAIN_ORDER.filter((d) => !(d === 'NF' && g < 3)); };
/** R2: the first repeat must come only after every allowed domain has appeared. Returns a reason or null. Pure. */
export function rotationBad(domains, allowed) {
    const seen = new Set();
    for (let i = 0; i < domains.length; i++) {
        const d = domains[i];
        if (!allowed.includes(d)) return `item ${i + 1} domain ${d} is not allowed at this grade`;
        if (seen.has(d) && seen.size < allowed.length) return `item ${i + 1} repeats ${d} before ${allowed.filter((a) => !seen.has(a)).join(', ')} appeared`;
        seen.add(d);
        if (seen.size === allowed.length) seen.clear();
    }
    return null;
}
/** The judges over one built page {plan, pupil, key, again}. Returns [{rule, msg}]. Pure. */
export function judge(b, own, grade) {
    const out = [];
    const F = (rule, msg) => out.push({ rule, msg });
    const rev = (b.plan && b.plan.meta && b.plan.meta.review) || null;
    const items = b.plan && b.plan.meta ? Number(b.plan.meta.items) || 0 : 0;
    // (the ruled cases, lead A24 item 4 and the card: a page whose room under the check is less than the shortest review cell +
    // the band's strip has no band - `reviewFit` {room, strip, cands: [{h4, h3, h2}]}; a check of more than one strip keeps its
    // per-prerequisite scores, so it prints no "Check __/n")
    const fitR = b.reviewFit || null;
    // (a review row is whole - at least two cells across - so the shortest row is the SECOND-shortest candidate at one column count)
    const shortest = fitR ? Math.min(Infinity, ...['h4', 'h3', 'h2'].map((k) => (fitR.cands || []).map((c) => c[k]).filter((h) => Number.isFinite(h)).sort((a, b) => a - b)[1]).filter((h) => Number.isFinite(h))) + 1 : Infinity;
    // (critic qreview r2 F3: or no whole row of cells the band may draw exists, on a page EB-PAGE accepts - under 30 % white)
    const noRow = !!fitR && fitR.rows === 0 && fitR.room < 0.3 * (Number(fitR.body) || 0);
    const noRoom = !(rev && rev.length) && !!fitR && (fitR.room - fitR.strip < shortest || noRow);
    const strips = (b.bands || []).filter((x) => !x.shared && x.instr && x.instr !== 'Quick review. Solve each one.').length;
    // PSC-FOOT-SKILLS (critic sizes r5): the teacher footer names the skills this page prints, never the review's whole candidate pool ("+53")
    const more = /<footer class="ws-foot"[^>]*><span>[^<·]* \+(\d+) ·/.exec(b.pupil || '');
    const printedSkills = new Set(((b.plan && b.plan.meta && b.plan.meta.prereqs) || []).concat((rev || []).map((r) => r.skill))).size;
    if (more && 3 + Number(more[1]) > printedSkills) F('PSC-FOOT-SKILLS', `the footer names ${3 + Number(more[1])} skills, the page prints ${printedSkills}`);
    if (noRoom) return out.concat(b.again !== b.pupil ? [{ rule: 'PSC-REVIEW-DOMAINS', msg: 'R4 two builds with the same seed differ' }] : []);
    if (!/Quick review\. Solve each one\./.test(b.pupil || '') || !Array.isArray(rev) || !rev.length) F('PSC-REVIEW-DOMAINS', `R1 no "Quick review" band (instruction "Quick review. Solve each one." and plan.meta.review) on a page with room left under the check${fitR ? ` (room ${fitR.room} mm, strip ${fitR.strip}, shortest cell ${shortest.toFixed(1)} mm)` : ''}`);
    else {
        const why = rotationBad(rev.map((r) => r.domain), allowedDomains(grade));
        if (why) F('PSC-REVIEW-DOMAINS', `R2 ${why}`);
        const bad = rev.filter((r) => own.includes(r.skill));
        if (bad.length) F('PSC-REVIEW-DOMAINS', `R3 review item(s) from the lesson skill or a prerequisite: ${bad.map((r) => r.skill).join(', ')}`);
    }
    if (b.again !== b.pupil) F('PSC-REVIEW-DOMAINS', 'R4 two builds with the same seed differ');
    const ck = /Check\s*__\s*\/\s*(\d+)/.exec(b.pupil || '');
    if (!ck && strips <= 1) F('PSC-SCORES', 'S1 no "Check __/n" score on the page');
    else if (ck && rev && Number(ck[1]) !== items) F('PSC-SCORES', `S1 "Check __/${ck[1]}" but the check has ${items} items`);
    // (lead A24 item 1b: page 1 of a two-page check may carry a review band too - each band scores its own items; they sum to m)
    const rss = [...(b.pupil || '').matchAll(/Review\s*__\s*\/\s*(\d+)/g)].map((x) => Number(x[1]));
    const m = rev ? rev.reduce((t, r) => t + (Number(r.n) || 1), 0) : 0;
    const rsum = rss.reduce((t, x) => t + x, 0);
    if (!rss.length) F('PSC-SCORES', 'S2 no "Review __/m" score on the page');
    else if (rsum !== m) F('PSC-SCORES', `S2 "Review __/${rss.join(' + ')}" but the review has ${m} items`);
    // (a label too long for its one line prints the domain alone - critic qreview r1, lead A32-2; REVIEW-TAG-ID checks its words)
    const labels = ((b.key || '').match(/data-review-label[^>]*>[^<]+</g) || []).length;
    if (!rev || labels < rev.length) F('PSC-SCORES', `S3 the key labels ${labels} of ${rev ? rev.length : 0} review answers with "<domain> · <skill>"`);
    return out;
}

/** PSC-TITLE-FIT: `t` {text, lines, wMm, liveMm} as drawn, `reserved` the plan's title lines. Returns [{rule, msg}]. Pure. */
export function titleFitBad(t, reserved) {
    if (!t) return [{ rule: 'PSC-TITLE-FIT', msg: 'no title was read on the page' }];
    const out = [];
    if (t.wMm > t.liveMm + 0.5) out.push({ rule: 'PSC-TITLE-FIT', msg: `the title "${t.text}" is ${t.wMm.toFixed(1)} mm wide, the page holds ${t.liveMm.toFixed(1)} mm` });
    if (t.lines !== reserved) out.push({ rule: 'PSC-TITLE-FIT', msg: `the title "${t.text}" prints on ${t.lines} line(s), the plan reserved ${reserved}` });
    return out;
}
/** The first page's title as drawn: its words' line boxes (runs in the browser). */
function measureTitle() {
    const el = document.querySelector('.ws-page .ws-title');
    if (!el) return null;
    const mm = 96 / 25.4, r = document.createRange();
    r.selectNodeContents(el);
    const rects = [...r.getClientRects()].filter((q) => q.width > 1);
    const tops = [];
    for (const q of rects) if (!tops.some((y) => Math.abs(y - q.top) < 4)) tops.push(q.top);
    return { text: el.textContent.trim(), lines: tops.length, wMm: (Math.max(...rects.map((q) => q.right)) - Math.min(...rects.map((q) => q.left))) / mm, liveMm: el.closest('.ws-head').getBoundingClientRect().width / mm };
}

/** KEYLABEL-CLEAR (lead A24 item 5, 2026-11-21): on every review answer in the key, the grey "<domain> · <skill>" label box
 *  ([data-review-label]) does not intersect the cell's INK box - the union of the cell's painted parts (text, SVG shapes,
 *  pictures, stroked boxes and answer slots), the label and the number tab aside. `cells` [{n, label: {l,t,r,b}, ink: {l,t,r,b}
 *  | null}] in mm. Returns [{rule, msg}]. Pure. */
export function keyLabelBad(cells, where = '') {
    const out = [];
    for (const c of cells) {
        if (!c.ink || !c.label) continue;
        const dx = Math.min(c.label.r, c.ink.r) - Math.max(c.label.l, c.ink.l);
        const dy = Math.min(c.label.b, c.ink.b) - Math.max(c.label.t, c.ink.t);
        if (process.env.KL_DEBUG) console.log(`   dbg ${c.n} ${c.text} top ${(c.ink.t - (c.cell ? c.cell.t : 0)).toFixed(1)} bot ${((c.cell ? c.cell.b : 0) - c.ink.b).toFixed(1)} lab ${(c.label.b - c.label.t).toFixed(1)}x${(c.label.r - c.label.l).toFixed(1)} cellw ${c.cell ? (c.cell.r - c.cell.l).toFixed(1) : ""} inkw ${(c.ink.r - c.ink.l).toFixed(1)} inkL ${(c.ink.l - (c.cell ? c.cell.l : 0)).toFixed(1)} inkR ${((c.cell ? c.cell.r : 0) - c.ink.r).toFixed(1)} labL ${(c.label.l - (c.cell ? c.cell.l : 0)).toFixed(1)} labT ${(c.label.t - (c.cell ? c.cell.t : 0)).toFixed(1)} cellH ${c.cell ? (c.cell.b - c.cell.t).toFixed(1) : ""}`);
        if (dx > 0.05 && dy > 0.05) out.push({ rule: 'KEYLABEL-CLEAR', msg: `${where}review answer ${c.n}: the key label "${c.text || ''}" overlaps the cell's ink by ${dx.toFixed(1)} x ${dy.toFixed(1)} mm` });
        // (clear space is INSIDE the cell: a label running over the cell's border lands on its neighbour)
        if (c.cell && (c.label.l < c.cell.l - 0.05 || c.label.r > c.cell.r + 0.05 || c.label.t < c.cell.t - 0.05 || c.label.b > c.cell.b + 0.05)) out.push({ rule: 'KEYLABEL-CLEAR', msg: `${where}review answer ${c.n}: the key label "${c.text || ''}" runs outside its cell` });
    }
    return out;
}
/** In the key document: every [data-review-label] with its cell's ink box, in mm (runs in the browser). */
function measureKeyLabels() {
    const mm = 96 / 25.4;
    const box = (r) => ({ l: r.left / mm, t: r.top / mm, r: r.right / mm, b: r.bottom / mm });
    const out = [];
    for (const lab of document.querySelectorAll('[data-review-label]')) {
        const cell = lab.closest('[data-ws-cell]') || lab.closest('.ws-cell') || lab.parentElement;
        let ink = null;
        const add = (q) => { if (!q.width || !q.height) return; ink = ink ? { l: Math.min(ink.l, q.left), t: Math.min(ink.t, q.top), r: Math.max(ink.r, q.right), b: Math.max(ink.b, q.bottom) } : { l: q.left, t: q.top, r: q.right, b: q.bottom }; };
        const skip = (d) => d === lab || lab.contains(d) || d.closest('[data-review-label], [data-ws-label], .ws-letter, .ws-tab');
        for (const d of cell.querySelectorAll('*')) {
            if (skip(d)) continue;
            const st = getComputedStyle(d);
            if (st.display === 'none' || st.visibility === 'hidden' || parseFloat(st.opacity || '1') <= 0.05) continue;
            for (const nd of d.childNodes) if (nd.nodeType === 3 && nd.textContent.trim()) { const rg = document.createRange(); rg.selectNodeContents(nd); for (const q of rg.getClientRects()) add(q); }
            const svg = d.namespaceURI === 'http://www.w3.org/2000/svg';
            const tag = d.tagName.toLowerCase();
            const shape = svg && /^(path|rect|circle|ellipse|line|polyline|polygon|text|use|image)$/.test(tag);
            const pic = !svg && /^(img|canvas|input)$/.test(tag);
            const stroked = !svg && ['Top', 'Right', 'Bottom', 'Left'].some((s2) => parseFloat(st[`border${s2}Width`]) > 0 && st[`border${s2}Style`] !== 'none');
            if (shape || pic || stroked || d.hasAttribute('data-ws-slot')) add(d.getBoundingClientRect());
        }
        // (KEYLABEL-GREY: the grey token resolved to a colour on a probe; KEYLABEL-WORDS: the label's line boxes and any word
        // whose characters lie on two of them)
        const probe = document.createElement('span');
        probe.style.color = 'var(--ws-grey)';
        lab.parentElement.appendChild(probe);
        const grey = getComputedStyle(probe).color;
        probe.remove();
        const tops = new Set();
        const split = [];
        for (const nd of lab.childNodes) {
            if (nd.nodeType !== 3) continue;
            const txt = nd.textContent;
            const rg = document.createRange();
            rg.selectNodeContents(nd);
            for (const q of rg.getClientRects()) if (q.width > 0.5) tops.add(Math.round(q.top));
            const re = /\S+/g;
            let w;
            while ((w = re.exec(txt))) {
                const wr = document.createRange();
                wr.setStart(nd, w.index); wr.setEnd(nd, w.index + w[0].length);
                const wt = new Set([...wr.getClientRects()].filter((q) => q.width > 0.5).map((q) => Math.round(q.top)));
                if (wt.size > 1) split.push(w[0]);
            }
        }
        const pr = cell.querySelector('[data-review-prompt]');
        out.push({ promptT: pr ? pr.getBoundingClientRect().top / mm : NaN, cellT: cell.getBoundingClientRect().top / mm, text: lab.textContent.trim(), label: box(lab.getBoundingClientRect()), cell: box(cell.getBoundingClientRect()), ink: ink ? { l: ink.l / mm, t: ink.t / mm, r: ink.r / mm, b: ink.b / mm } : null,
            color: getComputedStyle(lab).color, grey, keyAns: !!lab.closest('[data-ws-key-ans]'), lines: tops.size, split });
    }
    return out.map((c, i) => Object.assign(c, { n: i + 1 }));
}

/** PSC-REVIEW-GRADE (lead A24 item 5, 2026-11-21): review items come only from the pupil's grade down to two grades below
 *  (a grade-3 page takes grades 1-3, never K counting). `items` [{skill, grade}], `grade` the pupil's. Returns [{rule, msg}]. Pure. */
export const gradeRank = (g) => (g === 'K' || g === 'k' || g === 0 ? 0 : /^\d$/.test(String(g)) ? Number(g) : null);
export function gradeWindowBad(items, grade, where = '') {
    const own = gradeRank(grade);
    if (own === null) return [];
    return (items || []).filter((x) => { const g = gradeRank(x.grade); return g === null || g < own - 2 || g > own; })
        .map((x) => ({ rule: 'PSC-REVIEW-GRADE', msg: `${where}review item ${x.skill} is grade ${x.grade || '?'}, outside the grade-${grade} window (grades ${Math.max(0, own - 2) || 'K'}-${grade})` }));
}


export const REVIEW_DOMAIN_NAMES = Object.freeze({ CC: 'Counting', OA: 'Operations', NBT: 'Base Ten', NF: 'Fractions', 'MD-m': 'Measurement', 'MD-d': 'Data', G: 'Geometry' });
/** KEYLABEL-GREY over measured labels [{text, color, grey, keyAns}]. Pure. */
export function keyLabelGreyBad(labels, where = '') {
    const out = [];
    for (const [i, l] of labels.entries()) {
        if (l.keyAns) out.push({ rule: 'KEYLABEL-GREY', msg: `${where}label ${i + 1} "${l.text}" is tagged a key answer ([data-ws-key-ans] on it or an ancestor)` });
        if (l.color !== l.grey) out.push({ rule: 'KEYLABEL-GREY', msg: `${where}label ${i + 1} "${l.text}" prints ${l.color}, not the grey ${l.grey}` });
    }
    return out;
}
/** KEYLABEL-WORDS over measured labels [{text, lines, split: [word]}]. Pure. */
export function keyLabelWordsBad(labels, where = '') {
    const out = [];
    for (const [i, l] of labels.entries()) {
        if (l.lines > 1) out.push({ rule: 'KEYLABEL-WORDS', msg: `${where}label ${i + 1} "${l.text}" prints on ${l.lines} lines (one line only)` });
        for (const w of l.split || []) out.push({ rule: 'KEYLABEL-WORDS', msg: `${where}label ${i + 1}: the word "${w}" breaks across two lines` });
    }
    return out;
}
/** REVIEW-TAG-ID: `review` [{skill, tag}], `labelOf(cat, id)` the SKILLS label, `printed` the labels' texts. Pure. */
export function tagIdBad(review, labelOf, printed = [], where = '') {
    const out = [];
    for (const [i, r] of (review || []).entries()) {
        const [c, id] = String(r.skill || '').split(':');
        const want = String(labelOf(c, id) || '').replace(/\s*\([^)]*\)/g, '').trim();
        const got = String(r.tag || '').split(' · ').slice(1).join(' · ').trim();
        if (got !== want) out.push({ rule: 'REVIEW-TAG-ID', msg: `${where}review item ${i + 1} ${r.skill} is tagged "${got}", its label is "${want}"` });
        const p = printed[i];
        const dom = String(r.tag || '').split(' · ')[0];
        if (p !== undefined && p !== r.tag && p !== dom) out.push({ rule: 'REVIEW-TAG-ID', msg: `${where}review item ${i + 1} prints "${p}", neither its tag "${r.tag}" nor its domain "${dom}"` });
    }
    return out;
}
export const PROMPT_VERBS = ['Look', 'Read', 'Say', 'Count', 'Circle', 'Underline', 'Box', 'Cross out', 'Trace', 'Write', 'Draw', 'Shade', 'Mark', 'Match', 'Measure', 'Use', 'Find', 'Fill in', 'Finish', 'Check', 'Fix', 'Think', 'Start', 'Put', 'Move', 'Add', 'Subtract', 'Multiply', 'Divide', 'Solve', 'Round', 'Compare', 'Estimate', 'Regroup', 'Bring down', 'Cut', 'Sort', 'Glue', 'Color', 'Tap', 'Type', 'Drag'];
// (a prompt names the task: one of its sentences starts with a print verb, or it asks a question - "Odd or even? Check one box.")
const verbPrompt = (t) => { const s = String(t || '').trim(); if (!s) return false; const sent = s.split(/(?<=[.?!])\s+/);
    return sent.some((x) => PROMPT_VERBS.some((v) => x.startsWith(`${v} `) || x.startsWith(`${v}.`)) || /\?$/.test(x)); };
/** REVIEW-INSTR over measured review cells [{n, choice: bool, prompt: string|null}]. Pure. */
export function reviewInstrBad(cells, where = '') {
    return cells.filter((c) => c.choice && !verbPrompt(c.prompt))
        .map((c) => ({ rule: 'REVIEW-INSTR', msg: `${where}review cell ${c.n} answers in a choice / check / shade / circle slot with ${c.prompt ? `the prompt "${c.prompt}" (no verb)` : 'no prompt of its own'}` }));
}
/** PSC-REVIEW-ORDER: check numbers and review numbers, as printed. Pure. */
export function reviewOrderBad(checkNs, reviewNs, where = '') {
    const top = Math.max(0, ...checkNs);
    const early = reviewNs.filter((x) => x <= top);
    return early.length ? [{ rule: 'PSC-REVIEW-ORDER', msg: `${where}review item(s) ${early.join(', ')} are numbered inside the check (its last item is ${top})` }] : [];
}
/** REVIEW-BANK / -GIVEAWAY / -PLURAL over review cells' own data [{n, prompt, lines, bank, tens, answers}]. Pure. */
export function reviewContentBad(cells, where = '') {
    const out = [];
    for (const c of cells || []) {
        const story = (c.lines || []).join(' ').toLowerCase();
        const stray = (c.bank || []).filter((w) => !new RegExp(`\\b${String(w).toLowerCase().replace(/s$/, '')}`).test(story));
        if (stray.length) out.push({ rule: 'REVIEW-BANK', msg: `${where}review item ${c.n}: the word bank prints "${stray.join('", "')}", never said in the story` });
        if (c.tens === 1) out.push({ rule: 'REVIEW-GIVEAWAY', msg: `${where}review item ${c.n}: one ten under "is one ten." gives the answer away and reads "1 tens"` });
        if (c.signs && !/\u2260/.test(c.plural || '')) out.push({ rule: 'REVIEW-INSTR', msg: `${where}review item ${c.n}: its answer is = or \u2260, its prompt "${c.plural || ''}" does not say so` });
        if (c.coins === 1) out.push({ rule: 'REVIEW-GIVEAWAY', msg: `${where}review item ${c.n}: "Count the coins" over one coin, its total printed on it` });
        if (/\b(?:numbers|each number)\b/i.test(c.plural || '') && c.answers === 1) out.push({ rule: 'REVIEW-PLURAL', msg: `${where}review item ${c.n}: "${c.plural}" with one answer` });
    }
    return out;
}
/**
 * REVIEW-FORM (critic qreview r4 F1, the class behind r2 F6 and r3's sign prompt: a skill has ONE library instruction, but deals several task
 * FORMS, and the band prints one item of it). The prompt says what THIS item asks, over [{skill, prompt, tpl, p (payload), shapes}]. Pure.
 */
export function reviewFormBad(items, where = '') {
    const out = []; const seen = new Set();
    for (const { skill, prompt: t0, tpl, p = {}, shapes = [] } of items || []) {
        const t = String(t0 || ''); const bad = (why) => { const k = `${skill}|${why}`; if (!seen.has(k)) { seen.add(k); out.push({ rule: 'REVIEW-FORM', msg: `${where}${skill}: "${t}" ${why}` }); } };
        const picks = shapes.some((x) => /choice|check|circle|ring/.test(x));
        if (/, or (?:circle|write|check|shade|mark|draw)\b/i.test(t)) bad('names two ways to answer, one item has one');
        else if (/\bCircle the (?:model|picture)/i.test(t) && !picks) bad('says circle, the item has nothing to choose');
        else if (picks && tpl === 'frac-model' && p.task === 'pick' && !/\bCircle\b/i.test(t)) bad('does not say to choose');
        if (/\bAnswer the questions\b/i.test(t) && p.question) bad('over one question');
        if (tpl === 'frac-model' && p.task === 'part' && !new RegExp(p.part === 'd' ? 'denominator' : 'numerator', 'i').test(t)) bad('does not name the part asked for');
        if (tpl === 'coins' && p.kind === 'order' && !/\bleast|order\b/i.test(t)) bad('over notes to put in order');
        if (tpl === 'coins' && p.kind === 'order' && (p.notes || []).length === 4 && !/\b4\b/.test(t)) bad('over four notes');
        if (tpl === 'timeline' && /\b(?:start|end) time\b/.test(t) && /^(?:later|earlier|start)$/.test(p.mode) && !t.includes(p.mode === 'later' ? 'end time' : 'start time')) bad(`over a "${p.mode}" line`);
        if (/= or \u2260/.test(t)) bad('can break before \u2260 and leave it alone on a line (join it with no-break spaces)');
    }
    return out;
}
/** The three numbers of an addition or multiplication fact an item is built on, as one key ('' when it is not one fact). Pure. */
export function factTriple(text, ans) {
    const n = [...new Set((`${text} ${ans}`.match(/\d+/g) || []).map(Number))].sort((x, y) => x - y);
    return n.length === 3 && (n[0] + n[1] === n[2] || n[0] * n[1] === n[2]) ? n.join(',') : '';
}
/** REVIEW-REPEAT (critic qreview r4 F2): no two items of one band are built on the same three numbers. Pure. */
export function reviewRepeatBad(cells, where = '') {
    const by = new Map();
    for (const c of cells || []) if (c.triple) (by.get(c.triple) || by.set(c.triple, []).get(c.triple)).push(c.n);
    return [...by].filter(([, a]) => a.length > 1).map(([k, a]) => ({ rule: 'REVIEW-REPEAT', msg: `${where}review items ${a.join(' and ')} use the same three numbers ${k}` }));
}
/** REVIEW-VARIES: `runs` [[{skill, ans}]], one list a seed. A skill dealt in 5 or more runs with one single answer is frozen. Pure. */
export function variesBad(runs, where = '') {
    const by = new Map();
    for (const r of runs) for (const c of r) { if (c.ans === undefined || c.ans === '') continue; (by.get(c.skill) || by.set(c.skill, []).get(c.skill)).push(`${c.ans}|${c.cell || ''}`); }
    return [...by].filter(([, a]) => a.length >= 5 && new Set(a).size === 1).map(([k, a]) => ({ rule: 'REVIEW-VARIES', msg: `${where}${k} deals the one item "${a[0].slice(0, 40)}" on all ${a.length} seeds` }));
}
/** REVIEW-PROMPT-TOP over measured cells [{n, cellT, promptT}] in mm: cells of one row share cellT. Pure. */
export function promptTopBad(cells, where = '') {
    const rows = new Map();
    for (const c of cells.filter((x) => Number.isFinite(x.promptT))) { const k = Math.round(c.cellT); (rows.get(k) || rows.set(k, []).get(k)).push(c); }
    return [...rows.values()].filter((r) => Math.max(...r.map((c) => c.promptT)) - Math.min(...r.map((c) => c.promptT)) > 1)
        .map((r) => ({ rule: 'REVIEW-PROMPT-TOP', msg: `${where}the prompts of review labels ${r.map((c) => c.n).join(', ')} start ${r.map((c) => (c.promptT - c.cellT).toFixed(1)).join(' / ')} mm under the cell top` }));
}
/** KEYLABEL-FOOT over measured labels [{n, label, cell}] in mm: the label's middle lies in the cell's last 8 mm. Pure. */
export function keyLabelFootBad(cells, where = '') {
    return cells.filter((c) => c.label && c.cell && c.cell.b - (c.label.t + c.label.b) / 2 > 8)
        .map((c) => ({ rule: 'KEYLABEL-FOOT', msg: `${where}review answer ${c.n}: the key label "${c.text || ''}" is not in the cell's foot` }));
}
function selfTest() {
    const ok = { plan: { meta: { items: 12, review: [{ skill: 'placevalue:identify', domain: 'NBT' }, { skill: 'geometry:x', domain: 'G' }] } },
        pupil: 'Quick review. Solve each one. Check __/12 Review __/2', key: '<i data-review-label>Base Ten · Place value<i data-review-label>Geometry · Shapes<', again: null };
    ok.again = ok.pupil;
    const t = [
        ['master-like page: R1 + S1 + S2 + S3 fail', judge({ plan: { meta: { items: 12 } }, pupil: '__/12', key: '', again: '__/12' }, [], 1).map((x) => x.msg.slice(0, 2)).join(), 'R1,S1,S2,S3'],
        ['a good page passes', judge(ok, ['addition:add_facts'], 1).length, 0],
        ['R3 own skill', judge(Object.assign({}, ok, { plan: { meta: { items: 12, review: [{ skill: 'addition:add_facts', domain: 'OA' }] } } }), ['addition:add_facts'], 1).some((x) => /^R3/.test(x.msg)), true],
        ['R4 differ', judge(Object.assign({}, ok, { again: 'x' }), [], 1).some((x) => /^R4/.test(x.msg)), true],
        ['R2 repeat before all', rotationBad(['OA', 'OA'], allowedDomains(1)) !== null, true],
        ['R2 full cycle then repeat OK', rotationBad(allowedDomains(1).concat(['OA']), allowedDomains(1)), null],
        ['R2 NF at K not allowed', /not allowed/.test(rotationBad(['NF'], allowedDomains('K')) || ''), true],
        // (KEYLABEL-CLEAR planted states: the label over the ink's top-right corner FAILS; above it, or beside it, passes)
        ['GRADE K item on a grade-3 page fails', gradeWindowBad([{ skill: 'counting:count_objects', grade: 'K' }], 3).length, 1],
        ['GRADE 1 item on a grade-3 page passes', gradeWindowBad([{ skill: 'addition:add_facts', grade: '1' }], 3).length, 0],
        ['GRADE K item on a grade-2 page passes', gradeWindowBad([{ skill: 'counting:count_objects', grade: 'K' }], 2).length, 0],
        ['GRADE above the pupil fails', gradeWindowBad([{ skill: 'x:y', grade: '4' }], 3).length, 1],
        ['KEYLABEL over the ink fails', keyLabelBad([{ n: 1, label: { l: 30, t: 1, r: 45, b: 4 }, ink: { l: 5, t: 3, r: 40, b: 40 } }]).length, 1],
        ['KEYLABEL above the ink passes', keyLabelBad([{ n: 1, label: { l: 30, t: 1, r: 45, b: 4 }, ink: { l: 5, t: 4.5, r: 40, b: 40 } }]).length, 0],
        ['KEYLABEL outside its cell fails', keyLabelBad([{ n: 1, label: { l: 30, t: 41, r: 52, b: 44 }, ink: { l: 5, t: 3, r: 40, b: 30 }, cell: { l: 0, t: 0, r: 46, b: 46 } }]).length, 1],
        ['S1 waived on a multi-strip check', judge(Object.assign({}, ok, { pupil: ok.pupil.replace('Check __/12 ', ''), again: ok.pupil.replace('Check __/12 ', ''), bands: [{ instr: 'Add.' }, { instr: 'Subtract.' }] }), [], 1).length, 0],
        ['S1 kept on a one-strip check', judge(Object.assign({}, ok, { pupil: ok.pupil.replace('Check __/12 ', ''), again: ok.pupil.replace('Check __/12 ', ''), bands: [{ instr: 'Add.' }, { instr: 'Add.', shared: true }] }), [], 1).length, 1],
        ['no room: no band is no fault', judge({ plan: { meta: { items: 8 } }, pupil: '__/8', key: '', again: '__/8', reviewFit: { room: 30, strip: 9, cands: [{ h4: null, h3: 30, h2: 15 }, { h2: 25 }] } }, [], 1).length, 0],
        ['room: no band is a fault', judge({ plan: { meta: { items: 8 } }, pupil: '__/8', key: '', again: '__/8', reviewFit: { room: 60, strip: 9, cands: [{ h4: null, h3: 30, h2: 25 }, { h2: 25 }] } }, [], 1).length > 0, true],
        ['GREY orange label fails', keyLabelGreyBad([{ text: 'a', color: 'rgb(194, 65, 12)', grey: 'rgb(102, 102, 102)', keyAns: true }]).length, 2],
        ['GREY grey label passes', keyLabelGreyBad([{ text: 'a', color: 'rgb(102, 102, 102)', grey: 'rgb(102, 102, 102)', keyAns: false }]).length, 0],
        ['WORDS split word fails', keyLabelWordsBad([{ text: 'Operat ions', lines: 2, split: ['Operations'] }]).length, 2],
        ['WORDS one line passes', keyLabelWordsBad([{ text: 'Base Ten', lines: 1, split: [] }]).length, 0],
        ['TAG-ID wrong category label fails', tagIdBad([{ skill: 'fractions:identify', tag: 'Fractions \u00b7 Name the Place' }], () => 'Identify Fractions').length, 1],
        ['TAG-ID own label passes, short tag printed', tagIdBad([{ skill: 'fractions:identify', tag: 'Fractions \u00b7 Identify Fractions' }], () => 'Identify Fractions (Visual)', ['Fractions']).length, 0],
        ['INSTR yes/no cell with no prompt fails', reviewInstrBad([{ n: 9, choice: true, prompt: null }]).length, 1],
        ['INSTR prompt with a verb passes', reviewInstrBad([{ n: 9, choice: true, prompt: 'Shade 1/3.' }, { n: 10, choice: true, prompt: 'Is it a fact family?' }, { n: 11, choice: false, prompt: null }]).length, 0],
        ['ORDER review inside the check fails', reviewOrderBad([1, 2, 11, 12], [9, 10]).length, 1],
        ['ORDER review after the check passes', reviewOrderBad([1, 2, 3], [4, 5]).length, 0],
        ['BANK filler words fail', reviewContentBad([{ n: 9, lines: ['Aya has 70 beads.'], bank: ['beads', 'boxes', 'days'] }]).length, 1],
        ['BANK story words pass', reviewContentBad([{ n: 9, lines: ['3 cats and 2 dogs.'], bank: ['cats', 'dogs'] }]).length, 0],
        ['GIVEAWAY one rod fails', reviewContentBad([{ n: 9, tens: 1 }, { n: 10, tens: 4 }]).length, 1],
        ['GIVEAWAY one coin fails', reviewContentBad([{ n: 9, coins: 1 }, { n: 10, coins: 3 }]).length, 1],
        ['VARIES one answer on every seed fails', variesBad(Array(6).fill([{ skill: 'a:b', ans: '12:00' }])).length, 1],
        ['VARIES two answers pass', variesBad([1, 2, 1, 1, 1, 1].map((x) => [{ skill: 'a:b', ans: x }])).length, 0],
        ['FORM two ways fails', reviewFormBad([{ skill: 'x', prompt: 'Write the fraction, or circle the model that shows it.', tpl: 'frac-model', p: { task: 'write' }, shapes: ['box'] }]).length, 1],
        ['FORM write passes', reviewFormBad([{ skill: 'x', prompt: 'Write the fraction.', tpl: 'frac-model', p: { task: 'write' }, shapes: ['box'] }, { skill: 'y', prompt: 'Circle the model that shows the fraction.', tpl: 'frac-model', p: { task: 'pick' }, shapes: ['choice'] }, { skill: 'z', prompt: 'Write the numerator.', tpl: 'frac-model', p: { task: 'part', part: 'n' }, shapes: ['box'] }]).length, 0],
        ['FORM earlier line, notes in order, one question fail', reviewFormBad([{ skill: 'a', prompt: 'Use the time line. Write the end time.', tpl: 'timeline', p: { mode: 'earlier' } }, { skill: 'b', prompt: 'Circle every coin worth the number. Write how many.', tpl: 'coins', p: { kind: 'order', notes: [1, 5, 10] } }, { skill: 'c', prompt: 'Use the graph. Answer the questions.', tpl: 'bar-graph', p: { question: 'How many?' } }]).length, 3],
        ['REPEAT one fact twice fails', reviewRepeatBad([{ n: 13, triple: factTriple('14, 4, 10', 'yes') }, { n: 14, triple: factTriple('10 + __ = 14', 4) }, { n: 15, triple: factTriple('7:15', '7:15') }]).length, 1],
        ['PLURAL one box fails', reviewContentBad([{ n: 9, plural: 'Write the missing numbers.', answers: 1 }, { n: 10, plural: 'Write the missing numbers.', answers: 2 }, { n: 11, plural: 'Mark the number on the line.', answers: 1 }]).length, 1],
        ['PROMPT-TOP uneven row fails', promptTopBad([{ n: 1, cellT: 10, promptT: 13 }, { n: 2, cellT: 10, promptT: 18 }]).length, 1],
        ['PROMPT-TOP two rows pass', promptTopBad([{ n: 1, cellT: 10, promptT: 13 }, { n: 2, cellT: 60, promptT: 63 }]).length, 0],
        ['KEYLABEL-FOOT top label fails', keyLabelFootBad([{ n: 1, label: { t: 1, b: 4 }, cell: { b: 50 } }, { n: 2, label: { t: 45, b: 49 }, cell: { b: 50 } }]).length, 1],
        ['title: one line, one reserved', titleFitBad({ text: 't', lines: 1, wMm: 150, liveMm: 186 }, 1).length, 0],
        ['title: one line, two reserved', titleFitBad({ text: 't', lines: 1, wMm: 180, liveMm: 186 }, 2).length, 1],
        ['title: past the page', titleFitBad({ text: 't', lines: 1, wMm: 233, liveMm: 186 }, 1).length, 1],
        ['no drawable row under 30 % white: no fault', judge({ plan: { meta: { items: 8 } }, pupil: '__/8', key: '', again: '__/8', reviewFit: { room: 60, body: 230, rows: 0, strip: 9, cands: [{ h2: 25 }, { h2: 25 }] } }, [], 1).length, 0],
        ['no drawable row over 30 % white: a fault', judge({ plan: { meta: { items: 8 } }, pupil: '__/8', key: '', again: '__/8', reviewFit: { room: 90, body: 230, rows: 0, strip: 9, cands: [{ h2: 25 }, { h2: 25 }] } }, [], 1).length > 0, true],
        ['KEYLABEL beside the ink passes', keyLabelBad([{ n: 1, label: { l: 41, t: 1, r: 45, b: 4 }, ink: { l: 5, t: 0, r: 40, b: 40 } }]).length, 0],
    ];
    const bad = t.filter(([, got, want]) => got !== want);
    for (const [n, got, want] of bad) console.log(`  FAIL ${n}: got ${got}, want ${want}`);
    console.log(`ws-psc-review self-test: ${bad.length ? `FAIL (${bad.length})` : `OK (${t.length})`}`);
    process.exit(bad.length ? 1 : 0);
}

async function main() {
    const H = require(path.join(__dirname, '..', 'lib', 'ws-harness.cjs'));
    const jobs = arg('skills', null)
        ? arg('skills').split(',').flatMap((k) => arg('sizes', 'M,L').split(',').map((size) => ({ k, size })))
        : [{ k: 'addition:add_facts', size: 'M' }, { k: 'addition:add_facts', size: 'L' }, { k: 'division:div_facts', size: 'M' },
            // (lead A24: the L fact pages the 3-column / side rule filled, and the grade-3 window)
            { k: 'division:div_facts', size: 'L' }, { k: 'multiplication:mult_facts', size: 'M' }, { k: 'multiplication:mult_facts', size: 'L' },
            // (critic qreview r1 PSC-REVIEW-ORDER: a two-page check whose page 1 takes review rows - lead A24 item 1b)
            { k: 'subtraction:sub_wp_20', size: 'L' },
            // (critic qreview r2: the filler bank, the one rod, the one-gap chart, and three pages with little room at L)
            { k: 'decimals:add_decimal', size: 'M', seed: 724556 }, { k: 'decimals:add_decimal', size: 'L' }, { k: 'subtraction:sub_facts', size: 'M' }, { k: 'subtraction:sub_facts', size: 'L', seed: 683953 },
            { k: 'conversions:f_to_d', size: 'L' }, { k: 'area_perimeter:perimeter_intro', size: 'L' }, { k: 'fractions:identify', size: 'L' },
            // (critic sizes r5: no review room, and items that name another skill id than their pool)
            { k: 'multiplication:area_model_4by1', size: 'M' },
            // (PSC-TITLE-FIT: a one-line title once counted as two, two real two-line titles, and two whose second line cost the review)
            { k: 'multiplication:mult_zeros', size: 'M' }, { k: 'division:div_2by1_long', size: 'M' }, { k: 'multiplication:area_model_4by1', size: 'L' }, { k: 'multiplication:mult_2by2_standard', size: 'M' },
            { k: 'division:div_facts_15', size: 'L' }, { k: 'composing:hundreds_chart_fill', size: 'L' }];
    // (--only R1,R2: the rules to judge - an older backtest row pins the rules it was written for)
    const only = arg('only', null) ? new Set(arg('only').split(',')) : null;
    const seed = Number(arg('seed', '7'));
    const app = await H.open({ seed: 1 });
    let fails = 0;
    for (const j of jobs) {
        const [categoryId, skillId] = j.k.split(':');
        const b = await app.page.evaluate(async (a) => {
            const req = { role: 'pre-skill-check', sections: [{ skills: [{ categoryId: a.c, skillId: a.s }] }], size: a.size, paper: 'A4', seed: a.seed, key: true };
            const r = await window.buildSheet(req); const r2 = await window.buildSheet(req);
            const meta = r.plan && r.plan.meta ? r.plan.meta : {};
            return { titleLines: (r.plan.header || {}).titleLines, plan: { meta: { items: meta.items, review: meta.review || null, prereqs: meta.prereqs || [] } }, pupil: r.pupilHtml, key: r.keyHtml, again: r2.pupilHtml,
                keyDoc: r.keyHtml ? window.sheetDocument(r.keyHtml, 'key', { paper: 'A4' }) : null,
                bands: (meta.bands || []).map((x) => ({ instr: x.instr, shared: !!x.shared })), reviewFit: meta.reviewFit || null,
                // (REVIEW-TAG-ID: each review skill's own label, from SKILLS by category AND id, cleaned as SKILL_FULL_LABELS cleans it)
                labels: (meta.review || []).concat(((meta.reviewFit || {}).cands || []).filter((x) => x.tag)).map((x) => { const [c2, s2] = x.skill.split(':'); const e = ((window.SKILLS || {})[c2] || []).find((y) => y && y.v === s2);
                    return e ? String(e.l || '').replace(/\s*\(Visual\)\s*$/i, '').replace(/\s*\(No Visuals?\)\s*$/i, '').replace(/^[\u{1F7E2}\u{1F7E1}\u{1F7E0}\u{1F534}\u{1F3B2}\u{1F522}\u{1F967}\u{1F4D0}\u{1F4CA}\u{1F524}\u{1F4CF}\u{1F500}\u{1F3AF}\u{1F52C}\u{1F9EE}\u{1F4CD}\u{1F4C8}\u2B1C\u{1F537}\u00BD]+\s*/u, '') : ''; }),
                // (critic qreview r2: each review item's own cell data - the plan's items, by the review's skills)
                content: (() => { const got = []; const seen = new Set(); const walk = (o) => { if (!o || typeof o !== 'object' || seen.has(o)) return; seen.add(o); if ((o.reviewSkill || o.keyTag) && (o.q || (o.item && o.item.q))) { got.push(o.item && !o.q ? Object.assign({}, o.item, { keyTag: o.keyTag }) : o); return; } for (const v of Object.values(o)) walk(v); }; walk(r.plan.pages);
                    return got.map((it, i) => { const p = (it.q.cell && it.q.cell.payload) || {}; const tpl = it.q.cell && it.q.cell.template; const one = (it.q.keyParts || p.blanks || p.targets || p.marks || p.chips || []);
                        return { n: i + 1, skill: it.reviewSkill, text: String(it.q.text || ''), ans: JSON.stringify(it.q.ans), pl: JSON.stringify(p), plural: it.reviewPrompt || '', lines: p.lines, bank: tpl === 'word-work' && !p.layout ? p.bank : [], signs: /=\sor\s\u2260/.test(String(it.q.text || '')), coins: tpl === 'coins' && p.kind === 'count' ? (p.coins || []).length + (p.notes || []).length : null, tens: p.kind === 'tens' ? Number(p.ans) : null, answers: Array.isArray(one) && one.length ? one.length : null }; }); })(),
                reviewGrades: (meta.review || []).map((x) => { const [c2, s2] = x.skill.split(':'); return { skill: x.skill, grade: String((window.getSkillGrade && window.getSkillGrade(s2, c2)) || '') }; }),
                grade: (window.getSkillGrade && window.getSkillGrade(a.s)) || '' };
        }, { c: categoryId, s: skillId, size: j.size, seed: j.seed || seed });
        const own = [j.k].concat(b.plan.meta.prereqs || []);
        const out = judge(b, own, b.grade);
        out.push(...gradeWindowBad(b.reviewGrades, b.grade));
        if ((b.plan.meta.review || []).length && !(b.content || []).length) out.push({ rule: 'REVIEW-BANK', msg: 'the plan lists no review item (the content checks read nothing)' });
        const candTags = ((b.reviewFit || {}).cands || []).filter((x) => x.tag);
        const labelBy = new Map((b.plan.meta.review || []).concat(candTags).map((r, i) => [r.skill, b.labels[i]]));
        let printed = [];
        // KEYLABEL-CLEAR: the key rendered as printed, every review label against its cell's ink box
        if (b.keyDoc) {
            const kp = await app.browser.newPage();
            try {
                await kp.setViewport({ width: 900, height: 1200, deviceScaleFactor: 1 });
                await kp.goto(app.page.url(), { waitUntil: 'domcontentloaded' });
                await kp.setContent(b.keyDoc, { waitUntil: 'networkidle0', timeout: 60000 });
                await kp.waitForFunction(() => document.documentElement.getAttribute('data-ws-fonts') === 'ready', { timeout: 15000 }).catch(() => {});
                await kp.emulateMediaType('print');
                out.push(...titleFitBad(await kp.evaluate(measureTitle), b.titleLines));
                const kl = await kp.evaluate(measureKeyLabels);
                out.push(...keyLabelBad(kl, ''));
                out.push(...keyLabelGreyBad(kl), ...keyLabelWordsBad(kl), ...promptTopBad(kl), ...keyLabelFootBad(kl));
                printed = kl.map((x) => x.text);
                // (the pupil page: the printed numbers and the review cells' own prompts - read as markup, no layout needed)
                const pp = await app.browser.newPage();
                let cells = [];
                try {
                    await pp.goto(app.page.url(), { waitUntil: 'domcontentloaded' });
                    cells = await pp.evaluate((html) => { const d = new DOMParser().parseFromString(html, 'text/html'); return [...d.querySelectorAll('.ws-cell')].map((cell) => { const tab = cell.querySelector('.ws-tab'); const pr = cell.querySelector('[data-review-prompt]');
                        return { n: tab ? Number(String(tab.textContent).trim()) : NaN, review: !!cell.closest('[data-psc-review]'), prompt: pr ? pr.textContent.trim() : null,
                            choice: !!cell.querySelector('[data-ws-shape="choice"], [data-ws-shape="check"], [data-ws-shape="shade"], [data-ws-shape="draw"], [data-ws-shape="circle"], [data-ws-shape="ring"], [data-ws-shape="mark"], [data-k2-check], .ws-choice') || /\bYes\b[\s\S]*\bNo\b/.test(cell.textContent) }; }).filter((c) => Number.isFinite(c.n)); }, b.pupil);
                } finally { await pp.close(); }
                out.push(...reviewOrderBad(cells.filter((c) => !c.review).map((c) => c.n), cells.filter((c) => c.review).map((c) => c.n)));
                out.push(...reviewInstrBad(cells.filter((c) => c.review)));
                for (const [i, c] of cells.filter((x) => x.review).sort((x, y) => x.n - y.n).entries()) if ((b.content || [])[i]) { b.content[i].plural = c.prompt || ''; b.content[i].n = c.n; }
            } finally { await kp.close(); }
        }
        out.push(...reviewContentBad(b.content));
        if (process.env.KL_DEBUG) for (const c of b.content || []) console.log('   item', c.n, c.skill, c.plural, '|', c.text, '|', c.ans, '|', c.pl.slice(0, 160));
        out.push(...reviewRepeatBad((b.content || []).map((c) => ({ n: c.n, triple: factTriple(c.text, c.ans) }))));
        out.push(...tagIdBad(b.plan.meta.review, (c, id) => labelBy.get(`${c}:${id}`), printed));
        // (and every candidate the band chose from - meta.reviewFit.cands carries each one's tag)
        out.push(...tagIdBad(candTags, (c, id) => labelBy.get(`${c}:${id}`), [], 'candidate: '));
        if (process.env.KL_DEBUG) for (const r of b.plan.meta.review || []) console.log('   meta', r.tag, JSON.stringify(r.label));
        if (only) for (let i = out.length - 1; i >= 0; i--) if (!only.has(out[i].rule)) out.splice(i, 1);
        for (const x of out) console.log(`  FAIL ${x.rule} ${j.k} pre-skill-check ${j.size}: ${x.msg}`);
        fails += out.length;
    }
    if (!only || only.has('REVIEW-VARIES')) for (const k of arg('vary', 'addition:add_facts,multiplication:mult_facts').split(',')) {
        const [c, i] = k.split(':');
        const runs = await app.page.evaluate(async (a) => { const out = []; for (let sd = 1; sd <= 8; sd++) { const r = await window.buildSheet({ role: 'pre-skill-check', sections: [{ skills: [{ categoryId: a.c, skillId: a.i }] }], size: 'M', paper: 'A4', seed: sd * 101, key: false });
            out.push(((r.plan.meta.reviewFit || {}).cands || []).map((x) => ({ skill: x.skill, ans: x.ans, cell: x.cell }))); } return out; }, { c, i });
        const bad = runs.flat().some((x) => x.ans) ? variesBad(runs) : [{ rule: 'REVIEW-VARIES', msg: 'no candidate answers to read' }];
        for (const x of bad) console.log(`  FAIL ${x.rule} ${k} pre-skill-check M: ${x.msg}`);
        fails += bad.length;
    }
    // REVIEW-FORM over the WHOLE pool: every skill a check of any grade can review, ten deals each
    if (!only || only.has('REVIEW-FORM')) {
        const items = await app.page.evaluate(async () => {
            const [ps, rp, rg] = await Promise.all(['print-sheet.js', 'sheet/roles/pre-skill-check.js', 'sheet/registry.js'].map((f) => import(`/js/modules/${f}`)));
            const grades = {}; const pool = new Map(); const out = [];
            for (const [c, l] of Object.entries(window.SKILLS)) for (const s of l || []) { if (!s || !s.v || s.retired) continue; const g = String(window.getSkillGrade(s.v, c)); grades[g] = grades[g] || { categoryId: c, skillId: s.v }; }
            for (const sk of Object.values(grades)) for (const l of Object.values(ps.reviewCandidates(sk, []))) for (const x of l) pool.set(`${x.categoryId}:${x.skillId}`, x);
            for (const [k, x] of pool) for (let i = 0; i < 10; i++) {
                const q = window.generateQuestionFor({ category: x.categoryId, skill: x.skillId, seed: 100 + i * 37, itemIndex: i });
                if (!q || !q.cell || rp.reviewBarred(q)) continue;
                const it = { q }; const own = [{ categoryId: x.categoryId, skillId: x.skillId }]; const p = q.cell.payload || {};
                out.push({ skill: k, prompt: rp.onePrompt(rp.reviewPromptOf(it, own), it), tpl: q.cell.template, p, shapes: (rg.getCell(q.cell.template).inputs(p) || []).map((z) => z.shape) });
            }
            return out;
        });
        const bad = items.length < 500 ? [{ rule: 'REVIEW-FORM', msg: `the pool gave only ${items.length} items` }] : reviewFormBad(items);
        for (const x of bad) console.log(`  FAIL ${x.rule} pool: ${x.msg}`);
        fails += bad.length;
    }
    await app.close();
    console.log(`ws-psc-review: ${fails ? `FAIL (${fails})` : 'OK'} (${jobs.length} page(s), seed ${seed})`);
    process.exit(fails ? 1 : 0);
}

if (argv.includes('--self-test')) selfTest();
else main().catch((e) => { console.log(`ws-psc-review: FAIL (${String(e && e.message || e).slice(0, 160)})`); process.exit(1); });
