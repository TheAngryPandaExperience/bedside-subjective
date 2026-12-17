// APP-12-16A (version 90): made-up calendar history for the month-grid tests and pictures. Made-up patients only: water
// birds, MRNs from 8000 - the same December 2026 as the approved calendar mock-ups (26 building-days, 12/1 to 12/15, today
// 12/16, Arizona time). Not a test by itself (tests/run-all.mjs runs only the .cjs files here).

// MRN -> [LAST, FIRST]
const NAMES = {
  8000: ['DUCK', 'ELLA'], 8001: ['DRAKE', 'NED'], 8002: ['MALLARD', 'EL'], 8003: ['TEAL', 'GRETA'], 8004: ['WIGEON', 'AL'],
  8005: ['GOOSE', 'GUS'], 8006: ['SWAN', 'LILY'], 8007: ['HERON', 'HAL'], 8008: ['EIDER', 'EDNA'], 8009: ['SCAUP', 'SAM'],
  8010: ['COOT', 'CORA'], 8011: ['GREBE', 'GIL'], 8012: ['LOON', 'LOU'], 8013: ['PELICAN', 'PAT'], 8014: ['GADWALL', 'GAIL'],
  8020: ['SHOVELER', 'SY'], 8021: ['BUFFLEHEAD', 'BO'], 8022: ['CANVASBACK', 'CY'], 8023: ['MERGANSER', 'MO'], 8024: ['REDHEAD', 'RITA'],
  8025: ['GOLDENEYE', 'GOLDIE'], 8026: ['SMEW', 'SKIP'], 8027: ['GARGANEY', 'GIA'], 8028: ['WOOD', 'WILLA'], 8029: ['MUSCOVY', 'MAX'],
  8030: ['PUDDLE', 'PIP'], 8031: ['DABBLER', 'DOT'], 8032: ['PLOVER', 'PEG'], 8033: ['CRANE', 'CAL'], 8034: ['EGRET', 'EVE'], 8035: ['IBIS', 'IKE'],
  8040: ['SANDPIPER', 'SUE'], 8041: ['KILLDEER', 'KIT'], 8042: ['AVOCET', 'AVA'], 8043: ['STILT', 'STU'], 8044: ['CURLEW', 'CURT'],
  8045: ['WILLET', 'WALT'], 8046: ['DUNLIN', 'DEE'], 8047: ['GODWIT', 'GORDY'], 8048: ['TURNSTONE', 'TESS'], 8049: ['SANDERLING', 'SID'],
  8050: ['PHALAROPE', 'FRANCINE'], 8051: ['YELLOWLEGS', 'YUL'], 8052: ['SNIPE', 'SNOOKY'], 8053: ['RAIL', 'RAY'], 8054: ['SORA', 'SARA'],
  8060: ['OSPREY', 'OLLIE'], 8061: ['KINGFISHER', 'KAY'], 8062: ['DIPPER', 'DAN'], 8063: ['CORMORANT', 'CLEO'], 8064: ['ANHINGA', 'ANN'],
  8065: ['BITTERN', 'BEN'], 8066: ['GALLINULE', 'GALE'], 8067: ['MOORHEN', 'MOE'], 8068: ['JACANA', 'JO'], 8069: ['LIMPKIN', 'LEN'],
  8080: ['GULL', 'GILBERT'], 8081: ['TERN', 'TERRY'], 8082: ['SKIMMER', 'SKYE'], 8083: ['PUFFIN', 'PAM'], 8084: ['GANNET', 'GENE'],
  8085: ['PETREL', 'PETE'], 8086: ['AUK', 'AUGIE'],
};
export const BUILDINGS = ['Wellsprings', 'Springdale', 'Desert Blossom', 'Show Low', 'Lakeside'];
const B = { W: 'Wellsprings', S: 'Springdale', D: 'Desert Blossom', SL: 'Show Low', L: 'Lakeside' };
// [date, building, clock in, clock out ('' = never clocked out), shared ('' = not shared), seen in list order (MRN or MRN:KIND), on the list with no note]
const RAW = [
  ['2026-12-01', 'W', '08:10', '09:40', '2026-12-01 09:52', '8002 8003 8005 8006 8007:MN 8009 8010 8012'],
  ['2026-12-01', 'D', '10:15', '11:30', '2026-12-01 11:41', '8040 8041 8043 8044 8046 8048'],
  ['2026-12-02', 'S', '09:00', '10:40', '2026-12-02 10:55', '8020 8021 8022 8023 8024 8025 8026 8027:MN 8028 8029'],
  ['2026-12-02', 'D', '11:10', '12:05', '2026-12-02 12:20', '8042 8045 8047 8049 8050'],
  ['2026-12-03', 'SL', '09:30', '11:00', '2026-12-03 11:08', '8060 8061 8062 8063 8064:MN 8065 8066'],
  ['2026-12-03', 'L', '11:45', '12:50', '2026-12-03 13:02', '8080 8081 8082 8083 8084'],
  ['2026-12-04', 'W', '07:50', '09:20', '2026-12-04 09:31', '8002 8003 8004 8005 8006 8008 8011 8013 8014'],
  ['2026-12-04', 'S', '09:45', '11:00', '2026-12-04 11:12', '8020 8021 8023 8024 8030:HP 8031 8032'],
  ['2026-12-04', 'D', '11:30', '12:10', '2026-12-04 12:18', '8040 8041 8051:MN 8053'],
  ['2026-12-07', 'D', '08:30', '10:25', '2026-12-07 10:33', '8040 8041 8042 8043:DC 8044 8045 8046 8047 8048 8049 8050'],
  ['2026-12-07', 'W', '11:00', '12:00', '2026-12-07 12:09', '8005 8006 8007 8009 8010 8012'],
  ['2026-12-08', 'S', '08:00', '10:00', '2026-12-08 10:14', '8020 8021 8022 8023 8024 8025 8026 8027 8028 8029 8033:MN 8034:MN'],
  ['2026-12-09', 'D', '08:00', '09:50', '', '8040 8041 8042 8044 8045 8054:MN 8047 8049', '8050 8051'],
  ['2026-12-09', 'W', '14:20', '16:20', '2026-12-09 16:31', '8002 8003 8004 8005 8006 8007 8008 8009 8010 8011 8012'],
  ['2026-12-09', 'S', '16:10', '', '', '8020 8021 8022 8025 8026 8028'],
  ['2026-12-10', 'SL', '09:15', '11:05', '2026-12-10 11:15', '8060 8061 8062 8063 8064 8065 8066 8067 8068'],
  ['2026-12-10', 'L', '11:50', '12:30', '2026-12-10 12:41', '8080 8082 8085 8086'],
  ['2026-12-11', 'W', '08:05', '09:15', '2026-12-11 09:24', '8002 8003 8004 8006 8008 8011 8013'],
  ['2026-12-11', 'D', '09:50', '10:50', '2026-12-11 11:03', '8040 8042 8044 8045 8047 8052:DC'],
  ['2026-12-12', 'W', '15:30', '16:00', '2026-12-12 16:05', '8000:MN 8001:MN 8002 8003 8004'],
  ['2026-12-12', 'S', '16:20', '17:40', '', '8020 8035:MN 8021 8031:HP 8022 8023 8024 8025 8026'],
  ['2026-12-14', 'S', '08:15', '09:35', '2026-12-14 09:47', '8020 8022 8024 8027 8029 8032 8033 8034'],
  ['2026-12-14', 'D', '10:05', '10:55', '2026-12-14 11:02', '8040 8045 8048 8049 8053'],
  ['2026-12-14', 'W', '11:30', '12:00', '2026-12-14 12:06', '8005 8007 8014'],
  ['2026-12-15', 'W', '08:00', '09:50', '2026-12-15 10:01', '8000 8001 8002 8003 8004 8005 8006 8009 8010 8012'],
  ['2026-12-15', 'D', '10:30', '11:15', '', '8042 8044 8046 8047'],
];
export const TODAY = '2026-12-16';
/** 10:30 AM in Arizona on 12/16/2026 (UTC-7, no daylight saving). */
export const NOW = Date.parse('2026-12-16T10:30:00-07:00');
const az = (date, hm) => Date.parse(`${date}T${hm}:00-07:00`);
const NOTE = 'Pt seen at the bedside, resting comfortably.'; // made-up note text

