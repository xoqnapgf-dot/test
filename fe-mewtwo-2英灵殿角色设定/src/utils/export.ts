import { forms, principles, relics, skills } from "../data/character";
import { world } from "../data/lore";

export function exportArchive() {
  const lines = [
    "# 归墟 · 无冕之主",
    "",
    "原创角色档案 / 版本 1.0",
    "",
    "## 命格与哲学",
    ...principles.flatMap((p) => [`### ${p.number} ${p.title}`, p.text, ""]),
    "## 七重形态",
    ...forms.flatMap((f) => [
      `### ${f.roman} ${f.name} · ${f.title}`,
      `外观：${f.appearance}`,
      `能力：${f.ability}`,
      `代价：${f.cost}`,
      "",
    ]),
    "## 神通与技能",
    ...skills.flatMap((s) => [
      `### ${s.name} · ${s.type}`,
      s.detail,
      `消耗：${s.cost} / 冷却：${s.cooldown} / 范围：${s.range}`,
      `联动：${s.synergy}`,
      "",
    ]),
    "## 神兵与道具",
    ...relics.flatMap((r) => [
      `### ${r.name} · ${r.type}`,
      r.description,
      `效果：${r.effect}`,
      `代价：${r.cost}`,
      `来历：${r.origin}`,
      "",
    ]),
    "## 世界与敌我",
    world.description,
    ...world.factions.flatMap((f) => [
      `### ${f.name}`,
      f.description,
      f.relation,
      "",
    ]),
    "## 命途纪年",
    ...world.timeline.flatMap((t) => [`### ${t.era} · ${t.title}`, t.text, ""]),
  ];
  const blob = new Blob([lines.join("\n")], {
    type: "text/markdown;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "guixu-character-archive.md";
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
