import React, { createContext, useContext, useEffect, useId, useState } from "react";
import { FishtailMark, WorkbenchCorners } from "./BookOrnaments";

export type ReadingMode = "plain" | "glossed" | "full";

interface ReadingContextValue {
  mode: ReadingMode;
  setMode: (mode: ReadingMode) => void;
  largeText: boolean;
  setLargeText: (v: boolean) => void;
}

const ReadingContext = createContext<ReadingContextValue>({
  mode: "plain",
  setMode: () => {},
  largeText: false,
  setLargeText: () => {},
});

export const ReadingProvider: React.FC<{
  value: ReadingContextValue;
  children: React.ReactNode;
}> = ({ value, children }) => (
  <ReadingContext.Provider value={value}>{children}</ReadingContext.Provider>
);

export const useReading = () => useContext(ReadingContext);

interface TermProps {
  /** Literary word or phrase shown inside the narrative. */
  children: React.ReactNode;
  /** Concise mathematical gloss shown inline in glossed/full mode, or on tap in plain mode. */
  label: React.ReactNode;
  /** Plain-language explanation displayed in the tap slip. */
  note: React.ReactNode;
  /** Warm ink-rubbing dark surface styling (used inside Chapter 4). */
  dark?: boolean;
}

/**
 * Literary object term with classical marginalia slip ("朱墨夹批 / 浮签").
 */
export const Term: React.FC<TermProps> = ({ children, label, note, dark = false }) => {
  const { mode } = useReading();
  const [open, setOpen] = useState(false);
  const popId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const showInline = mode !== "plain";

  return (
    <span className="relative inline">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={open ? popId : undefined}
        onClick={() => setOpen((prev) => !prev)}
        className={`inline cursor-pointer border-0 bg-transparent p-0 font-inherit text-inherit transition-colors ${
          dark
            ? "decoration-[#c8a362]/65 hover:text-[#ebd4a7]"
            : "decoration-[#a63826]/55 hover:text-[#8f2d1d]"
        } underline decoration-dotted underline-offset-[6px]`}
      >
        {children}
      </button>
      {showInline && (
        <span
          className={`mx-1 inline-block border-y px-1.5 py-0.5 align-baseline text-[0.76em] leading-none tracking-normal ${
            dark
              ? "border-[#544634] bg-[#28231d] text-[#d9c398]"
              : "border-[#cbbda3] bg-[#ece3d1] text-[#6d2b1e]"
          }`}
        >
          {label}
        </span>
      )}
      {open && (
        <span
          id={popId}
          role="note"
          className={`my-2.5 block border-y border-r border-l-[3px] px-4 py-3 text-[0.9rem] leading-[1.78] tracking-normal ${
            dark
              ? "border-y-[#463c30] border-r-[#463c30] border-l-[#c8a362] bg-[#231f1a] text-[#e6dfd0]"
              : "border-y-[#cbbda3] border-r-[#cbbda3] border-l-[#a63826] bg-[#fbf8f1] text-[#2a2721]"
          }`}
        >
          <span className="mb-1.5 flex items-center justify-between gap-3">
            <span
              className={`text-[0.83rem] font-bold tracking-[0.04em] ${
                dark ? "text-[#dfc088]" : "text-[#922e1e]"
              }`}
            >
              尺签 · {label}
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className={`cursor-pointer border-0 bg-transparent px-1 text-[0.8rem] ${
                dark
                  ? "text-[#b3aa99] hover:text-[#f5efe2]"
                  : "text-[#6a6255] hover:text-[#1d1b17]"
              }`}
              aria-label="收起释义"
            >
              收笺 ×
            </button>
          </span>
          <span className="block">{note}</span>
        </span>
      )}
    </span>
  );
};

export interface ConditionItem {
  condition: React.ReactNode;
  removed: React.ReactNode;
}

export interface MappingItem {
  story: string;
  mathName: React.ReactNode;
  detail: React.ReactNode;
}

interface ScaleDrawerProps {
  title: React.ReactNode;
  subtitle: React.ReactNode;
  /** Plain-language 1-2 sentence digest placed right at the top of the opened cabinet */
  intuition?: React.ReactNode;
  mappings: MappingItem[];
  theorem?: {
    name: string;
    statement: React.ReactNode;
    conditions: ConditionItem[];
  };
  pitfall?: {
    wrong: React.ReactNode;
    right: React.ReactNode;
  };
  proof?: {
    label?: React.ReactNode;
    content: React.ReactNode;
  };
  dark?: boolean;
}

