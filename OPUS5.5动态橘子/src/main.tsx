import './index.css';
import { start } from './App';

start().catch((err) => {
  console.error(err);
  const fb = document.getElementById('fallback');
  if (fb) {
    fb.hidden = false;
    const d = document.getElementById('fallback-detail');
    if (d) d.textContent = String(err && (err as Error).message ? (err as Error).message : err);
  }
});
