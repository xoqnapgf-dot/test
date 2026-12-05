/**
 * 生成《罪恶世界 · 人设与基础设定档案》DOCX。
 * 用法:  npx tsx scripts/build-docx.ts
 * 数据来源与网站完全相同:src/data/*.ts
 */
import fs from "node:fs";
import path from "node:path";
import {
  AlignmentType,
  BorderStyle,
  Bookmark,
  Document,
  Footer,
  Header,
  HeadingLevel,
  InternalHyperlink,
  LevelFormat,
  Packer,
  PageNumber,
  Paragraph,
  VerticalAlignSection,
  ShadingType,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  TabStopType,
  TextRun,
  WidthType,
} from "docx";
import { CHARACTERS, byId } from "../src/data/characters";
import { GROUPS, parseTag, type Character, type Tag } from "../src/data/types";
import {
  AGES,
  BOARD_EDGES,
  CALLS,
  CHECKS,
  ERRATA,
  HOUSE,
  LAW,
  MOTIFS,
  OVERVIEW,
  PLACES,
  SERIES,
  SOURCES,
  SYNOPSIS,
  TIMELINE,
  TRIO,
} from "../src/data/world";

/* ───────── 版式常量 ───────── */
const INK = "1F2326";
const RED = "9B2C23";
const MUTED = "6E6A60";
const LINE = "D9D0BC";
const PAPER = "F5F0E4";
const PAPER2 = "EFE8D6";
const TAGC: Record<Tag, { fg: string; bg: string }> = {
  原: { fg: "3F5A68", bg: "E2EAEE" },
  新: { fg: "2D6A4D", bg: "E0EFE6" },
  待: { fg: "9A5A12", bg: "F7E9D2" },
};
const W = 9412; // 内容宽度(DXA):A4 - 2×2.2cm

const FONT_BODY = { ascii: "Times New Roman", hAnsi: "Times New Roman", cs: "Times New Roman", eastAsia: "宋体" };
const FONT_HEAD = { ascii: "Calibri", hAnsi: "Calibri", cs: "Calibri", eastAsia: "微软雅黑" };

/* ───────── 小工具 ───────── */
const run = (text: string, o: Partial<ConstructorParameters<typeof TextRun>[0]> & { head?: boolean } = {}) => {
  const { head, ...rest } = o as any;
  return new TextRun({ text, font: head ? FONT_HEAD : FONT_BODY, color: INK, ...rest });
};

function tagRun(tag: Tag) {
  return new TextRun({
    text: ` ${tag} `,
    font: FONT_HEAD,
    bold: true,
    size: 15,
    color: TAGC[tag].fg,
    shading: { type: ShadingType.CLEAR, fill: TAGC[tag].bg, color: "auto" },
  });
}

const P = (children: (TextRun | InternalHyperlink | Bookmark)[] | string, o: any = {}) =>
  new Paragraph({
    children: typeof children === "string" ? [run(children)] : children,
    spacing: { line: 344, after: 70 },
    ...o,
  });

function bullet(s: string) {
  const { tag, text } = parseTag(s);
  const kids: TextRun[] = [];
  if (tag) {
    kids.push(tagRun(tag));
    kids.push(run(" "));
  }
  kids.push(run(text));
  return new Paragraph({
    children: kids,
    numbering: { reference: "bul", level: 0 },
    spacing: { line: 336, after: 50 },
  });
}

const smallLabel = (t: string) =>
  new Paragraph({
    children: [run(t, { head: true, bold: true, size: 19, color: RED })],
    spacing: { before: 140, after: 50 },
    keepNext: true,
  });

let bmCount = 0;
const bookmarks: { id: string; title: string; level: number }[] = [];
function H(level: 1 | 2 | 3, title: string, opt: { toc?: boolean; pageBreak?: boolean } = {}) {
  const id = `bm${++bmCount}`;
  if (opt.toc !== false && level <= 1) bookmarks.push({ id, title, level });
  const hl = level === 1 ? HeadingLevel.HEADING_1 : level === 2 ? HeadingLevel.HEADING_2 : HeadingLevel.HEADING_3;
  return new Paragraph({
    heading: hl,
    pageBreakBefore: opt.pageBreak,
    children: [new Bookmark({ id, children: [new TextRun({ text: title })] })],
  });
}

