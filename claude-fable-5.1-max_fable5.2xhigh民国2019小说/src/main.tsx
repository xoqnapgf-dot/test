import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";

// 滚动位置由页面自己记录和恢复（见 lib/depth.ts），关掉浏览器在 load 之后的原生恢复
try {
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
} catch {
  /* ignore */
}

const rootEl = document.getElementById("root")!;
// 防止被重复执行时挂载两次
if (!rootEl.hasAttribute("data-mounted")) {
  rootEl.setAttribute("data-mounted", "1");
  createRoot(rootEl).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
