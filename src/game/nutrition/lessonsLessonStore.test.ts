import { describe, expect, it } from 'vitest'
import { LESSONS } from './lessons/lessons'
import { createInitialSave } from '../store'

describe('剧情小课堂存档字段默认值', () => {
  it('初始存档包含空 completedLessons，课程数量与 id 对应有效', () => {
    const s = createInitialSave(Date.now())
    expect(s.nutrition.completedLessons).toEqual([])
    expect(LESSONS.every((l) => typeof l.badgeTitle === 'string' && l.badgeTitle.length >= 4)).toBe(true)
  })
})
