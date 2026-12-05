// Made-up patients only. APP-12-05B: Undo, the pain sentence stays out, the list folds, meal orders, the first clock-in is kept,
// "Updated to version", and the message when the files on GitHub are from different versions.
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
  const T = 'Pt assessed up in wheelchair. Pain 8/10, dull ache. Fair appetite, adequate fluids intake. Denies constipation.';
  await page.fill('#note', T); await page.waitForTimeout(600);
  const note = () => page.inputValue('#note');
  const tap = async (sel) => { await page.click(sel); await page.waitForTimeout(400); };
  const openChip = async (k) => { if ((await page.getAttribute(`.dchip[data-dkey="${k}"]`, 'aria-expanded')) !== 'true') await page.click(`.dchip[data-dkey="${k}"]`); await page.waitForTimeout(300); };
  const ids = () => page.locator('#srclist .srcgroup').evaluateAll((els) => els.map((e) => e.dataset.id));
  // ---- undo after x
  await tap('#srclist .srcgroup[data-id="t:Denies constipation."] [data-srcx]');
  ok(!(await note()).includes('Denies constipation.') && await page.isVisible('#undo-btn'), 'x removes the sentence and offers Undo');
  await tap('#undo-btn');
  ok((await note()) === T, 'Undo puts the sentence back: ' + (await note()));
  // ---- pain x sticks
  await openChip('pain'); await tap('.dpanel .dkeys [data-dv="8"]'); await tap('[data-dclose]');
  await tap('#srclist .srcgroup[data-label="Pain"] [data-srcx]');
  ok(!(await page.locator('#srclist .srcgroup[data-label="Pain"]').count()) && !/Pain 8\/10/.test(await note()), 'one x takes the pain sentence out and it does not come back');
  await openChip('pain'); await tap('.dpanel .dkeys [data-dv="5"]'); await tap('[data-dclose]');
  ok((await page.locator('#srclist .srcgroup[data-label="Pain"]').count()) === 1 && /Pain 5\/10/.test(await page.textContent('#srclist')), 'changing the pain writes its sentence again');
  // ---- undo after Clear
  await openChip('meal'); await tap('.dkeys [data-dv="25"]');
  ok((await page.textContent('#mealprompt')).includes('add an order'), 'poor appetite asks about an order');
  await tap('[data-mealact="diet"]'); await tap('[data-mealact="stdys"]'); await tap('[data-mealact="stasp"]');
  const sent = async () => page.textContent('#detail-preview');
  ok(/Poor appetite with adequate fluid intake\. Pt eating 25% of meals\. Ordered dietitian referral\. Ordered ST evaluation for dysphagia and aspiration risk\./.test(await sent()), 'the orders are written after the meal sentence: ' + (await sent()).slice(0, 300));
  ok(!(await page.textContent('#mealprompt')).includes('add an order'), 'the question goes away once an order is picked');
  await tap('[data-dclear]');
  ok(!/Ordered dietitian/.test(await sent()) && await page.isVisible('#undo-btn'), 'Clear takes them off and offers Undo');
  await tap('#undo-btn');
  ok(/Ordered dietitian referral\./.test(await sent()), 'Undo after Clear brings them back');
  await tap('[data-dclose]').catch(() => {});
  // ---- undo after a slide
  await page.setViewportSize({ width: 412, height: 2600 }); await page.waitForTimeout(300);
  const before = await ids();
  const g = await page.locator(`#srclist .srcgroup[data-id="${before[before.length - 1]}"] [data-grip]`).boundingBox();
  const t = await page.locator(`#srclist .srcgroup[data-id="${before[1]}"]`).boundingBox();
  await page.mouse.move(g.x + g.width / 2, g.y + g.height / 2); await page.mouse.down();
  await page.mouse.move(g.x + g.width / 2, (g.y + t.y) / 2, { steps: 4 }); await page.mouse.move(g.x + g.width / 2, t.y + 3, { steps: 4 }); await page.mouse.up(); await page.waitForTimeout(600);
  ok(JSON.stringify(await ids()) !== JSON.stringify(before) && await page.isVisible('#undo-btn'), 'a slide offers Undo');
  await tap('#undo-btn');
  ok(JSON.stringify(await ids()) === JSON.stringify(before), 'Undo puts the section back where it was');
  // ---- the list folds
  const n = await page.locator('#srclist .srcrow').count();
  await tap('[data-srcfold]');
  ok(n > 0 && (await page.locator('#srclist .srcrow').count()) === 0 && (await page.getAttribute('[data-srcfold]', 'aria-expanded')) === 'false', 'the sentence list folds to its heading');
  ok((await sent()).length > 20, 'the paragraph that is sent still shows');
  await tap('[data-srcfold]');
  ok((await page.locator('#srclist .srcrow').count()) === n, 'and opens again');
  // ---- updated to version
  await page.evaluate(() => localStorage.setItem('bedside.version', '1'));
  await page.reload(); await page.waitForSelector('.pt-btn'); await page.waitForTimeout(2200);
  ok(/Updated to version \d+/.test(await page.textContent('#toast')), 'a new version says so once: ' + (await page.textContent('#toast')));
  await page.reload(); await page.waitForSelector('.pt-btn'); await page.waitForTimeout(2200);
  ok(!/Updated to version/.test(await page.textContent('#toast')), 'and not again');
  // ---- first clock-in kept
  const p2 = await ctx.newPage();
  await p2.goto(U + 'index.html'); await p2.waitForSelector('[data-act="add-building"]');
  await p2.click('[data-act="add-building"]'); await p2.fill('#new-building', 'Keep Hall'); await p2.click('[data-act="save-building"]'); await p2.waitForTimeout(350);
  await p2.locator('[data-act="building"]').nth(0).click(); await p2.waitForTimeout(300);
  const card = () => p2.textContent('#clock');
  await p2.click('[data-act="clock-in"]'); await p2.waitForTimeout(400);
  const first = (await p2.textContent('#firstin')).match(/today: (\S+ [AP]M)/)?.[1];
  ok(!!first, 'the first clock-in is shown: ' + (await p2.textContent('#firstin')));
  await p2.fill('[data-clock="in"][data-i="0"]', '07:42'); await p2.dispatchEvent('[data-clock="in"][data-i="0"]', 'change'); await p2.waitForTimeout(400);
  ok((await p2.textContent('#firstin')).includes(first) && (await card()).includes('Clocked in at 7:42 AM'), 'changing the In time does not change the first clock-in');
  await p2.click('[data-act="clock-del"]'); await p2.waitForTimeout(400);
  ok((await card()).includes('Not clocked in') && (await p2.textContent('#firstin')).includes(first), 'removing the time does not erase it');
  await p2.reload(); await p2.waitForSelector('#clock'); await p2.waitForTimeout(500);
  ok((await p2.textContent('#firstin')).includes(first), 'it is still there after the app is opened again');
  await p2.click('[data-act="clock-first-del"]'); await p2.waitForTimeout(200);
  ok((await p2.textContent('#firstin')).includes(first), 'Erase asks first (one tap does nothing)');
  await p2.click('[data-act="clock-first-del"]'); await p2.waitForTimeout(500);
  ok(!(await p2.locator('#firstin').count()), 'the second tap erases it');
  await p2.close();
  // ---- files from different versions
  const p3 = await ctx.newPage();
  await p3.route('**/js/defaults.js', async (route) => { const r = await route.fetch(); const body = (await r.text()).replace('export const DEFAULTS_BUILD', 'const DEFAULTS_BUILD'); await route.fulfill({ response: r, body }); });
  await p3.goto(U + 'index.html'); await p3.waitForSelector('#loadfail', { timeout: 15000 }).catch(() => {});
  const msg = (await p3.locator('#loadfail').count()) ? await p3.textContent('#loadfail') : '';
  ok(/did not load/.test(msg) && /defaults\.js on GitHub is older/.test(msg) && /DEFAULTS_BUILD/.test(msg), 'an older defaults.js is named instead of a blank screen: ' + msg.slice(0, 200));
  await p3.close();
  const p4 = await ctx.newPage();
  await p4.goto(U + 'index.html'); await p4.waitForSelector('[data-act="add-building"], [data-act="building"]'); await p4.waitForTimeout(500);
  ok(!(await p4.locator('#loadfail').count()), 'no message when the files match');
  await p4.close();
  ok(!errors.length, 'no page errors: ' + errors.join(' | '));
  await browser.close();
  console.log(`1205b ui: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
