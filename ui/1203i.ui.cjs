// Made-up data only. APP-12-03I: a clock-in is not lost when the app is open in two windows or comes back to the front.
const { chromium, devices } = require('playwright');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; } else { fail++; console.log('FAIL', m); } };
const U = 'http://127.0.0.1:8770/';
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices['Pixel 7'], serviceWorkers: 'block' });
  const a = await ctx.newPage();
  const errors = []; a.on('pageerror', (e) => errors.push(String(e)));
  await a.goto(U + 'index.html'); await a.waitForSelector('[data-act="add-building"]');
  for (const b of ['Test Hall', 'Quarry']) { await a.click('[data-act="add-building"]'); await a.fill('#new-building', b); await a.click('[data-act="save-building"]'); await a.waitForTimeout(350); }
  await a.locator('[data-act="building"]').nth(0).click(); await a.waitForTimeout(300);
  const card = async (p) => ((await p.textContent('#clock')) || '').replace(/\s+/g, ' ');
  // a second window of the app, opened before any clock-in: its copy of the times is old
  const b = await ctx.newPage(); b.on('pageerror', (e) => errors.push(String(e)));
  await b.goto(U + 'index.html'); await b.waitForSelector('#clock'); await b.waitForTimeout(400);
  await a.bringToFront();
  await a.click('[data-act="clock-in"]'); await a.waitForTimeout(300);
  ok((await card(a)).includes('Clocked in at'), 'clocked in at the first building');
  // the old window opens the same building: it shows the clock-in, not "Not clocked in"
  await b.bringToFront();
  await b.locator('[data-act="building"]').nth(1).click(); await b.waitForTimeout(300);
  await b.locator('[data-act="building"]').nth(0).click(); await b.waitForTimeout(400);
  ok((await card(b)).includes('Clocked in at'), 'another window of the app shows the clock-in when the building is opened');
  // the old window clocks in at the other building: the first building's time is not erased
  await b.locator('[data-act="building"]').nth(1).click(); await b.waitForTimeout(300);
  await b.click('[data-act="clock-in"]'); await b.waitForTimeout(300);
  await a.bringToFront(); await a.reload(); await a.waitForSelector('#clock'); await a.waitForTimeout(400);
  await a.locator('[data-act="building"]').nth(0).click(); await a.waitForTimeout(300);   // the other window left Quarry open
  ok((await card(a)).includes('Time at Test Hall') && (await card(a)).includes('Clocked in at'), 'a clock-in made in one window is not erased by a change made in another');
  await a.locator('[data-act="building"]').nth(1).click(); await a.waitForTimeout(300);
  ok((await card(a)).includes('Time at Quarry') && (await card(a)).includes('Clocked in at'), 'and the other building keeps its own');
  // coming back to the front reads the stored times again
  await a.locator('[data-act="building"]').nth(0).click(); await a.waitForTimeout(300);
  await b.bringToFront(); await b.locator('[data-act="building"]').nth(0).click(); await b.waitForTimeout(300);
  await b.click('[data-act="clock-out"]'); await b.waitForTimeout(300);
  await a.bringToFront(); await a.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await a.waitForTimeout(400);
  ok(!(await card(a)).includes('still in') && (await card(a)).includes('Clock in again'), 'back at the front, the card shows the times as they are stored now');
  // an emptied In box does not erase the clock-in
  const before = await a.inputValue('#clock input[data-clock="in"]');
  await a.evaluate(() => { const el = document.querySelector('#clock input[data-clock="in"]'); el.value = ''; el.dispatchEvent(new Event('change', { bubbles: true })); });
  await a.waitForTimeout(400);
  ok(before && (await a.inputValue('#clock input[data-clock="in"]')) === before, `an emptied In box keeps the clock-in (${before})`);
  await a.fill('#clock input[data-clock="in"]', '07:15'); await a.dispatchEvent('#clock input[data-clock="in"]', 'change'); await a.waitForTimeout(300);
  await a.reload(); await a.waitForSelector('#clock'); await a.waitForTimeout(300);
  ok((await a.inputValue('#clock input[data-clock="in"]')) === '07:15', 'a time typed by hand is still saved');
  await a.click('[data-act="clock-del"]'); await a.waitForTimeout(300);
  ok((await card(a)).includes('Not clocked in'), 'Remove still takes a time out');
  ok(!errors.length, 'no page errors: ' + errors.join('; '));
  console.log(`ui 12-03i: ${pass} passed, ${fail} failed`);
  await browser.close();
  process.exit(fail ? 1 : 0);
})();
