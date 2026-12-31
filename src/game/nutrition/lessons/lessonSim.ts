import { FOOD_MAP } from '../foods'
import { NUTRIENT_MAP } from '../nutrients'
import type { NutrientId } from '../types'

export function isEnergyFuelFood(foodId: string): boolean {
  return FOOD_MAP[foodId]?.category === 'grain'
}

export function fuelHintFor(foodId: string): string {
  const f = FOOD_MAP[foodId]
  if (!f) return '换一样主食来试试吧'
  if (f.category === 'dairy') return `${f.name}能补蛋白质和钙，给火车加油得找米饭红薯这类主食～`
  if (f.category === 'protein' || f.category === 'legume') return `${f.name}主要是长身体的蛋白质，今天的燃料要找主食类～`
  if (f.category === 'fruit' || f.category === 'vegetable') return `${f.name}里有维生素和纤维，今天锅炉要加主食燃料哦～`
  return `${f.name}不太适合当火车燃料，换米饭、面条或红薯试试～`
}

export interface BoneSimResult {
  absorbRatio: number
  absorbPct: number
  boneStrength: number
  absorbedCount: number
  hint: string
}

/** 骨头小实验：钙砖块多但缺少维 D/阳光时，钙吸收比例低，骨头强度上不去。 */
export function computeBoneSim(bricks: number, vitDOn: boolean, targetStrength = 90): BoneSimResult {
  const b = Math.max(0, Math.min(12, Math.round(bricks)))
  const absorbRatio = vitDOn ? 0.85 : 0.3
  const absorbedCount = Math.round(b * absorbRatio)
  const boneStrength = Math.min(100, Math.round(b * absorbRatio * 10))
  const hint =
    boneStrength >= targetStrength
      ? '骨头房子盖得又高又结实！'
      : vitDOn
        ? b < 12
          ? '小推车准备好了，再点几车钙砖块来！'
          : '阳光很足，再送一点点钙砖块就封顶啦！'
        : b >= 6
          ? '砖块不少，可骨头只收到一点点——快打开阳光与维D小推车！'
          : '先加几车牛奶、豆腐变的钙砖块试试，再打开阳光小帮手！'
  return { absorbRatio, absorbPct: Math.round(absorbRatio * 100), boneStrength, absorbedCount, hint }
}

export interface IronSimResult {
  rbcOutput: number
  oxygenPct: number
  hint: string
}

/** 血液输氧实验：铁是造血红蛋白的原料，维 C 能帮助吸收、提升造氧红细胞效率。 */
export function computeIronSim(ironUnits: number, vitCOn: boolean, targetOxygen = 80): IronSimResult {
  const u = Math.max(0, Math.min(8, Math.round(ironUnits)))
  const efficiency = vitCOn ? 1.5 : 0.8
  const rbcOutput = Math.round(u * efficiency * 10)
  const oxygenPct = Math.min(100, Math.round(rbcOutput))
  const hint =
    oxygenPct >= targetOxygen
      ? '红细胞小火车装满氧气啦，手脚都有劲了！'
      : u === 0
        ? '先点下面的铁原料（瘦肉、红豆、豆腐）放进小工厂！'
        : oxygenPct >= 45 && !vitCOn
          ? '氧气还不够多，点「维C小帮手」搭把手能造得更快！'
          : '继续补充铁原料，小火车加油造氧气～'
  return { rbcOutput, oxygenPct, hint }
}

export interface FireCurveResult {
  seconds: number
  peak: number
  label: string
}

/** 糖块火苗 vs 主食炭火：糖块火苗高但维持短，主食炭火持久稳定（数值为儿童示意比例）。 */
export function computeFireCurve(mode: 'sugar' | 'staple', fuelPieces: number): FireCurveResult {
  const n = Math.max(1, Math.min(5, Math.round(fuelPieces)))
  const seconds = mode === 'sugar' ? 2 + n : 5 + n * 3
  const peak = mode === 'sugar' ? Math.min(100, 45 + n * 12) : Math.min(95, 40 + n * 10)
  return {
    seconds,
    peak,
    label:
      seconds >= 14
        ? `能稳定燃烧约 ${seconds} 秒：像炭火一样持久供能！`
        : `只烧约 ${seconds} 秒：火苗一下窜高又很快灭了。`
  }
}

export type TasteGroup = 'staple' | 'protein' | 'veg' | 'fruit' | 'milk'

export const TASTE_GROUP_META: Record<TasteGroup, { name: string; color: string }> = {
  staple: { name: '能量主食', color: '#F5B93B' },
  protein: { name: '长劲蛋白', color: '#5AA9E6' },
  veg: { name: '蔬菜绿宝', color: '#68B84C' },
  fruit: { name: '水果香甜', color: '#F26B5E' },
  milk: { name: '奶香钙力', color: '#B388EB' }
}

export function tasteGroupOf(foodId: string): TasteGroup | null {
  const f = FOOD_MAP[foodId]
  if (!f) return null
  switch (f.category) {
    case 'grain':
      return 'staple'
    case 'protein':
    case 'legume':
      return 'protein'
    case 'vegetable':
      return 'veg'
    case 'fruit':
      return 'fruit'
    case 'dairy':
      return 'milk'
    default:
      return null
  }
}

export const TASTE_REACTIONS = [
  '啊呜啊呜，这个味道真不错！',
  '嚼一嚼，身体里暖暖的！',
  '嗯～这一口好香呀！',
  '尝一尝新食物，好开心！'
]

export interface RainbowGroup {
  id: string
  label: string
  color: string
  foodIds: string[]
}

export const RAINBOW_GROUPS: RainbowGroup[] = [
  { id: 'red', label: '红红队', color: '#F2554D', foodIds: ['apple', 'strawberry', 'tomato', 'bell-pepper'] },
  { id: 'yellow', label: '黄黄队', color: '#F5C233', foodIds: ['banana', 'corn', 'yogurt', 'butter'] },
  { id: 'green', label: '绿绿队', color: '#68B84C', foodIds: ['broccoli', 'spinach', 'cucumber', 'kiwi'] },
  { id: 'orange', label: '橙橙队', color: '#F59A2F', foodIds: ['orange', 'carrot', 'pumpkin'] },
  { id: 'white', label: '奶白队', color: '#6EB7E8', foodIds: ['rice', 'milk', 'tofu', 'mantou'] }
]

export const RAINBOW_TRAY_FOOD_IDS: string[] = [
  'apple', 'tomato', 'strawberry',
  'banana', 'corn', 'yogurt',
  'broccoli', 'spinach', 'kiwi',
  'orange', 'carrot', 'pumpkin',
  'rice', 'milk', 'tofu'
]

export function rainbowGroupForFood(foodId: string): RainbowGroup | undefined {
  return RAINBOW_GROUPS.find((g) => g.foodIds.includes(foodId))
}

export function foodMatchesNutrient(foodId: string, nutrientId: NutrientId): boolean {
  const f = FOOD_MAP[foodId]
  if (!f) return false
  const n = NUTRIENT_MAP[nutrientId]
  const entry = f.nutrients.find((x) => x.nutrientId === nutrientId)
  return !!entry && entry.amount >= n.thresholds.medium
}

export function collectFoodMatches(foodId: string, mode: 'staple' | 'calcium' | 'iron'): boolean {
  if (mode === 'staple') return isEnergyFuelFood(foodId)
  if (mode === 'calcium') return foodMatchesNutrient(foodId, 'calcium')
  return foodMatchesNutrient(foodId, 'iron')
}
