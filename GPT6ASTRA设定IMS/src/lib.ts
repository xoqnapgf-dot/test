export function readPreference<T>(key: string, fallback: T): T {
  try {
    const stored = localStorage.getItem(`ims.${key}`);
    return stored ? JSON.parse(stored) as T : fallback;
  } catch {
    return fallback;
  }
}

export function savePreference(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(`ims.${key}`, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export async function copyText(value: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // Local-file and embedded contexts may deny the modern clipboard API.
  }
  const input = document.createElement('textarea');
  input.value = value;
  input.style.position = 'fixed';
  input.style.opacity = '0';
  document.body.appendChild(input);
  input.select();
  let copied = false;
  try { copied = document.execCommand('copy'); } catch { copied = false; }
  input.remove();
  return copied;
}

interface SaveHandle {
  createWritable(): Promise<{ write(data: Blob): Promise<void>; close(): Promise<void> }>;
}

declare global {
  interface Window {
    __IMS_EXPORT_HTML__?: string;
    showSaveFilePicker?: (options: {
      suggestedName: string;
      types: { description: string; accept: Record<string, string[]> }[];
    }) => Promise<SaveHandle>;
  }
}

async function standaloneHtml(): Promise<string> {
  if (window.__IMS_EXPORT_HTML__) return window.__IMS_EXPORT_HTML__;
  if (document.getElementById('ims-runtime')) {
    const clone = document.documentElement.cloneNode(true) as HTMLElement;
    clone.querySelector('#root')?.replaceChildren();
    const body = clone.querySelector('body');
    if (body) body.removeAttribute('style');
    clone.querySelectorAll('[data-ephemeral]').forEach(node => node.remove());
    return `<!doctype html>\n${clone.outerHTML}`;
  }
  const loader = document.getElementById('ims-export-data');
  if (!loader) throw new Error('未找到离线资源，请使用完整构建目录。');
  if (loader.dataset.failed) throw new Error('离线资源载入失败，请检查文件或网络后刷新重试。');
  // Loading the export package must not block the handbook's first render.
  await new Promise<void>((resolve, reject) => {
    const finish = () => { clearTimeout(timeout); loader.removeEventListener('load', loaded); loader.removeEventListener('error', failed); };
    const loaded = () => { finish(); window.__IMS_EXPORT_HTML__ ? resolve() : reject(new Error('离线资源内容不完整。')); };
    const failed = () => { finish(); reject(new Error('无法载入离线资源，请检查 ims-export.js 是否存在。')); };
    const timeout = window.setTimeout(() => { finish(); reject(new Error('离线资源载入超时，请检查网络或文件后重试。')); }, 60000);
    loader.addEventListener('load', loaded, { once: true });
    loader.addEventListener('error', failed, { once: true });
    if (window.__IMS_EXPORT_HTML__) loaded();
  });
  return window.__IMS_EXPORT_HTML__!;
}

export async function exportHandbook(): Promise<'saved' | 'downloaded' | 'cancelled'> {
  let handle: SaveHandle | undefined;
  // Obtain the native handle during the click's user-activation window.
  if (window.showSaveFilePicker && window.isSecureContext && window.top === window.self) {
    try {
      handle = await window.showSaveFilePicker({
        suggestedName: 'IMS-Handbook-v1.0.html',
        types: [{ description: 'IMS 单文件离线手册', accept: { 'text/html': ['.html'] } }],
      });
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return 'cancelled';
    }
  }
  const blob = new Blob([await standaloneHtml()], { type: 'text/html;charset=utf-8' });
  if (handle) {
    const writable = await handle.createWritable();
    await writable.write(blob);
    await writable.close();
    return 'saved';
  }
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'IMS-Handbook-v1.0.html';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 60000);
  return 'downloaded';
}