const thin = { style: BorderStyle.SINGLE, size: 4, color: LINE };
const none = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };

function cell(children: Paragraph[] | string, width: number, o: { fill?: string; bold?: boolean; head?: boolean } = {}) {
  const kids =
    typeof children === "string"
      ? [new Paragraph({ children: [run(children, { size: 19, bold: o.bold, head: o.head })], spacing: { line: 316, after: 30 } })]
      : children;
  return new TableCell({
    width: { size: width, type: WidthType.DXA },
    margins: { top: 70, bottom: 70, left: 110, right: 110 },
    shading: o.fill ? { type: ShadingType.CLEAR, fill: o.fill, color: "auto" } : undefined,
    borders: { top: none, left: none, right: none, bottom: thin },
    children: kids,
  });
}

function table(widths: number[], rows: (Paragraph[] | string)[][], head?: string[]) {
  const trs: TableRow[] = [];
  if (head) {
    trs.push(
      new TableRow({
        tableHeader: true,
        children: head.map((h, i) => cell(h, widths[i], { fill: INK_HEAD, bold: true, head: true })),
      }),
    );
  }
  rows.forEach((r) => trs.push(new TableRow({ cantSplit: true, children: r.map((c, i) => cell(c, widths[i])) })));
  return new Table({
    width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA },
    columnWidths: widths,
    layout: TableLayoutType.FIXED,
    rows: trs,
  });
}
const INK_HEAD = PAPER2;

function factTable(facts: { k: string; v: string; tag?: Tag }[]) {
  const w1 = 1500;
  const w2 = W - w1;
  return new Table({
    width: { size: W, type: WidthType.DXA },
    columnWidths: [w1, w2],
    layout: TableLayoutType.FIXED,
    rows: facts.map((f) => {
      const { tag: t2, text } = parseTag(f.v);
      const tag = f.tag ?? t2;
      const vp: TextRun[] = [];
      if (tag) {
        vp.push(tagRun(tag));
        vp.push(run(" "));
      }
      vp.push(run(text, { size: 20 }));
      return new TableRow({
        cantSplit: true,
        children: [
          cell(f.k, w1, { fill: PAPER, bold: true, head: true }),
          cell([new Paragraph({ children: vp, spacing: { line: 320, after: 30 } })], w2),
        ],
      });
    }),
  });
}

function callout(lines: (string | TextRun[])[], color = RED, fill = PAPER) {
  const paras = lines.map(
    (l) =>
      new Paragraph({
        children: typeof l === "string" ? [run(l, { size: 20 })] : l,
        spacing: { line: 336, after: 60 },
      }),
  );
  return new Table({
    width: { size: W, type: WidthType.DXA },
    columnWidths: [W],
    layout: TableLayoutType.FIXED,
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: W, type: WidthType.DXA },
            margins: { top: 120, bottom: 100, left: 220, right: 200 },
            shading: { type: ShadingType.CLEAR, fill, color: "auto" },
            borders: { left: { style: BorderStyle.SINGLE, size: 24, color }, top: none, right: none, bottom: none },
            children: paras,
          }),
        ],
      }),
    ],
  });
}

const gap = (n = 120) => new Paragraph({ children: [], spacing: { after: n } });

