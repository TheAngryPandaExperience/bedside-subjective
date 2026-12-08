// APP-12-08B: "Next line" in a button's own words - numbered lines, each deleted by itself, carried to the next visit.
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
  await page.fill('#date', '2026-12-08'); await page.dispatchEvent('#date', 'change'); await page.waitForTimeout(300);
  await page.click('[data-act="add-pt"]'); await page.fill('#ap-last', 'Duck'); await page.fill('#ap-first', 'Pat'); await page.fill('#ap-mrn', '9002'); await page.click('[data-act="add-pt-save"]'); await page.waitForTimeout(300);
  await page.locator('[data-act="open"]').nth(0).click();
  await page.waitForSelector('[data-act="loc"]'); await page.click('[data-act="loc"] >> nth=0'); await page.click('[data-act="pain-pick"][data-v="2"]'); await page.click('button.primary[data-act="pain"]'); await page.waitForSelector('#note');
  const T = '.own-text[data-own="therapy"]';
  const vals = () => page.$$eval(T, (e) => e.map((x) => x.value));
  const nums = () => page.$$eval('[data-ownbox="therapy"] .own-n', (e) => e.map((x) => x.textContent.trim()).join(' '));
  await page.click('.dchip[data-dkey="therapy"]'); await page.waitForSelector(T);
  ok((await vals()).length === 1 && (await nums()) === '1.', 'the box starts as one line, numbered 1.');
  const order = await page.$$eval('.dpanel .dnav button', (e) => e.map((x) => x.textContent.trim().replace(/ ›$/, '')));
  ok(order.indexOf('Next line') >= 0 && order.indexOf('Next line') === order.indexOf('Done') - 1, '"Next line" sits beside Done: ' + order.join(' | '));
  await page.click(T); await page.keyboard.type('wants more time in the gym', { delay: 3 }); await page.waitForTimeout(450);
  await page.click('.dpanel [data-ownadd="therapy"]'); await page.waitForTimeout(350);
  ok((await vals()).length === 2 && (await nums()) === '1. 2.', 'Next line makes line 2');
  ok(await page.evaluate(() => document.activeElement?.dataset.own === 'therapy' && document.activeElement?.dataset.i === '1'), 'and the cursor is in it');
  await page.keyboard.type('new walker ordered', { delay: 3 }); await page.waitForTimeout(300);
  await page.keyboard.press('Enter'); await page.waitForTimeout(450);
  ok((await vals()).join('|') === 'wants more time in the gym|new walker ordered|' && (await nums()) === '1. 2. 3.', 'Enter on the keyboard does the same: line 3');
  ok(await page.evaluate(() => document.activeElement?.dataset.i === '2'), 'the cursor moves to the new line');
  await page.keyboard.type('family to bring shoes', { delay: 3 }); await page.waitForTimeout(600);
  const prev = await page.textContent('#detail-preview');
  ok(/Wants more time in the gym\. New walker ordered\. Family to bring shoes\./.test(prev), 'the three lines are three sentences, in order, in "As it will be sent"');
  await page.click('[data-owndel="therapy"][data-i="1"]'); await page.waitForTimeout(450);
  ok((await vals()).join('|') === 'wants more time in the gym|family to bring shoes' && (await nums()) === '1. 2.', 'deleting line 2 leaves the others, renumbered');
  ok(!/walker ordered/.test(await page.textContent('#detail-preview')) && /Family to bring shoes\./.test(await page.textContent('#detail-preview')), 'and only that sentence leaves the note');
  await page.click('.dpanel [data-dclose]'); await page.waitForTimeout(300);
  await page.click('[data-act="done"]'); await page.waitForSelector('.pt-btn');

  // ---- the next visit ----
  await page.fill('#date', '2026-12-09'); await page.dispatchEvent('#date', 'change'); await page.waitForTimeout(400);
  await page.click('[data-act="rollover"]'); await page.waitForTimeout(600);
  const boxes = page.locator('.ro-row input[type="checkbox"]');
  for (let i = 0; i < await boxes.count(); i++) if (!(await boxes.nth(i).isChecked())) await boxes.nth(i).check();
  await page.locator('[data-act="ro-add"], [data-act="rollover-add"], button.primary').first().click(); await page.waitForTimeout(500);
  await page.waitForSelector('.pt-btn'); await page.locator('[data-act="open"]').nth(0).click(); await page.waitForTimeout(500);
  const carry = await page.$('[data-act="carry"]'); ok(!!carry, 'the next day offers to start from the last note'); if (carry) { await carry.click(); await page.waitForSelector('#note'); }
  ok(!/gym|shoes/.test(await page.inputValue('#note')), 'the carried note text does not hold his lines a second time');
  await page.click('.dchip[data-dkey="therapy"]'); await page.waitForSelector(T);
  ok((await vals()).join('|') === 'wants more time in the gym|family to bring shoes', 'the lines came along to the next visit: ' + (await vals()).join('|'));
  ok(/Carried from/.test(await page.textContent('[data-ownbox="therapy"]')), 'the box says they were carried');
  await page.click('[data-owndel="therapy"][data-i="0"]'); await page.waitForTimeout(450);
  const p2 = await page.textContent('#detail-preview');
  ok((await vals()).join('|') === 'family to bring shoes' && /Family to bring shoes\./.test(p2) && !/gym/.test(p2), 'one is deleted, the other continues');
  ok(errors.length === 0, 'no errors on the page: ' + errors.join(' | '));
  await browser.close();
  console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})().catch((e) => { console.log('FAIL crashed: ' + e.message.slice(0, 400)); process.exit(1); });
