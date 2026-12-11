// ===== APP-11-28A: the demo. Loaded only by demo.html, before the app. Made-up patients only. =====
// His request: "make a version of the bedside app that can be used as a demo" - for other providers, everything working
// with fake data, and it does not have to connect to the internet.
//   - The demo keeps its own storage ("bedside-demo"), so it never reads or changes the real app's patients or settings.
//   - No request ever leaves the phone: every call the app would make to the computer is answered here, from the made-up
//     data below (the charts, the roster, and a receipt for Send).
//   - "Start over" erases the demo's storage and loads the made-up day again.
(() => {
  self.BEDSIDE_DEMO = true;

  const P = (last, first, mrn, room, dx, meds) => ({ last, first, mrn, room, dx, meds });
  const M = (name, text) => ({ name, text: `${name} – ${text}` });
  const MAPLE = [
    P('Mouse', 'Mickey', '7961', '1 101 - A', ['Aftercare following joint replacement surgery (Z47.1)', 'Essential (primary) hypertension (I10)', 'Type 2 diabetes mellitus without complications (E11.9)', 'Muscle weakness (generalized) (M62.81)'],
      [M('Lisinopril Oral Tablet 10 MG', 'Give 1 tablet by mouth one time a day for HTN'), M('Metformin HCl Oral Tablet 500 MG', 'Give 1 tablet by mouth two times a day for DM'), M('Acetaminophen Tablet 325 MG', 'Give 2 tablets by mouth every 6 hours as needed for pain')]),
    P('Mouse', 'Minnie', '7962', '1 102 - A', ['Pneumonia, unspecified organism (J18.9)', 'Chronic obstructive pulmonary disease, unspecified (J44.9)', 'Dysphagia, oropharyngeal phase (R13.12)'],
      [M('Cefpodoxime Proxetil Oral Tablet 200 MG', 'Give 1 tablet by mouth two times a day for PNA for 7 Days'), M('Ipratropium-Albuterol Solution 0.5-2.5 (3) MG/3ML', '3 ml inhale orally every 6 hours as needed for wheezing'), M('Guaifenesin ER Tablet 600 MG', 'Give 1 tablet by mouth two times a day for congestion')]),
    P('Duck', 'Donald', '1111', '1 103 - B', ['Unspecified atrial fibrillation (I48.91)', 'Heart failure, unspecified (I50.9)', 'Chronic kidney disease, stage 3 unspecified (N18.30)'],
      [M('Apixaban Oral Tablet 5 MG', 'Give 1 tablet by mouth two times a day for AFIB'), M('Metoprolol Tartrate Oral Tablet 25 MG', 'Give 1 tablet by mouth two times a day for AFIB'), M('Furosemide Oral Tablet 40 MG', 'Give 1 tablet by mouth one time a day for edema')]),
    P('Duck', 'Daisy', '1112', '1 104 - A', ['Displaced intertrochanteric fracture of right femur, subsequent encounter (S72.141D)', 'Age-related osteoporosis without current pathological fracture (M81.0)', 'Constipation, unspecified (K59.00)'],
      [M('Oxycodone HCl Oral Tablet 5 MG', 'Give 1 tablet by mouth every 6 hours as needed for pain 6-10'), M('Senna Plus Oral Tablet 8.6-50 MG', 'Give 1 tablet by mouth two times a day for constipation'), M('Cholecalciferol Tablet 1000 UNIT', 'Give 1 tablet by mouth one time a day for supplement')]),
    P('Dog', 'Pluto', '7963', '2 201 - A', ['Cerebral infarction, unspecified (I63.9)', 'Hemiplegia following cerebral infarction affecting right dominant side (I69.351)', 'Hyperlipidemia, unspecified (E78.5)'],
      [M('Aspirin EC Tablet Delayed Release 81 MG', 'Give 1 tablet by mouth one time a day for CVA'), M('Atorvastatin Calcium Oral Tablet 40 MG', 'Give 1 tablet by mouth at bedtime for HLD'), M('Amlodipine Besylate Tablet 5 MG', 'Give 1 tablet by mouth one time a day for HTN')]),
    P('Goof', 'Goofy', '7964', '2 202 - B', ['Urinary tract infection, site not specified (N39.0)', 'Benign prostatic hyperplasia without lower urinary tract symptoms (N40.0)', 'Unspecified dementia without behavioral disturbance (F03.90)'],
      [M('Cephalexin Oral Capsule 500 MG', 'Give 1 capsule by mouth two times a day for UTI for 5 Days'), M('Tamsulosin HCl Capsule 0.4 MG', 'Give 1 capsule by mouth at bedtime for BPH'), M('Memantine HCl Tablet 10 MG', 'Give 1 tablet by mouth two times a day for dementia')]),
    P('Flintstone', 'Fred', '1001', '2 203 - A', ['Cellulitis of left lower limb (L03.116)', 'Type 2 diabetes mellitus with hyperglycemia (E11.65)', 'Morbid (severe) obesity due to excess calories (E66.01)'],
      [M('Doxycycline Hyclate Tablet 100 MG', 'Give 1 tablet by mouth two times a day for cellulitis for 10 Days'), M('Insulin Glargine Solution 100 UNIT/ML', 'Inject 20 units subcutaneously at bedtime for DM'), M('Insulin Lispro Solution 100 UNIT/ML', 'Inject per sliding scale before meals for DM')]),
    P('Rubble', 'Barney', '1002', '2 204 - A', ['Chronic obstructive pulmonary disease with (acute) exacerbation (J44.1)', 'Dependence on supplemental oxygen (Z99.81)', 'Anxiety disorder, unspecified (F41.9)'],
      [M('Prednisone Tablet 20 MG', 'Give 2 tablets by mouth one time a day for COPD for 5 Days'), M('Budesonide-Formoterol Inhalation Aerosol 160-4.5 MCG/ACT', '2 puffs inhale orally two times a day for COPD'), M('Buspirone HCl Tablet 5 MG', 'Give 1 tablet by mouth two times a day for anxiety')]),
  ];
  const CEDAR = [
    P('Jetson', 'George', '2001', 'East 12 - A', ['Encounter for other orthopedic aftercare (Z47.89)', 'Essential (primary) hypertension (I10)'], [M('Losartan Potassium Tablet 50 MG', 'Give 1 tablet by mouth one time a day for HTN'), M('Acetaminophen Tablet 500 MG', 'Give 2 tablets by mouth three times a day for pain')]),
    P('Jetson', 'Jane', '2002', 'East 14 - B', ['Acute kidney failure, unspecified (N17.9)', 'Hypothyroidism, unspecified (E03.9)'], [M('Levothyroxine Sodium Tablet 75 MCG', 'Give 1 tablet by mouth one time a day for hypothyroidism')]),
    P('Slate', 'Sam', '2003', 'West 3 - A', ['Sepsis, unspecified organism (A41.9)', 'Pressure ulcer of sacral region, stage 3 (L89.153)'], [M('Ertapenem Sodium Solution 1 GM', 'Use 1 gram intravenously one time a day for infection for 7 Days'), M('Zinc Sulfate Capsule 220 MG', 'Give 1 capsule by mouth one time a day for wound healing')]),
  ];
  const pt = (p, text = '', status = 'new') => ({ last: p.last, first: p.first, mrn: p.mrn, room: p.room, status, text });
  const NOTE_A = 'Pt assessed at the bedside. Denies HA\'s, dizziness or chest pain. Pt has a good appetite and is drinking fluids throughout the day. Pt denies acute pain at this time. Pt denies any complications with bowel or bladder. Pt tolerating therapy and medications well.';
  const NOTE_B = 'Pt assessed at the bedside. Reports a productive cough, improving. Denies shortness of breath at rest.';
  self.BEDSIDE_DEMO_DATA = {
    url: 'https://demo.invalid/',
    provider: 'Demo Provider, NP',
    buildings: [
      { name: 'Maple Grove Rehab',
        // six on today's list (two already started); the roster holds all eight, so "Load this roster" adds two
        today: [pt(MAPLE[0], NOTE_A, 'done'), pt(MAPLE[1], NOTE_B), pt(MAPLE[2]), pt(MAPLE[3]), pt(MAPLE[4]), pt(MAPLE[5])],
        yesterday: MAPLE.slice(0, 6).map((p, i) => pt(p, i < 4 ? NOTE_A : '', i < 4 ? 'done' : 'new')) },
      { name: 'Cedar Point Care', today: [], yesterday: [] },
    ],
  };
  const LISTS = { 'maple grove rehab': MAPLE, 'cedar point care': CEDAR };
  const made = () => new Date().toLocaleString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }).replace(',', '');
  const short = () => new Date().toLocaleDateString('en-US', { month: 'numeric', day: 'numeric', year: 'numeric' });

  // APP-12-01E: the demo's medications by class, as Note Updater version 97 sends them (made-up; filed by the reason on the order)
  const DEMO_CLASS = [['Antibiotics', /for (?:UTI|cellulitis|infection|PNA)\b/i], ['Hypertension', /for HTN\b/i], ['Atrial fibrillation', /for AFIB\b/i], ['Edema', /for edema\b/i], ['Diabetes', /for DM\b/i],
    ['COPD / asthma / respiratory failure', /for (?:COPD|wheezing)\b/i], ['Pain', /for pain\b/i], ['Constipation', /for constipation\b/i]];
  const demoClasses = (meds) => {
    const by = {};
    for (const m of meds) { const c = (DEMO_CLASS.find(([, re]) => re.test(m.text)) || ['Other'])[0]; (by[c] ||= []).push({ name: m.name, short: m.name.split(' ')[0], by: c === 'Other' ? '' : 'reason' }); }
    return [...DEMO_CLASS.map(([n]) => n), 'Other'].filter((n) => by[n]).map((n) => ({ name: n, meds: by[n] }));
  };
  function chartFor(name) {
    const list = LISTS[name.toLowerCase()];
    if (!list) return { ok: true, found: false, why: 'This is the demo: only the two demo buildings have a chart. In the real app the chart comes from your own notes.' };
    return { ok: true, found: true, modified: made(), chart: { kind: 'phone-chart', format: 1, building: name, made: made(), updater: 'demo', days: 30, problems: [],
      patients: list.map((p) => ({ mrn: p.mrn, name: `${p.last}, ${p.first}`.toUpperCase(), note: short(), note_file: `${p.last.toUpperCase()}, ${p.first.toUpperCase()} PN demo.docx`,
        dx: p.dx, dx_from: `note ${short()}`, meds: p.meds, meds_from: `note ${short()}`, classes: demoClasses(p.meds) })) } };
  }
  function rosterFor(name, date) {
    const list = LISTS[name.toLowerCase()];
    if (!list) return { ok: true, found: false, why: 'This is the demo: only the two demo buildings have a roster. In the real app you save the PCC download in a folder on your computer.' };
    const [y, m, d] = date.split('-');
    const text = ['Date: demo', `${name}`, 'Name Location Birth Date Admission Date Number',
      ...list.map((p, i) => `${p.last.toUpperCase()}, ${p.first.toUpperCase()} (${p.mrn}) ${p.room} ${(i % 12) + 1}/${(i * 3) % 27 + 1}/19${40 + i} ${Number(m)}/1/${y} ${p.mrn}`),
      `${list.length} resident(s)`].join('\n');
    return { ok: true, found: true, file: `Roster demo ${m}_${d}_${y.slice(2)}.txt`, modified: made(), bytes: text.length, others: [], data: btoa(text) };
  }

  const realFetch = self.fetch.bind(self);
  self.fetch = async (input, opts = {}) => {
    const url = new URL(String(input?.url || input), location.href);
    if (url.hostname === 'clinicaltables.nlm.nih.gov') { // APP-12-10A: the demo sends nothing anywhere, so it answers the ICD-10 name look-up itself, from a few codes
      const few = { 'E03.9': 'Hypothyroidism, unspecified', I10: 'Essential (primary) hypertension', 'L85.3': 'Xerosis cutis', 'N39.0': 'Urinary tract infection, site not specified', 'E11.9': 'Type 2 diabetes mellitus without complications', 'B35.1': 'Tinea unguium' };
      const t = String(url.searchParams.get('terms') || '').toUpperCase();
      const rows = few[t] ? [[t, few[t]]] : [];
      return new Response(JSON.stringify([rows.length, rows.map((r) => r[0]), null, rows]), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }
    if (!url.pathname.includes('/api/')) return realFetch(input, opts);        // the app's own files only
    await new Promise((r) => setTimeout(r, 350));                                 // a moment, like a real answer
    const what = url.pathname.split('/api/')[1];
    let body = { ok: true };
    if (what === 'chart') body = chartFor(url.searchParams.get('building') || '');
    else if (what === 'roster') body = rosterFor(url.searchParams.get('building') || '', url.searchParams.get('date') || '');
    else if (what === 'mobile') { // APP-12-11A: the Mobile building's copy - kept in this page only
      if ((opts?.method || 'GET') === 'POST') { try { window.__mobileCopy = JSON.parse(opts.body || '{}').data; } catch { /* not JSON */ } body = { ok: true, folder: '(demo)' }; }
      else body = window.__mobileCopy ? { found: true, saved: 'demo', data: window.__mobileCopy } : { found: false };
    }
    else if (what === 'status') body = { ok: true, version: 'demo', notesFolder: '(demo)', folderThere: true, writable: true };
    else if (what === 'send') {
      let sent = {};
      try { sent = JSON.parse(opts.body || '{}'); } catch { /* not JSON */ }
      body = { ok: true, file: sent.filename || 'Daily notes (demo).docx',
        receiptText: ['DEMO - nothing left this phone.', 'In the real app this file is saved on your computer, in the building\'s Daily folder,',
          'and the notes program builds each patient\'s progress note from it.'].join('\n') };
    }
    return new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };

  // "Start over": the flag is read here, before the app opens its storage, so the erase comes first.
  try {
    if (sessionStorage.getItem('demo-reset')) {
      sessionStorage.removeItem('demo-reset');
      sessionStorage.removeItem('date');
      indexedDB.deleteDatabase('bedside-demo');
    }
  } catch { /* private mode */ }

  document.addEventListener('DOMContentLoaded', () => {
    const bar = document.createElement('div');
    bar.id = 'demo-bar';
    bar.style.cssText = 'position:sticky;top:0;z-index:50;display:flex;gap:8px;align-items:center;padding:6px 10px;background:#7a4a00;color:#fff;font:600 13px system-ui,sans-serif';
    bar.innerHTML = '<span style="flex:1">DEMO &middot; made-up patients &middot; nothing is sent anywhere</span><button id="demo-reset" style="min-height:32px;padding:2px 10px;border:1px solid #fff;border-radius:8px;background:transparent;color:#fff;font:inherit">Start over</button>';
    document.body.prepend(bar);
    const btn = bar.querySelector('#demo-reset');
    let armed = 0;
    btn.addEventListener('click', () => {
      if (Date.now() - armed < 4000) {
        try { sessionStorage.setItem('demo-reset', '1'); } catch { /* private mode */ }
        location.reload();
        return;
      }
      armed = Date.now();
      btn.textContent = 'Tap again to erase and start over';
      setTimeout(() => { btn.textContent = 'Start over'; }, 4000);
    });
  });
})();
