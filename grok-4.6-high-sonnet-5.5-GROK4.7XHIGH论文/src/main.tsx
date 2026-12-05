import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./embedded-fonts.css";
import "./index.css";
import App from "./App";
import { images } from "./lib/images";

document.documentElement.style.setProperty("--tex", `url("${images.paper}")`);

const root = document.getElementById("root");
if (root) {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
