// APP-12-16A (version 90): the month-grid calendar (approved pictures A1-A4) and the visit records for the computer.
// His words: "I want to make a calendar that populates the days that patients were seen ...", "I want the calendar also on
// the desktop", "build it". Made-up patients only (water birds, MRNs from 8000), at phone size, against two made-up
// receivers that run inside this test (nothing leaves this computer). Runs in Chromium (Android) and, when it is installed
// ("npx playwright install webkit"), in WebKit (iPhone / Safari). Without WebKit it says so in a WARN line.
const { chromium, webkit, devices } = require('playwright');
const http = require('node:http');
const net = require('node:net');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const ROOT = path.resolve(__dirname, '..', '..');
const U = 'http://127.0.0.1:8765/';
const A = 'http://127.0.0.1:8781/'; const B = 'http://127.0.0.1:8782/';
let pass = 0; let fail = 0; let label = '';
const ok = (c, m) => { if (c) pass++; else { fail++; console.log(`FAIL [${label}] ${m}`); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const portOpen = (port) => new Promise((res) => { const s = net.connect(port, '127.0.0.1'); s.on('connect', () => { s.destroy(); res(true); }); s.on('error', () => res(false)); });

/** A made-up receiver: ping, chart, send, Visit times share, and /api/visitrecord in the mode the test sets. */
function fakeReceiver(port) {
  const st = { mode: 'ok', got: [], hang: [] };
  const srv = http.createServer((req, res) => {
    const cors = { 'Access-Control-Allow-Origin': req.headers.origin || '*', 'Access-Control-Allow-Headers': 'Content-Type, X-Token', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Private-Network': 'true' };
    if (req.method === 'OPTIONS') { res.writeHead(204, cors); res.end(); return; }
    let body = '';
    req.on('data', (c) => { body += c; });
    req.on('end', () => {
      const route = req.url.split('?')[0];
      const json = (code, obj) => { res.writeHead(code, { ...cors, 'Content-Type': 'application/json' }); res.end(JSON.stringify(obj)); };
      if (req.headers['x-token'] !== 'tok') return json(401, { ok: false });
      if (route.endsWith('/api/ping')) return json(200, { ok: true });
      if (route.endsWith('/api/chart')) return json(200, { ok: true, found: false, why: 'made-up receiver' });
      if (route.endsWith('/api/send')) { const d = JSON.parse(body); st.got.push({ route: 'send', key: `${d.date}|${d.building}` }); return json(200, { ok: true, file: d.filename }); }
      if (route.endsWith('/api/roster') && req.method === 'POST') { const d = JSON.parse(body); st.got.push({ route: 'roster', file: d.filename }); return json(200, { ok: true }); }
      if (route.endsWith('/api/visitrecord')) {
        if (st.mode === '404') { st.got.push({ route: 'visitrecord-404' }); return json(404, { error: 'not found' }); }
        if (st.mode === '500') { st.got.push({ route: 'visitrecord-500' }); return json(500, { ok: false, why: 'made-up failure' }); }
        if (st.mode === 'hang') { st.got.push({ route: 'visitrecord-hang' }); st.hang.push(res); return undefined; }
        const rec = JSON.parse(body);
        st.got.push({ route: 'visitrecord', rec, bytes: Buffer.byteLength(body) });
        return json(200, { ok: true, saved: `${rec.building}\\Visit Times\\made-up.json` });
      }
      return json(404, { error: 'not found' });
    });
  });
  srv.listen(port, '127.0.0.1');
  return { st, records: () => st.got.filter((g) => g.route === 'visitrecord').map((g) => g.rec),
    release: () => { for (const h of st.hang.splice(0)) { try { h.destroy(); } catch { /* gone */ } } },
    close: () => new Promise((r) => { for (const h of st.hang.splice(0)) { try { h.destroy(); } catch { /* gone */ } } srv.close(() => r()); }) };
}

async function run(browserType, device, name, lib) {
  label = name;
  const { seed: S, note: N } = lib;
  const ra = fakeReceiver(8781); const rb = fakeReceiver(8782);
  const browser = await browserType.launch();
  const ctx = await browser.newContext({ ...device, viewport: { width: 390, height: 844 }, serviceWorkers: 'block', colorScheme: 'light', timezoneId: 'America/Phoenix' });
  await ctx.addInitScript({ content: S.fixedClockScript() });
  await ctx.addInitScript(() => { try { Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (t) => { window.__copied = String(t); } } }); } catch { /* left as it is */ } });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  const tap = async (sel) => { await page.click(sel); await page.waitForTimeout(250); };
  const text = (sel) => page.locator(sel).first().innerText();
  const store = (fn, arg) => page.evaluate(fn, arg);
  const toList = async () => { await page.waitForSelector('#toast', { state: 'hidden', timeout: 15000 }).catch(() => {}); };
  try {
    await page.goto(`${U}index.html`); await page.waitForSelector('[data-act="add-building"]');
    await S.seedPage(page, S.calendarSeed({ today: true, changedShare: true }), { receiverUrl: A, receiverUrls: [B], receiverToken: 'tok' });
    await page.reload(); await page.waitForSelector('[data-act="calendar"]');
    ok(await page.evaluate(() => new Date().toLocaleDateString('en-CA')) === '2026-12-16', 'the page\'s clock is 12/16/2026');

    // ================= A1: the month =================
    await tap('[data-act="calendar"]'); await page.waitForSelector('#mg-grid');
    ok(await text('#mg-mname') === 'December 2026', 'opens on this month (Month grid is the default)');
    const cells = await page.$$eval('.mg-cell[data-date]', (els) => Object.fromEntries(els.map((e) => [e.dataset.date, { n: e.querySelector('.mg-cnt')?.textContent || '', dots: e.querySelectorAll('.mg-dot').length, flag: !!e.querySelector('.mg-flag'), cls: e.className, act: e.dataset.act || '' }])));
    const badges = Object.fromEntries(Object.entries(cells).filter(([, c]) => c.n).map(([d, c]) => [+d.slice(8), +c.n]));
    ok(JSON.stringify(badges) === JSON.stringify({ 1: 14, 2: 15, 3: 12, 4: 20, 7: 17, 8: 12, 9: 25, 10: 13, 11: 13, 12: 14, 14: 16, 15: 14, 16: 2 }), `a badge with the patients seen on each day: ${JSON.stringify(badges)}`);
    ok(cells['2026-12-09'].dots === 3 && cells['2026-12-12'].dots === 2 && cells['2026-12-08'].dots === 1, 'one dot per building');
    const dotColours = await page.$$eval('.mg-cell[data-date="2026-12-09"] .mg-dot', (els) => els.map((e) => getComputedStyle(e).backgroundColor));
    ok(dotColours.join(' ') === 'rgb(37, 125, 224) rgb(0, 138, 23) rgb(238, 127, 172)', `the spec's colours, in the app's building order (Wellsprings, Springdale, Desert Blossom): ${dotColours.join(' ')}`);
    ok(Object.entries(cells).filter(([, c]) => c.flag).map(([d]) => d).join() === '2026-12-09', 'the amber "!" on the past day with something to check, and only there');
    ok(cells['2026-12-16'].cls.includes('today') && !cells['2026-12-16'].flag, 'today is outlined and never gets the "!" (it has no end time and a patient with no note yet)');
    ok(cells['2026-12-17'].cls.includes('future') && !cells['2026-12-17'].act && !cells['2026-12-06'].act, 'a day with nobody seen is not a button');
    ok((await page.$$eval('#mg-legend > span', (els) => els.map((e) => e.textContent.trim()))).join('|') === 'Wellsprings|Springdale|Desert Blossom|Show Low|Lakeside|2Patients seen|!Something to check', 'the legend: the buildings in the app\'s order, the badge, the "!"');
    ok(await text('#mg-sumtitle') === 'December so far' && (await text('#mg-sum')).includes('12/1 - 12/16'), '"December so far", 12/1 - 12/16');
    ok(await text('#mg-days') === '13' && await text('#mg-visits') === '187' && await text('#mg-minutes') === '1,910' && (await text('#mg-sum')).includes('31 h 50 min'),
      `days worked, visits, minutes (h/min), the minutes leave out a building-day with no end time: ${await text('#mg-days')} / ${await text('#mg-visits')} / ${await text('#mg-minutes')}`);
    const kinds = (await page.$$eval('#mg-kinds > span', (els) => els.map((e) => `${e.querySelector('.type-tag').textContent} ${e.querySelector('b').textContent}`))).join(' · ');
    ok(kinds === 'PN 173 · MN 10 · HP 2 · DC 2', `the note kinds: ${kinds}`);
    ok(await text('#mg-sharedn') === 'Visit times shared for 22 of 27 building-days.', await text('#mg-sharedn'));
    ok((await text('#mg-bylist')).replace(/\s+/g, ' ').startsWith('Wellsprings 9 days 61 visits 600 min Springdale 6 days 52 visits 455 min'), `the list by building: ${(await text('#mg-bylist')).replace(/\s+/g, ' ').slice(0, 90)}`);
    ok(await page.locator('.mg-bar i').count() === 5, 'the bar by building');
    ok(await page.evaluate(() => document.documentElement.scrollWidth <= 390), 'nothing is wider than the screen');

    // ================= an old entry (version 78: names only) =================
    await tap('[data-act="mg-month"][data-m="2026-11"]');
    ok(await text('#mg-mname') === 'November 2026' && await page.locator('.mg-cell .mg-cnt').count() === 2 && await page.locator('.mg-cell .mg-flag').count() === 0, '‹ goes to November: the two old days, no "!" (their times were never kept)');
    ok(await text('#mg-minutes') === '-' && (await text('#mg-sum')).includes('times not kept') && !(await page.$('#mg-kinds')) && !(await page.$('#mg-sharedn')), 'old days: no minutes, kinds or sharing claimed');
    await tap('.mg-cell[data-date="2026-11-24"]');
    ok((await text('#mg-sheet')).includes('Tue 11/24/2026') && (await text('#mg-bssub')) === '1 building · 3 patients' && (await text('.mg-bcard')).includes('times not kept'), 'its sheet: names only, "times not kept"');
    await tap('.mg-bcard[data-b="Wellsprings"]');
    ok((await text('#mg-namesonly')).includes('The times were not kept for this day') && (await page.$$eval('#mg-vl .mg-vname', (e) => e.map((x) => x.textContent))).join('|') === 'DUCK, ELLA (8000)|MALLARD, EL (8002)|TEAL, GRETA (8003)', 'the building\'s list says the times were not kept, and shows the names in their order');
    ok(await page.locator('#mg-copy, #mg-share, #mg-openday').count() === 0 && (await text('#mg-gone')).includes('no longer on this phone'), 'no Copy / Share / Open for it; it says the day is no longer on the phone');
    await tap('#mg-vl .mg-vlrow >> nth=0');
    ok((await text('#cal-pt-sum')) === 'Wellsprings · MRN 8000 · seen on 4 days' && (await text('#mgcal')).includes('November 2026 · 1 visit'), `a patient's dates, as before: ${await text('#cal-pt-sum')}`);
    await page.goBack(); await page.waitForSelector('#mg-vl');
    await page.goBack(); await page.waitForSelector('#mg-sheet');
    await page.goBack(); await page.waitForTimeout(250);
    ok(await page.locator('#mg-sheet').count() === 0 && await text('#mg-mname') === 'November 2026', 'Back steps up one level at a time: patient, list, sheet');
    await tap('[data-act="mg-today"]');
    ok(await text('#mg-mname') === 'December 2026', 'Today comes back to this month');

    // ================= A2: the day sheet =================
    await tap('.mg-cell[data-date="2026-12-12"]'); await page.waitForSelector('#mg-sheet');
    ok(await text('#mg-sheet h2') === 'Sat 12/12/2026' && await text('#mg-bssub') === '2 buildings · 14 patients · 1 h 50 min', `the sheet: ${await text('#mg-bssub')}`);
    const cards = await page.$$eval('.mg-bcard', (els) => els.map((e) => e.innerText.replace(/\s+/g, ' ').trim()));
    ok(cards.length === 2 && cards[0].startsWith('Wellsprings') && cards[1].startsWith('Springdale'), 'one card per building, in the order seen');
    ok(cards[0].includes('3:30 - 4:00 PM · 30 min') && cards[0].includes('5 patients · 2 MN · 3 PN') && cards[0].includes('✓ Shared to computer'), cards[0]);
    ok(cards[1].includes('4:20 - 5:40 PM · 80 min') && cards[1].includes('9 patients · 1 MN · 1 HP · 7 PN') && cards[1].includes('Not shared yet'), cards[1]);
    ok(await text('.mg-gap') === '20 min between buildings', 'the time between buildings');
    const place = await page.evaluate(() => ({ cell: document.querySelector('.mg-cell[data-date="2026-12-12"]').getBoundingClientRect().bottom, sheet: document.getElementById('mg-sheet').getBoundingClientRect().top,
      sel: document.querySelector('.mg-cell[data-date="2026-12-12"]').classList.contains('sel') }));
    ok(place.sel && place.cell <= place.sheet + 1, `the day stays highlighted and in sight above the sheet (${Math.round(place.cell)} / ${Math.round(place.sheet)})`);
    const before = await page.evaluate(() => document.getElementById('mg-sheet').style.maxHeight);
    await tap('[data-act="mg-grow"]');
    const after = await page.evaluate(() => document.getElementById('mg-sheet').style.maxHeight);
    ok(parseInt(after, 10) > parseInt(before, 10), `the handle pulls the sheet up (${before} -> ${after})`);
    await tap('[data-act="mg-grow"]');

    // ================= A3: a building's list, the day still on the phone =================
    await tap('.mg-bcard[data-b="Wellsprings"]'); await page.waitForSelector('#mg-vt');
    const W1212 = ['Wellsprings - 12/12/2026', 'Start 3:30 PM   End 4:00 PM   Total 30 minutes', '1. DUCK, ELLA (8000) - MN - 3:30 PM (6 min)', '2. DRAKE, NED (8001) - MN - 3:36 PM (6 min)',
      '3. MALLARD, EL (8002) - PN - 3:42 PM (6 min)', '4. TEAL, GRETA (8003) - PN - 3:48 PM (6 min)', '5. WIGEON, AL (8004) - PN - 3:54 PM (6 min)'];
    ok(await text('#mg-vttitle') === W1212[0] && (await text('#mg-stats')).replace(/\s+/g, ' ') === 'Start 3:30 PM End 4:00 PM Total 30 minutes' && await text('#mg-hpline') === '0 HP notes at 15 minutes; 5 other notes, 6 minutes each', 'the Visit times card\'s own words');
    ok((await page.$$eval('#mg-vl .mg-vlrow', (e) => e.map((x) => x.innerText.replace(/\s+/g, ' ').trim()))).join(' / ') === '1 DUCK, ELLA (8000) MN 3:30 PM 6 min / 2 DRAKE, NED (8001) MN 3:36 PM 6 min / 3 MALLARD, EL (8002) PN 3:42 PM 6 min / 4 TEAL, GRETA (8003) PN 3:48 PM 6 min / 5 WIGEON, AL (8004) PN 3:54 PM 6 min', 'numbered patients with MRN, kind, time and minutes, in list order');
    ok(await page.locator('#mg-share').count() === 1 && await page.locator('#mg-copy').count() === 1 && await page.locator('#mg-docx').count() === 1 && await page.locator('#mg-openday').count() === 1, 'a day still on the phone: Share to computer, Copy list, Save Word file, Open this day');
    ok((await text('#mg-shared')).includes('✓ Shared to computer') && (await text('#mg-shared')).includes('12/12 4:05 PM · Wellsprings › Visit Times › Visit Times 12_12_26.docx'), 'when it was shared and where the file went');
    ok(await text('#mg-copytext') === W1212.join('\n'), 'the clipboard preview is the app\'s Copy list');
    await tap('#mg-copy');
    ok(await page.evaluate(() => window.__copied) === W1212.join('\n'), 'Copy list puts exactly the Visit times lines on the clipboard');
    const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 10000 }), page.click('#mg-docx')]);
    ok(dl.suggestedFilename() === 'Visit Times 12_12_26.docx', `Save Word file: ${dl.suggestedFilename()}`);
    await tap('#mg-share'); await page.waitForSelector('#mg-vt');
    await page.waitForFunction(() => document.getElementById('toast') && !document.getElementById('toast').hidden && /Visit times saved/.test(document.getElementById('toast').textContent), null, { timeout: 15000 }).catch(() => {});
    ok(ra.st.got.filter((g) => g.route === 'roster').length === 1 && rb.st.got.filter((g) => g.route === 'roster').length === 1 && ra.st.got.find((g) => g.route === 'roster').file === 'Visit Times 12_12_26.docx', 'Share to computer from the calendar sends the Word file to both computers');
    await tap('#mg-vl .mg-vlrow >> nth=1');
    ok((await text('#cal-pt-sum')).startsWith('Wellsprings · MRN 8001 · seen on'), 'tapping a patient shows that patient\'s dates');
    await page.goBack(); await page.waitForSelector('#mg-vt');
    // the 12/14 list was shared with other times than it has now
    await page.goBack(); await page.waitForSelector('#mg-sheet'); await page.goBack(); await page.waitForTimeout(250);
    await tap('.mg-cell[data-date="2026-12-14"]'); await tap('.mg-bcard[data-b="Wellsprings"]');
    ok((await text('#mg-changed')).includes('The times were changed after it was shared (it was shared with Start 11:30 AM, End 11:55 AM)'), 'the times changed after sharing are named');
    await page.goBack(); await page.waitForSelector('#mg-sheet'); await page.goBack(); await page.waitForTimeout(250);

    // ================= A3: an older day, from the log =================
    await tap('.mg-cell[data-date="2026-12-01"]'); await tap('.mg-bcard[data-b="Wellsprings"]');
    const w1 = S.calendarSeed().days.find((d) => d.date === '2026-12-01' && d.building === 'Wellsprings');
    const r1 = N.visitTimes([{ in: '08:10', out: '09:40' }], w1.patients.map((p) => ({ type: p.ntype || 'PN' })));
    const W1201 = [...N.vtHeadLines('Wellsprings', '2026-12-01', r1).slice(0, 2), ...w1.patients.map((p, i) => N.vtListLine(i, p, p.ntype || 'PN', r1.rows[i]))];
    ok(W1201[0] === 'Wellsprings - 12/01/2026' && W1201[2] === '1. MALLARD, EL (8002) - PN - 8:10 AM (12 min)', 'the made-up 12/1 list, worked out by the app\'s own functions');
    ok(await page.locator('#mg-copy').count() === 1 && await page.locator('#mg-share, #mg-docx, #mg-openday').count() === 0, 'an older day: Copy list only');
    ok((await text('#mg-gone')).startsWith('This day itself is no longer on this phone (a day stays 7 days after it is sent - Settings)'), 'and a line saying the day itself is no longer on the phone');
    await tap('#mg-copy');
    ok(await page.evaluate(() => window.__copied) === W1201.join('\n'), 'Copy list from the log gives the Visit times lines');
    await page.goBack(); await page.waitForSelector('#mg-sheet'); await page.goBack(); await page.waitForTimeout(250);

    // ================= A4: the things to check =================
    await tap('.mg-cell[data-date="2026-12-09"]');
    ok(await text('#mg-bssub') === '3 buildings · 25 patients seen', await text('#mg-bssub'));
    const flags = await page.$$eval('#mg-flags .mg-flrow', (els) => els.map((e) => ({ t: e.innerText.replace('›', '').trim(), act: e.dataset.act || '' })));
    ok((await text('#mg-flags b')) === '! 3 things to check' && flags.map((f) => f.t).join(' | ') === 'Springdale: no end time - visit times not worked out | Desert Blossom: 2 patients with no note | Wellsprings and Springdale times overlap 4:10 - 4:20 PM',
      `the box, in the pictures' words: ${flags.map((f) => f.t).join(' | ')}`);
    ok(flags.every((f) => f.act === 'mg-fix'), 'the day is still on the phone: each line takes him to the place to fix it');
    const c9 = await page.$$eval('.mg-bcard', (els) => els.map((e) => e.innerText.replace(/\s+/g, ' ').trim()));
    ok(c9[0].startsWith('Desert Blossom') && c9[0].includes('! 2 with no note') && c9[1].startsWith('Wellsprings') && c9[1].includes('! Overlap') && c9[2].includes('4:10 PM - no end time') && c9[2].includes('! Overlap'), 'the cards carry the same marks');
    ok(await text('.mg-gap') === '4 h 30 min between buildings' && await page.locator('.mg-gap').count() === 1, 'no "between" line where two buildings overlap');
    await tap('.mg-flrow[data-kind="noend"]'); await page.waitForSelector('.pt-btn');
    const fixClock = await page.evaluate(() => { const c = document.getElementById('clock').getBoundingClientRect(); return { date: document.getElementById('date').value, b: document.querySelector('.bchip.on')?.textContent || '', top: c.top, open: !!document.querySelector('[data-act="clock-out"], [data-act="clock-add"]') }; });
    ok(fixClock.date === '2026-12-09' && fixClock.b.startsWith('Springdale') && fixClock.top >= -2 && fixClock.top < 844 && fixClock.open, `"no end time" opens Springdale on 12/9 at its time clock: ${JSON.stringify(fixClock)}`);
    await tap('[data-act="calendar"]'); await tap('.mg-cell[data-date="2026-12-09"]');
    await tap('.mg-flrow[data-kind="nonote"]'); await page.waitForSelector('.pt-btn');
    const fixNote = await page.evaluate(() => { const i = [...document.querySelectorAll('.pt-btn')].findIndex((b) => /Not started/.test(b.textContent)); const r = document.querySelectorAll('.pt-btn')[i]?.getBoundingClientRect(); return { b: document.querySelector('.bchip.on')?.textContent || '', name: document.querySelectorAll('.pt-btn')[i]?.querySelector('.name')?.textContent || '', top: r?.top ?? -1 }; });
    ok(fixNote.b.startsWith('Desert Blossom') && fixNote.name.includes('PHALAROPE') && fixNote.top > 0 && fixNote.top < 844, `"2 patients with no note" opens Desert Blossom on 12/9 at the first one: ${JSON.stringify(fixNote)}`);

    // ================= Settings: Calendar: Month grid / By building =================
    await tap('[data-act="settings"]'); await page.waitForSelector('#s-calview');
    ok(await page.evaluate(() => !!document.querySelector('#s-looks > #s-calview') && document.querySelector('#s-chartsin').nextElementSibling.id === 's-calview'), 'the choice is under "How the app looks", after the other pairs');
    ok((await text('#s-calview')).replace(/\s+/g, ' ') === 'Calendar Month grid By building' && await page.getAttribute('[data-act="calview"][data-v="month"]', 'aria-pressed') === 'true', 'Calendar: Month grid / By building, Month grid lit by default');
    await tap('[data-act="calview"][data-v="building"]');
    ok(await store(async () => (await (await import('./js/store.js')).getSettings()).calView) === 'building' && await page.getAttribute('[data-act="calview"][data-v="building"]', 'aria-pressed') === 'true', 'a tap saves it at once');
    await page.evaluate(() => window.scrollTo(0, 0)); await tap('[data-setfold="How the app looks"]');
    ok(await text('#s-looks-sum') === 'Classic look · calendar by building', 'folded, the heading says so');
    await tap('[data-setfold="How the app looks"]');
    await toList(); await tap('[data-act="back"]'); await page.waitForSelector('.pt-btn');
    await tap('[data-act="calendar"]'); await page.waitForSelector('#cal-buildings');
    ok(await page.locator('#mg-grid').count() === 0 && (await text('#cal-buildings')).includes('Wellsprings'), 'By building is version 78\'s calendar');
    await tap('[data-act="cal-b"][data-b="Wellsprings"]');
    ok((await text('.cal-month h2')).startsWith('December 2026') && (await page.locator('.cal-month').count()) === 2, 'version 78 reads the new log and the old one (December and November)');
    await tap('[data-act="cal-date"][data-date="2026-12-12"]');
    ok((await page.$$eval('.cal-pt', (e) => e.map((x) => x.textContent.split('all dates')[0].trim()))).join('|') === 'DRAKE, NED (8001)|DUCK, ELLA (8000)|MALLARD, EL (8002)|TEAL, GRETA (8003)|WIGEON, AL (8004)', 'and shows the names sorted, as it always did');
    await page.goBack(); await page.waitForSelector('.pt-btn');
    await tap('[data-act="settings"]'); await tap('[data-act="calview"][data-v="month"]'); await toList(); await tap('[data-act="back"]'); await page.waitForSelector('.pt-btn');
    await tap('[data-act="calendar"]');
    ok(await page.locator('#mg-grid').count() === 1, 'and back to the month grid');
    await page.goBack(); await page.waitForSelector('.pt-btn');

    // ================= the visit log keeps what the calendar needs =================
    const log = await store(async () => (await import('./js/store.js')).getVisitLog());
    ok(JSON.stringify(log.Wellsprings['2026-12-01'][4]) === '["HERON","HAL","8007","MN"]' && log['~days']['2026-12-01|Wellsprings'].from === 'clock' && log['~days']['2026-12-01|Wellsprings'].sent > 0, 'a day that left the phone: kinds, list order, where the times came from, when shared');
    ok(JSON.stringify(log['~days']['2026-12-09|Desert Blossom'].nw) === '[["PHALAROPE","FRANCINE","8050"],["YELLOWLEGS","YUL","8051"]]', 'the names with no note are kept');
    ok(JSON.stringify(log.Wellsprings['2026-11-24'][0]) === '["DUCK","ELLA","8000"]', 'old entries are left as they were');
    ok(!JSON.stringify(log).includes('resting comfortably'), 'no note text in the log');

    // ================= Send day sends the visit records =================
    await page.fill('#date', '2026-12-16'); await page.dispatchEvent('#date', 'change'); await page.waitForTimeout(300);
    if (!(await text('.bchip.on')).startsWith('Wellsprings')) await tap('[data-act="building"][data-b="Wellsprings"]');
    ra.st.got.length = 0; rb.st.got.length = 0;
    const sendDay = async () => { await toList(); await page.click('[data-act="send"]'); await page.waitForFunction(() => /^Sent /.test(document.getElementById('toast')?.textContent || ''), null, { timeout: 20000 }); };
    await sendDay();
    for (let i = 0; i < 80 && (ra.records().length < 29 || rb.records().length < 29); i++) await sleep(250); // 12/17/2026: wait for BOTH computers (it read the second one before its records had all arrived: a timing race, not an app fault)
    const recs = ra.records();
    ok(ra.st.got[0].route === 'send' && recs.length === 29 && rb.records().length === 29, `after Send day each computer gets the records: ${recs.length} and ${rb.records().length} (27 December building-days and the 2 old November ones)`);
    ok(recs[0].date === '2026-12-16' && recs[0].building === 'Wellsprings' && recs[0].from === 'day', 'the day just sent goes first');
    ok(recs.slice(1).every((r, i, a) => !i || a[i - 1].date <= r.date), 'the rest go oldest first');
    ok(recs[0].times_error === 'You are still clocked in. Clock out (or type the end time) to get the visit times.' && recs[0].end === '' && recs[0].total === null && recs[0].head.length === 0 && !('line' in recs[0].patients[0]), 'times not worked out: the record still goes, with the app\'s own sentence');
    const r1212 = recs.find((r) => r.date === '2026-12-12' && r.building === 'Wellsprings');
    ok(r1212 && r1212.from === 'day' && JSON.stringify([r1212.head[0], r1212.head[1], ...r1212.patients.map((p) => p.line)]) === JSON.stringify(W1212) && r1212.head[2] === '0 HP notes at 15 minutes; 5 other notes, 6 minutes each'
      && r1212.foot === 'Times are worked out from the start and end time. They are not the times recorded at each visit.', 'a day still on the phone: head, foot and lines are exactly the phone\'s Copy list');
    const rOld = recs.find((r) => r.date === '2026-12-01' && r.building === 'Wellsprings');
    ok(rOld && rOld.from === 'log' && rOld.start === '' && rOld.total === null && JSON.stringify(rOld.patients[4]) === '{"n":5,"last":"HERON","first":"HAL","mrn":"8007","note":"MN"}', 'an older day: a log record from the visit log');
    const rNov = recs.find((r) => r.date === '2026-11-24');
    ok(rNov && rNov.from === 'log' && JSON.stringify(rNov.patients[0]) === '{"n":1,"last":"DUCK","first":"ELLA","mrn":"8000"}', 'an old entry: names only');
    ok(!JSON.stringify(recs).includes('resting comfortably') && Math.max(...ra.st.got.filter((g) => g.bytes).map((g) => g.bytes)) < 4000, 'no note text; each record is small');
    // catch-up after a change: only what changed (and the day just sent)
    await store(async () => { const S2 = await import('./js/store.js'); const c = await S2.getClock(); c['2026-12-12|Springdale'] = [{ in: '16:20', out: '17:50' }]; await S2.saveClock(c); });
    ra.st.got.length = 0; rb.st.got.length = 0;
    await sendDay();
    for (let i = 0; i < 40 && (ra.records().length < 2 || rb.records().length < 2); i++) await sleep(250);
    await sleep(500);
    ok(ra.records().map((r) => `${r.date} ${r.building}`).join(' | ') === '2026-12-16 Wellsprings | 2026-12-12 Springdale', `after an end time is fixed, the next Send day sends that record again, and nothing else unchanged: ${ra.records().map((r) => `${r.date} ${r.building}`).join(' | ')}`);
    ok(ra.records()[1]?.end === '17:50' && ra.records()[1]?.total === 90, 'with the new end time');
    // an older receiver answers 404: one quiet line, and Send day is not touched
    rb.st.mode = '404'; ra.st.got.length = 0; rb.st.got.length = 0;
    const sends0 = await store(async () => (await (await import('./js/store.js')).getDay('2026-12-16', 'Wellsprings')).sends.length);
    await sendDay();
    await page.waitForSelector('#vrnote', { timeout: 15000 }).catch(() => {});
    ok(await page.locator('#vrnote').count() === 1 && (await text('#vrnote')).includes('the receiver there is an older one') && (await page.getAttribute('#vrnote', 'class')) === 'small muted', `a 404: one quiet line, not an error: ${await page.locator('#vrnote').count() ? await text('#vrnote') : 'none'}`);
    ok(rb.st.got.filter((g) => g.route === 'visitrecord-404').length === 1, 'and no more records go to that computer this time');
    ok(await store(async () => (await (await import('./js/store.js')).getDay('2026-12-16', 'Wellsprings')).sends.length) === sends0 + 1 && !(await page.$('.banner b:text("Not sent yet")')), 'Send day itself went through');
    // records that hang or fail never hold up or fail Send day
    ra.st.mode = 'hang'; rb.st.mode = '500'; ra.st.got.length = 0; rb.st.got.length = 0;
    const t0 = Date.now();
    await sendDay();
    const took = Date.now() - t0;
    ok(took < 10000, `Send day finished in ${took} ms while the computer had not answered the record`);
    for (let i = 0; i < 40 && !ra.st.got.some((g) => g.route === 'visitrecord-hang'); i++) await sleep(250);
    ok(ra.st.got.some((g) => g.route === 'visitrecord-hang') && await store(async () => !(await (await import('./js/store.js')).getDay('2026-12-16', 'Wellsprings')).pending), 'the record was still waiting; the day is not marked "not sent"');
    ok(!(await page.$('.banner b:text("Not sent yet")')) && (await text('.bottom-bar')).includes('sent 4×'), 'no "Not sent yet"; the list says sent 4 times');
    ra.release(); ra.st.mode = 'ok'; rb.st.mode = 'ok';
    for (let i = 0; i < 40 && !rb.st.got.some((g) => g.route === 'visitrecord-500'); i++) await sleep(250);

    // ================= both looks, light and dark =================
    for (const [look, scheme, dot] of [['classic', 'dark', 'rgb(51, 140, 237)'], ['new', 'dark', 'rgb(51, 140, 237)'], ['new', 'light', 'rgb(37, 125, 224)']]) {
      await page.emulateMedia({ colorScheme: scheme });
      await store(async (lk) => { const S2 = await import('./js/store.js'); await S2.saveSettings({ ...(await S2.getSettings()), look: lk }); }, look);
      await page.reload(); await page.waitForSelector('[data-act="calendar"]');
      await tap('[data-act="calendar"]'); await page.waitForSelector('#mg-grid');
      const v = await page.evaluate(() => {
        const cnt = document.querySelector('.mg-cell[data-date="2026-12-09"] .mg-cnt');
        return { w: document.documentElement.scrollWidth, cnt: getComputedStyle(cnt).backgroundColor, ink: getComputedStyle(cnt).color, bg: getComputedStyle(document.body).backgroundColor,
          dot: getComputedStyle(document.querySelector('.mg-cell[data-date="2026-12-09"] .mg-dot')).backgroundColor, neu: document.documentElement.classList.contains('look-new'), css: !!document.getElementById('cal-css') };
      });
      ok(v.w <= 390 && v.cnt !== v.bg && v.ink !== v.cnt && v.dot === dot && v.neu === (look === 'new') && v.css, `${look} ${scheme}: fits the screen, the badge stands out, the building colour is the ${scheme} one: ${JSON.stringify(v)}`);
      await tap('.mg-cell[data-date="2026-12-09"]');
      ok((await text('#mg-flags b')) === '! 3 things to check' && await page.evaluate(() => document.documentElement.scrollWidth <= 390), `${look} ${scheme}: the sheet opens`);
      await page.goBack(); await page.waitForTimeout(250); await page.goBack(); await page.waitForSelector('.pt-btn');
    }
    await page.emulateMedia({ colorScheme: 'light' });

    // ================= an older day with something to check: listed, not a link =================
    await store(async () => { const S2 = await import('./js/store.js'); const c = await S2.getClock(); c['2026-12-07|Wellsprings'] = [{ in: '11:00', out: '' }]; await S2.saveClock(c); });
    await page.reload(); await page.waitForSelector('[data-act="calendar"]');
    await tap('[data-act="calendar"]'); await tap('.mg-cell[data-date="2026-12-07"]');
    ok(await page.locator('.mg-cell[data-date="2026-12-07"] .mg-flag').count() === 1 && await page.$eval('#mg-flags .mg-flrow', (e) => !e.dataset.act && e.tagName === 'DIV'), 'a day no longer on the phone: its check is listed, without a link (there is no day to open)');
    ok(errors.length === 0, `no page errors: ${errors.join(' | ')}`);
  } catch (e) {
    ok(false, `crashed: ${String(e.message || e).slice(0, 500)}`);
  } finally {
    await browser.close().catch(() => {});
    await ra.close(); await rb.close();
  }
}

