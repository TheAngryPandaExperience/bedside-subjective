// Made-up patients only. Drives the real app: from a Check line to the sentence, delete it, or open the button that
// wrote it; and from the screen before sending straight to the note (APP-12-01A).
const { chromium, devices } = require('playwright');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; } else { fail++; console.log('FAIL', m); } };
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices['Pixel 7'], serviceWorkers: 'block' });
  await ctx.addInitScript(() => { Math.random = () => 0; });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('http://127.0.0.1:8765/index.html'); await page.waitForSelector('[data-act="add-building"]');
  await page.click('[data-act="add-building"]'); await page.fill('#new-building', 'Check Hall'); await page.click('[data-act="save-building"]'); await page.waitForTimeout(400);
  const addPt = async (l, m) => { await page.click('[data-act="add-pt"]'); await page.fill('#ap-last', l); await page.fill('#ap-first', 'Pat'); await page.fill('#ap-mrn', m); await page.click('[data-act="add-pt-save"]'); await page.waitForTimeout(300); };
  const fresh = async () => { await page.waitForSelector('[data-act="loc"]'); await page.click('[data-act="loc"]'); await page.click('[data-act="pain-pick"][data-v="2"]'); await page.click('button.primary[data-act="pain"]'); await page.waitForSelector('#note'); };
  const box = async () => (await page.textContent('#clashbox')) || '';
  const setNote = async (t) => { await page.fill('#note', t); await page.waitForTimeout(400); };
  const back = async () => { await page.goBack(); await page.waitForSelector('[data-act="open"]'); };

  await addPt('Duck', '9002'); await addPt('Goof', '9003');
  await page.locator('[data-act="open"]').nth(0).click(); await fresh();
  const NEG = 'Pt denies shortness of breath.', POS = 'Pt reports shortness of breath with walking.';
  await setNote(`Pt assessed up in chair. ${NEG} Good appetite. ${POS} Pt denies constipation.`);
  ok((await box()).includes('breathing') && (await box()).includes(NEG) && (await box()).includes(POS), 'the Check box lists the two statements');
  ok((await page.$$('#clashbox [data-act="clash-go"]')).length === 2 && (await page.$$('#clashbox [data-act="clash-del"]')).length === 2, 'each typed statement has "Show in note" and "Delete this sentence"');

  if ((await page.$$('#clashbox [data-act="clash-go"]')).length !== 2) console.log('BOX', await page.innerHTML('#clashbox'), '| NOTE', await page.inputValue('#note'));
  // show in note: the sentence is selected in the note text
  await page.locator('#clashbox [data-act="clash-go"]').nth(1).click(); await page.waitForTimeout(200);
  const sel = await page.$eval('#note', (t) => ({ s: t.value.slice(t.selectionStart, t.selectionEnd), focused: document.activeElement === t }));
  ok(sel.s === POS && sel.focused, 'Show in note: the note text is in focus with exactly that sentence selected: ' + JSON.stringify(sel));
  const vis = await page.$eval('#note', (t) => { const r = t.getBoundingClientRect(); return r.top >= 0 && r.top < window.innerHeight; });
  ok(vis, 'and the note box is on screen');

  // delete: first tap asks, second deletes only that sentence
  const before = await page.inputValue('#note');
  await page.locator('#clashbox [data-act="clash-del"]').nth(0).click(); await page.waitForTimeout(150);
  ok((await page.inputValue('#note')) === before && (await page.textContent('#clashbox [data-act="clash-del"][data-armed="1"]')) === 'Tap again to delete', 'the first tap on Delete only asks - nothing is deleted yet');
  await page.click('#clashbox [data-act="clash-del"][data-armed="1"]'); await page.waitForTimeout(500);
  ok((await page.inputValue('#note')) === `Pt assessed up in chair. Good appetite. ${POS} Pt denies constipation.`, 'the second tap takes out that one sentence and nothing else: ' + await page.inputValue('#note'));
  ok(!(await box()).includes('breathing'), 'the Check line is gone');
  await back();
  await page.locator('[data-act="open"]').nth(0).click(); await page.waitForSelector('#note');
  ok((await page.inputValue('#note')) === `Pt assessed up in chair. Good appetite. ${POS} Pt denies constipation.`, 'the deletion was saved');

  // a statement written by a detail button: the box opens that button
  await page.click('.dchip[data-dkey="exam"]'); await page.waitForSelector('[data-exinput="Resp"]');
  await page.fill('[data-exinput="Resp"]', 'Clear to auscultation'); await page.waitForTimeout(300);
  await page.click('.dchip[data-dkey="o2"]'); await page.waitForSelector('[data-pick="o2.wheeze"][data-v="reports"]');
  await page.click('[data-pick="o2.wheeze"][data-v="reports"]:not([data-mu])'); await page.waitForTimeout(400);
  await page.click('[data-dclose]'); await page.waitForTimeout(300);
  ok((await box()).includes('wheezing') && (await page.$$('#clashbox [data-act="clash-detail"]')).length === 2 , 'exam clear against wheezing reported: both statements offer the button that set them');
  const labels = await page.$$eval('#clashbox [data-act="clash-detail"]', (els) => els.map((e) => `${e.dataset.k}|${e.textContent}`));
  ok(labels.some((x) => x.startsWith('exam|Open ')) && labels.some((x) => x.startsWith('o2|Open ')), 'one opens Exam, the other the oxygen button: ' + labels.join(' / '));
  ok((await page.$$('#clashbox [data-act="clash-del"]')).length === 0, 'a sentence set by a button has no Delete - it is untapped on its button');
  await page.click('#clashbox [data-act="clash-detail"][data-k="o2"]'); await page.waitForTimeout(300);
  ok(!!(await page.$('[data-pick="o2.wheeze"]')) && (await page.getAttribute('.dchip[data-dkey="o2"]', 'aria-expanded')) === 'true', 'tapping it opens the oxygen button\'s panel');
  await page.click('[data-pick="o2.wheeze"][data-v="reports"]:not([data-mu])'); await page.waitForTimeout(400);
  ok(!(await box()).includes('wheezing'), 'untapped there, the Check line is gone');
  // the details row folded: the box still opens the button
  await page.click('[data-pick="o2.wheeze"][data-v="reports"]:not([data-mu])'); await page.waitForTimeout(300);
  await page.click('[data-dclose]'); await page.waitForTimeout(200);
  await page.click('[data-chipsfold]'); await page.waitForTimeout(200);
  await page.click('#clashbox [data-act="clash-detail"][data-k="exam"]'); await page.waitForTimeout(350);
  ok(!!(await page.$('[data-exinput="Resp"]')), 'with the Details row folded, the box unfolds it and opens Exam');
  await back();

  // the screen before sending: the box opens the note
  await page.locator('[data-act="open"]').nth(1).click(); await fresh();
  await setNote('Pt assessed in bed. Pt denies pain. Pt reports pain in the left knee.');
  await back();
  await page.click('[data-act="send"]'); await page.waitForTimeout(600);
  const h1 = await page.textContent('h1');
  ok(h1.includes('Check before sending'), 'sending stops at the Check screen: ' + h1);
  const opens = await page.$$('[data-act="clash-open"]');
  ok(opens.length === 2, 'each patient\'s box has "Open this note" (' + opens.length + ')');
  ok((await page.$$('.banner [data-act="clash-del"]')).length === 0, 'nothing can be deleted from the sending screen itself');
  await page.locator('[data-act="clash-open"]').nth(1).click(); await page.waitForSelector('#note'); await page.waitForTimeout(500);
  ok((await page.inputValue('#note')).includes('left knee') && (await box()).includes('pain'), 'it opens that patient\'s note, with its Check box');
  const inView = await page.$eval('#clashbox', (e) => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= window.innerHeight + 40; });
  ok(inView, 'and the Check box is on screen');
  ok(errors.length === 0, 'no page errors: ' + errors.join(' | '));
  console.log(`ui 12-01A: ${pass} passed, ${fail} failed`);
  await browser.close(); process.exit(fail ? 1 : 0);
})();
