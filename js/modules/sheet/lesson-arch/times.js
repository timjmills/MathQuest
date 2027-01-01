// js/modules/sheet/lesson-arch/times.js
// ARCHETYPE PLUG-IN "times" (design/LESSON_LIBRARY_PLAN.md §6): a times-table lesson. The worked example's states are drawn on
// an array whose rows are the table's groups: 5 × 6 is 5 rows of 6, the count by 6 written at the end of each row, the last
// count ringed, then the product written. Opt-in: only a lesson whose data names its table (`timesTable`) draws it.
// Pure module (SCC-01): no window, no DOM, no Math.random, no app import.

import { operandsOf, opOf } from '../roles/compose.js';

const PT_MM = 25.4 / 72;
const INK = '#000', GREY = '#949494';
const LABEL_PT = 14;

const factorsOf = (it) => operandsOf((it && it.q) || {}).map(Number);
const isTimes = (it) => opOf((it && it.q) || {}) === 'mul' || /×/.test(String(((it && it.q) || {}).text || ''));
const isShare = (it) => /÷/.test(String(((it && it.q) || {}).text || ''));
const tableOf = (it) => Number((((it && it.q && it.q.cell) || {}).payload || {}).cueBy);
const WHOLE = (o) => o.length >= 2 && o.every((v) => Number.isInteger(v) && v >= 1);

