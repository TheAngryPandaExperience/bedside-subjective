// Made-up patients only. APP-12-01C: nothing in the app needs an iPhone newer than iOS 15.4 to start.
import { readFileSync, readdirSync } from 'node:fs';
const n = await import('../../app/js/' + 'note.js');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
const dir = new URL('../../app/js/', import.meta.url);
const files = [...readdirSync(dir).filter((f) => f.endsWith('.js')).map((f) => new URL(f, dir)), new URL('../../app/sw.js', import.meta.url)];
for (const f of files) {
  const src = readFileSync(f, 'utf8');
  const name = String(f).split('/').pop();
  ok(!/\(\?<[=!]/.test(src), `${name}: no regular-expression look-behind (Safari before iOS 16.4 cannot load a file that has one)`);
  ok(!/\.(?:toSorted|toReversed|toSpliced)\(|Object\.groupBy|Array\.fromAsync/.test(src), `${name}: none of the array helpers that need iOS 16-17`);
}
// the two places that used a look-behind behave as before
const c = (text) => n.noteClashes({ mrn: '1', text, fields: {} });
ok(c('Pt denies pain. Pt reports pain in the left knee.').some((x) => x.what === 'pain'), 'denies pain / reports pain is still a clash');
ok(!c('Pt denies pain. Pt reports chest pain on exertion.').some((x) => x.what === 'pain'), '"chest pain" is still not counted as plain pain');
ok(!c('Pt denies pain. Pt reports abd pain after meals.').some((x) => x.what === 'pain') && !c('Pt denies pain. Pt reports flank pain.').some((x) => x.what === 'pain'), 'nor abd / flank pain');
ok(c('Pt denies chest pain. Pt reports chest pain on exertion.').some((x) => x.what === 'chest pain'), 'chest pain against chest pain is its own clash');
const two = c('Pt denies shortness of breath!  Pt reports shortness of breath with walking? Good appetite.');
ok(two.length === 1 && two[0].a === 'Pt denies shortness of breath!' && two[0].b === 'Pt reports shortness of breath with walking?', 'sentences are still cut after . ! ? and the statements are quoted whole: ' + JSON.stringify(two));
ok(!c('Pain management reviewed. Pt denies pain.').length, '"pain management" is still not a pain report');
console.log(`${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
