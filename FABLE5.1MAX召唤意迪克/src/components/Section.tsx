import type { ReactNode } from "react";

type Props = {
  id: string;
  n: string;
  kicker: string;
  title: string;
  thesis?: string;
  children: ReactNode;
};

export default function Section({ id, n, kicker, title, thesis, children }: Props) {
  return (
    <section id={id} className="hairline relative scroll-mt-14 border-t py-20 md:py-28">
      <div className="mx-auto w-full max-w-[1120px] px-5 md:px-10">
        <header className="max-w-[780px]" data-reveal>
          <div className="kicker flex items-center gap-3">
            <span>§ {n}</span>
            <span className="bg-pupil/60 h-px w-8" />
            <span>{kicker}</span>
          </div>
          <h2 className="serif text-bone mt-5 text-[1.85rem] leading-[1.28] font-medium md:text-[2.5rem]">
            {title}
          </h2>
          {thesis && (
            <p className="text-bone-2 mt-5 text-[1.03rem] leading-[1.9] md:text-[1.1rem]">{thesis}</p>
          )}
        </header>
        <div className="mt-12 md:mt-16">{children}</div>
      </div>
    </section>
  );
}

export function Callout({
  children,
  tone = "pupil",
  label,
}: {
  children: ReactNode;
  tone?: "pupil" | "blood" | "bone";
  label?: string;
}) {
  const border =
    tone === "blood" ? "border-blood-2/70" : tone === "bone" ? "border-bone/40" : "border-pupil/70";
  const text = tone === "blood" ? "text-blood-2" : tone === "bone" ? "text-bone-2" : "text-pupil";
  return (
    <div className={`bg-ink-2/60 relative my-8 border-l-2 ${border} py-4 pr-5 pl-5 md:pl-6`} data-reveal>
      {label && <div className={`kicker mb-2 ${text}`}>{label}</div>}
      <div className="text-bone text-[1.02rem] leading-[1.9] md:text-[1.08rem]">{children}</div>
    </div>
  );
}

export function Prose({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`prose-x max-w-[780px] ${className}`} data-reveal>
      {children}
    </div>
  );
}

export function Big({ children }: { children: ReactNode }) {
  return (
    <p className="serif text-bone my-10 max-w-[900px] text-[1.5rem] leading-[1.55] font-medium md:text-[2rem]" data-reveal>
      {children}
    </p>
  );
}