/**
 * The days (as the phone keeps them), the time clock and some version 78 entries (names only, November).
 * Every day was sent with Send day at 8 PM that evening, so with "Delete a day 7 days after it is sent" the days up to 12/8
 * leave the phone when the app opens on 12/16 and stay only in the calendar's log; 12/9 on are still on the phone.
 * options: today - a day in progress today (Wellsprings, clocked in, one patient with no note yet);
 *          changedShare - 12/14 Wellsprings was shared with an end time of 11:55, and its clock now says 12:00.
 */
export function calendarSeed({ today = false, changedShare = false } = {}) {
  const days = []; const clock = {};
  for (const [date, b, tin, tout, shared, seen, noNote = ''] of RAW) {
    const building = B[b];
    const patients = seen.split(/\s+/).map((tok) => {
      const [mrn, kind] = tok.split(':');
      const [last, first] = NAMES[mrn];
      return { last, first, mrn, status: 'done', text: NOTE, ...(kind ? { ntype: kind } : {}) };
    });
    for (const mrn of noNote.split(/\s+/).filter(Boolean)) patients.push({ last: NAMES[mrn][0], first: NAMES[mrn][1], mrn, status: 'new', text: '' });
    const d = { date, building, patients, sendAt: az(date, '20:00') };
    if (shared) {
      const [sd, st] = shared.split(' ');
      d.vtSent = az(sd, st);
      d.vtSentTimes = [{ in: tin, out: changedShare && date === '2026-12-14' && b === 'W' ? '11:55' : tout }];
    }
    days.push(d);
    clock[`${date}|${building}`] = [{ in: tin, out: tout }];
  }
  if (today) {
    days.push({ date: TODAY, building: 'Wellsprings', sendAt: 0, patients: [
      { last: 'DUCK', first: 'ELLA', mrn: '8000', status: 'done', text: NOTE },
      { last: 'DRAKE', first: 'NED', mrn: '8001', status: 'done', text: NOTE },
      { last: 'MALLARD', first: 'EL', mrn: '8002', status: 'new', text: '' }] });
    clock[`${TODAY}|Wellsprings`] = [{ in: '08:00', out: '' }];
  }
  // version 78 kept only [last, first, mrn]: two November days, so the old entries are tested and shown
  const oldLog = {
    Wellsprings: { '2026-11-24': [['DUCK', 'ELLA', '8000'], ['MALLARD', 'EL', '8002'], ['TEAL', 'GRETA', '8003']] },
    Springdale: { '2026-11-25': [['SHOVELER', 'SY', '8020'], ['BUFFLEHEAD', 'BO', '8021']] },
  };
  return { buildings: BUILDINGS, days, clock, oldLog };
}

