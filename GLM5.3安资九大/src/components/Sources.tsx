import type { Ref } from "react";

interface Props {
  raw: string;
  sectionRef: (el: HTMLElement | null) => void;
}

export function Sources({ raw, sectionRef }: Props) {
  const items = raw
    .split("\n")
    .filter((l) => l.trim())
    .map((l) => {
      const [n, what, url] = l.split("|").map((s) => s.trim());
      return { n, what, url };
    });
  return (
    <section id="s-sources" className="section" data-section="sources" ref={sectionRef as Ref<HTMLElement>}>
      <div className="prose-wrap">
        <header className="charge">
          <div className="charge-row">
            <span className="stamp">附</span>
            <span className="charge-kicker">来源 · 只列文中真正用到的</span>
          </div>
          <h2 className="small">参考来源</h2>
        </header>
        <div className="sources">
          <ol>
            {items.map((it) => (
              <li key={it.n} id={`src-${it.n}`}>
                <div>
                  <span className="what">{it.what}</span>
                  <a href={it.url} target="_blank" rel="noopener noreferrer">
                    {it.url}
                  </a>
                </div>
              </li>
            ))}
          </ol>
          <p className="colophon">
            本页的事实与数字均出自上列来源，正文中以上标编号对应。插图是生成的铜版画风格图片，不是史料。首屏“邻居”版的九句话是作者的转述，不是事实。字体：Noto Serif SC（按用字子集化）、Courier
            Prime。整站无外部请求。
          </p>
        </div>
      </div>
    </section>
  );
}