/* ───────── 封面 ───────── */
const cover: (Paragraph | Table)[] = [
  new Paragraph({
    alignment: AlignmentType.LEFT,
    children: [run("SINFUL WORLD · SERIES BIBLE", { head: true, size: 18, color: MUTED, characterSpacing: 60 })],
    spacing: { after: 360 },
  }),
  new Paragraph({
    children: [run("罪恶世界", { head: true, bold: true, size: 132, characterSpacing: 120 })],
    spacing: { after: 60 },
  }),
  new Paragraph({
    children: [run("人设与基础设定档案", { head: true, size: 48, color: RED, characterSpacing: 40 })],
    spacing: { after: 200 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: RED, space: 14 } },
  }),
  new Paragraph({
    children: [run("第一卷《第八瓶水》梗概 · 龙环巷107号 · 续写底稿", { size: 24, color: MUTED })],
    spacing: { before: 200, after: 700 },
  }),
  new Paragraph({
    children: [run("“" + OVERVIEW.quote + "”", { size: 30, italics: true })],
    spacing: { after: 60 },
  }),
  new Paragraph({
    children: [run("——" + OVERVIEW.quoteFrom, { size: 20, color: MUTED })],
    spacing: { after: 900 },
  }),
  table(
    [1700, W - 1700],
    [
      ["版本", "v1.0(基于《第一卷 设定与梗概 定稿版》扩写)"],
      ["用途", "续写小说时的人物与世界依据;不含写作手法,也不复述第一卷的剧情细节"],
      ["标记", "原 = 定稿版已有 · 新 = 本档案补充 · 待 = 尚未决定"],
      ["收录", "世界与地点 / 第一卷梗概 / 人物档案 / 龙环巷107号 / 刘庆舒 / 续写基线 / 速查与核对"],
    ],
  ),
];

/* ───────── 目录(静态,带内部链接,无需更新域) ───────── */
const SECTIONS_ORDER = [
  "零、使用说明与标记",
  "一、作品一页纸",
  "二、第一卷梗概",
  "三、世界与地点",
  "四、时间线",
  "五、人物档案",
  "六、人物关系与称呼",
  "七、龙环巷107号",
  "八、续写基线",
  "九、速查",
  "十、核对记录与待定事项",
];

/* ───────── 正文 ───────── */
const body: (Paragraph | Table)[] = [];
const add = (...x: (Paragraph | Table)[]) => body.push(...x);

// 零
add(H(1, SECTIONS_ORDER[0], { pageBreak: false }));
add(
  P("这份档案是《罪恶世界》系列的“底稿”:世界是什么样,人是谁、多大、怎么说话、背着什么,龙环巷107号长什么样,第一卷到哪里为止。写新一卷之前,先翻它,再落笔。"),
  P("它不是第一卷的复述。第一卷的章节细节、线索排布与写作手法,仍以《第一卷 设定与梗概(定稿版)》为准;这里只保留续写所需的骨架和结论。"),
  smallLabel("标记体系"),
  table(
    [900, 2100, W - 3000],
    [
      [[new Paragraph({ children: [tagRun("原")], spacing: { after: 20 } })], "原稿定稿", "第一卷定稿版已有的设定,视为正史。续写不得违背;如必须改动,请当作“重大改设定”单独记录。"],
      [[new Paragraph({ children: [tagRun("新")], spacing: { after: 20 } })], "本档案补充", "为了让续写有处落笔而新增的设定(刘庆舒、龙环巷107号、各人的年龄与生年等)。可以按需修改,改后更新本档案。"],
      [[new Paragraph({ children: [tagRun("待")], spacing: { after: 20 } })], "尚未决定", "留给续写时拍板的空白。拍板后请把标记改成“新”或“原”。"],
    ],
    ["", "含义", "怎么用"],
  ),
  gap(),
  smallLabel("优先级与使用顺序"),
  bullet("冲突时的优先级:原 > 新 > 待。"),
  bullet("动笔前先看:九、速查(年龄表、母题);五、人物档案里每个人的“硬设定”;八、续写基线里的“已定事实”和“悬案表”。"),
  bullet("年龄统一取两个时点:2016年5月(第一卷案发)与 2026年6月(第二卷起点)。"),
);
add(gap(60), P([run("目录", { head: true, bold: true, size: 24, color: RED })], { spacing: { before: 200, after: 80 } }));
// 目录占位——在最后用真实书签替换
const tocIndex = body.length;

