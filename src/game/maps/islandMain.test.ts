import { describe, expect, it } from 'vitest'
import { PROPS, BUILDINGS } from '../../art/iso/atlas'
import { ISLAND_MAIN, islandInRange, islandTile } from './islandMain'

const m = ISLAND_MAIN

describe('island_main 地图数据自洽（V2.1 §13）', () => {
  it('基本字段与网格常量一致', () => {
    expect(m.mapId).toBe('island_main')
    expect(m.cols).toBe(30)
    expect(m.rows).toBe(30)
    expect(m.tileWidth).toBe(64)
    expect(m.tileHeight).toBe(32)
    expect(m.ground).toHaveLength(900)
    expect(m.walkable).toHaveLength(900)
    expect(m.spawn).toEqual({ tx: 14, ty: 17 })
  })

  it('所有 id 唯一（建筑 / 道具 / 交互物 / NPC）', () => {
    const ids = [
      ...m.buildings.map((b) => b.id),
      ...m.props.map((p) => p.id),
      ...m.interactive.map((i) => i.id),
      ...m.npcs.map((n) => n.id)
    ]
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('水面一律不可走，沙滩可走', () => {
    m.ground.forEach((k, i) => {
      if (k === 'water') expect(m.walkable[i]).toBe(false)
    })
    // 沙滩大部分可走（被沙堡等建筑占的格子除外）
    let sandWalk = 0
    m.ground.forEach((k, i) => {
      if (k === 'sand' && m.walkable[i]) sandWalk++
    })
    expect(sandWalk).toBeGreaterThan(100)
    expect(m.walkable.filter(Boolean).length).toBeGreaterThan(450)
  })

  it('建筑 footprint 全部不可走、在图内且互不重叠', () => {
    const cells = new Set<number>()
    for (const b of m.buildings) {
      for (let ty = b.ty; ty < b.ty + b.h; ty++) {
        for (let tx = b.tx; tx < b.tx + b.w; tx++) {
          expect(islandInRange(tx, ty)).toBe(true)
          expect(m.walkable[islandTile(tx, ty)]).toBe(false)
          const k = islandTile(tx, ty)
          expect(cells.has(k)).toBe(false)
          cells.add(k)
        }
      }
    }
  })

  it('solid 道具占格不可走', () => {
    for (const p of m.props) {
      expect(islandInRange(p.tx, p.ty)).toBe(true)
      if (p.to) expect(islandInRange(p.to.tx, p.to.ty)).toBe(true)
      if (p.solid && !p.to) expect(m.walkable[islandTile(p.tx, p.ty)]).toBe(false)
    }
  })

  it('出生点、NPC、学习物品、地标都在可走格上', () => {
    expect(m.walkable[islandTile(m.spawn.tx, m.spawn.ty)]).toBe(true)
    for (const n of m.npcs) expect(m.walkable[islandTile(n.tx, n.ty)]).toBe(true)
    for (const i of m.interactive) expect(m.walkable[islandTile(i.tx, i.ty)]).toBe(true)
    for (const l of m.landmarks) expect(m.walkable[islandTile(l.tx, l.ty)]).toBe(true)
    expect(m.interactive).toHaveLength(7)
    expect(m.npcs).toHaveLength(2)
  })

  it('下船点在码头旁的可走格上，且不是出生点', () => {
    const land = m.landing!
    expect(land).toBeTruthy()
    // 可走，且不在水里 / 建筑里
    expect(m.walkable[islandTile(land.tx, land.ty)]).toBe(true)
    expect(m.ground[islandTile(land.tx, land.ty)]).toBe('sand')
    // 紧挨码头 h_boat（曼哈顿距离 ≤ 1）：下船即站在船边
    const boat = m.props.find((p) => p.id === 'h_boat')!
    expect(Math.abs(boat.tx - land.tx) + Math.abs(boat.ty - land.ty)).toBeLessThanOrEqual(1)
    // 下船点 ≠ 出生点：坐船回来是「在码头上岸」，不是「回家」
    expect(land).not.toEqual(m.spawn)
  })

  it('全部道具 / 建筑的 assetId 都在贴图表里登记过', () => {
    for (const p of m.props) expect(PROPS[p.assetId]).toBeTruthy()
    for (const b of m.buildings) expect(BUILDINGS[b.assetId]).toBeTruthy()
  })
})

const VALID_MODALS = new Set<string>([
  'chest', 'pet', 'shop', 'cooking', 'growth', 'whack', 'undersea', 'fishing', 'frisbee', 'library',
  'elf-memory', 'pattern', 'outer-map', 'missing', 'quests', 'parent', 'count', 'division', 'time', 'money',
  'story', 'profiles', 'garden', 'match', 'hanzi', 'pinyin', 'letter', 'boat', 'flip-match', 'flight-chess', 'nutrition'
])
const VALID_STORIES = new Set<string>(['morning', 'orchard', 'beach', 'bridge', 'nap', 'shell'])
const VALID_REALMS = new Set<string>(['elf', 'outside'])

describe('island_main 热点与原版 Scene.tsx 一致（§13.4）', () => {
  const hotspots = [
    ...m.props.filter((p) => p.hotspot).map((p) => ({ id: p.id, h: p.hotspot! })),
    ...m.buildings.filter((b) => b.hotspot).map((b) => ({ id: b.id, h: b.hotspot! }))
  ]

  it('每个热点的 action 值都是合法的 ModalKind / StoryId / RealmKind', () => {
    for (const { h } of hotspots) {
      expect(h.label.length).toBeGreaterThan(0)
      if (h.modal) expect(VALID_MODALS.has(h.modal as string)).toBe(true)
      if (h.story) expect(VALID_STORIES.has(h.story)).toBe(true)
      if (h.realm) expect(VALID_REALMS.has(h.realm as string)).toBe(true)
      const actions = [h.modal, h.story, h.realm].filter(Boolean).length
      expect(actions).toBeGreaterThanOrEqual(1)
    }
  })

  it('覆盖原版主岛全部 24 个热点 + 超市（shop 弹窗），共 25 个载体，无重复 action', () => {
    expect(hotspots.length).toBe(25)
    const keys = hotspots.map(({ h }) => `${h.modal ?? ''}|${h.story ?? ''}|${h.realm ?? ''}`)
    expect(new Set(keys).size).toBe(keys.length)
  })

  it('等级门：西边的桥 30 级、海底世界 10 级', () => {
    const bridge = m.props.find((p) => p.id === 'h_bridge')
    const undersea = m.props.find((p) => p.id === 'h_undersea')
    expect(bridge?.hotspot?.needLevel).toBe(30)
    expect(undersea?.hotspot?.needLevel).toBe(10)
  })

  it('没有热点落在水里', () => {
    for (const p of m.props) {
      if (p.hotspot) expect(m.ground[islandTile(p.tx, p.ty)]).not.toBe('water')
    }
  })
})
