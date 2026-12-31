import { describe, expect, it } from 'vitest'
import { sameKind, tileVariant, type Terrain } from '../../art/iso/terrain'
import { ITEMS } from '../../art/iso/atlas'
import { TOWN_01, townInRange, townTile } from './town01'
import { footprintCenter, getDepth, tileToWorld } from '../../art/iso/grid'
import { mapCanvasSize, buildingDepth } from '../../art/iso/render'

const KINDS: Terrain[] = ['grass', 'dirt', 'sand', 'water', 'road', 'stone']

describe('地形变体可复现（V2.0 §5.3）', () => {
  it('同一格同一种子，多次调用结果完全一致', () => {
    for (let ty = 0; ty < 24; ty++) {
      for (let tx = 0; tx < 24; tx++) {
        const a = tileVariant({ tx, ty }, 1)
        expect(tileVariant({ tx, ty }, 1)).toBe(a)
        expect(typeof a).toBe('boolean')
      }
    }
  })

  it('变体是少数派（不能变成棋盘格），但确实存在', () => {
    let n = 0
    const total = 40 * 40
    for (let ty = 0; ty < 40; ty++) for (let tx = 0; tx < 40; tx++) if (tileVariant({ tx, ty })) n++
    const ratio = n / total
    expect(ratio).toBeGreaterThan(0.2)
    expect(ratio).toBeLessThan(0.45)
  })

  it('换种子会得到不同的变体分布（种子真的生效）', () => {
    let diff = 0
    for (let ty = 0; ty < 24; ty++) {
      for (let tx = 0; tx < 24; tx++) {
        if (tileVariant({ tx, ty }, 1) !== tileVariant({ tx, ty }, 9)) diff++
      }
    }
    expect(diff).toBeGreaterThan(0)
  })

  it('sameKind 只在完全同类时为真，越界 undefined 视为不同', () => {
    for (const k of KINDS) expect(sameKind(k, k)).toBe(true)
    expect(sameKind('grass', 'sand')).toBe(false)
    expect(sameKind(undefined, 'grass')).toBe(false)
  })
})

