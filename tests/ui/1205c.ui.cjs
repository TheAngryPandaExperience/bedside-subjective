// Made-up patients only. APP-12-05C: carried sentences keep their tag, show "from <date>", and Keep / Keep all.
const { chromium, devices } = require('playwright');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; } else { fail++; console.log('FAIL', m); } };
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices['Pixel 7'], serviceWorkers: 'block' });
  await ctx.addInitScript(() => { Math.random = () => 0; });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('http://127.0.0.1:8770/index.html'); await page.waitForSelector('[data-act="add-building"]');
  await page.click('[data-act="add-building"]'); await page.fill('#new-building', 'Keep Hall'); await page.click('[data-act="save-building"]'); await page.waitForTimeout(400);
  const setDate = async (d) => { await page.fill('#date', d); await page.dispatchEvent('#date', 'change'); await page.waitForTimeout(300); };
  const addPt = async (l, m) => { await page.click('[data-act="add-pt"]'); await page.fill('#ap-last', l); await page.fill('#ap-first', 'Pat'); await page.fill('#ap-mrn', m); await page.click('[data-act="add-pt-save"]'); await page.waitForTimeout(300); };
  const tap = async (sel) => { await page.click(sel); await page.waitForTimeout(350); };
  const openChip = async (k) => { if ((await page.getAttribute(`.dchip[data-dkey="${k}"]`, 'aria-expanded')) !== 'true') await page.click(`.dchip[data-dkey="${k}"]`); await page.waitForTimeout(300); };
  // day 1
  await setDate('2026-12-04'); await addPt('Duck', '9002');
  await page.locator('[data-act="open"]').nth(0).click();
  await page.waitForSelector('[data-act="loc"]'); await page.click('[data-act="loc"]'); await page.click('[data-act="pain-pick"][data-v="2"]'); await page.click('button.primary[data-act="pain"]'); await page.waitForSelector('#note');
  await openChip('overnight'); await tap('[data-dv="Slept well overnight"]');
  await openChip('therapy'); await tap('[data-thmode="ambulated"]'); await tap('[data-thft="100"]');
  await tap('[data-dclose]');
  ok(!(await page.locator('.carriedmark').count()), 'day 1: nothing is marked as carried');
  await page.goBack(); await page.waitForSelector('[data-act="open"]');
  // day 2
  await setDate('2026-12-05'); await addPt('Duck', '9002');
  await page.locator('[data-act="open"]').nth(0).click(); await page.waitForSelector('[data-act="carry"]');
  await page.click('[data-act="carry"]'); await page.waitForSelector('#note'); await page.waitForTimeout(500);
  const rows = () => page.locator('#srclist .srcgroup').evaluateAll((els) => els.map((e) => ({ label: e.dataset.label, s: e.querySelector('.srcrow > span:nth-child(3)').childNodes[0].textContent.trim(), carried: !!e.querySelector('.carriedmark'), kept: !!e.querySelector('.keptmark'), mark: (e.querySelector('.carriedmark span') || {}).textContent || '' })));
  let r = await rows();
  const ov = r.find((x) => x.s === 'Slept well overnight.');
  const th = r.find((x) => /ambulated 100 ft/.test(x.s));
  ok(ov && ov.label === 'Overnight' && ov.carried && ov.mark === 'from 12/4', 'the Overnight sentence keeps its tag and says from 12/4: ' + JSON.stringify(ov));
  ok(th && th.label === 'Therapy' && th.carried, 'so does the Therapy sentence: ' + JSON.stringify(th));
  ok(r.filter((x) => x.label === 'Free text').every((x) => !x.carried), 'routine free text has no marker');
  ok(/3 from 12\/4/.test(await page.textContent('#carriedcount')) && await page.isVisible('[data-srckeepall]'), 'the heading counts them and offers Keep all');
  const before = await page.textContent('#detail-preview');
  await tap('#srclist .srcgroup[data-label="Overnight"] [data-srckeep]');
  r = await rows();
  ok(r.find((x) => x.s === 'Slept well overnight.').kept && /2 from 12\/4/.test(await page.textContent('#carriedcount')), 'Keep marks it kept today and the count drops');
  ok((await page.textContent('#detail-preview')) === before, 'the note itself does not change');
  // a tap on the tag opens the section; changing it replaces the carried sentence in place and clears the marker
  await tap('#srclist .srcgroup[data-label="Therapy"] [data-srcopen]');
  ok((await page.getAttribute('.dchip[data-dkey="therapy"]', 'aria-expanded')) === 'true', 'the carried tag opens its section');
  await tap('[data-thmode="wheeled"]'); await tap('[data-thft="50"]'); await tap('[data-dclose]');
  r = await rows();
  ok(!r.some((x) => /ambulated 100 ft/.test(x.s)) && r.some((x) => /wheeled 50 ft/.test(x.s) && !x.carried), "today's choice replaces the carried sentence and has no marker: " + JSON.stringify(r.filter((x) => x.label === 'Therapy')));
  await tap('#srclist .srcgroup[data-label="Assessed"] [data-srckeep]'); // version 60: where the patient was assessed is carried too
  ok(!(await page.locator('[data-srckeepall]').count()), 'nothing is left to confirm');
  // list screen
  await page.goBack(); await page.waitForSelector('[data-act="open"]');
  ok(!(await page.locator('.carried-tag').count()), 'the list shows no "not confirmed" once all are kept or changed');
  await addPt('Goof', '9003');
  await setDate('2026-12-04'); await addPt('Goof', '9003');
  await page.locator('[data-act="open"]').nth(1).click();
  await page.waitForSelector('[data-act="loc"]'); await page.click('[data-act="loc"]'); await page.click('[data-act="pain-pick"][data-v="2"]'); await page.click('button.primary[data-act="pain"]'); await page.waitForSelector('#note');
  await openChip('overnight'); await tap('[data-dv="Slept well overnight"]'); await tap('[data-dclose]');
  await page.goBack(); await page.waitForSelector('[data-act="open"]');
  await setDate('2026-12-05');
  await page.locator('[data-act="open"]').nth(1).click(); await page.waitForSelector('[data-act="carry"]');
  await page.click('[data-act="carry"]'); await page.waitForSelector('#note'); await page.waitForTimeout(400);
  await page.goBack(); await page.waitForSelector('[data-act="open"]');
  ok(((await page.locator('.carried-tag').allTextContents()).join('|')) === '2 not confirmed', 'the list shows what is not confirmed on that patient: ' + (await page.locator('.carried-tag').allTextContents()).join('|'));
  await page.locator('[data-act="open"]').nth(1).click(); await page.waitForSelector('[data-srckeepall]');
  await tap('[data-srckeepall]');
  ok(!(await page.locator('.carriedmark').count()) && (await page.locator('.keptmark').count()) === 2, 'Keep all keeps them');
  await page.setViewportSize({ width: 412, height: 1800 }); await page.locator('#srclist').screenshot({ path: '/tmp/keep59.png' }).catch(() => {});
  ok(!errors.length, 'no page errors: ' + errors.join(' | '));
  await browser.close();
  console.log(`1205c ui: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
