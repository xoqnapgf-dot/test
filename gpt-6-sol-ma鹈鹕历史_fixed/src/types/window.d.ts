interface Window {
  __pelican?: {
    ready: Promise<void>;
    setTime: (seconds: number) => void;
    frame: (seconds: number, width?: number, height?: number) => string;
    wavBase64: () => Promise<string>;
    audioReport: () => Promise<{ seconds: number; sampleRate: number; peak: number; rms: number; clipped: number }>;
    getTime: () => number;
  };
}