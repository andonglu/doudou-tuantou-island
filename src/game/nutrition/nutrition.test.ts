import { describe, expect, it } from 'vitest'
import { FOODS, FOOD_CATEGORIES, FOOD_MAP } from './foods'
import { NUTRIENTS, NUTRIENT_MAP, levelForAmount } from './nutrients'
import { BODY_PARTS, BODY_PART_MAP } from './bodySystems'
import { MEAL_TASKS } from './recipes'
import {
  foodLevel,
  foodsForBodyPart,
  foodsForNutrient,
  foodsForSlot,
  foodFitsSlot,
  initialNutritionState
} from './nutrition'
import { evaluateMeal } from './meal'
import { buildNutritionQuizSet } from './quiz'
import { PET_RECIPES, cookingCost, planCooking, readPetMeals, totalPetMeals } from '../petFood'

describe('食物与营养数据完整性', () => {
  it('食物 id 唯一，覆盖八大分类，所有引用关系有效', () => {
    expect(FOOD_CATEGORIES.length).toBe(8)
    const ids = new Set<string>()
    for (const food of FOODS) {
      expect(ids.has(food.id)).toBe(false)
      ids.add(food.id)
      expect(FOOD_CATEGORIES.some((c) => c.id === food.category)).toBe(true)
      expect(food.nutrients.length).toBeGreaterThan(0)
      expect(food.appearance.length).toBeGreaterThan(5)
      expect(food.eatingTip.length).toBeGreaterThan(5)
      expect(food.voiceText.length).toBeGreaterThan(20)
      for (const pairId of food.pairingIds) {
        expect(FOOD_MAP[pairId], `${food.id} 的搭配 ${pairId} 不存在`).toBeTruthy()
      }
      for (const n of food.nutrients) {
        expect(NUTRIENT_MAP[n.nutrientId]).toBeTruthy()
        expect(n.amount).toBeGreaterThan(0)
        // 参考值必须落在某个等级阈值逻辑可解释的范围
        const lv = levelForAmount(n.nutrientId, n.amount)
        expect(['high', 'medium', 'low']).toContain(lv)
      }
    }
    expect(FOODS.length).toBe(48)
  })

  it('9 种营养阈值 high > medium >= 0，且每种营养都有可推荐的食物来源', () => {
    expect(NUTRIENTS.length).toBe(9)
    for (const n of NUTRIENTS) {
      expect(n.thresholds.high).toBeGreaterThan(n.thresholds.medium)
      expect(n.thresholds.medium).toBeGreaterThanOrEqual(0)
      const sources = foodsForNutrient(n.id, false)
      expect(sources.length, `${n.id} 的食物来源`).toBeGreaterThanOrEqual(2)
      expect(n.voiceText.length).toBeGreaterThan(20)
    }
  })

  it('九种营养在食物表中的等级计算与阈值一致', () => {
    for (const food of FOODS) {
      for (const item of food.nutrients) {
        const t = NUTRIENT_MAP[item.nutrientId].thresholds
        const lv = foodLevel(food, item.nutrientId)
        if (item.amount >= t.high) expect(lv).toBe('high')
        else if (item.amount >= t.medium) expect(lv).toBe('medium')
        else expect(lv).toBe('low')
      }
    }
  })

  it('身体 7 部位关联有效，每个部位都有足够食物供找食物任务', () => {
    expect(BODY_PARTS.length).toBe(7)
    for (const part of BODY_PARTS) {
      for (const nid of part.nutrientIds) expect(NUTRIENT_MAP[nid]).toBeTruthy()
      expect(foodsForBodyPart(part.id).length).toBeGreaterThanOrEqual(5)
    }
    for (const n of NUTRIENTS) {
      for (const pid of n.bodyPartIds) expect(BODY_PART_MAP[pid], `${n.id} -> ${pid}`).toBeTruthy()
    }
  })
})

