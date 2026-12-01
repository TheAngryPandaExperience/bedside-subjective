// Made-up patients only. Drives the real app: the IV line and its DC date, at the end of the Exam button
// (APP-11-30A; APP-11-30B: tapped with buttons so the line always reads the same).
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
  await page.click('[data-act="add-building"]'); await page.fill('#new-building', 'IV Hall'); await page.click('[data-act="save-building"]'); await page.waitForTimeout(400);
  const setDate = async (d) => { await page.fill('#date', d); await page.dispatchEvent('#date', 'change'); await page.waitForTimeout(300); };
  const addPt = async (l, m) => { await page.click('[data-act="add-pt"]'); await page.fill('#ap-last', l); await page.fill('#ap-first', 'Pat'); await page.fill('#ap-mrn', m); await page.click('[data-act="add-pt-save"]'); await page.waitForTimeout(300); };
  const fresh = async () => { await page.waitForSelector('[data-act="loc"]'); await page.click('[data-act="loc"]'); await page.click('[data-act="pain-pick"][data-v="2"]'); await page.click('button.primary[data-act="pain"]'); await page.waitForSelector('#note'); };
  const prev = async () => (await page.textContent('#detail-preview')) || '';
  const tap = async (sel) => { await page.click(`${sel}:not([data-mu])`); await page.waitForTimeout(230); };
  const lit = async (sel) => page.$eval(`${sel}:not([data-mu])`, (e) => e.classList.contains('on'));
  const openExam = async () => { await page.click('.dchip[data-dkey="exam"]'); await page.waitForSelector('#ivline'); };
  const back = async () => { await page.goBack(); await page.waitForSelector('[data-act="open"]'); };
  const stored = async (date) => page.evaluate(async (dt) => { const s = await import('./js/store.js'); const d = (await s.listDays()).find((x) => x.date === dt); return d.patients.map((q) => q.iv || null); }, date);
  const T = (v) => `[data-pick="iv.type"][data-v="${v}"]`, S = (v) => `[data-pick="iv.side"][data-v="${v}"]`, W = (v) => `[data-pick="iv.site"][data-v="${v}"]`;
  const DC = (d) => `[data-pick="iv.dc"][data-v="${d}"]`;

  // day 1: tap the line, no DC
  await setDate('2026-11-26'); await addPt('Duck', '9002'); await addPt('Goof', '9003');
  await page.locator('[data-act="open"]').nth(0).click(); await fresh(); await openExam();
  const sec = await page.textContent('[data-sec="exam.IV"]');
  ok(['PICC', 'Midline', 'Peripheral IV', 'Central line', 'Port', 'Right', 'Left', 'Upper arm', 'Forearm', 'DC today (11/26/2026)'].every((w) => sec.includes(w)), 'the Exam button ends with IV line buttons: kind, side, site and DC today');
  await tap(S('right')); await tap(W('upper arm'));
  ok(!(await prev()).includes('IV line') && (await page.textContent('#ivhint')).includes('Tap the kind of line'), 'side and site alone send nothing; the hint asks for the kind');
  await tap(T('PICC'));
  ok((await prev()).includes('IV line: PICC, right upper arm') && !(await prev()).includes('IV line DC'), 'three taps: "IV line: PICC, right upper arm" is shown under the note as it will be sent, with no DC line');
  ok(await lit(T('PICC')) && await lit(S('right')) && await lit(W('upper arm')) && !(await lit(DC('2026-11-26'))), 'the tapped buttons are lit; DC is not');
  ok(!(await page.inputValue('#note')).includes('IV line') && !(await page.inputValue('#note')).includes('PICC'), 'the note text itself has no IV words');
  ok((await page.textContent('#ivhint')).includes('stays in the exam until you tap DC'), 'the hint says it stays until DC');
  await tap(S('left'));
  ok((await prev()).includes('IV line: PICC, left upper arm') && !(await prev()).includes('right upper arm'), 'tapping the other side replaces it');
  await tap(S('right'));
  await back();
  await page.locator('[data-act="open"]').nth(0).click(); await page.waitForSelector('#note');
  ok((await page.textContent('.dchip[data-dkey="exam"]')).includes('1') && (await prev()).includes('IV line: PICC, right upper arm'), 'saved: still there after leaving and coming back, and the Exam button shows it is filled');
  await back();
  await page.locator('[data-act="open"]').nth(1).click(); await fresh(); await back();
  const st = await stored('2026-11-26');
  ok(st[1] === null && st[0] && st[0].type === 'PICC' && st[0].side === 'right' && st[0].site === 'upper arm' && Object.keys(st[0]).length === 3, 'saved on that patient only, as the taps: ' + JSON.stringify(st));

  // day 2: started from the last note -> the line comes along, buttons lit; then DC today
  await setDate('2026-11-27'); await addPt('Duck', '9002'); await addPt('Goof', '9003');
  await page.locator('[data-act="open"]').nth(0).click(); await page.waitForSelector('[data-act="carry"]'); await page.click('[data-act="carry"]'); await page.waitForSelector('#note');
  ok((await prev()).includes('IV line: PICC, right upper arm'), 'next day, started from the last note: the IV line is carried, same words');
  await openExam();
  ok(await lit(T('PICC')) && await lit(S('right')) && await lit(W('upper arm')) && (await page.textContent('#ivhint')).includes('Carried from'), 'its buttons are lit, and the hint says where it came from');
  await tap(DC('2026-11-27'));
  const pv = await prev();
  ok(pv.includes('IV line: PICC, right upper arm') && pv.includes('IV line DC: 11/27/2026') && await lit(DC('2026-11-27')), 'DC today: the DC line is added under the note, same words for the line: ' + pv.slice(-120));
  ok(!(await page.inputValue('#note')).includes('11/27'), 'the DC date is not in the note text');
  ok((await page.textContent('#ivhint')).includes('taken out of the exam for visits on or after 11/27/2026'), 'the hint says what the computer will do');
  await tap(DC('2026-11-27'));
  ok(!(await prev()).includes('IV line DC') && (await prev()).includes('IV line: PICC, right upper arm'), 'tapping DC today again takes the DC back; the line stays');
  await page.fill('#ivdc', '2026-11-29'); await page.waitForTimeout(500);
  ok((await prev()).includes('IV line DC: 11/29/2026') && !(await lit(DC('2026-11-27'))), 'another DC date can be given instead');
  await tap(DC('2026-11-27'));
  ok((await prev()).includes('IV line DC: 11/27/2026') && !(await prev()).includes('11/29/2026') && (await page.inputValue('#ivdc')) === '', 'DC today replaces the other date');
  await back();
  await page.locator('[data-act="open"]').nth(1).click(); await page.waitForSelector('[data-act="carry"]'); await page.click('[data-act="carry"]'); await page.waitForSelector('#note');
  ok(!(await prev()).includes('IV line'), 'the other patient, who had no IV line, gets none');
  await back();

  // day 3: the line was discontinued on day 2 -> nothing is carried
  await setDate('2026-11-28'); await addPt('Duck', '9002');
  await page.locator('[data-act="open"]').nth(0).click(); await page.waitForSelector('[data-act="carry"]'); await page.click('[data-act="carry"]'); await page.waitForSelector('#note');
  ok(!(await prev()).includes('IV line'), 'the day after the DC date went out: no IV line is carried');
  await openExam();
  ok(!(await lit(T('PICC'))) && !(await lit(S('right'))) && (await page.inputValue('#ivline')) === '' && (await page.inputValue('#ivdc')) === '', 'and no button is lit');
  // a line that is not listed can be typed; a tap replaces it
  await tap(T('Midline'));
  await page.fill('#ivline', 'tunneled catheter, right chest'); await page.waitForTimeout(500);
  ok((await prev()).includes('IV line: tunneled catheter, right chest') && !(await prev()).includes('Midline') && !(await lit(T('Midline'))), 'a typed line replaces the taps');
  await tap(T('Port')); await tap(W('chest'));
  ok((await prev()).includes('IV line: Port, chest') && !(await prev()).includes('tunneled') && (await page.inputValue('#ivline')) === '', 'a tap replaces the typed line');
  await page.screenshot({ path: require('os').tmpdir() + '/shot_iv.png', fullPage: true });
  const box = await page.$eval('[data-sec="exam.IV"]', (e) => { const r = e.getBoundingClientRect(); return { y: r.top + window.scrollY, h: r.height }; });
  console.log('IVBOX', JSON.stringify(box));
  await page.click('[data-dclear]'); await page.waitForTimeout(300);
  ok(!(await prev()).includes('IV line'), 'Clear on Exam clears the IV line too');
  ok(errors.length === 0, 'no page errors: ' + errors.join(' | '));
  console.log(`ui 11-30A/B: ${pass} passed, ${fail} failed`);
  await browser.close(); process.exit(fail ? 1 : 0);
})();
