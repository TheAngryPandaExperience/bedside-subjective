// Made-up patients only (the demo). APP-12-03A: buildings today - pick which buildings show, the rest fold away,
// it stays after a reload, and loading patients or adding a building puts that building on today's list.
const { chromium, devices } = require('playwright');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; } else { fail++; console.log('FAIL', m); } };
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices['Pixel 7'], serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('http://127.0.0.1:8765/demo.html'); await page.waitForSelector('.pt-btn');
  const chips = () => page.locator('.buildings .bchip:not(.add)').evaluateAll((els) => els.map((e) => e.textContent.replace(/\s*\d+\/\d+.*$/, '').trim()));
  const today = () => page.evaluate(() => new Promise((res) => { const r = indexedDB.open('bedside-demo'); r.onsuccess = () => { const q = r.result.transaction('kv').objectStore('kv').get('settings'); q.onsuccess = () => res(q.result.todayBuildings); }; }));
  // before anything is picked: as it always was
  ok((await chips()).length === 2, 'nothing picked yet: both buildings show');
  ok((await page.locator('#todaylabel').count()) === 0 && (await page.locator('[data-act="bld-all"]').count()) === 0, 'no "Buildings today" label and no "Show all" yet');
  // pick today
  await page.click('[data-act="today-pick"]'); await page.waitForSelector('#todaypick');
  ok((await page.locator('#todaypick .opt.on').count()) === 1 && /Maple Grove/.test(await page.locator('#todaypick .opt.on').textContent()), 'the list opens with the building that has patients ticked');
  ok((await page.locator('#todaypick .opt').count()) === 2, 'every building is in the list');
  await page.click('[data-act="today-done"]'); await page.waitForSelector('#todaylabel');
  ok(JSON.stringify(await chips()) === JSON.stringify(['Maple Grove Rehab']), 'Done: only today\'s building shows (' + (await chips()).join(', ') + ')');
  ok(/Show all 2/.test(await page.locator('[data-act="bld-all"]').textContent()), '"Show all 2" is offered');
  ok((await page.locator('[data-act="add-building"]').count()) === 1 && (await page.locator('[data-act="manage-buildings"]').count()) === 1, '+ Building and Manage are still there');
  ok((await page.locator('.pt-btn').count()) > 0, 'the patient list is still on the screen');
  // show all, go to a folded building
  await page.click('[data-act="bld-all"]');
  ok((await chips()).length === 2 && /Show fewer/.test(await page.locator('[data-act="bld-all"]').textContent()), 'Show all: both buildings, and "Show fewer"');
  await page.click('.bchip[data-b="Cedar Point Care"]'); await page.waitForFunction(() => document.querySelector('.bchip.on')?.dataset.b === 'Cedar Point Care');
  ok((await chips()).length === 2, 'the open building shows even though it is not on today\'s list');
  ok(JSON.stringify(await today()) === JSON.stringify(['Maple Grove Rehab']), 'only visiting a building does not put it on today\'s list');
  await page.click('.bchip[data-b="Maple Grove Rehab"]'); await page.waitForFunction(() => document.querySelector('.bchip.on')?.dataset.b === 'Maple Grove Rehab');
  ok(JSON.stringify(await chips()) === JSON.stringify(['Maple Grove Rehab']), 'back at a today building: the other one folds away again');
  // stays after a reload
  await page.reload(); await page.waitForSelector('.pt-btn');
  ok(JSON.stringify(await chips()) === JSON.stringify(['Maple Grove Rehab']) && (await page.locator('#todaylabel').count()) === 1, 'after closing and opening the app the same buildings show');
  // loading patients at a folded building adds it
  await page.click('[data-act="bld-all"]'); await page.click('.bchip[data-b="Cedar Point Care"]'); await page.waitForFunction(() => document.querySelector('.bchip.on')?.dataset.b === 'Cedar Point Care');
  await page.click('[data-act="import"][data-kind="roster"]'); await page.waitForSelector('[data-act="roster-load"]:not([disabled])', { timeout: 15000 });
  await page.click('[data-act="roster-load"]'); await page.waitForSelector('.review-row');
  await page.click('[data-act="add-roster"]'); await page.waitForSelector('.pt-btn');
  ok(JSON.stringify(await today()) === JSON.stringify(['Maple Grove Rehab', 'Cedar Point Care']), 'patients loaded at Cedar Point: it is on today\'s list now');
  ok((await chips()).length === 2 && (await page.locator('[data-act="bld-all"]').count()) === 0, 'both show and nothing is left to fold');
  // a new building is on today's list
  await page.click('[data-act="add-building"]'); await page.fill('#new-building', 'Test Home'); await page.click('[data-act="save-building"]');
  await page.waitForFunction(() => document.querySelector('.bchip.on')?.dataset.b === 'Test Home');
  ok((await today()).includes('Test Home'), 'a building just added is on today\'s list');
  // untick one, then show every building always
  await page.click('[data-act="today-pick"]'); await page.click('#todaypick .opt[data-b="Cedar Point Care"]'); await page.click('[data-act="today-done"]');
  await page.click('.bchip[data-b="Maple Grove Rehab"]'); await page.waitForFunction(() => document.querySelector('.bchip.on')?.dataset.b === 'Maple Grove Rehab');
  ok(JSON.stringify(await chips()) === JSON.stringify(['Maple Grove Rehab', 'Test Home']), 'Cedar Point unticked: it folds away (' + (await chips()).join(', ') + ')');
  await page.click('[data-act="today-pick"]'); await page.click('[data-act="today-clear"]'); await page.waitForSelector('#todaypick', { state: 'detached' }); await page.waitForTimeout(200);
  ok((await chips()).length === 3 && (await page.locator('#todaylabel').count()) === 0 && (await today()) === null, '"Always show every building" puts it back the way it was');
  ok(!errors.length, 'no page errors ' + errors.join(' | '));
  console.log(`1203a ui: ${pass} passed, ${fail} failed`);
  await browser.close(); process.exit(fail ? 1 : 0);
})();
