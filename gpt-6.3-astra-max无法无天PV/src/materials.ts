import ground from './plates/ground.webp';
import iron from './plates/iron.webp';
import spatter from './plates/spatter.webp';
import mark from './plates/mark.webp';
import wu from './plates/wu.webp';
import fa from './plates/fa.webp';
import wu2 from './plates/wu_2.webp';
import tian from './plates/tian.webp';
import timing from './plates/timing.webp';
import slash from './plates/slash.webp';

const paths = { ground, iron, spatter, mark, wu, fa, wu2, tian, timing, slash };
export type Materials = Record<keyof typeof paths, HTMLImageElement>;

export async function loadMaterials(): Promise<Materials> {
  const entries = await Promise.all(Object.entries(paths).map(async ([key, url]) => {
    const image = new Image();
    image.src = url;
    await image.decode();
    return [key, image];
  }));
  return Object.fromEntries(entries);
}