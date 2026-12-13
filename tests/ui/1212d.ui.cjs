// Made-up patients only. APP-12-12D (version 83): the ROS inside the ROS/Exam button, linked to GI/GU and O2.
const { chromium, devices } = require('playwright');
const U = 'http://127.0.0.1:8765/';
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; } else { fail++; console.log('FAIL', m); } };
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices['Pixel 7'], serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(U + 'demo.html'); await page.waitForSelector('.pt-btn');
  await page.click('.pt-btn >> nth=1'); await page.waitForSelector('#note'); await page.waitForTimeout(400);
  const f = await page.$('[data-chipsfold][aria-expanded="false"]'); if (f) await f.click();
  const tap = async (sel) => { await page.click(sel); await page.waitForTimeout(400); };
  const openChip = async (k) => { if ((await page.getAttribute(`.dchip[data-dkey="${k}"]`, 'aria-expanded')) !== 'true') await page.click(`.dchip[data-dkey="${k}"]`); await page.waitForTimeout(300); };
  const openSec = async (id) => { const s = await page.$(`[data-sfold="${id}"][aria-expanded="false"]`); if (s) { await s.click(); await page.waitForTimeout(300); } };
  const rosText = async () => (await page.innerText('#rosnote')).replace(/\s+/g, ' ');
  const sysRow = (name) => page.locator('.ros-sys', { has: page.locator('.ros-name', { hasText: name }) });

  ok((await page.innerText('.dchip[data-dkey="exam"]')).trim().startsWith('ROS/Exam'), 'the button reads ROS/Exam: ' + await page.innerText('.dchip[data-dkey="exam"]'));
  await openChip('exam');
  ok(await page.evaluate(() => document.querySelector('.dpanel .psec')?.dataset.sec === 'exam.ROS'), 'ROS is the first section of the button');
  await openSec('exam.ROS');
  ok(await page.locator('.dpanel .ros-sys').count() === 12, 'the twelve systems are there');
  ok(/Nothing positive/.test(await rosText()), 'nothing positive to start: ' + await rosText());
  await sysRow('Gastrointestinal').locator('[data-v="pos"]').click(); await page.waitForTimeout(400);
  await sysRow('Gastrointestinal').locator('.ros-opts button', { hasText: /^Diarrhea$/ }).click(); await page.waitForTimeout(400);
  ok((await rosText()).includes('Pt complains of diarrhea. No HA, sob, cough, chest pain, palpitations, n/v, abdominal pain, hematuria, dysuria, dizziness. Remainder of 14-point ROS'), 'diarrhea left the No list: ' + await rosText());
  ok(await page.getAttribute('.dchip[data-dkey="exam"]', 'aria-expanded') === 'true' && /ROS 1\+/.test(await page.innerText('.dchip[data-dkey="exam"]')), 'the button stays open and shows ROS 1+');
  await tap('[data-dclose]');

  // ---- O2 flips Respiratory
  await openChip('o2'); await openSec('o2.symptoms');
  await tap('.dpanel [data-o2sob="reports"]');
  await tap('[data-dclose]');
  await openChip('exam'); await openSec('exam.ROS');
  ok(/Pt complains of shortness of breath and diarrhea\. No HA, cough,/.test(await rosText()), 'SOB tapped in O2 is in the ROS and out of the No list: ' + await rosText());
  const sob = sysRow('Respiratory').locator('.ros-opts button', { hasText: /^Shortness of breath$/ });
  ok(await sob.evaluate((e) => e.classList.contains('on') && e.disabled), 'its ROS choice is lit and cannot be untapped here');
  ok(/tapped in the O2 button/.test(await sysRow('Respiratory').innerText()), 'the row says where it came from');
  await tap('[data-dclose]');

  // ---- GI/GU flips, and flips back
  await openChip('bm'); await openSec('bm.bowel');
  await tap('.dpanel [data-pick="gu.gi"][data-v="nausea"] >> nth=-1');
  await tap('[data-dclose]');
  await openChip('exam'); await openSec('exam.ROS');
  ok(/shortness of breath, diarrhea and nausea\./.test(await rosText()) && /palpitations, vomiting, abdominal pain/.test(await rosText()), 'nausea from GI/GU: n/v became vomiting: ' + await rosText());
  await tap('[data-dclose]');
  await openChip('bm'); await openSec('bm.bowel');
  await tap('.dpanel [data-pick="gu.gi"][data-v="nausea"] >> nth=-1');
  await tap('[data-dclose]');
  await openChip('o2'); await openSec('o2.symptoms');
  await tap('.dpanel [data-o2sob="reports"]');
  await tap('[data-dclose]');
  await openChip('exam'); await openSec('exam.ROS');
  ok((await rosText()).includes('Pt complains of diarrhea. No HA, sob, cough, chest pain, palpitations, n/v,'), 'untapped there, it is back in the No list: ' + await rosText());
  await tap('.dpanel [data-rosall]');
  ok(/Nothing positive/.test(await rosText()), 'All negative puts it back to the standard line');
  ok(!(await page.inputValue('#note')).includes('14-point') && !(await page.inputValue('#note')).includes('ROS'), 'nothing of it is in the subjective text');
  ok(errors.length === 0, 'no page errors: ' + errors.join(' | '));
  await browser.close();
  console.log(`1212d ui: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
