import type { GardenState } from './garden'
import type { NutritionLearnState } from './nutrition/types'

export type Op = '+' | '-'
export type Difficulty = '20' | '100'
export type QuestionPace = 'easy' | 'normal'

export interface BlocksVisual {
  kind: 'blocks'
  op: Op
  aTens: number
  aOnes: number
  bTens: number
  bOnes: number
}

export interface FruitsVisual {
  kind: 'fruits'
  op: Op
  a: number
  b: number
  emoji: string
}

export type VisualAid = BlocksVisual | FruitsVisual

export interface Question {
  a: number
  b: number
  op: Op
  answer: number
  choices: number[]
  difficulty: Difficulty
  visual: VisualAid
}

export type SkillId = 'add' | 'sub' | 'mul' | 'div' | 'time' | 'money' | 'count' | 'pattern' | 'missing' | 'hanzi' | 'pinyin' | 'letter'
export type ActivityId =
  | 'chest'
  | 'whack'
  | 'fishing'
  | 'frisbee'
  | 'library'
  | 'undersea'
  | 'memory'
  | 'pattern'
  | 'map'
  | 'missing'
  | 'count'
  | 'division'
  | 'time'
  | 'money'
  | 'story'
  | 'garden'
  | 'match'
  | 'hanzi'
  | 'pinyin'
  | 'letter'
  | 'boat'
  | 'flip'
  | 'flight'
  | 'nutrition'

export interface SkillStat {
  attempts: number
  wrong: number
}

export interface DayStats {
  attempts: number
  correct: number
  skills: Record<SkillId, SkillStat>
  plays: Partial<Record<ActivityId, number>>
}

export interface StatsState {
  days: Record<string, DayStats>
}

export interface DailyState {
  date: string
  answered: number
  xpEarned: number
  fedXp: boolean
  minigameXp: boolean
  minigameCoins: boolean
  frisbeeXp: boolean
  frisbeeCoins: boolean
  fishRewarded: number
  fishLeft: number
  gateSolved: boolean
  elfMemoryCoins: boolean
  elfMemoryXp: boolean
  patternCoins: boolean
  patternXp: boolean
  missingCoins: boolean
  missingXp: boolean
  questionsDone: number
  feedCount: number
  questAnswer: boolean
  questFeed: boolean
  questFish: boolean
  questGame: boolean
  playSeconds: number
  restAcknowledged: boolean
  matchCoins: boolean
  matchXp: boolean
  gardenXp: boolean
  flipMatchCoins: boolean
  flipMatchXp: boolean
  flightChessCoins: boolean
  flightChessXp: boolean
  /** 营养小游戏每天前几次给金币奖励的已计次 */
  nutritionGamePlays: number
}

export interface PetState {
  name: string
  satiety: number
  mood: number
  affection: number
  outfit: string
  ownedOutfits: string[]
  lastDecayAt: number
  lastPatAt: number
  lastFindAt: number
  foodReady: number
}

export interface CookingState {
  recipeId: string
  startedAt: number
  finishAt: number
}

export interface SettingsState {
  sound: boolean
  /** 背景音乐。旧存档没有这个字段时，按打开处理。 */
  music: boolean
  difficulty: 'auto' | Difficulty
  dailyQuestionLimit: number
  playLimitMinutes: number
}

export interface RecentAnswer {
  correct: boolean
}

export interface LearnState {
  /** 每个汉字答对的次数。大于 0 就算认识了。 */
  hanzi: Record<string, number>
  pinyin: number
  letters: number
}

export interface SaveState {
  version: number
  coins: number
  xp: number
  daily: DailyState
  pet: PetState
  cooking: CookingState | null
  clearedStages: string[]
  settings: SettingsState
  stats: StatsState
  /** 最近几次答题对错，用来在「自动」难度里升降，最多保留 8 条。 */
  recentAnswers: RecentAnswer[]
  /** 当前站在主岛还是哪一座小岛上。旧存档没有这个字段时，回到主岛。 */
  place: 'main' | 'hanzi' | 'pinyin' | 'english' | 'shell'
  garden: GardenState
  learn: LearnState
  /** 厨房食材库：foodId -> 数量 */
  pantry: Record<string, number>
  /** 做好的宠物口粮：recipeId -> 份数；pet.foodReady 始终等于它的总和 */
  petMeals: Record<string, number>
  nutrition: NutritionLearnState
}

export type ModalKind =
  | 'chest'
  | 'pet'
  | 'shop'
  | 'cooking'
  | 'growth'
  | 'whack'
  | 'undersea'
  | 'fishing'
  | 'frisbee'
  | 'library'
  | 'elf-memory'
  | 'pattern'
  | 'outer-map'
  | 'missing'
  | 'quests'
  | 'parent'
  | 'count'
  | 'division'
  | 'time'
  | 'money'
  | 'story'
  | 'profiles'
  | 'garden'
  | 'match'
  | 'hanzi'
  | 'pinyin'
  | 'letter'
  | 'boat'
  | 'flip-match'
  | 'flight-chess'
  | 'nutrition'
  | null

export type StoryId = 'morning' | 'orchard' | 'beach' | 'bridge' | 'nap' | 'shell'


export type RealmKind = 'island' | 'elf' | 'outside'
