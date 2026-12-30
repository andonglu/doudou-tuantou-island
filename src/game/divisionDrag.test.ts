import { describe, expect, it } from 'vitest'
import { generateDivisionQuestion } from './questions'
import { mulberry32 } from '../art/clay'
import {
  PILE,
  createDivisionDrag,
  divisionSummary,
  moveApple,
  pileCount,
  plateCount,
  plateCounts,
  type DivisionDragState
} from './divisionDrag'

/** 把苹果按顺序轮流放进各个盘子，直到苹果堆空。 */
function shareEvenly(state: DivisionDragState): DivisionDragState {
  let s = state
  let plate = 0
  while (pileCount(s) > 0) {
    const id = s.spots.findIndex((x) => x === PILE)
    const res = moveApple(s, id, plate)
    expect(res.outcome).toBe('moved')
    s = res.state
    plate = (plate + 1) % s.groups
  }
  return s
}

describe('分一分拖苹果', () => {
  it('开局所有苹果都在苹果堆，盘子是空的', () => {
    const s = createDivisionDrag(12, 3)
    expect(pileCount(s)).toBe(12)
    expect(plateCounts(s)).toEqual([0, 0, 0])
    expect(s.each).toBe(4)
    expect(s.done).toBe(false)
  })

  it('某个盘子放到预设数量后，再放会被拒绝，且不改变状态、不结束题目', () => {
    let s = createDivisionDrag(12, 3)
    for (let i = 0; i < 4; i++) {
      const res = moveApple(s, i, 0)
      expect(res.outcome).toBe('moved')
      s = res.state
    }
    expect(plateCount(s, 0)).toBe(4)
    const before = JSON.stringify(s)
    const rejected = moveApple(s, 4, 0)
    expect(rejected.outcome).toBe('rejected-full')
    expect(JSON.stringify(rejected.state)).toBe(before)
    expect(rejected.state.done).toBe(false)
    expect(plateCount(rejected.state, 0)).toBe(4)
    // 满盘里的苹果仍然可以拖出来
    const out = moveApple(rejected.state, 0, 1)
    expect(out.outcome).toBe('moved')
    expect(plateCount(out.state, 0)).toBe(3)
  })

  it('盘子里的苹果可以拖回苹果堆，也可以拖到别的没满的盘子', () => {
    let s = createDivisionDrag(6, 2)
    s = moveApple(s, 0, 0).state
    s = moveApple(s, 1, 0).state
    const back = moveApple(s, 0, PILE)
    expect(back.outcome).toBe('moved')
    expect(pileCount(back.state)).toBe(5)
    const other = moveApple(back.state, 1, 1)
    expect(other.outcome).toBe('moved')
    expect(plateCounts(other.state)).toEqual([0, 1])
  })

  it('还有苹果在堆里时不算完成，全部放进盘子才完成', () => {
    let s = createDivisionDrag(6, 3)
    for (let i = 0; i < 5; i++) {
      s = moveApple(s, i, i % 3).state
      expect(s.done).toBe(false)
    }
    expect(pileCount(s)).toBe(1)
    s = moveApple(s, 5, 2).state
    expect(s.done).toBe(true)
    expect(plateCounts(s)).toEqual([2, 2, 2])
    // 完成后锁定，不能再拖
    expect(moveApple(s, 0, PILE).outcome).toBe('locked')
  })

  it('完成后的总结写出总数、盘子数、每盘个数和除法算式', () => {
    const s = shareEvenly(createDivisionDrag(12, 3))
    expect(s.done).toBe(true)
    const sum = divisionSummary(s)
    expect(sum.lines).toEqual(['一共有 12 个苹果', '一共有 3 个盘子', '每个盘子 4 个'])
    expect(sum.equation).toBe('12 ÷ 3 = 4')
  })

  it('连续 8 题：每题都能分完、总结正确，下一题状态完全重置', () => {
    const rng = mulberry32(20261228)
    for (let round = 0; round < 8; round++) {
      const q = generateDivisionQuestion(rng)
      // 模拟 goNext：用新题重新建盘
      const fresh = createDivisionDrag(q.total, q.groups)
      expect(fresh.done).toBe(false)
      expect(pileCount(fresh)).toBe(q.total)
      expect(plateCounts(fresh).every((n) => n === 0)).toBe(true)
      const finished = shareEvenly(fresh)
      expect(finished.done).toBe(true)
      expect(plateCounts(finished).every((n) => n === q.answer)).toBe(true)
      const sum = divisionSummary(finished)
      expect(sum.total).toBe(q.total)
      expect(sum.groups).toBe(q.groups)
      expect(sum.each).toBe(q.answer)
      expect(sum.equation).toBe(`${q.total} ÷ ${q.groups} = ${q.answer}`)
    }
  })
})
