// range-answer.js — the one shared "any answer in this range is right" check (lane numberline, 2027-01-01).
//
// Off unless the item asks for it: `q.acceptRange = [lo, hi]` (two numbers, both ends right). An estimate on a number
// line sets it (the exact place ± one tenth of the line). Every screen host asks here before its exact comparison: the
// practice card (answer-check.js), the online worksheet (worksheet.js), the quiz (slotAnswerMatches) and the live green
// (screen-cell.js). Unit test: tests/scripts/ws-range-answer-unit.mjs.
//
// Pure: no window, no DOM, no state.

const numberIn = (v) => { const s = String(v === undefined || v === null ? '' : v).replace(/[,\s]/g, ''); return /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : NaN; };
const rangeOf = (q) => {
    const r = q && q.acceptRange;
    return Array.isArray(r) && r.length === 2 && r.every((x) => typeof x === 'number' && Number.isFinite(x)) && r[0] <= r[1] ? r : null;
};

/** true / false for an item with an accepted range; null for every other item (the host's own check stands). */
export function rangeVerdict(value, q) {
    const r = rangeOf(q);
    if (!r) return null;
    const v = numberIn(value);
    return Number.isFinite(v) && v >= r[0] && v <= r[1];
}
