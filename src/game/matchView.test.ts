import { describe, expect, it } from 'vitest'
import { MATCH_COLS, MATCH_ROWS, findMatches } from './match3'
import { boardValues, collapseTiles, makePlayableTiles, swapViewTiles } from './matchView'
import { mulberry32 } from '../art/clay'

describe('消消乐视图棋子逻辑（动画分层）', () => {
  it('交换两个棋子只改变它们的行列位置，id 保持不变', () => {
    const nextId = { n: 1 }
    const tiles = makePlayableTiles(mulberry32(42), nextId)
    const byIdBefore = new Map(tiles.map((t) => [t.id, { row: t.row, col: t.col, kind: t.kind }]))
    const swapped = swapViewTiles(tiles, 0, 1)
    expect(swapped).toHaveLength(30)
    for (const t of swapped) {
      const orig = byIdBefore.get(t.id)!
      expect(t.kind).toBe(orig.kind)
    }
    const aPos = swapped.find((t) => t.id === tiles[0].id)!
    const bPos = swapped.find((t) => t.id === tiles[1].id)!
    expect([aPos.row, aPos.col]).toEqual([0, 1])
    expect([bPos.row, bPos.col]).toEqual([0, 0])
  })

  it('消除后下落：不重复占位、不留空格、每列数量守恒且幸存者相对顺序不变', () => {
    for (const seed of [1, 7, 99, 12345]) {
      const rng = mulberry32(seed)
      const nextId = { n: 100 }
      let tiles = makePlayableTiles(rng, nextId)
      for (let step = 0; step < 8; step++) {
        // 人为消掉若干棋子（模拟 3~6 格消除）
        const removedIds = new Set(tiles.slice(step, step + 3 + (seed % 4)).map((t) => t.id))
        const { survivors, spawned } = collapseTiles(tiles, removedIds, rng, nextId)
        const all = [...survivors, ...spawned.map((s) => s.tile)]
        expect(all).toHaveLength(MATCH_COLS * MATCH_ROWS)
        const slots = new Set(all.map((t) => `${t.row},${t.col}`))
        expect(slots.size).toBe(MATCH_COLS * MATCH_ROWS)
        expect(boardValues(all).every((v) => v >= 0 && v < 4)).toBe(true)

        for (let col = 0; col < MATCH_COLS; col++) {
          const beforeOrder = tiles.filter((t) => t.col === col && !removedIds.has(t.id)).sort((a, b) => a.row - b.row).map((t) => t.id)
          const afterOrder = survivors.filter((t) => t.col === col).sort((a, b) => a.row - b.row).map((t) => t.id)
          expect(afterOrder).toEqual(beforeOrder)
          const colSpawned = spawned.filter((s) => s.tile.col === col)
          expect(colSpawned.every((s) => s.fromRow < 0)).toBe(true)
        }
        tiles = all
      }
    }
  })

  it('交换后的视图棋盘与 match3 的 findMatches 规则一致', () => {
    const rng = mulberry32(2026)
    const tiles = makePlayableTiles(rng, { n: 1 })
    const v0 = boardValues(tiles)
    expect(v0.length).toBe(MATCH_COLS * MATCH_ROWS)
    expect(findMatches(v0).length).toBe(0)
    // 交换一对不相同的相邻棋子时 boardValues 恰好在那两格互换
    const b = boardValues(swapViewTiles(tiles, 0, 1))
    expect(b[0]).toBe(v0[1])
    expect(b[1]).toBe(v0[0])
  })
})
