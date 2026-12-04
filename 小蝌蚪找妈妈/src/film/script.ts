/** 60 秒分镜脚本 —— 依照经典课文《小蝌蚪找妈妈》改编 */
export const DURATION = 60;

export type Cue = {
  start: number;
  end: number;
  speaker?: string;
  line: string;
  en?: string;
};

export const CUES: Cue[] = [
  { start: 1.9, end: 5.0, line: "暖和的春天来了，池塘里的冰融化了。", en: "SPRING CAME, AND THE ICE ON THE POND MELTED" },
  { start: 5.0, end: 9.4, line: "青蛙妈妈产下的卵，慢慢地动了起来。", en: "THE EGGS BEGAN TO STIR" },
  { start: 9.4, end: 13.8, line: "变成一群大脑袋、长尾巴的小蝌蚪。", en: "BIG HEADS · GREY BODIES · LONG SWISHING TAILS" },
  { start: 13.8, end: 17.8, speaker: "小蝌蚪", line: "咦？我们的妈妈在哪里呢？" },
  { start: 17.8, end: 21.6, speaker: "小蝌蚪", line: "鲤鱼阿姨，您知道我们的妈妈在哪里吗？" },
  { start: 21.6, end: 25.4, speaker: "鲤鱼妈妈", line: "你们的妈妈四条腿，宽嘴巴。到那边去找吧！" },
  { start: 25.4, end: 29.4, line: "小蝌蚪游哇游，过了几天，长出了两条后腿。", en: "DAYS PASSED · TWO HIND LEGS APPEARED" },
  { start: 29.4, end: 33.0, speaker: "小蝌蚪", line: "四条腿，宽嘴巴……妈妈！妈妈！" },
  { start: 33.0, end: 37.2, speaker: "乌龟", line: "我不是你们的妈妈。你们的妈妈头顶上有两只大眼睛，披着绿衣裳。" },
  { start: 37.2, end: 41.4, line: "又过了几天，小蝌蚪长出了两条前腿。", en: "AND THEN · TWO FRONT LEGS" },
  { start: 41.4, end: 45.6, line: "他们游到荷花旁边，看见荷叶上蹲着一只大青蛙。", en: "BENEATH THE LOTUS, A SHADOW ON THE LEAF" },
  { start: 45.6, end: 49.4, speaker: "小蝌蚪", line: "妈妈！妈妈！" },
  { start: 49.4, end: 53.6, speaker: "青蛙妈妈", line: "好孩子，你们已经长成青蛙了，快跳上来吧！" },
  { start: 53.6, end: 57.4, line: "他们后腿一蹬，向前一跳，蹦到了妈妈身边。", en: "ONE KICK · ONE LEAP · HOME" },
  { start: 57.4, end: 60.1, line: "呱呱，呱呱——池塘里的春天，唱起歌来了。", en: "AND THE WHOLE POND BEGAN TO SING" },
];

export const CHAPTERS = [
  { t: 0, label: "春水" },
  { t: 5, label: "破卵" },
  { t: 13.8, label: "寻母" },
  { t: 17.8, label: "鲤鱼" },
  { t: 25.4, label: "后腿" },
  { t: 29.4, label: "乌龟" },
  { t: 37.2, label: "前腿" },
  { t: 41.4, label: "荷叶" },
  { t: 49.4, label: "相认" },
];

export function cueAt(t: number): Cue | null {
  return CUES.find((c) => t >= c.start && t < c.end) ?? null;
}

export function timecode(t: number) {
  const s = Math.max(0, Math.min(DURATION, t));
  const f = Math.floor((s % 1) * 24);
  return `00:${String(Math.floor(s)).padStart(2, "0")}:${String(f).padStart(2, "0")}`;
}