// 一
add(H(1, SECTIONS_ORDER[1], { pageBreak: true }));
add(P(OVERVIEW.intro), gap(60), factTable(OVERVIEW.facts));
add(smallLabel("核心母题"), P(OVERVIEW.motifs.join("  ·  ")));
add(
  smallLabel("三人结构:眼睛、笔、脚"),
  P("长大后的主角团,是一台车的三个部件。续写时,每个场景都可以问一句:这一幕里,谁在看,谁在记,谁在踩油门?"),
  table(
    [1100, 1500, 1100, W - 3700],
    TRIO.map((t) => [t.part, t.name, t.verb, t.note]),
    ["部件", "人物", "职责", "说明"],
  ),
);

// 二
add(H(1, SECTIONS_ORDER[2], { pageBreak: true }));
add(callout([[run("一句话  ", { head: true, bold: true, color: RED, size: 19 }), run(SYNOPSIS.oneLine, { size: 20 })]]), gap(80));
SYNOPSIS.paras.forEach((t) => add(P(t)));
add(
  smallLabel("结构"),
  table(
    [1000, 1800, 2000, W - 4800],
    SYNOPSIS.parts.map((p) => [p.label, p.title, p.date, p.text]),
    ["", "标题", "时间", "概述"],
  ),
  gap(),
  smallLabel("真相(剧透)"),
  callout([SYNOPSIS.truth], INK, PAPER2),
  smallLabel("第一卷结束时的状态(续写的起点)"),
  ...SYNOPSIS.endState.map(bullet),
);

// 三
add(H(1, SECTIONS_ORDER[3], { pageBreak: true }));
add(
  P("渡州市是虚构的:长江中下游的一座江城,一条江把城市分成江北新区和城南老城区。五月湿热,香樟开花,满城一股微呛的香气(香樟花期在四到五月;五月不写蝉鸣)。"),
  bullet("[原] 蕴德中学:城南老城区的公办初中。操场是2015年新铺的塑胶跑道。学校自五月起执行夏季作息:午休到13:50,下午第一节14:00开始。"),
  bullet("[原] 2016年的“饮立方”联网售货机:可收纸币硬币,也可手机扫码;运营后台记录每一笔交易、补货和故障代码。"),
  bullet("[新] 省份刻意不写;车牌、方言、地名,统一以“渡州”和“本省”代之,保留虚构的余量。"),
  gap(60),
  table(
    [1900, 1500, W - 3400 - 600, 600],
    PLACES.map((p) => [p.name, p.area, p.desc, [new Paragraph({ children: [tagRun(p.tag)], spacing: { after: 20 } })]]),
    ["地点", "区域", "说明", ""],
  ),
);

// 四
add(H(1, SECTIONS_ORDER[4], { pageBreak: true }));
add(
  P("大事记只列“续写会用到的坐标”。第一卷当天的逐分钟时间线不在此重复。"),
  table(
    [1500, W - 1500 - 600, 600],
    TIMELINE.map((t) => [t.when, t.text, [new Paragraph({ children: [tagRun(t.tag)], spacing: { after: 20 } })]]),
    ["时间", "事件", ""],
  ),
);

// 五
add(H(1, SECTIONS_ORDER[5], { pageBreak: true }));
add(P("每位人物按同一格式:基本信息 → 分块设定 → 关系 → 口吻 → 硬设定(不可改)→ 续写钩子。第一卷人物只记结论,不记过程。"));

