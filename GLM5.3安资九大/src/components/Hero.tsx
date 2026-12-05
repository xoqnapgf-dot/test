import { useState } from "react";
import { CHARGES } from "../data/sections";

export function Hero({ onBegin }: { onBegin: () => void }) {
  const [who, setWho] = useState<"state" | "neighbor">("state");
  const [tick, setTick] = useState(0);
  const flip = (w: "state" | "neighbor") => {
    setWho(w);
    setTick((t) => t + 1);
  };
  return (
    <header className="cover manila" id="top">
      <div className="cover-art" aria-hidden="true">
        <img src="./images/hero.jpg" alt="" width={1248} height={832} fetchPriority="high" />
      </div>
      <div className="cover-inner">
        <div className="folder-tab">
          <span>案卷</span>
          <b>№ 09 / 09</b>
          <span>逐条过堂</span>
        </div>
        <div>
          <h1 className="cover-title">换一个人做</h1>
          <p className="cover-sub">
            <span className="mono">九条罪名</span>
            税收是抢劫，通胀是盗窃，选举是诈骗……把国家做的事，换成一个具体的人来做，罪名还成立吗？
          </p>
        </div>
        <div className="switch-row">
          <div className="switch" role="group" aria-label="施动者">
            <span>施动者</span>
            <button type="button" aria-pressed={who === "state"} onClick={() => flip("state")}>
              国家
            </button>
            <button type="button" className="neighbor" aria-pressed={who === "neighbor"} onClick={() => flip("neighbor")}>
              邻居
            </button>
          </div>
          <p className="switch-q">{who === "state" ? "九句话的原版。按一下“邻居”。" : "同一件事，换一个人做。邻居版是作者的转述。"}</p>
        </div>
        <ol className="charges" aria-label="九条罪名">
          {CHARGES.map((c) => (
            <li key={c.id}>
              <span className="num">{c.code}</span>
              <span key={`${who}-${tick}`} className={`txt swap ${who === "neighbor" ? "alt" : ""}`} data-tail={who === "neighbor" ? "。" : undefined}>
                {who === "state" ? c.charge : c.neighbor}
              </span>
            </li>
          ))}
        </ol>
        <div className="cover-foot">
          <button type="button" className="begin" onClick={onBegin}>
            开卷 <span className="arrow" aria-hidden="true">↓</span>
          </button>
          <p className="cover-note">全文约八千五百字。读到哪儿，右边的标签（手机上是“目录”按钮）都能带你跳到任意一节。</p>
        </div>
      </div>
    </header>
  );
}
