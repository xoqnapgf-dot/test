import { poem } from "@/content/poem";
import { cn } from "@/utils/cn";

/** 竖排的《自度》：八列，自右向左（vertical-rl 下块级元素自然从右往左排） */
export function PoemVertical({ className, size = "md" }: { className?: string; size?: "md" | "lg" }) {
  return (
    <figure className={cn("m-0 inline-block", className)}>
      <div
        className={cn(
          "display leading-none",
          size === "lg" ? "text-[1.6rem] md:text-[2rem]" : "text-[1.25rem] md:text-[1.45rem]"
        )}
        style={{ writingMode: "vertical-rl", textOrientation: "upright" }}
      >
        <span
          className="block text-[0.6em] tracking-[0.35em] text-ink-3"
          style={{ marginBlockEnd: "0.9em", paddingBlockStart: "0.2em" }}
          aria-hidden
        >
          自度
        </span>
        {poem.lines.map((l, i) => (
          <span
            key={l.text}
            className={cn("block tracking-[0.18em]", l.broken && "text-zhu")}
            style={{ marginBlockEnd: i === poem.lines.length - 1 ? 0 : "0.75em" }}
          >
            {l.text}
          </span>
        ))}
      </div>
      <figcaption className="sr-only">
        {poem.title}：{poem.lines.map((l) => l.text).join("，")}。
      </figcaption>
    </figure>
  );
}

/** 横排的《自度》 */
export function PoemHorizontal({ className }: { className?: string }) {
  return (
    <div className={cn("display grid grid-cols-1 gap-y-1 text-[1.2rem] sm:grid-cols-2 sm:gap-x-10 md:text-[1.4rem]", className)}>
      {poem.lines.map((l) => (
        <span key={l.text} className={cn("tracking-[0.1em]", l.broken && "text-zhu")}>
          {l.text}
          {l.rhyme ? "。" : "，"}
        </span>
      ))}
    </div>
  );
}
