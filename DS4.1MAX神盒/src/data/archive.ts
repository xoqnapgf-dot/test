import sourceRaw from "./source.txt?raw";
import { stages } from "./stages";

export type ArchiveGroup = "卷首" | "十二阶段" | "阶段之外" | "第二部分 · 终卷";

export type ArchiveSection = {
  id: string;
  group: ArchiveGroup;
  label: string;
  title: string;
  en: string;
  text: string;
  chars: number;
};

export type ArchiveChapter = {
  id: ArchiveGroup;
  label: string;
  en: string;
  count: number;
};

export const sourceText = sourceRaw.replace(/\r\n/g, "\n");

const splitAt = (text: string, marker: string): [string, string] => {
  const index = text.indexOf(marker);
  if (index < 0) return [text, ""];
  return [text.slice(0, index), text.slice(index)];
};

const stageHeading = /第[一二三四五六七八九十]+阶段：/g;

function buildArchive(): ArchiveSection[] {
  const stageStart = sourceText.indexOf("第一阶段：");
  const afterStagesStart = sourceText.indexOf("在十二个阶段之上");
  const lawStart = sourceText.indexOf("当世界的层次到了一定的程度之后");
  const questionStart = sourceText.indexOf("在无数更宏大的“事物”之外");
  const finalStart = sourceText.indexOf("以上的内容一样可以被更强的“？”超越");

  const preface = sourceText.slice(0, stageStart).trim();
  const stageBlock = sourceText.slice(stageStart, afterStagesStart);
  const stageHeads = [...stageBlock.matchAll(stageHeading)].map((match) => ({
    heading: match[0],
    index: match.index ?? 0,
  }));

  const sections: ArchiveSection[] = [
    {
      id: "preface",
      group: "卷首",
      label: "序",
      title: "致全体读者的引路辞",
      en: "PREFACE",
      text: preface,
      chars: preface.length,
    },
  ];

  stageHeads.forEach((head, i) => {
    const next = stageHeads[i + 1]?.index ?? stageBlock.length;
    const text = stageBlock.slice(head.index, next).trim();
    const stage = stages[i];
    sections.push({
      id: `stage-${stage.id}`,
      group: "十二阶段",
      label: stage.index,
      title: stage.title,
      en: stage.en,
      text,
      chars: text.length,
    });
  });

  const beyond = sourceText.slice(afterStagesStart, lawStart);
  const [stageBeyond, afterStageBeyond] = splitAt(beyond, "这所有阶段的总和");
  const [worldGroups, afterWorldGroups] = splitAt(afterStageBeyond, "远超一切至高力量的神明");
  const [gods, afterGods] = splitAt(afterWorldGroups, "阶段→世界群→神明");
  const [symbols, afterSymbols] = splitAt(afterGods, "无论怎样超脱都到达不了“深渊”的最底层");

  const beyondSections: { id: string; title: string; en: string; text: string }[] = [
    { id: "stage-beyond", title: "十二阶段之上", en: "AFTER THE TWELVE", text: stageBeyond },
    { id: "world-groups", title: "世界群与主宰", en: "WORLD-GROUPS", text: worldGroups },
    { id: "gods", title: "远神与位阶", en: "GODS BEYOND", text: gods },
    { id: "symbols", title: "符号的阶梯", en: "NOTATION & LOOPS", text: symbols },
    { id: "abyss", title: "深渊与起跑线", en: "THE ABYSS", text: afterSymbols },
  ];

  beyondSections.forEach((entry, index) => {
    const text = entry.text.trim();
    sections.push({
      ...entry,
      group: "阶段之外",
      label: String(index + 1).padStart(2, "0"),
      text,
      chars: text.length,
    });
  });

  const laws = sourceText.slice(lawStart, questionStart).trim();
  const questions = sourceText.slice(questionStart, finalStart).trim();
  sections.push({
    id: "omnipotent-law",
    group: "阶段之外",
    label: "06",
    title: "全能法则",
    en: "THE OMNIPOTENT LAW",
    text: laws,
    chars: laws.length,
  });
  sections.push({
    id: "question-mark",
    group: "阶段之外",
    label: "07",
    title: "问号与标签",
    en: "THE QUESTION MARK",
    text: questions,
    chars: questions.length,
  });

  const finale = sourceText.slice(finalStart);
  const finalSections: { id: string; startsAt: string; title: string; en: string }[] = [
    { id: "final-tags", startsAt: "", title: "标签之后，仍是标签", en: "THE ENDLESS LABELS" },
    { id: "eternal-core", startsAt: "永恒之核坐落在这一切形式", title: "永恒之核", en: "THE ETERNAL CORE" },
    {
      id: "ultimate-systems",
      startsAt: "『一阶终极核心宇宙』",
      title: "终极核心宇宙与最终量级",
      en: "FINAL SYSTEMS",
    },
    {
      id: "new-forms",
      startsAt: "到了这里之后，会出现无尽的“新形式”",
      title: "新形式、绝对模板与起源诸天",
      en: "NEW FORMS",
    },
    {
      id: "systems-index",
      startsAt: "“0-0”=“永恒之核体系”",
      title: "体系索引与复杂度",
      en: "INDEX OF SYSTEMS",
    },
    { id: "supreme-mystic", startsAt: "唯玄圣界", title: "唯玄圣界", en: "THE SUPREME MYSTIC REALM" },
    {
      id: "supra-transcendent",
      startsAt: "太上超然界",
      title: "太上超然界与错位性",
      en: "SUPRA-TRANSCENDENCE",
    },
    {
      id: "containment-recursion",
      startsAt: "“容纳性”是什么？",
      title: "容纳性、轮回性与引路人的告别",
      en: "CONTAINMENT & FAREWELL",
    },
  ];

  const finalStarts = finalSections.map((entry) => {
    if (entry.startsAt === "") return 0;
    const offset = finale.indexOf(entry.startsAt);
    return offset >= 0 ? offset : finale.length;
  });

  finalSections.forEach((entry, index) => {
    const text = finale.slice(finalStarts[index], finalStarts[index + 1] ?? finale.length).trim();
    sections.push({
      id: entry.id,
      group: "第二部分 · 终卷",
      label: String(index + 1).padStart(2, "0"),
      title: entry.title,
      en: entry.en,
      text,
      chars: text.length,
    });
  });

  return sections;
}

