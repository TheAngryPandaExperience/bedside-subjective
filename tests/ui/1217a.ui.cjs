// APP-12-17A (version 91): the "Seen for" card at the top of the patient screen. His words (12/16/2026): "I also want the
// page after clicking on the pt to be the top5 dx that the patient has. This will prompt the provider as to why the patient
// was being seen. I thought to address pertinent HCC codes as well." After the mock-ups (12/17/2026): "Yes, build the phone
// card". Made-up patients only (water birds, MRNs from 8200). The chart, with Note Updater 153's "dx_hcc" and "hcc_year",
// is served by the REAL receiver (receiver/receiver.py) from a throw-away folder, on a port of its own, so the whole way is
// tested: receiver -> the app's chart pull and storage -> the card. The HCC numbers are test data only. Phone size; Chromium,
// and WebKit (iPhone / Safari) when it is installed - without it a WARN line says so.
const { chromium, webkit, devices } = require('playwright');
const net = require('node:net');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const ROOT = path.resolve(__dirname, '..', '..');
const U = 'http://127.0.0.1:8765/';
const RPORT = 8783;
const PY = process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3');
let pass = 0; let fail = 0; let label = '';
const ok = (c, m) => { if (c) pass++; else { fail++; console.log(`FAIL [${label}] ${m}`); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const portOpen = (port) => new Promise((res) => { const s = net.connect(port, '127.0.0.1'); s.on('connect', () => { s.destroy(); res(true); }); s.on('error', () => res(false)); });

const B = 'Marsh View'; const B2 = 'Reed Bay';
const it = (code, status, hccs = [], year_last = null, labels = []) => ({ code, hccs, labels, status, year_last });
const PIA_DX = ['I63.9 – Cerebral infarction, unspecified', 'E11.9 – Type 2 diabetes mellitus without complications', 'I50.32 – Chronic diastolic (congestive) heart failure',
  'J44.9 – Chronic obstructive pulmonary disease, unspecified', 'I10 – Essential (primary) hypertension', 'E78.5 – Hyperlipidemia, unspecified',
  'R26.2 – Difficulty in walking, not elsewhere classified', 'M62.81 – Muscle weakness (generalized)'];
const PIA_HCC = [it('I63.9', 'hcc', ['249'], '2026-12-09'), it('E11.9', 'hcc', ['38'], '2026-11-02'), it('I50.32', 'hcc', ['226'], '2026-12-09'),
  it('J44.9', 'hcc', ['280'], null), it('I10', 'none'), it('E78.5', 'none'), it('R26.2', 'not_in_cms_list'), it('M62.81', 'not_in_cms_list')];
const LONG = 'S72.141D – Displaced intertrochanteric fracture of right femur, subsequent encounter for closed fracture with routine healing';
const WES_DX = ['E11.22 – Type 2 diabetes mellitus with diabetic chronic kidney disease', LONG, 'N18.31 – Chronic kidney disease, stage 3a', 'Gait instability'];
// a short dx_hcc (two items for four lines): rows 3 and 4 get no tag; the second item names a code not in its line: no tag
const WES_HCC = [it('E11.22', 'hcc', ['37'], null, ['Diabetes with Chronic Complications']), it('N18.31', 'hcc', ['329'], null)];
const entry = (last, first, mrn, dx, extra = {}) => ({ mrn, name: `${last}, ${first}`.toUpperCase(), note: '12/9/2026', note_file: `${last.toUpperCase()}, ${first.toUpperCase()} PN_MV 12_9_26.docx`,
  dx, dx_from: 'plan of the note 12/9/2026', meds: [], meds_from: 'note 12/9/2026', classes: [], ...extra });
const CHART = { kind: 'phone-chart', format: 1, building: B, made: '12/17/2026 06:10', updater: '153', days: 45, problems: [], patients: [
  entry('Pintail', 'Pia', '8201', PIA_DX, { dx_hcc: PIA_HCC, hcc_year: 2026, a_later_field: { kept: true } }),
  entry('Gadwall', 'Gus', '8202', ['Hypertension', 'Type 2 diabetes', 'UTI "complicated" <E. coli>']), // a chart of today: no HCC data
  entry('Teal', 'Tim', '8204', []), // in the chart with no diagnoses
  entry('Wigeon', 'Wes', '8205', WES_DX, { dx_hcc: WES_HCC, hcc_year: 2026 })] }; // Shoveler, Sue (8203) is not in the chart
const PTS = [['Pintail', 'Pia', '8201'], ['Gadwall', 'Gus', '8202'], ['Shoveler', 'Sue', '8203'], ['Teal', 'Tim', '8204'], ['Wigeon', 'Wes', '8205']];

function realReceiver() {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'bedside1217-'));
  fs.mkdirSync(path.join(out, B, 'Phone'), { recursive: true });
  fs.writeFileSync(path.join(out, B, 'Phone', 'Phone chart.json'), JSON.stringify(CHART, null, 1), 'utf8');
  const code = [
    'import importlib.util, os',
    'from http.server import ThreadingHTTPServer',
    'from pathlib import Path',
    'spec = importlib.util.spec_from_file_location("receiver", os.environ["RCV"]); r = importlib.util.module_from_spec(spec); spec.loader.exec_module(r)',
    'r.APP_DIR = Path(os.environ["APPDIR"]).resolve(); r.HELD_DIR = Path(os.environ["OUT"]) / "held"; r.CHART_FOLDERS = []',
    'r.Handler.cfg = {"out": os.environ["OUT"], "token": "tok", "roster_folders": [str(Path(os.environ["OUT"]) / "_Daily Rosters")]}',
    `ThreadingHTTPServer(("127.0.0.1", ${RPORT}), r.Handler).serve_forever()`].join('\n');
  const proc = spawn(PY, ['-c', code], { cwd: out, stdio: 'ignore', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1', RCV: path.join(ROOT, 'receiver', 'receiver.py'), APPDIR: path.join(ROOT, 'app'), OUT: out } });
  return { out, stop: () => { try { proc.kill(); } catch { /* gone */ } try { fs.rmSync(out, { recursive: true, force: true }); } catch { /* left in the temp folder */ } } };
}

async function run(browserType, device, name, S, L) {
  label = name;
  const browser = await browserType.launch();
  const ctx = await browser.newContext({ ...device, viewport: { width: 390, height: 844 }, serviceWorkers: 'block', colorScheme: 'dark', timezoneId: 'America/Phoenix' });
  await ctx.addInitScript({ content: S.fixedClockScript(Date.parse('2026-12-17T10:30:00-07:00')) });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  const tap = async (sel) => { await page.click(sel); await page.waitForTimeout(250); };
  const stored = (fn, arg) => page.evaluate(fn, arg);
  const settingsNow = () => stored(async () => (await import('./js/store.js')).getSettings());
  const rows = () => page.locator('#seenfor .sf-row').count();
  const cardText = async () => (await page.locator('#seenfor').innerText()).replace(/\s+/g, ' ').trim();
  const toList = async () => { await page.waitForSelector('#toast', { state: 'hidden', timeout: 15000 }).catch(() => {}); await tap('[data-act="back"]'); await page.waitForSelector('.pt-btn'); };
  const openPt = async (i) => { await page.locator('.pt-btn').nth(i).click(); await page.waitForSelector('.where-row'); await page.waitForTimeout(150); };
  const layout = () => page.evaluate(() => {
    const box = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return { top: Math.round(b.top), bottom: Math.round(b.bottom), left: Math.round(b.left), right: Math.round(b.right), h: Math.round(b.height) }; };
    const card = document.querySelector('#seenfor');
    const color = (sel) => { const e = card?.querySelector(sel); if (!e) return null; const s = getComputedStyle(e); return { fg: s.color, bg: s.backgroundColor }; };
    return { card: box(card), top: box(document.querySelector('.top.pt-top')), where: box(document.querySelector('.where-row')), vw: window.innerWidth, docW: document.documentElement.scrollWidth,
      cardBg: card ? getComputedStyle(card).backgroundColor : '', title: color('.sf-fold'), hcc: color('.sf-hcc'), amber: color('.sf-year'), foot: color('.sf-foot'), name: color('.sf-name'),
      outside: card ? [...card.querySelectorAll('*')].filter((e) => { const b = e.getBoundingClientRect(); const c = card.getBoundingClientRect(); return b.width && (b.right > c.right + 0.5 || b.left < c.left - 0.5); }).length : 0 };
  });
  const readable = (l, what) => {
    ok(l.title && l.title.fg !== l.cardBg && l.name && l.name.fg !== l.cardBg, `${what}: the title and the names can be read (${l.title?.fg} on ${l.cardBg})`);
    if (l.hcc) ok(l.hcc.fg !== l.hcc.bg && l.hcc.bg !== l.cardBg && !/rgba\(0, 0, 0, 0\)/.test(l.hcc.bg), `${what}: the HCC tag has its own colour (${l.hcc.fg} on ${l.hcc.bg})`);
    if (l.amber) ok(l.amber.fg !== l.amber.bg && l.amber.bg !== l.cardBg && l.amber.bg !== l.hcc?.bg, `${what}: the amber mark is amber, not the tag colour (${l.amber.fg} on ${l.amber.bg})`);
    ok(l.docW <= l.vw && l.outside === 0 && l.card.left >= 0 && l.card.right <= l.vw, `${what}: nothing runs off the card or the screen (page ${l.docW} of ${l.vw})`);
  };
  try {
    await page.goto(`${U}index.html`); await page.waitForSelector('[data-act="add-building"]');
    await stored(async ({ B, B2, PTS, port }) => {
      const s = await import('./js/store.js');
      for (const d of await s.listDays()) await s.deleteDay(d);
      const st = await s.getSettings();
      await s.saveSettings({ ...st, buildings: [B, B2], currentBuilding: B, receiverUrl: `http://127.0.0.1:${port}/`, receiverUrls: [], receiverToken: 'tok', look: 'new', folded: {}, retentionDays: 30 });
      const pt = ([last, first, mrn]) => ({ last, first, mrn, status: 'new', text: '' });
      await s.saveDay({ id: `${B}|2026-12-17`, date: '2026-12-17', building: B, sends: [], patients: PTS.map(pt) });
      await s.saveDay({ id: `${B2}|2026-12-17`, date: '2026-12-17', building: B2, sends: [], patients: [pt(['Heron', 'Hal', '8301'])] });
      await s.saveCharts({});
    }, { B, B2, PTS, port: RPORT });
    await page.reload(); await page.waitForSelector('.pt-btn');

    // ================= the chart comes from the real receiver with every field =================
    let got = null;
    for (let i = 0; i < 60 && !got; i++) { got = await stored(async (b) => (await (await import('./js/store.js')).getCharts())[b]?.chart || null, B); if (!got) await sleep(250); }
    ok(!!got, 'the chart was pulled from the receiver and kept on the phone');
    ok(got && JSON.stringify(got.patients) === JSON.stringify(CHART.patients), 'the chart on the phone is exactly the chart the Note Updater wrote: dx_hcc, hcc_year and a field the app does not know are all kept');

    // ================= Pintail: top 5 with the HCC data, on the page that opens first =================
    await openPt(0);
    ok(await page.isVisible('#seenfor') && await page.isVisible('[data-act="loc"]'), 'the note is not started: the card is on the page that opens first, with the places to pick');
    let l = await layout();
    ok(l.card.top >= l.top.bottom - 1 && l.card.bottom <= l.where.top, `the card sits under the top row and above Acute / LTC (card ${l.card.top}-${l.card.bottom}, where row ${l.where.top})`);
    ok(await rows() === 5, 'five diagnoses');
    const names = await page.locator('#seenfor .sf-name').allTextContents();
    ok(JSON.stringify(names) === JSON.stringify(['Cerebral infarction, unspecified', 'Type 2 diabetes mellitus without complications', 'Chronic diastolic (congestive) heart failure', 'Chronic obstructive pulmonary disease, unspecified', 'Essential (primary) hypertension']), `the chart's first five, in its order: ${names.join(' | ')}`);
    ok(JSON.stringify(await page.locator('#seenfor .sf-code').allTextContents()) === JSON.stringify(['I63.9', 'E11.9', 'I50.32', 'J44.9', 'I10']), 'with their codes');
    ok(JSON.stringify(await page.locator('#seenfor .sf-hcc').allTextContents()) === JSON.stringify(['HCC 249', 'HCC 38', 'HCC 226', 'HCC 280']), 'the HCC tags come from the chart');
    ok(await page.locator('#seenfor .sf-year').count() === 1 && (await page.locator('#seenfor .sf-year').innerText()).trim() === 'not addressed yet this year', 'one amber mark: the one with an HCC and no note this year (year_last null)');
    ok(await page.evaluate(() => { const m = document.querySelector('#seenfor .sf-mark'); const names = [...document.querySelectorAll('#seenfor .sf-name')]; return !!m && m.getBoundingClientRect().top > names[3].getBoundingClientRect().top && m.getBoundingClientRect().bottom <= names[4].getBoundingClientRect().top + 1; }), 'the mark is under the fourth diagnosis (J44.9)');
    ok((await page.locator('#seenfor .sf-foot').innerText()).trim() === L.SEEN_FOR_FOOT, 'the grey line at the bottom: ' + L.SEEN_FOR_FOOT);
    ok(!/add this code|\$|RAF|risk score|payment/i.test(await cardText()), 'no "add this code", no money, no risk score');
    ok((await page.locator('#seenfor [data-act="seenfor-all"]').innerText()).trim() === 'All diagnoses (8) ›', '"All diagnoses (8)"');
    readable(l, 'New dark');
    // before the note: All diagnoses shows the rest on the card, and back
    await tap('#seenfor [data-act="seenfor-all"]');
    ok(await rows() === 8 && (await page.locator('#seenfor [data-act="seenfor-all"]').innerText()).trim() === 'Top 5 only', 'before the note is started (no Dx button yet), All diagnoses shows all 8 on the card');
    ok((await page.locator('#seenfor .sf-name').last().innerText()).trim() === 'Muscle weakness (generalized)' && await page.locator('#seenfor .sf-hcc').count() === 4, 'all 8 in the chart\'s order; the last four have no HCC tag');
    await tap('#seenfor [data-act="seenfor-all"]');
    ok(await rows() === 5, '"Top 5 only" goes back to five');

    // ================= the fold, remembered =================
    await tap('#seenfor [data-act="fold"]');
    ok(await page.getAttribute('#seenfor [data-act="fold"]', 'aria-expanded') === 'false' && await rows() === 0 && (await cardText()).startsWith('▸ Seen for'), 'a tap on "Seen for" folds the card to one line');
    ok((await settingsNow()).folded?.seenfor === true, 'the fold is kept on the phone (settings.folded.seenfor), like the app\'s other folds');
    ok(await page.isVisible('[data-act="loc"]') && await page.isVisible('#seenfor [data-act="seenfor-all"]'), 'folded: the page is still there, and so is All diagnoses');
    await page.reload(); await page.waitForSelector('.pt-btn'); await openPt(0);
    ok(await page.getAttribute('#seenfor [data-act="fold"]', 'aria-expanded') === 'false' && await rows() === 0, 'still folded after the app is closed and opened');
    await tap('#seenfor [data-act="fold"]');
    ok(await rows() === 5 && (await settingsNow()).folded?.seenfor === false, 'a second tap opens it, and that is kept');

    // ================= the note page =================
    await tap('[data-act="loc"]');
    ok(await page.isVisible('[data-act="pain-pick"]') && await page.locator('#seenfor').count() === 0, 'the pain-number page between them has no card (it would push the keys off the screen)');
    await tap('[data-act="pain-pick"][data-v="2"]'); await tap('button.primary[data-act="pain"]'); await page.waitForSelector('#note');
    ok(await page.isVisible('#seenfor') && await rows() === 5 && (await page.locator('#seenfor [data-act="seenfor-all"]').innerText()).trim() === 'All diagnoses (8) ›', 'the note page: the card at the top, five, All diagnoses (8)');
    l = await layout();
    ok(l.card.bottom <= l.where.top, 'still above Acute / LTC');
    const before = await stored(async () => { const n = await import('./js/note.js'); const s = await import('./js/store.js'); const st = await s.getSettings(); const d = await s.getDay('2026-12-17', st.currentBuilding); return { lines: n.summaryLines(d), pt: Object.keys(d.patients[0]).sort().join(',') }; });
    const noteBefore = await page.inputValue('#note');
    await page.click('#seenfor [data-act="seenfor-all"]'); await page.waitForTimeout(700);
    ok(await page.getAttribute('.dchip[data-dkey="dx"]', 'aria-expanded') === 'true', 'on the note page All diagnoses opens the Dx button');
    const dxList = (await page.locator('[data-tap="dx"]').allTextContents()).map((x) => x.trim());
    ok(JSON.stringify(dxList) === JSON.stringify(PIA_DX), `and it is the Dx button's own list: all 8, word for word: ${dxList.length}`);
    ok(await page.locator('[data-tap="dx"].on').count() === 0, 'nothing is tapped for him');
    await page.click('[data-dclose]'); await page.waitForTimeout(300);
    await tap('#seenfor [data-act="fold"]'); await tap('#seenfor [data-act="fold"]');
    const after = await stored(async () => { const n = await import('./js/note.js'); const s = await import('./js/store.js'); const st = await s.getSettings(); const d = await s.getDay('2026-12-17', st.currentBuilding); return { lines: n.summaryLines(d), pt: Object.keys(d.patients[0]).sort().join(',') }; });
    ok(await page.inputValue('#note') === noteBefore, 'the note text is not changed by the card');
    ok(JSON.stringify(after.lines) === JSON.stringify(before.lines), 'what would be sent to the computer is the same, line for line');
    ok(after.pt === before.pt, 'nothing was added to the patient: ' + after.pt);
    ok((await settingsNow()).folded?.chips !== true, 'the card\'s fold does not fold the note\'s buttons');
    await tap('[data-act="done"]'); await page.waitForSelector('.pt-btn');

    // ================= Gadwall: a chart without the HCC data (the charts of today), fewer than five =================
    await openPt(1);
    ok(await rows() === 3 && await page.locator('#seenfor .sf-hcc, #seenfor .sf-year, #seenfor .sf-foot').count() === 0, 'a chart without the HCC data: the diagnoses, no tags, no marks, no grey line');
    ok(JSON.stringify((await page.locator('#seenfor .sf-name').allTextContents())) === JSON.stringify(['Hypertension', 'Type 2 diabetes', 'UTI "complicated" <E. coli>']), 'each line as the chart has it (and shown as words, not as page code)');
    ok(await page.locator('#seenfor [data-act="seenfor-all"]').count() === 0, 'three, before the note: nothing more to show, so no All diagnoses');
    readable(await layout(), 'New dark, no HCC data');
    await toList();
    // Shoveler (not in the chart) and Teal (in the chart, no diagnoses): no card
    await openPt(2);
    ok(await page.locator('#seenfor').count() === 0 && await page.isVisible('.where-row'), 'a patient who is not in the chart: no card');
    await toList();
    await openPt(3);
    ok(await page.locator('#seenfor').count() === 0, 'a patient with no diagnoses in the chart: no card');
    await toList();
    // Wigeon: a long name, a CMS label, a short dx_hcc
    await openPt(4);
    ok(await rows() === 4, 'four diagnoses');
    ok(JSON.stringify(await page.locator('#seenfor .sf-hcc').allTextContents()) === JSON.stringify(['HCC 37']), 'a short dx_hcc: only the row it really covers is tagged (the second item names a code that is not in its line)');
    ok((await page.locator('#seenfor .sf-label').innerText()).trim() === 'Diabetes with Chronic Complications', 'the CMS label shows when the chart gives one');
    ok(await page.locator('#seenfor .sf-year').count() === 1, 'and its amber mark');
    l = await layout();
    readable(l, 'New dark, long name');
    // 12/17/2026: this check asked for MORE THAN 3 lines. On GitHub's test machine (Ubuntu's Roboto, narrower than the Roboto here)
    // the long name took 3 lines and the check failed, though the card was right (the readable check above passed there). How
    // many lines a name takes depends on the font, so the check now asks what matters: it wraps, and it stays inside the card.
    ok(await page.evaluate(() => { const n = [...document.querySelectorAll('#seenfor .sf-name')][1]; const r = n.getBoundingClientRect(), c = document.querySelector('#seenfor').getBoundingClientRect(), lh = parseFloat(getComputedStyle(n).lineHeight); return r.height > 1.5 * lh && r.left >= c.left - 0.5 && r.right <= c.right + 0.5 && n.scrollWidth <= n.clientWidth + 1; }), 'the long name wraps inside the card');
    await toList();
    // a building with no chart
    await page.locator('[data-act="building"]', { hasText: B2 }).first().click(); await page.waitForTimeout(500); await page.waitForSelector('.pt-btn');
    await openPt(0);
    ok(await page.locator('#seenfor').count() === 0, 'a building with no chart on the phone: no card');
    await toList();
    await page.locator('[data-act="building"]', { hasText: B }).first().click(); await page.waitForTimeout(500); await page.waitForSelector('.pt-btn');

    // ================= the switch: Settings > How the app looks > Seen for card =================
    await tap('[data-act="settings"]'); await page.waitForSelector('#s-seenfor');
    ok(await page.evaluate(() => !!document.querySelector('#s-looks > #s-seenfor') && document.querySelector('#s-calview').nextElementSibling?.id === 's-seenfor'), 'the switch is under "How the app looks", after the Calendar pair');
    ok((await page.locator('#s-seenfor').innerText()).replace(/\s+/g, ' ').includes('Seen for card') && await page.getAttribute('[data-act="seenfor"][data-v="on"]', 'aria-pressed') === 'true', 'Seen for card: On / Off - On lit by default');
    await tap('[data-act="seenfor"][data-v="off"]');
    ok((await settingsNow()).seenFor === 'off' && await page.getAttribute('[data-act="seenfor"][data-v="off"]', 'aria-pressed') === 'true', 'Off: saved at once and lit');
    await tap('[data-setfold="How the app looks"]');
    ok((await page.locator('#s-looks-sum').innerText()).trim() === 'New look · Seen for card off', 'folded, the heading says "Seen for card off": ' + await page.locator('#s-looks-sum').innerText());
    await tap('[data-setfold="How the app looks"]');
    await toList(); await openPt(0);
    ok(await page.locator('#seenfor').count() === 0 && await page.isVisible('.where-row'), 'Off: no card on the patient page');
    await toList();
    await tap('[data-act="settings"]'); await page.waitForSelector('#s-seenfor');
    await tap('[data-act="seenfor"][data-v="on"]');
    ok((await settingsNow()).seenFor === 'on', 'On again: saved');
    await toList(); await openPt(0);
    ok(await rows() === 5, 'and the card is back');
    await toList();

    // ================= both looks, light and dark =================
    await tap('[data-act="settings"]'); await page.waitForSelector('#s-look');
    await tap('[data-act="look"][data-v="classic"]');
    await toList(); await openPt(0);
    ok(!(await page.evaluate(() => document.documentElement.classList.contains('look-new'))) && await rows() === 5 && await page.locator('#seenfor .sf-hcc').count() === 4, 'Classic look: the same card');
    readable(await layout(), 'Classic dark');
    await page.emulateMedia({ colorScheme: 'light' }); await page.waitForTimeout(200);
    readable(await layout(), 'Classic light');
    await toList();
    await tap('[data-act="settings"]'); await page.waitForSelector('#s-look');
    await tap('[data-act="look"][data-v="new"]');
    await toList(); await openPt(0);
    readable(await layout(), 'New light');
    await page.emulateMedia({ colorScheme: 'dark' });
    ok(await page.evaluate(() => document.querySelectorAll('#seenfor-css').length === 1 && [...document.styleSheets].every((s) => !s.href || !s.href.includes('seenfor'))), 'the card\'s styles are put on the page once');
    ok(errors.length === 0, 'no page errors: ' + errors.join(' | '));
  } finally {
    await browser.close();
  }
}

(async () => {
  let web = null;
  if (!(await portOpen(8765))) web = spawn(process.execPath, [path.join(ROOT, 'tests/ui/serve_app.mjs')], { cwd: ROOT, stdio: 'ignore' }); // run on its own
  for (let i = 0; i < 40 && !(await portOpen(8765)); i++) await sleep(250);
  if (await portOpen(RPORT)) { console.log(`FAIL port ${RPORT} is taken: the test's receiver cannot start`); process.exit(1); }
  const rcv = realReceiver();
  for (let i = 0; i < 60 && !(await portOpen(RPORT)); i++) await sleep(250);
  const S = await import(pathToFileURL(path.join(ROOT, 'tests/ui/calendar_seed.mjs')).href);
  const L = await import(pathToFileURL(path.join(ROOT, 'app/js/look.js')).href);
  try {
    if (!(await portOpen(RPORT))) { console.log('FAIL the receiver did not start (is Python installed?)'); fail++; }
    else {
      await run(chromium, devices['Pixel 7'], 'Chromium (Android)', S, L);
      let wk = '';
      try { wk = webkit.executablePath(); } catch { wk = ''; }
      if (wk && fs.existsSync(wk)) await run(webkit, devices['iPhone 13'], 'WebKit (iPhone)', S, L);
      else console.log('WARN WebKit (the iPhone / Safari engine) is not installed on this computer, so the Seen for card was NOT tested in it here. Run "npx playwright install webkit" and this test runs it too.');
    }
  } finally { rcv.stop(); if (web) web.kill(); }
  console.log(`1217a ui: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