function charSection(c: Character) {
  add(
    new Paragraph({
      heading: HeadingLevel.HEADING_3,
      children: [
        new TextRun({ text: c.name }),
        ...(c.sub ? [new TextRun({ text: `  ·  ${c.sub}`, color: MUTED, size: 22 })] : []),
      ],
    }),
  );
  add(
    new Paragraph({
      children: [
        run(c.role, { head: true, size: 19, color: MUTED }),
        ...(c.line ? [run("      “" + c.line.replace(/^[(（]|[)）]$/g, "") + "”", { italics: true, size: 19, color: RED })] : []),
      ],
      spacing: { after: 80 },
    }),
  );
  add(factTable([...c.facts, { k: "状态", v: c.lifeText }, ...(c.tokenNote ? [{ k: "信物", v: c.tokenNote }] : [])]));
  c.blocks.forEach((b) => {
    add(smallLabel(b.title));
    b.items.forEach((i) => add(bullet(i)));
  });
  if (c.rel?.length) {
    add(smallLabel("关系"));
    c.rel.forEach((r) => add(bullet(`${byId(r.to).name}:${r.note}`)));
  }
  if (c.voice) {
    add(smallLabel("口吻"), P(c.voice));
  }
  if (c.canon?.length) {
    add(smallLabel("硬设定(不可改)"));
    c.canon.forEach((i) => add(bullet(i)));
  }
  if (c.hooks?.length) {
    add(smallLabel("续写钩子"));
    c.hooks.forEach((i) => add(bullet(i)));
  }
  add(gap(160));
}

let gi = 0;
for (const g of GROUPS) {
  const list = CHARACTERS.filter((c) => c.group === g.id);
  const full = list.filter((c) => c.tier !== "minor");
  const minor = list.filter((c) => c.tier === "minor");
  gi++;
  add(H(2, `5.${gi}  ${g.name}`, { toc: false }));
  full.forEach(charSection);
  if (minor.length) {
    add(
      smallLabel("次要人物"),
      table(
        [1500, 1900, W - 3400 - 1400, 1400],
        minor.map((c) => {
          const f = c.facts.map((x) => (x.k === "说明" ? x.v : `${x.k}:${x.v}`)).join(" ");
          // 保留来源标记,但换成易读的〔原〕〔新〕〔待〕
          const text = f.replace(/\[(原|新|待)\]\s*/g, "〔$1〕");
          return [c.name, c.role, text, c.lifeText];
        }),
        ["人物", "身份", "说明", "状态"],
      ),
      gap(),
    );
  }
}

// 六
add(H(1, SECTIONS_ORDER[6], { pageBreak: true }));
const nm = (id: string) => byId(id).name;
add(
  smallLabel("关系速览"),
  table(
    [1800, 1800, W - 3600],
    BOARD_EDGES.map((e) => [nm(e.a), nm(e.b), e.label]),
    ["人物", "人物", "关系"],
  ),
  gap(),
  smallLabel("称呼表(谁怎么叫谁)"),
  table(
    [1500, 1500, W - 3000 - 600, 600],
    CALLS.map((c) => [c.from, c.to, c.call, [new Paragraph({ children: [tagRun(c.tag)], spacing: { after: 20 } })]]),
    ["说话人", "对象", "称呼", ""],
  ),
);

// 七
add(H(1, SECTIONS_ORDER[7], { pageBreak: true }));
add(callout([HOUSE.lede], RED, PAPER), gap(60), factTable(HOUSE.facts));
add(smallLabel("房子的历史"), ...HOUSE.history.map(bullet));
add(smallLabel("龙环巷"), ...HOUSE.lane.map(bullet));
add(smallLabel(HOUSE.law.title));
HOUSE.law.paras.forEach((t) => add(P(t)));
HOUSE.law.cover.forEach((t) => add(bullet(t)));
add(smallLabel("布局"));
[...HOUSE.floors].reverse().forEach((f) => {
  add(
    new Paragraph({ children: [run(`${f.name}  ·  ${f.short}`, { head: true, bold: true, size: 20 })], spacing: { before: 100, after: 40 }, keepNext: true }),
    table([2000, W - 2000], f.rooms.map((r) => [r.name, r.desc])),
  );
});
add(
  new Paragraph({ children: [run("室外", { head: true, bold: true, size: 20 })], spacing: { before: 100, after: 40 }, keepNext: true }),
  table([2000, W - 2000], HOUSE.outdoors.map((r) => [r.name, r.desc])),
);
add(smallLabel("107号的规矩"), table([2800, W - 2800], HOUSE.rules.map((r) => [r[0], r[1]])));
add(smallLabel("业务"), table([2800, W - 2800], HOUSE.services.map((r) => [r[0], r[1]])));
add(smallLabel("经费"), ...HOUSE.money.map(bullet));