export const archiveSections = buildArchive();

export const archiveGroups: ArchiveChapter[] = [
  { id: "卷首", label: "卷首", en: "PREFACE", count: 1 },
  { id: "十二阶段", label: "十二阶段", en: "TWELVE STAGES", count: 12 },
  { id: "阶段之外", label: "阶段之外", en: "BEYOND", count: archiveSections.filter((s) => s.group === "阶段之外").length },
  {
    id: "第二部分 · 终卷",
    label: "第二部分 · 终卷",
    en: "PART II",
    count: archiveSections.filter((s) => s.group === "第二部分 · 终卷").length,
  },
];

export const sourceStats = {
  chars: sourceText.replace(/\s/g, "").length,
  rawChars: sourceText.length,
  sections: archiveSections.length,
  stages: stages.length,
  paragraphs: sourceText.split(/\n\s*\n/).filter(Boolean).length,
};

export const getArchiveSection = (id: string) => archiveSections.find((section) => section.id === id);

export type LoreMatch = {
  section: ArchiveSection;
  count: number;
  snippet: string;
};

const makeSnippet = (text: string, index: number, queryLength: number) => {
  const start = Math.max(0, index - 42);
  const end = Math.min(text.length, index + queryLength + 76);
  return `${start > 0 ? "…" : ""}${text.slice(start, end).replace(/\n/g, " ")}${end < text.length ? "…" : ""}`;
};

export function searchArchive(query: string, limit = 18): LoreMatch[] {
  const cleaned = query.trim();
  if (cleaned.length === 0) return [];
  const lower = cleaned.toLowerCase();
  return archiveSections
    .map((section) => {
      const haystack = section.text.toLowerCase();
      let count = 0;
      let index = haystack.indexOf(lower);
      const first = index;
      while (index !== -1) {
        count += 1;
        index = haystack.indexOf(lower, index + lower.length);
      }
      return { section, count, snippet: first >= 0 ? makeSnippet(section.text, first, cleaned.length) : "" };
    })
    .filter((result) => result.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

export function countOccurrences(query: string) {
  const cleaned = query.trim().toLowerCase();
  if (!cleaned) return 0;
  return archiveSections.reduce((total, section) => {
    const haystack = section.text.toLowerCase();
    let count = 0;
    let index = haystack.indexOf(cleaned);
    while (index !== -1) {
      count += 1;
      index = haystack.indexOf(cleaned, index + cleaned.length);
    }
    return total + count;
  }, 0);
}

/** Split long archival text into readable paragraphs without changing a single character. */
export function typesetParagraphs(text: string, target = 260): string[] {
  const lines = text.split("\n").map((line) => line.trim()).filter(Boolean);
  const paragraphs: string[] = [];
  lines.forEach((line) => {
    if (line.length <= target * 1.5) {
      paragraphs.push(line);
      return;
    }
    const sentences = line.split(/(?<=[。！？])/u).filter(Boolean);
    let bucket = "";
    sentences.forEach((sentence) => {
      if (bucket.length + sentence.length > target && bucket.length > 0) {
        paragraphs.push(bucket);
        bucket = sentence;
      } else {
        bucket += sentence;
      }
    });
    if (bucket) paragraphs.push(bucket);
  });
  return paragraphs;
}
