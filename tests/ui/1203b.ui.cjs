// Made-up patients only (the demo). APP-12-03B: one "Reported" button (Nursing / Patient / Therapy / Free text) and the
// therapy choices: Ambulated / Wheeled, feet, Walker / Cane, "Did not participate in therapy today due to:" with reasons.
const { chromium, devices } = require('playwright');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; } else { fail++; console.log('FAIL', m); } };
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices['Pixel 7'], serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('http://127.0.0.1:8765/demo.html'); await page.waitForSelector('.pt-btn');
  await page.click('.pt-btn >> nth=2'); await page.waitForSelector('[data-act="loc"]'); await page.click('[data-act="loc"]'); await page.waitForSelector('[data-act="pain-pick"]');
  await page.click('[data-act="pain-pick"][data-v="2"]'); await page.click('button.primary[data-act="pain"]'); await page.waitForSelector('#note'); await page.waitForTimeout(300);
  const f = await page.$('[data-chipsfold][aria-expanded="false"]'); if (f) await f.click();
  const prev = async () => { await page.waitForTimeout(450); return page.locator('#detail-preview').textContent(); };
  const keys = await page.locator('[data-dkey]').evaluateAll((els) => els.map((e) => e.dataset.dkey));
  ok(keys.includes('reported') && !keys.includes('nursing') && !keys.includes('new'), 'one Reported button; no separate Nursing and New');
  await page.click('.dchip[data-dkey="reported"]'); await page.waitForSelector('[data-rsrc]');
  ok((await page.locator('[data-rsrc]').allTextContents()).join('|') === 'Nursing|Patient|Therapy|Free text', 'it asks who reported it');
  ok((await page.locator('#rinput').count()) === 0 && (await page.locator('#therpanel').count()) === 0, 'nothing else until one is tapped');
  // nursing
  await page.click('[data-rsrc="nursing"]');
  ok((await page.locator('[data-rv]').allTextContents()).join('|') === 'No new concerns per nursing' && (await page.locator('#rinput').count()) === 1, 'Nursing: the earlier choice and the typing box');
  await page.click('[data-rv]');
  ok((await prev()).includes('No new concerns per nursing.'), 'nursing sentence as sent');
  // patient
  await page.click('[data-rsrc="ptrep"]'); await page.fill('#rinput', 'poor sleep last night');
  ok((await prev()).includes('No new concerns per nursing. Pt reports poor sleep last night.'), 'Patient: typed text, after the nursing sentence');
  // free text
  await page.click('[data-rsrc="new"]'); await page.fill('#rinput', 'daughter at bedside');
  ok((await prev()).includes('Pt reports poor sleep last night. Daughter at bedside.'), 'Free text: written as typed');
  ok(/Nursing ✓/.test(await page.locator('[data-rsrc="nursing"]').textContent()) && /Patient ✓/.test(await page.locator('[data-rsrc="ptrep"]').textContent()), 'the filled ones are ticked');
  // therapy under Reported
  await page.click('[data-rsrc="therapy"]'); await page.waitForSelector('#therpanel');
  const order = await page.locator('#therpanel button, #therpanel input').evaluateAll((els) => els.map((e) => (e.id || e.textContent.trim())));
  ok(order.join('|') === 'NWB|TTWB|PWB|WBAT|FWB|RLE|LLE|BLE|RUE|LUE|Ambulated|Wheeled|25|50|100|150|200|300|Walker|Cane|Did not participate in therapy today due to:|Refused therapy today|Pt feeling ill|Diarrhea|Pain limitations|tinput', 'therapy in order: ' + order.join('|'));
  await page.click('[data-thmode="ambulated"]'); await page.click('[data-thft="100"]'); await page.click('[data-thdev="walker"]');
  ok((await prev()).includes('Pt ambulated 100 ft with therapy using a walker.'), 'ambulated 100 ft with a walker');
  await page.click('[data-thmode="wheeled"]');
  ok((await prev()).includes('Pt wheeled 100 ft with therapy.') && await page.locator('[data-thdev="walker"]').isDisabled(), 'wheeled: walker and cane are off');
  await page.click('[data-thwhy="ill"]'); await page.click('[data-thwhy="pain"]');
  let t = await prev();
  ok(t.includes('Pt did not participate in therapy today due to feeling ill and pain limitations.') && !/wheeled|ambulated/.test(t), 'a reason tapped: did not participate replaces the distance');
  ok((await page.locator('[data-thno].on').count()) === 1 && (await page.locator('[data-thft].on').count()) === 0, 'its button is lit and the feet are cleared');
  await page.click('[data-thft="50"]');
  t = await prev();
  ok(t.includes('Pt ambulated 50 ft with therapy.') && !t.includes('did not participate'), 'feet tapped again: back to ambulated');
  await page.fill('#tinput', 'needed rest breaks'); await page.click('[data-thmode="ambulated"]');
  ok((await prev()).includes('Pt ambulated with therapy. Therapy: needed rest breaks.'), 'typed text is kept as well');
  // the Therapy button shows the same thing
  await page.click('.dchip[data-dkey="therapy"]'); await page.waitForSelector('#therpanel');
  ok((await page.locator('[data-thmode="ambulated"].on').count()) === 1 && (await page.inputValue('#tinput')) === 'needed rest breaks', 'the Therapy button opens the same choices');
  await page.click('[data-dclear]');
  ok(!(await prev()).includes('with therapy.') || !/ambulated/.test(await prev()), 'Clear empties therapy');
  ok((await prev()).includes('Pt reports poor sleep last night.'), 'and leaves what was reported');
  // stays after leaving the patient
  await page.click('[data-dclose]'); await page.waitForTimeout(500); await page.goBack(); await page.waitForSelector('.pt-btn'); await page.click('.pt-btn >> nth=2'); await page.waitForSelector('#note');
  const f2 = await page.$('[data-chipsfold][aria-expanded="false"]'); if (f2) await f2.click();
  await page.click('.dchip[data-dkey="reported"]'); await page.waitForSelector('[data-rsrc]');
  ok((await page.inputValue('#rinput')) === 'No new concerns per nursing' || (await page.locator('[data-rv].on').count()) === 1, 'opened again: Nursing is open with its choice lit');
  ok(!errors.length, 'no page errors ' + errors.join(' | '));
  console.log(`1203b ui: ${pass} passed, ${fail} failed`);
  await browser.close(); process.exit(fail ? 1 : 0);
})();
