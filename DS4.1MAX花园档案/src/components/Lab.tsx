import { useState } from "react";
import { ArrowRight, Building2, RotateCcw, Sparkles } from "lucide-react";
import { SectionHead } from "./SectionHead";

type Arrival = "one" | "couples" | "infinite";

const arrivalLabels: Record<Arrival, string> = {
  one: "1 位旅客",
  couples: "5 对夫妇",
  infinite: "∞ 位推销员",
};

function HotelLab() {
  const [arrival, setArrival] = useState<Arrival>("one");
  const [allocated, setAllocated] = useState(false);
  const rooms = Array.from({ length: 12 }, (_, index) => index + 1);

  const occupant = (room: number) => {
    if (!allocated) return { name: `旧客 ${room}`, isNew: false };
    if (arrival === "one") {
      if (room === 1) return { name: "新旅客", isNew: true };
      return { name: `旧客 ${room - 1}`, isNew: false };
    }
    if (arrival === "couples") {
      if (room <= 5) return { name: `夫妇 ${room}`, isNew: true };
      return { name: `旧客 ${room - 5}`, isNew: false };
    }
    if (room % 2 === 1) return { name: `∞客 ${room}`, isNew: true };
    return { name: `旧客 ${room / 2}`, isNew: false };
  };

  const ledger = !allocated
    ? "十二间展示房已全部住满。选择一批新到者，然后按下“安排入住”。"
    : arrival === "one"
      ? "每位旧客右移一间。原 1 号房空出，新旅客入住 1 号。ℵ₀ 仍然住得下一位。"
      : arrival === "couples"
        ? "每位旧客右移五间。1—5 号房空出，五对夫妇刚好填满。有限的新到者不改变“满房”的无穷性。"
        : "每位旧客移至原房号的两倍。所有双号房被旧客占据，无限多个单号房空出来，接待无限多位推销员。";

  return (
    <div className="lab-panel lab-panel--hotel" data-reveal>
      <div className="lab-panel-head">
        <div>
          <span className="kicker">EXHIBIT A / 操作展品</span>
          <h3>无穷旅馆值班簿</h3>
          <p>把有限或无限的新旅客塞进一间“客满”的旅馆，看看前台如何重排房号。</p>
        </div>
        <span className="micro">
          KITA HOTEL
          <br />
          ROOMS: ℵ₀
          <br />
          VACANCY: YES
        </span>
      </div>
      <div className="lab-body">
        <div className="hotel-roof">
          <span className="hotel-sign">KITA HOTEL · 基塔旅馆</span>
        </div>
        <div className="hotel-room-grid" aria-live="polite">
          {rooms.map((room) => {
            const data = occupant(room);
            return (
              <div
                key={room}
                className={`hotel-room ${data.isNew && allocated ? "is-new" : ""}`}
              >
                <span className="num">
                  {String(room).padStart(2, "0")} / ROOM
                </span>
                <span className="who">{data.name}</span>
              </div>
            );
          })}
        </div>
        <p className="lab-ledger">
          <strong>前台记录 / </strong>
          {ledger} <span style={{ opacity: 0.55 }}>（仅展示 12 间，实际为 ℵ₀ 间）</span>
        </p>
        <div className="hotel-controls">
          <div className="segmented" role="group" aria-label="选择新到旅客">
            {(Object.keys(arrivalLabels) as Arrival[]).map((key) => (
              <button
                key={key}
                className={arrival === key ? "is-active" : ""}
                onClick={() => {
                  setArrival(key);
                  setAllocated(false);
                }}
                aria-pressed={arrival === key}
              >
                {arrivalLabels[key]}
              </button>
            ))}
          </div>
          <button
            className="lab-button"
            onClick={() => setAllocated(true)}
            disabled={allocated}
          >
            <Building2 size={12} strokeWidth={1.5} aria-hidden="true" />
            {allocated ? "已入住" : "安排入住"}
          </button>
          {allocated && (
            <button
              className="lab-button lab-button--ghost"
              onClick={() => setAllocated(false)}
              aria-label="重置旅馆演示"
            >
              <RotateCcw size={11} strokeWidth={1.5} aria-hidden="true" />
              重置
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

const digitRows = [
  "52828288",
  "28383829",
  "28388382",
  "38282828",
  "43828282",
  "59263663",
  "47271617",
];

function DiagonalLab() {
  const [constructed, setConstructed] = useState(false);
  const [offset, setOffset] = useState(1);

  const diagonal = digitRows.map((row, index) => row[index]).join("");
  const newNumber = digitRows
    .map((row, index) => String((Number(row[index]) + offset) % 10))
    .join("");

  const construct = () => {
    if (!constructed) {
      setConstructed(true);
      return;
    }
    setOffset((current) => (current % 8) + 1);
  };

  return (
    <div className="lab-panel lab-panel--diagonal" data-reveal>
      <div className="lab-panel-head">
        <div>
          <span className="kicker">EXHIBIT B / 证明展品</span>
          <h3>对角线的猎手</h3>
          <p>假设有人列出了 (0,1) 中的全部实数。沿着对角线逐位加一，你就能造出一个不在表里的小数。</p>
        </div>
        <span className="micro">
          CANTOR, 1891
          <br />
          DOMAIN: (0,1)
          <br />
          RESULT: UNCOUNTABLE
        </span>
      </div>
      <div className="lab-body">
        <div className="diagonal-table" aria-label="实数列表和对角线">
          {digitRows.map((row, rowIndex) => (
            <div className="digit-row" key={row}>
              <span className="row-label">r{rowIndex + 1} 0.</span>
              <span className="digit-cells">
                {row.split("").map((digit, digitIndex) => {
                  const onDiagonal = digitIndex === rowIndex;
                  return (
                    <span
                      key={`${rowIndex}-${digitIndex}`}
                      className={`digit-cell ${onDiagonal ? "is-diagonal" : ""} ${
                        onDiagonal && constructed ? "is-changed" : ""
                      }`}
                    >
                      {constructed && onDiagonal
                        ? String((Number(digit) + offset) % 10)
                        : digit}
                    </span>
                  );
                })}
              </span>
            </div>
          ))}
        </div>

        <div className="diagonal-result" aria-live="polite">
          <span
            className="mono"
            style={{ color: "var(--ink-muted)", fontSize: 7.5 }}
          >
            {constructed ? "NEW REAL / 新实数" : "DIAGONAL / 对角线"}
          </span>
          <span className="value">
            {constructed ? `0.${newNumber}…` : `0.${diagonal}…`}
          </span>
          {constructed && <span className="verdict">∉ 原列表 / NOT LISTED</span>}
        </div>

        <div className="diagonal-actions">
          <button className="lab-button" onClick={construct}>
            <Sparkles size={12} strokeWidth={1.5} aria-hidden="true" />
            {constructed ? "逐位再改写" : "构造新实数"}
            <ArrowRight size={11} strokeWidth={1.5} aria-hidden="true" />
          </button>
          {constructed && (
            <button
              className="lab-button lab-button--ghost"
              onClick={() => {
                setConstructed(false);
                setOffset(1);
              }}
            >
              撤回演示
            </button>
          )}
        </div>
        <p className="lab-caption">
          本演示使用标准的“逐位 +1（模 10）”。原典 P.04 的示例采用另一种“向前进一位”的记法，结论相同。
          新实数与每一行至少有一位不同，因此不可能出现在原列表中。
        </p>
      </div>
    </div>
  );
}

export function Lab() {
  return (
    <section className="section lab" id="lab" aria-labelledby="lab-title">
      <div className="shell">
        <div className="section-rule">
          <div className="left">
            <span>06</span>
            <span>档案实验室 / THE LAB</span>
          </div>
          <div className="right">
            <span>INTERACTIVE / NO AUDIO</span>
            <span>02 EXHIBITS</span>
          </div>
        </div>

        <SectionHead
          index="06"
          kicker="PROOF TOYS FOR FINITE MINDS"
          title={
            <>
              亲手碰一下
              <br />
              <em>不可数</em>
            </>
          }
          description={
            <>
              档案科把两件最常被引用的“证明玩具”做成了可操作的展品。
              <strong>它们并不能让你理解全部的无限，但能让你记住：直觉在这里并不可靠。</strong>
            </>
          }
        />

        <div className="lab-grid">
          <HotelLab />
          <DiagonalLab />
        </div>
      </div>
    </section>
  );
}