/** Puts the made-up history into the page's own storage (the app's store.js and note.js), then the page is reloaded. */
export async function seedPage(page, seed, settings = {}) {
  await page.evaluate(async ({ seed, settings }) => {
    const S = await import('./js/store.js');
    const N = await import('./js/note.js');
    const s = await S.getSettings();
    await S.saveSettings({ ...s, buildings: seed.buildings, currentBuilding: seed.buildings[0], retentionDays: 7, ...settings });
    for (const d0 of seed.days) {
      const d = { id: `${d0.building}|${d0.date}`, date: d0.date, building: d0.building, patients: d0.patients, sends: [] };
      if (d0.vtSent) { d.vtSent = d0.vtSent; d.vtSentTimes = d0.vtSentTimes; }
      if (d0.sendAt) d.sends = [N.nextSend(d, d0.sendAt)];
      if (d0.sendAt) d.autoClock = 1;
      await S.saveDay(d);
    }
    const clock = await S.getClock();
    await S.saveClock({ ...clock, ...seed.clock });
    const log = await S.getVisitLog();
    for (const [b, dates] of Object.entries(seed.oldLog)) log[b] = { ...(log[b] || {}), ...dates };
    await S.saveVisitLog(log);
  }, { seed, settings });
}

/** The page's clock is put at 12/16/2026 10:30 AM Arizona time, and runs on from there (Arizona = America/Phoenix). */
export function fixedClockScript(target = NOW) {
  return `(() => { const R = Date; const shift = ${target} - R.now();
    class D extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + shift); } static now() { return R.now() + shift; } }
    globalThis.Date = D; })();`;
}
