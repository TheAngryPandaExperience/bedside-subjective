// Made-up patients only. APP-12-12A (version 80): swallowing complaint in Meal %; diarrhea, loose stooling, adult briefs and
// "No new urinary complications" in GI/GU; the IV / PICC line choices shown in the ABX button too.
const { chromium, devices } = require('playwright');
const U = 'http://127.0.0.1:8765/';
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; } else { fail++; console.log('FAIL', m); } };
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices['Pixel 7'], serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(U + 'demo.html'); await page.waitForSelector('.pt-btn');
  await page.click('.pt-btn >> nth=1'); await page.waitForSelector('#note'); await page.waitForTimeout(400);
  const f = await page.$('[data-chipsfold][aria-expanded="false"]'); if (f) await f.click();
  await page.fill('#note', 'Pt assessed up in wheelchair. Fair appetite, adequate fluids intake. Denies constipation.'); await page.waitForTimeout(600);
  const tap = async (sel) => { await page.click(sel); await page.waitForTimeout(400); };
  const openChip = async (k) => { if ((await page.getAttribute(`.dchip[data-dkey="${k}"]`, 'aria-expanded')) !== 'true') await page.click(`.dchip[data-dkey="${k}"]`); await page.waitForTimeout(300); };
  const unfold = async () => { for (;;) { const h = await page.$('.dpanel [data-secfold][aria-expanded="false"]'); if (!h) break; await h.click(); await page.waitForTimeout(150); } };
  const sent = async () => (await page.locator('#preview, #check, #srclist').allInnerTexts()).join(' ');
  const on = (sel) => page.locator(sel).first().evaluate((e) => e.classList.contains('on'));

  // ---- Meal %: the complaint
  await openChip('meal');
  ok(await page.locator('#mealsx [data-mealact="c_swallow"]').count() === 1, 'the swallowing button is in the Meal % button, in its own Complaints row');
  ok(await page.locator('#mealacts [data-mealact]').count() === 4, 'the four orders are still there');
  await tap('[data-mealact="c_swallow"]');
  ok(await on('[data-mealact="c_swallow"]'), 'it lights up');
  ok((await sent()).includes('Pt complains of swallowing complications.'), 'its sentence is in the note list: ' + (await sent()).slice(0, 300));
  await tap('[data-dclose]');

  // ---- GI/GU
  await openChip('bm'); await unfold();
  ok(await page.locator('[data-pick="gu.gi"][data-v="diarrhea"]').count() >= 1 && await page.locator('[data-pick="gu.gi"][data-v="loose stooling"]').count() >= 1, 'Diarrhea and Loose stooling buttons');
  await tap('.dpanel [data-pick="gu.gi"][data-v="diarrhea"] >> nth=-1');
  ok((await page.innerText('#guhint')).includes('Pt complains of diarrhea.'), 'diarrhea sentence: ' + await page.innerText('#guhint'));
  await tap('.dpanel [data-pick="gu.noNew"] >> nth=-1');
  ok((await page.innerText('#guhint')).includes('No new urinary complications.'), 'no new urinary complications: ' + await page.innerText('#guhint'));
  await tap('.dpanel [data-gusx="urinary incontinence"] >> nth=-1');
  ok(await on('.dpanel [data-pick="gu.noNew"] >> nth=-1'), '"No new" stays on when incontinence is tapped');
  ok((await page.innerText('#guhint')).includes('Pt with urinary incontinence, no new urinary complications.'), 'both together: ' + await page.innerText('#guhint'));
  await tap('.dpanel [data-pick="gu.briefs"] >> nth=-1');
  ok((await page.innerText('#guhint')).includes('Pt wears adult briefs.'), 'briefs: ' + await page.innerText('#guhint'));
  await tap('.dpanel [data-gudenies] >> nth=-1');
  ok(!(await on('.dpanel [data-pick="gu.noNew"] >> nth=-1')) && (await page.innerText('#guhint')).includes('Pt denies urinary complications.') && !(await page.innerText('#guhint')).includes('no new'), 'Denies takes "No new" and the complaint off: ' + await page.innerText('#guhint'));
  await tap('.dpanel [data-pick="gu.noNew"] >> nth=-1');
  ok(!(await on('.dpanel [data-gudenies] >> nth=-1')) && !(await page.innerText('#guhint')).includes('denies'), '"No new" takes Denies off: ' + await page.innerText('#guhint'));
  await tap('[data-dclose]');

  // ---- ABX: the IV / PICC line
  await openChip('abx');
  ok(await page.locator('.dpanel #abxiv').count() === 1 && await page.locator('.dpanel [data-pick="iv.type"]').count() > 0, 'the IV / PICC choices are in the ABX button');
  await tap('.dpanel [data-pick="iv.type"][data-v="PICC"]');
  await tap('.dpanel [data-pick="iv.side"][data-v="right"]');
  await tap('.dpanel [data-pick="iv.site"][data-v="upper arm"]');
  const hintAbx = await page.innerText('#ivhint');
  ok(/PICC/.test(hintAbx) && /right/i.test(hintAbx) && /upper arm/i.test(hintAbx), 'the line is set from ABX: ' + hintAbx);
  ok(await page.getAttribute('.dchip[data-dkey="abx"]', 'aria-expanded') === 'true', 'the ABX button stays open while tapping');
  await tap('[data-dclose]');
  await openChip('exam'); await unfold();
  ok(await on('.dpanel [data-pick="iv.type"][data-v="PICC"]') && await on('.dpanel [data-pick="iv.side"][data-v="right"]'), 'the same line shows in the Exam button');
  ok((await page.innerText('#ivhint')) === hintAbx, 'and reads the same there');
  await tap('.dpanel [data-pick="iv.type"][data-v="Midline"]');
  await tap('[data-dclose]');
  await openChip('abx');
  ok(await on('.dpanel [data-pick="iv.type"][data-v="Midline"]') && !(await on('.dpanel [data-pick="iv.type"][data-v="PICC"]')), 'a change in Exam shows in ABX');
  await page.fill('.dpanel #ivline', 'Left IJ tunneled line'); await page.waitForTimeout(500);
  ok(/Left IJ tunneled line/.test(await page.innerText('#ivhint')), 'a typed line works from ABX: ' + await page.innerText('#ivhint'));
  ok(errors.length === 0, 'no page errors: ' + errors.join(' | '));
  await browser.close();
  console.log(`1212a ui: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
