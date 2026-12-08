// Made-up patients only. APP-12-01E: the DC button, the new pain places, medications by class and "Continue <names>".
const n = await import('../../app/js/' + 'note.js');
const d = await import('../../app/js/' + 'defaults.js');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
for (const s of ['wrist', 'elbow', 'buttocks']) ok(d.PAIN_SITES.includes(s), `pain place "${s}" is in the list`);
ok(d.PAIN_SIDES.length >= 2, 'the sides are still there for wrist and elbow: ' + d.PAIN_SIDES.join(', '));
const keys = d.DETAILS.map((x) => x.key);
ok(keys.indexOf('dc') === keys.indexOf('meds') + 1, 'the DC button comes right after Meds');
// DC
ok(JSON.stringify(n.dcLines({ dc: { on: 'today' } })) === '["Discharge: yes"]' && n.dcLines({}).length === 0 && n.dcLines({ dc: {} }).length === 0, 'DC set -> the line "Discharge: yes"; not set -> nothing');
const base = { last: 'Mouse', first: 'Mickey', mrn: '9001', text: 'Pt assessed in bed. Pain 2/10 in the back. Pt denies constipation.', fields: {}, pain: 2 };
const sumOn = n.summaryLines({ date: '2026-12-01', building: 'Test Hall', patients: [{ ...base, dc: { on: 'today' } }] }, {}).join('\n');
const sumOff = n.summaryLines({ date: '2026-12-01', building: 'Test Hall', patients: [{ ...base }] }, {}).join('\n');
ok(/^Discharge: yes$/m.test(sumOn) && !/Discharge/.test(sumOff), 'the daily summary carries "Discharge: yes" under the patient only when DC is set');
ok(n.dcLines({ dc: { on: '1' } }).length === 1 && n.dcLines({ dc: { on: 'week' } }).length === 0, 'a version 40 tap still reads as today; "this week" sends no line');
// classes
const entry = { classes: [
  { name: 'Hypertension', meds: [{ name: 'Metoprolol Tartrate Oral Tablet 25 MG', short: 'Metoprolol Tartrate', by: 'reason' }, { name: 'Lisinopril Oral Tablet 10 MG', short: 'Lisinopril', by: 'drug' }] },
  { name: 'Pain', meds: [{ name: 'Oxycodone HCl Oral Tablet 5 MG', short: 'Oxycodone HCl', by: 'kind' }, { name: 'Acetaminophen Oral Tablet 325 MG', short: 'Acetaminophen', by: 'kind' }, { name: 'Acetaminophen Oral Tablet 500 MG', short: 'Acetaminophen', by: 'kind' }] },
  { name: 'Empty', meds: [] }, { name: '', meds: [{ name: 'x' }] }] };
const cl = n.chartClasses(entry);
ok(cl.length === 2 && cl[0].name === 'Hypertension' && cl[1].meds.length === 3, 'the classes are read in the computer\'s order; empty ones are left out');
ok(n.chartClasses({}).length === 0 && n.chartClasses(null).length === 0, 'a chart made before version 97 has no classes (no error)');
ok(JSON.stringify(n.contNames(cl[1])) === '["oxycodone hcl","acetaminophen"]', 'Continue takes every name of the class, each once: ' + JSON.stringify(n.contNames(cl[1])));
// sentences
ok(n.contSentence({ cont: [{ cls: 'Pain', names: ['oxycodone hcl', 'acetaminophen'] }] }) === 'Continue oxycodone hcl, acetaminophen.', 'Pain: "Continue <names>."');
ok(n.contSentence({ cont: [{ cls: 'Hypertension', names: ['metoprolol tartrate', 'lisinopril'] }] }) === 'Continue metoprolol tartrate, lisinopril for hypertension.', 'a diagnosis class: "Continue <names> for <class>."');
ok(n.contSentence({ cont: [{ cls: 'Other', names: ['a'] }, { cls: 'Antibiotics', names: ['b'] }, { cls: 'Heart failure/Edema', names: ['c'] }] }) === 'Continue a. Continue b. Continue c.', 'Other, Antibiotics and two-name classes get no "for"');
ok(n.contSentence({}) === '' && n.contSentence({ cont: [{ cls: 'Pain', names: [] }] }) === '', 'nothing tapped -> nothing written');
const p = { ...base, cont: [{ cls: 'Pain', names: ['oxycodone hcl'] }, { cls: 'Hypertension', names: ['lisinopril'] }] };
ok(n.fullNote(p) === 'Pt assessed in bed. Pain 2/10 in the back. Continue oxycodone hcl. Continue lisinopril for hypertension. Pt denies constipation.', 'the Continue sentences follow the pain sentence: ' + n.fullNote(p));
const noPain = { text: 'Pt assessed in bed.', fields: {}, cont: [{ cls: 'Pain', names: ['oxycodone hcl'] }] };
ok(n.fullNote(noPain) === 'Pt assessed in bed. Continue oxycodone hcl.', 'with no pain sentence in the note they go at the end: ' + n.fullNote(noPain));
ok(n.fullNote({ ...p, cont: null }) === base.text, 'without Continue taps the note is as before (this is what is carried to the next day)');
console.log(`${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
