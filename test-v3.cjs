const { chromium } = require('/tmp/pw-demo/node_modules/playwright-core');
const base = process.argv[2] || 'http://localhost:3921';
const tag = process.argv[3] || 'v3local';
const out = '/workspace/rom-primera-experiencia-capturas';
async function moveBars(page, vals) {
  const sliders = page.locator('input[type=range]');
  for (let i = 0; i < 6; i++) {
    await sliders.nth(i).focus();
    const cur = Number(await sliders.nth(i).inputValue());
    const diff = vals[i] - cur;
    for (let k = 0; k < Math.abs(diff); k++) await sliders.nth(i).press(diff > 0 ? 'ArrowRight' : 'ArrowLeft');
  }
  await page.waitForTimeout(300);
}
function overlap(a, b) {
  if (!a || !b) return null;
  const x = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
  const y = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
  return Math.round(x) + 'x' + Math.round(y);
}
(async () => {
  const browser = await chromium.launch({ executablePath: '/opt/google/chrome/chrome' });
  const configs = [
    { name: 'desk1280', w: 1280, h: 800 },
    { name: 'tablet1024', w: 1024, h: 768 },
    { name: 'tablet820', w: 820, h: 1180, mobile: true },
    { name: 'mob390', w: 390, h: 844, mobile: true },
    { name: 'mob360', w: 360, h: 740, mobile: true },
  ];
  for (const c of configs) {
    for (const lang of (c.name === 'desk1280' || c.name === 'mob390' ? ['es', 'ca', 'en'] : ['es'])) {
      const ctx = await browser.newContext({ viewport: { width: c.w, height: c.h }, deviceScaleFactor: 1, isMobile: !!c.mobile, hasTouch: !!c.mobile });
      const page = await ctx.newPage();
      await page.goto(base + '/self-check', { waitUntil: 'networkidle' });
      if (lang !== 'es') { await page.getByRole('button', { name: lang.toUpperCase(), exact: true }).click(); await page.waitForTimeout(300); }
      await moveBars(page, [8, 3, 4, 6, 5, 7]);
      const reading = page.locator('.reading');
      await reading.scrollIntoViewIfNeeded();
      const info = [];
      const top = await page.evaluate(() => window.scrollY + document.querySelector('.reading').getBoundingClientRect().top);
      for (const off of [-300, -100, 0, 150, 300]) {
        await page.evaluate((y) => window.scrollTo(0, y), Math.max(0, top + off - 80));
        await page.waitForTimeout(250);
        const res = await page.evaluate(() => {
          const radar = document.querySelector('.radar-card');
          const svg = radar.querySelector('svg');
          const move = document.querySelector('.reading-move');
          const rb = (el) => { const r = el.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom }; };
          return { radar: rb(radar), svg: rb(svg), move: rb(move), pos: getComputedStyle(radar).position, y: Math.round(window.scrollY) };
        });
        info.push('y' + res.y + ' pos=' + res.pos + ' radar/move=' + overlap(res.radar, res.move) + ' svg/move=' + overlap(res.svg, res.move) + ' radarTop=' + Math.round(res.radar.top));
      }
      console.log(c.name, lang, info.join(' | '));
      if (lang === 'es') {
        await page.evaluate((y) => window.scrollTo(0, y), Math.max(0, top - 80));
        await page.waitForTimeout(300);
        await page.screenshot({ path: out + '/' + tag + '-lectura-' + c.name + '.png' });
      }
      await ctx.close();
    }
  }
  await browser.close();
})();
