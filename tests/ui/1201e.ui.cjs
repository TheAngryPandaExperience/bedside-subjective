// Made-up patients only. Drives the real app against the real receiver: the DC button, the new pain places, the Meds
// button's two lists (complete / by class) and Continue for a class and for pain medications (APP-12-01E).
const { chromium, devices } = require('playwright');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; } else { fail++; console.log('FAIL', m); } };
const U = 'http://127.0.0.1:8770/';
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices['Pixel 7'], serviceWorkers: 'block' });
  await ctx.addInitScript(() => { Math.random = () => 0; });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(U + 'index.html'); await page.waitForSelector('[data-act="add-building"]');
  await page.click('[data-act="add-building"]'); await page.fill('#new-building', 'Test Hall'); await page.click('[data-act="save-building"]'); await page.waitForTimeout(400);
  await page.evaluate(async () => { const s = await import('./js/store.js'); const st = await s.getSettings(); await s.saveSettings({ ...st, receiverToken: 'tok', autoClockIn: false }); });
  await page.reload(); await page.waitForSelector('[data-act="add-pt"]');
  await page.fill('#date', '2026-12-01'); await page.dispatchEvent('#date', 'change'); await page.waitForTimeout(300);
  const addPt = async (l, f, m) => { await page.click('[data-act="add-pt"]'); await page.fill('#ap-last', l); await page.fill('#ap-first', f); await page.fill('#ap-mrn', m); await page.click('[data-act="add-pt-save"]'); await page.waitForTimeout(300); };
  await addPt('Mouse', 'Mickey', '9001'); await addPt('Goof', 'Goofy', '9003');
  const names = await page.locator('[data-act="open"]').allTextContents();
  const iM = names.findIndex((x) => /mouse/i.test(x)), iG = names.findIndex((x) => /goof/i.test(x));
  const pt = (mrn) => page.evaluate(async (m) => { const s = await import('./js/store.js'); const days = await s.listDays(); return days.find((d) => d.date === '2026-12-01').patients.find((x) => x.mrn === m); }, mrn);
  const prev = async () => (await page.textContent('#detail-preview')) || '';

  await page.locator('[data-act="open"]').nth(iM).click(); await page.waitForSelector('[data-act="loc"]'); await page.click('[data-act="loc"]');
  // the pain screen has the new places
  await page.waitForSelector('[data-act="pain-site"]');
  const sites = (await page.locator('[data-act="pain-site"]').allTextContents()).map((x) => x.trim());
  ok(['wrist', 'elbow', 'buttocks'].every((x) => sites.includes(x)), 'pain places now have wrist, elbow and buttocks: ' + sites.join(', '));
  await page.click('[data-act="pain-pick"][data-v="4"]'); await page.click('[data-act="pain-site"][data-v="wrist"]'); await page.click('[data-act="pain-side"][data-site="wrist"][data-v="left"]'); // version 57: the side is picked for the area
  await page.click('button.primary[data-act="pain"]'); await page.waitForSelector('#note'); await page.waitForTimeout(400);
  ok(/Pain 4\/10[^.]*left wrist/.test(await page.inputValue('#note')), 'left wrist is written in the pain sentence: ' + (await page.inputValue('#note')).match(/Pain[^.]*\./));

  // DC
  const order = await page.locator('[data-dkey]').evaluateAll((els) => els.map((e) => e.dataset.dkey));
  ok(order.indexOf('dc') === order.indexOf('meds') + 1, 'a DC button sits right after Meds');
  const note0 = await page.inputValue('#note');
  const TODAY_START = 'The patient assessed at the bedside. VS stable.';
  await page.click('[data-dkey="dc"]'); await page.waitForSelector('[data-dcset="today"]');
  ok((await page.locator('[data-dcset]').count()) === 2, 'DC has two choices: today and this week');
  await page.click('[data-dcset="week"]'); await page.waitForTimeout(400);
  ok((await pt('9001')).dc?.on === 'week' && (await page.inputValue('#note')) === note0, 'Discharging this week: the note box is not changed');
  ok(/^[^.]*\. Pt discharging this week\. Pt looking forward to discharging home\. Reviewed discharge process with pt\. Pt instructed to call pcp/.test((await prev()).trim()) && !(await prev()).includes('Discharge: yes'), 'the four sentences follow the first sentence as it will be sent; no line for the computer');
  ok((await page.textContent('[data-dkey="dc"]')).includes('this week'), 'the DC button shows "this week"');
  await page.click('[data-dcset="today"]'); await page.waitForTimeout(400);
  ok((await page.inputValue('#note')).startsWith(TODAY_START) && (await page.inputValue('#note')).endsWith('No acute complications since last assessment.'), 'Discharging today: the discharge note becomes the whole note');
  ok((await prev()).includes('Discharge: yes') && !(await prev()).includes('discharging this week'), '"Discharge: yes" is sent; the this-week sentences are gone');
  ok((await pt('9001')).dc?.before === note0, 'the text that was there is kept aside');
  await page.click('[data-dcset="today"]'); await page.waitForTimeout(400);
  ok(!(await pt('9001')).dc && (await page.inputValue('#note')) === note0 && !(await prev()).includes('Discharge'), 'tapping it off puts the earlier note back');
  // Meds: two lists
  await page.click('[data-dkey="meds"]'); await page.waitForSelector('[data-medsview="all"]');
  ok((await page.locator('[data-tap="meds"]').count()) === 3 && (await page.locator('[data-medsview="all"].on').count()) === 1, 'Meds opens on the complete list, as before');
  ok((await page.textContent('[data-medsview="class"]')).includes('2'), 'the By class button shows how many classes the chart has');
  await page.click('[data-medsview="class"]'); await page.waitForSelector('#classlist');
  const cls = await page.textContent('#classlist');
  ok(cls.indexOf('Diabetes') >= 0 && cls.indexOf('Diabetes') < cls.indexOf('Pain') && cls.includes('Metformin HCl') && cls.includes('Jardiance') && cls.includes('Oxycodone HCl Oral Tablet 5 MG'), 'By class lists each class with its medications, in the computer\'s order');
  ok(cls.includes('no reason on the order'), 'a medication placed by its drug name only says so');
  await page.screenshot({ path: require('os').tmpdir() + '/shot_class.png' });
  await page.click('[data-cont="Diabetes"]'); await page.waitForTimeout(400);
  ok(JSON.stringify((await pt('9001')).cont) === JSON.stringify([{ cls: 'Diabetes', names: ['metformin hcl', 'jardiance'] }]), 'Continue on a class keeps that class\'s names: ' + JSON.stringify((await pt('9001')).cont));
  ok((await prev()).includes('Continue metformin hcl, jardiance for diabetes.'), 'and the sentence is in the note as it will be sent');
  ok((await page.locator('[data-cont="Diabetes"].on').count()) === 1 && (await page.textContent('[data-dkey="meds"]')).includes('1'), 'the class and the Meds button show it');
  await page.click('[data-cont="Diabetes"]'); await page.waitForTimeout(400);
  ok(!(await pt('9001')).cont && !(await prev()).includes('Continue metformin'), 'tapping Continue again takes it out');
  await page.click('[data-cont="Diabetes"]'); await page.waitForTimeout(300);

  // Pain: Continue <pain medication names>
  await page.click('[data-dkey="pain"]'); await page.waitForSelector('.dpanel [data-cont="Pain"]');
  ok((await page.textContent('.dpanel [data-cont="Pain"]')).includes('oxycodone hcl, acetaminophen'), 'the pain panel offers Continue with the pain medication names');
  await page.click('.dpanel [data-cont="Pain"]'); await page.waitForTimeout(400);
  const sent = await prev();
  ok(/Pain 4\/10[^.]*\. Continue metformin hcl, jardiance for diabetes\. Continue oxycodone hcl, acetaminophen\./.test(sent), 'the Continue sentences follow the pain sentence, in the order tapped: ' + (sent.match(/Pain 4[^\n]{0,160}/) || [''])[0]);
  // Clear on Meds takes the class taps out
  await page.click('[data-dkey="meds"]'); await page.waitForSelector('[data-medsview]');
  await page.screenshot({ path: require('os').tmpdir() + '/shot_class_on.png' });
  await page.click('.dpanel [data-act="clear"], .dpanel [data-dv=""], .dpanel button:has-text("Clear")'); await page.waitForTimeout(400);
  ok(!(await pt('9001')).cont, 'Clear on Meds takes the Continue taps out: ' + JSON.stringify((await pt('9001')).cont));
  await page.goBack(); await page.waitForSelector('[data-act="open"]'); await page.waitForTimeout(300);

  // a patient whose chart has no classes
  await page.locator('[data-act="open"]').nth(iG).click(); await page.waitForSelector('[data-act="loc"]'); await page.click('[data-act="loc"]');
  await page.click('[data-act="pain-pick"][data-v="2"]'); await page.click('button.primary[data-act="pain"]'); await page.waitForSelector('#note'); await page.waitForTimeout(300);
  await page.click('[data-dkey="pain"]'); await page.waitForSelector('.dpanel [data-cont="Pain"]');
  ok(await page.isDisabled('.dpanel [data-cont="Pain"]') && (await page.textContent('.dpanel [data-cont="Pain"]')).includes('no pain medications in the chart yet'), 'no pain class in the chart: the Continue button is off and says why');
  await page.click('[data-dkey="meds"]'); await page.waitForSelector('[data-medsview="class"]'); await page.click('[data-medsview="class"]'); await page.waitForTimeout(300);
  ok((await page.textContent('.dpanel')).includes('version 97'), 'By class says the classes come with a chart from Note Updater version 97');
  ok(errors.length === 0, 'no errors in the app: ' + errors.join(' | '));
  await browser.close();
  console.log(`${pass} passed, ${fail} failed`);
  if (fail) process.exit(1);
})();
