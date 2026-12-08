// Made-up patients only (the demo). APP-12-03F: several choices - exam findings in one system, Overnight, urine appearance, walker and cane.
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
  const open = async (sel) => { const h = page.locator(sel); if ((await h.getAttribute('aria-expanded')) === 'false') await h.click(); };
  // overnight
  if ((await page.getAttribute('.dchip[data-dkey="overnight"]', 'aria-expanded')) !== 'true') await page.click('.dchip[data-dkey="overnight"]');
  await page.click('[data-dv="No acute events overnight"]'); await page.waitForTimeout(350); await page.click('[data-dv="Slept well overnight"]'); await page.waitForTimeout(350);
  ok((await page.locator('.dpanel [data-dv].on').count()) === 2, 'Overnight: two choices are lit');
  ok((await prev()).includes('No acute events overnight. Slept well overnight.'), 'both sentences are in the note');
  await page.click('[data-dv="Poor sleep overnight"]'); await page.waitForTimeout(350);
  ok((await page.locator('[data-dv="Slept well overnight"].on').count()) === 0 && (await prev()).includes('No acute events overnight. Poor sleep overnight.'), 'poor sleep replaces slept well');
  // exam
  await page.click('.dchip[data-dkey="exam"]'); await page.waitForSelector('[data-exsys="Resp"]', { state: 'attached' });
  for (const s of await page.locator('.dpanel [data-sfold][aria-expanded="false"]').all()) { if (/Resp|Abd/.test(await s.textContent())) await s.click(); }
  await page.click('[data-exsys="Resp"][data-exv="Diminished at the bases"]'); await page.waitForTimeout(350); await page.click('[data-exsys="Resp"][data-exv="Scattered wheezes"]'); await page.waitForTimeout(350);
  ok((await page.locator('[data-exsys="Resp"].on').count()) === 2, 'Resp: two findings are lit');
  ok((await page.inputValue('[data-exinput="Resp"]')) === 'Diminished at the bases, scattered wheezes', 'the box shows them joined: ' + await page.inputValue('[data-exinput="Resp"]'));
  ok((await prev()).includes('Exam: Resp: Diminished at the bases, scattered wheezes'), 'as it will be sent');
  await page.click('[data-exsys="Resp"][data-exv="Clear to auscultation bilaterally, no wheezes or crackles"]'); await page.waitForTimeout(350);
  ok((await page.locator('[data-exsys="Resp"].on').count()) === 1 && (await prev()).includes('Exam: Resp: Clear to auscultation bilaterally, no wheezes or crackles'), 'the normal finding clears the others');
  // therapy: walker and cane
  await page.click('.dchip[data-dkey="therapy"]'); await page.waitForSelector('#therpanel');
  await page.click('[data-thft="50"]'); await page.waitForTimeout(350); await page.click('[data-thdev="walker"]'); await page.waitForTimeout(350); await page.click('[data-thdev="cane"]'); await page.waitForTimeout(350);
  ok((await page.locator('[data-thdev].on').count()) === 2 && (await prev()).includes('Pt ambulated 50 ft with therapy using a walker and cane.'), 'walker and cane together');
  // urine
  await page.click('.dchip[data-dkey="bm"]'); await page.waitForSelector('[data-sec="bm.urinary"]');
  await open('[data-sfold="bm.urinary"]');
  await page.click('[data-pick="gu.urine"][data-v="cloudy"]'); await page.waitForTimeout(350); await page.click('[data-pick="gu.urine"][data-v="with sediment"]'); await page.waitForTimeout(350);
  ok((await page.locator('[data-pick="gu.urine"].on').count()) === 2 && (await prev()).includes('Urine cloudy with sediment.'), 'urine: cloudy with sediment');
  await page.click('[data-pick="gu.urine"][data-v="clear"]'); await page.waitForTimeout(350);
  ok((await page.locator('[data-pick="gu.urine"][data-v="cloudy"].on').count()) === 0 && (await prev()).includes('Urine clear with sediment.'), 'clear replaces cloudy');
  ok(!errors.length, 'no page errors ' + errors.join(' | '));
  console.log(`1203f ui: ${pass} passed, ${fail} failed`);
  await browser.close(); process.exit(fail ? 1 : 0);
})();
