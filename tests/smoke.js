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
  await pg.click('#gear'); await pg.click('#w2'); await pg.click('#gear');
  if (phone) await pg.click('#roadBtn');
  await pg.screenshot({ path: out + '/02-walk2.png' });
  const last = await pg.evaluate(() => window.RICCI_DATA.stations.at(-1).word);
  const all = await pg.$$('#road .chip'); await all[all.length - 1].click();
  await pg.screenshot({ path: out + '/03-last.png' });
  // step guide: Hear marks step 2 done
  await pg.click('[data-step="1"]');
  if (!(await pg.$('.step.done[data-step="1"]'))) errors.push('step guide: hear not marked');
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
  await pg.click('#gear'); await pg.click('#w0'); await pg.click('#gear'); await pg.click('#mRead'); await pg.waitForSelector('.rcard');
  const cards = await pg.$$eval('.rcard', e => e.length);
  await pg.click('.rcard .rw'); await pg.click('#rpy');
  await pg.click('.rcard .rdone');
  await pg.screenshot({ path: out + '/09-read.png' });
  await pg.click('#sFriend'); await pg.waitForSelector('.fintro');
  const maxims = await pg.$$eval('.rcard', e => e.length);
  if (maxims !== 42) errors.push('friendship: ' + maxims + ' maxims');
  const threads = await pg.$$eval('h3.thread', e => e.length);
  if (threads !== 6) errors.push('friendship: ' + threads + ' threads');
  await pg.screenshot({ path: out + '/09b-friendship.png' });
  await pg.click('#sRoad');
  const lan = await pg.textContent('#lanterns');
  if (cards < 26) errors.push('read: only ' + cards + ' readings');
  if (!/spoken/.test(lan) || !/read/.test(lan)) errors.push('lanterns do not count speak/read: ' + lan);
  // 🧱 Build: a wrong order is caught, the right order is accepted; then fill a gap
  await pg.click('#mBuild'); await pg.waitForSelector('.bpool .tile');
  const want = await pg.evaluate(() => { const pl = document.querySelector('#bhead').dataset.place;
    const r = RICCI_DATA.readings.find(x => x.place === pl);
    return r.tokens.filter(t => !t.punct).map(t => t.w); });
  const tapOrder = async order => { for (const w of order) { const tiles = await pg.$$('.bpool .tile');
    for (const t of tiles) if ((await t.textContent()) === w) { await t.click(); break; } } };
  await tapOrder(want.slice().reverse());
  const wrongShown = await pg.$$eval('#bans .tile.wrong', e => e.length);
  await pg.click('#bans .tile');  // the first tile sends everything back
  await tapOrder(want);
  const built = await pg.textContent('#bmsg');
  await pg.screenshot({ path: out + '/10-build.png' });
  if (!wrongShown) errors.push('build: wrong order not marked');
  if (!/Built/.test(built)) errors.push('build: right order not accepted: ' + built);
  await pg.click('#bF'); await pg.waitForSelector('.bgap');
  for (const t of await pg.$$('.bpool .tile')) { if (/Built/.test(await pg.textContent('#bmsg'))) break; if (!(await t.isDisabled())) await t.click(); }
  const filled = await pg.textContent('#bmsg');
  await pg.screenshot({ path: out + '/11-fill.png' });
  if (!/Built/.test(filled)) errors.push('fill: never accepted: ' + filled);
  const lan2 = await pg.textContent('#lanterns');
  if (!/built/.test(lan2)) errors.push('lanterns do not count built: ' + lan2);
  // 🗺 Story: every chapter opens in turn, its road is drawn, and a character leads to its station
  await pg.click('#mStory'); await pg.waitForSelector('#storymap path.stop');
  const stops = await pg.$$eval('#storymap path.stop', e => e.length);
  if (stops !== 25) errors.push('story: ' + stops + ' stops on the map');
  await pg.click('#chapters button:nth-child(3)');
  await pg.click('#stNext'); await pg.waitForSelector('.walker'); await pg.waitForTimeout(1500);
  await pg.screenshot({ path: out + '/12-story-sea.png' });
  const chapters = await pg.$$eval('#chapters button', e => e.length);
  for (let i = 5; i <= chapters; i++) {
    await pg.keyboard.press('ArrowRight');
    if ((await pg.textContent('.chno')) !== String(i)) errors.push('story: chapter ' + i + ' did not open');
  }
  await pg.click('#stPrev'); await pg.$eval('#stNext', e => e.scrollIntoView({ block: 'end' })); await pg.click('#stNext'); await pg.waitForTimeout(200);
  const seen = await pg.evaluate(() => { const t = document.querySelector('#storypanel h2').getBoundingClientRect(), m = document.querySelector('#storymap').getBoundingClientRect();
    return t.top >= 0 && (innerWidth > 820 || t.top >= m.bottom); });
  if (!seen) errors.push('story: a new chapter does not start at its title');
  if (!/和平/.test(await pg.textContent('.tale'))) errors.push('story: does not end on peace');
  await pg.click('#chapters button:nth-child(12)'); await pg.waitForTimeout(300);
  await pg.screenshot({ path: out + '/13-story-beijing.png' });
  await pg.click('#stWhole'); await pg.waitForTimeout(300);
  await pg.screenshot({ path: out + '/14-story-whole.png' });
  await pg.click('#storypanel .chip');
  if (!/Beijing/.test(await pg.textContent('.where'))) errors.push('story: character did not open its station');
  await pg.click('#tomap');
  if ((await pg.textContent('.chno')) !== '12') errors.push('station card did not open its chapter');
  // 🍵 Review: lit today means nothing today; tomorrow a round of ten; again resets, remembered moves on
  await pg.click('#mReview');
  if (!/Nothing to warm up/.test(await pg.textContent('#card'))) errors.push('review: new lanterns should wait a day');
  const later = days => pg.evaluate(d => { for (const e of Object.values(prog.review)) e.due -= d; drawRoad(); setView('walk'); setView('review'); }, days);
  await later(1);
  if (!(await pg.$('#mReview.ready'))) errors.push('review: no light on the button');
  await pg.screenshot({ path: out + '/15-review-ask.png' });
  if (await pg.isVisible('#road')) errors.push('review: the road list shows the answers');
  await pg.click('#rvHint'); await pg.keyboard.press('Space'); await pg.waitForSelector('#rvYes');
  await pg.screenshot({ path: out + '/16-review-answer.png' });
  await pg.click('#rvNo');  // 武 forgotten: it returns at the end of the round
  let cardsSeen = 1;
  while (await pg.$('#rvShow')) { await pg.click('#rvShow'); await pg.keyboard.press('2'); if (++cardsSeen > 20) break; }
  if (cardsSeen !== 11) errors.push('review: ' + cardsSeen + ' cards in a round of ten with one slip');
  const gaps = await pg.evaluate(() => [prog.review['武'].s, prog.review['要'].s]);
  if (gaps.join() !== '0,1') errors.push('review: steps after the round ' + gaps);
  await pg.screenshot({ path: out + '/17-review-done.png' });
  await pg.click('#rvMore'); await pg.waitForSelector('#rvShow');
  const steps = await pg.evaluate(() => { let e = null, now = 100, g = []; for (let k = 0; k < 7; k++) { e = RicciReview.grade(e, true, now); g.push(e.due - now); now = e.due; } return g.join(); });
  if (steps !== '1,2,4,8,16,16,16') errors.push('review: gaps are ' + steps);
  console.log(JSON.stringify({ ch, frames, wmsg, cols, cards, lan: lan2, built, filled }));
  if (!/✓ Stroke 1/.test(wmsg)) errors.push('first stroke not accepted: ' + wmsg);
  await b.close();
  console.log(JSON.stringify({ page, phone, chips: n, afterFullLoop: back, last, errors }));
  if (errors.length || n < 79) process.exit(1);
})();
