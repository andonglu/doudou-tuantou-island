import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

vi.hoisted(() => {
  const mem = new Map<string, string>()
  ;(globalThis as unknown as { localStorage: unknown }).localStorage = {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => {
      mem.set(k, v)
    },
    removeItem: (k: string) => {
      mem.delete(k)
    },
    clear: () => mem.clear()
  }
})

import { createInitialSave, useSave } from '../store'
import { normalizeSave } from '../backup'
import LessonMap from '../../components/nutrition/lesson/LessonMap'

describe('旧 v5 存档缺后加字段的回归测试（复现 includes undefined 崩溃）', () => {
  beforeEach(() => {
    useSave.setState(createInitialSave(Date.now()))
  })

  it('normalizeSave 给旧 nutrition 补齐 completedLessons，且 LessonMap 能直接渲染不抛错', () => {
    const base = createInitialSave(Date.now())
    // 模拟加 completedLessons 之前的真实 v5 存档：nutrition 里只有这些字段
    const legacyNutrition = {
      discoveredFoods: ['apple'],
      learnedNutrients: ['calcium'],
      completedBodyParts: [],
      mealTasksCompleted: [],
      quizAnswered: 2,
      quizCorrect: 1,
      wrongNutrients: []
    }
    const persisted = {
      ...base,
      version: 5,
      coins: 37,
      nutrition: legacyNutrition
    }
    const normalized = normalizeSave(persisted, base, Date.now())
    expect(normalized.version).toBe(6)
    expect(normalized.coins).toBe(37)
    expect(normalized.nutrition.discoveredFoods).toEqual(['apple'])
    expect(normalized.nutrition.completedLessons).toEqual([])

    useSave.setState({ ...normalized })
    // 直接渲染用户刚才崩溃的小课堂地图组件
    const html = renderToStaticMarkup(createElement(LessonMap, { onStart: () => {} }))
    expect(html).toContain('能量小火车出发啦')
    expect(html).toContain('彩虹小厨师餐厅')
  })
})
