import { useState } from 'react';
import { M, Rich } from '../math';

/* ---------- 图一：路 ---------- */

type Stop = { ord: string; story: string; sys: string; ch?: string };
const STOPS: Stop[] = [
  { ord: 'ω', story: '头一道门（七岁那年岚站的地方）', sys: 'Q，PA$^{−}$', ch: '第一章' },
  { ord: 'ε_0', story: '曾祖父第一种新记号的头一道门', sys: 'PA，ACA$_0$', ch: '第一、三章' },
  { ord: 'ζ_0', story: '十二张门牌比成「一处」（也是头一张退信落点）', sys: 'ACA$_0$+$∀X∃Y$ TJ$(ω,X,Y)$', ch: '第三、四章' },
  { ord: 'Γ_0', story: '祖父改用格子的地方', sys: 'ATR$_0$', ch: '第一、五章' },
  { ord: 'SVO', story: '不限格数的尽头', sys: '($Π^1_2$-BI)$^0$；在 ACA$_0$ 上克鲁斯卡尔定理 $↔$ SVO 良序', ch: '第一、五章' },
  { ord: 'LVO', story: '祖父的拐杖', sys: 'TID，TID$_1$，FIT', ch: '第三、五章' },
  { ord: 'BH', story: '高处那座塔挤成一团（单层折叠的尽头）', sys: 'KP，ID$_1$，CZF，无参数 $Π^1_1$-CA$_0$', ch: '第六、七章' },
  { ord: 'ψ_0(Ω_ω)', story: '门那么多层的那边做号', sys: '$Π^1_1$-CA$_0$，ID$_{<ω}$', ch: '第七章' },
  { ord: 'ψ_0(ε_{Ω_ω+1})', story: '那上面再叠到塔追上自己', sys: 'ID$_ω$，$Π^1_1$-CA+BI', ch: '第七章' },
  { ord: 'ψ(ε_{I+1})', story: '数不到也挤不到的那边（不可达）', sys: 'KPi，$Δ^1_2$-CA+BI', ch: '第八章' },
  { ord: 'ψ_Ω(ψ_{χ_{ε_{M+1}}(0)}(0))', story: '不跳步的走法都踩上的那边（马洛）', sys: 'KPM', ch: '第八章' },
  { ord: 'Ψ_Ω^0(ε_{K+1})', story: '红黑墨标对子的那边（弱紧）', sys: 'KP+$Π_3$-反射', ch: '第八章' },
  { ord: '…', story: '$Π^1_2$-CA$_0$、$Z_2$、ZFC 的证明论序数都在这一段（尚未公认审定）', sys: '', ch: '前沿' },
];

function Ticks({ n = 6, scale = 9 }: { n?: number; scale?: number }) {
  // 越靠近下一道门越密：几何递减的间距
  const gaps = Array.from({ length: n }, (_, i) => Math.max(1.5, scale * Math.pow(0.68, i)));
  return (
    <div className="ticks" aria-hidden>
      {gaps.map((g, i) => (
        <span key={i} style={{ marginTop: `${g}px` }} />
      ))}
    </div>
  );
}

