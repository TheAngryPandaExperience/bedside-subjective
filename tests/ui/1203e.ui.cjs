// Made-up patients only (the demo). APP-12-03E: Roll over checks today's roster in the computer's roster folder -
// on both (ticked), new on the roster (ticked), not on the roster (NOT ticked), same name with another MRN (both shown, with a note).
const { chromium, devices } = require('playwright');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; } else { fail++; console.log('FAIL', m); } };
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices['Pixel 7'], serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('http://127.0.0.1:8765/demo.html'); await page.waitForSelector('.pt-btn');
  // today's list: the six demo patients, plus one who is not on the roster and one with a roster name but another MRN
  const add = async (last, first, mrn) => { await page.click('[data-act="add-pt"]'); await page.fill('#ap-last', last); await page.fill('#ap-first', first); await page.fill('#ap-mrn', mrn); await page.click('[data-act="add-pt-save"]'); await page.waitForTimeout(300); };
  await add('Zed', 'Zara', '9999'); await add('Flintstone', 'Fred', '5555');
  ok((await page.locator('.pt-btn').count()) === 8, 'today has eight patients');
  // tomorrow
  const tomorrow = await page.evaluate(() => { const d = new Date(); d.setDate(d.getDate() + 1); return d.toLocaleDateString('en-CA'); });
  await page.fill('#date', tomorrow); await page.dispatchEvent('#date', 'change'); await page.waitForTimeout(600);
  ok((await page.locator('.pt-btn').count()) === 0, 'tomorrow starts empty');
  await page.click('[data-act="rollover"]'); await page.waitForSelector('#ro-roster b', { timeout: 15000 });
  ok(/Roster found: .*8 on the roster/.test(await page.textContent('#ro-roster')), 'it says which roster was found: ' + (await page.textContent('#ro-roster')).trim());
  const rowsOf = (id) => page.locator(`#${id} .ro-row`).evaluateAll((els) => els.map((e) => [e.querySelector('.mono').textContent, e.querySelector('input').checked]));
  const both = await rowsOf('ro-both'), nw = await rowsOf('ro-new'), gone = await rowsOf('ro-gone');
  ok(both.length === 6 && both.every((r) => r[1]), 'on both: six, all ticked');
  ok(nw.length === 2 && nw.every((r) => r[1]) && nw.some((r) => /Flintstone, Fred \(1001\)/.test(r[0])) && nw.some((r) => /Rubble, Barney \(1002\)/.test(r[0])), 'new on the roster: two, ticked: ' + JSON.stringify(nw));
  ok(gone.length === 2 && gone.every((r) => !r[1]) && gone.some((r) => /Zed, Zara \(9999\)/.test(r[0])) && gone.some((r) => /Flintstone, Fred \(5555\)/.test(r[0])), 'not on the roster: two, NOT ticked: ' + JSON.stringify(gone));
  ok(/another MRN there \(5555\)/.test(await page.textContent('#ro-new')) && /roster has this name with MRN 1001/.test(await page.textContent('#ro-gone')), 'the same name with another MRN is not joined: both rows say so');
  ok(/^Add 8 to /.test(await page.textContent('#ro-addbtn')), 'the button counts the ticked ones: ' + await page.textContent('#ro-addbtn'));
  await page.locator('#ro-gone .ro-row', { hasText: 'Zed' }).locator('input').check();
  ok(/^Add 9 to /.test(await page.textContent('#ro-addbtn')), 'ticking a not-on-roster patient keeps it: ' + await page.textContent('#ro-addbtn'));
  await page.click('[data-act="ro-add"]'); await page.waitForSelector('.pt-btn');
  const names = (await page.locator('.pt-btn .name').allTextContents()).join(' | ');
  ok((await page.locator('.pt-btn').count()) === 9, 'nine are on tomorrow\'s list');
  ok(/Zed/.test(names) && /Rubble/.test(names) && !/5555/.test(names), 'kept Zed, added the new ones, left the unticked one off: ' + names);
  // again: everyone is already here
  await page.click('[data-act="rollover"]'); await page.waitForSelector('#ro-roster b');
  ok(/^Add 0 to /.test(await page.textContent('#ro-addbtn')) && (await page.locator('#ro-both .ro-row input:disabled').count()) === 6, 'opened again: those already on the day are greyed and not counted');
  ok(!errors.length, 'no page errors ' + errors.join(' | '));
  console.log(`1203e ui: ${pass} passed, ${fail} failed`);
  await browser.close(); process.exit(fail ? 1 : 0);
})();
