// Made-up patients only. APP-12-01G: nothing runs off the side on any iPhone width, on the list, the patient screen and
// the open panels - with two buildings, one with a long name (the case that pushed the top row off an iPhone SE).
const { chromium, devices } = require('playwright');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; } else { fail++; console.log('FAIL', m); } };
(async () => {
  const browser = await chromium.launch();
  for (const w of [320, 375, 390, 402, 440]) {
    const ctx = await browser.newContext({ ...devices['iPhone 14'], defaultBrowserType: undefined, viewport: { width: w, height: 700 }, serviceWorkers: 'block' });
    const page = await ctx.newPage();
    const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
    const wide = () => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    await page.goto('http://127.0.0.1:8765/index.html'); await page.waitForSelector('[data-act="add-building"]');
    for (const n of ['Maple Grove Rehabilitation and Care Center', 'Second Hall']) { await page.click('[data-act="add-building"]'); await page.fill('#new-building', n); await page.click('[data-act="save-building"]'); await page.waitForTimeout(300); }
    await page.click('[data-act="add-pt"]'); await page.fill('#ap-last', 'Featherstonehaugh'); await page.fill('#ap-first', 'Maximilian'); await page.fill('#ap-mrn', '9001'); await page.click('[data-act="add-pt-save"]'); await page.waitForTimeout(300);
    ok(await wide() <= 1, `${w}: the list fits (${await wide()}px over)`);
    await page.locator('[data-act="open"]').first().click(); await page.waitForSelector('[data-act="loc"]'); await page.click('[data-act="loc"]');
    await page.waitForSelector('[data-act="pain-site"]'); ok(await wide() <= 1, `${w}: the pain screen fits (${await wide()}px over)`);
    await page.click('[data-act="pain-pick"][data-v="2"]'); await page.click('button.primary[data-act="pain"]'); await page.waitForSelector('#note'); await page.waitForTimeout(300);
    ok(await wide() <= 1, `${w}: the patient screen fits (${await wide()}px over)`);
    const h1 = await page.locator('.pt-top h1').boundingBox();
    ok(h1 && h1.width >= 120 && h1.x + h1.width <= w, `${w}: the patient's name keeps room in the top row (${h1 && Math.round(h1.width)}px)`);
    const chip = await page.locator('.pt-top .bchip').boundingBox();
    ok(chip && chip.x >= 0 && chip.x + chip.width <= w + 1, `${w}: the building button stays on the screen`);
    const back = await page.locator('.pt-top [data-act="back"]').boundingBox();
    ok(back && back.height < 60, `${w}: "List" stays on one line`);
    for (const k of ['dc', 'meds', 'exam', 'bm', 'o2', 'pain']) {
      const f = await page.$('[data-chipsfold][aria-expanded="false"]'); if (f) { await f.click(); await page.waitForTimeout(150); }
      await page.click(`[data-dkey="${k}"]`); await page.waitForTimeout(250);
      ok(await wide() <= 1, `${w}: the ${k} panel fits (${await wide()}px over)`);
    }
    if (w === 320) await page.screenshot({ path: require('os').tmpdir() + '/shot_320.png' });
    ok(errors.length === 0, `${w}: no errors: ${errors.join(' | ')}`);
    await ctx.close();
  }
  await browser.close();
  console.log(`${pass} passed, ${fail} failed`);
  if (fail) process.exit(1);
})();
