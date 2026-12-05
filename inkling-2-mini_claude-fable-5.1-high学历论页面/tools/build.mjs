// 直接通过 Node 调用 Vite 构建，绕开 npm 在 Windows 上生成的 .cmd 启动脚本。
// 当项目路径中含有 & 等 cmd 特殊字符时，`npm run build` 会被 cmd 切断，用本脚本即可：
//   node tools/build.mjs
import { fileURLToPath } from "node:url";
import { build } from "vite";

const configFile = fileURLToPath(new URL("../vite.config.ts", import.meta.url));
await build({ configFile });