export function RoadFigure() {
  const [eye, setEye] = useState<'rule' | 'walk'>('rule');
  const [open, setOpen] = useState<number | null>(5);
  return (
    <figure className="fig">
      <div className="fig-head">
        <span className="fig-no">图一</span>
        <span className="fig-title">路：从家门口到那边</span>
      </div>
      <div className="seg sticky-seg" role="group" aria-label="换一双眼睛看">
        <button className={eye === 'rule' ? 'on' : ''} onClick={() => setEye('rule')}>
          老邝的眼睛（只认规矩）
        </button>
        <button className={eye === 'walk' ? 'on' : ''} onClick={() => setEye('walk')}>
          走路的眼睛（站在外面）
        </button>
      </div>
      <ol className="road">
        <li className="road-home">
          <span className="dot home" />
          <span className="stop-name">家（<M>0</M>）</span>
        </li>
        {STOPS.map((s, i) => (
          <li key={i} className="road-stop">
            <Ticks />
            <button
              className={`stop ${open === i ? 'open' : ''}`}
              onClick={() => setOpen(open === i ? null : i)}
              aria-expanded={open === i}
            >
              <span className="dot" />
              <span className="stop-ord">
                <M>{s.ord}</M>
              </span>
              <span className="stop-name">
                <Rich text={s.story} />
              </span>
            </button>
            {open === i && (s.sys || s.ch) && (
              <div className="stop-detail">
                {s.sys && (
                  <div>
                    对应系统：<Rich text={s.sys} />
                  </div>
                )}
                {s.ch && <div>正文：{s.ch}</div>}
              </div>
            )}
          </li>
        ))}
        <li className={`road-cliff ${eye}`}>
          <Ticks n={8} scale={10} />
          <div className="cliff-mark">
            <span className="dot cliff" />
            <span className="stop-ord">
              <M>{'ω_1^{CK}'}</M>
            </span>
            <span className="stop-name">
              {eye === 'rule'
                ? '崖：所有门牌都停在它前头，越靠越近，没有一张过得去（共可数多个）'
                : '坡：站在外面，一列普通的步子（ω 那么多步）就逼到了，脚下和别的门没两样'}
            </span>
          </div>
        </li>
        <li className={`road-beyond ${eye}`}>
          {eye === 'rule' ? (
            <div className="beyond-hidden">规矩（任何程序）都写不到这一段。</div>
          ) : (
            <>
              <Ticks n={5} scale={8} />
              <div className="beyond-text">
                <Rich text="叫不出名字的门，一道接一道（共 $ℵ_1$ 个，比崖前多得多；每一处自身仍是可数序数）" />
              </div>
              <Ticks n={5} scale={8} />
            </>
          )}
        </li>
        <li className="road-end">
          <span className="road-gap" aria-hidden />
          <div className="nabian">
            <span className="dot far" />
            <span className="stop-ord">
              <M>{'ω_1'}</M>
            </span>
            <span className="stop-name">那边：不在路上。任何数得过来的走法都到不了（在可数选择公理下共尾数为 <M>ω_1</M>）</span>
          </div>
        </li>
      </ol>
      <figcaption>
        相邻两道门之间的刻度越往下越密：往前过一道门要走一整串没有最后一步的步子。点击任意一站可展开对应系统。间距只表示先后，不表示「多远」。切换上方「两双眼睛」，看同一处在规矩里是崖、在路上是坡。
      </figcaption>
    </figure>
  );
}

/* ---------- 图二：圈落在哪 ---------- */

type Mode = 'none' | 'stick' | 'omega';

type Idx = {
  id: string;
  labelOmega: string;
  labelStick: string;
  landOmega: string;
  landStick: string;
  reasonOmega: string;
  reasonStick: string;
  onlyOmega?: boolean;
};

