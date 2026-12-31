import { describe, expect, it } from 'vitest'
import { MAP_BY_PLACE } from './index'
import type { PlaceId } from '../world'

const ISLES: Exclude<PlaceId, 'main'>[] = ['hanzi', 'pinyin', 'english', 'shell']

describe('四座小岛地图（V2.1）', () => {
  it('注册表覆盖全部 5 个地点，主岛在 main', () => {
    expect(Object.keys(MAP_BY_PLACE).sort()).toEqual(['english', 'hanzi', 'main', 'pinyin', 'shell'])
    expect(MAP_BY_PLACE.main.mapId).toBe('island_main')
  })

  for (const key of ISLES) {
    it(`${key}：网格 14x14，外圈是水且不可走，出生点可走`, () => {
      const m = MAP_BY_PLACE[key]
      expect(m.cols).toBe(14)
      expect(m.rows).toBe(14)
      expect(m.ground).toHaveLength(196)
      for (let tx = 0; tx < 14; tx++) {
        for (const ty of [0, 13]) {
          expect(m.ground[ty * 14 + tx]).toBe('water')
          expect(m.walkable[ty * 14 + tx]).toBe(false)
        }
      }
      for (let ty = 0; ty < 14; ty++) {
        for (const tx of [0, 13]) {
          expect(m.ground[ty * 14 + tx]).toBe('water')
          expect(m.walkable[ty * 14 + tx]).toBe(false)
        }
      }
      expect(m.walkable[m.spawn.ty * 14 + m.spawn.tx]).toBe(true)
    })

    it(`${key}：恰好一个玩法热点 + 一艘回程船，且都不在水里`, () => {
      const m = MAP_BY_PLACE[key]
      const hot = m.props.filter((p) => p.hotspot)
      expect(hot).toHaveLength(2)
      for (const p of hot) {
        expect(m.ground[p.ty * 14 + p.tx]).not.toBe('water')
        expect(p.hotspot!.label.length).toBeGreaterThan(0)
      }
      // 玩法热点 ≠ 船
      const boats = hot.filter((p) => p.hotspot?.modal === 'boat')
      expect(boats).toHaveLength(1)
      expect(hot.filter((p) => p.hotspot?.modal !== 'boat')).toHaveLength(1)
    })

    it(`${key}：没有建筑、没有 NPC、没有学习物品（小岛只承载单一玩法）`, () => {
      const m = MAP_BY_PLACE[key]
      expect(m.buildings).toHaveLength(0)
      expect(m.npcs).toHaveLength(0)
      expect(m.interactive).toHaveLength(0)
    })
  }

  it('各岛热点对应原版 modal / story', () => {
    const play = (key: 'hanzi' | 'pinyin' | 'english' | 'shell') =>
      MAP_BY_PLACE[key].props.find((p) => p.hotspot && p.hotspot.modal !== 'boat')?.hotspot
    expect(play('hanzi')?.modal).toBe('hanzi')
    expect(play('pinyin')?.modal).toBe('pinyin')
    expect(play('english')?.modal).toBe('letter')
    expect(play('shell')?.story).toBe('shell')
  })

  it('每座小岛都有回程的船：modal=boat，玩家到岛后不会困住', () => {
    for (const key of ['hanzi', 'pinyin', 'english', 'shell'] as const) {
      const boat = MAP_BY_PLACE[key].props.find((p) => p.id === 'h_boat')
      expect(boat?.hotspot?.modal).toBe('boat')
      // 船在出生点附近，可走到（non-solid，站在相邻格即可交互）
      const dx = Math.abs(boat!.tx - MAP_BY_PLACE[key].spawn.tx)
      const dy = Math.abs(boat!.ty - MAP_BY_PLACE[key].spawn.ty)
      expect(dx + dy).toBeLessThanOrEqual(3)
    }
  })

  it('每座小岛的下船点在船旁的可走格上，且不与船热点重合', () => {
    for (const key of ISLES) {
      const m = MAP_BY_PLACE[key]
      const land = m.landing!
      expect(land).toBeTruthy()
      expect(m.walkable[land.ty * m.cols + land.tx]).toBe(true)
      const boat = m.props.find((p) => p.id === 'h_boat')!
      const dist = Math.abs(boat.tx - land.tx) + Math.abs(boat.ty - land.ty)
      // 紧挨船但不在船上：站在船上会立刻弹出「坐船出海」提示
      expect(dist).toBe(1)
      // 与出生点不同：坐船到岛是「从码头走进来」
      expect(land).not.toEqual(m.spawn)
    }
  })
})
