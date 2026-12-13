// Made-up patients only. APP-12-13B (version 86): Settings -> "When a button opens": Below the buttons / Buttons fold to a strip.
// "Ok so lets make D and have it as another toggle in the settings section. I want to try it out and if I like it I keep it
// if not I can toggle back to the original and start again."
const { chromium, devices } = require('playwright');
const U = 'http://127.0.0.1:8765/';
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; } else { fail++; console.log('FAIL', m); } };
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices['Pixel 7'], serviceWorkers: 'block', colorScheme: 'dark' });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  const tap = async (sel) => { await page.click(sel); await page.waitForTimeout(450); };
  const cls = (c) => page.evaluate((x) => document.documentElement.classList.contains(x), c);
  const chipKeys = () => page.$$eval('.dchips .dchip', (els) => els.map((e) => e.dataset.dkey).join(','));
  const pressed = (act, v) => page.getAttribute(`[data-act="${act}"][data-v="${v}"]`, 'aria-pressed');
  const openPt = async () => { await page.click('.pt-btn >> nth=1'); await page.waitForSelector('#note'); await page.waitForTimeout(300); const f = await page.$('[data-chipsfold][aria-expanded="false"]'); if (f) await f.click(); await page.waitForTimeout(200); };
  const toList = async () => { await page.waitForTimeout(2700); await tap('[data-act="back"]'); await page.waitForSelector('.pt-btn'); }; // the toast covers Back for a moment
  const toSettings = async () => { await tap('[data-act="back"]'); await page.waitForSelector('.pt-btn'); await tap('[data-act="settings"]'); };
  // where things are on the screen right now, with no scrolling by the test
  const where = () => page.evaluate(() => {
    const box = (e) => { const b = e.getBoundingClientRect(); return { top: Math.round(b.top), bottom: Math.round(b.bottom), left: Math.round(b.left), right: Math.round(b.right) }; };
    const chips = document.querySelector('.dchips'), pn = document.querySelector('.dpanel'), open = chips.querySelector('.dchip.open');
    const first = pn && [...pn.querySelectorAll('button, input, select, textarea')].find((e) => e.getBoundingClientRect().height > 0);
    const bar = document.querySelector('#demo-bar');
    return { y: Math.round(window.scrollY), vh: window.innerHeight, vw: window.innerWidth, docW: document.documentElement.scrollWidth,
      topBar: bar ? Math.round(bar.getBoundingClientRect().bottom) : 0, phrase: Math.round(document.querySelector('.phrase-bar')?.getBoundingClientRect().top ?? window.innerHeight),
      chips: box(chips), isStrip: chips.classList.contains('strip'), display: getComputedStyle(chips).display, sticky: getComputedStyle(chips).position,
      rows: new Set([...chips.querySelectorAll('.dchip')].map((e) => Math.round(e.getBoundingClientRect().top))).size,
      minH: Math.min(...[...chips.querySelectorAll('.dchip')].map((e) => e.getBoundingClientRect().height)),
      labels: [...chips.querySelectorAll('.dgroup')].filter((e) => getComputedStyle(e).display !== 'none').length, labelsAll: chips.querySelectorAll('.dgroup').length,
      open: open ? box(open) : null, openKey: open?.dataset.dkey || '', panel: pn ? box(pn) : null, first: first ? box(first) : null, firstText: first ? first.textContent.trim().slice(0, 24) : '' };
  });
  // the strip is at the top, in one row, the open chip is in sight and the panel's first control is on screen above the phrase bar
  const stripOk = (w, key, name) => {
    ok(w.isStrip && w.display === 'flex' && w.rows === 1, `${name}: the buttons are one row (${w.rows} row(s), ${w.display})`);
    ok(w.labels === 0, `${name}: no group labels in the strip`);
    ok(w.minH >= 40 && w.minH < 48, `${name}: chips are 40 px tall: ${w.minH}`);
    ok(w.chips.top >= w.topBar - 1 && w.chips.top <= w.topBar + 12, `${name}: the strip is at the top of the screen: ${w.chips.top} (top bar ends ${w.topBar})`);
    ok(w.openKey === key && w.open.left >= w.chips.left - 1 && w.open.right <= w.chips.right + 1 && w.open.top >= w.topBar && w.open.bottom < w.phrase, `${name}: the open chip is in sight: ${JSON.stringify(w.open)}`);
    ok(w.panel.top >= w.chips.bottom - 1 && w.panel.top <= w.chips.bottom + 12, `${name}: the panel starts right under the strip: ${w.panel.top} vs ${w.chips.bottom}`);
    ok(w.first && w.first.top >= w.chips.bottom - 1 && w.first.top < w.vh && w.first.bottom <= w.phrase, `${name}: the first control ("${w.firstText}") is on screen above the phrase bar: top ${w.first?.top}, bottom ${w.first?.bottom}, screen ${w.vh}, phrase bar ${w.phrase}`);
    ok(w.docW <= w.vw, `${name}: the page is not wider than the screen: ${w.docW}`);
  };
  await page.goto(U + 'demo.html'); await page.waitForSelector('.pt-btn');

  // ---- Classic + below to start: as it was
  ok(!(await cls('look-new')) && !(await cls('open-strip')), 'the app opens Classic, panels below the buttons');
  await openPt();
  const classicOrder = await chipKeys();
  const classicHtml = await page.$eval('.dchips', (e) => e.outerHTML);
  let w = await where();
  ok(w.display === 'flex' && !w.isStrip && w.labelsAll === 0, 'Classic: the buttons wrap, no labels');
  await tap('.dchip[data-dkey="bm"]');
  w = await where();
  const classicOpenHtml = await page.$eval('.dchips', (e) => e.outerHTML);
  ok(!w.isStrip && w.rows > 1 && w.panel.top >= w.chips.bottom, 'Classic: the panel opens under all the buttons');
  await tap('[data-dclose]');

  // ---- Settings: the second pair, right under the Look buttons
  await toSettings();
  ok(await page.locator('[data-act="openstyle"]').count() === 2, 'Settings has the two "When a button opens" choices');
  ok((await page.innerText('#s-openstyle')).includes('When a button opens') && (await page.innerText('[data-act="openstyle"][data-v="below"]')) === 'Below the buttons' && (await page.innerText('[data-act="openstyle"][data-v="strip"]')) === 'Buttons fold to a strip', 'the caption and the two names');
  ok(await page.evaluate(() => document.querySelector('#s-look').nextElementSibling?.id === 's-openstyle'), 'it sits directly under the Look buttons');
  ok(await pressed('openstyle', 'below') === 'true' && await pressed('openstyle', 'strip') === 'false', '"Below the buttons" is lit to start');
  ok(await page.isVisible('#s-openstyle-note') && (await page.innerText('#s-openstyle-note')) === 'Works in the New look.', 'Classic: "Works in the New look." is shown');
  await page.fill('#s-provider', 'Pat Demo NP');
  await tap('[data-act="look"][data-v="new"]');
  ok(!(await page.isVisible('#s-openstyle-note')), 'New: the "Works in the New look." line goes away');
  await tap('[data-act="openstyle"][data-v="strip"]');
  ok(await cls('look-new') && await cls('open-strip'), 'New + strip are on at once, no Save');
  ok(await pressed('openstyle', 'strip') === 'true' && await pressed('openstyle', 'below') === 'false' && await page.evaluate(() => document.querySelector('[data-act="openstyle"][data-v="strip"]').classList.contains('on')), 'the strip choice is lit');
  ok((await page.innerText('#toast')).includes('Buttons fold to a strip'), 'a toast says so');
  ok(await page.inputValue('#s-provider') === 'Pat Demo NP', 'the rest of the Settings form is left as he had it');
  await toList();

  // ---- the patient screen: grid until a button is opened
  await openPt();
  w = await where();
  ok(!w.isStrip && w.display === 'grid' && w.labelsAll === 3 && w.rows > 5, 'nothing open: the grouped grid, 3 labels');
  const gridHtml = await page.$eval('.dchips', (e) => e.outerHTML);
  await tap('.dchip[data-dkey="bm"]'); // GI/GU - nothing scrolled by the test from here on
  w = await where();
  stripOk(w, 'bm', 'GI/GU');
  console.log(`INFO GI/GU strip: first control "${w.firstText}" top ${w.first.top} bottom ${w.first.bottom}; strip ${w.chips.top}-${w.chips.bottom}; panel top ${w.panel.top}; screen ${w.vh}; phrase bar ${w.phrase}; page at ${w.y}`);
  const yes = await page.evaluate(() => { const b = [...document.querySelectorAll('.dpanel button')].find((x) => x.textContent.trim() === 'Yesterday'); const r = b.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom) }; });
  ok(yes.top > w.chips.bottom && yes.bottom < w.phrase, `GI/GU: "Yesterday" is on screen without scrolling: ${yes.top}-${yes.bottom}`);
  ok(await page.$eval('.dchip.open', (e) => getComputedStyle(e).backgroundColor) !== await page.$eval('.dchip:not(.open)', (e) => getComputedStyle(e).backgroundColor), 'the open chip is a different colour');

  // a tap inside the panel: the page and the strip stay where they are, the sentence is written
  const y0 = w.y, left0 = await page.$eval('.dchips', (e) => e.scrollLeft);
  await page.evaluate(() => [...document.querySelectorAll('.dpanel button')].find((x) => x.textContent.trim() === 'Yesterday').click()); await page.waitForTimeout(500);
  w = await where();
  ok(Math.abs(w.y - y0) <= 2, `a tap inside the panel does not move the page: ${y0} -> ${w.y}`);
  ok(Math.abs(await page.$eval('.dchips', (e) => e.scrollLeft) - left0) <= 2, 'nor the strip');
  ok(/^Last BM .*yesterday/i.test(await page.innerText('#bmhint')), 'the sentence was written: ' + (await page.innerText('#bmhint')));
  ok(await page.$eval('.dchip[data-dkey="bm"]', (e) => e.classList.contains('filled') && e.classList.contains('open')), 'GI/GU is now filled and still open');
  await page.evaluate(() => { for (const b of document.querySelectorAll('[data-sfold][aria-expanded="false"]')) b.click(); }); await page.waitForTimeout(300);
  await page.evaluate(() => [...document.querySelectorAll('.dpanel [data-pick="gu.gi"][data-v="diarrhea"]')].pop().scrollIntoView({ block: 'center' })); await page.waitForTimeout(200);
  const y1 = await page.evaluate(() => Math.round(window.scrollY));
  await page.evaluate(() => [...document.querySelectorAll('.dpanel [data-pick="gu.gi"][data-v="diarrhea"]')].pop().click()); await page.waitForTimeout(500);
  w = await where();
  ok(Math.abs(w.y - y1) <= 2, `a tap further down the panel does not move the page either: ${y1} -> ${w.y}`);
  ok((await page.innerText('#guhint')).includes('Pt complains of diarrhea.'), 'and writes its sentence');
  ok(w.isStrip && w.sticky === 'sticky' && w.chips.top <= w.topBar + 12, 'scrolled down the panel, the strip is still at the top');

  // another chip from the strip
  await tap('.dchip[data-dkey="o2"]');
  w = await where();
  stripOk(w, 'o2', 'O2 (picked from the strip)');
  ok(await page.$eval('.dchip[data-dkey="bm"]', (e) => e.classList.contains('filled') && getComputedStyle(e, '::before').content.includes('✓')), 'the filled GI/GU chip keeps its check mark in the strip');
  // a chip far along the row (reached by "Next" or the strip itself) is brought into view
  await page.$eval('.dchips', (e) => { e.scrollLeft = e.scrollWidth; }); await page.waitForTimeout(150);
  await tap('.dchip[data-dkey="meds"]');
  w = await where();
  stripOk(w, 'meds', 'Meds');
  await page.evaluate(() => window.scrollBy(0, 300)); await page.waitForTimeout(200);
  await page.evaluate(() => document.querySelector('.dpanel [data-dnext]').click()); await page.waitForTimeout(500);
  w = await where();
  stripOk(w, w.openKey, '"Next: ..." from the bottom of a panel');
  ok(w.openKey && w.openKey !== 'meds', 'Next opened the next button: ' + w.openKey);

  // the phrase bar still works with a panel open
  ok(await page.isVisible('.phrase-bar') && w.phrase < w.vh, 'the phrase bar is still at the bottom');
  await page.click('.phrase-bar .chip.group >> nth=0'); await page.waitForTimeout(400);
  ok(await page.isVisible('#sheet') && await page.locator('#sheet button').count() > 0, 'a phrase bar button still opens its list');
  await page.click('.phrase-bar .chip.group >> nth=0'); await page.waitForTimeout(300);
  ok(!(await page.isVisible('#sheet')), 'and shuts it');

  // close: the grid is back, with its labels, and the page is somewhere sensible
  await tap('.dchip[data-dkey="o2"]');
  await page.evaluate(() => document.querySelector('.dpanel [data-dclose]').click()); await page.waitForTimeout(500);
  w = await where();
  ok(!w.isStrip && w.display === 'grid' && w.labelsAll === 3 && w.labels === 2 && !w.panel, `closed: the grid with its 3 group labels is back (${w.labelsAll} labels, ${w.labels} shown: the first is the fold line)`);
  const o2 = await page.$eval('.dchip[data-dkey="o2"]', (e) => { const r = e.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom) }; });
  ok(o2.top >= w.topBar && o2.bottom <= w.phrase, `closed: the button just closed is on screen: ${o2.top}-${o2.bottom}`);
  ok(await chipKeys() === gridHtml.match(/data-dkey="[^"]+"/g).map((x) => x.slice(11, -1)).join(','), 'the same buttons in the same order as before');
  await tap('.dchip[data-dkey="pain"]'); w = await where(); stripOk(w, 'pain', 'Pain');
  await tap('.dchip[data-dkey="pain"]'); w = await where();
  ok(!w.isStrip && !w.panel && w.display === 'grid', 'a tap on the open chip closes it too');

  // ---- remembered
  await page.reload(); await page.waitForSelector('.pt-btn');
  ok(await cls('look-new') && await cls('open-strip'), 'New + strip are remembered after the app is closed and opened');
  await openPt(); await tap('.dchip[data-dkey="bm"]');
  w = await where(); stripOk(w, 'bm', 'after reload');
  ok(/^Last BM .*yesterday/i.test(await page.innerText('#bmhint')), 'what was tapped is still there');
  await tap('.dchip[data-dkey="bm"]');

  // ---- back to "Below the buttons": as version 85
  await toSettings();
  ok(await pressed('openstyle', 'strip') === 'true', 'Settings shows the strip choice lit after a reload');
  await tap('[data-act="openstyle"][data-v="below"]');
  ok(await cls('look-new') && !(await cls('open-strip')) && await pressed('openstyle', 'below') === 'true', '"Below the buttons" is on at once');
  await toList(); await openPt();
  await tap('.dchip[data-dkey="bm"]');
  w = await where();
  ok(!w.isStrip && w.display === 'grid' && w.rows > 5 && w.labelsAll === 3 && w.sticky !== 'sticky', 'below: the grid stays whole with a button open');
  ok(w.panel.top >= w.chips.bottom, `below: the panel is under all the buttons (${w.panel.top} vs ${w.chips.bottom})`);
  ok(await page.$eval('.dchip.open', (e) => getComputedStyle(e).outlineStyle) !== 'none', 'below: the open button has its outline as before');
  const yb = w.y;
  await page.evaluate(() => [...document.querySelectorAll('.dpanel button')].find((x) => x.textContent.trim() === 'Today').click()); await page.waitForTimeout(500);
  ok(Math.abs((await where()).y - yb) <= 2, 'below: a tap inside does not move the page');
  await page.evaluate(() => document.querySelector('.dpanel [data-dclose]').click()); await page.waitForTimeout(400);

  // ---- Classic with "strip" still chosen: Classic is what it was
  await toSettings();
  await tap('[data-act="openstyle"][data-v="strip"]');
  await page.waitForTimeout(2700);
  await tap('[data-act="look"][data-v="classic"]');
  ok(!(await cls('look-new')) && await pressed('openstyle', 'strip') === 'true', 'Classic on, the strip choice still shown as chosen');
  ok(await page.isVisible('#s-openstyle-note'), 'Classic: "Works in the New look." is shown again');
  await toList(); await openPt();
  w = await where();
  ok(await chipKeys() === classicOrder && w.labelsAll === 0 && w.display === 'flex' && !w.isStrip, 'Classic: the buttons in their old order, wrapping, no labels');
  const strip2 = (h) => h.replace(/ filled/g, '').replace(/ ?<small>[^<]*<\/small>/g, ''); // GI/GU was filled since
  ok(strip2(await page.$eval('.dchips', (e) => e.outerHTML)).replace(/\s+/g, ' ') === strip2(classicHtml).replace(/\s+/g, ' '), 'Classic: the row of buttons is the same HTML as at the start');
  await tap('.dchip[data-dkey="bm"]');
  w = await where();
  ok(!w.isStrip && w.display === 'flex' && w.rows > 1 && w.sticky !== 'sticky' && w.panel.top >= w.chips.bottom, 'Classic: a button opens under the wrapped buttons, no strip');
  ok(strip2(await page.$eval('.dchips', (e) => e.outerHTML)).replace(/\s+/g, ' ') === strip2(classicOpenHtml).replace(/\s+/g, ' '), 'Classic: with a button open the row is the same HTML as at the start');
  ok(await page.$eval('.dchips', (e) => !e.getAttribute('style')), 'Classic: nothing was written on the row');
  ok(errors.length === 0, 'no page errors: ' + errors.join(' | '));
  await browser.close();
  console.log(`1213b ui: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
