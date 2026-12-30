import { describe, expect, it } from 'vitest'
import {
  DIR_DELTA,
  ELF_CRYSTALS,
  ELF_MEMORY_LENGTHS,
  ELF_MEMORY_ROUNDS,
  generateMissingQuestion,
  makeElfSequences,
  makePatternQuestion,
  OUTER_MAPS,
  shortestSeaSteps,
  type DirCmd,
  type GridPos
} from './realms'
import { mulberry32 } from './pipes'

describe('精灵王国 · 星光记忆', () => {
  it('生成 5 轮序列，长度 3/4/4/5/6，取值 0~3 且没有连续三个相同', () => {
    const rng = mulberry32(42)
    for (let t = 0; t < 100; t++) {
      const seqs = makeElfSequences(rng)
      expect(seqs).toHaveLength(ELF_MEMORY_ROUNDS)
      seqs.forEach((seq, i) => {
        expect(seq).toHaveLength(ELF_MEMORY_LENGTHS[i])
        seq.forEach((c) => {
          expect(c).toBeGreaterThanOrEqual(0)
          expect(c).toBeLessThan(ELF_CRYSTALS.length)
        })
        for (let j = 2; j < seq.length; j++) {
          expect(seq[j] === seq[j - 1] && seq[j - 1] === seq[j - 2]).toBe(false)
        }
      })
    }
  })
})

describe('精灵王国 · 找规律', () => {
  it('数列等差、答案正确、选项合法', () => {
    const rng = mulberry32(7)
    for (let i = 0; i < 500; i++) {
      const q = makePatternQuestion(rng)
      expect(q.sequence).toHaveLength(5)
      const d0 = q.sequence[1] - q.sequence[0]
      expect(Math.abs(d0)).toBe(q.step)
      for (let j = 2; j < 5; j++) {
        expect(q.sequence[j] - q.sequence[j - 1]).toBe(d0)
      }
      expect(q.answer).toBe(q.sequence[4])
      expect(q.sequence.every((n) => n > 0 && n <= 100)).toBe(true)
      expect(q.choices).toHaveLength(3)
      expect(new Set(q.choices).size).toBe(3)
      expect(q.choices).toContain(q.answer)
      expect(q.choices.every((c) => c > 0)).toBe(true)
    }
  })
})

describe('岛外世界 · 算式补缺', () => {
  it('20 以内与 100 以内：只有一个空格，把答案填进去等式成立', () => {
    for (const difficulty of ['20', '100'] as const) {
      const max = difficulty === '20' ? 20 : 100
      const rng = mulberry32(difficulty === '20' ? 11 : 23)
      for (let i = 0; i < 1000; i++) {
        const q = generateMissingQuestion(difficulty, rng)
        const blanks = [q.left === null, q.right === null].filter(Boolean).length
        expect(blanks).toBe(1)
        const left = q.left === null ? q.answer : q.left
        const right = q.right === null ? q.answer : q.right
        expect(left).toBeGreaterThanOrEqual(0)
        expect(right).toBeGreaterThanOrEqual(0)
        expect(left).toBeLessThanOrEqual(max)
        expect(right).toBeLessThanOrEqual(max)
        expect(q.result).toBeLessThanOrEqual(max)
        expect(q.op === '+' ? left + right : left - right).toBe(q.result)
        expect(q.answer).toBeGreaterThanOrEqual(0)
        expect(q.answer).toBeLessThanOrEqual(max)
        expect(q.choices).toHaveLength(3)
        expect(new Set(q.choices).size).toBe(3)
        expect(q.choices).toContain(q.answer)
        expect(q.choices.every((c) => c > 0)).toBe(true)
      }
    }
  })
})

describe('岛外世界 · 航海指令地图', () => {
  function simulate(map: (typeof OUTER_MAPS)[number], cmds: DirCmd[]): { pos: GridPos; hitRock: boolean; out: boolean; goal: boolean } {
    let pos = { ...map.start }
    const rocks = new Set(map.rocks.map((r) => r.x + ',' + r.y))
    for (const cmd of cmds) {
      const d = DIR_DELTA[cmd]
      pos = { x: pos.x + d.x, y: pos.y + d.y }
      if (pos.x < 0 || pos.x >= map.cols || pos.y < 0 || pos.y >= map.rows) return { pos, hitRock: false, out: true, goal: false }
      if (rocks.has(pos.x + ',' + pos.y)) return { pos, hitRock: true, out: false, goal: false }
    }
    return { pos, hitRock: false, out: false, goal: pos.x === map.goal.x && pos.y === map.goal.y }
  }

  it('3 张地图均有解且最少步数不超过上限', () => {
    expect(OUTER_MAPS).toHaveLength(3)
    for (const map of OUTER_MAPS) {
      const steps = shortestSeaSteps(map)
      expect(steps).toBeGreaterThan(0)
      expect(steps).toBeLessThanOrEqual(map.maxSteps)
    }
  })

  it('已知路线能够到达终点且不会撞礁石/出界', () => {
    const routes: Record<string, DirCmd[]> = {
      'outer-map-1': ['U', 'R', 'U', 'U', 'R', 'R', 'R'],
      'outer-map-2': ['D', 'D', 'R', 'R', 'D', 'R', 'R'],
      'outer-map-3': ['U', 'R', 'R', 'R', 'R', 'D', 'R', 'D']
    }
    for (const map of OUTER_MAPS) {
      const route = routes[map.id]
      expect(route.length).toBeLessThanOrEqual(map.maxSteps)
      const res = simulate(map, route)
      expect(res.hitRock).toBe(false)
      expect(res.out).toBe(false)
      expect(res.goal).toBe(true)
      expect(shortestSeaSteps(map)).toBe(route.length)
    }
  })

  it('撞到礁石会被判定出来', () => {
    const map = OUTER_MAPS[0]
    const res = simulate(map, ['R'])
    expect(res.hitRock).toBe(true)
  })
})
