// Made-up patients only. APP-12-07A: every patient's room can be added or changed in "Edit name / room", and it carries to the next day.
const { chromium, devices } = require('playwright');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; } else { fail++; console.log('FAIL', m); } };
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices['Pixel 7'], serviceWorkers: 'block' });
  await ctx.addInitScript(() => { Math.random = () => 0; });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('http://127.0.0.1:8770/index.html'); await page.waitForSelector('[data-act="add-building"]');
  await page.click('[data-act="add-building"]'); await page.fill('#new-building', 'Place Hall'); await page.click('[data-act="save-building"]'); await page.waitForTimeout(400);
  const setDate = async (d) => { await page.fill('#date', d); await page.dispatchEvent('#date', 'change'); await page.waitForTimeout(300); };
  await setDate('2026-12-04');
  // a patient added with NO room (as the older patients were)
  await page.click('[data-act="add-pt"]'); await page.fill('#ap-last', 'Duck'); await page.fill('#ap-first', 'Pat'); await page.fill('#ap-mrn', '9002'); await page.click('[data-act="add-pt-save"]'); await page.waitForTimeout(300);
  const row = () => page.locator('[data-act="open"] .name').first().textContent();
  ok(/\[\s*\]/.test(await row()), 'a patient with no room shows an empty bracket: ' + await row());
  await page.locator('[data-act="open"]').first().click(); await page.waitForSelector('[data-act="edit-pt"]');
  ok(/room/i.test(await page.textContent('[data-act="edit-pt"]')), 'the button says it edits the room too');
  await page.click('[data-act="edit-pt"]');
  ok(await page.isVisible('#ep-room') && (await page.inputValue('#ep-room')) === '', 'a patient with no room gets an empty Room box');
  await page.fill('#ep-room', '212-2'); await page.click('[data-act="edit-pt-save"]'); await page.waitForTimeout(400);
  ok(/\[212-2\]/.test(await page.textContent('h1.mono')), 'the room is added: ' + await page.textContent('h1.mono'));
  await page.click('[data-act="edit-pt"]');
  ok((await page.inputValue('#ep-room')) === '212-2' && (await page.inputValue('#ep-last')) === 'Duck' && (await page.inputValue('#ep-mrn')) === '9002', 'the box shows the saved room; the name and MRN are untouched');
  await page.fill('#ep-room', '118-1'); await page.click('[data-act="edit-pt-save"]'); await page.waitForTimeout(400);
  ok(/\[118-1\]/.test(await page.textContent('h1.mono')), 'the room can be changed later');
  await page.click('[data-act="back"]'); await page.waitForTimeout(300);
  ok(/\[118-1\] Duck, Pat \(9002\)/.test(await row()), 'the list shows the new room: ' + await row());
  // it carries to the next day
  await setDate('2026-12-05'); await page.click('[data-act="rollover"]'); await page.waitForTimeout(600);
  const boxes = page.locator('.ro-row input[type="checkbox"]');
  if (await boxes.count()) { if (!(await boxes.first().isChecked())) await boxes.first().check(); }
  const add = page.locator('[data-act="ro-add"], [data-act="rollover-add"], button.primary').first();
  await add.click(); await page.waitForTimeout(500);
  ok(/\[118-1\] Duck, Pat \(9002\)/.test(await row().catch(() => '')), 'rolled over to the next day with the same room: ' + await row().catch(() => '(no row)'));
  // and it can be cleared
  await page.locator('[data-act="open"]').first().click(); await page.waitForSelector('[data-act="edit-pt"]');
  await page.click('[data-act="edit-pt"]'); await page.fill('#ep-room', ''); await page.click('[data-act="edit-pt-save"]'); await page.waitForTimeout(400);
  ok(/\[\s*\]/.test(await page.textContent('h1.mono')), 'an emptied Room box takes the room off');
  ok(errors.length === 0, 'no page errors: ' + errors.join(' | '));
  console.log(`${pass} passed, ${fail} failed`);
  await browser.close();
  process.exit(fail ? 1 : 0);
})();
