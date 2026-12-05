import { vol0, vol1 } from "./data/vol01";
import { vol2, vol3 } from "./data/vol23";
import { vol4, vol5 } from "./data/vol45";
import { coda, vol6, vol7 } from "./data/vol67";
import { Adapt, Colophon, Core, Coverage, Hero, Opening, People, RankCurve, Rules, SecHead, Threads } from "./components/Sections";
import { CodaSection, VolumeSection } from "./components/Volume";
import { MobileNav, Rail, useScrollSpy, type NavItem } from "./components/Nav";

const volumes = [vol0, vol1, vol2, vol3, vol4, vol5, vol6, vol7];

const navItems: NavItem[] = [
  { id: "core", label: "故事核", group: "总纲" },
  { id: "adapt", label: "怎么改的", group: "总纲" },
  { id: "curve", label: "位格曲线", group: "总纲" },
  { id: "people", label: "人物", group: "总纲" },
  { id: "rules", label: "规则", group: "总纲" },
  { id: "opening", label: "开篇", group: "总纲" },
  ...volumes.map((v) => ({ id: v.id, label: `${v.no} · ${v.title}`, sub: `${v.chapters.length}节`, group: "细纲" })),
  { id: "coda", label: "尾声 · 天亮以后", sub: "1节", group: "细纲" },
  { id: "threads", label: "伏笔账本", group: "附录" },
  { id: "coverage", label: "原设定去向", group: "附录" },
];
const navIds = navItems.map((n) => n.id);
const totalChapters = volumes.reduce((s, v) => s + v.chapters.length, 0) + 1;

export default function App() {
  const active = useScrollSpy(navIds);
  return (
    <div className="desk">
      <Hero />
      <div className="page-wrap">
        <aside className="rail-col">
          <Rail items={navItems} active={active} />
        </aside>
        <main className="page">
          <Core />
          <Adapt />
          <RankCurve />
          <People />
          <Rules />
          <Opening />
          <section className="block outline-intro" aria-label="细纲">
            <SecHead n="柒" title="细纲">
              八卷加尾声，共{totalChapters}节。每一节约合连载六到八个小章（两万字上下），全书约两百万字，与原稿“200万字版本”同一量级。
            </SecHead>
          </section>
          {volumes.map((v) => (
            <VolumeSection key={v.id} vol={v} />
          ))}
          <CodaSection ch={coda} />
          <Threads />
          <Coverage />
          <Colophon />
        </main>
      </div>
      <MobileNav items={navItems} active={active} />
    </div>
  );
}
