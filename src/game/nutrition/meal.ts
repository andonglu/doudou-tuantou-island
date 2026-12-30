import { FOOD_MAP } from './foods'
import { NUTRIENT_MAP } from './nutrients'
import { SLOT_META, foodFitsSlot } from './nutrition'
import type { MealTask, MealSlotId, NutrientId, MealEvaluation } from './types'

const MAX_PLATE_ITEMS = 8

export const MEAL_PLATE_CAPACITY = MAX_PLATE_ITEMS

function slotFoodsFor(foodIds: string[]): Map<MealSlotId, string[]> {
  const map = new Map<MealSlotId, string[]>()
  for (const slot of Object.keys(SLOT_META) as MealSlotId[]) map.set(slot, [])
  for (const id of foodIds) {
    for (const slot of Object.keys(SLOT_META) as MealSlotId[]) {
      if (foodFitsSlot(id, slot)) map.get(slot)!.push(id)
    }
  }
  return map
}

export function evaluateMeal(task: MealTask, placedIds: string[]): MealEvaluation {
  const uniqueValidIds = placedIds.filter((id) => !!FOOD_MAP[id]).slice(0, MAX_PLATE_ITEMS)
  const foods = uniqueValidIds.map((id) => FOOD_MAP[id])
  if (foods.length === 0) {
    return {
      complete: false,
      score: 0,
      missingSlots: [...task.slots],
      repeatedCategory: false,
      coveredNutrientIds: [],
      message: '餐盘还是空空的哦，先从下面挑一样食物放上来吧！'
    }
  }

  // 给每个目标格子分配不同的食物，避免一个鸡蛋同时填两个格子
  const used = new Set<number>()
  const missingSlots: MealSlotId[] = []
  const orderedSlots = [...task.slots].sort((a, b) => {
    const countA = foods.filter((f) => foodFitsSlot(f.id, a)).length
    const countB = foods.filter((f) => foodFitsSlot(f.id, b)).length
    return countA - countB
  })
  for (const slot of orderedSlots) {
    const idx = foods.findIndex((f, i) => !used.has(i) && foodFitsSlot(f.id, slot))
    if (idx === -1) missingSlots.push(slot)
    else used.add(idx)
  }
  missingSlots.sort((a, b) => task.slots.indexOf(a) - task.slots.indexOf(b))

  const categories = new Set(foods.map((f) => f.category))
  const repeatedCategory = foods.length >= 2 && categories.size === 1

  const nutrientSet = new Set<NutrientId>()
  for (const f of foods) {
    for (const n of f.nutrients) if (n.nutrientId in NUTRIENT_MAP) nutrientSet.add(n.nutrientId)
  }
  const coveredNutrientIds = [...nutrientSet]

  const foodNames = foods.map((f) => f.name)
  const featureNames = foods
    .flatMap((f) => f.nutrients)
    .filter((n) => levelRank(foodNameLevel(n.nutrientId, n.amount)) === 0)
    .map((n) => n.nutrientId)
  const highlightNutrients = [...new Set(featureNames)].slice(0, 3)

  const parts: string[] = []
  const highlights = highlightNutrients.map((id) => NUTRIENT_MAP[id].name)
  if (highlights.length > 0) {
    parts.push(`${foodNames.slice(0, 4).join('、')}给我们带来了${highlights.join('、')}`)
  } else {
    parts.push(`餐盘里有${foodNames.slice(0, 4).join('、')}`)
  }

  if (missingSlots.length === 0) {
    if (repeatedCategory) {
      return {
        complete: true,
        score: 2,
        missingSlots,
        repeatedCategory,
        coveredNutrientIds,
        message: `${parts.join('，')}。格子都填满啦，不过它们都是同一类的，下次试着换几种不同颜色的食物，营养更丰富哦！`
      }
    }
    return {
      complete: true,
      score: 3,
      missingSlots,
      repeatedCategory: false,
      coveredNutrientIds,
      message: `搭配得真不错！${parts.join('，')}。主食、蛋白质食物和蔬果互相配合，这一餐营养很均衡！`
    }
  }

  const missingNames = missingSlots.map((s) => SLOT_META[s].name).join('、')
  let extraTip = ''
  if (repeatedCategory) {
    extraTip = '现在盘里放的大多是同一类食物，换一样别的种类试试。'
  } else if (task.slots.includes('protein') && missingSlots.includes('protein')) {
    extraTip = '可以从鱼肉、鸡蛋、瘦肉或豆腐里挑一样放进来。'
  } else if (missingSlots.includes('staple')) {
    extraTip = '米饭、玉米或红薯这类主食能给我们提供能量。'
  }

  return {
    complete: false,
    score: task.slots.length - missingSlots.length >= Math.ceil(task.slots.length / 2) ? 1 : 0,
    missingSlots,
    repeatedCategory,
    coveredNutrientIds,
    message: `${parts.join('，')}，不过还少了【${missingNames}】。${extraTip}再补上试试吧！`
  }
}

function levelRank(level: string): number {
  return level === 'high' ? 0 : level === 'medium' ? 1 : 2
}

function foodNameLevel(nutrientId: NutrientId, amount: number): string {
  const t = NUTRIENT_MAP[nutrientId].thresholds
  if (amount >= t.high) return 'high'
  if (amount >= t.medium) return 'medium'
  return 'low'
}

export function plateSlotContents(placedIds: string[]): Record<MealSlotId, string[]> {
  const grouped = slotFoodsFor(placedIds)
  const out = {} as Record<MealSlotId, string[]>
  for (const [slot, ids] of grouped) out[slot] = ids
  return out
}
