// APP-12-07E: a box for his own words in every Subjective button. Made-up patients.
const { chromium, devices } = require('playwright');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices['Galaxy S9+'], serviceWorkers: 'block' });
  await ctx.addInitScript(() => { Math.random = () => 0; });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('http://127.0.0.1:8770/index.html'); await page.waitForSelector('[data-act="add-building"]');
  await page.click('[data-act="add-building"]'); await page.fill('#new-building', 'Place Hall'); await page.click('[data-act="save-building"]'); await page.waitForTimeout(400);
  await page.fill('#date', '2026-12-04'); await page.dispatchEvent('#date', 'change'); await page.waitForTimeout(300);
  await page.click('[data-act="add-pt"]'); await page.fill('#ap-last', 'Duck'); await page.fill('#ap-first', 'Pat'); await page.fill('#ap-mrn', '9002'); await page.click('[data-act="add-pt-save"]'); await page.waitForTimeout(300);
  await page.locator('[data-act="open"]').nth(0).click();
  await page.waitForSelector('[data-act="loc"]'); await page.click('[data-act="loc"] >> nth=0'); await page.click('[data-act="pain-pick"][data-v="2"]'); await page.click('button.primary[data-act="pain"]'); await page.waitForSelector('#note');
  const keys = await page.$$eval('.dchip', (e) => e.map((x) => x.dataset.dkey));
  const missing = [], extra = [];
  for (const k of keys) {
    if ((await page.getAttribute(`.dchip[data-dkey="${k}"]`, 'aria-expanded')) !== 'true') await page.click(`.dchip[data-dkey="${k}"]`);
    await page.waitForTimeout(250);
    const n = await page.locator(`.dpanel .own-text[data-own="${k}"]`).count();
    if (k === 'reported') { if (n) extra.push(k); } else if (n !== 1) missing.push(k);
  }
  ok(keys.length >= 18 && !missing.length, `every button's panel has one box for his own words (${keys.length} buttons; missing: ${missing.join(',') || 'none'})`);
  ok(!extra.length, 'Reported keeps its own free-text box and gets no second one');
  // type in Therapy
  await page.click('.dchip[data-dkey="therapy"]'); await page.waitForSelector('.own-text[data-own="therapy"]');
  const above = await page.evaluate(() => document.querySelector('.own-box').getBoundingClientRect().top < document.querySelector('.dpanel .dnav').getBoundingClientRect().top);
  ok(above, 'the box sits at the bottom of the panel, above Clear / Next / Done');
  await page.click('.own-text[data-own="therapy"]'); await page.keyboard.type('wants more time in the gym', { delay: 5 }); await page.waitForTimeout(700);
  ok(await page.evaluate(() => document.activeElement && document.activeElement.dataset.own === 'therapy'), 'the cursor stays in the box while typing');
  ok(/Wants more time in the gym\./.test(await page.textContent('#detail-preview')), 'the sentence shows in "As it will be sent"');
  ok(!(await page.inputValue('#note')).includes('gym'), 'the note box itself is not changed');
  await page.click('.dpanel [data-dclose]'); await page.waitForTimeout(300);
  ok(/filled/.test(await page.getAttribute('.dchip[data-dkey="therapy"]', 'class')), 'the Therapy button shows as filled');
  ok(/Wants more time in the gym\./.test(await page.textContent('#srclist')), 'the sentence is in the list under the note');
  // it is still there after leaving and coming back
  await page.click('[data-act="done"]'); await page.waitForSelector('.pt-btn'); await page.locator('[data-act="open"]').nth(0).click(); await page.waitForSelector('#note');
  await page.click('.dchip[data-dkey="therapy"]'); await page.waitForSelector('.own-text[data-own="therapy"]');
  ok((await page.inputValue('.own-text[data-own="therapy"]')) === 'wants more time in the gym', 'the words are saved with the patient');
  await page.click('.dpanel [data-dclear]'); await page.waitForTimeout(400);
  ok((await page.inputValue('.own-text[data-own="therapy"]')) === '' && !/gym/.test(await page.textContent('#srclist')), 'Clear takes the words off');
  ok(errors.length === 0, 'no errors on the page: ' + errors.join(' | '));
  await browser.close();
  console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})().catch((e) => { console.log('FAIL crashed: ' + e.message.slice(0, 300)); process.exit(1); });
