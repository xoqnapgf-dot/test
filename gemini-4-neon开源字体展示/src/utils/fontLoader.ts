import { FontEntry, FontLoadStatus } from '../types/font';

const MAX_CONCURRENT = 6;
const LOAD_TIMEOUT_MS = 12000;

interface QueueTask {
  key: string;
  font: FontEntry;
  sampleText: string;
  priority: boolean;
  cancelled: boolean;
  resolve: (status: FontLoadStatus) => void;
}

const statusCache = new Map<string, FontLoadStatus>();
const inflightMap = new Map<string, Promise<FontLoadStatus>>();
const injectedStylesheets = new Set<string>();
const queue: QueueTask[] = [];
const listeners = new Set<() => void>();
let activeCount = 0;

function notify() {
  for (const fn of listeners) fn();
}

export function subscribeFontStats(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getFontStatus(id: string): FontLoadStatus {
  return statusCache.get(id) ?? 'idle';
}

export function getLoadedFontCount(): number {
  let count = 0;
  for (const st of statusCache.values()) {
    if (st === 'loaded') count++;
  }
  return count;
}

function injectStylesheet(cssUrl: string, fontId: string): Promise<boolean> {
  if (injectedStylesheets.has(cssUrl)) {
    return Promise.resolve(true);
  }
  return new Promise<boolean>((resolve) => {
    const existing = document.querySelector<HTMLLinkElement>(
      `link[data-specimen-url="${CSS.escape(cssUrl)}"]`
    );
    if (existing) {
      injectedStylesheets.add(cssUrl);
      resolve(true);
      return;
    }

    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = cssUrl;
    link.dataset.specimenFont = fontId;
    link.dataset.specimenUrl = cssUrl;

    const timer = window.setTimeout(() => {
      link.remove();
      resolve(false);
    }, LOAD_TIMEOUT_MS);

    link.onload = () => {
      window.clearTimeout(timer);
      injectedStylesheets.add(cssUrl);
      resolve(true);
    };

    link.onerror = () => {
      window.clearTimeout(timer);
      link.remove();
      resolve(false);
    };

    document.head.appendChild(link);
  });
}

async function executeFontLoad(font: FontEntry, sampleText: string): Promise<FontLoadStatus> {
  const embedded = hasSpecimen(font);
  const family = embedded ? `Specimen-${font.id}` : font.fontFamily;
  let status: FontLoadStatus = 'fallback';
  let timer: number | undefined;
  try {
    if (embedded || await injectStylesheet(font.cssUrl, font.id)) {
      const spec = `${font.fontStyle ?? 'normal'} ${font.fontWeight} 32px "${family}"`;
      const faces = await Promise.race([
        document.fonts.load(spec, sampleText || font.poem),
        new Promise<null>(resolve => {
          timer = window.setTimeout(() => resolve(null), LOAD_TIMEOUT_MS);
        }),
      ]);
      if (faces?.length) status = 'loaded';
    }
  } catch {
    // An invalid font or a blocked host must not count as a loaded specimen.
  } finally {
    window.clearTimeout(timer);
  }
  statusCache.set(font.id, status);
  notify();
  return status;
}

function drainQueue() {
  while (activeCount < MAX_CONCURRENT && queue.length > 0) {
    const task = queue.shift()!;
    if (task.cancelled) continue;

    activeCount++;
    statusCache.set(task.font.id, 'loading');

    const promise = executeFontLoad(task.font, task.sampleText).finally(() => {
      activeCount--;
      inflightMap.delete(task.key);
      drainQueue();
    });

    inflightMap.set(task.key, promise);
    promise.then(task.resolve);
  }
}

export function requestFontLoad(
  font: FontEntry,
  sampleText: string,
  priority = false
): { promise: Promise<FontLoadStatus>; cancel: () => void } {
  const cached = statusCache.get(font.id);
  if (cached === 'loaded') {
    return { promise: Promise.resolve('loaded'), cancel: () => {} };
  }

  const inflight = inflightMap.get(font.id);
  if (inflight) {
    return { promise: inflight, cancel: () => {} };
  }

  // If already queued, bump priority if requested
  const existingIdx = queue.findIndex((t) => t.key === font.id && !t.cancelled);
  if (existingIdx !== -1) {
    const existing = queue[existingIdx];
    if (priority && existingIdx > 0) {
      queue.splice(existingIdx, 1);
      existing.priority = true;
      queue.unshift(existing);
    }
    return {
      promise: new Promise<FontLoadStatus>((resolve) => {
        const prev = existing.resolve;
        existing.resolve = (st) => {
          prev(st);
          resolve(st);
        };
      }),
      cancel: () => {},
    };
  }

  let taskRef: QueueTask | null = null;
  const promise = new Promise<FontLoadStatus>((resolve) => {
    const task: QueueTask = {
      key: font.id,
      font,
      sampleText,
      priority,
      cancelled: false,
      resolve,
    };
    taskRef = task;
    if (priority) {
      queue.unshift(task);
    } else {
      queue.push(task);
    }
  });

  drainQueue();

  return {
    promise,
    cancel: () => {
      if (taskRef && !inflightMap.has(font.id)) {
        taskRef.cancelled = true;
      }
    },
  };
}

// Each poem uses a private alias so UI fonts and online fonts cannot mask a missing file.
const embeddedFamilies = new Set(Array.from(document.fonts, face => face.family.replace(/^["']|["']$/g, '')));

export function hasSpecimen(font: FontEntry): boolean {
  return embeddedFamilies.has(`Specimen-${font.id}`);
}

export function loadExtraGlyphs(font: FontEntry, text: string): void {
  if (!hasSpecimen(font) || !text || text === font.poem) return;
  // Let the browser select only needed unicode ranges, after the local face.
  void injectStylesheet(font.cssUrl, font.id);
}

export function getDisplayFontStack(font: FontEntry): string {
  const fallbackMap: Record<FontEntry['fallbackStack'], string> = {
    serif: '"Songti SC", "STSong", "Noto Serif SC", Georgia, serif',
    'sans-serif': '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif',
    cursive: '"Kaiti SC", "STKaiti", "KaiTi", Georgia, serif',
    monospace: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
  };
  return `"Specimen-${font.id}", "${font.fontFamily}", ${fallbackMap[font.fallbackStack]}, "Noto Sans SC", "Script Labels"`;
}
