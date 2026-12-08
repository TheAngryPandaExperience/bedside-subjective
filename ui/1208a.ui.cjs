// APP-12-08A: dialysis chair time, Assessed "in", kept devices in Exam, the note type, Visit times. Made-up patients.
const { chromium, devices } = require('playwright');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices['Galaxy S9+'], serviceWorkers: 'block' });
  await ctx.addInitScript(() => { Math.random = () => 0; });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('http://127.0.0.1:8770/index.html'); await page.waitForSelector('[data-act="add-building"]');
  await page.evaluate(() => { const f = self.fetch; window.__vt = []; self.fetch = (u, o) => { if (String(u?.url || u).includes('api/roster')) { window.__vt.push(JSON.parse(o.body)); return Promise.resolve(new Response('{"ok":true}', { status: 200 })); } return f(u, o); }; });
  await page.click('[data-act="add-building"]'); await page.fill('#new-building', 'Place Hall'); await page.click('[data-act="save-building"]'); await page.waitForTimeout(400);
  await page.fill('#date', '2026-12-08'); await page.dispatchEvent('#date', 'change'); await page.waitForTimeout(300);
  for (const [l, m] of [['Duck', '9002'], ['Mouse', '9003'], ['Dog', '9004'], ['Goof', '9005'], ['Bear', '9006'], ['Cat', '9007']]) { await page.click('[data-act="add-pt"]'); await page.fill('#ap-last', l); await page.fill('#ap-first', 'Pat'); await page.fill('#ap-mrn', m); await page.click('[data-act="add-pt-save"]'); await page.waitForTimeout(250); }
  const start = async (i, loc = 0) => { await page.locator('[data-act="open"]').nth(i).click(); await page.waitForSelector('[data-act="loc"]'); await page.locator('[data-act="loc"]').nth(loc).click(); await page.click('[data-act="pain-pick"][data-v="2"]'); await page.click('button.primary[data-act="pain"]'); await page.waitForSelector('#note'); };
  const back = async () => { await page.click('[data-act="done"]'); await page.waitForSelector('.pt-btn'); };
  const tap = async (sel) => { await page.click(sel); await page.waitForTimeout(300); };
  const prev = async () => { await page.waitForTimeout(450); return page.textContent('#detail-preview'); };

  // ---- patient 1 ----
  await page.locator('[data-act="open"]').nth(0).click(); await page.waitForSelector('[data-act="loc"]');
  const locs = await page.$$eval('[data-act="loc"] span', (e) => e.map((x) => x.textContent.trim()));
  ok(locs.includes('walker'), 'walker is one of the places on the first screen: ' + locs.join(', '));
  await page.locator('[data-act="loc"]', { hasText: 'walker' }).click(); await page.click('[data-act="pain-pick"][data-v="2"]'); await page.click('button.primary[data-act="pain"]'); await page.waitForSelector('#note');
  ok((await page.inputValue('#note')).startsWith('Pt assessed with walker.'), 'the note starts "Pt assessed with walker."');
  // the kind of note
  ok((await page.$$eval('.type-row [data-act="ntype"]', (e) => e.map((x) => x.textContent.trim()).join(' '))) === 'PN MN HP DC', 'the note has the four kinds: PN MN HP DC');
  ok((await page.textContent('.type-row [data-act="ntype"].on')) === 'MN', 'a patient with no earlier note starts as MN');
  // Assessed: in
  await tap('.dchip[data-dkey="loc"]'); await page.waitForSelector('#locin [data-locin=""]');
  ok((await page.locator('#locin [data-locin]').count()) === 1, 'Assessed has an "in" button; the places are hidden until it is tapped');
  await tap('#locin [data-locin=""]');
  ok((await page.$$eval('#locin [data-locin]:not([data-locin=""])', (e) => e.map((x) => x.textContent.trim()).join(', '))) === 'therapy room, dining room, hallway, room, courtyard', 'tapping "in" shows the places');
  await tap('#locin [data-locin="therapy room"]');
  ok((await page.inputValue('#note')).startsWith('Pt assessed with walker in therapy room. '), 'the first sentence becomes "Pt assessed with walker in therapy room."');
  ok((await page.inputValue('#note')).split('Pt assessed').length === 2, 'the sentence is replaced, not added a second time');
  await page.locator('#lockeys [data-loc]', { hasText: 'wheelchair' }).click(); await page.waitForTimeout(300);
  ok((await page.inputValue('#note')).startsWith('Pt assessed in wheelchair in therapy room. '), 'changing the first part keeps the place');
  await page.fill('#locin-text', 'the sun room'); await page.waitForTimeout(500);
  ok((await page.inputValue('#note')).startsWith('Pt assessed in wheelchair in the sun room. '), 'a typed place works too');
  await tap('#locin [data-locin=""]');
  ok((await page.inputValue('#note')).startsWith('Pt assessed in wheelchair. '), 'tapping "in" again takes the place off');
  // Dialysis: chair time
  await tap('.dchip[data-dkey="dialysis"]'); await page.waitForSelector('#dialtimes');
  await tap('[data-dial="set"][data-v="MWF"]'); await tap('#dialtimes [data-dial="time"][data-v="6:00 AM"]');
  ok((await prev()).includes('Pt receives dialysis on Monday, Wednesday and Friday at 6:00 AM.'), 'the chair time is in the dialysis sentence');
  await page.fill('#dialtime', '6:30 am'); await page.waitForTimeout(500);
  ok((await prev()).includes('at 6:30 AM.') && (await page.locator('#dialtimes [data-dial="time"].on').count()) === 0, 'a typed time replaces the tapped one');
  await page.fill('#dialtime', 'soon'); await page.waitForTimeout(500);
  ok(!(await prev()).includes(' at ') && /Type the time/.test(await page.textContent('#dialhint')), 'words that are not a time are not used, and the panel says how to type it');
  // Exam: kept devices
  await tap('.dchip[data-dkey="exam"]'); await page.waitForSelector('[data-sec="exam.DEV"]');
  if (await page.$('[data-sec="exam.DEV"] .psec-body[hidden]')) await tap('[data-sfold="exam.DEV"]');
  ok(/IV \/ PICC line/.test(await page.textContent('[data-sec="exam.IV"]')), 'the IV line section is named "IV / PICC line"');
  await tap('[data-pick="dev.ostomy"][data-v="colostomy"]'); await tap('[data-pick="dev.fistula"]'); await tap('[data-pick="dev.fisSide"][data-v="left"]'); await tap('[data-pick="dev.fisSite"][data-v="upper arm"]');
  ok(/Sent as: Exam device: Ostomy: colostomy \/ Exam device: AV fistula: left upper arm/.test(await page.textContent('#devhint')), 'the panel shows the two lines that are sent');
  ok(!(await page.inputValue('#note')).includes('Ostomy'), 'nothing is written into the note text');
  await back();
  ok((await page.$$eval('.pt-btn .type-tag', (e) => e.map((x) => x.textContent).join(' '))) === 'MN PN PN PN PN PN', 'the list shows the kind of note beside each patient');
  ok(await page.evaluate(() => { const r = document.querySelector('.pt-btn .name-row'); return r.querySelector('.where-tag').nextElementSibling === r.querySelector('.type-tag'); }), 'the kind sits right after ACUTE / LTC / GH');

  // ---- the others ----
  await start(1); await tap('.type-row [data-act="ntype"][data-v="HP"]'); ok((await page.textContent('.type-row [data-act="ntype"].on')) === 'HP', 'tapping HP sets it'); await back();
  await start(2); await tap('.type-row [data-act="ntype"][data-v="PN"]'); await back();
  await start(3); await tap('.type-row [data-act="ntype"][data-v="PN"]'); await back();
  await start(4); await tap('.type-row [data-act="ntype"][data-v="DC"]'); await back();
  await page.locator('[data-act="open"]').nth(5).click(); await page.waitForSelector('#notseen-start'); await page.click('#notseen-start [data-act="notseen"]'); await page.click('[data-act="notseen-back"]'); await page.waitForSelector('.pt-btn');
  await page.locator('[data-act="open"]').nth(0).click(); await page.waitForSelector('#note'); await tap('.type-row [data-act="ntype"][data-v="PN"]'); await back();
  ok((await page.$$eval('.pt-btn .type-tag', (e) => e.map((x) => x.textContent).join(' '))) === 'PN HP PN PN DC MN', 'the list follows what was tapped (the patient not seen, with no earlier note, stays MN)');

  // ---- Visit times ----
  ok((await page.textContent('#vtbox')).trim() === 'Visit times', 'a Visit times button is under the list');
  await tap('[data-act="vt-open"]');
  ok(/still clocked in|no start and end time/.test(await page.textContent('#vt-error')) && !(await page.$('#vt-table')), 'with no finished clock times it says so, and makes no list');
  await page.fill('#vt-start', '08:00'); await page.dispatchEvent('#vt-start', 'change'); await page.fill('#vt-end', '09:30'); await page.dispatchEvent('#vt-end', 'change'); await page.waitForSelector('#vt-table');
  const rows = await page.$$eval('#vt-table tr', (t) => t.slice(1).map((r) => [...r.children].map((c) => c.textContent.trim().replace(/\s+/g, ' ')).join(' | ')));
  ok(rows.length === 5 && !rows.join().includes('Cat'), 'five visits; the patient not seen is left out');
  ok(rows.map((r) => r.split(' | ').slice(2).join(' ')).join(' / ') === 'PN 19 8:00 AM / HP 15 8:19 AM / PN 19 8:34 AM / PN 19 8:53 AM / DC 18 9:12 AM', 'the minutes and times are his example: ' + rows.map((r) => r.split(' | ').slice(2).join(' ')).join(' / '));
  ok(/Total 90 minutes/.test(await page.textContent('#vt-sum')) && /1 HP note at 15 minutes; 4 other notes, 18 or 19 minutes each/.test(await page.textContent('#vt-sum')), 'the card shows the total and how it was split');
  ok(/1 not seen/.test(await page.textContent('#vtbox')) && /not the times recorded/.test(await page.textContent('#vtbox')), 'it says who was left out, and that the times are worked out');
  await tap('[data-act="vt-send"]'); await page.waitForTimeout(600);
  const sent = await page.evaluate(() => window.__vt);
  ok(sent.length === 1 && sent[0].filename === 'Visit Times 12_8_26.docx' && sent[0].building === 'Place Hall' && sent[0].date === '2026-12-08', 'Share to computer sends one file for this building: ' + JSON.stringify(sent.map((s) => [s.filename, s.building])));
  const xml = Buffer.from(sent[0].docx, 'base64').toString('latin1');
  ok(xml.startsWith('PK') && xml.includes('<w:tbl>') && xml.includes('DUCK, PAT (9002)') && xml.includes('8:19 AM') && xml.includes('Not seen:') && xml.includes('CAT, PAT (9007)'), 'the Word file has the table, the times and the patient not seen');
  // the time clock is used when nothing is typed
  await tap('[data-act="vt-clock"]');
  ok(/still clocked in|no start and end time/.test(await page.textContent('#vt-error')), '"Use the time clock" goes back to the clock');
  await tap('[data-act="vt-close"]');
  ok((await page.textContent('#vtbox')).trim() === 'Visit times', 'Close folds it back to the button');
  ok(errors.length === 0, 'no errors on the page: ' + errors.join(' | '));
  await browser.close();
  console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})().catch((e) => { console.log('FAIL crashed: ' + e.message.slice(0, 400)); process.exit(1); });