describe('餐盘搭配评价', () => {
  it('空盘子提示放食物，填满四格给出完整搭配与营养讲解', () => {
    const task = MEAL_TASKS.find((t) => t.id === 'lu-1')!
    const empty = evaluateMeal(task, [])
    expect(empty.complete).toBe(false)
    expect(empty.missingSlots).toEqual(task.slots)

    const good = evaluateMeal(task, ['rice', 'egg', 'broccoli', 'apple'])
    expect(good.complete).toBe(true)
    expect(good.missingSlots).toEqual([])
    expect(good.message).toContain('米饭')
    expect(good.message).toContain('营养很均衡')
  })

  it('只放米饭会指出缺蛋白质和蔬菜等，且不会硬说不好', () => {
    const task = MEAL_TASKS.find((t) => t.id === 'lu-1')!
    const onlyRice = evaluateMeal(task, ['rice'])
    expect(onlyRice.complete).toBe(false)
    expect(onlyRice.missingSlots).toContain('protein')
    expect(onlyRice.missingSlots).toContain('veg')
    expect(onlyRice.message).toContain('蛋白质食物')
  })

  it('同一个格子不能靠一种食物重复填满两个同类需求，奶类不会算进肉蛋蛋白质格', () => {
    expect(foodFitsSlot('milk', 'dairy')).toBe(true)
    expect(foodFitsSlot('milk', 'protein')).toBe(false)
    expect(foodFitsSlot('tofu', 'protein')).toBe(true)
    expect(foodsForSlot('staple').every((f) => f.category === 'grain')).toBe(true)

    const custom = { ...MEAL_TASKS[0], slots: ['protein', 'protein'] as const }
    const evalOne = evaluateMeal({ ...custom, slots: [...custom.slots] }, ['egg'])
    expect(evalOne.complete).toBe(false)
    expect(evalOne.missingSlots.length).toBe(1)
  })

  it('所有推荐食谱任务都存在可达成的完美组合', () => {
    for (const task of MEAL_TASKS) {
      const plate: string[] = []
      for (const slot of task.slots) {
        const candidate = foodsForSlot(slot).find((f) => !plate.includes(f.id))
        expect(candidate).toBeTruthy()
        plate.push(candidate!.id)
      }
      const res = evaluateMeal(task, plate)
      expect(res.complete, task.id).toBe(true)
    }
  })
})

describe('营养侦探出题器', () => {
  it('生成的题目选项包含正确答案且无重复选项，干扰食物确实不含目标营养', () => {
    const items = buildNutritionQuizSet(12345, 20)
    expect(items.length).toBe(20)
    const ids = new Set(items.map((i) => i.id))
    expect(ids.size).toBe(20)
    for (const q of items) {
      expect(new Set(q.choices).size).toBe(q.choices.length)
      expect(q.choices).toContain(q.answer)
      if (q.choiceKind === 'food') {
        expect(FOOD_MAP[q.answer]).toBeTruthy()
        for (const wrongId of q.choices) {
          if (wrongId === q.answer) continue
          expect(foodLevel(FOOD_MAP[wrongId], q.nutrientId)).toBeNull()
        }
      }
    }
  })
})

describe('宠物食谱与食材库', () => {
  it('宠物食谱食材都能在食物表找到，且不含对狗有毒的食物', () => {
    const toxicIds = new Set(['chocolate', 'grape', 'onion', 'macadamia'])
    for (const r of PET_RECIPES) {
      for (const ing of r.ingredients) {
        expect(FOOD_MAP[ing.foodId], `${r.id} 食材 ${ing.foodId}`).toBeTruthy()
        expect(toxicIds.has(ing.foodId)).toBe(false)
      }
    }
  })

  it('旧版 foodReady 折算成蛤蜊玉米汤；总份数统计正确', () => {
    const migrated = readPetMeals(undefined, 2)
    expect(migrated['clam-corn-soup']).toBe(2)
    expect(totalPetMeals(migrated)).toBe(2)
    expect(readPetMeals({ 'fish-egg-custard': 1 }, 1)['fish-egg-custard']).toBe(1)
  })

  it('做饭优先消耗食材库，缺的食材按金币补买并正确扣减库存', () => {
    const recipe = PET_RECIPES.find((r) => r.id === 'chicken-carrot-porridge')!
    expect(cookingCost({ carrot: 3 }, recipe)).toEqual({ costCoins: 2, missing: 1, uses: [
      { foodId: 'chicken', count: 0 },
      { foodId: 'carrot', count: 1 }
    ] })
    const plan = planCooking({ carrot: 3 }, recipe, 10)
    expect(plan.ok).toBe(true)
    expect(plan.costCoins).toBe(2)
    expect(plan.nextPantry).toEqual({ carrot: 2 })
    expect(planCooking({}, recipe, 1).ok).toBe(false)
    expect(initialNutritionState().discoveredFoods).toEqual([])
  })
})
