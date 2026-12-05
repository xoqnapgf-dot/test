import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import report from "./report.md?raw";

export default function App() {
  return (
    <main className="report-page">
      <article className="report">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{report}</ReactMarkdown>
      </article>
      <footer className="report-footer">
        本页只是上面这份研究报告的可读版本；资料检索与计算过程见报告第 9 节。
      </footer>
    </main>
  );
}
