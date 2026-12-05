import { renderAudio } from './audio';
const ctx = self as unknown as Worker;
ctx.onmessage = () => {
  const r = renderAudio((p, label) => ctx.postMessage({ type: 'progress', p, label }));
  ctx.postMessage({ type: 'done', L: r.L, R: r.R, sr: r.sr, stats: r.stats }, [r.L.buffer, r.R.buffer]);
};