const IDX: Idx[] = [
  { id: '0', labelOmega: '0', labelStick: '0', landOmega: 'ε_0', landStick: 'ε_0', reasonOmega: '起点经加乘次方写不到的头一处', reasonStick: '起点经加乘次方写不到的头一处' },
  { id: '1', labelOmega: '1', labelStick: '1', landOmega: 'ε_1', landStick: 'ε_1', reasonOmega: '圈里能用 $0$ 号圈（$ε_0$），跨到下一个 $ε$ 数', reasonStick: '圈里能用 $0$ 号圈（$ε_0$），跨到下一个 $ε$ 数' },
  { id: 'z0', labelOmega: 'ζ_0', labelStick: 'ζ_0', landOmega: 'ζ_0', landStick: 'ζ_0', reasonOmega: '号数追上了值本身（$ε_{ζ_0} = ζ_0$）', reasonStick: '号数追上了值本身（$ε_{ζ_0} = ζ_0$）' },
  { id: 'g0', labelOmega: 'Γ_0', labelStick: 'Γ_0', landOmega: 'ζ_0', landStick: 'ζ_0', reasonOmega: '卡住：$ζ_0$ 不在圈里，号挑到 $Γ_0$ 也只是挂在圈外的牌子', reasonStick: '卡住：$ζ_0$ 不在圈里，号挑到 $Γ_0$ 也只是挂在圈外的牌子' },
  { id: 'W', labelOmega: 'Ω', labelStick: 'κ', landOmega: 'ζ_0', landStick: 'ζ_0', reasonOmega: '仍落在 $ζ_0$，但 $Ω$ 在圈里，所以 $ζ_0 = ψ(Ω)$ 终于能被下一个圈取用', reasonStick: '仍落在 $ζ_0$，但拐杖 $κ$ 在圈里，所以 $ζ_0$ 终于能被下一个圈取用' },
  { id: 'W1', labelOmega: 'Ω+1', labelStick: 'κ+1', landOmega: 'ε_{ζ_0+1}', landStick: 'ε_{ζ_0+1}', reasonOmega: '踩着 $ψ(Ω) = ζ_0$ 跨过去，落在 $ζ_0$ 后头第一个 $ε$ 数', reasonStick: '踩着 $ψ_κ(κ) = ζ_0$ 跨过去，落在 $ζ_0$ 后头第一个 $ε$ 数' },
  { id: 'W2', labelOmega: 'Ω·2', labelStick: 'κ·2', landOmega: 'ζ_1', landStick: 'ζ_1', reasonOmega: '在号里翻了一整轮，远大于外面的 $ζ_0·2$', reasonStick: '在号里翻了一整轮，仍在拐杖前面' },
  { id: 'Wp2', labelOmega: 'Ω^2', labelStick: 'κ^2', landOmega: 'η_0', landStick: 'η_0', reasonOmega: '第三种记号的头一道门 $φ(3,0)$', reasonStick: '第三种记号的头一道门 $φ(3,0)$' },
  { id: 'WW', labelOmega: 'Ω^Ω', labelStick: 'κ^κ', landOmega: 'Γ_0', landStick: 'Γ_0', reasonOmega: '祖父改用格子的地方 $φ(1,0,0)$', reasonStick: '祖父改用格子的地方，仍在拐杖前面' },
  { id: 'WW2', labelOmega: 'Ω^{Ω^2}', labelStick: 'κ^{κ^2}', landOmega: 'φ(1,0,0,0)', landStick: 'φ(1,0,0,0)', reasonOmega: '阿克曼序数（1951），四格起点', reasonStick: '阿克曼序数（1951），仍在拐杖前面' },
  { id: 'WWw', labelOmega: 'Ω^{Ω^ω}', labelStick: 'κ^{κ^ω}', landOmega: 'SVO', landStick: 'SVO', reasonOmega: '小维布伦序数（有限格数的尽头）', reasonStick: '小维布伦序数，仍在拐杖前面' },
  { id: 'WWW', labelOmega: 'Ω^{Ω^Ω}', labelStick: 'κ^{κ^κ}', landOmega: 'LVO', landStick: 'ε_{LVO+1}', reasonOmega: '稳稳落在拐杖（LVO）那里，没有越过去', reasonStick: '越过拐杖！圈盖满了 $κ$ 以下全部且含 $κ$ 本身，直接跳到 $ε_{LVO+1}$' },
  { id: 'eW1', labelOmega: 'ε_{Ω+1}', labelStick: 'ε_{κ+1}', landOmega: 'BH', landStick: 'ε_{LVO+1}', reasonOmega: '单层折叠尽头（巴赫曼–霍华德序数），再往后恒定不动', reasonStick: '规矩在上一张已失效', onlyOmega: true },
];

