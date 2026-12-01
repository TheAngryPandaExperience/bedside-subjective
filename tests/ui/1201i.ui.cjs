// Made-up patients only (the demo). APP-12-01I: a tap on a pain choice or a medication does not move the page or the list.
const { chromium, devices } = require('playwright');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; } else { fail++; console.log('FAIL', m); } };
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices['Pixel 7'], viewport: { width: 390, height: 520 }, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('http://127.0.0.1:8765/demo.html'); await page.waitForSelector('.pt-btn');
  await page.waitForFunction(() => /patients in the chart/.test(document.querySelector('#app').textContent), null, { timeout: 15000 });
  const y = () => page.evaluate(() => Math.round(window.scrollY));
  const top = (sel) => page.locator(sel).first().evaluate((e) => Math.round(e.getBoundingClientRect().top));
  // the first pain screen of a new patient (no note yet)
  await page.click('.pt-btn >> nth=2'); await page.waitForSelector('[data-act="loc"]'); await page.click('[data-act="loc"]'); await page.waitForSelector('[data-act="pain-type"]');
  await page.click('[data-act="pain-pick"][data-v="6"]');
  await page.locator('[data-act="pain-type"]').last().scrollIntoViewIfNeeded(); await page.waitForTimeout(200);
  const types = await page.locator('[data-act="pain-type"]').evaluateAll((els) => els.map((e) => e.dataset.v));
  let y0 = await y(), t0 = await top(`[data-act="pain-type"][data-v="${types[0]}"]`);
  ok(y0 > 50, 'the pain types are below the first screenful (scrolled ' + y0 + 'px)');
  for (const v of types.slice(0, 3)) { await page.click(`[data-act="pain-type"][data-v="${v}"]`); await page.waitForTimeout(250); }
  ok(Math.abs(await y() - y0) <= 2 && Math.abs(await top(`[data-act="pain-type"][data-v="${types[0]}"]`) - t0) <= 2, `three pain types tapped on the first pain screen: the page did not move (${y0} -> ${await y()})`);
  ok((await page.locator('[data-act="pain-type"].on').count()) === 3, 'all three are on');
  await page.locator('[data-act="pain-site"][data-v="wrist"]').scrollIntoViewIfNeeded(); await page.waitForTimeout(200);
  y0 = await y();
  await page.click('[data-act="pain-site"][data-v="wrist"]'); await page.waitForTimeout(250);
  ok(Math.abs(await y() - y0) <= 2, `a place tapped: the page stays there too (${y0} -> ${await y()})`);
  await page.click('button.primary[data-act="pain"]'); await page.waitForSelector('#note'); await page.waitForTimeout(300);
  // the pain panel on the note screen
  const f = await page.$('[data-chipsfold][aria-expanded="false"]'); if (f) await f.click();
  await page.click('.dchip[data-dkey="pain"]'); await page.waitForSelector('.dpanel [data-act="pain-type"]');
  await page.locator('.dpanel [data-act="pain-type"]').last().scrollIntoViewIfNeeded(); await page.waitForTimeout(200);
  y0 = await y(); t0 = await top(`.dpanel [data-act="pain-type"][data-v="${types[3] || types[0]}"]`);
  await page.click(`.dpanel [data-act="pain-type"][data-v="${types[3] || types[0]}"]`); await page.waitForTimeout(300);
  ok(Math.abs(await top(`.dpanel [data-act="pain-type"][data-v="${types[3] || types[0]}"]`) - t0) <= 3, `a pain type tapped in the pain panel: the button stays under the finger (${t0} -> ${await top(`.dpanel [data-act="pain-type"][data-v="${types[3] || types[0]}"]`)})`);
  // the medication list
  await page.setViewportSize({ width: 390, height: 300 }); // a short screen, so the three demo medications need scrolling
  await page.click('.dchip[data-dkey="meds"]'); await page.waitForSelector('#chartlist [data-tap="meds"]');
  const st = (id) => page.evaluate((i) => Math.round(document.getElementById(i).scrollTop), id);
  await page.evaluate(() => { const l = document.getElementById('chartlist'); l.scrollTop = l.scrollHeight; });
  await page.waitForTimeout(150);
  await page.locator('#chartlist [data-tap="meds"]').last().scrollIntoViewIfNeeded(); await page.waitForTimeout(200);
  const s0 = await st('chartlist'); y0 = await y();
  ok(s0 > 0, 'the medication list is scrolled down (' + s0 + 'px)');
  await page.locator('#chartlist [data-tap="meds"]').last().evaluate((e) => e.click()); await page.waitForTimeout(300); // a plain tap: the test tool's own click scrolls a button out from under the bottom bar first
  ok(Math.abs(await st('chartlist') - s0) <= 2 && Math.abs(await y() - y0) <= 2, `a medication tapped: the list and the page stay where they were (list ${s0} -> ${await st('chartlist')}, page ${y0} -> ${await y()})`);
  ok((await page.locator('#chartlist [data-tap="meds"].on').count()) === 1, 'and it is marked');
  await page.click('[data-medsview="class"]'); await page.waitForSelector('#classlist');
  await page.evaluate(() => { const l = document.getElementById('classlist'); l.scrollTop = l.scrollHeight; });
  await page.waitForTimeout(150);
  const c0 = await st('classlist');
  await page.locator('#classlist [data-cont]').last().evaluate((e) => e.click()); await page.waitForTimeout(300);
  ok(Math.abs(await st('classlist') - c0) <= 2, `Continue tapped in the by-class list: it stays where it was (${c0} -> ${await st('classlist')})`);
  ok(errors.length === 0, 'no errors: ' + errors.join(' | '));
  await browser.close();
  console.log(`${pass} passed, ${fail} failed`);
  if (fail) process.exit(1);
})();
