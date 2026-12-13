// APP-12-12D (version 83): the ROS for every patient - the template's "No HA, sob, cough ..." line, positives taken out of
// it and written as "Pt complains of ...", and GI/GU and O2 choices that make a ROS choice positive. Made-up patients only.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { rosNote, rosNoteLines, rosAuto, rosAll, rosLine, rosLines, rosPositives, rosCarry, summaryLines, fullNote, toggleRosOpt, setRos, ROS_GENERIC, ROS_REMAINDER } from '../../app/js/note.js';
import { DETAILS } from '../../app/js/defaults.js';
const pt = (extra = {}) => ({ last: 'Duck', first: 'Pat', mrn: '9002', text: 'Pt assessed in bed. No complaints.', fields: {}, ...extra });
const NO = 'No HA, sob, cough, chest pain, palpitations, n/v, abdominal pain, diarrhea, hematuria, dysuria, dizziness.';

test('the button reads ROS/Exam and the list is the template line', () => {
  assert.equal(DETAILS.find((d) => d.key === 'exam').label, 'ROS/Exam');
  assert.equal(`No ${ROS_GENERIC.join(', ')}.`, NO);
  assert.equal(ROS_REMAINDER, 'Remainder of 14-point ROS is negative unless in the HPI and PMHx above');
});
test('nothing positive: nothing is written and nothing is sent', () => {
  assert.equal(rosNote(pt()), '');
  assert.deepEqual(rosNoteLines(pt()), []);
  assert.ok(!summaryLines({ date: '2026-12-12', patients: [pt()] }).some((l) => /^ROS/.test(l)));
});
test('a positive tapped in the ROS leaves the "No" list and becomes a complaint', () => {
  const p = pt(); toggleRosOpt(p, 'Gastrointestinal', 'Diarrhea');
  assert.equal(rosNote(p), 'Pt complains of diarrhea. No HA, sob, cough, chest pain, palpitations, n/v, abdominal pain, hematuria, dysuria, dizziness.');
  toggleRosOpt(p, 'Constitutional Symptoms', 'Headache'); toggleRosOpt(p, 'Respiratory', 'Productive cough');
  assert.equal(rosNote(p), 'Pt complains of headache, productive cough and diarrhea. No sob, chest pain, palpitations, n/v, abdominal pain, hematuria, dysuria, dizziness.');
});
test('n/v: one half positive leaves the other half denied', () => {
  const n = pt(); toggleRosOpt(n, 'Gastrointestinal', 'Nausea');
  assert.ok(rosNote(n).includes('Pt complains of nausea.') && rosNote(n).includes('palpitations, vomiting, abdominal pain'), rosNote(n));
  const v = pt(); toggleRosOpt(v, 'Gastrointestinal', 'Vomiting');
  assert.ok(rosNote(v).includes('palpitations, nausea, abdominal pain'), rosNote(v));
  toggleRosOpt(v, 'Gastrointestinal', 'Nausea');
  assert.ok(!/n\/v|No [^.]*nausea|No [^.]*vomiting/.test(rosNote(v)), rosNote(v));
});
test('a choice outside the template list is a complaint and the list stays whole', () => {
  const p = pt(); toggleRosOpt(p, 'Eyes', 'Itchy'); toggleRosOpt(p, 'Psychiatric', 'ADHD');
  assert.equal(rosNote(p), `Pt complains of itchy eyes and ADHD. ${NO}`);
});
test('his own words ride with the system; a bare Positive is named', () => {
  const p = pt({ ros: { Gastrointestinal: { opts: ['Diarrhea'], text: 'since Monday.' }, Musculoskeletal: { opts: [], text: 'left knee pain' }, Eyes: { opts: [], text: '' } } });
  assert.equal(rosNote(p), 'Pt complains of diarrhea (since Monday) and left knee pain. Positive: Eyes. No HA, sob, cough, chest pain, palpitations, n/v, abdominal pain, hematuria, dysuria, dizziness.');
});
test('every word of the list positive: no "No" sentence is left', () => {
  const p = pt({ ros: { 'Constitutional Symptoms': { opts: ['Headache', 'Dizziness'] }, Cardiovascular: { opts: ['Chest pain', 'Palpitations'] }, Respiratory: { opts: ['Shortness of breath', 'Productive cough'] },
    Gastrointestinal: { opts: ['Nausea', 'Vomiting', 'Abdominal pain', 'Diarrhea'] }, Genitourinary: { opts: ['Hematuria', 'Painful urination'] } } });
  assert.ok(!/\bNo\b/.test(rosNote(p)) && rosNote(p).startsWith('Pt complains of headache, dizziness, chest pain'), rosNote(p));
});
test('GI/GU and O2 flip the ROS by themselves, and flip back', () => {
  const p = pt({ gu: { gi: ['diarrhea', 'loose stooling', 'bowel incontinence'], sx: ['dysuria', 'blood in urine'] }, o2: { sob: 'reports', cough: 'dry', wheeze: 'denies' } });
  assert.deepEqual(rosAuto(p), { Gastrointestinal: ['Diarrhea'], Genitourinary: ['Painful urination', 'Hematuria'], Respiratory: ['Shortness of breath', 'Non productive cough'] });
  assert.equal(rosNote(p), 'Pt complains of shortness of breath, non productive cough, diarrhea, loose stooling, bowel incontinence, painful urination and hematuria. No HA, chest pain, palpitations, n/v, abdominal pain, dizziness.'); // version 84 added loose stooling and bowel incontinence
  assert.deepEqual(rosPositives(p), ['Respiratory', 'Gastrointestinal', 'Genitourinary']);
  assert.ok(!p.ros, 'nothing is stored: it is worked out from the other buttons');
  delete p.gu; delete p.o2;
  assert.equal(rosNote(p), '');
});
test('denied or usual-state answers do not flip it', () => {
  assert.deepEqual(rosAuto(pt({ o2: { sob: 'denies', cough: 'denies', wheeze: 'denies' }, gu: { denies: true } })), {});
  assert.deepEqual(rosAuto(pt({ gu: { sx: ['urinary incontinence'], noNew: true } })), {}, '"no new urinary complications" keeps incontinence out of the complaints');
  assert.deepEqual(rosAuto(pt({ gu: { sx: ['urinary incontinence'] } })), { Genitourinary: ['Urinary Incontinence'] });
});
test('a tapped choice and a flipped one in the same system are one list; Neg takes off only what was tapped here', () => {
  const p = pt({ gu: { gi: ['nausea'] } }); toggleRosOpt(p, 'Gastrointestinal', 'Bloating');
  assert.deepEqual(rosAll(p).Gastrointestinal.opts, ['Nausea', 'Bloating']);
  assert.deepEqual(rosAll(p).Gastrointestinal.auto, ['Nausea']);
  setRos(p, 'Gastrointestinal', false);
  assert.deepEqual(rosAll(p).Gastrointestinal.opts, ['Nausea']);
  assert.equal(rosCarry(p.ros, '2026-12-12'), null, 'a flipped choice is not carried to the next visit');
});
test('the line goes out under the patient, before the eCW block, and never into the note text', () => {
  const p = pt({ gu: { gi: ['diarrhea'] }, where: 'GH' });
  const out = summaryLines({ date: '2026-12-12', patients: [p] });
  const at = out.findIndex((l) => l.startsWith('ROS note: '));
  assert.ok(at > 0 && out[at] === 'ROS note: Pt complains of diarrhea. No HA, sob, cough, chest pain, palpitations, n/v, abdominal pain, hematuria, dysuria, dizziness.', out.join('\n'));
  assert.ok(!/14-point|ROS note/.test(fullNote(p)));
  assert.equal(rosLine(p, 'Gastrointestinal'), 'Gastrointestinal: Positive – Diarrhea', 'the eCW line shows the flipped choice too');
});
