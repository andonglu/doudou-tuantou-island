import { beforeEach, describe, expect, it, vi } from 'vitest'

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
import { DAILY_XP_CAP, FOOD_MAX, NUTRITION_GAME_DAILY_LIMIT } from '../economy'
import { GARDEN_HARVEST_COINS } from '../garden'
import { starterPantry } from '../petFood'

const NOW = new Date(2026, 11, 30, 9, 0, 0).getTime()

beforeEach(() => {
  useSave.setState(createInitialSave(NOW))
})

describe('存档 v5 迁移与数据清洗', () => {
  it('v4 存档的 foodReady 折算成蛤蜊玉米汤，补齐食材库与营养进度，金币经验不丢', () => {
    const base = createInitialSave(NOW)
    const legacy = {
      version: 4,
      coins: 66,
      xp: 123,
      daily: base.daily,
      pet: { ...base.pet, satiety: 70, foodReady: 2 },
      cooking: null,
      clearedStages: ['coral'],
      settings: base.settings,
      stats: base.stats,
      garden: base.garden,
      learn: base.learn
    }
    const s = normalizeSave(legacy, base, NOW)
    expect(s.version).toBe(6)
    expect(s.coins).toBe(66)
    expect(s.xp).toBe(123)
    expect(s.petMeals['clam-corn-soup']).toBe(2)
    expect(s.pet.foodReady).toBe(2)
    expect(s.pet.satiety).toBe(70)
    expect(s.pantry).toEqual(starterPantry())
    expect(s.nutrition.discoveredFoods).toEqual([])
  })

  it('非法食物 id 与营养 id 会被清洗掉', () => {
    const base = createInitialSave(NOW)
    const s = normalizeSave(
      {
        ...base,
        pantry: { carrot: 3, 'not-a-food': 10 },
        petMeals: { 'fish-egg-custard': 2, fake: 5 },
        nutrition: {
          discoveredFoods: ['apple', 'not-a-food'],
          learnedNutrients: ['calcium', 'mana'],
          completedBodyParts: ['eye', 'wings'],
          mealTasksCompleted: ['lu-1', 'bad-task'],
          quizAnswered: 5,
          quizCorrect: 99,
          wrongNutrients: ['iron', 'gold']
        }
      },
      base,
      NOW
    )
    expect(s.pantry).toEqual({ carrot: 3 })
    expect(s.petMeals).toEqual({ 'fish-egg-custard': 2 })
    expect(s.pet.foodReady).toBe(2)
    expect(s.nutrition.discoveredFoods).toEqual(['apple'])
    expect(s.nutrition.learnedNutrients).toEqual(['calcium'])
    expect(s.nutrition.completedBodyParts).toEqual(['eye'])
    expect(s.nutrition.mealTasksCompleted).toEqual(['lu-1'])
    expect(s.nutrition.quizCorrect).toBe(5)
  })
})

describe('菜园 - 食材库 - 狗饭 - 喂食闭环', () => {
  it('菜园收获进 pantry，做饭扣食材并对缺食材补买扣金币，喂指定菜加对应饱食度', () => {
    const beforeCarrot = useSave.getState().pantry.carrot ?? 0
    useSave.getState().plantCrop(0, 'carrot')
    useSave.getState().waterCrop(0, NOW)
    const h = useSave.getState().harvestCrop(0, NOW + 20_000)
    expect(h.ok).toBe(true)
    expect(h.crop).toBe('carrot')
    expect(h.coins).toBe(GARDEN_HARVEST_COINS)
    expect(useSave.getState().pantry.carrot).toBe(beforeCarrot + 1)

    // 初始金币 20。鸡肉胡萝卜粥：鸡 1（库里无，补买 2 金币）+ 胡萝卜 1（库里有，0 金币）
    const coinsBefore = useSave.getState().coins
    const start = useSave.getState().startCooking('chicken-carrot-porridge', NOW + 30_000)
    expect(start.ok).toBe(true)
    expect(useSave.getState().coins).toBe(coinsBefore - 2)
    expect(useSave.getState().pantry.carrot).toBe(beforeCarrot)

    expect(useSave.getState().feedPet('chicken-carrot-porridge', NOW + 31_000).ok).toBe(false)
    useSave.getState().refresh(NOW + 30_000 + 18_100)
    expect(useSave.getState().petMeals['chicken-carrot-porridge']).toBe(1)
    expect(useSave.getState().pet.foodReady).toBe(1)

    useSave.setState((prev) => ({ ...prev, pet: { ...prev.pet, satiety: 30 } }))
    const feed = useSave.getState().feedPet('chicken-carrot-porridge', NOW + 50_000)
    expect(feed.ok).toBe(true)
    expect(feed.satiety).toBe(45)
    expect(useSave.getState().pet.satiety).toBe(75)
    expect(useSave.getState().petMeals['chicken-carrot-porridge']).toBeUndefined()
    expect(useSave.getState().pet.foodReady).toBe(0)
  })

  it('金币不够补买食材时不能开煮；喂食篮上限 FOOD_MAX 生效', () => {
    useSave.setState((prev) => ({ ...prev, coins: 1, pantry: {} }))
    const poor = useSave.getState().startCooking('chicken-carrot-porridge', NOW)
    expect(poor.ok).toBe(false)
    expect(useSave.getState().cooking).toBeNull()

    useSave.setState((prev) => ({
      ...prev,
      coins: 50,
      petMeals: { 'clam-corn-soup': FOOD_MAX },
      pet: { ...prev.pet, foodReady: FOOD_MAX }
    }))
    expect(useSave.getState().startCooking('clam-corn-soup', NOW).ok).toBe(false)
  })
})

