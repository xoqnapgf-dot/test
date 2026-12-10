import React from "react";

/** Classical Song-dynasty woodblock fishtail fold mark (鱼尾版心纹) */
export const FishtailMark: React.FC<{ className?: string }> = ({ className = "" }) => (
  <svg
    width="24"
    height="12"
    viewBox="0 0 24 12"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <path
      d="M0 1.5H24V10.5L16.5 6L24 1.5ZM0 10.5H13.5L9 6L13.5 1.5H0V10.5Z"
      fill="currentColor"
    />
  </svg>
);

/** Carved square vermilion seal emblem (朱文/白文方印) */
export const SealStamp: React.FC<{
  glyph: string;
  dark?: boolean;
  mist?: boolean;
}> = ({ glyph, dark = false, mist = false }) => (
  <span
    aria-hidden="true"
    className={`inline-flex h-8 w-8 shrink-0 items-center justify-center border text-[0.92rem] font-bold select-none ${
      dark
        ? "border-[#c8a362]/75 bg-[#8f3020] text-[#f6efe2]"
        : mist
          ? "border-[#4b6a72] bg-[#f4f7f6] text-[#285360]"
          : "border-[#982f1e] bg-[#a63826] text-[#faf6ed]"
    }`}
    style={{
      boxShadow: dark
        ? "inset 0 0 0 1.5px #181613"
        : mist
          ? "inset 0 0 0 1.5px #dce4e2"
          : "inset 0 0 0 1.5px #faf6ed",
    }}
  >
    {glyph}
  </span>
);

/** Classical book-section divider with engraved brass plumb-diamond */
export const CodexDivider: React.FC<{ mist?: boolean; dark?: boolean }> = ({
  mist = false,
  dark = false,
}) => (
  <div className="my-16 flex items-center justify-center gap-3" aria-hidden="true">
    <span
      className={`h-[1px] w-20 sm:w-28 ${
        dark ? "bg-[#4a3f31]" : mist ? "bg-[#b9c6c2]" : "bg-[#cabfa9]"
      }`}
    />
    <span
      className={`h-1.5 w-1.5 rotate-45 ${
        dark ? "bg-[#8a6d3b]" : mist ? "bg-[#6d868d]" : "bg-[#b89b67]"
      }`}
    />
    <span
      className={`flex h-4 w-4 items-center justify-center ${
        mist
          ? "rounded-full border border-[#5f7b83]"
          : dark
            ? "rotate-45 border border-[#c8a362]"
            : "rotate-45 border border-[#876429]"
      }`}
    >
      <span
        className={`block h-1.5 w-1.5 ${
          mist
            ? "rounded-full bg-[#285360]/55"
            : dark
              ? "bg-[#c8a362]"
              : "bg-[#a63826]"
        }`}
      />
    </span>
    <span
      className={`h-1.5 w-1.5 rotate-45 ${
        dark ? "bg-[#8a6d3b]" : mist ? "bg-[#6d868d]" : "bg-[#b89b67]"
      }`}
    />
    <span
      className={`h-[1px] w-20 sm:w-28 ${
        dark ? "bg-[#4a3f31]" : mist ? "bg-[#b9c6c2]" : "bg-[#cabfa9]"
      }`}
    />
  </div>
);

/** Bespoke Chapter Opening Banner (卷首碑额 + 白话破题笺) */
export const ChapterBanner: React.FC<{
  seal: string;
  kicker: string;
  title: string;
  subtitle: string;
  gist?: React.ReactNode;
  dark?: boolean;
  mist?: boolean;
}> = ({ seal, kicker, title, subtitle, gist, dark = false, mist = false }) => {
  return (
    <header className="mb-10">
      {/* Wuyingdian double rule + fishtail header bar */}
      <div
        className={`flex items-center justify-between pt-3 pb-2.5 ${
          dark ? "double-rule-top-dark" : "double-rule-top"
        }`}
      >
        <div className="flex items-center gap-2.5">
          <SealStamp glyph={seal} dark={dark} mist={mist} />
          <span
            className={`text-[0.82rem] font-bold tracking-[0.22em] ${
              dark
                ? "text-[#d4b377]"
                : mist
                  ? "text-[#285360]"
                  : "text-[#7a5820]"
            }`}
          >
            {kicker}
          </span>
        </div>
        <FishtailMark
          className={
            dark
              ? "text-[#6e5a37]"
              : mist
                ? "text-[#7c949b]"
                : "text-[#b6a382]"
          }
        />
      </div>

      {/* Main chapter title & literary lead */}
      <h2
        className={`mt-3 text-[2rem] leading-[1.2] font-bold tracking-[0.1em] sm:text-[2.45rem] ${
          dark ? "text-[#f6efe2]" : mist ? "text-[#1b2422]" : "text-[#1d1b17]"
        }`}
      >
        {title}
      </h2>
      <p
        className={`mt-2.5 text-[0.98rem] leading-[1.75] tracking-[0.04em] ${
          dark ? "text-[#bdb3a1]" : mist ? "text-[#495854]" : "text-[#585043]"
        }`}
      >
        {subtitle}
      </p>

      {/* Plain-language 5-second orientation strip ("一眼先懂本折在讲什么") */}
      {gist && (
        <div
          className={`mt-5 border-y px-3.5 py-2.5 text-[0.9rem] leading-[1.78] ${
            dark
              ? "border-[#3c3328] bg-[#211e1a]/85 text-[#dfd6c5]"
              : mist
                ? "border-[#c3cfcc] bg-[#f7f9f8]/85 text-[#2b3835]"
                : "border-[#d5cab4] bg-[#ece4d3]/65 text-[#302c25]"
          }`}
        >
          <span
            className={`mr-2 inline-block font-bold tracking-[0.08em] ${
              dark
                ? "text-[#d4b377]"
                : mist
                  ? "text-[#285360]"
                  : "text-[#922e1e]"
            }`}
          >
            【白话先懂】
          </span>
          {gist}
        </div>
      )}
    </header>
  );
};

/** Four subtle brass corner pins for tactile interactive workbenches */
export const WorkbenchCorners: React.FC<{ dark?: boolean; mist?: boolean }> = ({
  dark = false,
  mist = false,
}) => {
  const color = dark
    ? "border-[#9c7a44]/65"
    : mist
      ? "border-[#5d7a82]/55"
      : "border-[#876429]/55";
  return (
    <>
      <span aria-hidden="true" className={`pointer-events-none absolute top-1.5 left-1.5 h-2.5 w-2.5 border-t border-l ${color}`} />
      <span aria-hidden="true" className={`pointer-events-none absolute top-1.5 right-1.5 h-2.5 w-2.5 border-t border-r ${color}`} />
      <span aria-hidden="true" className={`pointer-events-none absolute bottom-1.5 left-1.5 h-2.5 w-2.5 border-b border-l ${color}`} />
      <span aria-hidden="true" className={`pointer-events-none absolute right-1.5 bottom-1.5 h-2.5 w-2.5 border-r border-b ${color}`} />
    </>
  );
};