/**
 * Collapsible chapter-end mathematical cabinet ("夹注藏笺 · 尺注与反例").
 * Styled after classical thread-bound woodblock marginalia rather than generic web accordions.
 */
export const ScaleDrawer: React.FC<ScaleDrawerProps> = ({
  title,
  subtitle,
  intuition,
  mappings,
  theorem,
  pitfall,
  proof,
  dark = false,
}) => {
  const { mode } = useReading();
  const [open, setOpen] = useState(mode === "full");
  const [proofOpen, setProofOpen] = useState(false);

  useEffect(() => {
    setOpen(mode === "full");
  }, [mode]);

  return (
    <aside
      className={`relative my-14 transition-colors ${
        dark
          ? "border-t-2 border-b-2 border-x border-t-[#7d643a] border-b-[#7d643a] border-x-[#42382c] bg-[#1f1c18]"
          : "border-t-2 border-b-2 border-x border-t-[#967843] border-b-[#967843] border-x-[#cabfa9] bg-[#ede5d4]/85"
      }`}
    >
      <WorkbenchCorners dark={dark} />

      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left sm:px-7 ${
          dark ? "text-[#f0e8d8] hover:bg-[#27231d]" : "text-[#1d1b17] hover:bg-[#e6dcc7]"
        } transition-colors`}
      >
        <span className="flex min-w-0 items-start gap-3.5">
          <span
            className={`mt-0.5 shrink-0 border px-2 py-0.5 text-[0.78rem] font-bold tracking-[0.14em] ${
              dark
                ? open
                  ? "border-[#c8a362] bg-[#8f3020] text-[#faf6ed]"
                  : "border-[#8a6d3b] bg-[#2a241c] text-[#dfc088]"
                : open
                  ? "border-[#8f2d1d] bg-[#a63826] text-[#faf6ed]"
                  : "border-[#967843] bg-[#faf6ed] text-[#8f2d1d]"
            }`}
          >
            {open ? "阖匣" : "启匣"}
          </span>
          <span className="min-w-0">
            <span className="block text-[1rem] font-bold tracking-[0.05em]">
              {title}
            </span>
            <span
              className={`mt-1 block text-[0.84rem] leading-[1.55] ${
                dark ? "text-[#b3aa99]" : "text-[#5b5448]"
              }`}
            >
              {subtitle}
            </span>
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-2">
          <FishtailMark
            className={`hidden sm:block ${
              dark ? "text-[#5f4e32]" : "text-[#b5a27f]"
            }`}
          />
          <svg
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
            aria-hidden="true"
            className={`shrink-0 transition-transform duration-300 ${
              open ? "rotate-180" : "rotate-0"
            } ${dark ? "text-[#c8a362]" : "text-[#876429]"}`}
          >
            <path
              d="M4 6.5L9 11.5L14 6.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="square"
            />
          </svg>
        </span>
      </button>

      {open && (
        <div
          className={`border-t px-5 py-6 text-[0.95rem] leading-[1.88] sm:px-7 sm:py-7 ${
            dark
              ? "border-[#3a3126] text-[#e2dacb]"
              : "border-[#cfc3ac] text-[#28251f]"
          }`}
        >
          {intuition && (
            <div
              className={`mb-6 border-l-[3px] px-4 py-2.5 text-[0.93rem] leading-[1.82] ${
                dark
                  ? "border-[#c8a362] bg-[#171512] text-[#ede4d3]"
                  : "border-[#a63826] bg-[#faf6ed] text-[#2b2720]"
              }`}
            >
              <strong className={dark ? "text-[#dfc088]" : "text-[#922e1e]"}>
                一句话直觉：
              </strong>
              {intuition}
            </div>
          )}

          {/* 1. Term-to-definition mapping */}
          <div className="mb-6">
            <h4
              className={`mb-3.5 flex items-center gap-2 text-[0.84rem] tracking-[0.18em] ${
                dark ? "text-[#d4b377]" : "text-[#7a5820]"
              }`}
            >
              <span>【壹 · 器物与数学本名对照】</span>
            </h4>
            <dl className="space-y-3.5">
              {mappings.map((item, idx) => (
                <div
                  key={idx}
                  className={`border-l-2 pl-3.5 ${
                    dark ? "border-[#5d4d35]" : "border-[#b8a789]"
                  }`}
                >
                  <dt className="font-bold">
                    <span>{item.story}</span>
                    <span
                      className={`mx-2 font-normal ${
                        dark ? "text-[#918777]" : "text-[#7c7364]"
                      }`}
                    >
                      ——
                    </span>
                    <span className={dark ? "text-[#90becb]" : "text-[#224c59]"}>
                      {item.mathName}
                    </span>
                  </dt>
                  <dd
                    className={`mt-0.5 text-[0.92rem] ${
                      dark ? "text-[#cfc7b7]" : "text-[#3d3931]"
                    }`}
                  >
                    {item.detail}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* 2. Core theorem & condition removal counterexamples */}
          {theorem && (
            <div
              className={`mb-6 border-t pt-5 ${
                dark ? "border-[#382f24]" : "border-[#d4c8b2]"
              }`}
            >
              <h4
                className={`mb-2 text-[0.84rem] tracking-[0.18em] ${
                  dark ? "text-[#d4b377]" : "text-[#7a5820]"
                }`}
              >
                【贰 · 核心定理与拆条件反例】
              </h4>
              <p className="mb-2.5 font-bold">{theorem.name}</p>
              <p
                className={`mb-4 border-y px-4 py-3 text-[0.93rem] ${
                  dark
                    ? "border-[#3b3227] bg-[#171512] text-[#ede5d6]"
                    : "border-[#d8ccb7] bg-[#faf6ed] text-[#1d1b17]"
                }`}
              >
                {theorem.statement}
              </p>
              <ul className="m-0 list-none space-y-2.5 p-0">
                {theorem.conditions.map((c, idx) => (
                  <li
                    key={idx}
                    className={`border-l-[3px] px-4 py-2.5 text-[0.91rem] ${
                      dark
                        ? "border-[#c45b47] bg-[#281b18] text-[#eadcd6]"
                        : "border-[#a63826] bg-[#f7ece7] text-[#31221e]"
                    }`}
                  >
                    <span
                      className={`mr-1.5 font-bold ${
                        dark ? "text-[#eb8d7b]" : "text-[#922e1e]"
                      }`}
                    >
                      若去掉「{c.condition}」：
                    </span>
                    {c.removed}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* 3. Common pitfall / misconception */}
          {pitfall && (
            <div
              className={`mb-6 border-t pt-5 ${
                dark ? "border-[#382f24]" : "border-[#d4c8b2]"
              }`}
            >
              <h4
                className={`mb-2.5 text-[0.84rem] tracking-[0.18em] ${
                  dark ? "text-[#d4b377]" : "text-[#7a5820]"
                }`}
              >
                【叁 · 最易踩坑处】
              </h4>
              <div className="space-y-2.5 text-[0.92rem]">
                <p className="m-0">
                  <span
                    className={`mr-2 inline-block border px-1.5 py-0.5 text-[0.78rem] font-bold ${
                      dark
                        ? "border-[#7d3b30] bg-[#361d18] text-[#f2a090]"
                        : "border-[#cca49b] bg-[#f1dad4] text-[#7f2517]"
                    }`}
                  >
                    常见误读
                  </span>
                  {pitfall.wrong}
                </p>
                <p className="m-0">
                  <span
                    className={`mr-2 inline-block border px-1.5 py-0.5 text-[0.78rem] font-bold ${
                      dark
                        ? "border-[#3f6875] bg-[#1a2c32] text-[#a3d1de]"
                        : "border-[#9dbbc4] bg-[#dce9ed] text-[#1c4654]"
                    }`}
                  >
                    准确结论
                  </span>
                  {pitfall.right}
                </p>
              </div>
            </div>
          )}

          {/* 4. Secondary folded proof sketch */}
          {proof && (
            <div
              className={`border-t pt-4 ${
                dark ? "border-[#382f24]" : "border-[#d4c8b2]"
              }`}
            >
              <button
                type="button"
                aria-expanded={proofOpen}
                onClick={() => setProofOpen((v) => !v)}
                className={`inline-flex cursor-pointer items-center gap-2 border-0 bg-transparent px-0 py-1 text-[0.89rem] font-bold ${
                  dark
                    ? "text-[#92c0cd] hover:text-[#b8dce6]"
                    : "text-[#285360] hover:text-[#16343e]"
                }`}
              >
                <span>{proofOpen ? "▾ 收起推演" : "▸ 展开推演"}</span>
                <span>· {proof.label || "证明草图"}</span>
              </button>
              {proofOpen && (
                <div
                  className={`mt-2.5 border-l-2 pl-4 text-[0.91rem] leading-[1.84] ${
                    dark
                      ? "border-[#658d99] text-[#d4ccb9]"
                      : "border-[#285360] text-[#333029]"
                  }`}
                >
                  {proof.content}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </aside>
  );
};