describe('营养学习奖励防刷与每日上限', () => {
  it('图鉴与营养精灵只在首次奖励一次', () => {
    expect(useSave.getState().discoverFood('apple').first).toBe(true)
    expect(useSave.getState().discoverFood('apple')).toEqual({ first: false, coins: 0, xp: 0 })
    expect(useSave.getState().learnNutrient('calcium').first).toBe(true)
    expect(useSave.getState().learnNutrient('calcium').first).toBe(false)
    expect(useSave.getState().completeBodyPartTask('eye').first).toBe(true)
    expect(useSave.getState().completeBodyPartTask('eye').first).toBe(false)
  })

  it('餐盘、分类与侦探小游戏共享每天前 NUTRITION_GAME_DAILY_LIMIT 次奖励，且经验不超每日总上限', () => {
    const beforeCoins = useSave.getState().coins
    let rewardedTimes = 0
    for (let i = 0; i < 12; i++) {
      const r = useSave.getState().completeMealTask('lu-1', NOW + i * 1000)
      if (r.coins > 0) rewardedTimes++
    }
    expect(rewardedTimes).toBe(NUTRITION_GAME_DAILY_LIMIT)
    expect(useSave.getState().coins).toBe(beforeCoins + NUTRITION_GAME_DAILY_LIMIT * 10)
    expect(useSave.getState().nutrition.mealTasksCompleted).toEqual(['lu-1'])
    expect(useSave.getState().daily.xpEarned).toBeLessThanOrEqual(DAILY_XP_CAP)

    // 分类小游戏和答对侦探题此时已不能再拿金币
    expect(useSave.getState().completeFoodSort(NOW + 20_000)).toEqual({ coins: 0, xp: 0 })
    expect(useSave.getState().recordNutritionQuiz('iron', true, NOW + 21_000)).toEqual({ coins: 0, xp: 0 })
  })

  it('侦探答错不加金币但记录错题精灵，答对后从错题列表移除；跨天重置奖励计数', () => {
    const c0 = useSave.getState().coins
    expect(useSave.getState().recordNutritionQuiz('iron', false, NOW)).toEqual({ coins: 0, xp: 0 })
    expect(useSave.getState().nutrition.wrongNutrients).toContain('iron')
    const r = useSave.getState().recordNutritionQuiz('iron', true, NOW + 1000)
    expect(r.coins).toBe(8)
    expect(useSave.getState().coins).toBe(c0 + 8)
    expect(useSave.getState().nutrition.wrongNutrients).not.toContain('iron')
    expect(useSave.getState().nutrition.quizAnswered).toBe(2)
    expect(useSave.getState().nutrition.quizCorrect).toBe(1)

    const nextDay = new Date(2026, 11, 31, 9, 0, 0).getTime()
    useSave.getState().refresh(nextDay)
    expect(useSave.getState().daily.nutritionGamePlays).toBe(0)
    expect(useSave.getState().completeFoodSort(nextDay).coins).toBe(8)
  })
})
