// APP-12-07D: the Not seen button in the Assessed panel. Made-up patients.
const { chromium, devices } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8765/';
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices['Galaxy S9+'], serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('http://127.0.0.1:8770/index.html'); await page.waitForSelector('[data-act="add-building"]');
  await page.click('[data-act="add-building"]'); await page.fill('#new-building', 'Place Hall'); await page.click('[data-act="save-building"]'); await page.waitForTimeout(400);
  await page.fill('#date', '2026-12-04'); await page.dispatchEvent('#date', 'change'); await page.waitForTimeout(300);
  for (const [l, m] of [['Duck', '9002'], ['Mouse', '9003'], ['Dog', '9004']]) { await page.click('[data-act="add-pt"]'); await page.fill('#ap-last', l); await page.fill('#ap-first', 'Pat'); await page.fill('#ap-mrn', m); await page.click('[data-act="add-pt-save"]'); await page.waitForTimeout(300); }
  const pills = () => page.$$eval('.pt-btn .status', (e) => e.map((x) => x.textContent.trim()));
  const names = await page.$$eval('.pt-btn .name', (e) => e.map((x) => x.textContent.trim()));
  // 1. the first screen ("Where was the patient assessed?")
  await page.locator('[data-act="open"]').nth(0).click(); await page.waitForSelector('#notseen-start');
  ok((await page.locator('#notseen-start [data-act="notseen"]').count()) === 1, 'the first screen has a Not seen button under the places');
  await page.click('#notseen-start [data-act="notseen"]'); await page.waitForSelector('#notseen-say');
  await page.click('#notseen-start [data-act="notseen"][data-v="not admitted"]'); await page.waitForTimeout(250);
  ok(/Not seen: DUCK, PAT \(9002\) - not admitted/.test(await page.textContent('#notseen-say')), 'first screen: the line that is sent is shown');
  await page.fill('#notseen-text', 'expected tomorrow'); await page.waitForTimeout(500);
  ok((await page.textContent('#notseen-line')) === 'Not seen: DUCK, PAT (9002) - not admitted: expected tomorrow', 'typed words are added to the line as they are typed: ' + await page.textContent('#notseen-line'));
  ok(await page.evaluate(() => document.activeElement && document.activeElement.id === 'notseen-text'), 'the box keeps the cursor while typing');
  await page.click('#notseen-start [data-act="notseen"][data-v="at specialist appointment"]'); await page.waitForTimeout(250);
  ok((await page.inputValue('#notseen-text')) === '', 'the other button has its own empty box');
  await page.click('#notseen-start [data-act="notseen"][data-v="not admitted"]'); await page.waitForTimeout(250);
  ok((await page.inputValue('#notseen-text')) === 'expected tomorrow', 'and the first button still has its words');
  await page.click('[data-act="notseen-back"]'); await page.waitForSelector('.pt-btn');
  ok((await pills())[0] === 'Not seen', 'first screen: the list shows Not seen');
  await page.locator('[data-act="open"]').nth(0).click(); await page.waitForSelector('#notseen-say');
  ok((await page.inputValue('#notseen-text')) === 'expected tomorrow', 'opening that patient again shows the choice and the words');
  await page.click('[data-act="notseen-back"]'); await page.waitForSelector('.pt-btn');
  // 2. the Assessed panel inside a note
  await page.locator('[data-act="open"]').nth(2).click();
  await page.waitForSelector('[data-act="loc"]'); await page.click('[data-act="loc"] >> nth=0'); await page.click('[data-act="pain-pick"][data-v="2"]'); await page.click('button.primary[data-act="pain"]'); await page.waitForSelector('#note');
  await page.click('.dchip[data-dkey="loc"]'); await page.waitForSelector('#notseen [data-notseen=""]');
  ok((await page.locator('#notseen [data-notseen]').count()) === 1, 'the Assessed panel has one Not seen button under the places, and no reasons yet');
  await page.click('#notseen [data-notseen=""]'); await page.waitForSelector('#notseen-say');
  const why = await page.$$eval('#notseen [data-notseen]:not([data-notseen=""])', (e) => e.map((x) => x.textContent.trim()));
  ok(JSON.stringify(why) === JSON.stringify(['not admitted', 'at specialist appointment']), 'tapping it shows the two reasons: ' + why);
  ok((await page.locator('#lockeys [data-loc].on').count()) === 0, 'no place is lit while the patient is not seen');
  await page.click('#notseen [data-notseen="at specialist appointment"]'); await page.waitForTimeout(250);
  await page.fill('#notseen-text', 'cardiology'); await page.waitForTimeout(500);
  const say = await page.textContent('#notseen-say');
  ok(/^Not seen: [A-Z]+, [A-Z]+ \(\d+\) - at specialist appointment: cardiology/.test(say.trim()) && /No note is sent/.test(say), 'the panel shows the line that is sent and says no note is sent: ' + say.trim().slice(0, 70));
  await page.click('[data-act="done"]').catch(() => {}); await page.waitForSelector('.pt-btn');
  let p = await pills();
  ok(p[2] === 'Not seen', 'the list shows Not seen for that patient: ' + p[2]);
  ok(JSON.stringify(await page.$$eval('.pt-btn .name', (e) => e.map((x) => x.textContent.trim()))) === JSON.stringify(names), 'name, record number and room are still on the list, unchanged');
  ok(/2 not seen/.test(await page.textContent('body')), 'the bottom line counts them: 2 not seen');
  // back in: tapping a place means the patient was seen
  await page.locator('[data-act="open"]').nth(2).click(); await page.waitForSelector('.dchip[data-dkey="loc"]');
  if (!(await page.$('#lockeys'))) await page.click('.dchip[data-dkey="loc"]');
  await page.waitForSelector('#lockeys [data-loc]'); await page.click('#lockeys [data-loc] >> nth=1'); await page.waitForTimeout(300);
  ok(!(await page.$('#notseen-say')) && (await page.locator('#notseen [data-notseen].on').count()) === 0, 'tapping a place takes Not seen off');
  ok(errors.length === 0, 'no errors on the page: ' + errors.join(' | '));
  await browser.close();
  console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})().catch((e) => { console.log('FAIL crashed: ' + e.message); process.exit(1); });
