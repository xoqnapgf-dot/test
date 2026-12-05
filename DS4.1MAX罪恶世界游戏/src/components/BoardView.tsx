import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import {
  ArrowRight,
  GitBranch,
  Grip,
  Link2,
  Lock,
  MousePointer2,
  RotateCcw,
  Scissors,
  Users,
  X,
} from "lucide-react";
import {
  boardLinks,
  boardNodes,
  characterById,
  evidenceById,
} from "../data/caseData";
import { useGame } from "../state/GameContext";
import type { BoardNode, ViewId } from "../types";
import { cn } from "../utils/cn";
import { Modal, SheetHeader, Stamp } from "./ui";

type Positions = Record<string, { x: number; y: number }>;

const buildPositions = (saved: Positions): Positions =>
  Object.fromEntries(
    boardNodes.map((node) => [
      node.id,
      saved[node.id] ?? { x: node.x, y: node.y },
    ]),
  );

interface DragState {
  id: string;
  startX: number;
  startY: number;
  originX: number;
  originY: number;
  moved: boolean;
}

export function BoardView({
  onNavigate,
  showToast,
}: {
  onNavigate: (view: ViewId) => void;
  showToast: (text: string) => void;
}) {
  const {
    save,
    moveBoardNode,
    resetBoard,
    toggleUserLink,
  } = useGame();
  const [positions, setPositions] = useState<Positions>(() =>
    buildPositions(save.boardPositions),
  );
  const positionsRef = useRef(positions);
  positionsRef.current = positions;
  const [dragging, setDragging] = useState<string | null>(null);
  const [linkMode, setLinkMode] = useState(false);
  const [pending, setPending] = useState<string | null>(null);
  const [inspect, setInspect] = useState<BoardNode | null>(null);
  const [resetOpen, setResetOpen] = useState(false);
  const dragRef = useRef<DragState | null>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setPositions(buildPositions(save.boardPositions));
  }, [save.boardPositions]);

  const nodeById = (id: string) => boardNodes.find((node) => node.id === id);

  const unlocked = (node: BoardNode) => {
    if (!node.ref.startsWith("ev:")) return true;
    return save.evidence.includes(node.ref.slice(3));
  };

  const visibleLinks = useMemo(
    () =>
      boardLinks.filter(
        (link) =>
          boardNodes.some((node) => node.id === link.a) &&
          boardNodes.some((node) => node.id === link.b) &&
          (link.minEvidence ?? []).every((need) => save.evidence.includes(need)),
      ),
    [save.evidence],
  );

  const userLinks = useMemo(
    () =>
      save.boardLinks
        .map((key) => {
          const [a, b] = key.split("|");
          return { a, b, key };
        })
        .filter(({ a, b }) => nodeById(a) && nodeById(b)),
    [save.boardLinks],
  );

  const startDrag = (
    event: ReactPointerEvent<HTMLButtonElement>,
    node: BoardNode,
  ) => {
    if (!unlocked(node)) return;
    const origin = positions[node.id] ?? { x: node.x, y: node.y };
    dragRef.current = {
      id: node.id,
      startX: event.clientX,
      startY: event.clientY,
      originX: origin.x,
      originY: origin.y,
      moved: false,
    };
    setDragging(node.id);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) < 5) return;
    drag.moved = true;
    const rect = surfaceRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = Math.max(7, Math.min(93, drag.originX + (dx / rect.width) * 100));
    const y = Math.max(9, Math.min(91, drag.originY + (dy / rect.height) * 100));
    setPositions((prev) => ({ ...prev, [drag.id]: { x, y } }));
  };

  const endDrag = (node: BoardNode) => {
    const drag = dragRef.current;
    dragRef.current = null;
    setDragging(null);
    if (!drag) return;
    if (!drag.moved) {
      if (linkMode) {
        selectForLink(node.id);
      } else {
        setInspect(node);
      }
      return;
    }
    const p = positionsRef.current[drag.id];
    if (p) moveBoardNode(drag.id, p.x, p.y);
  };

  const selectForLink = (id: string) => {
    if (!pending) {
      setPending(id);
      showToast(
        `已拿起「${nodeById(id)?.label}」。再点另一张卡，系上你的红线。`,
      );
      return;
    }
    if (pending === id) {
      setPending(null);
      showToast("放回了同一张卡。换一张试试。");
      return;
    }
    toggleUserLink(pending, id);
    showToast(
      `已系上「${nodeById(pending)?.label} — ${nodeById(id)?.label}」。这不是系统答案。`,
    );
    setPending(null);
    setLinkMode(false);
  };

  const handleReset = () => {
    resetBoard();
    setPositions(buildPositions({}));
    setInspect(null);
    setPending(null);
    setLinkMode(false);
    setResetOpen(false);
    showToast("推演板已恢复初始位置，你的手写连线也已收起。");
  };

  const evidenceCount = save.evidence.length;

  const inspectPerson = inspect?.ref.startsWith("char:")
    ? characterById(inspect.ref.slice(5))
    : null;
  const inspectEvidence = inspect?.ref.startsWith("ev:")
    ? evidenceById(inspect.ref.slice(3))
    : null;

  return (
    <>
      <div className="view-head">
        <div>
          <div className="view-kicker">Theory Board / 推演板</div>
          <h1 className="view-title">把红线系在还说得通的地方</h1>
          <p className="view-sub">
            拖动照片与物证，整理你的思路；点「亲手连线」后依次点两张卡，就能系上属于你的红线。系统不会替你判断对错。
          </p>
        </div>
        <div className="view-meta">
          <span>
            <Users size={11} />
            7 人
          </span>
          <span>
            <Link2 size={11} />
            {visibleLinks.length + userLinks.length} 条线
          </span>
          <Stamp sub="NOT A VERDICT">推演</Stamp>
        </div>
      </div>

      <div className="section-body">
        <div className="board-toolbar">
          <span className="hint">
            <MousePointer2 size={12} />
            {linkMode
              ? pending
                ? `已拿起「${nodeById(pending)?.label}」，再点一张卡完成连线。`
                : "连线模式：依次点两张卡。"
              : "拖动卡片整理版面 · 单击卡片查看档案"}
          </span>
          <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>
            <button
              type="button"
              className={cn("btn btn-sm", linkMode ? "btn-red" : "btn-ghost")}
              onClick={() => {
                setLinkMode((value) => !value);
                setPending(null);
              }}
            >
              {linkMode ? <X size={12} /> : <GitBranch size={12} />}
              {linkMode ? "退出连线" : "亲手连线"}
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setResetOpen(true)}
            >
              <RotateCcw size={12} />
              整理版面
            </button>
          </div>
        </div>

        <div className="board-shell">
          <div className="board-surface" ref={surfaceRef}>
            <div className="board-title-scrap">
              <h3>五一三 · 投毒案</h3>
              <p>WORKING THEORY / 资料会随物证更新</p>
            </div>
            <div className="board-paper-note">
              <b>尚未闭合</b>
              “凶手是故事讲得最好的那个人。”
              <br />
              他每一步都算过，只漏了一样东西。
            </div>

            <svg
              className="board-lines"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {visibleLinks.map((link) => {
                const a = positions[link.a] ?? nodeById(link.a);
                const b = positions[link.b] ?? nodeById(link.b);
                if (!a || !b) return null;
                const bothPeople =
                  nodeById(link.a)?.kind === "person" &&
                  nodeById(link.b)?.kind === "person";
                return (
                  <line
                    key={`${link.a}-${link.b}`}
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    className={bothPeople ? "strong" : ""}
                  />
                );
              })}
              {userLinks.map((link) => {
                const a = positions[link.a];
                const b = positions[link.b];
                if (!a || !b) return null;
                return (
                  <line
                    key={link.key}
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    className="user"
                  />
                );
              })}
            </svg>

            {boardNodes.map((node) => {
              const isUnlocked = unlocked(node);
              const pos = positions[node.id] ?? { x: node.x, y: node.y };
              const person =
                node.kind === "person" ? characterById(node.ref.slice(5)) : null;
              const item =
                node.kind === "evidence" ? evidenceById(node.ref.slice(3)) : null;
              return (
                <button
                  key={node.id}
                  type="button"
                  className={cn(
                    "board-node",
                    node.kind === "evidence" && "evidence",
                    !isUnlocked && "locked",
                    dragging === node.id && "dragging",
                    pending === node.id && "selected",
                  )}
                  style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                  onPointerDown={(event) => startDrag(event, node)}
                  onPointerMove={onMove}
                  onPointerUp={() => endDrag(node)}
                  onPointerCancel={() => {
                    dragRef.current = null;
                    setDragging(null);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      if (linkMode) selectForLink(node.id);
                      else setInspect(node);
                    }
                  }}
                  aria-label={`${node.label}，拖动整理${
                    linkMode ? "，点击用于连线" : "，点击打开档案"
                  }`}
                  tabIndex={isUnlocked ? 0 : -1}
                >
                  <span className="pin" />
                  <span className="node-meta">
                    <span>
                      {node.kind === "person" ? "PERSON" : "EXHIBIT"} /{" "}
                      {node.id.slice(0, 6).toUpperCase()}
                    </span>
                    <span style={{ display: "flex", alignItems: "center", gap: 2 }}>
                      {isUnlocked ? <Grip size={7} /> : <Lock size={7} />}
                    </span>
                  </span>
                  {person?.portrait ? (
                    <img
                      className="node-photo"
                      src={person.portrait}
                      alt=""
                      draggable={false}
                    />
                  ) : null}
                  <span className="node-name">
                    {isUnlocked ? node.label : "尚未解封"}
                  </span>
                  <span className="node-sub">
                    {isUnlocked
                      ? person
                        ? person.role
                        : item
                          ? item.category + " · " + item.no
                          : ""
                      : "继续勘验以解锁"}
                  </span>
                </button>
              );
            })}

            <div className="board-legend">
              <span>
                <i /> 卷宗联系
              </span>
              <span>
                <i className="user" /> 我的手迹
              </span>
              <span>
                <span style={{ color: "rgba(233,224,207,.75)" }}>○</span> 可拖动
              </span>
            </div>
          </div>
        </div>

        <div className="board-lower">
          <div className="board-lower-title">
            <span>已确认的联系 / VERIFIED THREADS</span>
            <span>{visibleLinks.length} 条</span>
          </div>
          {visibleLinks.length === 0 ? (
            <p
              style={{
                margin: 0,
                fontFamily: "var(--serif)",
                fontSize: 10,
                color: "#817865",
              }}
            >
              还没有足够的物证把两条线钉在一起。继续阅读卷宗。
            </p>
          ) : (
            <div className="board-link-list">
              {visibleLinks.map((link) => (
                <span className="board-link-chip" key={`${link.a}-${link.b}`}>
                  {nodeById(link.a)?.label}
                  <ArrowRight size={9} />
                  {nodeById(link.b)?.label}
                  <span style={{ opacity: 0.45, fontSize: 7 }}>
                    {link.label}
                  </span>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="board-lower">
          <div className="board-lower-title">
            <span>我的手迹 / YOUR THREADS</span>
            <span>{userLinks.length} 条</span>
          </div>
          {userLinks.length === 0 ? (
            <p
              style={{
                margin: 0,
                fontFamily: "var(--serif)",
                fontSize: 10,
                color: "#817865",
              }}
            >
              还没有你亲手系上的线。点「亲手连线」，把两张卡放在同一根红绳上。
            </p>
          ) : (
            <div className="board-link-list">
              {userLinks.map((link) => (
                <span className="board-link-chip user" key={link.key}>
                  {nodeById(link.a)?.label}
                  <ArrowRight size={9} />
                  {nodeById(link.b)?.label}
                  <button
                    type="button"
                    onClick={() => toggleUserLink(link.a, link.b)}
                    aria-label="解开这条线"
                  >
                    <Scissors size={9} />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="timeline-note">
          已收集 {evidenceCount} 件物证。未解封的卡片会保持模糊，不代表它不存在；有人在卷宗合上之前，就已经知道它会在哪里。
        </div>
      </div>

      <Modal
        open={Boolean(inspect)}
        onClose={() => setInspect(null)}
        labelledBy="board-node-title"
      >
        {inspect ? (
          <>
            <SheetHeader
              eyebrow={
                inspect.kind === "person"
                  ? "PERSON OF INTEREST / 人物卡"
                  : "EXHIBIT / 物证卡"
              }
              title={
                inspect.kind === "person"
                  ? inspectPerson?.name ?? inspect.label
                  : inspectEvidence?.name ?? inspect.label
              }
              subtitle={
                inspect.kind === "person"
                  ? inspectPerson?.role
                  : inspectEvidence?.short
              }
              id="board-node-title"
            />
            <div className="modal-body">
              {inspect.kind === "person" && inspectPerson ? (
                <>
                  <div className="modal-field">
                    <p>{inspectPerson.bio}</p>
                  </div>
                  <div className="modal-field">
                    <div className="person-detail-quote">
                      “{inspectPerson.quote}”
                    </div>
                  </div>
                  <div className="modal-meta-row">
                    <span className="tag tag-red">{inspectPerson.status}</span>
                    {inspectPerson.tags.map((tag) => (
                      <span className="tag" key={tag}>
                        {tag}
                      </span>
                    ))}
                  </div>
                </>
              ) : inspectEvidence ? (
                <>
                  <div className="modal-field">
                    <p>{inspectEvidence.detail}</p>
                  </div>
                  <div className="modal-field">
                    <p className="significance">{inspectEvidence.significance}</p>
                  </div>
                  <div className="modal-meta-row">
                    <span className="tag tag-red">{inspectEvidence.no}</span>
                    <span className="tag">{inspectEvidence.category}</span>
                    <span className="tag">{inspectEvidence.date}</span>
                  </div>
                </>
              ) : null}
            </div>
            <div className="modal-footer">
              <span className="mono">拖动只会改变版面的位置，不会改变物证</span>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  onNavigate(inspect.kind === "person" ? "people" : "evidence");
                  setInspect(null);
                }}
              >
                打开完整档案
                <ArrowRight size={12} />
              </button>
            </div>
          </>
        ) : null}
      </Modal>

      <Modal open={resetOpen} onClose={() => setResetOpen(false)} labelledBy="board-reset-title">
        <div className="modal-header">
          <div className="modal-eyebrow">整理版面 / TIDY THE BOARD</div>
          <h2 className="modal-title" id="board-reset-title">
            把红线都收起来？
          </h2>
          <p className="modal-subtitle">
            卡片会回到初始位置，你亲手系上的线也会一并清除。卷宗、物证与推演卡不受影响。
          </p>
        </div>
        <div className="modal-body">
          <div className="confirm-danger">
            <b>你的手迹：</b>
            {userLinks.length
              ? `目前有 ${userLinks.length} 条亲手的连线。`
              : "目前没有亲手系上的连线。"}
            {visibleLinks.length} 条卷宗联系会继续保留。
          </div>
          <div className="confirm-actions">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setResetOpen(false)}
            >
              保持原样
            </button>
            <button type="button" className="btn btn-red btn-sm" onClick={handleReset}>
              整理并收线
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}
