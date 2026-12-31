import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { P, V1, remapTable } from './palette'

const MAP_FILES = ['island.ts', 'isles.ts', 'boat.ts']

describe('palette V1.0 色板映射', () => {
  it('品牌主色与规范 §2 一致', () => {
    expect(V1.blue).toBe('#63B9E8')
    expect(V1.orange).toBe('#FFAA55')
    expect(V1.cream).toBe('#FFF5DF')
    expect(V1.green).toBe('#77C99A')
    expect(V1.brown).toBe('#594638')
  })

  it('地图模块所有 P() 色值都已收录映射表（防漏项回退旧色）', () => {
    const table = remapTable()
    const missing: string[] = []
    for (const f of MAP_FILES) {
      const src = readFileSync(resolve(__dirname, f), 'utf-8')
      for (const m of src.matchAll(/P\('(#[0-9a-fA-F]{6})'\)/g)) {
        const hex = m[1].toLowerCase()
        if (!(hex in table)) missing.push(`${f}:${hex}`)
      }
    }
    expect(missing).toEqual([])
  })

  it('映射结果都是合法 6 位 hex 且不等于纯黑', () => {
    for (const [from, to] of Object.entries(remapTable())) {
      expect(from).toMatch(/^#[0-9a-f]{6}$/)
      expect(to).toMatch(/^#[0-9A-Fa-f]{6}$/)
      expect(to.toLowerCase()).not.toBe('#000000')
    }
    expect(P('#5b3a1e')).toBe('#594638')
    expect(P('#7ed15f')).toBe('#7ACD9C')
  })

  it('未收录色值原样返回（兜底行为）', () => {
    expect(P('#123456')).toBe('#123456')
  })
})