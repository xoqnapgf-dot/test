import { sections } from "../content/paper";

const clean = (t: string) => t.replace(/\[\[[^\]]*\]\]/g, "").replace(/\*\*/g, "");

export const bodyStats = (() => {
  let cjk = 0;
  let all = 0;
  for (const s of sections) {
    for (const b of s.blocks) {
      if ("text" in b) {
        const t = clean(b.text);
        cjk += (t.match(/[\u4e00-\u9fff]/g) ?? []).length;
        all += t.replace(/\s/g, "").length;
      }
    }
  }
  return { cjk, all, minutes: Math.max(1, Math.round(cjk / 380)) };
})();

/** 按正文出现顺序收集被引用的文献 key */
export const citedKeys: string[] = (() => {
  const seen: string[] = [];
  const re = /\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/g;
  for (const s of sections) {
    for (const b of s.blocks) {
      if (!("text" in b)) continue;
      let m: RegExpExecArray | null;
      while ((m = re.exec(b.text)) !== null) {
        for (const k of m[1].split(";")) if (!seen.includes(k)) seen.push(k);
      }
    }
  }
  return seen;
})();
