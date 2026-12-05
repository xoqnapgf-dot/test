import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { asset } from './assets.gen';

/* 字体全部以 base64 内联在包内，离线与单文件环境都不缺字 */
const FACES: [string, string, FontFaceDescriptors][] = [
  ['Serif SC', 'fonts/serif-sc-bold.woff2', { weight: '700' }],
  ['Sans SC', 'fonts/sans-sc-regular.woff2', { weight: '400' }],
  ['Sans SC', 'fonts/sans-sc-bold.woff2', { weight: '700' }],
  ['Mono SC', 'fonts/mono-sc.woff2', { weight: '400' }],
  ['Cinzel', 'fonts/cinzel.woff2', { weight: '400 900' }],
  ['Outfit', 'fonts/outfit.woff2', { weight: '100 900' }],
];

async function loadFonts() {
  if (!('FontFace' in window)) return;
  await Promise.all(
    FACES.map(async ([family, key, desc]) => {
      const url = asset(key);
      if (!url) return;
      try {
        const face = new FontFace(family, `url(${url})`, desc);
        await face.load();
        document.fonts.add(face);
      } catch { /* 单个字体失败时回退到系统字体 */ }
    }),
  );
}

function Root() {
  const [fontsReady, setFontsReady] = useState(false);
  useEffect(() => {
    let done = false;
    const finish = () => { if (!done) { done = true; setFontsReady(true); } };
    loadFonts().then(finish, finish);
    const id = window.setTimeout(finish, 4000);
    return () => window.clearTimeout(id);
  }, []);
  return <App fontsReady={fontsReady} />;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);
