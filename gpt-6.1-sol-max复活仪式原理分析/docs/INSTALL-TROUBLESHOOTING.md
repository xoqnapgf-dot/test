# Windows 安装故障：Rollup 4.67.3 在 npm 镜像上返回 404

## 实际原因

这不是项目源码、Node 安装或 Windows 权限的问题。

旧锁文件固定了 `rollup@4.67.3`。该版本已出现在官方 npm，但国内镜像（如 `registry.npmmirror.com`）当时只同步到 `4.67.2`。npm 从镜像读取依赖时，会请求镜像上的 404 tarball，于是安装中止。

本项目现已在源码和锁文件中同时固定：

- `vite@7.3.7`
- `rollup@4.67.2`

Vite 7.3.7 的要求是 Rollup `^4.43.0`，因此 `4.67.2` 完全兼容。镜像上的 Rollup 26 个平台包（包括 Windows x64 原生包）均已验证可下载。

## 已经更新项目时的安装方法

在项目目录运行：

```bat
npm install
npm run build
```

使用更快的国内镜像也可以：

```bat
npm install --registry=https://registry.npmmirror.com
npm run build
```

## 仍然使用旧锁文件时的即时修复

不必重装 Node，也不必删除整个项目。在项目目录直接运行：

```bat
npm cache clean --force
npm install --save-dev --save-exact rollup@4.67.2 --registry=https://registry.npmmirror.com
npm run build
```

这条命令会同步修正 `package.json` 与 `package-lock.json` 中的 Rollup 版本。该修复流程已在 Windows 对应的锁文件状态下验证：所有 Rollup 相关条目均重新解析为 `4.67.2`。

如果 `node_modules` 已处于损坏状态，再运行：

```bat
rmdir /s /q node_modules
npm install --registry=https://registry.npmmirror.com
npm run build
```

## 如果国内镜像仍有临时同步问题

网络可访问官方源时，可临时绕过镜像：

```bat
npm cache clean --force
npm install --registry=https://registry.npmjs.org
npm run build
```

不需要永久修改全局 npm 配置。

## 版本建议

- 推荐 Node.js 20.19 以上或 22.12 以上。实际构建在 Node 20.20.2 上完成。
- 修改依赖后运行 `npm ci` 可严格按锁文件安装；它比 `npm install` 更适合重复构建。
- 安装完成后运行 `npm run build`。成功时会重新生成 `dist/index.html`，也可以直接打开项目根目录下的 `start.html`。

## 验证记录

- `npm ci --ignore-scripts --registry=https://registry.npmmirror.com`：全新安装 106 个包，成功。
- `npm ls rollup --depth=2`：Vite、`vite-plugin-singlefile` 与项目本身全部去重到 `rollup@4.67.2`。
- 对镜像上的全部 26 个 Rollup 平台 tarball 做 HEAD 检查：全部返回 200，无缺失。
- 从模拟的旧 `rollup@4.67.3` 锁文件执行即时修复命令：所有 Rollup 条目成功降为 `4.67.2`。
- `npm audit`：0 个已知漏洞。
- `npm run build`：成功生成可离线打开的 `dist/index.html`。
