// Asset manifest + geometry metadata for the infinite-zoom collage engine.
// All images are local, generated assets stored in public/images and referenced
// with relative paths so the build works from any host or straight off disk.

export type LandscapeKey =
  | "snowyMountains"
  | "seaCliffs"
  | "desertDunes"
  | "mistyLake";

export type ObjectKey =
  | "pocketWatch"
  | "cameraLens"
  | "magnifyingGlass"
  | "handMirror";

export type ExtraKey = "hat" | "phone" | "umbrella" | "gramophone" | "key";

export const LANDSCAPE_SRC: Record<LandscapeKey, string> = {
  snowyMountains: "images/snowy_mountains.jpg",
  seaCliffs: "images/sea_cliffs.jpg",
  desertDunes: "images/desert_dunes.jpg",
  mistyLake: "images/misty_lake.jpg",
};

export const OBJECT_SRC: Record<ObjectKey, string> = {
  pocketWatch: "images/pocket_watch.png",
  cameraLens: "images/camera_lens.png",
  magnifyingGlass: "images/magnifying_glass.png",
  handMirror: "images/hand_mirror.png",
};

export const EXTRAS_SHEET_SRC = "images/extras_sheet.png";
export const MAN_WHALE_SHEET_SRC = "images/man_whale_sheet.png";

// Approximate "glass / portal" circle for every vintage object, hand-measured
// against the generated artwork. cx/cy are fractions of the sprite's natural
// width/height, r is a fraction of the sprite's natural width. These do not
// need to be pixel perfect -- the object is always re-centered on this point,
// so the reveal-circle and the artwork stay visually locked together.
export const OBJECT_PORTAL: Record<
  ObjectKey,
  { cx: number; cy: number; r: number; label: string; idle: "swing" | "bob" }
> = {
  pocketWatch: { cx: 0.47, cy: 0.42, r: 0.21, label: "Pocket Watch", idle: "swing" },
  cameraLens: { cx: 0.58, cy: 0.47, r: 0.15, label: "Box Camera Lens", idle: "bob" },
  magnifyingGlass: { cx: 0.49, cy: 0.23, r: 0.25, label: "Magnifying Glass", idle: "bob" },
  handMirror: { cx: 0.49, cy: 0.34, r: 0.23, label: "Hand Mirror", idle: "bob" },
};

export const LANDSCAPE_LABEL: Record<LandscapeKey, string> = {
  snowyMountains: "Snowy Mountains",
  seaCliffs: "Sea Cliffs",
  desertDunes: "Desert Dunes",
  mistyLake: "Misty Lake",
};

// Crop rectangles (fractions of the sheet image) for the five extra cutouts.
export const EXTRAS_CROP: Record<ExtraKey, { x0: number; x1: number }> = {
  hat: { x0: 0.01, x1: 0.195 },
  phone: { x0: 0.205, x1: 0.395 },
  umbrella: { x0: 0.405, x1: 0.595 },
  gramophone: { x0: 0.605, x1: 0.805 },
  key: { x0: 0.815, x1: 0.99 },
};

export const MAN_CROP = { x0: 0.02, x1: 0.31 };
export const WHALE_CROP = { x0: 0.35, x1: 0.98 };

export type LoadedImages = {
  landscapes: Record<LandscapeKey, HTMLImageElement>;
  objects: Record<ObjectKey, HTMLImageElement>;
  extrasSheet: HTMLImageElement;
  manWhaleSheet: HTMLImageElement;
};

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(e);
    img.src = src;
  });
}

export async function loadAllAssets(
  onProgress?: (loaded: number, total: number) => void
): Promise<LoadedImages> {
  const landscapeKeys = Object.keys(LANDSCAPE_SRC) as LandscapeKey[];
  const objectKeys = Object.keys(OBJECT_SRC) as ObjectKey[];
  const total = landscapeKeys.length + objectKeys.length + 2;
  let loaded = 0;
  const tick = () => {
    loaded += 1;
    onProgress?.(loaded, total);
  };

  const landscapeEntries = await Promise.all(
    landscapeKeys.map(async (k) => {
      const img = await loadImage(LANDSCAPE_SRC[k]);
      tick();
      return [k, img] as const;
    })
  );
  const objectEntries = await Promise.all(
    objectKeys.map(async (k) => {
      const img = await loadImage(OBJECT_SRC[k]);
      tick();
      return [k, img] as const;
    })
  );
  const extrasSheet = await loadImage(EXTRAS_SHEET_SRC);
  tick();
  const manWhaleSheet = await loadImage(MAN_WHALE_SHEET_SRC);
  tick();

  return {
    landscapes: Object.fromEntries(landscapeEntries) as Record<LandscapeKey, HTMLImageElement>,
    objects: Object.fromEntries(objectEntries) as Record<ObjectKey, HTMLImageElement>,
    extrasSheet,
    manWhaleSheet,
  };
}
