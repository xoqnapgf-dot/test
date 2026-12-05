# 边界研究：前沿 AI 的工程边界

一份中文单页工程研究报告，资料核验日期为 **2026-11-18**。报告、计算器、Markdown、CSV 和 JSON 导出共享同一个计算模型。页面无需后端、第三方账户或运行时外部 API；字体和技术插图均在本地提供。

## 运行

```sh
npm install
npm run dev
npm run build
```

## 研究文件

- `public/data/research-report.md`：完整报告，包括八项论证、成本分项、敏感性和参考资料。
- `src/research/model.ts`：语料库存、三档预算、权重体积、全注意力与解码模型。
- `src/research/report.ts`：正文、证据边界和冲突口径。
- `src/research/sources.json`：来源标题、链接、日期、阅读范围及支持的结论。
- `public/data/source-access.json`：访问状态、实际访问日期、原始响应 SHA-256 指纹。
- `public/data/epoch-model-snapshot.csv`：核验时取得的五条 Epoch 模型记录的相关字段。
- `public/data/model-results.json`：未舍入的输入与计算结果。

## 重算与检查

```sh
node research/make_artifacts.mjs
python research/verify_numbers.py
npx tsc --noEmit
```

`research/verify_numbers.py` 使用独立的 Decimal 计算路径检查三档成本、卡时、时间、电费、100M 缓存与吞吐。金额是明确假设下的工程预算，不能据此推断任一厂商真实成本或模型性能。

可选浏览器集成测试：启动网站后，使用已有 Playwright 安装运行 `node research/browser-check.mjs`。可通过 `PLAYWRIGHT_MODULE` 指定模块路径，通过 `REPORT_URL` 指定测试地址。

## 证据复核

`research/fetch_evidence.py` 可重新打开来源；需 Python 的 beautifulsoup4 和 pypdf。动态网页和 CSV 会变化，重新运行将更新访问记录，不应把新快照冒充旧快照。正文内「仅摘要」表示没有核读论文全文；阅读方法或某个实验段落也不代表独立重复了实验。

同一机构的论文、仓库、模型卡及其转载，不按独立实测重复计数。尚无独立交叉验证的估计在「证据与数据核验」中保留，未以平均数填补。