export type FoodCategoryId =
  | 'fruit'
  | 'vegetable'
  | 'grain'
  | 'protein'
  | 'dairy'
  | 'legume'
  | 'nuts'
  | 'oil'

export type NutrientId =
  | 'carbs'
  | 'protein'
  | 'fat'
  | 'vitaminC'
  | 'vitaminA'
  | 'calcium'
  | 'iron'
  | 'vitaminD'
  | 'fiber'

export type NutrientLevel = 'high' | 'medium' | 'low'

export interface NutrientAmount {
  nutrientId: NutrientId
  /** 每 100 克可食部分的参考含量，单位见对应 Nutrient.unitLabel */
  amount: number
}

export interface Food {
  id: string
  name: string
  category: FoodCategoryId
  appearance: string
  nutrients: NutrientAmount[]
  pairingIds: string[]
  eatingTip: string
  funFact: string
  voiceText: string
}

export interface NutrientThresholds {
  /** 每 100 克含量达到该值记为「含量丰富」 */
  high: number
  /** 每 100 克含量达到该值记为「含有」，低于它为「少量」 */
  medium: number
}

export interface Nutrient {
  id: NutrientId
  name: string
  spiritName: string
  color: string
  softColor: string
  unitLabel: string
  thresholds: NutrientThresholds
  role: string
  deficiency: string
  bodyPartIds: BodyPartId[]
  voiceText: string
}

export type BodyPartId = 'eye' | 'teeth' | 'bone' | 'muscle' | 'blood' | 'gut' | 'skin'

export interface BodyPartInfo {
  id: BodyPartId
  name: string
  emoji: string
  nutrientIds: NutrientId[]
  explanation: string
  voiceText: string
}

export type MealSlotId = 'staple' | 'protein' | 'veg' | 'fruit' | 'dairy'

export interface MealTask {
  id: string
  title: string
  mealTime: '早餐' | '午餐' | '晚餐'
  prompt: string
  slots: MealSlotId[]
}

export interface MealEvaluation {
  complete: boolean
  score: number
  missingSlots: MealSlotId[]
  repeatedCategory: boolean
  coveredNutrientIds: NutrientId[]
  message: string
}

export type QuizChoiceKind = 'nutrient' | 'food'

export interface NutritionQuizQuestion {
  id: string
  choiceKind: QuizChoiceKind
  /** 答对后归入哪个营养的学习统计 */
  nutrientId: NutrientId
  prompt: string
  choices: string[]
  answer: string
  explanation: string
}

export interface NutritionLearnState {
  discoveredFoods: string[]
  learnedNutrients: NutrientId[]
  completedBodyParts: BodyPartId[]
  mealTasksCompleted: string[]
  /** 已通关的剧情小课堂 id 列表 */
  completedLessons: string[]
  quizAnswered: number
  quizCorrect: number
  wrongNutrients: NutrientId[]
}
