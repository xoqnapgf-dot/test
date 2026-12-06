import { roster } from "../content/story";

export function Playbill() {
  return (
    <section id="bill" className="wide-wrap pt-6 pb-10 lg:pb-16" aria-labelledby="bill-title">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <div className="sec-kicker">出场名单 · 按出场先后</div>
          <h2 id="bill-title" className="sec-title mt-2">
            戏单
          </h2>
        </div>
        <p className="m-0 text-[15px] text-ink-2 max-w-[28rem] leading-relaxed">
          十三个人，一家水果店。有名字的都是真名，事迹大半是编的——哪些是真的，请看页尾的考据。
        </p>
      </div>
      <div className="frame-double mt-7 p-3 sm:p-5 bg-paper-2/40">
        <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 list-none m-0 p-0">
          {roster.map((r) => (
            <li className="bill-card" key={r.name}>
              <div className="bill-name">{r.name}</div>
              <div className="bill-tag">{r.tag}</div>
              <p className="bill-line m-0">{r.line}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
