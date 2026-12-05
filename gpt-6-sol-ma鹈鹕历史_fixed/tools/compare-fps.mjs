import { spawn } from 'node:child_process';

for (const fps of [30, 60]) {
  console.log(`\nRendering the landscape search at ${fps} fps...`);
  await new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [
      'tools/render.mjs', '--from', '30', '--to', '34', '--fps', String(fps),
      '--width', '1280', '--height', '720', '--skip-audio',
      '--output', `out/pan-comparison-${fps}fps.mp4`,
    ], { stdio: 'inherit' });
    child.on('error', reject);
    child.on('exit', code => code === 0 ? resolve() : reject(new Error(`Comparison render failed: ${code}`)));
  });
}
console.log('Compare out/pan-comparison-30fps.mp4 and out/pan-comparison-60fps.mp4 at 1x speed.');