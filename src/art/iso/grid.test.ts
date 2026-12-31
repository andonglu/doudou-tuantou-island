import { describe, expect, it } from 'vitest'
import {
  HALF_H,
  HALF_W,
  TILE_H,
  TILE_W,
  diamondPoints,
  footprintCenter,
  footprintCorners,
  getDepth,
  mapBounds,
  tileToWorld,
  worldToTile
} from './grid'

describe('等距网格投影（V2.0 §3）', () => {
  it('逻辑瓦片 64×32，宽高比严格 2:1（§3.4）', () => {
    expect(TILE_W).toBe(64)
    expect(TILE_H).toBe(32)
    expect(TILE_W / TILE_H).toBe(2)
    expect(HALF_W).toBe(32)
    expect(HALF_H).toBe(16)
  })

  it('原点为 (0,0)，tx 向东南、ty 向西南（§4.1 固定投影方向）', () => {
    expect(tileToWorld(0, 0)).toEqual({ x: 0, y: 0 })
    expect(tileToWorld(1, 0)).toEqual({ x: HALF_W, y: HALF_H })
    expect(tileToWorld(0, 1)).toEqual({ x: -HALF_W, y: HALF_H })
    // 沿对角线走，x 不动、y 递增（等距的「正南」）
    expect(tileToWorld(3, 3)).toEqual({ x: 0, y: 6 * HALF_H })
  })

  it('tileToWorld / worldToTile 全网格往返一致', () => {
    for (let ty = -6; ty <= 30; ty++) {
      for (let tx = -6; tx <= 30; tx++) {
        const w = tileToWorld(tx, ty)
        expect(worldToTile(w.x, w.y)).toEqual({ tx, ty })
      }
    }
  })

  it('瓦片内部（菱形约束 |dx|/32 + |dy|/16 < 1）任意点仍落在同一格（§3.2）', () => {
    const { x, y } = tileToWorld(7, 11)
    for (let dy = -HALF_H + 1; dy < HALF_H; dy += 2) {
      for (let dx = -HALF_W + 1; dx < HALF_W; dx += 2) {
        if (Math.abs(dx) / HALF_W + Math.abs(dy) / HALF_H >= 0.98) continue
        expect(worldToTile(x + dx, y + dy)).toEqual({ tx: 7, ty: 11 })
      }
    }
    // 明显越出菱形就该落到邻格，不能「粘」在原格（顶点是四格共享的边界，归属不唯一，不测）
    expect(worldToTile(x, y - HALF_H * 1.5)).not.toEqual({ tx: 7, ty: 11 })
    expect(worldToTile(x + HALF_W * 1.5, y)).not.toEqual({ tx: 7, ty: 11 })
    expect(worldToTile(x, y + HALF_H * 2)).toEqual({ tx: 8, ty: 12 })
  })

  it('单格 footprint 的四角就是瓦片菱形四点（北→东→南→西）', () => {
    const w = tileToWorld(5, 9)
    expect(footprintCorners(5, 9, 1, 1)).toEqual(diamondPoints(w.x, w.y))
  })

  it('多格 footprint 外扩半格，四点顺序为北→东→南→西（§6.3）', () => {
    const [n, e, s, w] = footprintCorners(4, 3, 4, 4)
    const c = footprintCenter(4, 3, 4, 4)
    // 北最高、南最低；东最右、西最左
    expect(n.y).toBeLessThan(e.y)
    expect(s.y).toBeGreaterThan(e.y)
    expect(e.x).toBeGreaterThan(n.x)
    expect(w.x).toBeLessThan(n.x)
    // 中心对称
    expect((n.x + s.x) / 2).toBeCloseTo(c.x, 6)
    expect((n.y + s.y) / 2).toBeCloseTo(c.y, 6)
    expect((e.x + w.x) / 2).toBeCloseTo(c.x, 6)
    expect((e.y + w.y) / 2).toBeCloseTo(c.y, 6)
    // 半宽半高外扩量与 footprint 尺寸挂钩
    expect(e.x - w.x).toBe((4 + 4) * HALF_W)
    expect(s.y - n.y).toBe((4 + 4) * HALF_H)
  })

  it('footprintCenter 等于对角瓦片中心的中点', () => {
    const a = tileToWorld(4, 3)
    const b = tileToWorld(7, 6)
    const c = footprintCenter(4, 3, 4, 4)
    expect(c.x).toBeCloseTo((a.x + b.x) / 2, 6)
    expect(c.y).toBeCloseTo((a.y + b.y) / 2, 6)
  })

  it('深度按脚底世界 Y，同 Y 用 offset 强制前后（§9.1）', () => {
    const front = tileToWorld(6, 6).y
    const back = tileToWorld(5, 5).y
    expect(getDepth(front)).toBeGreaterThan(getDepth(back))
    expect(getDepth(back, 100)).toBeGreaterThan(getDepth(front))
    expect(getDepth(front)).toBe(front)
  })

  it('mapBounds 覆盖整张图并外扩半格，可用作相机边界', () => {
    const b = mapBounds(24, 24)
    const corners = [tileToWorld(0, 0), tileToWorld(23, 0), tileToWorld(23, 23), tileToWorld(0, 23)]
    for (const p of corners) {
      expect(p.x - HALF_W).toBeGreaterThanOrEqual(b.minX)
      expect(p.x + HALF_W).toBeLessThanOrEqual(b.maxX)
      expect(p.y - HALF_H).toBeGreaterThanOrEqual(b.minY)
      expect(p.y + HALF_H).toBeLessThanOrEqual(b.maxY)
    }
    expect(b.maxX - b.minX).toBe((24 + 24) * HALF_W)
    expect(b.maxY - b.minY).toBe((24 + 24) * HALF_H)
    expect(b.minX).toBe(-b.maxX)
  })
})