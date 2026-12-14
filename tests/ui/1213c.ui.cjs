// Made-up patients only. APP-12-13C (version 87): three more Settings switches, each off unless chosen.
// "what do you think about typing the subjective carrot or chip and it makes the subjective a strip. What about a buildings
// button that are chosen for the day are in strip format? And have a static Buildings button on the left to manage and to the
// right of that is the strip function unless you hit the buildings button. I think the Dx and Meds on this phone can be placed
// in the setting section in the top area. Make these options in the setting section like the others"
const { chromium, devices } = require('playwright');
const U = 'http://127.0.0.1:8765/';
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; } else { fail++; console.log('FAIL', m); } };
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices['Pixel 7'], serviceWorkers: 'block', colorScheme: 'dark' });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  const tap = async (sel) => { await page.click(sel); await page.waitForTimeout(450); };
  const pressed = (act, v) => page.getAttribute(`[data-act="${act}"][data-v="${v}"]`, 'aria-pressed');
  const openPt = async () => { await page.click('.pt-btn >> nth=1'); await page.waitForSelector('#note'); await page.waitForTimeout(300); const f = await page.$('[data-chipsfold][aria-expanded="false"]'); if (f) await f.click(); await page.waitForTimeout(200); };
  const toList = async () => { await page.waitForTimeout(2700); await tap('[data-act="back"]'); await page.waitForSelector('.pt-btn'); }; // the toast covers Back for a moment
  const toSettings = async () => { await tap('[data-act="settings"]'); await page.waitForSelector('#s-look'); };
  const set = async (pairs) => { await toSettings(); for (const [a, v] of pairs) await tap(`[data-act="${a}"][data-v="${v}"]`); await toList(); };
  const norm = (h) => h.replace(/\s+/g, ' ');
  // the list page without the parts that change by themselves (the clock, the time of the last look at the computer, the time the charts were pulled)
  const listHtml = () => page.evaluate(() => { const c = document.querySelector('#app').cloneNode(true); for (const id of ['pcstat', 'clock', 'toast']) c.querySelector(`#${id}`)?.remove(); const cb = c.querySelector('#chartsbox'); if (cb) cb.innerHTML = cb.textContent.includes('Dx and Meds on this phone') ? 'CARD' : ''; /* the card holds the time of the last pull */ return c.innerHTML.replace(/\s+/g, ' '); });
  const bld = () => page.evaluate(() => {
    const box = (e) => { const b = e.getBoundingClientRect(); return { top: Math.round(b.top), bottom: Math.round(b.bottom), left: Math.round(b.left), right: Math.round(b.right) }; };
    const row = document.querySelector('.bslide'), fix = document.querySelector('#bldfix'), on = row?.querySelector('.bchip.on');
    return { old: !!document.querySelector('.buildings'), row: row ? box(row) : null, fix: fix ? box(fix) : null, fixText: fix?.textContent.trim() || '', open: fix?.getAttribute('aria-expanded') || '',
      names: row ? [...row.querySelectorAll('.bchip')].map((e) => e.childNodes[0].textContent.trim()) : [], on: on ? box(on) : null, onName: on ? on.childNodes[0].textContent.trim() : '',
      tops: row ? new Set([...row.querySelectorAll('.bchip')].map((e) => Math.round(e.getBoundingClientRect().top))).size : 0, slides: row ? row.scrollWidth > row.clientWidth : false, left: row ? row.scrollLeft : 0,
      picker: !!document.querySelector('#todaypick'), more: !!document.querySelector('#bldmore'), docW: document.documentElement.scrollWidth, vw: window.innerWidth };
  });
  const grp = () => page.evaluate(() => {
    const box = (e) => { const b = e.getBoundingClientRect(); return { top: Math.round(b.top), bottom: Math.round(b.bottom), left: Math.round(b.left), right: Math.round(b.right) }; };
    const chips = document.querySelector('.dchips'), pn = document.querySelector('.dpanel'), open = chips.querySelector('.dchip.open');
    const first = pn && [...pn.querySelectorAll('button, input, select, textarea')].find((e) => e.getBoundingClientRect().height > 0);
    const bar = document.querySelector('#demo-bar');
    const rows = Object.fromEntries([...chips.querySelectorAll('.gslide')].map((e) => [e.dataset.gslide, { box: box(e), tops: new Set([...e.querySelectorAll('.dchip')].map((x) => Math.round(x.getBoundingClientRect().top))).size, n: e.querySelectorAll('.dchip').length, left: e.scrollLeft, slides: e.scrollWidth > e.clientWidth }]));
    return { y: Math.round(window.scrollY), vh: window.innerHeight, vw: window.innerWidth, docW: document.documentElement.scrollWidth, topBar: bar ? Math.round(bar.getBoundingClientRect().bottom) : 0,
      phrase: Math.round(document.querySelector('.phrase-bar')?.getBoundingClientRect().top ?? window.innerHeight), display: getComputedStyle(chips).display, isStrip: chips.classList.contains('strip'),
      taps: [...chips.querySelectorAll('.dgroup.gtap')].map((e) => `${e.dataset.gtap}:${e.getAttribute('aria-pressed')}:${getComputedStyle(e).display !== 'none'}:${e.textContent.trim()}`), labels: chips.querySelectorAll('.dgroup').length,
      rows, keys: [...chips.querySelectorAll('.dchip')].map((e) => e.dataset.dkey).join(','), panelIn: !!chips.querySelector(':scope > .dpanel'), panels: document.querySelectorAll('.dpanel').length,
      panel: pn ? box(pn) : null, panelAfter: pn?.previousElementSibling?.className || '', open: open ? box(open) : null, openKey: open?.dataset.dkey || '', first: first ? box(first) : null, firstText: first ? first.textContent.trim().slice(0, 24) : '' };
  });

  await page.goto(U + 'demo.html'); await page.waitForSelector('.pt-btn');
  for (const n of ['Birch Hollow Care', 'Willow Bend Rehab', 'Aspen Ridge Nursing']) { await tap('[data-act="add-building"]'); await page.fill('#new-building', n); await tap('[data-act="save-building"]'); }
  await tap('[data-act="building"] >> nth=0'); await page.waitForSelector('.pt-btn');

  // ================= all three off: the pages as they were =================
  let b = await bld();
  ok(b.old && !b.row && !b.fix, 'off: the building buttons wrap as before, no fixed Buildings button');
  ok(await page.locator('#chartsbox').count() === 1 && (await page.innerText('#chartsbox')).includes('Dx and Meds on this phone'), 'off: "Dx and Meds on this phone" is on the list page');
  ok(await page.evaluate(() => document.querySelector('#clock').nextElementSibling?.id === 'chartsbox'), 'off: it sits right under the time card');
  const list0 = await listHtml();
  await openPt();
  const classicChips = norm(await page.$eval('.dchips', (e) => e.outerHTML));
  ok(await page.locator('.gtap, .gslide').count() === 0, 'off (Classic): no group names to tap');
  await tap('[data-act="back"]'); await page.waitForSelector('.pt-btn');

  // ================= Settings: three more pairs, under "When a button opens" =================
  await toSettings();
  ok(await page.evaluate(() => { const ids = [...document.querySelectorAll('#s-look, #s-openstyle, #s-grouptap, #s-bldstrip, #s-chartsin')].map((e) => e.id).join(','); return ids === 's-look,s-openstyle,s-grouptap,s-bldstrip,s-chartsin' && document.querySelector('#s-openstyle').nextElementSibling.id === 's-grouptap'; }), 'the three pairs follow the Look and "When a button opens" pairs');
  for (const [act, off, on] of [['grouptap', 'off', 'on'], ['bldstrip', 'off', 'on'], ['chartsin', 'list', 'settings']]) {
    ok(await page.locator(`[data-act="${act}"]`).count() === 2, `${act}: two buttons`);
    ok(await pressed(act, off) === 'true' && await pressed(act, on) === 'false', `${act}: off is lit to start`);
  }
  ok((await page.innerText('#s-grouptap-note')) === 'Works in the New look.', 'Classic: the group pair says "Works in the New look."');
  ok(await page.evaluate(() => { const c = document.querySelector('#chartsbox'); return !!c && c.hidden && c.innerHTML === ''; }), 'off: nothing of Dx and Meds shows in Settings');
  await page.fill('#s-provider', 'Pat Demo NP');

  // ================= C. Dx and Meds on this phone -> the top of Settings =================
  await tap('[data-act="chartsin"][data-v="settings"]');
  ok(await pressed('chartsin', 'settings') === 'true' && (await page.innerText('#toast')).includes('in Settings'), 'C: lit at once, with a toast');
  ok(await page.inputValue('#s-provider') === 'Pat Demo NP', 'C: the rest of the Settings form is left as he had it');
  ok(await page.isVisible('#chartsbox') && (await page.innerText('#chartsbox')).includes('Dx and Meds on this phone'), 'C: the card shows in Settings at once');
  ok(await page.evaluate(() => document.querySelector('.stack').firstElementChild.id === 'chartsbox' && document.querySelector('#chartsbox').getBoundingClientRect().top < document.querySelector('#s-look').getBoundingClientRect().top), 'C: it is the first thing in Settings, above the Look buttons');
  const cardOn = await page.innerText('#chartsbox');
  ok(cardOn.includes('Maple Grove Rehab') && await page.locator('#chartsbox [data-act="charts-all"]').count() === 1, 'C: the same card: the buildings and "Get all charts"');
  await page.evaluate(() => window.scrollTo(0, 0));
  const wasShut = await page.getAttribute('#chartsbox [data-act="fold"]', 'aria-expanded');
  await tap('#chartsbox [data-act="fold"]');
  ok(await page.getAttribute('#chartsbox [data-act="fold"]', 'aria-expanded') !== wasShut && await page.locator('#chartsbox [data-act="charts-all"]').count() === 0, 'C: it folds in Settings');
  await tap('#chartsbox [data-act="fold"]');
  await tap('#chartsbox [data-act="charts-all"]'); await page.waitForSelector('#chartsbox [data-act="charts-all"]:not([disabled])', { timeout: 20000 }); await page.waitForTimeout(300);
  ok(/of 5 buildings/.test(await page.innerText('#chartsbox')) && await page.locator('#chartsbox [data-act="charts-all"]:not([disabled])').count() === 1, 'C: "Get all charts" works from Settings: ' + (await page.innerText('#chartsbox')).slice(0, 60));
  await toList();
  ok(await page.locator('#chartsbox').count() === 0 && !(await page.innerText('#app')).includes('Dx and Meds on this phone'), 'C: the card is gone from the list page');
  ok(await page.evaluate(() => document.querySelector('#clock').nextElementSibling?.id !== 'chartsbox') && await page.isVisible('[data-act="import"][data-kind="roster"]'), 'C: the rest of the list page is in place');
  await openPt(); await tap('.dchip[data-dkey="meds"]');
  ok(await page.locator('.dpanel').count() === 1 && (await page.innerText('.dpanel')).length > 20, 'C: the Meds button on the patient still opens');
  await tap('.dchip[data-dkey="meds"]'); await tap('[data-act="back"]'); await page.waitForSelector('.pt-btn');
  await page.reload(); await page.waitForSelector('.pt-btn');
  ok(await page.locator('#chartsbox').count() === 0, 'C: remembered after the app is closed and opened');
  await toSettings();
  ok(await pressed('chartsin', 'settings') === 'true' && await page.isVisible('#chartsbox'), 'C: Settings shows it lit, with the card, after a reload');
  await tap('[data-act="save-settings"]'); await page.waitForTimeout(2700);
  await page.reload(); await page.waitForSelector('.pt-btn'); await toSettings();
  ok(await pressed('chartsin', 'settings') === 'true', 'C: the Save button keeps the choice');
  await tap('[data-act="chartsin"][data-v="list"]');
  ok(await page.evaluate(() => { const c = document.querySelector('#chartsbox'); return c.hidden && c.innerHTML === ''; }), 'C off: the card leaves Settings at once');
  await toList();
  ok(await page.locator('#chartsbox').count() === 1 && await page.evaluate(() => document.querySelector('#clock').nextElementSibling?.id === 'chartsbox'), 'C off: the card is back on the list page, in its place');

  // ================= B. the buildings in a strip (Classic first) =================
  await set([['bldstrip', 'on']]);
  for (const look of ['classic', 'new']) {
    if (look === 'new') await set([['look', 'new']]);
    b = await bld();
    ok(!b.old && b.row && b.fix && b.fixText.startsWith('Buildings') && b.open === 'false', `B ${look}: a Buildings button and a row`);
    ok(b.fix.left < b.row.left && b.fix.right <= b.row.left + 1 && Math.abs((b.fix.top + b.fix.bottom) / 2 - (b.row.top + b.row.bottom) / 2) < 8, `B ${look}: the Buildings button is at the left, the row to its right, on one line`);
    ok(b.names.length === 5 && b.tops === 1 && b.slides, `B ${look}: every building of today in ONE row that slides (${b.names.length}, ${b.tops} row)`);
    ok(b.onName === 'Maple Grove Rehab' && b.on.left >= b.row.left - 1 && b.on.right <= b.row.right + 1, `B ${look}: the open building is lit and in sight`);
    ok(b.docW <= b.vw, `B ${look}: the page is not wider than the screen: ${b.docW}`);
    ok(await page.$eval('.bslide .bchip.on', (e) => getComputedStyle(e).backgroundColor) !== await page.$eval('.bslide .bchip:not(.on)', (e) => getComputedStyle(e).backgroundColor), `B ${look}: the open building is a different colour`);
    ok(await page.locator('[data-act="today-pick"], [data-act="bld-all"]').count() === 0, `B ${look}: "Pick today" is behind the Buildings button`);
    // sliding the row does not move the fixed button
    await page.$eval('.bslide', (e) => { e.scrollLeft = e.scrollWidth; }); await page.waitForTimeout(150);
    const b2 = await bld();
    ok(b2.left > 0 && b2.fix.left === b.fix.left, `B ${look}: the row slides, the Buildings button stays`);
    // a building far along the row: tap = switch, lit, brought into sight
    await tap('.bslide .bchip >> nth=4');
    b = await bld();
    ok(b.onName === 'Aspen Ridge Nursing' && b.on.left >= b.row.left - 1 && b.on.right <= b.row.right + 1, `B ${look}: a tap switches the building; it is lit and in sight (${b.onName})`);
    ok((await page.innerText('#app')).includes('No patients for Aspen Ridge Nursing'), `B ${look}: the list is that building's`);
    await tap('.bslide .bchip >> nth=0'); await page.waitForSelector('.pt-btn');
    ok((await bld()).onName === 'Maple Grove Rehab', `B ${look}: and back`);
    // the Buildings button: the list that already existed, in place of the row
    await tap('#bldfix');
    b = await bld();
    ok(b.picker && b.more && !b.row && b.open === 'true', `B ${look}: Buildings opens the "Buildings today" list in place of the row`);
    ok(await page.locator('#todaypick [data-act="today-toggle"]').count() === 5 && await page.locator('#bldmore [data-act="add-building"], #bldmore [data-act="manage-buildings"], #bldmore [data-act="calendar"]').count() === 3, `B ${look}: every building to tick, and + Building / Manage / Calendar`);
    await tap('#bldfix');
    b = await bld();
    ok(!b.picker && b.row && b.open === 'false', `B ${look}: a second tap goes back to the row`);
  }
  // choosing today's buildings: untick two, the row holds the rest
  await tap('#bldfix');
  for (const n of ['Cedar Point Care', 'Willow Bend Rehab']) { const t = page.locator('#todaypick [data-act="today-toggle"]', { hasText: n }); if (await t.getAttribute('aria-pressed') === 'true') { await t.click(); await page.waitForTimeout(350); } }
  for (const n of ['Birch Hollow Care', 'Aspen Ridge Nursing']) { const t = page.locator('#todaypick [data-act="today-toggle"]', { hasText: n }); if (await t.getAttribute('aria-pressed') !== 'true') { await t.click(); await page.waitForTimeout(350); } }
  await tap('[data-act="today-done"]');
  b = await bld();
  ok(b.names.join('|') === 'Maple Grove Rehab|Birch Hollow Care|Aspen Ridge Nursing' && !b.picker, 'B: Done goes back to the row, which holds only the buildings ticked for today: ' + b.names.join('|'));
  await tap('#bldfix'); await tap('#bldmore [data-act="manage-buildings"]');
  ok((await page.innerText('#app')).includes('Birch Hollow Care') && await page.locator('.bslide').count() === 0, 'B: Manage opens the full buildings screen');
  await tap('[data-act="back"]'); await page.waitForSelector('.pt-btn');
  await tap('#bldfix'); // shut the list if it is still open
  if (!(await bld()).row) await tap('#bldfix');
  await page.reload(); await page.waitForSelector('.pt-btn');
  b = await bld();
  ok(b.row && b.names.length === 3 && b.onName === 'Maple Grove Rehab', 'B: the row and today\'s buildings are remembered after a reload');
  ok(await page.isVisible('[data-act="send"]') && !(await page.isDisabled('[data-act="send"]')), 'B: Send day is there and can be tapped');

  // ================= A. tap a group name (New look is on now) =================
  await openPt();
  let g = await grp();
  ok(g.taps.length === 0 && g.labels === 3 && g.display === 'grid' && Object.keys(g.rows).length === 0, 'A off (New): the grouped grid with plain labels');
  const newGrid = norm(await page.$eval('.dchips', (e) => e.outerHTML));
  const keys0 = g.keys;
  await tap('[data-act="back"]'); await page.waitForSelector('.pt-btn');
  await toSettings();
  ok((await page.innerText('#s-grouptap-note')) === '', 'New: no "Works in the New look." under the group pair');
  await tap('[data-act="grouptap"][data-v="on"]');
  ok(await pressed('grouptap', 'on') === 'true' && (await page.innerText('#toast')).includes('Group names can be tapped'), 'A: lit at once, with a toast');
  await toList(); await openPt();
  g = await grp();
  ok(g.taps.join('|') === 'subj:false:true:Subjective ▾|orders:false:true:Orders and treatment ▾|exam:false:true:Exam and chart ▾', 'A: three group names, each with a caret, all shown: ' + g.taps.join('|'));
  ok(g.keys === keys0 && Object.keys(g.rows).length === 0 && g.display === 'grid', 'A: nothing is a row until a name is tapped; the same buttons in the same order');
  await tap('[data-gtap="subj"]');
  g = await grp();
  ok(g.taps[0] === 'subj:true:true:Subjective ▸' && g.rows.subj && g.rows.subj.tops === 1 && g.rows.subj.n === 8 && g.rows.subj.slides, `A: Subjective is ONE row that slides (${g.rows.subj?.n} buttons, ${g.rows.subj?.tops} row)`);
  ok(!g.rows.orders && !g.rows.exam && g.keys === keys0, 'A: the other two groups stay a grid; no button lost or moved');
  ok(g.docW <= g.vw, `A: the page is not wider than the screen: ${g.docW}`);
  // open a button in the row: the panel is right under the row, with no scrolling by the test
  await tap('.gslide .dchip[data-dkey="bm"]');
  g = await grp();
  ok(g.openKey === 'bm' && g.panels === 1 && g.panelIn && /gslide/.test(g.panelAfter), 'A: the panel is put right after the Subjective row');
  ok(g.panel.top >= g.rows.subj.box.bottom - 1 && g.panel.top <= g.rows.subj.box.bottom + 16, `A: the panel starts right under the row: ${g.panel.top} vs ${g.rows.subj.box.bottom}`);
  ok(g.rows.subj.box.top >= g.topBar && g.open.left >= g.rows.subj.box.left - 1 && g.open.right <= g.rows.subj.box.right + 1, 'A: the row and the open button are in sight');
  ok(g.first && g.first.top < g.vh && g.first.bottom <= g.phrase, `A: the first control ("${g.firstText}") is on screen above the phrase bar: ${g.first?.top}-${g.first?.bottom}, phrase bar ${g.phrase}`);
  const yes = await page.evaluate(() => { const x = [...document.querySelectorAll('.dpanel button')].find((e) => e.textContent.trim() === 'Yesterday'); const r = x.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom) }; });
  ok(yes.top > g.rows.subj.box.bottom && yes.bottom < g.phrase, `A: "Yesterday" is on screen without scrolling: ${yes.top}-${yes.bottom}`);
  console.log(`INFO A: Subjective row ${g.rows.subj.box.top}-${g.rows.subj.box.bottom}; panel top ${g.panel.top}; first control "${g.firstText}" ${g.first.top}-${g.first.bottom}; screen ${g.vh}; phrase bar ${g.phrase}; page at ${g.y}`);
  // a tap inside: the page and the row stay, the sentence is written
  const y0 = g.y, left0 = g.rows.subj.left;
  await page.evaluate(() => [...document.querySelectorAll('.dpanel button')].find((x) => x.textContent.trim() === 'Yesterday').click()); await page.waitForTimeout(500);
  g = await grp();
  ok(Math.abs(g.y - y0) <= 2 && Math.abs(g.rows.subj.left - left0) <= 2, `A: a tap inside the panel moves neither the page nor the row (${y0} -> ${g.y}, ${left0} -> ${g.rows.subj.left})`);
  ok(/^Last BM .*yesterday/i.test(await page.innerText('#bmhint')), 'A: the sentence was written: ' + (await page.innerText('#bmhint')));
  // another button of the row, far along it
  await page.$eval('.gslide', (e) => { e.scrollLeft = e.scrollWidth; }); await page.waitForTimeout(150);
  await tap('.gslide .dchip[data-dkey="vitals"]');
  g = await grp();
  ok(g.openKey === 'vitals' && g.panelIn && g.open.right <= g.rows.subj.box.right + 1 && g.open.left >= g.rows.subj.box.left - 1, 'A: another button of the row opens in the same place and is in sight');
  // a button of a group that is still a grid: the panel is under all the buttons, as before
  await tap('.dchip[data-dkey="therapy"]');
  g = await grp();
  ok(g.openKey === 'therapy' && g.panels === 1 && !g.panelIn, 'A: a button from a grid group opens under all the buttons, as before');
  await tap('.dchip[data-dkey="therapy"]');
  // a second group as a row; remembered for another patient and after a reload
  await tap('[data-gtap="exam"]');
  g = await grp();
  ok(g.rows.subj && g.rows.exam && !g.rows.orders && g.rows.exam.tops === 1, 'A: Exam and chart is a row too; Orders and treatment is still a grid');
  await tap('.gslide .dchip[data-dkey="dx"]');
  g = await grp();
  ok(g.openKey === 'dx' && g.panelIn && g.panel.top >= g.rows.exam.box.bottom - 1 && g.panel.top <= g.rows.exam.box.bottom + 16 && g.first && g.first.top < g.phrase, `A: Dx opens right under the Exam row and is on screen (${g.panel.top} vs ${g.rows.exam.box.bottom})`);
  await tap('.gslide .dchip[data-dkey="dx"]');
  await tap('[data-act="back"]'); await page.waitForSelector('.pt-btn');
  await page.click('.pt-btn >> nth=0'); await page.waitForSelector('#note'); await page.waitForTimeout(400); { const f = await page.$('[data-chipsfold][aria-expanded="false"]'); if (f) await f.click(); await page.waitForTimeout(200); }
  g = await grp();
  ok(g.rows.subj && g.rows.exam && !g.rows.orders, 'A: the same groups are rows on another patient');
  await tap('[data-act="back"]'); await page.waitForSelector('.pt-btn');
  await page.reload(); await page.waitForSelector('.pt-btn'); await openPt();
  g = await grp();
  ok(g.rows.subj && g.rows.exam && !g.rows.orders, 'A: and after the app is closed and opened');
  ok(/^Last BM .*yesterday/i.test(await page.evaluate(() => { document.querySelector('.dchip[data-dkey="bm"]').click(); return new Promise((r) => setTimeout(() => r(document.querySelector('#bmhint').textContent), 400)); })), 'A: what was tapped is still there');
  await tap('.dchip[data-dkey="bm"]');
  // tap the name again: the grid is back
  await tap('[data-gtap="subj"]'); await tap('[data-gtap="exam"]');
  g = await grp();
  ok(Object.keys(g.rows).length === 0 && g.taps.every((t) => /:false:true:/.test(t)) && g.keys === keys0, 'A: a second tap on a name puts its group back to the grid');
  await tap('[data-gtap="subj"]'); // left as a row for the next checks
  await tap('[data-act="back"]'); await page.waitForSelector('.pt-btn');

  // with version 86's whole-page strip on, the group names are plain again (every button is already one row)
  await toSettings();
  await tap('[data-act="openstyle"][data-v="strip"]');
  ok((await page.innerText('#s-grouptap-note')).includes('Not used while "Buttons fold to a strip" is on'), 'A: Settings says it is not used while the whole-page strip is on');
  await toList(); await openPt();
  g = await grp();
  ok(g.taps.length === 0 && Object.keys(g.rows).length === 0 && g.labels === 3, 'A + the version 86 strip: plain labels, no rows');
  await tap('.dchip[data-dkey="bm"]');
  g = await grp();
  ok(g.isStrip && !g.panelIn, 'A + the version 86 strip: the whole-page strip works as in version 86');
  await tap('.dchip[data-dkey="bm"]');
  await tap('[data-act="back"]'); await page.waitForSelector('.pt-btn');
  await set([['openstyle', 'below']]);
  await openPt();
  g = await grp();
  ok(g.rows.subj && !g.rows.exam, 'A: back to "Below the buttons", Subjective is a row again (it was kept)');
  await tap('[data-act="back"]'); await page.waitForSelector('.pt-btn');

  // ================= all three off again: the pages are what they were =================
  await set([['grouptap', 'off']]);
  await openPt();
  g = await grp();
  ok(g.taps.length === 0 && Object.keys(g.rows).length === 0, 'A off: no carets, no rows');
  const strip2 = (h) => h.replace(/ filled/g, '').replace(/ ?<small>[^<]*<\/small>/g, ''); // GI/GU was filled since
  ok(strip2(norm(await page.$eval('.dchips', (e) => e.outerHTML))) === strip2(newGrid), 'A off (New): the buttons are the same HTML as before the switch was touched');
  await tap('.dchip[data-dkey="bm"]');
  g = await grp();
  ok(!g.panelIn && g.panels === 1 && /dchips/.test(g.panelAfter), 'A off: the panel is under all the buttons');
  await tap('.dchip[data-dkey="bm"]');
  await tap('[data-act="back"]'); await page.waitForSelector('.pt-btn');
  await set([['look', 'classic'], ['bldstrip', 'off']]);
  // today's buildings were chosen while B was on; "Always show every building" puts that back as it was at the start
  await tap('[data-act="today-pick"]'); await tap('[data-act="today-clear"]');
  b = await bld();
  ok(b.old && !b.row && !b.fix, 'B off: the building buttons wrap as before');
  const list1 = await listHtml();
  const same = strip2(list1.replace(/Pat Demo NP/g, '')) === strip2(list0);
  ok(same, 'all three off: the list page is the same HTML as at the start');
  if (!same) { let i = 0; while (i < list0.length && list0[i] === list1[i]) i++; console.log('INFO first difference at', i, '\n was:', list0.slice(Math.max(0, i - 80), i + 160), '\n now:', list1.slice(Math.max(0, i - 80), i + 160)); }
  await openPt();
  ok(strip2(norm(await page.$eval('.dchips', (e) => e.outerHTML))) === strip2(classicChips), 'all three off (Classic): the patient buttons are the same HTML as at the start');
  ok(await page.locator('.gtap, .gslide, .bslide, #bldfix').count() === 0, 'nothing of the three is on the page');
  ok(errors.length === 0, 'no page errors: ' + errors.join(' | '));
  await browser.close();
  console.log(`1213c ui: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