const MARKS_OMEGA = ['ε_0', 'ε_1', 'ζ_0', 'ε_{ζ_0+1}', 'ζ_1', 'η_0', 'Γ_0', 'φ(1,0,0,0)', 'SVO', 'LVO', 'BH'];
const MARKS_STICK = ['ε_0', 'ε_1', 'ζ_0', 'ε_{ζ_0+1}', 'ζ_1', 'η_0', 'Γ_0', 'φ(1,0,0,0)', 'SVO', 'LVO', 'ε_{LVO+1}'];

export function RingFigure() {
  const [mode, setMode] = useState<Mode>('omega');
  const [selId, setSelId] = useState<string>('WWW');

  const visibleIdx = mode === 'stick' ? IDX.filter((x) => !x.onlyOmega) : IDX;
  const current = visibleIdx.find((x) => x.id === selId) ?? visibleIdx[visibleIdx.length - 1];

  const getLand = (x: Idx) => {
    if (mode === 'none') return x.id === '0' || x.id === '1' ? x.landOmega : 'ζ_0';
    if (mode === 'stick') return x.landStick;
    return x.landOmega;
  };

  const getLabel = (x: Idx) => (mode === 'stick' ? x.labelStick : x.labelOmega);
  const land = getLand(current);
  const pile = visibleIdx.filter((x) => getLand(x) === land).length;
  const marks = mode === 'stick' ? MARKS_STICK : MARKS_OMEGA;
  const crossed = mode === 'stick' && current.id === 'WWW';

  const reason =
    mode === 'none'
      ? current.id === '0' || current.id === '1'
        ? current.reasonOmega
        : '圈里没有任何高处常数，$ζ_0$ 永远进不了圈，往后所有号全卡在 $ζ_0$'
      : mode === 'stick'
        ? current.reasonStick
        : current.reasonOmega;

  return (
    <figure className="fig">
      <div className="fig-head">
        <span className="fig-no">图二</span>
        <span className="fig-title">
          圈落在哪：<M>{mode === 'stick' ? 'ψ_κ(α)' : 'ψ(α)'}</M>（马多尔式）
        </span>
      </div>
      <div className="seg" role="group" aria-label="圈里放什么常数">
        <button className={mode === 'none' ? 'on' : ''} onClick={() => setMode('none')}>
          没有高处
        </button>
        <button className={mode === 'stick' ? 'on' : ''} onClick={() => { setMode('stick'); if (selId === 'eW1') setSelId('WWW'); }}>
          放进拐杖 <M>{'κ = LVO'}</M>
        </button>
        <button className={mode === 'omega' ? 'on' : ''} onClick={() => setMode('omega')}>
          放进那边 <M>{'Ω = ω_1'}</M>
        </button>
      </div>
      <div className="chips" role="group" aria-label="选圈的号">
        {visibleIdx.map((x) => (
          <button key={x.id} className={`chip ${current.id === x.id ? 'on' : ''}`} onClick={() => setSelId(x.id)}>
            <M>{getLabel(x)}</M>
          </button>
        ))}
      </div>
      <p className={`fig-readout ${crossed ? 'warn' : ''}`} aria-live="polite">
        号 <M>{getLabel(current)}</M> 的圈 → 落在{' '}
        <strong>
          <M>{land}</M>
        </strong>
        {pile > 1 ? `（这一排号里有 ${pile} 个落在同一处）` : ''}
        <span className="fig-reason">
          <Rich text={reason} />
        </span>
      </p>
      <ol className="marks">
        {marks.map((m) => {
          const isStick = mode === 'stick' && m === 'LVO';
          const isPast = mode === 'stick' && m === 'ε_{LVO+1}';
          return (
            <li key={m} className={`${m === land ? 'hit' : ''} ${isStick ? 'stick-mark' : ''} ${isPast ? 'past-mark' : ''}`}>
              <span className="mk-dot" />
              <M>{m}</M>
              {isStick && <span className="mk-tag">拐杖</span>}
              {m === land && (
                <span className="mk-env" aria-hidden>
                  {Array.from({ length: Math.min(pile, 8) }, (_, k) => (
                    <i key={k} />
                  ))}
                </span>
              )}
            </li>
          );
        })}
      </ol>
      <figcaption>
        <Rich text="试着把号停在「叠三层」上，来回切换「放进拐杖」和「放进那边」：用拐杖时，$ψ_κ(κ^{κ^{κ}}) = ε_{LVO+1}$ 跳到了拐杖后头（第三章石头边那封信）；换成不可数的 $Ω$ 后，$ψ(Ω^{Ω^{Ω}}) = LVO$ 稳稳落在拐杖处（第五章）。" />
      </figcaption>
    </figure>
  );
}

