// Renders the 二十四节气 vertical film shot by shot on the fixed clock (1080x1920, 30 fps), with the captions drawn
// from the same clock, and logs each shot's paper-flap events for the sound mix.
//   node film/render.cjs <outDir> [shotIndex,...]       (needs playwright; serves solar-terms/ on a local port)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const { SHOTS } = require('./shots.cjs');
const OUT = path.resolve(process.argv[2] || 'film-out'), ONLY = process.argv[3] ? process.argv[3].split(',').map(Number) : null, FPS = 30;
const PORT = 8800 + Math.floor(Math.random() * 100);
const types = { '.js': 'text/javascript', '.html': 'text/html', '.cjs': 'text/javascript' };
const srv = http.createServer((q, s) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p.endsWith('/') ? p + 'index.html' : p, (e, d) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream' }); s.end(d); }); }).listen(PORT);
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const [i, s] of SHOTS.entries()) {
    if (ONLY && !ONLY.includes(i)) continue;
    const dir = path.join(OUT, `shot${String(i).padStart(2, '0')}`); fs.mkdirSync(dir, { recursive: true });
    const n = Math.round(s.len * FPS);
    if (fs.existsSync(path.join(dir, 'events.json')) && fs.readdirSync(dir).filter((f) => f.endsWith('.jpg')).length === n) { console.log(i, s.term, 'done already'); continue; }
    const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
    pg.on('pageerror', (e) => console.log(i, 'PAGEERROR', e.message));
    const t0 = Date.now();
    await pg.goto(`http://localhost:${PORT}/index.html?term=${s.term}&film=${s.move}&cap=${s.cap}&len=${s.len}&size=1080x1920`);
    await pg.waitForFunction(() => window.__papercraft && window.__book && window.__filmCaption, null, { timeout: 300000 });
    await pg.evaluate(() => document.fonts.ready);
    await pg.evaluate(() => { window.__papercraft.restart(); window.__papercraft.step(0.0001); });
    const t1 = Date.now();
    for (let f = 0; f < n; f++) {
      const t = (f + 1) / FPS;
      await pg.evaluate((t) => { window.__papercraft.step(1 / 30); window.__filmCaption(t); }, t);
      await pg.screenshot({ path: path.join(dir, `f${String(f).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 93 });
    }
    const events = await pg.evaluate(() => window.__papercraft.flapEvents.map((e) => ({ ...e })));
    fs.writeFileSync(path.join(dir, 'events.json'), JSON.stringify(events));
    console.log(i, s.term, `build ${((t1 - t0) / 1000).toFixed(1)}s, ${n} frames ${((Date.now() - t1) / 1000).toFixed(1)}s, ${events.length} flaps`);
    await pg.close();
  }
  await b.close(); srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
