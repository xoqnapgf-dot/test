import { nodeByCode, partId, principles } from "../content/model";

const principleIds = new Map(principles.map((p) => [p.code!, p.id]));

/**
 * Wrap cross references found in the original text in anchors.
 * Text is never changed — only <a> tags are added around existing characters.
 */
export function linkify(html: string): string {
  // split on tags so we only touch text segments
  return html
    .split(/(<[^>]+>)/)
    .map((seg) => (seg.startsWith("<") ? seg : linkText(seg)))
    .join("");
}

function a(id: string, text: string, cls = "xref") {
  return `<a class="${cls}" href="#${id}" data-ref="${id}">${text}</a>`;
}

function linkText(s: string): string {
  // 公理1.1.4 / 推论1.1.8 / 论证1.2.1 (with the kind word)
  s = s.replace(/(公理|推论|论证)(\d\.\d\.\d+)/g, (m, k, code) => {
    const n = nodeByCode.get(code);
    return n ? a(n.id, `${k}<span class="code">${code}</span>`) : m;
  });
  // bare 1.1.1 codes (e.g. "1.1.1已明确")
  s = s.replace(/(?<![\d.>])(\d\.\d\.\d+)(?![\d.])/g, (m, code) => {
    const n = nodeByCode.get(code);
    return n ? a(n.id, `<span class="code">${code}</span>`) : m;
  });
  // section codes 1.1 / 1.2 / 1.3 (e.g. "在1.1中", "（1.2）")
  s = s.replace(/(?<![\d.>])(1\.[123])(?![\d.])/g, (m, code) => {
    const id = principleIds.get(code);
    return id ? a(id, `<span class="code">${code}</span>`) : m;
  });
  // "见第三部分" inside 1.2 refers to 1.2 第三部分：正当财产权
  s = s.replace(/见第三部分/g, (m) => {
    const id = partId("1.2", 3);
    return id ? `见${a(id, "第三部分")}` : m;
  });
  return s;
}
