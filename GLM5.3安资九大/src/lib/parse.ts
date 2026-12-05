export type Block =
  | { type: "h1"; text: string }
  | { type: "h2"; text: string }
  | { type: "p"; text: string }
  | { type: "quote"; text: string }
  | { type: "fig"; id: string };

export function parse(src: string): Block[] {
  return src
    .trim()
    .split(/\n\s*\n/)
    .map((chunk) => {
      const c = chunk.trim();
      if (!c) return null;
      if (c.startsWith("# ")) return { type: "h1", text: c.slice(2).trim() } as Block;
      if (c.startsWith("## ")) return { type: "h2", text: c.slice(3).trim() } as Block;
      if (c.startsWith("> ")) {
        const text = c
          .split("\n")
          .map((l) => l.replace(/^>\s?/, "").trim())
          .filter(Boolean)
          .join("\n");
        return { type: "quote", text } as Block;
      }
      const m = c.match(/^\[\[fig:([a-z0-9]+)\]\]$/);
      if (m) return { type: "fig", id: m[1] } as Block;
      return { type: "p", text: c } as Block;
    })
    .filter((b): b is Block => b !== null);
}

export function stripMarkup(text: string): string {
  return text
    .replace(/\[\[note:(.*?)\]\]/g, "$1")
    .replace(/\[\[(r|fig):[^\]]*\]\]/g, "");
}