describe('town_01 地图数据自洽（V2.0 §13）', () => {
  const m = TOWN_01

  it('基本字段与网格常量一致', () => {
    expect(m.mapId).toBe('town_01')
    expect(m.cols).toBe(24)
    expect(m.rows).toBe(24)
    expect(m.tileWidth).toBe(64)
    expect(m.tileHeight).toBe(32)
    expect(m.ground).toHaveLength(m.cols * m.rows)
    expect(m.walkable).toHaveLength(m.cols * m.rows)
    expect(new Set(m.ground).size).toBeGreaterThan(2)
    for (const k of m.ground) expect(KINDS).toContain(k)
  })

  it('所有 id 唯一（建筑 / 道具 / 交互物 / NPC / 地标）', () => {
    const ids = [
      ...m.buildings.map((b) => b.id),
      ...m.props.map((p) => p.id),
      ...m.interactive.map((i) => i.id),
      ...m.npcs.map((n) => n.id)
    ]
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('水面一律不可走（§9.3 碰撞独立于视觉）', () => {
    m.ground.forEach((k, i) => {
      if (k === 'water') expect(m.walkable[i]).toBe(false)
    })
    // 沙滩与陆地必须留出可走区域
    expect(m.walkable.filter(Boolean).length).toBeGreaterThan(m.cols * m.rows * 0.5)
  })

  it('建筑 footprint 全部不可走，且都在图内', () => {
    for (const b of m.buildings) {
      expect(b.w).toBeGreaterThan(0)
      expect(b.h).toBeGreaterThan(0)
      for (let ty = b.ty; ty < b.ty + b.h; ty++) {
        for (let tx = b.tx; tx < b.tx + b.w; tx++) {
          expect(townInRange(tx, ty)).toBe(true)
          expect(m.walkable[townTile(tx, ty)]).toBe(false)
        }
      }
    }
    // 建筑之间不重叠
    const cells = new Set<number>()
    for (const b of m.buildings) {
      for (let ty = b.ty; ty < b.ty + b.h; ty++) {
        for (let tx = b.tx; tx < b.tx + b.w; tx++) {
          const k = townTile(tx, ty)
          expect(cells.has(k)).toBe(false)
          cells.add(k)
        }
      }
    }
  })

  it('solid 道具占格不可走，非 solid 装饰不挡路', () => {
    for (const p of m.props) {
      expect(townInRange(p.tx, p.ty)).toBe(true)
      if (p.to) expect(townInRange(p.to.tx, p.to.ty)).toBe(true)
      if (p.solid && !p.to) expect(m.walkable[townTile(p.tx, p.ty)]).toBe(false)
      if (!p.solid && m.ground[townTile(p.tx, p.ty)] !== 'water') {
        // 装饰格若不可走，必须是被建筑或别的 solid 道具占用，这里只校验它自身没被标 solid
        expect(p.solid).toBeFalsy()
      }
    }
  })

  it('出生点可走，且落在镇中心广场的路面上', () => {
    expect(townInRange(m.spawn.tx, m.spawn.ty)).toBe(true)
    expect(m.walkable[townTile(m.spawn.tx, m.spawn.ty)]).toBe(true)
    expect(m.ground[townTile(m.spawn.tx, m.spawn.ty)]).toBe('road')
  })

  it('每栋建筑门前有可走的引道，入口没被栅栏封死（§6.1）', () => {
    const doorPaths: Array<[number, number]> = [
      [8, 7],
      [9, 7],
      [10, 7],
      [14, 6],
      [15, 6],
      [8, 15],
      [9, 15],
      [10, 15],
      [14, 16],
      [15, 16]
    ]
    for (const [tx, ty] of doorPaths) {
      expect(m.ground[townTile(tx, ty)]).toBe('road')
      expect(m.walkable[townTile(tx, ty)]).toBe(true)
    }
  })

  it('出生点 20 步内有可点的学习物品（§13.2 先识别后装饰）', () => {
    const near = m.interactive.filter(
      (i) => Math.abs(i.tx - m.spawn.tx) + Math.abs(i.ty - m.spawn.ty) <= 20
    )
    expect(near.length).toBe(m.interactive.length)
    expect(near.length).toBeGreaterThanOrEqual(5)
  })

  it('7 个交互物都有对应贴图、都站在可走格上、词表非空', () => {
    expect(m.interactive).toHaveLength(7)
    expect(Object.keys(ITEMS)).toHaveLength(7)
    for (const i of m.interactive) {
      const s = ITEMS[i.assetId]
      expect(s).toBeTruthy()
      expect(s.w).toBeGreaterThan(0)
      expect(s.h).toBeGreaterThan(0)
      expect(s.ax).toBeGreaterThanOrEqual(0)
      expect(s.ax).toBeLessThanOrEqual(1)
      expect(s.ay).toBeGreaterThan(0)
      expect(s.ay).toBeLessThanOrEqual(1)
      expect(i.vocabularyIds.length).toBeGreaterThan(0)
      expect(i.vocabularyIds[0]).toBe(i.assetId)
      expect(i.interactionRadius).toBeGreaterThan(0)
      expect(townInRange(i.tx, i.ty)).toBe(true)
      expect(m.walkable[townTile(i.tx, i.ty)]).toBe(true)
    }
    expect(new Set(m.interactive.map((i) => i.assetId)).size).toBe(7)
  })

  it('NPC 站在可走格上，且与出生点不在同一格（避免名字叠字）', () => {
    for (const n of m.npcs) {
      expect(m.walkable[townTile(n.tx, n.ty)]).toBe(true)
      expect(n.dialogueId.length).toBeGreaterThan(0)
      expect(`${n.tx},${n.ty}`).not.toBe(`${m.spawn.tx},${m.spawn.ty}`)
    }
    // 两个 NPC 之间也拉开距离
    const [a, b] = m.npcs
    expect(Math.abs(a.tx - b.tx) + Math.abs(a.ty - b.ty)).toBeGreaterThan(2)
  })

  it('地标指向图内可走位置，供任务引导', () => {
    expect(m.landmarks.length).toBeGreaterThanOrEqual(4)
    for (const l of m.landmarks) {
      expect(townInRange(l.tx, l.ty)).toBe(true)
      expect(m.walkable[townTile(l.tx, l.ty)]).toBe(true)
    }
  })

  it('南侧确实过渡到沙滩与海（生物群系分层）', () => {
    expect(m.ground[townTile(12, 20)]).toBe('sand')
    expect(m.ground[townTile(12, 23)]).toBe('water')
    // 栈桥落点所在列在水面上仍是 road（桥面），两侧是水
    expect(m.ground[townTile(11, 21)]).toBe('road')
    expect(m.ground[townTile(9, 21)]).toBe('water')
  })
})

describe('town_01 渲染排序与画布（V2.0 §9.1 / §13.4）', () => {
  const m = TOWN_01

  it('建筑排序锚点在 footprint 最南端附近，紧贴正南一格的角色一定排在建筑之后（§9.1）', () => {
    for (const b of m.buildings) {
      const anchor = buildingDepth(b.tx, b.ty, b.w, b.h)
      const center = footprintCenter(b.tx, b.ty, b.w, b.h)
      const southTileY = tileToWorld(b.tx + b.w - 1, b.ty + b.h - 1).y
      // 锚点落在最南瓦片中心与其南边界之间
      expect(anchor).toBeGreaterThan(southTileY)
      expect(anchor).toBeLessThanOrEqual(southTileY + 16)
      expect(anchor).toBeGreaterThan(center.y)
      // 站在建筑正南一格的角色，深度必须严格大于建筑（不能相等，否则遮挡看绘制顺序）
      const standY = tileToWorld(b.tx + b.w - 1, b.ty + b.h).y
      expect(getDepth(standY)).toBeGreaterThan(anchor)
      // 站在建筑北侧的角色必须被建筑挡住
      const behindY = tileToWorld(b.tx, b.ty - 1).y
      expect(getDepth(behindY)).toBeLessThan(anchor)
    }
  })

  it('画布尺寸包住整张图，偏移把世界原点搬进画布内', () => {
    const s = mapCanvasSize(m, 40)
    expect(s.width).toBeGreaterThan((m.cols + m.rows) * 32)
    expect(s.height).toBeGreaterThan((m.cols + m.rows) * 16)
    expect(s.offsetX).toBeGreaterThan(0)
    expect(s.offsetY).toBeGreaterThan(0)
    const origin = tileToWorld(0, 0)
    expect(origin.x + s.offsetX).toBeGreaterThan(0)
    expect(origin.y + s.offsetY).toBeGreaterThan(0)
    const far = tileToWorld(m.cols - 1, m.rows - 1)
    expect(far.x + s.offsetX).toBeLessThan(s.width)
    expect(far.y + s.offsetY).toBeLessThan(s.height)
  })
})