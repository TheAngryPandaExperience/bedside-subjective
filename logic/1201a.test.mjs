// Made-up patients only. APP-12-01A: where a Check statement comes from, and cutting one sentence out of the note text.
const n = await import('../../app/js/' + 'note.js');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

const text = 'Pt assessed up in chair. Pt denies shortness of breath. Pt reports shortness of breath with walking. Good appetite.';
const p = { mrn: '1', text, fields: {} };
const cl = n.noteClashes(p);
ok(cl.length === 1 && cl[0].what === 'breathing', 'the made-up note has one breathing clash: ' + JSON.stringify(cl));
const A = n.clashSource(p, cl[0].a, cl[0].what);
const B = n.clashSource(p, cl[0].b, cl[0].what);
ok(A.kind === 'text' && text.substr(A.at, A.len) === 'Pt denies shortness of breath.', 'the first statement is found in the typed text, at its place');
ok(B.kind === 'text' && text.substr(B.at, B.len) === 'Pt reports shortness of breath with walking.', 'so is the second');
ok(n.clashSource(p, 'Not in this note.', '') === null, 'a sentence that is not in the note is not found');

ok(n.cutSentence(text, cl[0].a) === 'Pt assessed up in chair. Pt reports shortness of breath with walking. Good appetite.', 'cutting the first leaves the rest, one space between');
ok(n.cutSentence(text, 'Good appetite.') === 'Pt assessed up in chair. Pt denies shortness of breath. Pt reports shortness of breath with walking.', 'the last sentence: the space before it goes too');
ok(n.cutSentence(text, 'Pt assessed up in chair.') === 'Pt denies shortness of breath. Pt reports shortness of breath with walking. Good appetite.', 'the first sentence: no space left in front');
ok(n.cutSentence('A. B. A. C.', 'A.') === 'B. A. C.', 'only the first copy is taken out');
ok(n.cutSentence(text, 'Nothing like this.') === null && n.cutSentence(text, '') === null, 'not there: nothing is cut');
ok(n.cutSentence('Line one.\nPt denies pain.\nLine three.', 'Pt denies pain.') === 'Line one.\n\nLine three.', 'line breaks he typed are left alone');
ok(n.noteClashes({ ...p, text: n.cutSentence(text, cl[0].a) }).length === 0, 'after the cut the clash is gone');

// a statement written by a detail button
const q = { mrn: '2', text: 'Pt assessed in bed. Pt denies any breathing complications.', fields: {}, exam: { Resp: 'Clear to auscultation' }, o2: { wheeze: 'reports' } };
const c2 = n.noteClashes(q).find((x) => x.what === 'wheezing');
ok(!!c2, 'exam says clear, the O2 button says wheezing: a clash');
ok(same(n.clashSource(q, c2.a, c2.what), { kind: 'detail', key: 'exam' }), '"Resp: Clear ..." is set on the Exam button');
ok(same(n.clashSource(q, c2.b, c2.what), { kind: 'detail', key: 'o2' }), '"Pt reports wheezing." is set on the O2 button');
console.log(`${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
