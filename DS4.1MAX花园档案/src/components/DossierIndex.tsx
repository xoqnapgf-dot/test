import { useState } from "react";
import { ArrowUpRight, Bookmark, BookmarkCheck, Dices } from "lucide-react";
import { characters, type Character } from "../data/archive";
import { useArchive } from "../lib/archive-context";
import { SectionHead } from "./SectionHead";

function SealButton({ character }: { character: Character }) {
  const { isBookmarked, toggleBookmark } = useArchive();
  const sealed = isBookmarked("character", character.id);

  return (
    <button
      className={`seal-btn ${sealed ? "is-sealed" : ""}`}
      aria-pressed={sealed}
      aria-label={sealed ? `取消封存${character.name}` : `封存${character.name}卷宗`}
      onClick={(event) => {
        event.stopPropagation();
        toggleBookmark({
          kind: "character",
          id: character.id,
          title: character.name,
          meta: character.epithet,
        });
      }}
      onKeyDown={(event) => event.stopPropagation()}
    >
      {sealed ? (
        <BookmarkCheck size={13} strokeWidth={1.4} aria-hidden="true" />
      ) : (
        <Bookmark size={13} strokeWidth={1.4} aria-hidden="true" />
      )}
      <span>{sealed ? "已封存" : "封存"}</span>
    </button>
  );
}

export function DossierIndex() {
  const { openDossier, bookmarks } = useArchive();
  const [hovered, setHovered] = useState<string | null>(null);
  const [sealedOnly, setSealedOnly] = useState(false);

  const sealedCharacters = new Set(
    bookmarks.filter((bookmark) => bookmark.kind === "character").map((b) => b.id)
  );
  const visible = sealedOnly
    ? characters.filter((character) => sealedCharacters.has(character.id))
    : characters;

  const pickRandom = () => {
    const pool = sealedOnly ? visible : characters;
    if (!pool.length) return;
    const item = pool[Math.floor(Math.random() * pool.length)];
    openDossier(item.id);
  };

  return (
    <section className="section dossier-section" id="dossiers" aria-labelledby="dossiers-title">
      <div className="shell">
        <div className="section-rule">
          <div className="left">
            <span>01</span>
            <span>在册者 / DOSSIERS</span>
          </div>
          <div className="right">
            <span>ACCESS LEVELS 0—Ⅲ</span>
            <span>08 FILES</span>
          </div>
        </div>

        <SectionHead
          index="01"
          kicker="THE REGISTERED / 八份人物卷宗"
          title={
            <>
              被世界触碰过的
              <br />
              <em>八种方式</em>
            </>
          }
          description={
            <>
              每一份卷宗都有自己的版式、字体与阅读规则：植物学、终端、观测、禁忌、田野、馆藏、推演，以及不可归档。
              <strong>点击任何名字，进入它的专属界面。</strong>右上角的封存按钮会把卷宗保存在这台设备里。
            </>
          }
          actions={
            <>
              <button className="btn btn--outline" onClick={pickRandom}>
                <Dices size={14} strokeWidth={1.4} aria-hidden="true" />
                随机抽取
              </button>
              <span
                style={{
                  fontFamily: "var(--mono)",
                  fontSize: 8,
                  letterSpacing: ".09em",
                  color: "var(--ink-muted)",
                }}
              >
                已封存 {String(sealedCharacters.size).padStart(2, "0")} / 08
              </span>
            </>
          }
        />

        <div className="dossier-toolbar">
          <div className="filters" role="group" aria-label="筛选卷宗">
            <button
              className={`filter-pill ${!sealedOnly ? "is-active" : ""}`}
              onClick={() => setSealedOnly(false)}
              aria-pressed={!sealedOnly}
            >
              全部在册者 <span className="count">{String(characters.length).padStart(2, "0")}</span>
            </button>
            <button
              className={`filter-pill ${sealedOnly ? "is-active" : ""}`}
              onClick={() => setSealedOnly(true)}
              aria-pressed={sealedOnly}
            >
              仅看已封存 <span className="count">{String(sealedCharacters.size).padStart(2, "0")}</span>
            </button>
          </div>
          <span className="dossier-count">
            {sealedOnly ? "SEALED ONLY / " : "COMPLETE REGISTER / "}
            {String(visible.length).padStart(2, "0")} FILES
          </span>
        </div>

        <div className="dossier-list" onMouseLeave={() => setHovered(null)}>
          {visible.map((character) => {
            const sealed = sealedCharacters.has(character.id);
            return (
              <article
                key={character.id}
                className="dossier-row"
                style={
                  {
                    "--accent": character.accent,
                  } as React.CSSProperties
                }
                role="button"
                tabIndex={0}
                aria-label={`打开${character.name}的人物卷宗`}
                onClick={() => openDossier(character.id)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    openDossier(character.id);
                  }
                }}
                onMouseEnter={() => setHovered(character.id)}
                onFocus={(event) => {
                  if (!(event.target as HTMLElement).closest(".seal-btn")) {
                    setHovered(character.id);
                  }
                }}
              >
                <div className="dossier-row-inner">
                  <span className="dossier-row-index" aria-hidden="true">
                    {character.index}
                  </span>
                  <span className="dossier-row-thumb" aria-hidden="true">
                    <img src={character.image} alt="" decoding="async" />
                  </span>
                  <span className="dossier-name-block">
                    <span className="dossier-row-name">{character.name}</span>
                    <span className="dossier-row-en">{character.en}</span>
                  </span>
                  <span className="dossier-role">
                    <strong>{character.epithet}</strong>
                    <span>{character.role}</span>
                  </span>
                  <span className="dossier-actions">
                    <SealButton character={character} />
                    <span className="dossier-open" aria-hidden="true">
                      {sealed ? (
                        <BookmarkCheck size={13} strokeWidth={1.4} />
                      ) : (
                        <ArrowUpRight size={13} strokeWidth={1.4} />
                      )}
                    </span>
                  </span>
                </div>
                <div
                  className={`dossier-peek ${hovered === character.id ? "is-on" : ""}`}
                  data-caption={`${character.index} / ${character.en} / ${character.access}`}
                  aria-hidden="true"
                  style={{ right: `${(characters.indexOf(character) % 3) * 24 + 28}px` }}
                >
                  <img src={character.image} alt="" decoding="async" />
                </div>
              </article>
            );
          })}
          {visible.length === 0 && (
            <div className="dossier-empty">
              <p>NO SEALED FILE / 尚未封存任何卷宗</p>
              <button className="btn btn--ghost" onClick={() => setSealedOnly(false)}>
                返回全部在册者
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
