import { ArrowUpRight } from "lucide-react";
import { locations } from "../data/archive";
import { useArchive } from "../lib/archive-context";
import { SectionHead } from "./SectionHead";
import { SceneFor } from "./scenes";

export function Atlas() {
  const { openLocation } = useArchive();

  return (
    <section className="section atlas" id="atlas" aria-labelledby="atlas-title">
      <div className="shell">
        <div className="section-rule">
          <div className="left">
            <span>02</span>
            <span>坐标与场所 / ATLAS</span>
          </div>
          <div className="right">
            <span>05 COORDINATES</span>
            <span>MAP NOT TO SCALE</span>
          </div>
        </div>

        <SectionHead
          index="02"
          kicker="PLACES THAT REFUSE TO BE PLACES"
          title={
            <>
              不可靠的
              <br />
              <em>坐标</em>
            </>
          }
          description={
            <>
              有些地点可以抵达，有些只能被叙述。旅馆是解释无限的工具，网络是关系本身的形状，
              陈列馆则是把宇宙做成展品的房间。<strong>五张坐标图以五种视觉语言重绘。</strong>
            </>
          }
          aside={
            <div className="atlas-hint">
              <span aria-hidden="true" />
              点击任一坐标，进入现场档案
              <em>FIELD RECORD / 05</em>
            </div>
          }
        />

        <div className="atlas-grid">
          {locations.map((location) => (
            <button
              key={location.id}
              className={`atlas-card atlas-card--${location.visual}`}
              style={{ "--accent": location.accent } as React.CSSProperties}
              onClick={() => openLocation(location.id)}
              aria-label={`打开坐标档案：${location.name}`}
              data-reveal
            >
              {location.image && (
                <span className="atlas-card-bg" aria-hidden="true">
                  <img src={location.image} alt="" decoding="async" />
                </span>
              )}
              {location.visual !== "hotel" && (
                <span className="atlas-scene-overlay" aria-hidden="true">
                  <SceneFor visual={location.visual} />
                </span>
              )}
              {location.image && <span className="atlas-card-z" aria-hidden="true" />}

              <span className="atlas-card-top">
                <span className="idx">{location.index}</span>
                <span className="coords">{location.coordinates}</span>
              </span>

              <span className="atlas-card-inner">
                <span className="atlas-card-eyebrow">{location.category}</span>
                <h3>
                  {location.name}
                  <em>{location.en}</em>
                </h3>
                <p>{location.summary}</p>
                <span className="atlas-card-foot">
                  <span>
                    {location.facts[0]?.label} / {location.facts[0]?.value}
                  </span>
                  <span className="arrow" aria-hidden="true">
                    <ArrowUpRight size={12} strokeWidth={1.4} />
                  </span>
                </span>
              </span>
            </button>
          ))}
        </div>

        <p className="atlas-footnote">
          <span>ARCHIVE NOTE / </span>
          旅馆、网络与陈列馆均非现实地理。原典未给出可核对的地图；本页视觉是以叙述为单位的“坐标化”，
          用以区分证据、推演与比喻，不构成对现实地点或物理尺度的主张。
        </p>
      </div>
    </section>
  );
}
