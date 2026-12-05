import { build } from 'esbuild'
import { mkdir, writeFile } from 'node:fs/promises'

const { outputFiles } = await build({
  stdin: { contents: "export * from './src/research/model'; export {reportMarkdown} from './src/research/export';", resolveDir: process.cwd() },
  bundle: true, format: 'esm', platform: 'node', write: false,
})
const m = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].contents).toString('base64')}`)
await mkdir('public/data', { recursive: true })
await writeFile('public/data/research-report.md', m.reportMarkdown())
await writeFile('public/data/model-results.json', JSON.stringify({
  accessed: m.ACCESS_DATE, units: 'nominal USD; decimal bytes; GPU-hours; FLOP',
  specialty: m.specialty, corpus: m.corpus, inputs: m.scenarios, results: m.results,
  attention100M: m.long, shortDecodeTokensPerSecond: m.decodeRows,
}, null, 2))
console.log('Exported the complete report and unrounded model results.')