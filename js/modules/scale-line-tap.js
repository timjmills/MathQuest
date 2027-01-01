// scale-line-tap.js — "Draw an arrow to the number on the line" on screen (sheet/cells/scale-line.js, lane numberline).
//
// The printed line itself is the one tap target: a tap anywhere on it puts the arrow at the nearest mark; the arrow keys move
// it one mark. The number at that mark is written into the host's own input, so every checker stays as it is. Nothing says
// which number the arrow is at: the pupil counts the spaces, as on paper.

const NS = 'http://www.w3.org/2000/svg';

/** @param {Element} el `.sl-line[data-mq-model="scale-line"]`  @param {(v) => void} write  @param {() => boolean} locked */
export function mountScaleLine(el, write, locked) {
    const n = Number(el.dataset.slN), lo = Number(el.dataset.slLo), step = Number(el.dataset.slStep);
    const x0 = Number(el.dataset.slX0), x1 = Number(el.dataset.slX1), tip = Number(el.dataset.slTip);
    const svg = el.querySelector('.sl-draw');
    const vb = svg ? svg.getAttribute('viewBox').split(' ').map(Number) : [];
    if (!(n >= 1) || ![lo, step, x0, x1, tip].every(Number.isFinite) || vb.length !== 4) return false;
    let at = null;
    el.classList.add('mq-slline');
    el.setAttribute('role', 'slider');
    el.setAttribute('tabindex', '0');
    el.setAttribute('aria-label', 'number line: tap a mark to put the arrow there');
    el.setAttribute('aria-valuemin', '0');
    el.setAttribute('aria-valuemax', String(n));
    const paint = () => {
        svg.textContent = '';
        el.setAttribute('aria-valuenow', String(at === null ? 0 : at));
        el.setAttribute('aria-valuetext', at === null ? 'no arrow yet' : `mark ${at} of ${n}`);
        if (at !== null) {
            const x = (x0 + ((x1 - x0) * at) / n) * vb[2], y = tip * vb[3];
            const g = document.createElementNS(NS, 'g');
            g.setAttribute('class', 'mq-slarrow');
            g.innerHTML = `<line x1="${x}" y1="${y - 10}" x2="${x}" y2="${y - 3}" stroke="#000" stroke-width="0.7"/><path d="M${x} ${y} l-2 -4.2 h4 z" fill="#000"/>`;
            svg.appendChild(g);
        }
        write(at === null ? '' : String(lo + at * step));
    };
    const put = (i) => { if (locked()) return; at = Math.max(0, Math.min(n, i)); paint(); };
    el.addEventListener('click', (e) => {
        const r = el.getBoundingClientRect();
        if (!(r.width > 0)) return;
        put(Math.round((((e.clientX - r.left) / r.width - x0) / (x1 - x0)) * n));
    });
    el.addEventListener('keydown', (e) => {
        const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
        if (!d && e.key !== 'Home' && e.key !== 'End') return;
        e.preventDefault();
        put(e.key === 'Home' ? 0 : e.key === 'End' ? n : at === null ? (d > 0 ? 0 : n) : at + d);
    });
    const cue = document.createElement('div');
    cue.className = 'mq-buildcue';
    cue.textContent = 'Tap the line where the number goes.';
    el.after(cue);
    paint();
    return true;
}
