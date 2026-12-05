// Made-up patients only. Drives the real app: clocked in by itself when the first patient at a building is saved today
// and no time is on the clock; the Clock in button still works; a removed time does not come back (APP-12-01D).
const { chromium, devices } = require('playwright');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; } else { fail++; console.log('FAIL', m); } };
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices['Pixel 7'], serviceWorkers: 'block' });
  await ctx.addInitScript(() => { Math.random = () => 0; });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('http://127.0.0.1:8765/index.html'); await page.waitForSelector('[data-act="add-building"]');
  const addBuilding = async (n) => { await page.click('[data-act="add-building"]'); await page.fill('#new-building', n); await page.click('[data-act="save-building"]'); await page.waitForTimeout(400); };
  const addPt = async (l, m) => { await page.click('[data-act="add-pt"]'); await page.fill('#ap-last', l); await page.fill('#ap-first', 'Pat'); await page.fill('#ap-mrn', m); await page.click('[data-act="add-pt-save"]'); await page.waitForTimeout(300); };
  const fresh = async () => { await page.waitForSelector('[data-act="loc"]'); await page.click('[data-act="loc"]'); await page.click('[data-act="pain-pick"][data-v="2"]'); await page.click('button.primary[data-act="pain"]'); await page.waitForSelector('#note'); await page.waitForTimeout(500); };
  const back = async () => { await page.goBack(); await page.waitForSelector('[data-act="open"]'); await page.waitForTimeout(200); };
  const clock = async () => (await page.textContent('#clock')) || '';
  const segs = async () => page.evaluate(async () => { const s = await import('./js/store.js'); const c = await s.getClock(); delete c._first; return c; }); // version 58: the kept first clock-ins are apart from the times
  const setDate = async (d) => { await page.fill('#date', d); await page.dispatchEvent('#date', 'change'); await page.waitForTimeout(300); };
  const today = await page.evaluate(() => new Date().toLocaleDateString('en-CA'));
  const hm = () => page.evaluate(() => { const n = new Date(); return n.getHours() * 60 + n.getMinutes(); });
  const mins = (t) => +t.slice(0, 2) * 60 + +t.slice(3);

  await addBuilding('Clock Hall'); await addPt('Duck', '9002'); await addPt('Goof', '9003');
  ok((await clock()).includes('Not clocked in') && (await clock()).includes('Clock in now'), 'adding patients does not clock in; the Clock in button is there');
  ok(Object.keys(await segs()).length === 0, 'nothing is on the clock yet');
  await page.locator('[data-act="open"]').nth(0).click(); await fresh();
  const s1 = await segs(); const k1 = Object.keys(s1)[0] || '';
  ok(Object.keys(s1).length === 1 && k1.startsWith(today + '|') && s1[k1].length === 1 && s1[k1][0].out === '', 'saving the first patient today clocks in for that building: ' + JSON.stringify(s1));
  ok(Math.abs(mins(s1[k1][0].in) - await hm()) <= 1, 'at the time it was saved');
  ok((await page.textContent('body')).includes('Clocked in at') && (await page.textContent('body')).includes('first patient saved at Clock Hall'), 'a message says so, with the building');
  await back();
  ok((await clock()).includes('Clocked in at') && (await clock()).includes('Clock out now'), 'the list screen shows it clocked in, with Clock out');
  await page.locator('[data-act="open"]').nth(1).click(); await fresh(); await back();
  ok((await segs())[k1].length === 1, 'the second patient does not clock in again');

  // he removes the time: it does not come back
  if (!(await page.$('[data-act="clock-del"]'))) { await page.click('[data-act="fold"][data-k="clock"]'); await page.waitForTimeout(200); }
  await page.click('[data-act="clock-del"]'); await page.waitForTimeout(300);
  ok(Object.keys(await segs()).length === 0 && (await clock()).includes('Not clocked in'), 'he removes the time');
  await page.locator('[data-act="open"]').nth(0).click(); await page.waitForSelector('#note');
  await page.fill('#note', 'Pt assessed up in chair. No new complaints today.'); await page.waitForTimeout(900); await back();
  ok(Object.keys(await segs()).length === 0, 'saving a patient again does not put it back');
  await page.click('[data-act="clock-in"]'); await page.waitForTimeout(300);
  ok(Object.values(await segs())[0]?.length === 1 && (await clock()).includes('Clock out now'), 'the Clock in button still works by hand');

  // a second building the same day: its own clock, by itself
  await addBuilding('Second Hall'); await addPt('Mouse', '9010');
  ok((await clock()).includes('Not clocked in'), 'a second building starts not clocked in');
  await page.locator('[data-act="open"]').nth(0).click(); await fresh(); await back();
  const s2 = await segs();
  ok(Object.keys(s2).length === 2 && Object.values(s2).every((x) => x.length === 1), 'its first saved patient clocks in for that building too: ' + JSON.stringify(Object.keys(s2)));

  // already clocked in by hand: nothing is added
  await addBuilding('Third Hall'); await page.click('[data-act="clock-in"]'); await page.waitForTimeout(300);
  await addPt('Bird', '9020'); await page.locator('[data-act="open"]').nth(0).click(); await fresh(); await back();
  const s3 = await segs(); const k3 = Object.keys(s3).find((k) => !Object.keys(s2).includes(k));
  ok(s3[k3].length === 1, 'clocked in by hand first: saving the first patient adds no second time');

  // another date: never
  await addBuilding('Fourth Hall'); await setDate('2026-11-20'); await addPt('Cat', '9030');
  await page.locator('[data-act="open"]').nth(0).click(); await fresh(); await back();
  ok(!Object.keys(await segs()).some((k) => k.startsWith('2026-11-20|')), 'a note for another date does not clock in');

  // the setting
  await setDate(today);
  await page.click('[data-act="settings"]'); await page.waitForSelector('#s-autoclock');
  ok(await page.isChecked('#s-autoclock'), 'the setting is on by default');
  await page.uncheck('#s-autoclock'); await page.click('[data-act="save-settings"]'); await page.waitForTimeout(500);
  if (!(await page.$('[data-act="add-building"]'))) await page.goBack();
  await page.waitForSelector('[data-act="add-building"]');
  await addBuilding('Fifth Hall'); await addPt('Dog', '9040');
  const before = Object.keys(await segs()).length;
  await page.locator('[data-act="open"]').nth(0).click(); await fresh(); await back();
  ok(Object.keys(await segs()).length === before && (await clock()).includes('Not clocked in'), 'with the setting off, saving the first patient does not clock in');
  ok(errors.length === 0, 'no page errors: ' + errors.join(' | '));
  console.log(`ui 12-01D: ${pass} passed, ${fail} failed`);
  await browser.close(); process.exit(fail ? 1 : 0);
})();
