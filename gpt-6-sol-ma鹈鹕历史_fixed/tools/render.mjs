import { mkdir, stat, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, isAbsolute } from 'node:path';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import ffmpegPath from 'ffmpeg-static';
import { frameBuffer, openPlayer } from './browser.mjs';

const args = process.argv.slice(2);
const flag = key => args.includes(key);
const value = (key, fallback) => {
  const index = args.indexOf(key);
  return index < 0 ? fallback : args[index + 1];
};
const fps = Number(value('--fps', '30'));
const width = Number(value('--width', '1920'));
const height = Number(value('--height', '1080'));
const from = Number(value('--from', '0'));
const to = Number(value('--to', '137'));
const output = value('--output', 'out/the-pelican-test.mp4');
const audioPath = value('--audio', 'audio/mix.wav');
const reportPath = value('--report', 'audio/report.json');
if ([output, audioPath, reportPath].some(isAbsolute)) throw new Error('All output paths must be relative to the project.');
if (!ffmpegPath) throw new Error('ffmpeg-static could not find a binary for this system.');
if (![fps, width, height, from, to].every(Number.isFinite) || fps < 1 || width < 2 || height < 2 || from < 0 || to > 137 || to <= from) {
  throw new Error('Invalid --fps, --width, --height, --from or --to arguments.');
}

const { browser, page, errors } = await openPlayer({ width, height });
try {
  if (!flag('--skip-audio') || !existsSync(audioPath)) {
    console.log('Rendering original 137-second soundtrack with OfflineAudioContext...');
    const report = await page.evaluate(() => window.__pelican.audioReport());
    const encoded = await page.evaluate(() => window.__pelican.wavBase64());
    await mkdir(dirname(audioPath), { recursive: true });
    await mkdir(dirname(reportPath), { recursive: true });
    await writeFile(audioPath, Buffer.from(encoded, 'base64'));
    await writeFile(reportPath, JSON.stringify(report, null, 2) + '\n');
    console.log(`WAV saved: ${audioPath}. Peak=${report.peak.toFixed(4)}, RMS=${report.rms.toFixed(4)}, clipped samples=${report.clipped}`);
  }
  if (flag('--audio-only')) process.exitCode = 0;
  else {
    await mkdir(dirname(output), { recursive: true });
    const startFrame = Math.round(from * fps);
    const endFrame = Math.round(to * fps);
    const command = [
      '-y', '-hide_banner', '-loglevel', 'error',
      '-f', 'image2pipe', '-framerate', String(fps), '-vcodec', 'mjpeg', '-i', 'pipe:0',
      '-ss', String(from), '-t', String(to - from), '-i', audioPath,
      '-map', '0:v:0', '-map', '1:a:0',
      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p',
      '-r', String(fps), '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', output,
    ];
    const encoder = spawn(ffmpegPath, command, { stdio: ['pipe', 'ignore', 'pipe'] });
    let ffmpegErrors = '';
    encoder.stderr.on('data', data => { ffmpegErrors += data.toString(); });
    const closed = new Promise((resolve, reject) => {
      encoder.on('error', reject);
      encoder.on('close', code => code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}: ${ffmpegErrors.slice(-1200)}`)));
    });
    console.log(`Encoding ${endFrame - startFrame} frames at ${width}x${height}, ${fps} fps...`);
    const started = Date.now();
    for (let f = startFrame; f < endFrame; f++) {
      if (encoder.exitCode !== null) throw new Error(`Encoder stopped early: ${ffmpegErrors}`);
      const image = await frameBuffer(page, f / fps, width, height);
      if (!encoder.stdin.write(image)) await once(encoder.stdin, 'drain');
      if ((f - startFrame + 1) % (fps * 2) === 0 || f === endFrame - 1) {
        const done = f - startFrame + 1;
        console.log(`${done}/${endFrame - startFrame} frames, ${(Date.now() - started) / 1000 | 0}s`);
      }
    }
    encoder.stdin.end();
    await closed;
    const size = (await stat(output)).size;
    if (size < 10240) throw new Error('Output is unexpectedly small.');
    console.log(`MP4 saved: ${output} (${(size / 1024 / 1024).toFixed(1)} MiB)`);
  }
  if (errors.length) console.warn(`Browser reported ${errors.length} message(s); inspect before publishing.`);
} finally { await browser.close(); }