// Made-up patients only (the demo). APP-12-04B: the narrative listed by source, each sentence with an x on the right.
const { chromium, devices } = require('playwright');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; } else { fail++; console.log('FAIL', m); } };
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices['Pixel 7'], serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('http://127.0.0.1:8765/demo.html'); await page.waitForSelector('.pt-btn');
  await page.click('.pt-btn >> nth=1'); await page.waitForSelector('#note'); await page.waitForTimeout(400);
  const f = await page.$('[data-chipsfold][aria-expanded="false"]'); if (f) await f.click();
  await page.fill('#note', 'Pt assessed up in wheelchair. Pain 8/10, dull ache. Pain level within acceptable limits. Pt has a fair appetite.');
  await page.waitForTimeout(700);
  const labels = () => page.locator('#srclist .srcgroup').evaluateAll((els) => els.map((e) => e.dataset.label));
  const rows = (label) => page.locator(`#srclist .srcgroup[data-label="${label}"] .srcrow > span:nth-child(3)`).allTextContents().then((a) => a.map((x) => x.replace(/[✕↺]/g, '').replace(/\s+/g, ' ').trim()));
  ok((await labels())[0] === 'Assessed' && (await rows('Free text')).length === 2 && (await rows('Pain')).length === 1 && (await rows('Assessed')).length === 1, 'what is typed is listed under Free text, one sentence a row: ' + (await rows('Free text')).join(' | '));
  ok((await page.locator('#srclist [data-srcx]').count()) === 4, 'each row has its x');
  const box = await page.locator('#srclist .srcrow >> nth=0 >> [data-srcx]').boundingBox(); const rowBox = await page.locator('#srclist .srcrow >> nth=0').boundingBox();
  ok(box.x + box.width > rowBox.x + rowBox.width - 4 && box.width >= 36 && box.height >= 32, 'the x is on the right and big enough to tap');
  // x on a free-text sentence
  await page.click('#srclist .srcgroup[data-label="Free text"] .srcrow >> nth=0 >> [data-srcx]'); await page.waitForTimeout(600);
  const note = await page.inputValue('#note');
  ok(note === 'Pt assessed up in wheelchair. Pain 8/10, dull ache. Pt has a fair appetite.', 'x takes that sentence out of the free text: ' + note);
  ok((await rows('Free text')).length === 1, 'and out of the list');
  // a button writes a sentence: it gets its own group
  if ((await page.getAttribute('.dchip[data-dkey="overnight"]', 'aria-expanded')) !== 'true') await page.click('.dchip[data-dkey="overnight"]');
  await page.click('[data-dv="No acute events overnight"]'); await page.waitForTimeout(700);
  ok((await labels()).includes('Overnight'), 'a button that writes a sentence gets its own group: ' + (await labels()).join(', '));
  const on = (await rows('Overnight'))[0];
  ok((await page.textContent('#detail-preview')).includes(on), 'and the sentence is in the paragraph that will be sent');
  await page.click('#srclist .srcgroup[data-label="Overnight"] [data-srcx]'); await page.waitForTimeout(600);
  ok(!(await page.textContent('#detail-preview')).includes(on), 'x on a button sentence takes it out of what is sent');
  ok((await page.locator('#srclist .srcgroup[data-label="Overnight"] .srcrow[data-cut="1"]').count()) === 1 && (await page.locator('#srclist .srcgroup[data-label="Overnight"] [data-srcback]').count()) === 1, 'it stays listed, crossed out, with a put-back arrow');
  await page.click('#srclist .srcgroup[data-label="Overnight"] [data-srcback]'); await page.waitForTimeout(600);
  ok((await page.textContent('#detail-preview')).includes(on), 'the arrow puts it back');
  // it is kept when the note is left and opened again
  await page.click('#srclist .srcgroup[data-label="Overnight"] [data-srcx]'); await page.waitForTimeout(500);
  const close = await page.$('[data-dclose]'); if (close) await close.click();
  await page.waitForTimeout(300); await page.goBack(); await page.waitForSelector('.pt-btn');
  await page.click('.pt-btn >> nth=1'); await page.waitForSelector('#note'); await page.waitForTimeout(600);
  ok((await page.locator('#srclist .srcgroup[data-label="Overnight"] .srcrow[data-cut="1"]').count()) === 1 && !(await page.textContent('#detail-preview')).includes(on), 'a sentence taken out stays out after leaving the note and coming back');
  ok(/As it will be sent/.test(await page.textContent('#detail-preview')), 'the paragraph as it will be sent is still shown under the list');
  ok(!errors.length, 'no page errors ' + errors.join(' | '));
  console.log(`1204b ui: ${pass} passed, ${fail} failed`);
  await browser.close();
  process.exit(fail ? 1 : 0);
})();
