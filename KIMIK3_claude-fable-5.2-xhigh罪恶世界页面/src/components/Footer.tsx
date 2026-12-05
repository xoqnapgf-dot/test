import { CircleCross } from "./bits";

export default function Footer() {
  return (
    <footer className="mt-24 md:mt-32 border-t border-line">
      <div className="mx-auto max-w-[1200px] px-5 md:px-10 py-12 md:py-16 flex flex-col items-center gap-6 text-center">
        <CircleCross size={26} className="text-ink/50" />
        <p className="font-song font-semibold text-[15px] md:text-[17px] text-ink tracking-[0.1em]">
          罪恶世界 · 第一卷《第八瓶水》
        </p>
        <p className="font-hei text-[10.5px] tracking-[0.3em] text-faint">
          重制版创作设定与分章梗概（定稿版） · 全文照录
        </p>
      </div>
    </footer>
  );
}
