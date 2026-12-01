// Made-up patients only. APP-11-30A: the IV line in the exam and its DC date.
const n = await import('../../app/js/' + 'note.js');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

ok(same(n.ivLines({}), []) && same(n.ivLines({ iv: {} }), []) && same(n.ivLines(null), []), 'no IV line: no lines');
ok(same(n.ivLines({ iv: { line: 'PICC, right upper arm' } }), ['IV line: PICC, right upper arm']), 'the line is sent word for word');
ok(same(n.ivLines({ iv: { line: '  PICC,   right upper arm ' } }), ['IV line: PICC, right upper arm']), 'extra spaces are the only thing tidied');
ok(same(n.ivLines({ iv: { line: 'PICC, right upper arm', dc: '2026-11-27' } }), ['IV line: PICC, right upper arm', 'IV line DC: 11/27/2026']), 'with a DC date: a second line, the date as M/D/YYYY');
ok(same(n.ivLines({ iv: { dc: '2026-12-03' } }), ['IV line DC: 12/3/2026']), 'a DC date alone is sent alone');
ok(same(n.ivLines({ iv: { line: 'PICC', dc: 'soon' } }), ['IV line: PICC']), 'a DC date that is not a date is not sent');

const day = { date: '2026-11-28', building: 'Test Hall', patients: [
  { last: 'Duck', first: 'Daisy', mrn: '2001', text: 'Pt assessed up in chair.', fields: {}, exam: { Resp: 'Clear' }, iv: { line: 'PICC, right upper arm', dc: '2026-11-28' }, tapDx: ['Osteomyelitis'] },
  { last: 'Mouse', first: 'Minnie', mrn: '2002', text: 'Pt assessed at bedside.', fields: {} },
] };
const L = n.summaryLines(day);
const i = L.findIndex((x) => x.startsWith('DUCK, DAISY (2001):'));
ok(L[i] === 'DUCK, DAISY (2001): Pt assessed up in chair.', 'the note text has no IV words in it: ' + L[i]);
ok(L[i + 1] === 'Exam: Resp: Clear' && L[i + 2] === 'IV line: PICC, right upper arm' && L[i + 3] === 'IV line DC: 11/28/2026', 'the IV lines follow the exam lines under the patient');
ok(L[i + 4].startsWith('Dx:') || L[i + 4].startsWith('MOUSE'), 'then the tapped lines / the next patient: ' + L[i + 4]);
ok(!L.slice(L.findIndex((x) => x.startsWith('MOUSE'))).some((x) => x.startsWith('IV line')), 'a patient with no IV line gets none');

const p = { mrn: '2001', text: 'Seen.', fields: {} };
const h0 = n.noteHash(p);
ok(n.noteHash({ ...p, iv: {} }) === h0, 'a note with no IV line has the same fingerprint as before');
const h1 = n.noteHash({ ...p, iv: { line: 'PICC' } });
ok(h1 !== h0 && n.noteHash({ ...p, iv: { line: 'PICC', dc: '2026-11-28' } }) !== h1, 'adding the line, or its DC date, counts as a change since the last send');

// APP-11-30B: the line is tapped, so it always reads the same
ok(n.ivText({ type: 'PICC', side: 'right', site: 'upper arm' }) === 'PICC, right upper arm', 'kind, side and site tapped: "PICC, right upper arm"');
ok(n.ivText({ type: 'Port', site: 'chest' }) === 'Port, chest' && n.ivText({ type: 'Midline', side: 'left' }) === 'Midline, left' && n.ivText({ type: 'PICC' }) === 'PICC', 'only what is tapped is written');
ok(n.ivText({ side: 'right', site: 'upper arm' }) === '' && same(n.ivLines({ iv: { side: 'right', site: 'upper arm' } }), []), 'side and site with no kind: nothing is sent');
ok(n.ivText({ line: 'tunneled catheter, right chest', type: 'PICC' }) === 'tunneled catheter, right chest', 'a typed line is used as typed');
ok(same(n.ivLines({ iv: { type: 'PICC', side: 'right', site: 'upper arm', dc: '2026-11-30' } }), ['IV line: PICC, right upper arm', 'IV line DC: 11/30/2026']), 'the tapped line and its DC date as they are sent');
ok(same(n.ivCarry({ type: 'PICC', side: 'right', site: 'upper arm', from: '2026-11-20' }, '2026-11-27'), { type: 'PICC', side: 'right', site: 'upper arm' }), 'the taps are carried as taps, so the buttons are lit the next day');
ok(n.ivCarry({ type: 'PICC', side: 'right', dc: '2026-11-27' }, '2026-11-27') === null && n.ivCarry({ side: 'right' }, '2026-11-27') === null, 'a tapped line past its DC date, or one with no kind, is not carried');
const defs = await import('../../app/js/' + 'defaults.js');
ok(defs.IV_TYPES.includes('PICC') && same(defs.IV_SIDES, ['right', 'left']) && defs.IV_SITES.includes('upper arm'), 'the button lists are in defaults.js');
ok(n.ivCarry(undefined, '2026-11-27') === null && n.ivCarry({}, '2026-11-27') === null && n.ivCarry({ dc: '2026-11-27' }, '2026-11-27') === null, 'nothing to carry without a line');
ok(same(n.ivCarry({ line: 'PICC, right upper arm', from: '2026-11-20' }, '2026-11-27'), { line: 'PICC, right upper arm' }), 'a line with no DC date is carried to the next note');
ok(same(n.ivCarry({ line: 'PICC', dc: '2026-12-03' }, '2026-11-27'), { line: 'PICC', dc: '2026-12-03' }), 'a DC date still ahead is carried with the line, so the note on that day sends it');
ok(n.ivCarry({ line: 'PICC', dc: '2026-11-27' }, '2026-11-27') === null, 'DC date on the last note\'s day: that note already sent it, nothing is carried');
ok(n.ivCarry({ line: 'PICC', dc: '2026-11-25' }, '2026-11-27') === null, 'DC date before the last note: nothing is carried');
console.log(`${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
