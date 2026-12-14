// Browser smoke test: opens web/index.html from disk, walks the palace, saves screenshots.
// Run: node tests/smoke.js [outdir]   (needs Playwright; not part of CI)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const out = process.argv[2] || '/tmp/ricci-shots';
  require('fs').mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  pg.on('pageerror', e => errors.push(String(e)));
  pg.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await pg.goto('file://' + path.resolve(__dirname, '../web/index.html'));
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
  await b.close();
  console.log(JSON.stringify({ chips: n, afterFullLoop: back, last, errors }));
  if (errors.length || n < 79) process.exit(1);
})();
