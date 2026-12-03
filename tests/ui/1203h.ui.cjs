// Made-up patients only (the demo). APP-12-03H: Labs - what is done after reviewing, and a picture / document that goes
// to the computer with Send day.
const { chromium, devices } = require('playwright');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; } else { fail++; console.log('FAIL', m); } };
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAACgAAAAeCAYAAABe3VzdAAAAW0lEQVR4AezSywkAIAwE0WD/PfspYCEwl4ADetKF8LKrqvbk+wa88809Dkh3o6CCVIDm7aCCVIDm7aCCVIDm7aCCVIDm7aCCVIDmf+kgdcp5BbNN70XBnlP+dQAAAP//UO/WBwAAAAZJREFUAwCBSygVr8iSUAAAAABJRU5ErkJggg==', 'base64');
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices['Pixel 7'], serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('http://127.0.0.1:8765/demo.html'); await page.waitForSelector('.pt-btn');
  await page.evaluate(() => { const f = self.fetch; window.__labs = []; self.fetch = (u, o) => { if (String(u?.url || u).includes('api/lab')) window.__labs.push(JSON.parse(o.body)); return f(u, o); }; });
  await page.click('.pt-btn >> nth=1'); await page.waitForSelector('#note'); await page.waitForTimeout(300);
  const f = await page.$('[data-chipsfold][aria-expanded="false"]'); if (f) await f.click();
  const prev = async () => { await page.waitForTimeout(450); return page.locator('#detail-preview').textContent(); };
  const tap = async (sel) => { await page.click(sel); await page.waitForTimeout(350); };
  await tap('.dchip[data-dkey="labs"]'); await page.waitForSelector('#labspanel');
  ok((await page.locator('[data-labact]').allTextContents()).map((t) => t.replace(/ [▸▾]$/, '')).join('|') === 'No changes, continue to monitor|Redraw|Add medication|Change medication', 'the four choices after reviewing');
  ok((await page.locator('#labwhen').count()) === 0, 'the redraw times are hidden until Redraw is tapped');
  await tap('[data-labact="none"]');
  ok((await prev()).includes('Labs reviewed. No changes at this time, continue to monitor.'), 'No changes: written with Labs reviewed in front');
  await tap('[data-labact="redraw"]');
  ok((await page.locator('#labwhen [data-labwhen]').allTextContents()).join('|') === 'Tomorrow|This week|Next week', 'Redraw opens Tomorrow / This week / Next week');
  await tap('[data-labwhen="this week"]');
  ok((await prev()).includes('No changes at this time, continue to monitor. Redraw labs this week.'), 'redraw this week, with no changes');
  await tap('[data-labact="change"]');
  let t = await prev();
  ok(t.includes('Redraw labs this week. Medication to be changed.') && !t.includes('No changes') && (await page.locator('[data-labact="none"].on').count()) === 0, 'Change medication switches No changes off');
  await tap('[data-labact="add"]');
  ok((await page.locator('[data-labact].on').count()) === 3 && (await prev()).includes('Medication to be added. Medication to be changed.'), 'several can be on');
  // a picture and a document
  ok((await page.getAttribute('#labcam', 'capture')) === 'environment' && /image/.test(await page.getAttribute('#labcam', 'accept')), 'Take picture opens the camera');
  await page.setInputFiles('#labcam', { name: 'IMG_0001.png', mimeType: 'image/png', buffer: PNG }); await page.waitForSelector('[data-labfile]');
  await page.setInputFiles('#labdoc', { name: 'CBC report.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 made up') }); await page.waitForFunction(() => document.querySelectorAll('[data-labfile]').length === 2);
  const rows = await page.locator('[data-labfile]').allTextContents();
  ok(/IMG_0001\.jpg/.test(rows[0]) && /CBC report\.pdf/.test(rows[1]) && rows.every((r) => /goes with Send day/.test(r)), 'both are listed, waiting for Send day: ' + rows.map((r) => r.replace(/\s+/g, ' ').trim()).join(' / '));
  ok(/2 files/.test(await page.textContent('.dchip[data-dkey="labs"]')), 'the Labs button shows the count');
  await page.setInputFiles('#labdoc', { name: 'extra.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF extra') }); await page.waitForFunction(() => document.querySelectorAll('[data-labfile]').length === 3);
  await tap('[data-labfile] >> nth=2 >> [data-labdel]');
  ok((await page.locator('[data-labfile]').count()) === 2, 'Remove takes one off before it is sent');
  ok(!(await prev()).includes('IMG_0001') && !(await prev()).includes('CBC report'), 'the files write nothing in the note');
  // send the day
  await tap('[data-dclose]'); await page.waitForTimeout(400); await page.goBack(); await page.waitForSelector('[data-act="send"]');
  await page.click('[data-act="send"]');
  for (let i = 0; i < 3; i++) { await page.waitForTimeout(900); const more = await page.$('[data-act="send-blanks"], [data-act="send-clashes"]'); if (more) await more.click(); else break; }
  await page.waitForFunction(() => window.__labs.length === 2, null, { timeout: 15000 });
  const sent = await page.evaluate(() => window.__labs.map((x) => ({ ...x, data: x.data.length })));
  ok(sent[0].name === 'IMG_0001.jpg' && sent[1].name === 'CBC report.pdf' && sent.every((x) => x.mrn && x.last && x.first && /^\d{4}-\d{2}-\d{2}$/.test(x.date) && x.building === 'Maple Grove Rehab' && x.data > 10), 'Send day sends both, with the patient, date and building: ' + JSON.stringify(sent));
  await page.waitForTimeout(800);
  await page.click('.pt-btn >> nth=1'); await page.waitForSelector('#note');
  const f2 = await page.$('[data-chipsfold][aria-expanded="false"]'); if (f2) await f2.click();
  if ((await page.getAttribute('.dchip[data-dkey="labs"]', 'aria-expanded')) !== 'true') await tap('.dchip[data-dkey="labs"]');
  await page.waitForSelector('[data-labfile]');
  const after = await page.locator('[data-labfile]').allTextContents();
  ok(after.length === 2 && after.every((r) => /on the computer/.test(r)) && (await page.locator('[data-labdel]').count()) === 0, 'afterwards both say they are on the computer');
  const left = await page.evaluate(() => new Promise((res) => { const r = indexedDB.open('bedside-demo'); r.onsuccess = () => { const q = r.result.transaction('kv').objectStore('kv').getAllKeys(); q.onsuccess = () => res(q.result.filter((k) => String(k).startsWith('file:')).length); }; }));
  ok(left === 0, 'the copies on the phone are let go once they are saved (' + left + ' left)');
  ok(!errors.length, 'no page errors ' + errors.join(' | '));
  console.log(`1203h ui: ${pass} passed, ${fail} failed`);
  await browser.close(); process.exit(fail ? 1 : 0);
})();
