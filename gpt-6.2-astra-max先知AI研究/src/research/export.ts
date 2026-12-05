import sources from './sources.json'
import { ACCESS_DATE, coreRows, results, scenarios } from './model'
import { assumptions, chapters, checks, summaryLead, summaryText, unitNote, type Block } from './report'

const mdTable = (heads: string[], rows: string[][]) => [heads, heads.map(() => '---'), ...rows].map(row => `| ${row.map(v => v.replace(/\n/g, '<br>').replace(/\|/g, '\\|')).join(' | ')} |`).join('\n')
function markdownBlock(b: Block) {
  if (b.type === 'table') return mdTable(b.heads, b.rows) + (b.caption ? `\n\n${b.caption}` : '')
  if (b.type === 'h') return `#### ${b.text}`
  if (b.type === 'formula') return `\`\`\`text\n${b.text}\n\`\`\``
  return (b.type === 'note' ? '> ' : '') + b.text
}
export function reportMarkdown() {
  return ['# 前沿 AI 的工程边界', `边界研究 / BL-001 · v1.0\n\n资料访问日期：${ACCESS_DATE}`, '## 01 结论摘要', `**${summaryLead}**\n\n${summaryText}`, '## 02 关键数字总览', mdTable(['指标', '乐观', '中性', '悲观'], coreRows), unitNote, '## 03 八项研究问题', ...chapters.flatMap((c, i) => [`### ${i + 1}. ${c.title}`, c.lead, ...c.blocks.map(markdownBlock)]), '## 04 假设与敏感性分析', ...assumptions.map(markdownBlock), '## 05 证据与数据核验', ...checks.map(markdownBlock), '## 06 参考资料', ...sources.map(s => `[${s.id}] **${s.title}**\n\n${s.publisher} · ${s.date} · 访问：${ACCESS_DATE} · 阅读范围：${s.read}\n\n${s.url}\n\n支持：${s.note}`)].join('\n\n')
}
export function downloadFile(filename: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const a = document.createElement('a'); a.href = url; a.download = filename
  document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1500)
}
export function exportReport(format: 'md' | 'csv' | 'json') {
  if (format === 'md') downloadFile('boundary-lab-research-report.md', reportMarkdown(), 'text/markdown;charset=utf-8')
  if (format === 'csv') {
    const rows = [['指标', '乐观', '中性', '悲观'], ...coreRows, ['口径', '工程估算，非实测', '工程估算，非实测', '工程估算，非实测'], ['资料核验日期', ACCESS_DATE, ACCESS_DATE, ACCESS_DATE]]
    downloadFile('boundary-lab-key-figures.csv', '\uFEFF' + rows.map(row => row.map(c => `"${c.replace(/"/g, '""')}"`).join(',')).join('\r\n'), 'text/csv;charset=utf-8')
  }
  if (format === 'json') downloadFile('boundary-lab-model-inputs-results.json', JSON.stringify({ date: ACCESS_DATE, units: 'USD, seconds, decimal bytes, FLOP, GPU-hours', scenarios, results, sources }, null, 2), 'application/json')
}