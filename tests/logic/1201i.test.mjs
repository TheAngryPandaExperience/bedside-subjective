// Made-up patients only. APP-12-01I: where the Continue sentences go in the note.
const n = await import('../../app/js/' + 'note.js');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
const T = "Pt assessed at the bedside. Denies HA's, dizziness or chest pain. Pt has a good appetite. Pain 2/10 in the back. Pt denies constipation.";
const bp = { cls: 'Hypertension', names: ['lisinopril', 'amlodipine'] }, pain = { cls: 'Pain', names: ['oxycodone'] }, dm = { cls: 'Diabetes', names: ['metformin'] };
const N = (cont, text = T) => n.fullNote({ text, fields: {}, pain: 2, cont });
ok(N([bp]) === T.replace("chest pain.", "chest pain. Continue lisinopril, amlodipine for hypertension."), 'the BP medications follow "Denies HA\'s, dizziness or chest pain."');
ok(N([pain]) === T.replace("in the back.", "in the back. Continue oxycodone."), 'the pain medications follow the pain sentence');
ok(N([pain, bp, dm]) === T.replace("chest pain.", "chest pain. Continue lisinopril, amlodipine for hypertension.").replace("in the back.", "in the back. Continue oxycodone. Continue metformin for diabetes."), 'both at once, each in its place; other classes stay after the pain sentence');
for (const s of ['Pt denies chest pain.', 'No dizziness or headaches reported.', 'Denies headache, dizziness and chest pain.'])
  ok(N([bp], `Pt assessed in bed. ${s} Pain 2/10.`) === `Pt assessed in bed. ${s} Continue lisinopril, amlodipine for hypertension. Pain 2/10.`, `also after: "${s}"`);
ok(N([bp], 'Pt assessed in bed. Pain 2/10. Pt denies constipation.') === 'Pt assessed in bed. Pain 2/10. Continue lisinopril, amlodipine for hypertension. Pt denies constipation.', 'no such sentence in the note: with the other Continue sentences, after the pain sentence');
ok(N([bp], 'Pt assessed in bed. Reports chest pain with exertion.') === 'Pt assessed in bed. Reports chest pain with exertion. Pain 2/10. Continue lisinopril, amlodipine for hypertension.', 'a sentence that REPORTS chest pain is not used as the place');
ok(N([]) === T && N(undefined) === T, 'nothing tapped: the note is as typed');
console.log(`${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
