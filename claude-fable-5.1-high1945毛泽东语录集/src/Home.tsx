import { chapters } from "./content/chapters";
import { Img, go, loadLast, useReveal } from "./lib";

const total = chapters.reduce((a, c) => a + c.chars, 0);

export default function Home() {
  useReveal([]);
  const last = loadLast();
  const lastCh = last ? chapters.find((c) => c.id === last) : undefined;

  return (
    <main className="relative">
      {/* ---------- hero ---------- */}
      <section className="relative min-h-[100svh] overflow-hidden">
        <div className="absolute inset-0 overflow-hidden">
          <Img
            name="hero"
            alt="延安窑洞夜景木刻"
            className="woodcut anim-zoom h-full w-full object-cover opacity-90"
            loading="eager"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to bottom, color-mix(in srgb, var(--paper) 55%, transparent) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 45%, var(--paper) 90%), linear-gradient(to right, color-mix(in srgb, var(--paper) 92%, transparent) 0%, color-mix(in srgb, var(--paper) 65%, transparent) 30%, transparent 58%)",
            }}
          />
        </div>

        <div className="relative mx-auto flex min-h-[100svh] max-w-6xl flex-col justify-between px-6 pb-14 pt-8 sm:px-10">
          <header className="flex items-center justify-between text-xs tracking-[0.3em] text-[var(--ink-2)]" style={{ textShadow: "0 0 8px var(--paper), 0 0 2px var(--paper)" }}>
            <span className="anim-fade-in">一部世界线小说</span>
            <nav className="anim-fade-in delay-2 flex gap-5">
              <a href="#/yulu" className="hover:text-[var(--vermilion)]">語錄集全文</a>
              <a href="#/notes" className="hover:text-[var(--vermilion)]">史实与虚构</a>
            </nav>
          </header>

          <div className="mt-16 flex flex-col gap-10 sm:mt-0 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-xl">
              <div className="flex items-start gap-6">
                <h1
                  className="anim-ink vtext font-bold leading-none text-[var(--ink)]"
                  style={{ fontSize: "clamp(4.2rem, 11vw, 8.5rem)", height: "auto", letterSpacing: "0.12em" }}
                >
                  白紙本
                </h1>
                <div className="anim-fade-up delay-2 pt-2">
                  <p className="vtext text-sm text-[var(--ink-2)]" style={{ height: "auto", textShadow: "0 0 6px var(--paper), 0 0 2px var(--paper)" }}>
                    一九四五年秋，延安—重庆
                  </p>
                </div>
              </div>
              <p className="anim-fade-up delay-3 mt-10 max-w-md text-base leading-8 text-[var(--ink-2)]" style={{ textShadow: "0 0 10px var(--paper), 0 0 4px var(--paper)" }}>
                抗战胜利那一天，延安枣园的桌上出现了一本没有作者、没有出版处、没有年月的小书。它用一种谁也不认得的白纸印着九十九条语录，每一条都在骂国家——而且用的是读它的那个人的腔调。
              </p>
              <div className="anim-fade-up delay-4 mt-9 flex flex-wrap items-center gap-4">
                <button className="btn btn-ver" onClick={() => go("#/read/00")}>
                  从头读起
                </button>
                {lastCh && lastCh.id !== "00" && (
                  <button className="btn" onClick={() => go(`#/read/${lastCh.id}`)}>
                    续读 · {lastCh.num} {lastCh.title}
                  </button>
                )}
              </div>
            </div>

            <figure className="anim-fade-up delay-5 max-w-xs self-end font-kai text-[var(--ink-2)] sm:text-right">
              <blockquote className="text-lg leading-9">「自由不絕對，即絕對不自由。」</blockquote>
              <figcaption className="mt-2 text-xs tracking-[0.3em] text-[var(--muted)]">語錄集 · 第一條</figcaption>
            </figure>
          </div>

          <div className="mt-14 flex items-center justify-between text-xs tracking-[0.25em] text-[var(--muted)]">
            <span>全书十二章 · 约 {(total / 10000).toFixed(1)} 万字</span>
            <span className="hidden sm:inline" style={{ animation: "breathe 3s ease-in-out infinite" }}>↓ 目录</span>
          </div>
        </div>
      </section>

      {/* ---------- premise ---------- */}
      <section className="mx-auto max-w-3xl px-6 py-20 sm:px-10">
        <div className="reveal prose-cn">
          <p className="first-para">
            这不是一本关于那本小书从哪里来的小说。它的来历在书里从来没有被解释，读它的人也很快不再追问。它是一本关于“读”的小说：一个五十一岁的人，在他即将赢得一切的前夜，读到一份从他的胜利之后写来的判决书，判决书的每一句都是他二十四岁时相信过、后来亲手埋掉的东西。
          </p>
          <p>
            小说沿着真实的日历走：八月十五日的三封电报，二十八日的那架C-47，桂园的桂花，十月八日军委会礼堂的那句万岁，林园夜里的竹子，十一月的冷汗，一九四六年一月七日落在延安机场的苏联飞机，四月八日的黑茶山，一九四九年六月香山的那篇文章。所有能查的，都查过了；所有查不到的，是小说。两者的边界，附录里写得清楚。
          </p>
        </div>
      </section>

      {/* ---------- table of contents ---------- */}
      <section className="mx-auto max-w-6xl px-6 pb-24 sm:px-10">
        <div className="reveal mb-10 flex items-end justify-between border-b border-[var(--line)] pb-4">
          <h2 className="text-2xl font-bold tracking-[0.3em]">目 录</h2>
          <span className="text-xs tracking-[0.25em] text-[var(--muted)]">自一九四五年八月至一九六四年一月</span>
        </div>
        <ol className="grid gap-x-10 gap-y-3 sm:grid-cols-2">
          {chapters.map((c, i) => (
            <li key={c.id} className="reveal" style={{ transitionDelay: `${(i % 6) * 60}ms` }}>
              <a
                href={`#/read/${c.id}`}
                className="group flex items-center gap-5 border-b border-dashed border-[var(--line)] py-4 transition-colors hover:border-[var(--vermilion)]"
              >
                <div className="h-16 w-24 shrink-0 overflow-hidden rounded-sm bg-[var(--paper-3)]">
                  <Img name={c.image} alt="" className="woodcut h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-3">
                    <span className="font-kai text-sm text-[var(--vermilion)]">{c.num}</span>
                    <span className="text-xl font-bold tracking-[0.15em] transition-colors group-hover:text-[var(--vermilion)]">{c.title}</span>
                  </div>
                  <div className="mt-1 truncate text-xs tracking-wider text-[var(--muted)]">{c.date}</div>
                </div>
                <span className="text-[var(--muted)] transition-transform group-hover:translate-x-1">→</span>
              </a>
            </li>
          ))}
        </ol>

        <div className="reveal mt-14 grid gap-6 sm:grid-cols-2">
          <a href="#/yulu" className="group border border-[var(--line)] p-6 transition-colors hover:border-[var(--vermilion)]">
            <div className="font-kai text-lg">附一 · 語錄集全文</div>
            <p className="mt-2 text-sm leading-7 text-[var(--muted)]">那本白纸书的九十九条，按一九四五年的印法排成繁体。小说里只引了十一条，其余的，读者可以自己替他批。</p>
          </a>
          <a href="#/notes" className="group border border-[var(--line)] p-6 transition-colors hover:border-[var(--vermilion)]">
            <div className="font-kai text-lg">附二 · 史实与虚构</div>
            <p className="mt-2 text-sm leading-7 text-[var(--muted)]">哪些是查证过的史实，哪些是小说的发明，哪一条世界线从哪里开始分岔。逐条列出。</p>
          </a>
        </div>
      </section>

      <footer className="border-t border-[var(--line)] py-10 text-center text-xs tracking-[0.3em] text-[var(--muted)]">
        白紙本 · 一部世界线小说 · 木刻风格插图为本书生成
      </footer>
    </main>
  );
}
