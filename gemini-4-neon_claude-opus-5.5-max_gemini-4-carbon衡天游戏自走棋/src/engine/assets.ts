const IMAGE_PATHS = [
  './images/arena_bg.jpg',
  './images/card_wukong.jpg',
  './images/card_wukong_clone.jpg',
  './images/card_throne.jpg',
  './images/card_izanagi.jpg',
  './images/card_yutu.jpg',
  './images/card_yutu_rage.jpg',
] as const;

class AssetManager {
  private images = new Map<string, HTMLImageElement>();
  private loading = false;
  private loaded = false;

  preload(onProgress?: (done: number, total: number) => void): Promise<void> {
    if (this.loaded) {
      onProgress?.(IMAGE_PATHS.length, IMAGE_PATHS.length);
      return Promise.resolve();
    }
    if (this.loading) {
      return new Promise((resolve) => {
        const timer = window.setInterval(() => {
          if (this.loaded) {
            window.clearInterval(timer);
            resolve();
          }
        }, 50);
      });
    }
    this.loading = true;
    let done = 0;
    const total = IMAGE_PATHS.length;

    return Promise.all(
      IMAGE_PATHS.map(
        (src) =>
          new Promise<void>((resolve) => {
            const img = new Image();
            img.decoding = 'async';
            img.onload = () => {
              this.images.set(src, img);
              done += 1;
              onProgress?.(done, total);
              resolve();
            };
            img.onerror = () => {
              done += 1;
              onProgress?.(done, total);
              resolve();
            };
            img.src = src;
          })
      )
    ).then(() => {
      this.loaded = true;
      this.loading = false;
    });
  }

  get(src?: string): HTMLImageElement | null {
    if (!src) return null;
    const img = this.images.get(src);
    if (img && img.complete && img.naturalWidth > 0) return img;
    return null;
  }
}

export const assets = new AssetManager();
