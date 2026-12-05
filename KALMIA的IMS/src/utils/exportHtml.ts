/**
 * 一键导出：把本站打包为单文件 HTML 并下载到本地文件夹。
 *
 * 本项目由 vite-plugin-singlefile 构建，dist/index.html 本身
 * 已内联全部 JS / CSS / 字体（data URI）。因此：
 *  1) 在 http(s) 环境：直接抓取当前页面源码（即构建产物），原样下载 —— 最可靠。
 *  2) 在 file:// 环境（用户已打开导出的单文件）：fetch 会被浏览器拦截，
 *     退化为「DOM 快照」：克隆当前文档、剥离所有外链脚本/样式、清空 React
 *     挂载点，序列化内联脚本后下载。产物同样可直接双击运行。
 *  3) 开发服务器环境：源码含外链模块脚本，无法离线化，明确报错提示。
 *
 * 外部图片链接按设定允许保留（离线打开时自动隐藏，不影响功能）。
 */

export type ExportResult = {
  method: "source" | "snapshot";
  bytes: number;
  filename: string;
};

const FILENAME = "IMS-基础设定档案-单文件版.html";

function triggerDownload(html: string): number {
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = FILENAME;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  return blob.size;
}

export async function exportSingleFile(): Promise<ExportResult> {
  /* ---- 路径一：抓取构建源码 ---- */
  try {
    const url = window.location.href.split("#")[0].split("?")[0];
    const res = await fetch(url, { cache: "no-store" });
    if (res.ok) {
      const text = await res.text();
      const doc = new DOMParser().parseFromString(text, "text/html");
      const extScripts = Array.from(doc.querySelectorAll("script[src]"));
      const extStyles = Array.from(
        doc.querySelectorAll('link[rel="stylesheet"][href], link[rel="modulepreload"]')
      );
      const hasInlineModule = Array.from(doc.querySelectorAll("script:not([src])")).some(
        (s) => (s.textContent || "").length > 1000
      );
      if (extScripts.length === 0 && extStyles.length === 0 && hasInlineModule) {
        const bytes = triggerDownload(text);
        return { method: "source", bytes, filename: FILENAME };
      }
    }
  } catch {
    /* file:// 下 fetch 失败 → 走快照路径 */
  }

  /* ---- 路径二：DOM 快照 ---- */
  const clone = document.documentElement.cloneNode(true) as HTMLElement;

  // 剥离外链脚本 / 样式 / 预加载（内联的全部保留）
  clone
    .querySelectorAll('script[src], link[rel="stylesheet"], link[rel="modulepreload"], link[rel="preload"]')
    .forEach((n) => n.remove());
  // 移除 vite 开发/错误覆盖层等运行时注入物
  clone.querySelectorAll("vite-error-overlay").forEach((n) => n.remove());

  const inlineScripts = Array.from(clone.querySelectorAll("script:not([src])"));
  const hasAppBundle = inlineScripts.some((s) => (s.textContent || "").length > 1000);
  if (!hasAppBundle) {
    throw new Error(
      "当前运行的是开发服务器（脚本未内联），无法离线导出。请先执行 npm run build，在构建产物页面中使用一键导出。"
    );
  }

  // 清空 React 挂载点：单文件打开时应用会重新挂载渲染
  const root = clone.querySelector("#root");
  if (root) root.innerHTML = "";

  // 清掉 body 上可能被运行时附加的临时节点（下载锚点等）
  clone.querySelectorAll("body > a[download]").forEach((n) => n.remove());

  const html = "<!doctype html>\n" + clone.outerHTML;
  const bytes = triggerDownload(html);
  return { method: "snapshot", bytes, filename: FILENAME };
}

export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(2)} MB`;
}