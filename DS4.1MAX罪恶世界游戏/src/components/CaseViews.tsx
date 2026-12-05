import { useMemo, useState, type CSSProperties } from "react";
import {
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronRight,
  CircleHelp,
  Eye,
  FileSearch,
  Film,
  Lock,
  Network,
  Play,
  Search,
  Users,
  X,
} from "lucide-react";
import {
  characters,
  evidence as allEvidence,
  evidenceById,
  timeline as timelineEntries,
  characterById,
} from "../data/caseData";
import { useGame } from "../state/GameContext";
import type {
  Character,
  Evidence,
  TimelineEntry,
  Tone,
  ViewId,
} from "../types";
import { cn } from "../utils/cn";
import {
  EvidenceGlyph,
  FieldLabel,
  Modal,
  SheetHeader,
  Stamp,
  VideoModal,
} from "./ui";

const toneColor: Record<Tone, string> = {
  red: "rgba(164,58,43,.75)",
  gold: "rgba(156,123,70,.8)",
  teal: "rgba(73,110,103,.8)",
  ink: "rgba(60,72,61,.8)",
  green: "rgba(92,111,84,.8)",
};

/* -------------------------------------------------------------------------- */
/*                                  EVIDENCE                                  */
/* -------------------------------------------------------------------------- */

