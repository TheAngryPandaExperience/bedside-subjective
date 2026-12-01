// Made-up patients only. The demo (demo.html): its own storage, made-up buildings and patients, the computer answered on
// the phone, nothing sent anywhere, Start over, and it opens with no connection. The real app is not touched. (APP-11-28A)
const { chromium, devices } = require('playwright');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; } else { fail++; console.log('FAIL', m); } };
const BASE = 'http://127.0.0.1:8765/';
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices['Galaxy S9+'], serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  const outside = []; page.on('request', (r) => { if (!r.url().startsWith(BASE) && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) outside.push(r.url()); });
  await page.goto(BASE + 'demo.html'); await page.waitForSelector('.pt-btn');
  ok((await page.textContent('#demo-bar')).includes('DEMO') && (await page.textContent('#demo-bar')).includes('nothing is sent'), 'a bar at the top says it is a demo and nothing is sent');
  const names = () => page.$$eval('.pt-btn .name', (els) => els.map((e) => e.textContent.trim()));
  let list = await names();
  ok(list.length === 6 && list[0] === '1. [101-A] Mouse, Mickey (7961):', 'it opens on today with six made-up patients, rooms in the bracket');
  ok((await page.textContent('.pt-btn')).includes('Done') && (await page.textContent('#app')).includes('Maple Grove Rehab') && (await page.textContent('#app')).includes('Cedar Point Care'), 'two made-up buildings; the first patient is already documented');
  ok(!(await page.textContent('#app')).includes('Not sent from other days'), 'yesterday counts as sent, so it does not open on a warning');
  // the "computer" answers from the phone: charts and the roster arrive by themselves
  await page.waitForFunction(() => /8 patients in the chart/.test(document.querySelector('#app').textContent), null, { timeout: 15000 });
  ok(true, 'the Dx and Meds chart for the building arrives with no computer');
  // Dx on a patient
  await page.click('.pt-btn >> nth=1'); await page.waitForSelector('[data-act="back"]');   // the patient whose note is already started
  if (!(await page.isVisible('[data-dkey="dx"]'))) { const f = await page.$('[data-chipsfold]'); if (f) { await f.click(); await page.waitForTimeout(300); } }
  const dxBtn = await page.$('[data-dkey="dx"]');
  ok(!!dxBtn, 'a patient has a Dx button');
  if (dxBtn) { await dxBtn.click(); await page.waitForTimeout(600); ok((await page.textContent('#app')).includes('Pneumonia, unspecified organism'), 'Dx shows that made-up patient\'s diagnoses'); }
  await page.click('[data-act="back"]'); await page.waitForSelector('.pt-btn');
  // a patient not started yet is offered yesterday's note
  await page.click('.pt-btn >> nth=2'); await page.waitForSelector('[data-act="back"]');
  ok((await page.textContent('#app')).includes('Last note') && (await page.textContent('#app')).includes('Start from last note'), 'a patient seen yesterday is offered "Start from last note"');
  await page.click('[data-act="back"]'); await page.waitForSelector('.pt-btn');
  // the roster: two more patients
  await page.click('[data-act="import"]'); await page.waitForSelector('[data-act="roster-load"]', { timeout: 15000 });
  ok(/8 patients/.test(await page.textContent('#rosterbox')), 'Load patients offers a roster with eight patients');
  await page.click('[data-act="roster-load"]'); await page.waitForSelector('[data-act="add-roster"]');
  await page.click('[data-act="add-roster"]'); await page.waitForSelector('.pt-btn');
  list = await names();
  ok(list.length === 8 && list.some((x) => x.includes('Flintstone, Fred (1001)')) && list.some((x) => x.includes('[204-A] Rubble, Barney')), 'loading it adds the two who were not on the list, with their rooms');
  // Send: answered on the phone
  await page.click('[data-act="send"]'); await page.waitForTimeout(1200);
  for (const again of ['send-blanks', 'send-clashes']) { const b = await page.$(`[data-act="${again}"]`); if (b) { await b.click(); await page.waitForTimeout(1200); } }
  const body = await page.textContent('#app');
  ok(body.includes('demo - nothing was sent') && body.includes('DEMO - nothing left this phone'), 'Send shows a receipt that says nothing left the phone');
  ok(outside.length === 0, 'no request went anywhere but the app\'s own files: ' + outside.slice(0, 3).join(' '));
  // the real app, same phone: its own storage
  const real = await ctx.newPage();
  await real.goto(BASE + 'index.html'); await real.waitForSelector('[data-act="add-building"]');
  ok(!(await real.$('#demo-bar')) && !(await real.$('.pt-btn')) && !(await real.textContent('#app')).includes('Maple Grove'), 'the real app has no demo bar and none of the demo\'s buildings or patients');
  await real.click('[data-act="add-building"]'); await real.fill('#new-building', 'Real Hall'); await real.click('[data-act="save-building"]'); await real.waitForTimeout(400);
  await real.click('[data-act="add-pt"]'); await real.fill('#ap-last', 'Jetson'); await real.fill('#ap-first', 'Elroy'); await real.fill('#ap-mrn', '3003'); await real.click('[data-act="add-pt-save"]'); await real.waitForTimeout(400);
  // Start over in the demo
  await page.click('#demo-reset'); await page.waitForTimeout(200);
  ok((await page.textContent('#demo-reset')).includes('Tap again'), 'Start over asks for a second tap');
  await page.click('#demo-reset'); await page.waitForSelector('.pt-btn');
  list = await names();
  ok(list.length === 6 && !(await page.textContent('#app')).includes('nothing was sent'), 'Start over puts back the six patients and clears the send');
  ok(!(await page.textContent('#app')).includes('Real Hall'), 'the demo never shows the real app\'s building');
  await real.reload(); await real.waitForSelector('.pt-btn');
  ok((await real.textContent('#app')).includes('Real Hall') && (await real.$$('.pt-btn')).length === 1 && (await real.textContent('.pt-btn')).includes('Jetson, Elroy'), 'Start over in the demo erased nothing in the real app');
  ok(errors.length === 0, 'no page errors ' + errors.join(' | '));
  await ctx.close();
  // with no connection: open once, then again offline
  const ctx2 = await browser.newContext({ ...devices['Galaxy S9+'], serviceWorkers: 'allow' });
  const p2 = await ctx2.newPage();
  await p2.goto(BASE + 'demo.html'); await p2.waitForSelector('.pt-btn');
  await p2.evaluate(() => navigator.serviceWorker.ready); await p2.waitForTimeout(1500);
  await ctx2.setOffline(true);
  await p2.reload(); await p2.waitForSelector('.pt-btn', { timeout: 15000 });
  ok((await p2.$$('.pt-btn')).length === 6 && !!(await p2.$('#demo-bar')), 'after one visit the demo opens with no connection');
  await p2.click('[data-act="charts-all"]').catch(() => {}); await p2.waitForTimeout(1500);
  ok(/8 patients in the chart/.test(await p2.textContent('#app')), 'and the charts still work with no connection');
  console.log(`${pass} passed, ${fail} failed`);
  await browser.close();
  process.exit(fail ? 1 : 0);
})();
