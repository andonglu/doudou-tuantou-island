import { FOOD_MAP } from './nutrition/foods'

export interface PetRecipeIngredient {
  foodId: string
  count: number
}

export interface PetRecipe {
  id: string
  name: string
  durationMs: number
  satiety: number
  mood: number
  icon: string
  description: string
  ingredients: PetRecipeIngredient[]
}

/** 团团的狗饭专用食谱。人吃的食物不直接喂狗，巧克力、葡萄、洋葱等对狗有毒的食物绝不放进食谱。 */
export const PET_RECIPES: PetRecipe[] = [
  {
    id: 'clam-corn-soup',
    name: '蛤蜊玉米汤',
    durationMs: 20000,
    satiety: 40,
    mood: 10,
    icon: '🍲',
    description: '厨房的老招牌，鲜甜暖胃。',
    ingredients: [{ foodId: 'corn', count: 1 }]
  },
  {
    id: 'chicken-carrot-porridge',
    name: '鸡肉胡萝卜粥',
    durationMs: 18_000,
    satiety: 45,
    mood: 12,
    icon: '🥣',
    description: '软烂好消化，胡萝卜对狗狗眼睛好。',
    ingredients: [
      { foodId: 'chicken', count: 1 },
      { foodId: 'carrot', count: 1 }
    ]
  },
  {
    id: 'beef-sweetpotato-bowl',
    name: '牛肉红薯拌饭',
    durationMs: 22_000,
    satiety: 50,
    mood: 12,
    icon: '🍛',
    description: '补铁长力气，拌上甜甜的红薯。',
    ingredients: [
      { foodId: 'beef', count: 1 },
      { foodId: 'sweet-potato', count: 1 }
    ]
  },
  {
    id: 'fish-egg-custard',
    name: '鱼肉蒸蛋羹',
    durationMs: 20_000,
    satiety: 45,
    mood: 15,
    icon: '🍮',
    description: '鲜嫩软滑，记得把鱼刺挑干净。',
    ingredients: [
      { foodId: 'fish', count: 1 },
      { foodId: 'egg', count: 1 }
    ]
  },
  {
    id: 'beef-cabbage-balls',
    name: '牛肉白菜小丸子',
    durationMs: 24_000,
    satiety: 55,
    mood: 12,
    icon: '🧆',
    description: '大颗粒牛肉丸，团团一口一个。',
    ingredients: [
      { foodId: 'beef', count: 1 },
      { foodId: 'cabbage', count: 1 }
    ]
  },
  {
    id: 'egg-tofu-custard',
    name: '鸡蛋豆腐羹',
    durationMs: 16_000,
    satiety: 35,
    mood: 10,
    icon: '🍥',
    description: '滑滑嫩嫩的快手小点心。',
    ingredients: [
      { foodId: 'egg', count: 1 },
      { foodId: 'tofu', count: 1 }
    ]
  }
]

export const DEFAULT_PET_RECIPE_ID = PET_RECIPES[0].id
export const MISSING_INGREDIENT_COINS = 2

export function petRecipeById(id: string): PetRecipe {
  return PET_RECIPES.find((r) => r.id === id) ?? PET_RECIPES[0]
}

export function starterPantry(): Record<string, number> {
  return { corn: 2, carrot: 2, tomato: 1 }
}

export function normalizePantry(value: unknown): Record<string, number> {
  const out: Record<string, number> = {}
  if (!value || typeof value !== 'object' || Array.isArray(value)) return out
  for (const [key, v] of Object.entries(value)) {
    if (!FOOD_MAP[key]) continue
    if (typeof v === 'number' && Number.isFinite(v) && v > 0) {
      out[key] = Math.min(99, Math.floor(v))
    }
  }
  return out
}

/** 读取成品狗粮库存；兼容旧版只存 foodReady 总数的存档，把旧数字折算成蛤蜊玉米汤。 */
export function readPetMeals(value: unknown, legacyFoodReady = 0): Record<string, number> {
  const out: Record<string, number> = {}
  let sum = 0
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    for (const [key, v] of Object.entries(value)) {
      if (!PET_RECIPES.some((r) => r.id === key)) continue
      if (typeof v === 'number' && Number.isFinite(v) && v > 0) {
        const n = Math.floor(v)
        out[key] = n
        sum += n
      }
    }
  }
  if (sum === 0 && legacyFoodReady > 0) {
    out[DEFAULT_PET_RECIPE_ID] = Math.floor(legacyFoodReady)
    sum += out[DEFAULT_PET_RECIPE_ID]
  }
  return out
}

export function totalPetMeals(meals: Record<string, number>): number {
  return Object.values(meals).reduce((acc, n) => acc + (Number.isFinite(n) && n > 0 ? Math.floor(n) : 0), 0)
}

export function cookingCost(pantry: Record<string, number>, recipe: PetRecipe): { costCoins: number; missing: number; uses: { foodId: string; count: number }[] } {
  let missing = 0
  const uses = recipe.ingredients.map((ing) => {
    const have = Math.max(0, Math.floor(pantry[ing.foodId] ?? 0))
    const use = Math.min(have, ing.count)
    missing += ing.count - use
    return { foodId: ing.foodId, count: use }
  })
  return { costCoins: missing * MISSING_INGREDIENT_COINS, missing, uses }
}

export function planCooking(
  pantry: Record<string, number>,
  recipe: PetRecipe,
  coins: number
): { ok: boolean; msg: string; costCoins: number; nextPantry: Record<string, number> } {
  const nextPantry = { ...pantry }
  const { costCoins, uses } = cookingCost(pantry, recipe)
  if (coins < costCoins) {
    return {
      ok: false,
      msg: `还差 ${costCoins} 金币补买食材哦，去菜园收点菜（收菜能直接进食材库）或玩小游戏赚金币吧～`,
      costCoins,
      nextPantry: pantry
    }
  }
  for (const u of uses) {
    if (u.count > 0) {
      const left = (nextPantry[u.foodId] ?? 0) - u.count
      if (left > 0) nextPantry[u.foodId] = left
      else delete nextPantry[u.foodId]
    }
  }
  return { ok: true, msg: '开火做饭啦！', costCoins, nextPantry }
}