export function EvidenceView({ showToast }: { showToast: (text: string) => void }) {
  const { save, markEvidenceViewed, totalEvidence } = useGame();
  const [filter, setFilter] = useState("全部");
  const [query, setQuery] = useState("");
  const [openItem, setOpenItem] = useState<Evidence | null>(null);
  const [videoOpen, setVideoOpen] = useState(false);

  const categories = ["全部", "现场", "物证", "影像", "证言", "文书"];
  const counts = useMemo(() => {
    const map: Record<string, number> = { 全部: allEvidence.length };
    categories.slice(1).forEach((cat) => {
      map[cat] = allEvidence.filter((item) => item.category === cat).length;
    });
    return map;
  }, [categories]);

  const visible = useMemo(
    () =>
      allEvidence.filter((item) => {
        const matchesCategory = filter === "全部" || item.category === filter;
        const unlocked = save.evidence.includes(item.id);
        const haystack = `${item.name} ${item.short} ${item.source} ${item.tags.join(" ")}`;
        const matchesQuery =
          !query.trim() || haystack.toLowerCase().includes(query.trim().toLowerCase());
        return matchesCategory && (matchesQuery || (!unlocked && query.length === 0));
      }),
    [filter, query, save.evidence],
  );

  const showDetail = (item: Evidence) => {
    setOpenItem(item);
    markEvidenceViewed(item.id);
  };

  return (
    <>
      <div className="view-head">
        <div>
          <div className="view-kicker">Exhibits & Documents / 物证与文书</div>
          <h1 className="view-title">证物袋里的八瓶水</h1>
          <p className="view-sub">
            每一件物证都在它被发现的那一刻改变了意义。未解封的卡片只显示归档类别，不会提前告诉你答案。
          </p>
        </div>
        <div className="view-meta">
          <span>
            <FileSearch size={11} />
            已收集 {save.evidence.length}/{totalEvidence}
          </span>
          <span>
            <Eye size={11} />
            已阅 {save.viewedEvidence.length}
          </span>
          <Stamp sub="CHAIN OF CUSTODY">证物</Stamp>
        </div>
      </div>

      <div className="section-body">
        <div className="filter-row">
          <div className="filter-tabs" role="tablist" aria-label="物证分类">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={filter === cat}
                className={cn("filter-tab", filter === cat && "active")}
                onClick={() => setFilter(cat)}
              >
                {cat}
                <span>{counts[cat] ?? 0}</span>
              </button>
            ))}
          </div>
          <label className="search-box">
            <Search />
            <input
              type="search"
              placeholder="检索编号、地点、关键词…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="检索物证"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="清空检索"
                style={{ opacity: 0.5 }}
              >
                <X size={12} />
              </button>
            ) : null}
          </label>
        </div>

        {visible.length === 0 ? (
          <div className="empty-state">
            <CircleHelp />
            没有找到对应的物证。换一个关键词，或者回到卷宗里继续勘验。
          </div>
        ) : (
          <div className="evidence-grid">
            {visible.map((item, index) => {
              const unlocked = save.evidence.includes(item.id);
              const unread = save.unread.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  className={cn("evidence-card", !unlocked && "locked")}
                  style={
                    {
                      "--tone": toneColor[item.tone],
                      animationDelay: `${Math.min(index * 25, 240)}ms`,
                    } as CSSProperties
                  }
                  onClick={() => {
                    if (!unlocked) {
                      showToast(
                        `「${item.no}」尚未解封，继续审阅卷宗或在现场勘验。`,
                      );
                      return;
                    }
                    showDetail(item);
                  }}
                  aria-label={unlocked ? `查看 ${item.name}` : "未解封物证"}
                >
                  <span className="evidence-glyph">
                    <EvidenceGlyph visual={item.visual} />
                  </span>
                  {unread ? <i className="unread-dot" /> : null}
                  <div className={cn(!unlocked && "card-locked-content")}>
                    <div className="evidence-top">
                      <span className="evidence-no">
                        {unlocked ? item.no : "EXHIBIT · SEALED"}
                      </span>
                      <span className="evidence-date">
                        {unlocked ? item.date : "未解封"}
                      </span>
                    </div>
                    <h3>{unlocked ? item.name : "封存在证物柜里"}</h3>
                    <p className="source">
                      {unlocked ? item.source : item.category + " / 待归档"}
                    </p>
                    <p className="short">
                      {unlocked
                        ? item.short
                        : "继续阅读案卷，或在现场影像上勘验相关细节后，这件物证才会被正式收入本卷。"}
                    </p>
                  </div>
                  <div className="card-foot">
                    {unlocked ? (
                      <div className="tags">
                        {item.tags.slice(0, 2).map((tag) => (
                          <span className="tag" key={tag}>
                            {tag}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="locked-label">
                        <Lock size={9} />
                        待发现
                      </span>
                    )}
                    <span className="open-mark">
                      {unlocked ? <ArrowUpRight size={11} /> : <Lock size={10} />}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        <div className="evidence-summary">
          <span>
            共登记 <b>{allEvidence.length}</b> 件 · 已收入 <b>{save.evidence.length}</b> 件 ·
            尚有 <b>{allEvidence.length - save.evidence.length}</b> 件封存
          </span>
          <span>鉴定单位：渡州市公安局刑事科学技术研究所</span>
        </div>
      </div>

      <Modal
        open={Boolean(openItem)}
        onClose={() => setOpenItem(null)}
        labelledBy="evidence-detail-title"
      >
        {openItem ? (
          <>
            <SheetHeader
              eyebrow={`${openItem.no} / EXHIBIT · ${openItem.category}`}
              title={openItem.name}
              subtitle={openItem.short}
              id="evidence-detail-title"
            >
              <div className="modal-meta-row">
                <span className="tag tag-red">{openItem.date}</span>
                {openItem.tags.map((tag) => (
                  <span className="tag" key={tag}>
                    {tag}
                  </span>
                ))}
              </div>
            </SheetHeader>
            <div className="modal-body">
              {openItem.video ? (
                <div className="evidence-video-thumb">
                  <img
                    src="images/classroom-dusk.jpg"
                    alt="四十七秒视频重建画面"
                  />
                  <button
                    type="button"
                    className="video-play"
                    onClick={() => setVideoOpen(true)}
                  >
                    <span className="circle">
                      <Play size={18} />
                    </span>
                    <span>播放卷宗影像重建 · 00:47</span>
                  </button>
                </div>
              ) : null}
              <div className="modal-field">
                <FieldLabel>来源 / SOURCE</FieldLabel>
                <p>{openItem.source}</p>
              </div>
              <div className="modal-field">
                <FieldLabel>卷宗摘要 / RECORD</FieldLabel>
                <p>{openItem.detail}</p>
              </div>
              <div className="modal-field">
                <FieldLabel>侦查意义 / SIGNIFICANCE</FieldLabel>
                <p className="significance">{openItem.significance}</p>
              </div>
              {openItem.redactedLine ? (
                <div className="modal-field">
                  <FieldLabel>原始记录 / REDACTED</FieldLabel>
                  <p className="mono" style={{ letterSpacing: ".06em", color: "#776c5a" }}>
                    {openItem.redactedLine}
                  </p>
                </div>
              ) : null}
              <div className="modal-meta-row" style={{ marginTop: 4 }}>
                <EvidenceGlyph visual={openItem.visual} />
                <span className="mono" style={{ fontSize: 7, color: "#938672" }}>
                  入库：渡州市局物证室 / 涂改无效
                </span>
              </div>
            </div>
            <div className="modal-footer">
              <span className="mono">CASE 001 · 第八瓶水 · CHAIN 07</span>
              <div style={{ display: "flex", gap: 7 }}>
                {openItem.video ? (
                  <button
                    type="button"
                    className="btn btn-red btn-sm"
                    onClick={() => setVideoOpen(true)}
                  >
                    <Film size={12} />
                    播放影像
                  </button>
                ) : null}
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setOpenItem(null)}
                >
                  合上证物袋
                </button>
              </div>
            </div>
          </>
        ) : null}
      </Modal>

      <VideoModal open={videoOpen} onClose={() => setVideoOpen(false)} />
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*                                   PEOPLE                                   */
/* -------------------------------------------------------------------------- */

const factions = ["全部", "核心", "涉案人", "警务", "关系人"] as const;

export function PeopleView({ onNavigate }: { onNavigate: (view: ViewId) => void }) {
  const { save } = useGame();
  const [filter, setFilter] = useState<(typeof factions)[number]>("全部");
  const [selected, setSelected] = useState<Character | null>(null);

  const people = useMemo(
    () =>
      characters.filter(
        (person) => filter === "全部" || person.faction === filter,
      ),
    [filter],
  );

  const secretUnlocked = (person: Character) =>
    !person.secretNeeds || save.evidence.includes(person.secretNeeds);

  return (
    <>
      <div className="view-head">
        <div>
          <div className="view-kicker">Persons of Interest / 人物档案</div>
          <h1 className="view-title">每一个名字都有背面</h1>
          <p className="view-sub">
            卷宗里的人不是线索的容器。点开一张卡片，会看见他做过的事、说过的话，以及物证解封之后才显露的那一面。
          </p>
        </div>
        <div className="view-meta">
          <span>
            <Users size={11} />
            在册 {characters.length} 人
          </span>
          <span>
            <FileSearch size={11} />
            已解封 {characters.filter((p) => secretUnlocked(p)).length}
          </span>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => onNavigate("board")}
          >
            <Network size={12} />
            关系网
          </button>
        </div>
      </div>

      <div className="section-body">
        <div className="filter-row">
          <div className="filter-tabs" role="tablist" aria-label="人物分类">
            {factions.map((faction) => {
              const count =
                faction === "全部"
                  ? characters.length
                  : characters.filter((person) => person.faction === faction).length;
              return (
                <button
                  key={faction}
                  type="button"
                  role="tab"
                  aria-selected={filter === faction}
                  className={cn("filter-tab", filter === faction && "active")}
                  onClick={() => setFilter(faction)}
                >
                  {faction}
                  <span>{count}</span>
                </button>
              );
            })}
          </div>
          <span
            className="mono"
            style={{ fontSize: 7, color: "#8f826f", letterSpacing: ".04em" }}
          >
            人物关系不构成定罪证据
          </span>
        </div>

        <div className="people-grid">
          {people.map((person, index) => (
            <button
              key={person.id}
              type="button"
              className="person-card"
              style={{ animationDelay: `${Math.min(index * 24, 240)}ms` }}
              onClick={() => setSelected(person)}
              aria-label={`打开 ${person.name} 的档案`}
            >
              <div
                className={cn("person-photo", !person.portrait && "monogram")}
              >
                {person.portrait ? (
                  <img src={person.portrait} alt={`${person.name}档案照`} />
                ) : (
                  <span className="monogram-letter">{person.initials}</span>
                )}
                <span className="photo-code">P-{index + 1} / 7B</span>
                <span className="status-stamp">{person.status}</span>
              </div>
              <div className="person-info">
                <h3>
                  {person.name}
                  <small>{person.alias}</small>
                </h3>
                <p className="role">{person.role}</p>
                <p className="short">{person.short}</p>
                <div className="meta-line">
                  <span>{person.age}</span>
                  <span>{secretUnlocked(person) ? "档案已解密" : "部分密封"}</span>
                </div>
              </div>
            </button>
          ))}
        </div>

        <div className="timeline-note" style={{ marginTop: 19 }}>
          提示：推演板上的每一条红线都不是“系统答案”。它们只是你暂时愿意相信的联系。真正的判断，要在物证与推演里完成。
        </div>
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        labelledBy="person-detail-title"
        className="wide"
      >
        {selected ? (
          <>
            <div className="modal-header">
              <div className="modal-eyebrow">
                PERSON OF INTEREST / {selected.faction}
              </div>
              <div className="person-detail-hero" style={{ marginTop: 13 }}>
                <div
                  className={cn(
                    "person-detail-portrait",
                    !selected.portrait && "monogram",
                  )}
                >
                  {selected.portrait ? (
                    <img src={selected.portrait} alt={`${selected.name}档案照`} />
                  ) : (
                    <span className="monogram-letter">{selected.initials}</span>
                  )}
                </div>
                <div className="person-detail-intro">
                  <div className="age">
                    {selected.age} · {selected.role}
                  </div>
                  <h2 className="modal-title" id="person-detail-title">
                    {selected.name}
                  </h2>
                  <p>{selected.bio}</p>
                  <div className="person-detail-quote">
                    “{selected.quote}”
                  </div>
                </div>
              </div>
              <div className="modal-meta-row">
                <span className="tag tag-red">{selected.status}</span>
                {selected.tags.map((tag) => (
                  <span className="tag" key={tag}>
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            <div className="modal-body">
              <div className="modal-field">
                <FieldLabel>关系 / RELATIONS</FieldLabel>
                <div className="relation-list">
                  {selected.relation.map((id) => {
                    const relation = characterById(id);
                    if (!relation) return null;
                    return (
                      <button
                        key={id}
                        type="button"
                        className="relation-pill"
                        onClick={() => setSelected(relation)}
                      >
                        <i />
                        {relation.name}
                        <span style={{ opacity: 0.5, fontSize: 8 }}>
                          {relation.role.slice(0, 10)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="modal-field">
                <FieldLabel>卷宗补注 / SEALED NOTE</FieldLabel>
                <div className="secret-box">
                  {secretUnlocked(selected) ? (
                    <>
                      <div className="revealed">{selected.secret}</div>
                      {selected.secretNeeds ? (
                        <div
                          className="mono"
                          style={{
                            marginTop: 8,
                            fontSize: 6.5,
                            color: "#9b8b74",
                            display: "flex",
                            alignItems: "center",
                            gap: 4,
                          }}
                        >
                          <Check size={9} />
                          依据：{evidenceById(selected.secretNeeds)?.name}
                        </div>
                      ) : null}
                    </>
                  ) : (
                    <div className="secret-locked">
                      <Lock size={14} />
                      <span>
                        这一页仍然封着。需要先找到「
                        {selected.secretNeeds
                          ? evidenceById(selected.secretNeeds)?.name
                          : "相关物证"}
                        」并收入卷宗。
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <span className="mono">
                档案已核 · {selected.tags.join(" / ")}
              </span>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setSelected(null)}
              >
                合上人物页
                <ChevronRight size={12} />
              </button>
            </div>
          </>
        ) : null}
      </Modal>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*                                  TIMELINE                                  */
/* -------------------------------------------------------------------------- */

function isVisible(entry: TimelineEntry, collected: string[]) {
  return (entry.needs ?? []).every((need) => collected.includes(need));
}

export function TimelineView() {
  const { save } = useGame();
  const [keyOnly, setKeyOnly] = useState(false);
  const items = useMemo(
    () => (keyOnly ? timelineEntries.filter((entry) => entry.key) : timelineEntries),
    [keyOnly],
  );
  const years = useMemo(() => {
    const map = new Map<string, TimelineEntry[]>();
    items.forEach((entry) => {
      const year = entry.date.slice(0, 4);
      const existing = map.get(year) ?? [];
      existing.push(entry);
      map.set(year, existing);
    });
    return Array.from(map.entries());
  }, [items]);

  const unlockedCount = timelineEntries.filter((entry) =>
    isVisible(entry, save.evidence),
  ).length;

  return (
    <>
      <div className="view-head">
        <div>
          <div className="view-kicker">Chronology / 事件时间线</div>
          <h1 className="view-title">把时间摊平</h1>
          <p className="view-sub">
            同一条时间线上，藏着三件事：谁在什么时候得到了什么，谁在什么时候失去了什么，以及大人们在哪一刻决定不再看下去。
          </p>
        </div>
        <div className="view-meta">
          <span>
            <CalendarDays size={11} />
            {unlockedCount}/{timelineEntries.length} 条已证实
          </span>
          <span>
            <Network size={11} />
            2015 — 2026
          </span>
        </div>
      </div>

      <div className="section-body">
        <div className="timeline-toolbar">
          <div className="timeline-legend">
            <span>
              <i className="key" /> 关键节点
            </span>
            <span>
              <i /> 已证实
            </span>
            <span style={{ opacity: 0.6 }}>
              <Lock size={8} /> 待解封
            </span>
          </div>
          <button
            type="button"
            className={cn("filter-tab", keyOnly && "active")}
            onClick={() => setKeyOnly((value) => !value)}
            aria-pressed={keyOnly}
          >
            <CircleHelp size={10} />
            只看关键节点
          </button>
        </div>

        <div className="timeline-shell">
          {years.map(([year, entries]) => (
            <div key={year}>
              <div className="timeline-year">
                <span>{year}</span>
                <i />
                <b>
                  {year === "2026"
                    ? "THE NEXT CASE"
                    : year === "2015"
                      ? "BEFORE THE WATER"
                      : "THE FRIDAY"}
                </b>
              </div>
              {entries.map((entry) => {
                const visible = isVisible(entry, save.evidence);
                return (
                  <article
                    key={entry.id}
                    className={cn(
                      "timeline-entry",
                      entry.key && "key",
                      !visible && "timeline-locked",
                    )}
                  >
                    <span className="timeline-date">
                      {entry.date.slice(5)}
                      {entry.time ? (
                        <>
                          <br />
                          {entry.time}
                        </>
                      ) : null}
                    </span>
                    <span className="timeline-dot" aria-hidden="true" />
                    <div className="timeline-card">
                      <div className="timeline-card-head">
                        <h4>
                          {visible ? entry.title : "封存记录 · 等待证据"}
                        </h4>
                        <span
                          className={cn(
                            "timeline-kind",
                            entry.key && "key",
                          )}
                        >
                          {visible ? entry.kind : "待证实"}
                        </span>
                      </div>
                      <p>
                        {visible
                          ? entry.detail
                          : "这一条记录与尚未收入卷宗的物证有关。继续阅读与勘验后，时间线会自动补全。"}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          ))}
        </div>

        <div className="timeline-note">
          {unlockedCount === timelineEntries.length
            ? "时间线已经完整。现在你可以回到推演板，用你自己的顺序把它们连起来。"
            : "有些节点仍然空着。这不是遗漏，而是卷宗在等你在现场找到能证明它的那一件东西。"}
          {save.verdict.caseClosed ? (
            <span style={{ color: "var(--red-deep)" }}>
              {" "}
              结案后新增：二〇二六年六月一日，吉苑路十七号。
            </span>
          ) : null}
        </div>
      </div>
    </>
  );
}

