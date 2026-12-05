import type { Unit } from "./types";
import { chaptersA } from "./chaptersA";
import { chaptersB } from "./chaptersB";
import { chaptersC } from "./chaptersC";
import { chaptersD } from "./chaptersD";
import { chaptersE } from "./chaptersE";
import { scenes } from "./scenes";
import { links } from "./links";
import {
  meta,
  readerNote,
  core,
  spine,
  cast,
  rules,
  tolls,
  mysteries,
  cheap,
  craft,
  seeds,
} from "./front";
import { rhythm, unused, pairs, extension, relations, bible, rejected } from "./extra";
import { summary, oneLine, turns, payoffs, retention, secrets, extraScenes } from "./addendum";

export const units: Unit[] = [...chaptersA, ...chaptersB, ...chaptersC, ...chaptersD, ...chaptersE];

export const unitNo = (u: Unit) => (u.kind === "ch" ? `第 ${parseInt(u.id, 10)} 章` : "间章");
export const unitName = (u: Unit) => (u.kind === "int" ? (u.title.split("·")[1] ?? u.title) : u.title);

const clean = (s: string) => s.replace(/\s/g, "").length;

/** 原创内容字数：不含逐字摘录的原文，不含界面文字 */
export function originalChars(): number {
  let n = 0;
  for (const u of units) {
    n += clean(u.title) + clean(u.orig) + clean(u.margin) + clean(u.theme);
    n += u.beats.reduce((a, b) => a + clean(b), 0);
    n += clean(u.lever) + clean(u.turn) + clean(u.hook) + clean(u.note) + clean(u.toll ?? "");
    n += (scenes[u.id] ?? []).reduce((a, b) => a + clean(b), 0);
    const l = links[u.id];
    if (l) n += clean(l.up) + clean(l.down);
  }
  n += clean(meta.logline);
  n += readerNote.items.reduce((a, i) => a + clean(i.h) + clean(i.p), 0);
  n += core.paras.reduce((a, b) => a + clean(b), 0);
  n += spine.reduce((a, s) => a + clean(s.h) + clean(s.p), 0);
  n += cast.reduce(
    (a, p) => a + clean(p.role) + clean(p.place) + clean(p.want) + clean(p.lack) + clean(p.voice) + clean(p.arc),
    0,
  );
  n += rules.reduce((a, r) => a + clean(r.src) + clean(r.how) + clean(r.drives), 0);
  n += tolls.reduce((a, t) => a + clean(t.effect) + clean(t.back), 0);
  n += mysteries.reduce((a, m) => a + clean(m.q) + clean(m.reveal) + clean(m.plant), 0);
  n += cheap.reduce((a, c) => a + clean(c.what) + clean(c.why), 0);
  n += craft.avoided.reduce((a, b) => a + clean(b), 0) + craft.refs.reduce((a, b) => a + clean(b), 0);
  n += craft.uncertain.reduce((a, b) => a + clean(b), 0);
  n += seeds.reduce((a, s) => a + clean(s.plant) + clean(s.pay), 0);
  n += rhythm.points.reduce((a, p) => a + clean(p.h) + clean(p.p), 0);
  n += unused.items.reduce((a, [x, y]) => a + clean(x) + clean(y), 0) + clean(unused.intro);
  n += pairs.items.reduce((a, [x, y]) => a + clean(x) + clean(y), 0);
  n += clean(extension.p);
  n += summary.vols.reduce((a, b) => a + clean(b), 0) + clean(summary.intro);
  n += Object.values(oneLine).reduce((a, b) => a + clean(b), 0);
  n += turns.items.reduce((a, [x, y]) => a + clean(x) + clean(y), 0);
  n += payoffs.items.reduce((a, [x, y]) => a + clean(x) + clean(y), 0);
  n += retention.items.reduce((a, b) => a + clean(b), 0);
  n += Object.values(secrets).reduce((a, b) => a + clean(b), 0);
  n += Object.values(extraScenes).reduce((a, l) => a + l.reduce((x, y) => x + clean(y), 0), 0);
  n += relations.items.reduce((a, i) => a + clean(i.h) + clean(i.p), 0) + clean(relations.intro);
  n += relations.after.items.reduce((a, [x, y]) => a + clean(x) + clean(y), 0);
  n += bible.items.reduce((a, [x, y]) => a + clean(x) + clean(y), 0);
  n += rejected.items.reduce((a, [x, y]) => a + clean(x) + clean(y), 0) + rejected.hooks.reduce((a, [x, y]) => a + clean(x) + clean(y), 0);
  return n;
}

export const tagLabel: Record<string, string> = {
  hook: "钩子",
  payoff: "爽点",
  reversal: "翻面",
  loss: "代价",
  reveal: "揭示",
  rest: "喘息",
};

export const outsideTimeline: { day: string; text: string; ch: string }[] = [
  { day: "31", text: "父亲已经死了三十一天，还没有死完", ch: "1" },
  { day: "35", text: "第五次落屑潮；程素捡到真终屑，读到“致 B”", ch: "2" },
  { day: "36", text: "她进入父亲的最后一秒", ch: "3" },
  { day: "40", text: "全镇表决，五成二通过补丁；父亲成为“未定期者”", ch: "I1" },
  { day: "47", text: "补丁生效，门楣上出现日期", ch: "I1" },
  { day: "53", text: "老宁第一个按期去世；杜衡翻出封口费簿册", ch: "I2" },
  { day: "66", text: "陌生人在湖岸测量；窗台上有四块石头", ch: "I3" },
  { day: "79", text: "梁砚的人围住病房；父亲决定等", ch: "I4" },
  { day: "81", text: "闭合：程素落回，父亲呼出最后一口气", ch: "33–34" },
  { day: "90", text: "葬礼后第九天；读那一页；三周后，新的落屑", ch: "35" },
];
