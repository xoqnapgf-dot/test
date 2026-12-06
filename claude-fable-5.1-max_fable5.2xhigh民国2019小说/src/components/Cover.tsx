import { bookSub, bookTitle, epigraph } from "../content/story";
import { jumpTo } from "../lib/depth";

const tagline = "一部关于押韵、防空洞与民国的地下说唱传奇";

export function Cover() {
  return (
    <header id="cover" className="relative">
      <div className="wide-wrap pt-6 sm:pt-10 lg:pt-12">
        {/* 顶栏：0 m 地面 */}
        <div className="flex items-center justify-between font-hei text-[13px] tracking-[0.22em] text-ink-3">
          <span>地面 · 0 m</span>
          <span>一九一〇 — 一九一九</span>
        </div>

        {/* 桌面：木刻在左，竖排书名在右（旧书封面的读法）；手机：图在上，书名横排 */}
        <div className="cover-grid mt-6 lg:mt-10">
          <figure className="m-0 cover-fig">
            <img
              className="cover-img"
              src="./images/cover.jpg"
              width={1536}
              height={1024}
              alt="木刻封面：雪夜北平胡同，水果店门口堆着柿子，旁边一座朱红电话亭，一个戴耳机的长衫青年站在亭前"
              fetchPriority="high"
            />
          </figure>
          <div className="cover-titles">
            <h1 className="cover-title lg:vertical">{bookTitle}</h1>
            <span className="seal" aria-label={bookSub}>
              {bookSub}
            </span>
            <p className="cover-sub vertical hidden lg:block m-0">{tagline}</p>
          </div>
          <p className="cover-sub lg:hidden m-0">{tagline}</p>
        </div>

        <div className="mt-10 lg:mt-12 grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end pb-14 lg:pb-20">
          <div className="epigraph max-w-[34rem]">
            {epigraph.map((l, i) => (
              <p key={i} className="m-0">
                {l}
              </p>
            ))}
          </div>
          <div className="flex flex-col items-start lg:items-end gap-3">
            <button type="button" className="dial" onClick={() => jumpTo("ch1")}>
              <span>拨号</span>
              <span className="code" aria-label="1910">
                1910
              </span>
              <span>下坠</span>
            </button>
            <p className="m-0 font-hei text-[13px] tracking-[0.1em] text-ink-3">密码是他输给梁任公那一年</p>
          </div>
        </div>
      </div>
    </header>
  );
}
