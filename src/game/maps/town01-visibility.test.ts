import { describe, expect, it } from 'vitest'
import { BUILDINGS, buildingScale } from '../../art/iso/atlas'
import { footprintCorners, HALF_H, HALF_W, tileToWorld } from '../../art/iso/grid'
import { buildingDepth } from '../../art/iso/render'
import { findPath } from '../pathfinding'

import { TOWN_01 } from './town01'

/**
 * 「学习物品是否会被建筑遮住」的几何守卫（§1.4 L1 层级必须可见）。
 *
 * 与渲染器同一套常量（atlas 实测尺寸 + buildingScale + buildingDepth），
 * 不靠截图目检：等距视角下建筑贴图很高，footprint 北侧 / 西侧几格都会被屋顶盖住，
 * 肉眼在整图里很难发现一个 35×52 的小瓶子被压在屋顶下面。
 *
 * 判定（逐栋建筑，物品脚底点 P）：
 *   1. P.y ≥ 建筑排序深度 → 物品排在建筑之后绘制，画在建筑之上，可见。
 *   2. P 落在底座菱形内 → 被墙体挡住。
 *   3. P 落在底座正上方「墙体竖直投影带」内 → 被屋顶/上层挡住（等距视角下
 *      高出的部分会盖住底座以北的地面）。
 * 三条都不成立才算可见。矩形四角是贴图透明区，故不用外接矩形判定。
 */
function inDiamond(
  px: number,
  py: number,
  cx: number,
  cy: number,
  hw: number,
  hh: number
): boolean {
  return Math.abs(px - cx) / hw + Math.abs(py - cy) / hh <= 1
}

function occludedBy(px: number, py: number): string | null {
  for (const b of TOWN_01.buildings) {
    if (py >= buildingDepth(b.tx, b.ty, b.w, b.h)) continue
    const [n, e, s, w] = footprintCorners(b.tx, b.ty, b.w, b.h)
    const cx = (e.x + w.x) / 2
    const cy = (n.y + s.y) / 2
    const hw = (e.x - w.x) / 2
    const hh = (s.y - n.y) / 2
    if (inDiamond(px, py, cx, cy, hw, hh)) return b.id
    const sprite = BUILDINGS[b.assetId]
    const wallH = sprite.h * buildingScale(b.assetId, b.w, b.h) - hh * 2
    if (
      Math.abs(px - cx) <= hw &&
      py >= cy - hh - wallH &&
      py < cy - hh
    ) {
      return b.id
    }
  }
  return null
}

function footPoint(it: { tx: number; ty: number; ox?: number; oy?: number }) {
  const w = tileToWorld(it.tx, it.ty)
  return { x: w.x + (it.ox ?? 0) * HALF_W, y: w.y + (it.oy ?? 0) * HALF_H }
}

/** 供地图数据调试：返回所有「可见且可走」的格子（按到出生点距离排序）。 */
export function visibleWalkableTiles(): Array<{ tx: number; ty: number; dist: number }> {
  const out: Array<{ tx: number; ty: number; dist: number }> = []
  for (let ty = 0; ty < TOWN_01.rows; ty++) {
    for (let tx = 0; tx < TOWN_01.cols; tx++) {
      if (!TOWN_01.walkable[ty * TOWN_01.cols + tx]) continue
      const p = tileToWorld(tx, ty)
      if (occludedBy(p.x, p.y) !== null) continue
      out.push({ tx, ty, dist: Math.abs(tx - TOWN_01.spawn.tx) + Math.abs(ty - TOWN_01.spawn.ty) })
    }
  }
  return out.sort((a, b) => a.dist - b.dist)
}

describe('学习物品可见性（不被建筑遮挡，§1.4）', () => {
  for (const item of TOWN_01.interactive) {
    const p = footPoint(item)
    it(`${item.id} (${item.tx},${item.ty}) 不被建筑遮挡`, () => {
      expect(occludedBy(p.x, p.y)).toBeNull()
    })
  }

  it('每个学习物品都有一条从出生点出发的可达路径', () => {
    for (const item of TOWN_01.interactive) {
      const path = findPath(
        TOWN_01.walkable,
        TOWN_01.cols,
        TOWN_01.rows,
        TOWN_01.spawn,
        { tx: item.tx, ty: item.ty }
      )
      expect(path.length, `${item.id} 应可达`).toBeGreaterThan(0)
    }
  })
})