// 八
add(H(1, SECTIONS_ORDER[8], { pageBreak: true }));
add(smallLabel("第二卷起点:已定事实"), ...SERIES.fixed.map(bullet));
add(
  smallLabel("悬案与伏笔"),
  table(
    [1900, W - 1900 - 3000 - 600, 3000, 600],
    SERIES.open.map((o) => [o.title, o.known, o.ask, [new Paragraph({ children: [tagRun(o.tag)], spacing: { after: 20 } })]]),
    ["悬案", "已知", "要问的问题", ""],
  ),
  gap(),
  smallLabel("第二卷三条路线(建议,非定稿)"),
  P("下面三条路线是写作者的参考,不是定论。它们共同的底线是:第一卷已经写定的事实不能被推翻——只能被重新理解。"),
);
SERIES.routes.forEach((r) => {
  add(callout([[run(`路线${r.id} · ${r.name}`, { head: true, bold: true, size: 20, color: RED }), run(`   (${r.sub})`, { size: 19, color: MUTED })], r.text], RED, PAPER), gap(80));
});
add(
  smallLabel("候补角色池(未入正史)"),
  P("下列角色尚未登场,只是为续写预留的可选“零件”,使用与否、改名与否,皆由写作者定。"),
  table([1600, 2600, W - 4200], SERIES.pool.map((p) => [p.name, p.role, p.text]), ["名字", "身份", "用法"]),
);

// 九
add(H(1, SECTIONS_ORDER[9], { pageBreak: true }));
add(
  smallLabel("年龄速查"),
  table(
    [1900, 1900, 900, 900, W - 5600],
    AGES.map((a) => [a.name, a.born, a.a16, a.a26, a.note ?? ""]),
    ["人物", "生日", "2016", "2026", "备注"],
  ),
  gap(),
  smallLabel("母题与数字"),
  table([1500, W - 1500], MOTIFS.map((m) => [m.sym, m.text])),
  gap(),
  smallLabel("法律与医学背景(写作时照此执行)"),
  table([2200, W - 2200 - 2400, 2400], LAW.map((l) => [l.title, l.text, l.src]), ["主题", "要点", "依据"]),
);

// 十
add(H(1, SECTIONS_ORDER[10], { pageBreak: true }));
add(
  P("下面是整理本档案时做过的核对,以及发现的需要补丁的地方。通过 = 与原稿或公开资料对得上;新增 = 本档案补充设定时核实的现实依据。"),
  smallLabel("核对记录"),
  table([2900, 900, W - 3800], CHECKS.map((c) => [c.item, c.result, c.note]), ["项目", "结果", "说明"]),
  gap(),
  smallLabel("发现的问题与补丁"),
  table(
    [500, 2300, 3300, W - 6100],
    ERRATA.map((e) => [String(e.n), e.title, e.detail, e.fix]),
    ["#", "问题", "描述", "处理"],
  ),
  gap(),
  smallLabel("资料来源"),
  ...SOURCES.map((s) => bullet(s)),
  gap(200),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [run("—— 档案完 ——", { head: true, size: 19, color: MUTED })],
  }),
);

// 目录替换
const toc: Paragraph[] = bookmarks.map(
  (b) =>
    new Paragraph({
      children: [
        new InternalHyperlink({
          anchor: b.id,
          children: [run(b.title, { size: 21 })],
        }),
      ],
      spacing: { line: 320, after: 40 },
      indent: { left: 200 },
    }),
);
body.splice(tocIndex, 0, ...toc);

