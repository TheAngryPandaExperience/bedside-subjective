// APP-12-17B (version 92): Capture > Fungal nails pathway, driven on the real page at phone size (390 x 844). Made-up patients
// and made-up chart entries only (garden birds, MRNs from 9210); the provider name and NPI typed are test data. The chart is put
// into the phone's storage the way a pull leaves it. Flows: A (no diabetes: symptomatic, the mock-up's example A), B (type 2 DM
// with E11.9 and metformin: Q8, active care, the diabetes link, Z79.84, the 60-day warning), C (no chart: diagnosis only, then
// the plan taken off), D (neuropathy code added when tapped; the old one-tap button taken off). Classic dark, then New light.
// Chromium, and WebKit (iPhone / Safari) when it is installed - without it a WARN line says so.
const { chromium, webkit, devices } = require('playwright');
const net = require('node:net');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const ROOT = path.resolve(__dirname, '..', '..');
const U = 'http://127.0.0.1:8765/';
let pass = 0; let fail = 0; let label = '';
const ok = (c, m) => { if (c) pass++; else { fail++; console.log(`FAIL [${label}] ${m}`); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const portOpen = (port) => new Promise((res) => { const s = net.connect(port, '127.0.0.1'); s.on('connect', () => { s.destroy(); res(true); }); s.on('error', () => res(false)); });

const B = 'Finch Hollow';
const DATE = '2026-12-17';
const T2DX = ['E11.9 – Type 2 diabetes mellitus without complications', 'I10 – Essential (primary) hypertension'];
const MET = [{ name: 'Metformin HCl Oral Tablet 500 MG', text: 'Metformin HCl Oral Tablet 500 MG – Give 1 tablet by mouth two times a day for DM' }];
const entry = (last, first, mrn, dx, meds = []) => ({ mrn, name: `${last}, ${first}`.toUpperCase(), note: '12/9/2026', dx, dx_from: 'plan of the note 12/9/2026', meds, meds_from: 'note 12/9/2026', classes: [] });
const CHART = { kind: 'phone-chart', format: 1, building: B, made: '12/17/2026 06:10', updater: 'test', days: 45, problems: [], patients: [
  entry('Sparrow', 'Sam', '9211', ['S72.141D – Displaced intertrochanteric fracture of right femur', 'M81.0 – Age-related osteoporosis'], [{ name: 'Senna', text: 'Senna – at bedtime' }]),
  entry('Robin', 'Rae', '9212', T2DX, MET),
  entry('Jay', 'Joy', '9214', T2DX, MET)] }; // Lark, Lou (9213) is not in the chart
const PTS = [['Sparrow', 'Sam', '9211'], ['Robin', 'Rae', '9212'], ['Lark', 'Lou', '9213'], ['Jay', 'Joy', '9214']];
const LINES_A = [
  'Capture: B35.1 Onychomycosis | Tx: Non-ambulatory, uses a wheelchair; Pain R toe(s) with shoes and from bedding (M79.674); Winces when footrest strap presses the toe; Topical antifungal discussed; Podiatry referral; Footwear and skin checks; Notify provider for redness, swelling or drainage',
  'Capture claim: Covered for podiatry – symptomatic mycotic nails'];
const EXAM_A = 'Exam add: Ext: R 1st toenail thickened, discolored, with subungual debris. Tender on nail-plate pressure.';
const LINES_B = [
  'Capture: E11.628 Type 2 diabetes mellitus with other skin complications | Tx: Ambulatory with a walker or cane; Onychomycosis related to type 2 DM (B35.1); Pain L toe(s) with shoes and with walking (M79.675); Long term (current) use of oral hypoglycemic drugs - metformin (Z79.84); Oral antifungal discussed, LFTs and interaction review before starting; Podiatry referral; Last debridement 11/20/2026; Diabetes managed by Dr. Test Provider, MD, last seen 10/02/2026',
  'Capture replaces: E11.9 -> E11.628',
  'Capture claim: Covered for podiatry – systemic condition (Q8); modifier Q8; DPLS 10/02/2026; managed by MD; NPI 1234567890'];
const EXAM_B = 'Exam add: Ext: R 1st and L 1st-3rd toenails thickened, discolored. DP pulse absent R and L. PT pulse absent R. Trophic changes with nail thickening. Reports paresthesias. Monofilament sensation absent R and L.';

async function run(browserType, device, name, S, look, scheme, full) {
  label = `${name} ${look} ${scheme}`;
  const browser = await browserType.launch();
  const ctx = await browser.newContext({ ...device, viewport: { width: 390, height: 844 }, serviceWorkers: 'block', colorScheme: scheme, timezoneId: 'America/Phoenix' });
  await ctx.addInitScript({ content: S.fixedClockScript(Date.parse('2026-12-17T10:30:00-07:00')) });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  const tap = async (sel) => { const el = page.locator(sel).first(); await el.evaluate((e) => e.scrollIntoView({ block: 'center' })); await el.click(); await page.waitForTimeout(160); }; // centred first: the conclusion dock is sticky at the bottom and covers what is under it, as on the phone
  const fn = (a, v) => tap(v == null ? `#details [data-fn="${a}"]` : `#details [data-fn="${a}"][data-v="${v}"]`);
  const stored = (f, arg) => page.evaluate(f, arg);
  const lines = (i) => stored(async ({ i, DATE }) => { const n = await import('./js/note.js'); const s = await import('./js/store.js'); const st = await s.getSettings(); const d = await s.getDay(DATE, st.currentBuilding); const all = n.summaryLines(d); const p = d.patients[i]; const at = all.findIndex((l) => l.startsWith(`${p.last.toUpperCase()}, ${p.first.toUpperCase()} (${p.mrn})`)); let end = all.findIndex((l, k) => k > at && /^[A-Z' -]+, [A-Z' -]+ \(\d+\):/.test(l)); if (end < 0) end = all.length; return { head: all[at], under: all.slice(at + 1, end), text: p.text, keys: Object.keys(p.fn || {}) }; }, { i, DATE });
  const verdict = async () => (await page.locator('#details #fnverdict, #details .fn-verdict.big').first().innerText()).split('\n')[0].trim();
  const addOff = () => page.locator('#details #fnadd').isDisabled();
  const step = async () => (await page.locator('#details .fn-title .muted').innerText()).trim();
  const toList = async () => { await page.waitForSelector('#toast', { state: 'hidden', timeout: 15000 }).catch(() => {}); await tap('[data-act="back"]'); await page.waitForSelector('.pt-btn'); };
  const startNote = async (i) => {
    await page.locator('.pt-btn').nth(i).click(); await page.waitForSelector('.where-row');
    if (await page.locator('[data-act="loc"]').count()) { await tap('[data-act="loc"]'); await tap('[data-act="pain-pick"][data-v="0"]'); await tap('button.primary[data-act="pain"]'); }
    await page.waitForSelector('#note');
    await tap('[data-dkey="nta"]');
  };
  const layout = () => page.evaluate(() => {
    const r = (e) => (e ? e.getBoundingClientRect() : null);
    const dock = document.querySelector('#fndock'); const bar = document.querySelector('.phrase-bar');
    const path = document.querySelector('#fnpath');
    const v = document.querySelector('#fnverdict, .fn-verdict.big'); const vs = v ? getComputedStyle(v) : null;
    return { vw: document.documentElement.clientWidth, vh: window.innerHeight, docW: Math.max(document.documentElement.scrollWidth, window.innerWidth), // innerWidth grows when a phone zooms out to fit something too wide
      dock: r(dock) && { top: r(dock).top, bottom: r(dock).bottom }, bar: r(bar) && { top: r(bar).top, shown: getComputedStyle(bar).display !== 'none' },
      out: path ? [...path.querySelectorAll('*')].filter((e) => { const b = e.getBoundingClientRect(); return b.width && (b.right > document.documentElement.clientWidth + 0.5 || b.left < -0.5); }).map((e) => e.className || e.tagName).slice(0, 3) : [],
      vfg: vs?.color, vbg: vs?.backgroundColor, dockBg: dock ? getComputedStyle(dock).backgroundColor : '' };
  });
  const fits = async (what) => {
    const l = await layout();
    ok(l.docW <= l.vw && !l.out.length, `${what}: nothing runs off the screen (page ${l.docW} of ${l.vw}${l.out.length ? `; ${l.out.join(', ')}` : ''})`);
    if (l.dock) ok(l.dock.bottom <= (l.bar?.shown ? l.bar.top + 1 : l.vh + 1) && l.dock.top < l.vh, `${what}: the conclusion is in sight, above the phrase bar (dock ${Math.round(l.dock.top)}-${Math.round(l.dock.bottom)}, bar ${Math.round(l.bar?.top)})`);
    if (l.vfg) ok(l.vfg !== l.vbg && !/rgba\(0, 0, 0, 0\)/.test(l.vbg) && l.vbg !== l.dockBg, `${what}: the verdict has its own colour and can be read (${l.vfg} on ${l.vbg})`);
  };
  try {
    await page.goto(`${U}index.html`); await page.waitForSelector('[data-act="add-building"]');
    await stored(async ({ B, PTS, CHART, DATE, look }) => {
      const s = await import('./js/store.js');
      for (const d of await s.listDays()) await s.deleteDay(d);
      const st = await s.getSettings();
      await s.saveSettings({ ...st, buildings: [B], currentBuilding: B, receiverUrl: '', receiverUrls: [], look, folded: {}, retentionDays: 30 });
      const pt = ([last, first, mrn]) => ({ last, first, mrn, status: 'new', text: '' });
      const pts = PTS.map(pt); pts[3].nta = ['nails']; // tapped on the one-tap button before version 92
      await s.saveDay({ id: `${B}|${DATE}`, date: DATE, building: B, sends: [], patients: pts });
      await s.saveCharts({ [B]: { chart: CHART, modified: '12/17/2026 06:10', at: Date.now() } });
    }, { B, PTS, CHART, DATE, look });
    await page.reload(); await page.waitForSelector('.pt-btn');

    // ================= A: no diabetes on the chart - symptomatic mycotic nails =================
    await startNote(0);
    ok(await page.isVisible('#details [data-fn="open"]'), 'Capture has the Fungal nails pathway button');
    const capText = await page.locator('#details .dpanel').innerText();
    ok(!/Fungal toenails/.test(capText) && /Athlete's foot/.test(capText) && await page.isVisible('#details [data-ntaown="0"][data-f="code"]'), 'the one-tap Fungal toenails button is gone; tinea pedis and "Add ICD-10 code" stay (his ruling 1)');
    await fn('open'); await page.waitForTimeout(150);
    ok(await step() === 'Step 1 of 4' && await page.locator('#details .fn-steps .skip').count() === 3, 'no DM, PVD or neuropathy on the chart: 4 steps, the bar shows 3 skipped');
    ok(/No diabetes, PVD or neuropathy on the Dx list/.test(await page.locator('#details .fn-note').first().innerText()), 'it says why they are skipped, with "Check class findings anyway"');
    ok(await verdict() === 'Not supported yet – missing: nail findings, plan' && await addOff(), 'conclusion so far: red, Add to note off');
    await fits('A step 1');
    await fn('status', 'wc'); await fn('next');
    ok(await step() === 'Step 2 of 4', 'Next goes to step 2');
    await fn('find', 'thick');
    ok(!(await lines(0)).keys.includes('toes'), 'a finding with no toe picked does nothing (it says to tap toes first)');
    await fn('toe', 'R1'); await fn('find', 'thick'); await fn('find', 'disc'); await fn('find', 'debris');
    ok((await page.locator('#fnnailsum').innerText()).trim() === 'R 1st toenail thickened, discolored, with subungual debris.', 'the toe summary is the exam sentence');
    ok(await verdict() === 'Not supported yet – missing: plan', 'mycotic finding tapped: only the plan is missing');
    await fits('A step 2');
    await fn('next');
    ok(await page.locator('#details [data-fn="sx"][data-v="walk"].fn-off').count() === 1, 'non-ambulatory: walking limitation is struck through');
    await fn('sx', 'walk');
    ok(!(await lines(0)).keys.includes('sx'), 'and a tap on it does nothing (R26.x never for non-ambulatory)');
    await fn('sx', 'pain'); await fn('painat', 'Rtoe'); await fn('painwhen', 'shoes'); await fn('painwhen', 'bed'); await fn('painwhen', 'press');
    await page.fill('#details [data-fnown="sx"]', 'Winces when footrest strap presses the toe'); await page.waitForTimeout(400);
    ok(/Findings so far support: Covered for podiatry – symptomatic mycotic nails/.test(await page.locator('#fnverdict').innerText()), 'the dock says what the findings support so far');
    await fn('back'); ok(await step() === 'Step 2 of 4', 'Back goes to the step before'); await fn('next');
    ok(await page.inputValue('#details [data-fnown="sx"]') === 'Winces when footrest strap presses the toe', 'his words stay in the step');
    await fn('next');
    ok(await step() === 'Step 4 of 4' && await addOff(), 'Plan: Add to note stays off until a plan item is tapped (his ruling 6)');
    await fits('A step 7');
    await fn('af', 'topical');
    ok(await verdict() === 'Covered for podiatry – symptomatic mycotic nails' && !(await addOff()), 'one plan tap: Covered for podiatry, Add to note on');
    await fn('care', 'ref'); await fn('care', 'foot'); await fn('care', 'notify');
    ok((await lines(0)).under.length === 0, 'nothing is sent before Add to note');
    await fn('end');
    const conc = await page.locator('#fnpath').innerText();
    ok(/Codes to add, in order/i.test(conc) && /One, whatever the number of nails/.test(conc) && conc.includes(LINES_A[0]) && conc.includes(EXAM_A), 'the conclusion: codes, units, what goes in the note and the lines that will be sent');
    await fits('A conclusion');
    await fn('add');
    let got = await lines(0);
    ok(JSON.stringify(got.under) === JSON.stringify([EXAM_A, ...LINES_A]), `Add to note: exactly the contract's lines under the patient: ${JSON.stringify(got.under)}`);
    ok(!/Capture|podiatry|Onychomycosis/.test(got.head), 'nothing of it in the note text itself');
    ok(/Added to the note/.test(await page.locator('#fnpath').innerText()), 'the conclusion says it was added');
    await fn('leave');
    ok(/On the note: B35\.1, M79\.674 – Covered for podiatry – symptomatic mycotic nails/.test(await page.locator('#fnstate').innerText()), 'back in Capture: where it stands');
    ok(/B35\.1/.test(await page.locator('[data-dkey="nta"]').innerText()), 'the Capture button shows the codes');
    ok((await page.locator('#detail-preview').innerText()).includes(LINES_A[1]) && (await page.locator('#detail-preview').innerText()).includes('(M79.674)'), '"As it will be sent" shows the lines');
    await fn('open');
    ok(await page.locator('#details .fn-verdict.big').count() === 1, 'opened again after adding: the conclusion');
    await fn('unadd');
    ok((await lines(0)).under.length === 0, '"Take it off the note": nothing is sent');
    await fn('add');
    ok((await lines(0)).under.length === 3, 'added again');
    await fn('leave');

    if (full) {
      // ================= B: type 2 DM with E11.9 and metformin - Q8, active care, the diabetes link =================
      await toList(); await startNote(1); await fn('open');
      ok(await step() === 'Step 1 of 6', 'DM on the chart: 6 steps (active care appears with the systemic path)');
      await fn('status', 'ambdev'); await fn('next');
      for (const t of ['R1', 'L1', 'L2', 'L3']) await fn('toe', t);
      await fn('find', 'thick'); await fn('find', 'disc'); await fn('next');
      await fn('sx', 'pain'); await fn('painat', 'Ltoe'); await fn('painwhen', 'shoes'); await fn('painwhen', 'walk'); await fn('next');
      ok(/Class findings/.test(await page.locator('#details .fn-h').innerText()), 'step 4: class findings');
      await fn('dp', 'R'); await fn('dp', 'L');
      ok((await page.locator('#details .fn-calc').innerText()).replace(/\s+/g, ' ').includes('B 1'), 'absent DP on both sides: one Class B');
      await fn('pt', 'R');
      ok(/Result Q8/.test((await page.locator('#details .fn-calc').innerText()).replace(/\s+/g, ' ')) && await step() === 'Step 4 of 7', 'absent PT too: Q8, and active care joins the steps');
      ok(await verdict() === 'Not supported yet – missing: plan' && /Q8 needs active care/.test(await page.locator('#fnverdict').innerText()), 'the dock: only the plan is missing; Q8 waits for active care (it never blocks)');
      await fn('tro', 'nail'); await fn('c', 'par'); await fn('mono', 'R'); await fn('mono', 'L');
      const offer = await page.locator('#details [data-fn="neuro"]').evaluateAll((els) => els.map((e) => e.dataset.v));
      ok(JSON.stringify(offer) === '["G62.9","E11.42"]', `monofilament absent, no neuropathy on the chart: the codes offered, unspecified first (${offer})`);
      ok(await page.locator('#details [data-fn="neuro"].on').count() === 0, 'none is added unless tapped');
      await fits('B step 4');
      await fn('next');
      await page.fill('#details [data-fnin="name"]', 'Dr. Test Provider');
      await fn('cred', 'NP');
      ok(/Warning:.*A57759/.test(await page.locator('#fnpath').innerText()), 'NP picked: the warning');
      await page.fill('#details [data-fnin="dpls"]', '10/02/2026'); await page.waitForTimeout(400);
      ok((await page.locator('#fnhint-dpls').innerText()).includes('76 days ago – within 6 months'), 'DPLS: 76 days ago - within 6 months');
      await fn('next'); await fn('next'); await fn('af', 'oral');
      ok(await verdict() === 'Covered for podiatry – systemic condition (Q8)', 'NP managing the diabetes: still Covered (his ruling 2)');
      await fn('back'); await fn('back');
      await page.fill('#details [data-fnin="dpls"]', '01/02/2026'); await page.waitForTimeout(400);
      ok(await verdict() === 'Covered for podiatry – symptomatic mycotic nails' && !(await addOff()), 'DPLS over 6 months: falls back to symptomatic, Add to note stays on');
      await fn('end');
      ok(/Systemic path not used: active care missing \(DPLS\/managing provider\)/.test(await page.locator('#fnpath').innerText()) && !/Q8/.test(await page.locator('#fnpath .fn-kv').innerText()), 'the amber line; no Q8 in the claim items');
      await fn('back'); await fn('back'); await fn('back');
      await page.fill('#details [data-fnin="dpls"]', '10/02/2026'); await page.waitForTimeout(400);
      await fn('cred', 'MD');
      await page.fill('#details [data-fnin="npi"]', '1234567890'); await page.waitForTimeout(400);
      await fn('next');
      ok((await page.locator('#details .fn-sum').innerText()).includes('E11.9 – Type 2 diabetes mellitus without complications'), 'step 6 shows the diabetes line of the chart');
      ok(JSON.stringify(await page.locator('#details [data-fn="z"]').evaluateAll((els) => els.map((e) => e.dataset.v))) === '["Z79.84"]' && await page.locator('#details [data-fn="z"].on').count() === 0, 'metformin on the med list: only Z79.84 offered, not put on by itself');
      let mid = await lines(1);
      await fn('link', 'unsure');
      ok(!/E11\.628/.test(await page.locator('#fndock').innerText()), 'Unsure: no E11.628');
      await fn('link', 'yes');
      ok(/E11\.628 takes the place of E11\.9/.test(await page.locator('#fnpath').innerText()) && /E11\.628/.test(await page.locator('#fndock').innerText()), 'Yes: E11.628 leads and it says E11.9 comes off');
      await fn('z', 'Z79.84'); await fits('B step 6');
      await fn('next'); await fn('care', 'ref');
      await page.fill('#details [data-fnin="last"]', '11/20/2026'); await page.waitForTimeout(400);
      ok((await page.locator('#fnhint-last').innerText()).includes('Next covered visit on or after 01/19/2027. Warning only.'), 'debrided 27 days ago: the 60-day warning');
      ok(!(await addOff()), 'the warning does not turn Add to note off');
      await fn('end'); await fits('B conclusion');
      ok(/Q8/.test(await page.locator('#fnpath .fn-kv').innerText()) && /DPLS 10\/02\/2026/.test(await page.locator('#fnpath .fn-kv').innerText()), 'the claim items: Q8, DPLS');
      await fn('add');
      got = await lines(1);
      ok(JSON.stringify(got.under) === JSON.stringify([EXAM_B, ...LINES_B]), `B: exactly the contract's lines: ${JSON.stringify(got.under)}`);
      await fn('leave');

      // ================= C: no chart - diagnosis only; then the plan taken off =================
      await toList(); await startNote(2); await fn('open');
      ok(/No chart for this patient on this phone/.test(await page.locator('#fnpath').innerText()), 'not in the chart: it says so');
      await fn('check');
      ok(await step() === 'Step 1 of 5', '"Check class findings anyway" adds step 4');
      await fn('check');
      ok(await step() === 'Step 1 of 4', 'and can be skipped again');
      await fn('status', 'amb'); await fn('next'); await fn('toeall'); await fn('find', 'thick'); await fn('find', 'disc'); await fn('next');
      ok(await page.locator('#details [data-fn="sx"][data-v="walk"].fn-off').count() === 0, 'ambulatory: walking limitation is offered');
      await fn('sx', 'none');
      ok(/not covered foot care/.test(await page.locator('#fnpath').innerText()), 'None: it says debridement is not covered on these findings');
      await fn('next'); await fn('af', 'declined'); await fn('care', 'foot');
      ok(await verdict() === 'Diagnosis only – not covered foot care' && !(await addOff()), 'amber: Diagnosis only, Add to note on');
      await fn('add');
      ok(JSON.stringify((await lines(2)).under) === JSON.stringify(['Exam add: Ext: R 1st-5th and L 1st-5th toenails thickened, discolored.', 'Capture: B35.1 Onychomycosis | Tx: Ambulatory without a device; Antifungal declined - palliative care; Footwear and skin checks', 'Capture claim: Diagnosis only – not covered foot care']), 'C: its lines');
      await fn('back'); await fn('af', 'declined'); await fn('care', 'foot');
      ok(await verdict() === 'Not supported yet – missing: plan' && await addOff(), 'plan taken off: red again');
      ok((await lines(2)).under.length === 0, 'added earlier, missing the plan now: not sent');
      await fn('leave');
      ok(/Not sent – missing: plan\./.test(await page.locator('#fnstate').innerText()), 'Capture says it is not sent and why');

      // ================= D: the old one-tap button; a neuropathy code added only when tapped =================
      await toList();
      ok(await page.locator('[data-act="send"]').count() === 1 && !(await page.locator('[data-act="send"]').isDisabled()), 'Send day is not turned off by a pathway that is not finished (rule 4)');
      await startNote(3);
      ok(/old one-tap button/.test(await page.locator('#details .dpanel').innerText()), 'a patient tapped before version 92: the old button shows, marked old');
      await tap('#details [data-nta="nails"]');
      ok(!/Fungal toenails/.test(await page.locator('#details .dpanel').innerText()), 'tapped off, it is gone');
      await fn('open'); await fn('next'); await fn('toe', 'L1'); await fn('find', 'thick'); await fn('next'); await fn('next');
      await fn('mono', 'L');
      ok((await lines(3)).keys.includes('cls') && !(await lines(3)).keys.includes('neuro'), 'monofilament only: no code added');
      await fn('neuro', 'E11.42');
      ok(await verdict() === 'Not supported yet – missing: plan' && /warning/.test(await page.locator('#fndock').innerText()), 'E11.42 tapped: the neuropathy path waits for active care (a warning, not a block)');
      await fn('next'); await fn('cred', 'DO'); await page.fill('#details [data-fnin="dpls"]', '12/1/2026'); await page.waitForTimeout(400);
      await fn('next'); await fn('next'); await fn('care', 'debr');
      ok(await verdict() === 'Covered for podiatry – neuropathy pathway', 'Covered for podiatry - neuropathy pathway');
      await fn('add');
      const d = (await lines(3)).under;
      ok(d.filter((l) => l.startsWith('Capture: ')).length === 1 && d[1].startsWith('Capture: B35.1 Onychomycosis | Tx: ') && d[1].split(' | Tx: ')[1].split('; ').includes('Type 2 diabetes mellitus with diabetic polyneuropathy (E11.42)') && d.includes('Capture replaces: E11.9 -> E11.42'), `D: one Capture line, B35.1 first, E11.42 a dash line of it and replacing E11.9: ${JSON.stringify(d)}`);
      ok(!d.some((l) => /^NTA: /.test(l)), 'the old NTA line is gone');
      // Clear on Capture takes the pathway off too, and Undo brings it back
      await fn('leave'); await tap('#details [data-dclear]');
      ok((await lines(3)).under.length === 0, 'Clear on Capture: the pathway is off');
      await page.click('#undo-btn'); await page.waitForTimeout(300);
      ok((await lines(3)).under.length === d.length, 'Undo puts it back');
    }
    ok(errors.length === 0, 'no page errors: ' + errors.join(' | '));
  } finally {
    await browser.close();
  }
}

(async () => {
  let web = null;
  if (!(await portOpen(8765))) web = spawn(process.execPath, [path.join(ROOT, 'tests/ui/serve_app.mjs')], { cwd: ROOT, stdio: 'ignore' }); // run on its own
  for (let i = 0; i < 40 && !(await portOpen(8765)); i++) await sleep(250);
  const S = await import(pathToFileURL(path.join(ROOT, 'tests/ui/calendar_seed.mjs')).href);
  try {
    await run(chromium, devices['Pixel 7'], 'Chromium (Android)', S, 'classic', 'dark', true);
    await run(chromium, devices['Pixel 7'], 'Chromium (Android)', S, 'new', 'light', true);
    let wk = '';
    try { wk = webkit.executablePath(); } catch { wk = ''; }
    if (wk && fs.existsSync(wk)) await run(webkit, devices['iPhone 13'], 'WebKit (iPhone)', S, 'new', 'dark', true);
    else console.log('WARN WebKit (the iPhone / Safari engine) is not installed on this computer, so the Fungal nails pathway was NOT tested in it here. Run "npx playwright install webkit" and this test runs it too.');
  } finally { if (web) web.kill(); }
  console.log(`1217b ui: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
