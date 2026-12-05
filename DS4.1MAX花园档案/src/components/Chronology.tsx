import { useState } from "react";
import { bookFilters, timeline } from "../data/archive";
import { SectionHead } from "./SectionHead";

export function Chronology() {
  const [filter, setFilter] = useState("all");
  const visible = filter === "all" ? timeline : timeline.filter((item) => item.book === filter);

  return (
    <section className="section chronology" id="chronology" aria-labelledby="chronology-title">
      <div className="shell">
        <div className="section-rule">
          <div className="left">
            <span>05</span>
            <span>残页纪年 / CHRONOLOGY</span>
          </div>
          <div className="right">
            <span>NOT A LINEAR TIMELINE</span>
            <span>Pp. 01—46</span>
          </div>
        </div>

        <SectionHead
          index="05"
          kicker="TEN LEAVES FROM A BURNED CALENDAR"
          title={
            <>
              纪年并不向前，
              <br />
              <em>它向深处</em>
            </>
          }
          description={
            <>
              原典并不按时间顺序讲述。以下十则，是档案科依叙述顺序拼出的“可读时间线”，而不是严格年表。
              <strong>切换卷宗，查看不同侧面的同一场历史。</strong>
            </>
          }
        />

        <div className="chronology-toolbar">
          <div className="book-tabs" role="group" aria-label="按原典卷宗筛选纪年">
            {bookFilters.map((book) => (
              <button
                key={book.id}
                className={`book-tab ${filter === book.id ? "is-active" : ""}`}
                onClick={() => setFilter(book.id)}
                aria-pressed={filter === book.id}
              >
                {book.label}
                <span>{book.mark}</span>
              </button>
            ))}
          </div>
          <span className="timeline-count">
            {String(visible.length).padStart(2, "0")} RECORDS / 显示中
          </span>
        </div>

        <div className="timeline">
          {visible.map((item) => (
            <article className="timeline-entry" key={item.code}>
              <div className="timeline-era">
                <b>{item.code}</b>
                {item.era}
              </div>
              <div className="timeline-rail" aria-hidden="true">
                <span className="timeline-node" />
              </div>
              <div className="timeline-card">
                <div className="timeline-card-head">
                  <span className="code">{item.code} / ARCHIVE LEAF</span>
                  <span className="src">{item.source}</span>
                </div>
                <h3>{item.title}</h3>
                <p className="body">{item.body}</p>
                <p className="quote">{item.quote}</p>
              </div>
            </article>
          ))}
        </div>

        <p className="chronology-note">
          <strong>档案注记 / </strong>
          “半世纪前”之后的各条目在原典中不一定按此顺序发生。银之网、花园神祇、分形图等文本彼此交叉，同一人物可能在不同卷宗里处于不同叙事层。
          本页以“可读性”优先，并以出处标签保留不确定性。
        </p>
      </div>
    </section>
  );
}
