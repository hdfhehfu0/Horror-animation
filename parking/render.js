#!/usr/bin/env node
/* Render the Parking Puzzles episodes to MP4 (1080x1920, 30 fps, H.264 + AAC).
 *
 *   node parking/render.js            all five  -> out/parking/epN-*.mp4
 *   node parking/render.js 2 4        only episodes 2 and 4
 *
 * Needs Node 18+, Playwright's Chromium, ffmpeg and python3 with numpy.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { spawn, execFileSync } = require('child_process');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'out', 'parking');
fs.mkdirSync(OUT, { recursive: true });
const url = 'file://' + path.join(__dirname, 'index.html') + '?render=1';
const WORKERS = Math.max(1, Math.min(4, require('os').cpus().length));
const want = process.argv.slice(2).map(Number).filter(Boolean);

async function openPage(browser) {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => console.error('[page error]', e.message));
  await page.goto(url);
  await page.waitForFunction(() => !!window.PK);
  await page.evaluate(() => window.PK.ready);
  return page;
}

(async () => {
  const browser = await chromium.launch();
  const pages = [];
  for (let i = 0; i < WORKERS; i++) pages.push(await openPage(browser));
  const ids = want.length ? want : [1, 2, 3, 4, 5];
  for (const id of ids) {
    const metas = await Promise.all(pages.map((p) => p.evaluate((n) => PK.load(n), id)));
    const meta = metas[0];
    const base = path.join(OUT, meta.slug);
    fs.writeFileSync(base + '.json', JSON.stringify({ id, duration: meta.duration, events: meta.events, tel: meta.tel }));
    console.log(`\n[${meta.slug}] ${meta.duration.toFixed(2)} s, ${meta.frames} frames — synthesising audio`);
    execFileSync('python3', [path.join(__dirname, 'audio.py'), base + '.json', base + '.wav'], { stdio: 'inherit' });

    // two-pass loudness normalisation to -14 LUFS (linear, so quiet tails are not pumped up)
    const probe = require('child_process').spawnSync('ffmpeg', ['-hide_banner', '-i', base + '.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], { encoding: 'utf8' });
    const m = JSON.parse(probe.stderr.slice(probe.stderr.lastIndexOf('{'), probe.stderr.lastIndexOf('}') + 1));
    const ln = `loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`;
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error',
      '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-',
      '-i', base + '.wav',
      '-filter_complex', `[1:a]${ln},aresample=48000[a]`, '-map', '0:v', '-map', '[a]',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', '30',
      '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', base + '.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
    const done = new Promise((res, rej) => ff.on('close', (c) => (c === 0 ? res() : rej(new Error('ffmpeg exited ' + c)))));
    const N = meta.frames, t0 = Date.now();
    for (let i = 0; i < N; i += pages.length) {
      const res = await Promise.all(pages.map((p, k) => (i + k < N ? p.evaluate((f) => PK.frameJPEG(f, 0.95), i + k) : null)));
      for (const d of res) {
        if (!d) continue;
        if (!ff.stdin.write(Buffer.from(d.split(',')[1], 'base64'))) await new Promise((r) => ff.stdin.once('drain', r));
      }
      if ((i / pages.length) % 40 === 0) process.stdout.write(`\rframe ${Math.min(N, i + pages.length)}/${N}  ${((i + 1) / ((Date.now() - t0) / 1000)).toFixed(1)} fps   `);
    }
    ff.stdin.end();
    await done;
    console.log(`\n -> ${base}.mp4`);
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
