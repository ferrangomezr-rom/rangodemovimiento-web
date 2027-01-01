const { chromium } = require('/tmp/pw-demo/node_modules/playwright-core');
const base = process.argv[2] || 'http://localhost:3922';
const tag = process.argv[3] || 'v4local';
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
(async () => {
  const browser = await chromium.launch({ executablePath: '/opt/google/chrome/chrome' });
  const configs = [
    { name: 'desk1280', w: 1280, h: 800 },
    { name: 'desk1280x650', w: 1280, h: 650 },
    { name: 'tablet1024', w: 1024, h: 768 },
    { name: 'tablet820', w: 820, h: 1180, mobile: true },
    { name: 'mob390', w: 390, h: 844, mobile: true },
  ];
  for (const c of configs) {
    for (const lang of (c.name === 'desk1280' || c.name === 'mob390' ? ['es', 'ca', 'en'] : ['es'])) {
      const ctx = await browser.newContext({ viewport: { width: c.w, height: c.h }, isMobile: !!c.mobile, hasTouch: !!c.mobile });
      const page = await ctx.newPage();
      await page.goto(base + '/self-check', { waitUntil: 'networkidle' });
      if (lang !== 'es') { await page.getByRole('button', { name: lang.toUpperCase(), exact: true }).click(); await page.waitForTimeout(300); }
      await moveBars(page, [8, 3, 4, 6, 5, 7]);
      const geo = await page.evaluate(() => {
        const d = (el) => { const r = el.getBoundingClientRect(); return { top: r.top + scrollY, bottom: r.bottom + scrollY }; };
        return { areas: d(document.querySelector('.workspace-areas')), reading: d(document.querySelector('.reading')), radarH: document.querySelector('.radar-card').getBoundingClientRect().height };
      });
      let stuck = 0, overlaps = 0, samples = 0, worst = '';
      const start = Math.max(0, geo.areas.top - 200);
      const end = geo.reading.bottom + 200;
      for (let y = start; y <= end; y += 60) {
        await page.evaluate((yy) => window.scrollTo(0, yy), y);
        await page.waitForTimeout(60);
        const m = await page.evaluate(() => {
          const radar = document.querySelector('.radar-card');
          const svg = radar.querySelector('svg');
          const reading = document.querySelector('.reading');
          const rb = (el) => el.getBoundingClientRect();
          const a = rb(radar), s = rb(svg), b = rb(reading);
          const ov = (p, q) => Math.max(0, Math.min(p.right, q.right) - Math.max(p.left, q.left)) > 0 && Math.max(0, Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top)) > 0;
          return { pos: getComputedStyle(radar).position, top: a.top, overlap: ov(a, b) || ov(s, b), y: scrollY, visible: a.bottom > 0 && a.top < innerHeight };
        });
        samples++;
        if (m.overlap) { overlaps++; worst = 'y' + Math.round(m.y); }
        if (m.pos === 'sticky' && Math.round(m.top) === Math.round(await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header')) * 16 + 16))) stuck++;
      }
      console.log(c.name, lang, 'samples', samples, 'overlaps', overlaps, worst, 'stickyHeld', stuck, 'radarH', Math.round(geo.radarH), 'pos', await page.evaluate(() => getComputedStyle(document.querySelector('.radar-card')).position));
      if (lang === 'es') {
        // durante las áreas
        await page.evaluate((yy) => window.scrollTo(0, yy), geo.areas.top + 250);
        await page.waitForTimeout(250);
        await page.screenshot({ path: out + '/' + tag + '-areas-' + c.name + '.png' });
        // llegando a la lectura
        await page.evaluate((yy) => window.scrollTo(0, yy), geo.reading.top - 260);
        await page.waitForTimeout(250);
        await page.screenshot({ path: out + '/' + tag + '-lectura-' + c.name + '.png' });
      }
      await ctx.close();
    }
  }
  // anclajes
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  await p.goto(base + '/anclajes', { waitUntil: 'networkidle' });
  await p.waitForTimeout(600);
  console.log('invite:', await p.locator('.anclajes-invite').innerText());
  await browser.close();
})();