/* ───────── 文档 ───────── */
const doc = new Document({
  creator: "《罪恶世界》设定档案",
  title: "罪恶世界 · 人设与基础设定档案",
  description: "第一卷《第八瓶水》梗概、龙环巷107号、人物档案与续写基线",
  styles: {
    default: { document: { run: { font: FONT_BODY, size: 21, color: INK } } },
    paragraphStyles: [
      {
        id: "Heading1",
        name: "Heading 1",
        basedOn: "Normal",
        next: "Normal",
        quickFormat: true,
        run: { font: FONT_HEAD, size: 38, bold: true, color: INK },
        paragraph: {
          spacing: { before: 240, after: 200 },
          outlineLevel: 0,
          keepNext: true,
          border: { bottom: { style: BorderStyle.SINGLE, size: 10, color: RED, space: 6 } },
        },
      },
      {
        id: "Heading2",
        name: "Heading 2",
        basedOn: "Normal",
        next: "Normal",
        quickFormat: true,
        run: { font: FONT_HEAD, size: 28, bold: true, color: RED },
        paragraph: { spacing: { before: 360, after: 140 }, outlineLevel: 1, keepNext: true },
      },
      {
        id: "Heading3",
        name: "Heading 3",
        basedOn: "Normal",
        next: "Normal",
        quickFormat: true,
        run: { font: FONT_HEAD, size: 30, bold: true, color: INK },
        paragraph: {
          spacing: { before: 300, after: 40 },
          outlineLevel: 2,
          keepNext: true,
          border: { left: { style: BorderStyle.SINGLE, size: 24, color: RED, space: 8 } },
        },
      },
    ],
  },
  numbering: {
    config: [
      {
        reference: "bul",
        levels: [
          {
            level: 0,
            format: LevelFormat.BULLET,
            text: "•",
            alignment: AlignmentType.LEFT,
            style: { paragraph: { indent: { left: 360, hanging: 240 } }, run: { color: RED } },
          },
        ],
      },
    ],
  },
  sections: [
    {
      properties: {
        page: { size: { width: 11906, height: 16838 }, margin: { top: 1247, bottom: 1247, left: 1247, right: 1247 } },
        verticalAlign: VerticalAlignSection.CENTER,
      },
      children: cover as any,
    },
    {
      properties: {
        page: {
          size: { width: 11906, height: 16838 },
          margin: { top: 1400, bottom: 1250, left: 1247, right: 1247, header: 600, footer: 560 },
        },
      },
      headers: {
        default: new Header({
          children: [
            new Paragraph({
              tabStops: [{ type: TabStopType.RIGHT, position: W }],
              border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: LINE, space: 4 } },
              children: [
                run("罪恶世界 · 人设与基础设定档案", { head: true, size: 16, color: MUTED }),
                run("\tv1.0", { head: true, size: 16, color: MUTED }),
              ],
            }),
          ],
        }),
      },
      footers: {
        default: new Footer({
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [
                run("— ", { head: true, size: 16, color: MUTED }),
                new TextRun({ children: [PageNumber.CURRENT], font: FONT_HEAD, size: 16, color: MUTED }),
                run(" —", { head: true, size: 16, color: MUTED }),
              ],
            }),
          ],
        }),
      },
      children: body as any,
    },
  ],
});

const out = "public/罪恶世界_人设与基础设定档案_v1.docx";
const buf = await Packer.toBuffer(doc);
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, buf);
// 站点用 vite-plugin-singlefile 内联资源,Vite 不把 .docx 当资源,所以以 base64 的 TS 模块形式交给前端
fs.mkdirSync("src/assets", { recursive: true });
fs.writeFileSync(
  "src/assets/bible-docx.ts",
  `// 由 scripts/build-docx.ts 生成,请勿手改\nexport const docxBase64 = "${buf.toString("base64")}";\n`,
);
console.log("written", out, (buf.length / 1024).toFixed(1) + " KB");
