import { volume1 } from "./volume1";
import { volume2 } from "./volume2";
import { volume3 } from "./volume3";

export const volumes = [volume1, volume2, volume3];
export const allChapters = volumes.flatMap((v) =>
  v.chapters.map((c) => ({ ...c, volumeId: v.id, volumeOrder: v.order, volumeTitle: v.title, accent: v.accent })),
);

export const series = {
  name: "无顶之盒",
  sub: "渡州三部曲",
  deck: "从《旧神盒世界》到一桩发生在二〇一六年的投毒案",
  statement: "没有最高的那一层，才有必须承担的这一层。",
  count: allChapters.length,
};

export type ChapterWithVolume = (typeof allChapters)[number];
export * from "./types";
export * from "./analysis";
export * from "./characters";
