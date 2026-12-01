// Joins the rendered shots into the final MP4: frames in shot order (hard cuts on the downbeats), the paper flaps of
// every shot placed at its start time, the felt-piano score; paper 18 dB under the music peak, loudness -14 LUFS.
//   node film/mix.cjs <framesDir> <out.mp4>
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..'), { SHOTS } = require('./shots.cjs');
const DIR = path.resolve(process.argv[2]), OUT = path.resolve(process.argv[3] || 'jieqi.mp4'), FPS = 30;
const total = SHOTS.reduce((s, x) => s + x.len, 0);
(async () => {
  // 1. frames: one numbered sequence (symlinks), checked complete
  const seq = path.join(DIR, 'seq'); fs.rmSync(seq, { recursive: true, force: true }); fs.mkdirSync(seq);
  let n = 0; const events = []; let t0 = 0;
  SHOTS.forEach((s, i) => {
    const d = path.join(DIR, `shot${String(i).padStart(2, '0')}`), frames = fs.readdirSync(d).filter((f) => f.endsWith('.jpg')).sort();
    if (frames.length !== Math.round(s.len * FPS)) throw new Error(`shot ${i}: ${frames.length} frames`);
    for (const f of frames) fs.symlinkSync(path.join(d, f), path.join(seq, `f${String(n++).padStart(5, '0')}.jpg`));
    for (const e of JSON.parse(fs.readFileSync(path.join(d, 'events.json')))) if (e.t < s.len) events.push({ ...e, t: e.t + t0, key: `${i}:${e.key}` });
    t0 += s.len;
  });
  // 2. the two stems, rendered by the kit in a browser page
  const types = { '.js': 'text/javascript', '.html': 'text/html' };
  const srv = http.createServer((q, s) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream' }); s.end(d); }); }).listen(8899);
  const b = await chromium.launch(); const pg = await b.newPage();
  pg.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await pg.goto('http://localhost:8899/film/audio.html'); await pg.waitForFunction(() => window.__ready);
  const stems = await pg.evaluate(([ev, dur]) => window.__renderAudio(ev, dur), [events, total]);
  await b.close(); srv.close();
  const pw = path.join(DIR, 'paper.wav'), mw = path.join(DIR, 'music.wav');
  fs.writeFileSync(pw, Buffer.from(stems.paper, 'base64')); fs.writeFileSync(mw, Buffer.from(stems.music, 'base64'));
  const peakDb = (f) => { const r = require('child_process').spawnSync('ffmpeg', ['-hide_banner', '-i', f, '-af', 'volumedetect', '-f', 'null', '-'], { encoding: 'utf8' }); return Number((r.stderr.match(/max_volume: (-?[\d.]+) dB/) || [])[1]); };
  const mp = peakDb(mw), pp = peakDb(pw), gain = (mp - 18) - pp;
  console.log(`events ${events.length}, music peak ${mp} dB, paper peak ${pp} dB -> paper gain ${gain.toFixed(1)} dB`);
  // 3. the MP4: H.264 High, yuv420p, BT.709, faststart; AAC 48 kHz stereo
  execFileSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(seq, 'f%05d.jpg'), '-i', pw, '-i', mw,
    '-filter_complex', `[1]volume=${gain.toFixed(2)}dB[p];[2]anull[m];[p][m]amix=inputs=2:duration=longest:normalize=0,afade=t=out:st=${total - 1.2}:d=1.2,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]`,
    '-map', '0:v', '-map', '[a]', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv',
    '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-crf', '18', '-g', '30', '-bf', '2', '-c:a', 'aac', '-b:a', '192k', '-ac', '2', '-t', String(total), '-movflags', '+faststart', OUT], { stdio: 'inherit' });
  const probe = require('child_process').spawnSync('ffprobe', ['-v', 'error', '-count_frames', '-select_streams', 'v:0', '-show_entries', 'stream=nb_read_frames,width,height', '-of', 'csv=p=0', OUT], { encoding: 'utf8' }).stdout.trim();
  console.log(`wrote ${OUT}: ${probe} (expected ${n} frames)`);
})().catch((e) => { console.error(e); process.exit(1); });
