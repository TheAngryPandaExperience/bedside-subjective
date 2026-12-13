// Made-up patients only. APP-12-13A (version 85): the Look switch in Settings - Classic and New.
const { chromium, devices } = require('playwright');
const U = 'http://127.0.0.1:8765/';
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; } else { fail++; console.log('FAIL', m); } };
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices['Pixel 7'], serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  const tap = async (sel) => { await page.click(sel); await page.waitForTimeout(400); };
  const isNew = () => page.evaluate(() => document.documentElement.classList.contains('look-new'));
  const chipKeys = () => page.$$eval('.dchips .dchip', (els) => els.map((e) => e.dataset.dkey).join(','));
  const openPt = async () => { await page.click('.pt-btn >> nth=1'); await page.waitForSelector('#note'); await page.waitForTimeout(300); const f = await page.$('[data-chipsfold][aria-expanded="false"]'); if (f) await f.click(); await page.waitForTimeout(200); };
  await page.goto(U + 'demo.html'); await page.waitForSelector('.pt-btn');

  // ---- Classic to start
  ok(!(await isNew()), 'the app opens in the Classic look');
  ok(await page.locator('#look-css').count() === 1, 'the New look rules are on the page once');
  await openPt();
  const classicOrder = await chipKeys();
  ok(await page.locator('.dgroup').count() === 0, 'Classic: no group labels');
  const classicDisplay = await page.$eval('.dchips', (e) => getComputedStyle(e).display);
  ok(classicDisplay === 'flex', 'Classic: the buttons wrap as before');
  const classicBg = await page.$eval('body', (e) => getComputedStyle(e).backgroundColor);
  await page.fill('#note', 'Pt assessed in bed. Made-up sentence for the look test.'); await page.waitForTimeout(600);
  await tap('[data-act="back"]'); await page.waitForSelector('.pt-btn');

  // ---- turn New on
  await tap('[data-act="settings"]');
  ok(await page.locator('[data-act="look"]').count() === 2 && await page.getAttribute('[data-act="look"][data-v="classic"]', 'aria-pressed') === 'true', 'Settings has the two choices, Classic lit');
  await page.fill('#s-provider', 'Pat Demo NP');
  await tap('[data-act="look"][data-v="new"]');
  ok(await isNew(), 'New shows at once');
  ok(await page.getAttribute('[data-act="look"][data-v="new"]', 'aria-pressed') === 'true' && await page.getAttribute('[data-act="look"][data-v="classic"]', 'aria-pressed') === 'false', 'New is lit');
  ok(await page.inputValue('#s-provider') === 'Pat Demo NP', 'the rest of the Settings form is left as he had it');
  ok(await page.$eval('body', (e) => getComputedStyle(e).backgroundColor) !== classicBg, 'the page colour changed');
  await page.waitForTimeout(2600);
  await tap('[data-act="back"]'); await page.waitForSelector('.pt-btn');
  await openPt();
  ok(await page.locator('.dgroup').count() === 3, 'New: three group labels: ' + (await page.$$eval('.dgroup', (e) => e.map((x) => x.textContent).join(' | '))));
  ok(await page.$eval('.dchips', (e) => getComputedStyle(e).display) === 'grid', 'New: the buttons sit in a grid');
  const newKeys = await chipKeys();
  ok(newKeys.split(',').sort().join() === classicOrder.split(',').sort().join(), 'New has the same buttons as Classic');
  const h = await page.$$eval('.dchips .dchip', (els) => Math.min(...els.map((e) => e.getBoundingClientRect().height)));
  ok(h >= 48, 'every patient button is at least 48 px tall: ' + h);
  ok((await page.inputValue('#note')).includes('Made-up sentence for the look test.'), 'the note written in Classic is unchanged in New');
  await tap('.dchip[data-dkey="bm"]');
  await page.evaluate(() => { for (const b of document.querySelectorAll('[data-sfold][aria-expanded="false"]')) b.click(); }); await page.waitForTimeout(300);
  await tap('.dpanel [data-pick="gu.gi"][data-v="diarrhea"] >> nth=-1');
  ok((await page.innerText('#guhint')).includes('Pt complains of diarrhea.'), 'a button writes the same sentence in New');
  await tap('[data-dclose]');

  // ---- it is remembered, and Classic comes back whole
  await page.reload(); await page.waitForSelector('.pt-btn');
  ok(await isNew(), 'New is remembered after the app is closed and opened');
  await tap('[data-act="settings"]'); await tap('[data-act="look"][data-v="classic"]');
  ok(!(await isNew()) && await page.$eval('body', (e) => getComputedStyle(e).backgroundColor) === classicBg, 'Classic is back, same page colour as before');
  await page.waitForTimeout(2600);
  await tap('[data-act="back"]'); await page.waitForSelector('.pt-btn'); await openPt();
  ok(await chipKeys() === classicOrder && await page.locator('.dgroup').count() === 0, 'Classic: the buttons are in their old order, no labels');
  ok((await page.inputValue('#note')).includes('Pt complains of diarrhea.') || (await page.locator('#preview, #check, #srclist').allInnerTexts()).join(' ').includes('Pt complains of diarrhea.'), 'what was tapped in New is still there in Classic');
  ok(errors.length === 0, 'no page errors: ' + errors.join(' | '));
  await browser.close();
  console.log(`1213a ui: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
