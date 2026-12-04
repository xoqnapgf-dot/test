import { useEffect, useRef, useState } from "react";
import { faces, sources } from "./data/lore";
import { CubeWorld } from "./game/scene";

function InfoIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="8.4" />
      <path d="M12 10.6v5.1M12 7.9h.01" />
    </svg>
  );
}

function ReturnIcon({ active }: { active: boolean }) {
  if (active) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M8 6.8v10.4M16 6.8v10.4" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7.1 8.3A6.7 6.7 0 1 1 5.8 14" />
      <path d="M7.2 4.7v4.1H3.1" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m7.5 7.5 9 9m0-9-9 9" />
    </svg>
  );
}

function FieldNotes({ onClose }: { onClose: () => void }) {
  return (
    <aside className="atlas-panel" aria-label="世界说明">
      <div className="atlas-scroll">
        <header className="atlas-header">
          <div>
            <span className="atlas-kicker">FIELD NOTES / 06</span>
            <h1>六面，五十四种活性</h1>
            <p>
              一座可以被扭动的模型群像。面向固定在空间中，格子与世界则各自响应自己的组合。
            </p>
          </div>
          <button className="atlas-close" type="button" onClick={onClose} aria-label="关闭说明">
            <CloseIcon />
          </button>
        </header>

        <section className="atlas-section atlas-gestures">
          <span className="atlas-index">01 / 触碰</span>
          <h2>两种拖动，两个坐标系</h2>
          <div className="gesture-row">
            <span className="gesture-mark gesture-orbit" aria-hidden="true" />
            <p>
              <strong>空白处拖动</strong>
              <br />
              环绕观察整个空间；滚轮或双指捏合调节远近。
            </p>
          </div>
          <div className="gesture-row">
            <span className="gesture-mark gesture-turn" aria-hidden="true" />
            <p>
              <strong>直接拖拽一格</strong>
              <br />
              沿格面拖动，转动它所在的行、列或中层。点按右下角的细小回环，可按步复原。
            </p>
          </div>
        </section>

        <section className="atlas-section">
          <span className="atlas-index">02 / 选择依据</span>
          <h2>不是单榜冠军名单</h2>
          <p className="atlas-copy">
            本作以 2026 年 7 月 15 日为资料截点，选择六个各有独立家族、产品入口和生态影响力的系列：GPT、Claude、Gemini、DeepSeek、Qwen 与 GLM。依据是公开发布节奏、跨任务评测以及 OpenRouter 的路由用量和开源生态观察。它们不是严格的全球前六名，也不代表任何模型在所有任务上胜出；榜单口径与任务会改变名次。Llama、Grok、Mistral 等系列同样重要，此处只是六面容量下的策展选择。
          </p>
        </section>

        <section className="atlas-section atlas-composition">
          <span className="atlas-index">03 / 组合规则</span>
          <h2>格子混排，世界随之换气</h2>
          <p className="atlas-copy">
            每一格保留其原始能力与所属系列。邻格同源时，细线构成同族回路；互补的推理与检索、视觉与代码、写作与检索、代码与工具、记忆与计划、语言与音频、上下文与工具、开放权重与适配、视频与研究、架构与规范、空间与视觉、长程与上下文相遇时，暖色细桥提示协作。各面以原生能力占比、邻接关系和多样度调整植被、雾、路线与居民状态。九格同源即进入完满态，不以强光代替信息。
          </p>
          <p className="atlas-copy atlas-copy-muted">
            六个浮岛独立于魔方，固定在原始法线的中距离位置。六段「语脉航道」依环路相连，居民会周期性迁徙；新家园会逐渐改变访客的色泽、外形细节和巡游节奏。扭层只改变格面构成，不移动岛屿、航道或居民。
          </p>
        </section>

        <section className="atlas-section atlas-faces">
          <span className="atlas-index">04 / 六个模型家族</span>
          {faces.map((face, faceIndex) => (
            <article className="atlas-face" key={face.id} style={{ borderColor: `${face.palette.accent}55` }}>
              <div className="atlas-face-heading">
                <span className="atlas-face-number">0{faceIndex + 1}</span>
                <div>
                  <h3 style={{ color: face.palette.light }}>{face.name}</h3>
                  <span className="atlas-maker">{face.maker} · {face.worldName}</span>
                </div>
              </div>
              <p className="atlas-copy atlas-character">{face.character}</p>
              <div className="atlas-mechanism">
                <span>面机制</span>
                <p>{face.mechanism}</p>
              </div>
              <div className="atlas-mechanism atlas-world-note">
                <span>小世界</span>
                <p>{face.world}</p>
                <p className="atlas-copy-muted">居民：{face.residents}</p>
              </div>
              <div className="atlas-mechanism atlas-perfect-note">
                <span>完满态</span>
                <p>{face.perfected}</p>
              </div>
              <ol className="ability-list">
                {face.abilities.map((ability, abilityIndex) => (
                  <li key={`${face.id}-${ability.name}`}>
                    <span className="ability-number">{String(abilityIndex + 1).padStart(2, "0")}</span>
                    <span>
                      <strong>{ability.name}</strong>
                      <small>{ability.effect}</small>
                    </span>
                  </li>
                ))}
              </ol>
            </article>
          ))}
        </section>

        <section className="atlas-section">
          <span className="atlas-index">05 / 圈内回声</span>
          <h2>藏在航道里的三处暗示</h2>
          <ul className="easter-list">
            <li>
              <strong>共用一页代码稿</strong>
              <span>GPT 与 Claude 的居民会在相邻桥头交换同一页手稿。它指向两家模型经常被并排评测的竞争语境，不暗示两家公司存在私人恩怨。</span>
            </li>
            <li>
              <strong>玻璃蒸馏瓶</strong>
              <span>DeepSeek 冰渊附近两只小瓶之间循环着一缕样本线，暗示 2025 年围绕 DeepSeek 的蒸馏指控。蒸馏本身是常见训练方法；新闻报道记载的是指控与调查，不是已经裁定的事实。</span>
            </li>
            <li>
              <strong>空着的校准画框</strong>
              <span>Gemini 星盘边缘留有几幅未完成肖像，指向 Google 在 2024 年暂停人物图像生成功能、修正历史失准的公开说明。这里不复刻错误图像，只保留一次产品校准留下的空位。</span>
            </li>
          </ul>
        </section>

        <section className="atlas-section atlas-sources">
          <span className="atlas-index">06 / 资料入口</span>
          <h2>发布与评测来源</h2>
          <p className="atlas-copy atlas-copy-muted">
            链接仅供查证；场景运行不请求任何外部素材或服务。动态页面会继续变化，引用中的截点已写在标签里。
          </p>
          <ul className="source-list">
            {sources.map((source) => (
              <li key={source.href}>
                <a href={source.href} target="_blank" rel="noreferrer">
                  {source.label}
                  <span aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
            <li>
              <a href="https://artificialanalysis.ai/articles/claude-opus-4-8-analysis-and-benchmarks" target="_blank" rel="noreferrer">
                Artificial Analysis：Opus 4.8 的独立评测快照（2026-05-28）<span aria-hidden="true">↗</span>
              </a>
            </li>
          </ul>
        </section>
        <footer className="atlas-footer">不需要读懂全部规则，也可以只看世界呼吸。</footer>
      </div>
    </aside>
  );
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<CubeWorld | null>(null);
  const progressStart = useRef(0);
  const [guideOpen, setGuideOpen] = useState(false);
  const [solving, setSolving] = useState(false);
  const [solvedFaces, setSolvedFaces] = useState(6);
  const [engineReady, setEngineReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let engine: CubeWorld | null = null;
    try {
      engine = new CubeWorld(canvas, {
        onReady: () => setEngineReady(true),
        onSolveChange: setSolving,
        onFaceCount: setSolvedFaces,
      });
      engineRef.current = engine;
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : "未知错误";
      setError(`无法启动三维画布：${message}`);
      setLoading(false);
    }

    return () => {
      engine?.dispose();
      if (engineRef.current === engine) engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!loading) return;
    if (progressStart.current === 0) progressStart.current = performance.now();
    let frame = 0;
    const animateProgress = (now: number) => {
      const elapsed = now - progressStart.current;
      const next = engineReady ? 100 : Math.min(92, Math.floor(elapsed / 15));
      setProgress((current) => Math.max(current, next));
      if (!engineReady || next < 100) frame = requestAnimationFrame(animateProgress);
    };
    frame = requestAnimationFrame(animateProgress);
    return () => cancelAnimationFrame(frame);
  }, [engineReady, loading]);

  useEffect(() => {
    if (!engineReady) return;
    const timer = window.setTimeout(() => setLoading(false), 540);
    return () => window.clearTimeout(timer);
  }, [engineReady]);

  useEffect(() => {
    if (!guideOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setGuideOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [guideOpen]);

  return (
    <main className="experience" aria-label="AI 魔方微观世界">
      <canvas className="scene-canvas" ref={canvasRef} aria-label="拖拽旋转或观察三维魔方" />
      <div className="scene-vignette" aria-hidden="true" />

      {!loading && !error ? (
        <>
          <button
            className="corner-button corner-info"
            type="button"
            title="打开场景说明"
            aria-label={guideOpen ? "关闭场景说明" : "打开场景说明"}
            aria-expanded={guideOpen}
            onClick={() => setGuideOpen((open) => !open)}
          >
            <InfoIcon />
          </button>

          <button
            className={`corner-button corner-solve${solving ? " is-solving" : ""}`}
            type="button"
            title={solving ? "暂停归序" : solvedFaces === 6 ? "当前六面完满" : "缓慢归序"}
            aria-label={solving ? "暂停自动归序" : "缓慢自动归序魔方"}
            onClick={() => engineRef.current?.requestSolve()}
          >
            <ReturnIcon active={solving} />
            <span className="corner-label">{solving ? "暂停归序" : "慢速归序"}</span>
          </button>
        </>
      ) : null}

      <div className={`loading-mark${loading ? " is-visible" : ""}`} aria-hidden={!loading}>
        <div className="loading-orbit" aria-hidden="true">
          <span />
        </div>
        <div className="loading-caption">
          <span>正在校准六面世界</span>
          <b>{String(progress).padStart(2, "0")}</b>
        </div>
        <div className="loading-track" aria-hidden="true">
          <i style={{ width: `${progress}%` }} />
        </div>
      </div>

      {error ? <div className="scene-error" role="alert">{error}</div> : null}
      {guideOpen ? <FieldNotes onClose={() => setGuideOpen(false)} /> : null}
    </main>
  );
}