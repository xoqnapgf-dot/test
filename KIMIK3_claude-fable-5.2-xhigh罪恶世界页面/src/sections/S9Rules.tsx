import { sections } from "@/data/doc";
import { Reveal, Rich, SectionHead } from "@/components/bits";
import { cn } from "@/utils/cn";

const sec = sections[9];

export default function S9Rules() {
  return (
    <section id={sec.id} className="scroll-mt-16">
      <div className="mx-auto max-w-[1200px] px-5 md:px-10 pt-20 md:pt-28">
        <SectionHead num={sec.num} title={sec.title} />
        <Reveal>
          <div className="border border-ink/40 p-[5px]">
            <ol className="border border-ink/20 bg-card px-6 py-3 md:px-12 md:py-6">
              {sec.items.map((b, i) => {
                const x = b.x ?? "";
                const c = x.indexOf("：");
                const lead = b.lead || (c > 0 && c <= 12 ? x.slice(0, c + 1) : "");
                const rest = x.slice(lead.length);
                return (
                  <li
                    key={i}
                    className={cn(
                      "grid gap-x-4 lg:gap-x-6 gap-y-1.5 py-6 md:py-7 border-b border-line last:border-b-0 items-baseline",
                      lead ? "md:grid-cols-[34px_250px_minmax(0,1fr)] lg:grid-cols-[34px_270px_minmax(0,1fr)]" : "md:grid-cols-[34px_minmax(0,1fr)]"
                    )}
                  >
                    <span className="font-mono2 text-[11.5px] text-seal">{String(i + 1).padStart(2, "0")}</span>
                    {lead && <h3 className="font-song font-black text-[19px] md:text-[21px] text-ink leading-snug">{lead}</h3>}
                    <p
                      className={cn(
                        "prose-zs font-song",
                        lead ? "text-[15.5px] md:text-[16.5px] text-ink2 max-w-[640px]" : "text-[15.5px] md:text-[17px] text-ink2 max-w-[760px]"
                      )}
                    >
                      <Rich text={rest} />
                    </p>
                  </li>
                );
              })}
            </ol>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
