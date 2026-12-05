// APP-12-04B: the narrative by source. Made-up notes only.
import { sourceGroups, cutSource, splitSentences, fullNote, detailSentences } from '../../app/js/note.js';
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
ok(JSON.stringify(splitSentences("Pt assessed up in chair. Vital signs: BP 130/72, Temp 97.9, denies HA's or chest pain. Pain 8/10, dull ache.  Pt eating 75% of meals.")) ===
  JSON.stringify(['Pt assessed up in chair.', "Vital signs: BP 130/72, Temp 97.9, denies HA's or chest pain.", 'Pain 8/10, dull ache.', 'Pt eating 75% of meals.']), 'sentences split at . ! ? and a space; 97.9 stays whole');
const p = { text: 'Pt assessed up in wheelchair. Pain level within acceptable limits. Pt in good spirits.', fields: { overnight: 'No acute events overnight', meal: '75', nursing: 'pt slept poorly' } };
let g = sourceGroups(p);
ok(g[0].label === 'Free text' && g[0].rows.length === 3 && g[0].rows.every((r) => r.key === 'text'), 'the free text is its own group, one row per sentence');
const labels = g.map((x) => x.label);
ok(labels.includes('Overnight') && labels.includes('Meal %') && labels.includes('Reported - nursing'), 'each button that wrote something has its group: ' + labels.join(', '));
const meal = g.find((x) => x.label === 'Meal %').rows.find((r) => /75%/.test(r.s)); // version 55: the appetite sentence is listed first
ok(/75%/.test(meal.s) && !meal.cut, 'the meal sentence is listed under Meal %: ' + meal.s);
const before = fullNote(p);
ok(before.includes(meal.s) && before.includes('Per nursing, pt slept poorly.'), 'the note is one paragraph with every source in it');
ok(cutSource(p, meal.key, meal.s) === true && !fullNote(p).includes(meal.s), 'x on a button sentence takes it out of the note');
ok(sourceGroups(p).find((x) => x.label === 'Meal %').rows.find((r) => /75%/.test(r.s)).cut === true, 'it stays listed, marked as taken out');
ok(!detailSentences(p).some((x) => x.includes('75%')), 'and is out of the sentences that are sent');
ok(cutSource(p, meal.key, meal.s, true) === true && fullNote(p) === before, 'putting it back gives the same note as before');
p.fields.meal = '50';
cutSource(p, meal.key, meal.s);
ok(/50%/.test(fullNote(p)), 'a sentence taken out does not hide what the button writes after it is changed');
const q = { text: 'Seen.', fields: { overnight: 'No acute events overnight' }, pain: 8 };
const pg = sourceGroups(q).find((x) => x.label === 'Pain');
ok(pg && /8\/10/.test(pg.rows[0].s), 'the pain button has its group when the text has no pain sentence');
ok(sourceGroups({ text: '', fields: {} }).length === 0, 'an empty note has no groups');
console.log(`logic 12-04b: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
