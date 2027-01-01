// ws-sheet-page - open a printable sheet document in its own tab, without booting the app behind it (2027-01-01).
//
// Most page checks used to open a tab on the app's own address (so the sheet's relative links resolve), which started the
// whole app - several hundred requests - and then wrote the sheet over it while the app kept loading; `networkidle0` then waited for
// the app to go quiet before the sheet was measured. Measured on count_by_tables: about 1.6 s a page, of which the check
// itself read the page for about 0.05 s. The tab now opens on an empty page at the same origin and waits for what a sheet
// is made of: its stylesheets and pictures (the load event), its fonts, and two drawn frames.
//
//   const SHEET = require('../lib/ws-sheet-page.cjs');
//   await SHEET.openBlank(tab, app.page.url());   // instead of tab.goto(app.page.url(), {waitUntil: 'domcontentloaded'})
//   await SHEET.setSheet(tab, html);              // instead of tab.setContent(html, {waitUntil: 'networkidle0'})
//
// Only for a complete static document (window.sheetDocument, or a fixture with no script that fetches). MQ_SHEET_SLOW=1
// brings the old way back, so the two can be compared on any check.
const SLOW = () => process.env.MQ_SHEET_SLOW === '1';
const BLANK = '__ws-blank.html';   // served by ws-harness itself, so every tree (--root, backtest states) has it

/** The empty page beside `appUrl`. Pure. */
const blankUrl = (appUrl) => new URL(BLANK, appUrl).href;

/** In the page: both weights of the sheet's face loaded, two frames drawn, nothing still on its way. Never hangs. */
async function inPageSettle() {
    const late = new Promise((r) => setTimeout(r, 15000));   // the checks' own font gate reports a face that never came
    const frames = () => Promise.race([new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))), new Promise((r) => setTimeout(r, 200))]);   // (a hidden tab draws no frame)
    const fonts = async () => {
        if (!document.fonts) return;
        // ask for both weights, so a face first used after a layout is not still on its way
        if ([...document.fonts].some((f) => /andika/i.test(f.family))) await Promise.race([Promise.all(['400 12pt Andika', '700 12pt Andika'].map((f) => document.fonts.load(f).catch(() => null))), late]);
        await Promise.race([document.fonts.ready, late]);
    };
    await fonts();
    await frames();
    await fonts();
}

async function openBlank(tab, appUrl) {
    if (SLOW()) { await tab.goto(appUrl, { waitUntil: 'domcontentloaded' }); return; }
    // on another server (MQ_BASE) the address may be a 404 page: only its origin and folder matter, setSheet writes over it
    await tab.goto(blankUrl(appUrl), { waitUntil: 'domcontentloaded' });
    // switching a page to print starts its font faces over, and a check that read the page straight after it measured a stand-in
    // face now and then (ws-detailed-lesson E2, 2027-01-01): on these tabs the switch itself waits for the fonts
    if (!tab.__wsSettles) {
        const emulate = tab.emulateMediaType.bind(tab);
        tab.emulateMediaType = async (type) => { await emulate(type); await tab.evaluate(inPageSettle); };
        tab.__wsSettles = true;
    }
}

async function setSheet(tab, html, { timeout = 60000 } = {}) {
    if (SLOW()) { await tab.setContent(html, { waitUntil: 'networkidle0', timeout }); return; }
    await tab.setContent(html, { waitUntil: 'load', timeout });
    await tab.evaluate(inPageSettle);
}

module.exports = { openBlank, setSheet, blankUrl, BLANK };
