import { FOODS, FOOD_MAP } from './foods'
import { NUTRIENT_MAP, nutrientById, levelForAmount } from './nutrients'
import { BODY_PART_MAP } from './bodySystems'
import type {
  BodyPartId,
  Food,
  FoodCategoryId,
  MealSlotId,
  NutrientId,
  NutrientLevel,
  NutritionLearnState
} from './types'

const LEVEL_ORDER: Record<NutrientLevel, number> = { high: 0, medium: 1, low: 2 }

export function foodsByCategory(category: FoodCategoryId): Food[] {
  return FOODS.filter((f) => f.category === category)
}

export function foodLevel(food: Food, nutrientId: NutrientId): NutrientLevel | null {
  const found = food.nutrients.find((n) => n.nutrientId === nutrientId)
  return found ? levelForAmount(nutrientId, found.amount) : null
}

/** 含有某营养的食物，按「含量丰富 → 含有 → 少量」排序 */
export function foodsForNutrient(nutrientId: NutrientId, includeLow = true): Food[] {
  return FOODS.filter((f) => {
    const lv = foodLevel(f, nutrientId)
    if (!lv) return false
    return includeLow || lv !== 'low'
  }).sort((a, b) => {
    const la = LEVEL_ORDER[foodLevel(a, nutrientId) ?? 'low']
    const lb = LEVEL_ORDER[foodLevel(b, nutrientId) ?? 'low']
    return la - lb || a.name.localeCompare(b.name, 'zh-CN')
  })
}

export function foodsForBodyPart(partId: BodyPartId): Food[] {
  const part = BODY_PART_MAP[partId]
  return FOODS.filter(
    (food) =>
      food.id !== 'olive-oil' &&
      food.id !== 'butter' &&
      part.nutrientIds.some((nid) => {
        const lv = foodLevel(food, nid)
        return lv === 'high' || lv === 'medium'
      })
  )
}

export function isFoodGoodForPart(food: Food, partId: BodyPartId): boolean {
  return foodsForBodyPart(partId).some((f) => f.id === food.id)
}

export const SLOT_META: Record<MealSlotId, { name: string; categories: FoodCategoryId[]; hint: string }> = {
  staple: { name: '主食', categories: ['grain'], hint: '米饭、玉米、面包、红薯等' },
  protein: { name: '蛋白质食物', categories: ['protein', 'legume'], hint: '鱼肉、蛋、瘦肉或豆腐豆类' },
  veg: { name: '蔬菜', categories: ['vegetable'], hint: '西兰花、胡萝卜、番茄、白菜等' },
  fruit: { name: '水果', categories: ['fruit'], hint: '苹果、橙子、草莓、香蕉等' },
  dairy: { name: '奶类', categories: ['dairy'], hint: '牛奶、酸奶、奶酪' }
}

export function foodFitsSlot(foodId: string, slot: MealSlotId): boolean {
  const food = FOOD_MAP[foodId]
  return !!food && SLOT_META[slot].categories.includes(food.category)
}

export function foodsForSlot(slot: MealSlotId): Food[] {
  return FOODS.filter((f) => SLOT_META[slot].categories.includes(f.category))
}

export function foodVoiceText(foodId: string): string {
  return FOOD_MAP[foodId]?.voiceText ?? ''
}

export function nutrientRoleShort(nutrientId: NutrientId): string {
  return nutrientById(nutrientId).role
}

export function nutrientColor(nutrientId: NutrientId): string {
  return NUTRIENT_MAP[nutrientId].color
}

export function initialNutritionState(): NutritionLearnState {
  return {
    discoveredFoods: [],
    learnedNutrients: [],
    completedBodyParts: [],
    mealTasksCompleted: [],
    completedLessons: [],
    quizAnswered: 0,
    quizCorrect: 0,
    wrongNutrients: []
  }
}
