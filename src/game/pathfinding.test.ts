import { describe, expect, it } from 'vitest'
import { canStandAt, findPath } from './pathfinding'
import { TOWN_01 } from './maps/town01'

const W = TOWN_01.walkable
const C = TOWN_01.cols
const R = TOWN_01.rows

function makeGrid(cols: number, rows: number, blocked: Array<[number, number]>): boolean[] {
  const g = new Array(cols * rows).fill(true)
  for (const [x, y] of blocked) g[y * cols + x] = false
  return g
}

describe('网格寻路（BFS）', () => {
  it('直线路径：相邻格', () => {
    const g = makeGrid(5, 5, [])
    expect(findPath(g, 5, 5, { tx: 1, ty: 1 }, { tx: 1, ty: 2 })).toEqual([{ tx: 1, ty: 2 }])
  })

  it('路径不含起点、含终点', () => {
    const g = makeGrid(5, 5, [])
    const p = findPath(g, 5, 5, { tx: 0, ty: 0 }, { tx: 3, ty: 0 })
    expect(p[0]).toEqual({ tx: 1, ty: 0 })
    expect(p[p.length - 1]).toEqual({ tx: 3, ty: 0 })
    expect(p.some((q) => q.tx === 0 && q.ty === 0)).toBe(false)
    expect(p.length).toBe(3)
  })

  it('绕开障碍：不会穿过不可走格', () => {
    // (1,0) (1,1) (1,2) 堵住，必须绕 (2,y)
    const g = makeGrid(4, 4, [[1, 0], [1, 1], [1, 2]])
    const p = findPath(g, 4, 4, { tx: 0, ty: 1 }, { tx: 3, ty: 1 })
    expect(p.length).toBeGreaterThan(0)
    for (const q of p) expect(g[q.ty * 4 + q.tx]).toBe(true)
    expect(p).toContainEqual({ tx: 1, ty: 3 })
  })

  it('不可达返回空数组', () => {
    // 目标被四面围死
    const g = makeGrid(5, 5, [[1, 1], [3, 1], [2, 0], [2, 2]])
    expect(findPath(g, 5, 5, { tx: 0, ty: 4 }, { tx: 2, ty: 1 })).toEqual([])
  })

  it('点水面 → 退到最近的可走格（岸边）', () => {
    const g = makeGrid(5, 5, [[4, 4]])
    const p = findPath(g, 5, 5, { tx: 0, ty: 4 }, { tx: 4, ty: 4 })
    // (4,4) 不可走，到它的曼哈顿距离为 1 的岸边有 (3,4) 和 (4,3) 两个，任一都合理
    const end = p[p.length - 1]
    expect(end).toBeTruthy()
    expect(Math.abs(end.tx - 4) + Math.abs(end.ty - 4)).toBe(1)
    expect(g[end.ty * 5 + end.tx]).toBe(true)
  })

  it('起点即终点返回空', () => {
    expect(findPath(W, C, R, { tx: 11, ty: 13 }, { tx: 11, ty: 13 })).toEqual([])
  })

  it('暖暖小镇：出生点到每栋建筑门口都可走通', () => {
    const from = { tx: TOWN_01.spawn.tx, ty: TOWN_01.spawn.ty }
    for (const l of TOWN_01.landmarks.filter((x) => x.id.startsWith('b_'))) {
      const p = findPath(W, C, R, from, { tx: l.tx, ty: l.ty })
      expect(p.length, l.id).toBeGreaterThan(0)
      expect(p[p.length - 1], l.id).toEqual({ tx: l.tx, ty: l.ty })
    }
  })

  it('暖暖小镇：出生点到每个学习物品所在格都可走通', () => {
    const from = { tx: TOWN_01.spawn.tx, ty: TOWN_01.spawn.ty }
    for (const it of TOWN_01.interactive) {
      const p = findPath(W, C, R, from, { tx: it.tx, ty: it.ty })
      expect(p.length, it.id).toBeGreaterThan(0)
      expect(p[p.length - 1], it.id).toEqual({ tx: it.tx, ty: it.ty })
    }
  })
})

describe('canStandAt', () => {
  it('边界外不可站', () => {
    expect(canStandAt(W, C, R, -1, 0)).toBe(false)
    expect(canStandAt(W, C, R, 0, R)).toBe(false)
  })
  it('水面不可站', () => {
    expect(canStandAt(W, C, R, 0, 23)).toBe(false)
  })
  it('主路可站', () => {
    expect(canStandAt(W, C, R, 11, 13)).toBe(true)
  })
})
