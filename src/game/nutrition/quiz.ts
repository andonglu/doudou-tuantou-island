import { FOODS, FOOD_MAP } from './foods'
import { NUTRIENT_MAP, NUTRIENTS, nutrientById } from './nutrients'
import { foodsForNutrient, foodLevel } from './nutrition'
import type { NutrientId, NutritionQuizQuestion } from './types'

function seededRng(seed: number): () => number {
  let s = seed >>> 0 || 1
  return () => {
    s ^= s << 13
    s ^= s >>> 17
    s ^= s << 5
    return (s >>> 0) / 4294967296
  }
}

function pickN<T>(arr: T[], n: number, rng: () => number): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    const tmp = copy[i]
    copy[i] = copy[j]
    copy[j] = tmp
  }
  return copy.slice(0, n)
}

/** 出题时避开油脂类纯油食物，避免“为了补维C去吃油”这类误导。 */
function usableSourceFoods(nutrientId: NutrientId): string[] {
  const list = foodsForNutrient(nutrientId, false).filter(
    (f) => f.category !== 'oil' && !(nutrientId === 'calcium' && f.category === 'nuts')
  )
  return list.map((f) => f.id)
}

export function quizCandidatePools(nutrientId: NutrientId): { good: string[]; bad: string[] } {
  const good = usableSourceFoods(nutrientId)
  const goodSet = new Set(good)
  const bad = FOODS.filter(
    (f) => f.category !== 'oil' && !goodSet.has(f.id) && !foodLevel(f, nutrientId)
  ).map((f) => f.id)
  return { good, bad }
}

export function makeNutritionQuizItem(kindIndex: number, targetNutrientId: NutrientId, rng: () => number): NutritionQuizQuestion {
  const nutrient = nutrientById(targetNutrientId)
  const kind = kindIndex % 3

  if (kind === 0) {
    const otherIds = pickN(
      NUTRIENTS.filter((n) => n.id !== targetNutrientId).map((n) => n.id),
      2,
      rng
    )
    const choices = pickN([targetNutrientId, ...otherIds], 3, rng)
    return {
      id: `def-${targetNutrientId}`,
      choiceKind: 'nutrient',
      nutrientId: targetNutrientId,
      prompt: `饮食中长期缺少【${nutrient.name}】，身体可能出现这样的提醒。我们应该留意补充哪种营养？\n“${nutrient.deficiency}”`,
      choices,
      answer: targetNutrientId,
      explanation: `答案是${nutrient.name}（${nutrient.spiritName}）。${nutrient.role}它常来自${sourceNames(targetNutrientId)}。`
    }
  }

  if (kind === 1) {
    const { good, bad } = quizCandidatePools(targetNutrientId)
    const correct = pickN(good, 1, rng)[0]
    const wrongs = pickN(bad, 2, rng)
    const choices = pickN([correct, ...wrongs], 3, rng)
    return {
      id: `src-${targetNutrientId}`,
      choiceKind: 'food',
      nutrientId: targetNutrientId,
      prompt: `下面哪一种食物最能帮助补充【${nutrient.name}】？`,
      choices,
      answer: correct,
      explanation: `${FOOD_MAP[correct].name}含有${nutrient.name}，${nutrient.role}而另外两种食物里这种营养很少或没有哦。`
    }
  }

  const bodyPromptMap: Partial<Record<NutrientId, string>> = {
    vitaminA: '想保护眼睛、在光线暗的地方也能看清东西，身体特别需要哪种营养？',
    calcium: '骨骼像小房子，哪种营养是搭骨骼和牙齿的“砖块”？',
    vitaminD: '哪种营养像小搬运工，能帮助身体把钙吸收进骨头里？',
    iron: '血液要把氧气送到全身，制造血红蛋白最离不开哪种营养？',
    fiber: '想让肠道像小扫帚一样顺畅工作、排便规律，应该多补充哪种营养？',
    vitaminC: '哪种营养能帮助牙龈和皮肤健康，还能帮助身体吸收铁？',
    protein: '身体要长高、长肌肉、修补小伤口，最需要哪种“建筑材料”？',
    carbs: '跑跳玩耍和动脑筋，身体最主要用哪种营养当“能量电池”？',
    fat: '哪种营养适量吃能帮身体吸收维生素 A 和 D，但吃太多也容易超标？'
  }
  const prompt = bodyPromptMap[targetNutrientId] ?? `下面哪个精灵代表【${nutrient.name}】？`
  const otherIds = pickN(
    NUTRIENTS.filter((n) => n.id !== targetNutrientId).map((n) => n.id),
    2,
    rng
  )
  return {
    id: `role-${targetNutrientId}`,
    choiceKind: 'nutrient',
    nutrientId: targetNutrientId,
    prompt,
    choices: pickN([targetNutrientId, ...otherIds], 3, rng),
    answer: targetNutrientId,
    explanation: `答案是${nutrient.name}。${nutrient.role}含它的食物有：${sourceNames(targetNutrientId)}。`
  }
}

function sourceNames(nutrientId: NutrientId): string {
  return usableSourceFoods(nutrientId)
    .slice(0, 4)
    .map((id) => FOOD_MAP[id].name)
    .join('、')
}

export function buildNutritionQuizSet(seed: number, count = 5): NutritionQuizQuestion[] {
  const rng = seededRng(seed)
  const all: NutritionQuizQuestion[] = []
  for (let kind = 0; kind < 3; kind++) {
    for (const n of NUTRIENTS) {
      all.push(makeNutritionQuizItem(kind, n.id, rng))
    }
  }
  return pickN(all, Math.min(count, all.length), rng)
}

export function quizChoiceLabel(kind: 'nutrient' | 'food', id: string): string {
  if (kind === 'nutrient') return NUTRIENT_MAP[id as NutrientId]?.name ?? id
  return FOOD_MAP[id]?.name ?? id
}
