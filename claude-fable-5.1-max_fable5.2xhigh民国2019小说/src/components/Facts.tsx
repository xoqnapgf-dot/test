import { facts } from "../content/story";
import { jumpTo } from "../lib/depth";

export function Facts() {
  return (
    <section id="facts" className="wide-wrap pt-20 lg:pt-28 pb-10 scroll-mt-4" aria-labelledby="facts-title">
      <div className="ch-rule" />
      <div className="mt-6 flex items-end justify-between gap-6 flex-wrap">
        <div>
          <div className="sec-kicker">出口 · 地面 · 0 m</div>
          <h2 id="facts-title" className="sec-title mt-2">
            考据
          </h2>
        </div>
        <p className="m-0 text-[15px] leading-relaxed text-ink-2 max-w-[34rem]">
          左边是查过的史实，右边是本篇动的手脚。人名、年份、那几句日记是真的；手机、摩托、火箭筒和所有歌词不是。
        </p>
      </div>
      <div className="mt-8 border-b border-paper-3">
        {facts.map((f) => (
          <div className="fact-row" key={f.year + f.fact.slice(0, 6)}>
            <div className="fact-year">{f.year}</div>
            <div className="fact-cell">
              <span className="lab">史实</span>
              {f.fact}
            </div>
            <div className="fact-cell fiction">
              <span className="lab">戏说</span>
              {f.fiction}
            </div>
          </div>
        ))}
      </div>
      <p className="mt-5 text-[14px] leading-relaxed text-ink-3 max-w-[48rem]">
        上卷五章依据给定的人物设定与剧情脉络重制（八章并作五章）；下卷四章是顺着上卷往下写的新故事。全部剧情与歌词均为新写。出场人物皆为历史人物的戏说形象，与真人生平无关。
      </p>

      <footer className="mt-16 lg:mt-24 pb-28 grid gap-8 lg:grid-cols-[1fr_auto] items-end">
        <div className="font-hei text-[13px] leading-[1.9] tracking-[0.06em] text-ink-3 max-w-[40rem]">
          <div>字体 · 朱雀仿宋（璇玑造字，OFL）用于书名章题与诗句 · 得意黑（atelierAnchor，OFL）用于歌词与界面 · 思源宋体（OFL）用于正文。三款均按本页用字做了子集。</div>
          <div className="mt-1">插图 · 十张黑白木刻加朱砂一色，为本篇生成，画中无字；“局部”由它们裁出，井底、空椅与拨号表是用代码刻的。</div>
          <div className="mt-1">史照 · 第八章的老照片为 Sidney D. Gamble 摄于 1919 年 6 月 4 日，公有领域，取自 Wikimedia Commons（原件藏杜克大学图书馆）。</div>
          <div className="mt-1">节拍 · 页面内合成，不加载任何音频文件；默认静音。上卷的 BEAT 是鼓机，下卷的“竹板”是板。</div>
        </div>
        <button type="button" className="up-btn" onClick={() => jumpTo("cover")}>
          <span aria-hidden="true">↑</span> 上行 · 回到地面
        </button>
      </footer>
    </section>
  );
}
