// Made-up patients only. APP-12-01B: the ostomy sentence reads "<kind> dressing intact."
const n = await import('../../app/js/' + 'note.js');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
for (const k of ['Colostomy', 'Ostomy', 'Ileostomy', 'Urostomy']) {
  ok(n.guSentence({ gu: { ostomy: k } }) === `${k} dressing intact.`, `${k}: "${k} dressing intact."`);
  ok(n.guSentence({ gu: { ostomy: k, ostOk: true } }) === `${k} dressing intact, denies any complications.`, `${k} with "denies any complications"`);
}
ok(!/in place/.test(n.guSentence({ gu: { ostomy: 'Colostomy', stoma: true, output: 'formed', skin: 'intact' } })), '"in place" is no longer written for an ostomy');
ok(n.guSentence({ gu: { ostomy: 'Colostomy', stoma: true, output: 'formed', skin: 'intact' } }) === 'Colostomy dressing intact. Stoma pink and moist. Output formed. Skin around stoma intact.', 'the other ostomy sentences follow as before');
ok(n.guSentence({ gu: { cath: 'Foley' } }) === 'Foley catheter in place.' && n.guSentence({ gu: { peg: true } }).includes('PEG tube in place'), 'catheter and PEG wording did not change');
// a note carried from before the change still has "Colostomy in place." in its text: tapping today replaces it, once
const carried = { text: 'Pt assessed in bed. Pt denies constipation. Colostomy in place.', fields: {}, gu: { ostomy: 'Colostomy' } };
const full = n.fullNote(carried);
ok(full.includes('Colostomy dressing intact.') && !full.includes('Colostomy in place.'), 'an earlier "Colostomy in place." in the text is replaced by today\'s sentence, not doubled: ' + full);
console.log(`${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