/* ---------- 图三：多层圈接力（布赫霍尔茨式） ---------- */

export function RelayFigure() {
  const [stage, setStage] = useState<1 | 2 | 3>(2);
  return (
    <figure className="fig">
      <div className="fig-head">
        <span className="fig-no">图三</span>
        <span className="fig-title">多层圈怎么接力（布赫霍尔茨式 <M>{'ψ_ν'}</M>）</span>
      </div>
      <div className="seg" role="group" aria-label="借几层那边">
        <button className={stage === 1 ? 'on' : ''} onClick={() => setStage(1)}>
          只有 <M>{'Ω_1'}</M>（第六章）
        </button>
        <button className={stage === 2 ? 'on' : ''} onClick={() => setStage(2)}>
          添入 <M>{'Ω_2'}</M>（第七章初）
        </button>
        <button className={stage === 3 ? 'on' : ''} onClick={() => setStage(3)}>
          添到 <M>{'Ω_ω'}</M>（第七章末）
        </button>
      </div>
      <div className="relay">
        {stage === 3 && (
          <div className="relay-tier top">
            <div className="rt-head">
              <M>{'Ω_ω = sup{Ω_1, Ω_2, …}'}</M>
              <span>门那么多层的那边</span>
            </div>
            <p className="rt-body">
              <Rich text="每一层 $Ω_{n+1}$ 专门给下一层 $[Ω_n, Ω_{n+1})$ 的圈 $ψ_n$ 当编号牌。把整个 $Ω_ω$ 放进最底下的 $ψ_0$，就落在布赫霍尔茨序数 $ψ_0(Ω_ω)$；再在 $Ω_ω$ 上叠塔到 $ε_{Ω_ω+1}$，得到 $ψ_0(ε_{Ω_ω+1})$。" />
            </p>
          </div>
        )}
        {stage >= 2 && (
          <div className="relay-tier">
            <div className="rt-head">
              <M>{'Ω_2 = ψ_2(0)'}</M>
              <span>那边的那边</span>
            </div>
            <p className="rt-body">
              <Rich text="只负责当编号牌，借给高一级的圈 $ψ_1$（以及 $ψ_0$）。" />
            </p>
          </div>
        )}
        <div className="relay-arrow" aria-hidden>
          {stage === 1 ? '（上面没有更高的号了）' : '↓ 借号给高一级圈'}
        </div>
        <div className={`relay-tier ${stage === 1 ? 'jam' : ''}`}>
          <div className="rt-head">
            <M>{'[Ω_1, Ω_2)'}</M>
            <span>那边那一截</span>
          </div>
          <p className="rt-body">
            {stage === 1 ? (
              <Rich text="$Ω_1, Ω_1^{Ω_1}, Ω_1^{Ω_1^{Ω_1}}, …$ 挤向 $ε_{Ω_1+1}$，再垫一层还是它。塔本身写不出来，卡住。" />
            ) : (
              <Rich text="高一级圈 $ψ_1$ 落在这里：$ψ_1(Ω_2) = ε_{Ω_1+1}$，那座写不出的塔终于有了门牌。" />
            )}
          </p>
        </div>
        <div className="relay-arrow" aria-hidden>
          ↓ 借号给路上的圈 <M>{'ψ_0'}</M>
        </div>
        <div className="relay-tier road-tier">
          <div className="rt-head">
            <M>{'[0, Ω_1)'}</M>
            <span>可数的路（退信全从这里回来）</span>
          </div>
          <p className="rt-body">
            {stage === 1 && <Rich text="圈一处一处往 BH 挤，永远写不出 BH 本身，更过不去。" />}
            {stage === 2 && <Rich text="$ψ_0(Ω_2) = ψ_0(ψ_1(Ω_2)) = BH$ 有了门牌；再往后排一个，$ψ_0(Ω_2+1) = BH·ω$ 跨了过去。" />}
            {stage === 3 && <Rich text="一路走到 $ψ_0(Ω_ω)$（$Π^1_1$-CA$_0$）乃至 $ψ_0(ε_{Ω_ω+1})$（ID$_ω$），全落在可数的路上，沾着一样的土味。" />}
          </p>
        </div>
      </div>
      <figcaption>
        <Rich text="每层不可数基数都只是上一层的「编号仓库」；最底下的 $ψ_0$ 始终落在 $[0, Ω_1)$，结果永远是可数序数。" />
      </figcaption>
    </figure>
  );
}

