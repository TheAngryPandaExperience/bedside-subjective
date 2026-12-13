// Made-up patients only (the demo). APP-12-05A: pains in colors, sides per area, therapy, breathing reasons, sediment, tag tap, green Most used.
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
  await page.fill('#note', 'Pt assessed up in wheelchair. Pain 8/10, dull ache. Pain level within acceptable limits. Denies constipation.');
  await page.waitForTimeout(600);
  const openChip = async (k) => { if ((await page.getAttribute(`.dchip[data-dkey="${k}"]`, 'aria-expanded')) !== 'true') await page.click(`.dchip[data-dkey="${k}"]`); await page.waitForTimeout(300); };
  const note = () => page.inputValue('#note');
  const tap = async (sel) => { await page.click(sel); await page.waitForTimeout(350); };
  // ---- pain
  await openChip('pain');
  await tap('[data-dclear]'); await openChip('pain');
  const sites = (await page.locator('[data-act="pain-site"]').allTextContents()).map((x) => x.trim());
  const types = (await page.locator('[data-act="pain-type"]').allTextContents()).map((x) => x.trim());
  ok(JSON.stringify(sites) === JSON.stringify([...sites].sort()) && JSON.stringify(types) === JSON.stringify([...types].sort()), 'areas and types are A to Z: ' + sites.join(','));
  await tap('.dpanel .dkeys [data-dv="3"]'); await tap('[data-act="pain-site"][data-v="back"]'); await tap('[data-act="pain-type"][data-v="dull"]');
  ok(!(await page.locator('.painside').count()), 'back has no side row');
  ok((await page.locator('#painchips [data-paincur]').count()) === 1 && (await page.locator('[data-painadd]').count()) === 1, 'one pain chip and "Add a pain"');
  await tap('[data-painadd]');
  await tap('.dpanel .dkeys [data-dv="4"]'); await tap('[data-act="pain-site"][data-v="knee"]');
  ok((await page.locator('.painside[data-site="knee"] [data-act="pain-side"]').count()) === 3, 'knee gets its own side row');
  await tap('[data-act="pain-side"][data-site="knee"][data-v="right"]');
  await tap('[data-act="pain-site"][data-v="hip"]'); await tap('[data-act="pain-side"][data-site="hip"][data-v="left"]');
  const sent = async () => (await page.textContent('#detail-preview')) + ' ' + (await note());
  ok(/Pain 3\/10 to back, dull\. Pain 4\/10 to right knee and left hip\./.test(await sent()), 'two pains, one sentence each, two areas in one sentence with their sides: ' + (await sent()).slice(0, 260));
  const bg = (sel) => page.locator(sel).evaluate((e) => getComputedStyle(e).backgroundColor);
  const c3 = await bg('.dpanel .dkeys [data-dv="3"]'), c4 = await bg('.dpanel .dkeys [data-dv="4"]'), cKnee = await bg('[data-act="pain-site"][data-v="knee"]'), cBack = await bg('[data-act="pain-site"][data-v="back"]'), cRight = await bg('[data-act="pain-side"][data-site="knee"][data-v="right"]'), cDull = await bg('[data-act="pain-type"][data-v="dull"]');
  ok(c3 !== c4 && c3 === cBack && c3 === cDull && c4 === cKnee && c4 === cRight, `each pain has its own color on level, area, side and type: ${c3} / ${c4}`);
  ok((await page.locator('.dchip[data-dkey="pain"]').textContent()).includes('3/10, 4/10'), 'the Pain button shows both levels');
  await page.locator('.dpanel').screenshot({ path: '/tmp/pain57.png' }).catch(() => {});
  await tap('#painchips [data-paincur="0"]');
  ok(!(await page.locator('.painside').count()) && (await page.locator('[data-painrm]').count()) === 0, 'back on pain 1: its own areas, no Remove button');
  await tap('#painchips [data-paincur="1"]'); await tap('[data-painrm]');
  ok(/Pain 3\/10 to back, dull\./.test(await sent()) && !/4\/10/.test(await sent()), 'Remove pain 2 takes its sentence out: ' + (await sent()).slice(0, 200));
  // ---- therapy
  await openChip('therapy');
  await tap('[data-thmode="ambulated"]');
  ok((await page.textContent('[data-thmode="ambulated"]')).trim() === 'Ambulated', 'first tap: Ambulated');
  await tap('[data-thmode="ambulated"]');
  ok((await page.textContent('[data-thmode="ambulated"]')).trim() === 'Ambulating' && /Pt ambulating/.test(await sent()), 'second tap: Ambulating, and the note says so');
  await tap('[data-thmode="ambulated"]');
  ok((await page.textContent('[data-thmode="ambulated"]')).trim() === 'Ambulated' && !(await page.locator('[data-thmode="ambulated"].on').count()), 'third tap: off');
  await tap('[data-threfused]');
  ok(/Pt refused therapy today\./.test(await sent()), 'Refused therapy today');
  await tap('[data-thwhy="pain"]');
  ok(/Pt refused therapy today due to pain limitations\./.test(await sent()), 'a reason can be added to Refused: ' + (await sent()).slice(0, 200));
  await tap('[data-dclear]');
  // ---- breathing
  await openChip('o2');
  const sfold = await page.$('[data-sfold="o2.symptoms"][aria-expanded="false"]'); if (sfold) { await sfold.click(); await page.waitForTimeout(300); }
  ok((await page.locator('#o2why button').count()) === 4 && (await page.locator('#o2why button[disabled]').count()) === 4, 'four reason buttons (his list of 12/9), off until a symptom is reported');
  await tap('[data-o2sob="reports"]'); await tap('#o2why [data-v="with exertion"]');
  ok(/Pt reports shortness of breath with exertion\./.test(await sent()), 'reason is written: ' + (await sent()).slice(0, 200));
  // ---- Most used heading
  const mu = page.locator('#muhead');
  if (await mu.count()) ok((await mu.first().evaluate((e) => getComputedStyle(e).color)) !== (await page.locator('.small.muted').first().evaluate((e) => getComputedStyle(e).color)), 'Most used heading is its own (green) color');
  else ok(true, 'no Most used row yet on this panel');
  // ---- tag tap
  await tap('[data-dclose]').catch(() => {});
  await page.waitForTimeout(300);
  const tagSel = '#srclist .srcgroup[data-id="d:o2"] [data-srcopen]';
  ok((await page.locator(tagSel).count()) === 1, 'the O2 sentence has its tag');
  await page.click(tagSel); await page.waitForTimeout(500);
  ok((await page.getAttribute('.dchip[data-dkey="o2"]', 'aria-expanded')) === 'true', 'one tap on the tag opens that section');
  await tap('[data-dclose]').catch(() => {});
  await page.click('#srclist .srcgroup[data-label="Pain"] [data-srcopen] >> nth=0'); await page.waitForTimeout(500);
  ok((await page.getAttribute('.dchip[data-dkey="pain"]', 'aria-expanded')) === 'true', "the note's own pain sentence is tagged Pain and opens Pain");
  await tap('[data-dclose]').catch(() => {});
  await page.click('#srclist .srcgroup[data-label="Free text"] [data-srcopen] >> nth=0'); await page.waitForTimeout(400);
  const sel = await page.evaluate(() => { const t = document.getElementById('note'); return document.activeElement === t ? t.value.slice(t.selectionStart, t.selectionEnd) : null; });
  ok(sel === 'Pain level within acceptable limits.', 'a Free text tag selects that sentence in the note box: ' + sel);
  // ---- sediment
  await openChip('bm');
  for (const s of await page.$$('[data-sfold][aria-expanded="false"]')) { await s.click(); await page.waitForTimeout(150); }
  await tap('[data-gucath="Foley"]'); await tap('[data-pick="gu.cathSx"][data-v="sediment"]');
  ok(/Foley catheter in place, sediment noted in tubing\./.test(await sent()), 'catheter sediment: ' + (await sent()).slice(0, 240));
  ok(!errors.length, 'no page errors: ' + errors.join(' | '));
  await browser.close();
  console.log(`1205a ui: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
