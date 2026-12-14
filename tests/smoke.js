// Browser smoke test: opens web/index.html from disk, walks the palace, saves screenshots.
// Run: node tests/smoke.js [outdir] [page] [phone]   (needs Playwright; not part of CI)
//   page  = web/index.html (default) or dist/ricci-palace.html (the single-file phone copy)
//   phone = add the word phone to test at iPhone size with touch
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const out = process.argv[2] || '/tmp/ricci-shots';
  require('fs').mkdirSync(out, { recursive: true });
  const page = process.argv[3] || 'web/index.html', phone = process.argv[4] === 'phone';
  const { devices } = require('playwright');
  const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
  const pg = await b.newPage(phone ? { ...devices['iPhone 13'], deviceScaleFactor: 1 } : { viewport: { width: 1280, height: 900 } });
  const errors = [];
  pg.on('pageerror', e => errors.push(String(e)));
  pg.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await pg.goto('file://' + path.resolve(__dirname, '..', page));
  await pg.waitForSelector('#writer svg');
  await pg.screenshot({ path: out + '/01-hall.png' });
  const n = await pg.$$eval('#road .chip', e => e.length);
  for (let i = 0; i < 79; i++) await pg.keyboard.press('ArrowRight');
  const back = await pg.textContent('.where');
  await pg.click('#w2');
  await pg.screenshot({ path: out + '/02-walk2.png' });
  const last = await pg.evaluate(() => window.RICCI_DATA.stations.at(-1).word);
  const all = await pg.$$('#road .chip'); await all[all.length - 1].click();
  await pg.screenshot({ path: out + '/03-last.png' });
  await pg.click('#mHear');
  await pg.waitForSelector('.hc');
  await pg.click('.hc');
  await pg.waitForSelector('.hearres');
  await pg.screenshot({ path: out + '/04-hear.png' });
  await pg.click('#hmt'); await pg.click('#hnext'); await pg.click('.tc');
  await pg.waitForSelector('.hearres');
  await pg.screenshot({ path: out + '/05-tone.png' });
  await pg.click('#hgo'); await pg.waitForSelector('#writer svg');
  await pg.click('#mWrite'); await pg.waitForSelector('#wbox svg');
  const frames = await pg.$$eval('.ofr', e => e.length);
  // draw the first stroke of the current character along its median: the quiz must accept it
  const ch = await pg.textContent('.wpick.on');
  const med = await pg.evaluate(c => RICCI_DATA.chars[c].strokes.medians[0], ch);
  await pg.$eval('#wbox', e => e.scrollIntoView({ block: 'center' }));
  const box = await (await pg.$('#wbox svg')).boundingBox();
  const sc = box.width / 300;
  const pad = Math.round(box.width / 15), inner = box.width - 2 * pad;
  const map = ([x, y]) => [box.x + pad + x * inner / 1024, box.y + pad + (900 - y) * inner / 1024];
  const pts = med.map(map);
  await pg.mouse.move(...pts[0]); await pg.mouse.down();
  for (const p of pts.slice(1)) await pg.mouse.move(...p, { steps: 4 });
  await pg.mouse.up(); await pg.waitForTimeout(400);
  const wmsg = await pg.textContent('#wmsg');
  await pg.screenshot({ path: out + '/06-write.png' });
  await pg.click('.wm[data-m=brush]'); await pg.waitForSelector('#wbox canvas');
  await pg.screenshot({ path: out + '/07-brush.png' });
  // 說 Speak: record with the fake microphone, then the self-rating appears
  await pg.click('#mSpeak'); await pg.waitForSelector('.scol .rec');
  const cols = await pg.$$eval('.scol', e => e.length);
  await pg.click('.scol .r-rec'); await pg.waitForTimeout(900); await pg.click('.scol .r-rec');
  await pg.waitForSelector('.scol .rec[data-recorded="1"]', { timeout: 5000 }).catch(() => errors.push('speak: recording did not finish'));
  await pg.click('.scol .r-ok').catch(() => errors.push('speak: no close button'));
  await pg.screenshot({ path: out + '/08-speak.png' });
  // 讀 Read: every place has a reading; tap a word, show pinyin, mark it read
  await pg.click('#w0'); await pg.click('#mRead'); await pg.waitForSelector('.rcard');
  const cards = await pg.$$eval('.rcard', e => e.length);
  await pg.click('.rcard .rw'); await pg.click('#rpy');
  await pg.click('.rcard .rdone');
  await pg.screenshot({ path: out + '/09-read.png' });
  const lan = await pg.textContent('#lanterns');
  if (cards < 26) errors.push('read: only ' + cards + ' readings');
  if (!/spoken/.test(lan) || !/read/.test(lan)) errors.push('lanterns do not count speak/read: ' + lan);
  console.log(JSON.stringify({ ch, frames, wmsg, cols, cards, lan }));
  if (!/✓ Stroke 1/.test(wmsg)) errors.push('first stroke not accepted: ' + wmsg);
  await b.close();
  console.log(JSON.stringify({ page, phone, chips: n, afterFullLoop: back, last, errors }));
  if (errors.length || n < 79) process.exit(1);
})();
