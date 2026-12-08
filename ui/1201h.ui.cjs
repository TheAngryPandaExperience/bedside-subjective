// Made-up patients only. APP-12-01H: the added exam choices in the Exam button, on a narrow and a wide phone.
const { chromium, devices } = require('playwright');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; } else { fail++; console.log('FAIL', m); } };
(async () => {
  const browser = await chromium.launch();
  for (const w of [320, 412]) {
    const ctx = await browser.newContext({ ...devices['Pixel 7'], viewport: { width: w, height: 800 }, serviceWorkers: 'block' });
    const page = await ctx.newPage();
    const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto('http://127.0.0.1:8765/index.html'); await page.waitForSelector('[data-act="add-building"]');
    await page.click('[data-act="add-building"]'); await page.fill('#new-building', 'Test Hall'); await page.click('[data-act="save-building"]'); await page.waitForTimeout(300);
    await page.click('[data-act="add-pt"]'); await page.fill('#ap-last', 'Duck'); await page.fill('#ap-first', 'Daisy'); await page.fill('#ap-mrn', '9001'); await page.click('[data-act="add-pt-save"]'); await page.waitForTimeout(300);
    await page.locator('[data-act="open"]').first().click(); await page.waitForSelector('[data-act="loc"]'); await page.click('[data-act="loc"]');
    await page.click('[data-act="pain-pick"][data-v="2"]'); await page.click('button.primary[data-act="pain"]'); await page.waitForSelector('#note'); await page.waitForTimeout(300);
    const prev = async () => (await page.textContent('#detail-preview')) || '';
    const wide = () => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    const tap = async (sel) => { const b = page.locator(sel).first(); if (!(await b.isVisible())) { const sec = await b.evaluate((e) => e.closest('[data-sec]').dataset.sec); await page.click(`[data-sfold="${sec}"]`); await page.waitForTimeout(150); } await page.locator(sel).first().click(); await page.waitForTimeout(250); };
    const f = await page.$('[data-chipsfold][aria-expanded="false"]'); if (f) await f.click();
    await page.click('[data-dkey="exam"]'); await page.waitForSelector('[data-sec="exam.HEENT"]');
    ok(await page.$('[data-sec="exam.GU"]') && await page.$('[data-sec="exam.WB"]'), `${w}: the exam has GU and Therapy limitation sections`);
    await tap('[data-exx="dys"]'); await tap('[data-exx="dysST"]');
    await page.fill('[data-exxin="diet"]', 'mechanical soft'); await page.waitForTimeout(900);
    ok((await prev()).includes('Exam add: HEENT: Pt has Dysphagia. Working with ST. Current diet mechanical soft.'), `${w}: dysphagia, ST and diet as sent: ${(await prev()).slice(-140)}`);
    await tap('[data-sec="exam.HEENT"] [data-exx="peg"]');
    ok((await prev()).includes('PEG tube in place.'), `${w}: PEG tube in HEENT`);
    const gi = page.locator('[data-sec="exam.Abd"] [data-exx="peg"]');
    ok((await gi.getAttribute('data-also')) === '1' && (await gi.textContent()).includes('in HEENT') && /800/.test(await gi.evaluate((e) => getComputedStyle(e).fontWeight)), `${w}: the same option in GI is bold and says it is in HEENT`);
    await tap('[data-exx="aph"][data-v="both"]'); await tap('[data-exx="hemi"][data-v="Left"]'); await tap('[data-exx="str.RLE"][data-v="3"]'); await tap('[data-sec="exam.Neuro"] [data-exx="needs"]');
    ok((await prev()).includes('Exam add: Neuro: Expressive and receptive aphasia. Able to make their needs known. Left hemiplegia noted. Strength RLE 3/5.'), `${w}: the Neuro choices as sent`);
    ok((await page.locator('[data-sec="exam.General"] [data-exx="needs"]').getAttribute('data-also')) === '1', `${w}: "needs known" in General is marked as already in Neuro`);
    await tap('[data-exx="skinDef"]'); await tap('[data-exx="rash.kind"][data-v="Fungal"]'); await tap('[data-exx="rash.area"][data-v="groin"]'); await tap('[data-exx="rash.weep"][data-v="not weeping"]');
    ok((await prev()).includes('Exam add: Skin: Fungal rash to groin, not weeping. Full skin assessment deferred.'), `${w}: skin choices as sent`);
    await tap('[data-exx="wb.status"][data-v="NWB"]'); await tap('[data-exx="wb.limb"][data-v="RLE"]');
    ok((await prev()).includes('Exam: Therapy limitation: NWB RLE.'), `${w}: therapy limitation as sent`);
    await tap('[data-exsys="GU"]');
    ok(/Exam: GU: /.test(await prev()), `${w}: a GU choice as sent`);
    ok(await wide() <= 1, `${w}: the exam panel fits the screen (${await wide()}px over)`);
    await tap('[data-exx="dys"]');
    ok(!(await prev()).includes('Dysphagia') && !(await prev()).includes('Working with ST') && !(await prev()).includes('Current diet'), `${w}: Dysphagia off takes ST and the diet with it`);
    if (w === 412) await page.screenshot({ path: require('os').tmpdir() + '/shot_exx.png', fullPage: true });
    ok(errors.length === 0, `${w}: no errors: ${errors.join(' | ')}`);
    await ctx.close();
  }
  await browser.close();
  console.log(`${pass} passed, ${fail} failed`);
  if (fail) process.exit(1);
})();
