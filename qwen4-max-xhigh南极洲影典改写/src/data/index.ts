import { v1 } from './v1'
import { v2 } from './v2'
import { v3 } from './v3'
import { v4 } from './v4'
import { v5 } from './v5'
import type { Chapter } from './frame'
import { world } from './world'
import { characters } from './characters'

export * from './frame'
export * from './world'
export * from './characters'
export * from './notes'

export const chapters: Chapter[] = [...v1, ...v2, ...v3, ...v4, ...v5]

export const byId = new Map(chapters.map((c) => [c.id, c]))
export const byNum = new Map(chapters.map((c) => [c.n, c]))
export const worldById = new Map(world.map((w) => [w.id, w]))
export const charById = new Map(characters.map((c) => [c.id, c]))

/** 每条设定被哪些章使用 */
export const ruleUsage: Record<string, number[]> = (() => {
  const m: Record<string, number[]> = {}
  for (const w of world) m[w.id] = []
  for (const c of chapters) for (const d of c.drives) if (m[d]) m[d].push(c.n)
  return m
})()

/** 每个人物出现在哪些章 */
export const charUsage: Record<string, number[]> = (() => {
  const m: Record<string, number[]> = {}
  for (const c of characters) m[c.id] = []
  for (const ch of chapters) for (const p of ch.chars) if (m[p]) m[p].push(ch.n)
  return m
})()

export const stats = {
  chapters: chapters.length,
  volumes: 5,
  rules: world.length,
  cast: characters.length,
  beats: chapters.reduce((a, c) => a + c.beats.length, 0),
  interludes: chapters.filter((c) => c.interlude).length,
  chars: chapters.reduce(
    (a, c) =>
      a +
      c.synopsis.length +
      c.beats.reduce((x, b) => x + b.d.length + b.t.length, 0) +
      c.plant.join('').length +
      c.pay.join('').length +
      c.fix.length,
    0,
  ),
}

export function chapterMarkdown(c: Chapter): string {
  const lines: string[] = []
  lines.push(`## 第${c.n}章 ${c.zh}`)
  lines.push(`*${c.it}*`)
  lines.push('')
  lines.push(`- **主旨**：${c.theme}`)
  lines.push(`- **时间**：${c.age}`)
  lines.push(`- **视点**：${c.pov}`)
  lines.push(`- **驱动设定**：${c.drives.map((d) => worldById.get(d)?.name ?? d).join('、')}`)
  lines.push(`- **出场**：${c.chars.map((d) => charById.get(d)?.name ?? d).join('、')}`)
  lines.push('')
  lines.push(`> ${c.hook}`)
  lines.push('')
  lines.push(`### 梗概`)
  lines.push(c.synopsis)
  lines.push('')
  lines.push(`### 分场细纲`)
  c.beats.forEach((b, i) => lines.push(`${i + 1}. **${b.t}** — ${b.d}`))
  lines.push('')
  if (c.plant.length) lines.push(`**埋设**：${c.plant.join('；')}`)
  if (c.pay.length) lines.push(`**回收**：${c.pay.join('；')}`)
  lines.push('')
  lines.push(`**原稿来源**：${c.origin}`)
  lines.push(`**改动理由**：${c.fix}`)
  return lines.join('\n')
}
