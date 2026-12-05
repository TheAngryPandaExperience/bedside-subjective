// Made-up patients only (the demo). APP-12-04D: hold the grip and slide a section up or down.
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
  await page.fill('#note', 'Pt assessed up in wheelchair. Fair appetite, adequate fluids intake. Denies constipation. Pt continues to work with therapy.');
  await page.waitForTimeout(700);
  await page.setViewportSize({ width: 412, height: 2600 }); await page.waitForTimeout(300);
  const order = () => page.locator('#srclist .srcgroup').evaluateAll((els) => els.map((e) => e.dataset.id));
  const sent = async () => (await page.textContent('#detail-preview')).replace(/^As it will be sent:/, '');
  const before = await order();
  ok(before.length >= 4 && before[0] === 't:Pt assessed up in wheelchair.', 'the list is in the order sent, each free sentence its own row: ' + before.join(' | '));
  ok((await page.locator('#srclist .srcgroup [data-grip]').count()) === before.length, 'every section has one grip');
  ok(!(await page.locator('[data-srcreset]').count()), 'no Reset order before anything is moved');
  const slide = async (id, toId, after = false) => {
    const g = await page.locator(`#srclist .srcgroup[data-id="${id}"] [data-grip]`).boundingBox();
    const t = await page.locator(`#srclist .srcgroup[data-id="${toId}"]`).boundingBox();
    await page.mouse.move(g.x + g.width / 2, g.y + g.height / 2);
    await page.mouse.down();
    const y = after ? t.y + t.height - 3 : t.y + 3;
    await page.mouse.move(g.x + g.width / 2, (g.y + y) / 2, { steps: 4 });
    await page.mouse.move(g.x + g.width / 2, y, { steps: 4 });
    await page.screenshot({ path: '/tmp/drag56.png', clip: { x: 0, y: Math.max(0, t.y - 200), width: 412, height: 900 } }).catch(() => {});
    await page.mouse.up(); await page.waitForTimeout(700);
  };
  const last = before[before.length - 1];
  await slide(last, before[1]);
  let now = await order();
  ok(now[1] === last && now.length === before.length, 'sliding the last section up puts it second: ' + now.join(' | '));
  const lastText = (await page.locator(`#srclist .srcgroup[data-id="${last}"] .srcrow > span:nth-child(3)`).allTextContents()).map((x) => x.trim()).join(' ');
  ok((await sent()).startsWith('Pt assessed up in wheelchair. ' + lastText), 'and the paragraph that is sent follows the list: ' + (await sent()).slice(0, 140));
  ok((await page.locator('[data-srcreset]').count()) === 1, 'Reset order shows after a move');
  await slide('t:Pt assessed up in wheelchair.', now[now.length - 1], true);
  now = await order();
  ok(now[now.length - 1] === 't:Pt assessed up in wheelchair.', 'a free sentence slides to the end: ' + now.join(' | '));
  // a plain swipe on a sentence (not the grip) moves nothing
  const s = await page.locator('#srclist .srcgroup >> nth=0').locator('.srcrow > span:nth-child(3)').boundingBox();
  await page.mouse.move(s.x + 20, s.y + 5); await page.mouse.down(); await page.mouse.move(s.x + 20, s.y + 300, { steps: 5 }); await page.mouse.up(); await page.waitForTimeout(400);
  ok(JSON.stringify(await order()) === JSON.stringify(now), 'dragging on the sentence itself moves nothing');
  // the order is kept: leave and come back
  await page.click('[data-dclose]').catch(() => {});
  await page.reload(); await page.waitForSelector('.pt-btn'); await page.click('.pt-btn >> nth=1'); await page.waitForSelector('#srclist .srcgroup'); await page.waitForTimeout(500);
  const f2 = await page.$('[data-chipsfold][aria-expanded="false"]'); if (f2) await f2.click();
  ok(JSON.stringify(await order()) === JSON.stringify(now), 'the order is kept for this patient after leaving and coming back');
  // another patient is untouched
  await page.goBack().catch(() => {}); 
  await page.goto('http://127.0.0.1:8765/demo.html'); await page.waitForSelector('.pt-btn'); await page.click('.pt-btn >> nth=0'); await page.waitForSelector('#note'); await page.waitForTimeout(500);
  ok(!(await page.locator('[data-srcreset]').count()), 'another patient has no moved order');
  await page.goto('http://127.0.0.1:8765/demo.html'); await page.waitForSelector('.pt-btn'); await page.click('.pt-btn >> nth=1'); await page.waitForSelector('[data-srcreset]'); await page.waitForTimeout(400);
  await page.click('[data-srcreset]'); await page.waitForTimeout(700);
  ok(JSON.stringify(await order()) === JSON.stringify(before) && !(await page.locator('[data-srcreset]').count()), 'Reset order puts the automatic order back: ' + (await order()).join(' | '));
  await page.locator('#srclist').screenshot({ path: '/tmp/src56.png' }).catch(() => {});
  ok(!errors.length, 'no page errors: ' + errors.join(' | '));
  await browser.close();
  console.log(`1204d ui: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