(async () => {
  let web = null;
  if (!(await portOpen(8765))) web = spawn(process.execPath, [path.join(ROOT, 'tests/ui/serve_app.mjs')], { cwd: ROOT, stdio: 'ignore' }); // run on its own
  for (let i = 0; i < 40 && !(await portOpen(8765)); i++) await sleep(250);
  if (await portOpen(8781) || await portOpen(8782)) { console.log('FAIL ports 8781/8782 are taken: the made-up receivers cannot start'); process.exit(1); }
  const lib = { seed: await import(pathToFileURL(path.join(ROOT, 'tests/ui/calendar_seed.mjs')).href), note: await import(pathToFileURL(path.join(ROOT, 'app/js/note.js')).href) };
  try {
    await run(chromium, devices['Pixel 7'], 'Chromium (Android)', lib);
    let wk = '';
    try { wk = webkit.executablePath(); } catch { wk = ''; }
    if (wk && fs.existsSync(wk)) await run(webkit, devices['iPhone 13'], 'WebKit (iPhone)', lib);
    else console.log('WARN WebKit (the iPhone / Safari engine) is not installed on this computer, so the calendar was NOT tested in it here. Run "npx playwright install webkit" and this test runs it too.');
  } finally { if (web) web.kill(); }
  console.log(`1216a ui: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
