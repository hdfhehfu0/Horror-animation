#!/usr/bin/env node
/* Render the glitch name outro to MP4.
 *
 *   node outro/render.js                    -> out/outro/guii1ltyy-outro.mp4 (1080x1920) + a 1080x1158 crop
 *   node outro/render.js --name someone     another name
 *   node outro/render.js --dots             the version with flashing dots all over the screen (-> ...-outro-dots.mp4)
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { spawn, spawnSync, execFileSync } = require('child_process');
const { chromium } = require('playwright');

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const NAME = opt('name', 'guii1ltyy');
const DOTS = args.includes('--dots');
const OUT = path.join(__dirname, '..', 'out', 'outro');
fs.mkdirSync(OUT, { recursive: true });
const base = path.join(OUT, NAME.replace(/[^A-Za-z0-9_.-]/g, '_') + '-outro' + (DOTS ? '-dots' : ''));
const url = 'file://' + path.join(__dirname, 'index.html') + '?render=1&name=' + encodeURIComponent(NAME) + (DOTS ? '&dots=1' : '');

(async () => {
  const browser = await chromium.launch();
  const pages = [];
  for (let i = 0; i < 4; i++) {
    const p = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
    p.on('pageerror', (e) => console.error('[page error]', e.message));
    await p.goto(url); await p.waitForFunction(() => !!window.OUT);
    const missing = await p.evaluate(() => OUT.ready);
    if (missing.length) throw new Error('fonts failed to load: ' + missing.join(', '));
    pages.push(p);
  }
  const info = await pages[0].evaluate(() => ({ dur: OUTRO.DUR, shots: OUTRO.S, dots: OUTRO.DOTS ? OUTRO.DOT_LIST.map((d) => [d.f, d.rad, d.x]) : [] }));
  fs.writeFileSync(base + '.json', JSON.stringify({ fps: 30, dur: info.dur, shots: info.shots, dots: info.dots }));
  execFileSync('python3', [path.join(__dirname, 'audio.py'), base + '.json', base + '.wav'], { stdio: 'inherit' });
  // shave the hit transients, then one fixed gain to -13 LUFS (EBU R128), kept under -1 dB true peak
  const LIM = 'alimiter=limit=0.708:attack=2:release=60:level=false';
  const probe = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', base + '.wav', '-af', LIM + ',ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8' });
  const sum = probe.stderr.slice(probe.stderr.lastIndexOf('Summary:'));
  const I = parseFloat(/I:\s+(-?[\d.]+) LUFS/.exec(sum)[1]), TP = parseFloat(/Peak:\s+(-?[\d.]+) dBFS/.exec(sum)[1]);
  const gain = Math.min(-13 - I, -1 - TP);
  console.log(`loudness ${I} LUFS, true peak ${TP} dB -> gain ${gain.toFixed(2)} dB`);
  const ln = `volume=${gain.toFixed(2)}dB`;

  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-i', base + '.wav',
    '-filter_complex', `[1:a]${LIM},${ln},aresample=48000[a]`, '-map', '0:v', '-map', '[a]',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', base + '.mp4'],
  { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((res, rej) => ff.on('close', (c) => (c === 0 ? res() : rej(new Error('ffmpeg ' + c)))));
  for (let i = 0; i < info.dur; i += pages.length) {
    const res = await Promise.all(pages.map((p, k) => (i + k < info.dur ? p.evaluate((f) => OUT.frameJPEG(f, 0.96), i + k) : null)));
    for (const d of res) if (d && !ff.stdin.write(Buffer.from(d.split(',')[1], 'base64'))) await new Promise((r) => ff.stdin.once('drain', r));
  }
  ff.stdin.end(); await done; await browser.close();
  // same framing as the reference clip (576x618 -> 1080x1158), centred on the name
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', base + '.mp4', '-vf', 'crop=1080:1158:0:351', '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', base + '-crop.mp4']);
  console.log('->', base + '.mp4', '\n->', base + '-crop.mp4');
})().catch((e) => { console.error(e); process.exit(1); });