/* ---------- 图四：假簿 ---------- */

export function FalseBookFigure() {
  const [n, setN] = useState(0);
  const entries = Array.from({ length: n + 1 }, (_, i) => i);
  // 第 i 张的位置：崖后按 1/(i+1) 逼近红线，永远严格在红线右侧
  return (
    <figure className="fig">
      <div className="fig-head">
        <span className="fig-no">图四</span>
        <span className="fig-title">假簿：前段全真，崖后没有头一张</span>
      </div>
      <div className="fb-legend">
        <span className="fb-leg-item">
          <i className="sw-true" /> 真的一段 <M>{'ω_1^{CK}'}</M>
        </span>
        <span className="fb-leg-item">
          <i className="sw-cliff" /> 崖
        </span>
        <span className="fb-leg-item">
          <i className="sw-false" /> 落不了地 <M>{'ω_1^{CK}·ℚ'}</M>
        </span>
      </div>
      <div className="fb-strip" aria-hidden>
        <div className="fb-true">
          <span className="fb-pin test" title="试寄的空信" />
          <span className="fb-pin-lbl">试寄的空信</span>
        </div>
        <div className="fb-cliff" />
        <div className="fb-false">
          {entries.map((i) => (
            <span
              key={i}
              className={`fb-entry ${i === 0 ? 'mother' : ''} ${i === n ? 'new' : ''}`}
              style={{ left: `${(90 / (i + 1))}%` }}
            />
          ))}
          <span className="fb-mother-lbl">母亲的信</span>
        </div>
      </div>
      <div className="fb-ctl">
        <button className="btn" onClick={() => setN((v) => Math.min(v + 1, 24))}>
          往回找崖后的头一张
        </button>
        <button className="btn ghost" onClick={() => setN(0)}>
          合上簿子
        </button>
      </div>
      <p className="fig-readout" aria-live="polite">
        {n === 0
          ? '试寄的空信落在左侧真段里，三天后退了回来；母亲的信寄到了右侧最远那一行。'
          : n >= 24
            ? `已找了 ${n} 次：线已经挤成一团，却依然全在红线右边——有理数序没有最小元，永远找不出头一张。`
            : `第 ${n} 次：找到一张更靠前的，可它还在崖后；它和崖之间还能再挤出一张。`}
      </p>
      <figcaption>
        <Rich text="哈里森序的序型是 $ω_1^{CK}·(1+ℚ)$（$ℚ$ 为有理数序型，文献常记作 $η$）。左侧是完整的 $ω_1^{CK}$，所以试寄的空信会落地退回；右侧 $ω_1^{CK}·ℚ$ 没有最小元，信落不了地。注意你每点一次只是借着上帝视角示意；哈里森定理说的是，没有任何可计算（乃至超算术）的程序能一直这样往左挑下去——所以老邝用规矩找不出毛病。" />
      </figcaption>
    </figure>
  );
}