/** The tables a lesson can name (one case each: its number written first). */
export const TABLES = Object.freeze([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);

/** The named cases: `tableFirstN` - a times fact with the table's number on top and 4 groups (3 of the 4
 *  times-table: never a square); `pastFiveN` - 6 or 7 groups of the table's number: five groups and a few more;
 *  `modelOfN` - the worked example: 5 to 7 groups, the table's number second. */
export const CASES = Object.freeze(Object.assign({
    // (the matching division fact: an ordinary one, its answer 3 to 5)
    shareFact: (it) => { const o = factorsOf(it); return isShare(it) && WHOLE(o) && o[0] % o[1] === 0 && o[0] / o[1] >= 3 && o[0] / o[1] <= 5; },
    // (the second lesson of a table: a division it has not shown, its answer 5)
    shareFive: (it) => { const o = factorsOf(it); return isShare(it) && WHOLE(o) && o[0] === 5 * o[1]; },
    // (no table picked: the example 4 to 6 groups of 3 to 6, the tries 2 to 4 groups, 3 or 4 tens, a division by 3 to 6)
    easyFact: (it) => { const o = factorsOf(it); return isTimes(it) && WHOLE(o) && o[0] >= 4 && o[0] <= 6 && o[1] >= 3 && o[1] <= 6 && o[0] !== o[1]; },
    easyTry: (it) => { const o = factorsOf(it); return isTimes(it) && WHOLE(o) && o[0] >= 2 && o[0] <= 4 && o[1] >= 2 && o[1] <= 9 && o[0] !== o[1]; },
    tensFact: (it) => { const o = factorsOf(it); return isTimes(it) && WHOLE(o) && o[1] === 10 && o[0] >= 3 && o[0] <= 4; },
    easyShare: (it) => { const o = factorsOf(it); return CASES.shareFact(it) && o[1] >= 3 && o[1] <= 6; },
    // (the Guided cells: 2 to 7 groups of the table's number - an array small enough to count; the sheet leaves out
    // the facts its chart worked: freshFacts)
    fewSecond: (it) => { const g = tableGroups(it, tableOf(it)); return CASES.fewGroups(it) && factorsOf(it)[1] === g.size; },
    fewGroups: (it) => { const g = tableGroups(it, tableOf(it)); return isTimes(it) && !!g && g.groups >= 2 && g.groups <= 7; },
}, Object.fromEntries(TABLES.map((n) => [`tableFirst${n}`, (it) => {
    const o = factorsOf(it);
    return isTimes(it) && WHOLE(o) && o[0] === n && o[1] === (n === 5 ? 8 : 5);
}])), Object.fromEntries(TABLES.map((n) => [`tableFirstBig${n}`, (it) => {
    const o = factorsOf(it);
    return isTimes(it) && WHOLE(o) && o[0] === n && o[1] === (n === 7 ? 6 : 7);
}])), Object.fromEntries(TABLES.map((n) => [`pastFive${n}`, (it) => {
    const o = factorsOf(it);
    return isTimes(it) && WHOLE(o) && o[1] === n && o[0] !== n && o[0] >= 6 && o[0] <= 7;
}])), Object.fromEntries(TABLES.map((n) => [`fewSecond${n}`, (it) => {
    const o = factorsOf(it);
    return isTimes(it) && WHOLE(o) && o[1] === n && o[0] >= 2 && o[0] <= 7;
}])), Object.fromEntries(TABLES.map((n) => [`fewFirst${n}`, (it) => {
    const o = factorsOf(it);
    return isTimes(it) && WHOLE(o) && o[0] === n && o[1] >= 2 && o[1] <= 7;
}])), Object.fromEntries(TABLES.map((n) => [`modelOf${n}`, (it) => {
    const o = factorsOf(it);
    return isTimes(it) && WHOLE(o) && o[1] === n && o[0] >= 5 && o[0] <= 7;
}]))));

/** {groups, size, total} of a fact seen as groups of the table's number, or null when the table is not in it. */
export function tableGroups(it, table) {
    const o = factorsOf(it);
    if (!WHOLE(o)) return null;
    if (isShare(it)) return o[0] % o[1] === 0 ? { groups: o[0] / o[1], size: o[1], total: o[0] } : null;
    const t = Number(table);
    const size = o[1] === t || !o.includes(t) ? o[1] : o[0];
    return { groups: (o[0] * o[1]) / size, size, total: o[0] * o[1] };
}

/**
 * The array: `groups` rows of `size` dots, a wider gap after every fifth row and column (WDS RP-81). `dots`, `count` and `ring`
 * are each null (not drawn), 'trace' (this step's mark) or 'solid' (an earlier step's). `count1` numbers the rows 1, 2, 3 ... (a
 * division asks how many groups, so the ringed number is the answer there too).
 */
export function tableArraySvg({ groups, size, dots = 'solid', count = null, ring = null, labels = true, maxW = 74, count1 = false }) {
    const gap = 1.5, pad = 0.6;
    const gaps = (n) => Math.floor((n - 1) / 5) * gap;
    const digits = String(count1 ? groups : groups * size).length;
    const lab = LABEL_PT * PT_MM, labW = labels ? 2.2 + digits * lab * 0.6 + 1.8 : 0;
    // (never under 2 mm a dot: in a layout too narrow for the table the array runs over its width, and the page tries the next one)
    const pitch = Math.max(3, Math.min(6, (maxW - 2 * pad - gaps(size) - labW) / size));
    // (a row is never shorter than its label, so two counts never touch)
    const rowP = Math.max(pitch, labels ? lab * 1.16 : pitch);
    const r = Math.min(1.75, pitch * 0.34);
    const colOf = (ink) => (ink === 'trace' ? GREY : INK);
    const at = (i, p) => i * p + p / 2 + Math.floor(i / 5) * gap;
    const W = 2 * pad + size * pitch + gaps(size) + labW, H = 2 * pad + groups * rowP + gaps(groups);
    let b = '';
    for (let y = 0; y < groups; y++) {
        for (let x = 0; x < size; x++) b += `<circle cx="${(pad + at(x, pitch)).toFixed(2)}" cy="${(pad + at(y, rowP)).toFixed(2)}" r="${r.toFixed(2)}" fill="${colOf(dots)}"/>`;
    }
    if (labels && count) {
        for (let y = 0; y < groups; y++) {
            const right = pad + size * pitch + gaps(size) + labW - 1.5, cy = pad + at(y, rowP);
            b += `<text x="${right.toFixed(2)}" y="${(cy + lab * 0.36).toFixed(2)}" text-anchor="end" font-size="${lab.toFixed(2)}" font-weight="700" fill="${colOf(count)}" style="fill:${colOf(count)}"${count === 'trace' ? ' data-ws-ink="trace"' : ''}>${count1 ? y + 1 : size * (y + 1)}</text>`;
            if (ring && y === groups - 1) {
                const w = digits * lab * 0.6 + 1.8, h = Math.min(rowP * 0.98, lab * 1.14);
                b += `<rect x="${(right - w + 0.9).toFixed(2)}" y="${(cy - h / 2).toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}" rx="${(h / 2).toFixed(2)}" fill="none" stroke="${colOf(ring)}" stroke-width="${PT_MM.toFixed(3)}" data-ws-mark="${ring}"/>`;
            }
        }
    }
    return `<svg class="mq-tarray" data-rows="${groups}" data-per-row="${size}" viewBox="0 0 ${W.toFixed(2)} ${H.toFixed(2)}" width="${W.toFixed(2)}mm" height="${H.toFixed(2)}mm" aria-hidden="true" style="display:block;flex:none;font-family:'Andika',sans-serif">${b}</svg>`;
}

/**
 * State k of a times-table example: the fact (`html`, drawn by the fact cell) with its array. Steps, one mark each: 0 the rows,
 * 1 the count at the end of each row, 2 the last count ringed, 3 the product (the fact cell's own mark). `cols`: the chart
 * columns it is drawn in (the chart's other examples, two or three across).
 */
export function timesMarks(html, it, groups, k, table, { cols = 0 } = {}) {
    const g = tableGroups(it, table);
    if (!g) return html;
    const last = Math.max(...((groups[k] || {}).steps || [k]));
    const first = Math.min(...((groups[k] || {}).steps || [k]));
    const inkOf = (s) => (s > last ? null : s >= first ? 'trace' : 'solid');
    // (beside a vertical fact; under a division sentence or a fact written across, which are as wide as the panel)
    const share = isShare(it), under = share || /^horiz/.test(String((it.q.cell.payload || {}).notation || ''));
    const room = 186 / Math.max(2, cols || 2) - 9;
    const svg = tableArraySvg({ groups: g.groups, size: g.size, dots: inkOf(0) || 'solid', count: inkOf(1), ring: inkOf(2), count1: share, maxW: under ? Math.min(60, room) : Math.min(52, room - 32) });
    return `<div class="mq-tfact" style="display:flex;flex-direction:${under ? 'column' : 'row'};align-items:center;justify-content:center;gap:${under ? 1.5 : 3}mm">${share ? html : html.replace(/min-height:[\d.]+em;/, '')}${svg}</div>`;
}

export default { CASES, TABLES, tableGroups, tableArraySvg, timesMarks };
