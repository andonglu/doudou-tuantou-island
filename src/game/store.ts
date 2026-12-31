import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { ActivityId, DailyState, Difficulty, LearnState, PetState, SaveState, SettingsState, SkillId } from './types'
import {
  DAILY_QUESTION_LIMIT,
  DAILY_XP_CAP,
  FEED_XP,
  FIND_COOLDOWN_MS,
  FOOD_MAX,
  MINIGAME_COINS,
  MINIGAME_XP,
  NUTRITION_GAME_DAILY_LIMIT,
  PAT_COOLDOWN_MS,
  REWARD_COINS,
  REWARD_XP,
  STAGE_CLEAR_COINS,
  STAGE_CLEAR_XP,
  dailyKey,
  decaySatiety,
  freshDaily,
  resetDailyIfNeeded,
  xpGainWithinDailyCap
} from './economy'
import { normalizeSave, parseBackup } from './backup'
import { emptyGarden, GARDEN_HARVEST_COINS, GARDEN_HARVEST_XP, harvestPlot, plantPlot, waterPlot, type CropId } from './garden'
import type { PlaceId } from './world'
import {
  FIRST_PROFILE_ID,
  FIRST_PROFILE_NAME,
  cleanProfileName,
  loadProfileBundle,
  profileStorage,
  writeProfileBundle
} from './profiles'
import { getQuest, questClaimed, questProgress, type QuestId } from './quests'
import {
  DEFAULT_PET_RECIPE_ID,
  PET_RECIPES,
  petRecipeById,
  planCooking,
  readPetMeals,
  starterPantry,
  totalPetMeals
} from './petFood'
import { initialNutritionState } from './nutrition/nutrition'
import { FOOD_MAP } from './nutrition/foods'
import { isNutrientId } from './nutrition/nutrients'
import { isBodyPartId } from './nutrition/bodySystems'
import { MEAL_TASK_MAP } from './nutrition/recipes'
import { LESSON_IDS } from './nutrition/lessons/lessons'
import { recordAnswerInStats, recordPlayInStats } from './stats'
import {
  ELF_MEMORY_COINS,
  ELF_MEMORY_XP,
  FLIP_MATCH_COINS,
  FLIP_MATCH_XP,
  FLIGHT_CHESS_COINS,
  FLIGHT_CHESS_XP,
  FISHING_COINS,
  FISHING_DAILY_REWARD_LIMIT,
  FISHING_XP,
  FRISBEE_COINS,
  FRISBEE_TARGET,
  FRISBEE_XP,
  GATE_COINS,
  GATE_XP,
  MISSING_COINS,
  MISSING_XP,
  PATTERN_COINS,
  PATTERN_XP,
  WHACK_TARGET,
  getOutfit
} from './content'

const SAVE_VERSION = 6

function initialPet(now: number): PetState {
  return {
    name: '团团',
    satiety: 55,
    mood: 100,
    affection: 25,
    outfit: 'scarf',
    ownedOutfits: ['none', 'scarf'],
    lastDecayAt: now,
    lastPatAt: 0,
    lastFindAt: 0,
    foodReady: 0
  }
}

export function createInitialSave(now: number): SaveState {
  return {
    version: SAVE_VERSION,
    coins: 20,
    xp: 0,
    daily: freshDaily(now),
    pet: initialPet(now),
    cooking: null,
    clearedStages: [],
    settings: {
      sound: true,
      music: true,
      difficulty: 'auto',
      dailyQuestionLimit: DAILY_QUESTION_LIMIT,
      playLimitMinutes: 0
    },
    stats: { days: {} },
    recentAnswers: [],
    place: 'main',
    garden: emptyGarden(),
    learn: emptyLearn(),
    pantry: starterPantry(),
    petMeals: {},
    nutrition: initialNutritionState()
  }
}

function emptyLearn(): LearnState {
  return { hanzi: {}, pinyin: 0, letters: 0 }
}

function pickSave(s: Store): SaveState {
  return {
    version: SAVE_VERSION,
    coins: s.coins,
    xp: s.xp,
    daily: s.daily,
    pet: s.pet,
    cooking: s.cooking,
    clearedStages: s.clearedStages,
    settings: s.settings,
    stats: s.stats,
    recentAnswers: s.recentAnswers ?? [],
    place: s.place ?? 'main',
    garden: s.garden ?? emptyGarden(),
    learn: s.learn ?? emptyLearn(),
    pantry: s.pantry ?? starterPantry(),
    petMeals: s.petMeals ?? {},
    nutrition: s.nutrition ?? initialNutritionState()
  }
}

function settle(s: SaveState, now: number): Partial<SaveState> {
  const patch: Partial<SaveState> = {}
  const daily: DailyState = resetDailyIfNeeded(s.daily, now)
  if (daily !== s.daily) patch.daily = daily
  let pet = s.pet
  const decay = decaySatiety(pet, now)
  if (decay.satiety !== pet.satiety || decay.lastDecayAt !== pet.lastDecayAt) {
    pet = { ...pet, ...decay }
    patch.pet = pet
  }
  if (s.cooking && now >= s.cooking.finishAt) {
    const meals = effectiveMeals(s)
    patch.cooking = null
    if (totalPetMeals(meals) < FOOD_MAX) {
      const recipeId = petRecipeById(s.cooking.recipeId).id
      meals[recipeId] = (meals[recipeId] ?? 0) + 1
      patch.petMeals = meals
    }
    pet = { ...pet, foodReady: totalPetMeals(meals) }
    patch.pet = pet
  }
  return patch
}

function effectiveMeals(s: Pick<SaveState, 'petMeals' | 'pet'>): Record<string, number> {
  const direct = s.petMeals ?? {}
  const cleaned: Record<string, number> = {}
  for (const r of PET_RECIPES) {
    const n = direct[r.id]
    if (typeof n === 'number' && n > 0) cleaned[r.id] = Math.floor(n)
  }
  if (Object.keys(cleaned).length > 0) return cleaned
  return readPetMeals(direct, s.pet.foodReady)
}

function nutritionGameReward(daily: DailyState, coins: number, xp: number) {
  if ((daily.nutritionGamePlays ?? 0) >= NUTRITION_GAME_DAILY_LIMIT) {
    return { coins: 0, xp: 0, daily }
  }
  const xpGain = xpGainWithinDailyCap(daily, xp)
  return {
    coins,
    xp: xpGain,
    daily: {
      ...daily,
      nutritionGamePlays: (daily.nutritionGamePlays ?? 0) + 1,
      xpEarned: daily.xpEarned + xpGain
    }
  }
}

interface Store extends SaveState {
  refresh: (now?: number) => void
  rewardQuestion: (now?: number) => { rewarded: boolean; coins: number; xp: number }
  startCooking: (recipeId?: string, now?: number) => { ok: boolean; msg: string }
  feedPet: (recipeIdOrNow?: string | number, nowArg?: number) => { ok: boolean; xp: number; satiety: number; msg: string }
  patPet: (now?: number) => { ok: boolean; msg: string }
  findTreasure: (now?: number) => { ok: boolean; coins: number; msg: string }
  buyOutfit: (id: string) => { ok: boolean; msg: string }
  equipOutfit: (id: string) => void
  finishWhack: (score: number, now?: number) => { cleared: boolean; coins: number; xp: number }
  clearStage: (stageId: string, now?: number) => { first: boolean; coins: number; xp: number }
  fishingCast: (caught: boolean, now?: number) => {
    ok: boolean
    left: number
    rewarded: boolean
    coins: number
    xp: number
    msg: string
  }
  finishFrisbee: (catches: number, now?: number) => { cleared: boolean; coins: number; xp: number }
  solveGate: (now?: number) => { first: boolean; coins: number; xp: number }
  finishElfMemory: (now?: number) => { coins: number; xp: number }
  finishFlipMatch: (now?: number) => { coins: number; xp: number }
  finishFlightChess: (now?: number) => { coins: number; xp: number }
  finishPatternQuiz: (now?: number) => { coins: number; xp: number }
  finishMissingQuiz: (now?: number) => { coins: number; xp: number }
  recordAnswer: (skill: SkillId, firstTryCorrect: boolean, now?: number) => void
  recordPlay: (activity: ActivityId, now?: number) => void
  addPlayTime: (seconds: number, now?: number) => void
  acknowledgeRest: (now?: number) => void
  claimQuest: (id: QuestId, now?: number) => { ok: boolean; coins: number; xp: number; msg: string }
  setDailyQuestionLimit: (limit: number) => void
  setPlayLimit: (minutes: number) => void
  importSave: (raw: string, now?: number) => { ok: boolean; msg: string }
  setDifficulty: (d: 'auto' | Difficulty) => void
  toggleSound: () => void
  toggleMusic: () => void
  resetSave: () => void
  switchProfile: (id: string) => void
  addProfile: (name: string) => string
  removeProfile: (id: string) => boolean
  setPlace: (place: PlaceId) => void
  plantCrop: (index: number, crop: CropId) => void
  waterCrop: (index: number, now?: number) => void
  harvestCrop: (index: number, now?: number) => { ok: boolean; coins: number; xp: number; crop: CropId | null }
  discoverFood: (foodId: string, now?: number) => { first: boolean; coins: number; xp: number }
  learnNutrient: (nutrientId: string, now?: number) => { first: boolean; xp: number }
  completeBodyPartTask: (partId: string, now?: number) => { first: boolean; coins: number; xp: number }
  completeMealTask: (taskId: string, now?: number) => { first: boolean; coins: number; xp: number }
  completeNutritionLesson: (lessonId: string, now?: number) => { first: boolean; coins: number; xp: number }
  completeFoodSort: (now?: number) => { coins: number; xp: number }
  recordNutritionQuiz: (nutrientId: string, correct: boolean, now?: number) => { coins: number; xp: number }
  finishMatch: (score: number, now?: number) => { cleared: boolean; coins: number; xp: number }
  markHanzi: (char: string) => void
  markPinyin: () => void
  markLetter: () => void
}

function settled(get: () => Store, now: number): Store {
  const state = get()
  const patch = settle(state, now)
  if (Object.keys(patch).length) {
    // 把结算结果写回 store，并返回最新状态
    useSave.setState(patch)
    return { ...state, ...patch }
  }
  return state
}

export const useSave = create<Store>()(
  persist(
    (set, get) => ({
      ...createInitialSave(Date.now()),
      refresh: (now = Date.now()) => {
        const patch = settle(get(), now)
        if (typeof get().settings.music !== 'boolean') {
          patch.settings = { ...get().settings, ...patch.settings, music: true }
        }
        if (Object.keys(patch).length) set(patch)
      },
      rewardQuestion: (now = Date.now()) => {
        const s = settled(get, now)
        const limit = s.settings.dailyQuestionLimit > 0 ? s.settings.dailyQuestionLimit : DAILY_QUESTION_LIMIT
        if (s.daily.answered >= limit) {
          return { rewarded: false, coins: 0, xp: 0 }
        }
        const xpGain = xpGainWithinDailyCap(s.daily, REWARD_XP)
        const daily: DailyState = {
          ...s.daily,
          answered: s.daily.answered + 1,
          xpEarned: s.daily.xpEarned + xpGain
        }
        set({ coins: s.coins + REWARD_COINS, xp: s.xp + xpGain, daily })
        return { rewarded: true, coins: REWARD_COINS, xp: xpGain }
      },
      startCooking: (recipeId = DEFAULT_PET_RECIPE_ID, now = Date.now()) => {
        const s = settled(get, now)
        if (s.cooking) return { ok: false, msg: '锅里正在做饭呢，等这一锅做好吧～' }
        const meals = effectiveMeals(s)
        if (totalPetMeals(meals) >= FOOD_MAX) {
          return { ok: false, msg: '喂食栏已经放满啦，先去喂团团吃几顿吧～' }
        }
        const recipe = petRecipeById(recipeId)
        const plan = planCooking(s.pantry ?? {}, recipe, s.coins)
        if (!plan.ok) return { ok: false, msg: plan.msg }
        set({
          cooking: { recipeId: recipe.id, startedAt: now, finishAt: now + recipe.durationMs },
          pantry: plan.nextPantry,
          coins: s.coins - plan.costCoins,
          petMeals: meals,
          pet: { ...s.pet, foodReady: totalPetMeals(meals) }
        })
        return {
          ok: true,
          msg: plan.costCoins > 0 ? `食材下锅啦！补买缺的食材花了 ${plan.costCoins} 金币` : '自家食材下锅啦，开火做饭！'
        }
      },
      feedPet: (recipeIdOrNow?: string | number, nowArg?: number) => {
        const recipeId = typeof recipeIdOrNow === 'string' ? recipeIdOrNow : undefined
        const now = typeof recipeIdOrNow === 'number' ? recipeIdOrNow : (nowArg ?? Date.now())
        const s = settled(get, now)
        const meals = effectiveMeals(s)
        if (totalPetMeals(meals) <= 0) {
          return { ok: false, xp: 0, satiety: 0, msg: '还没有做好的饭，先去厨房煮一碗吧～' }
        }
        if (s.pet.satiety >= 100) {
          return { ok: false, xp: 0, satiety: 0, msg: '团团已经吃得饱饱的啦' }
        }
        const chosen =
          (recipeId && (meals[recipeId] ?? 0) > 0 ? recipeId : undefined) ??
          PET_RECIPES.find((r) => (meals[r.id] ?? 0) > 0)?.id
        if (!chosen) return { ok: false, xp: 0, satiety: 0, msg: '还没有做好的饭，先去厨房煮一碗吧～' }
        const recipe = petRecipeById(chosen)
        const nextMeals = { ...meals }
        if (nextMeals[chosen] <= 1) delete nextMeals[chosen]
        else nextMeals[chosen] -= 1
        let xpGain = 0
        let daily: DailyState = { ...s.daily, feedCount: s.daily.feedCount + 1 }
        if (!daily.fedXp) {
          xpGain = xpGainWithinDailyCap(daily, FEED_XP)
          daily = { ...daily, fedXp: true, xpEarned: daily.xpEarned + xpGain }
        }
        const nextSatiety = Math.min(100, s.pet.satiety + recipe.satiety)
        const pet: PetState = {
          ...s.pet,
          foodReady: totalPetMeals(nextMeals),
          satiety: nextSatiety,
          mood: Math.min(100, s.pet.mood + recipe.mood),
          affection: Math.min(99, s.pet.affection + 1)
        }
        set({ pet, petMeals: nextMeals, daily, xp: s.xp + xpGain })
        return {
          ok: true,
          xp: xpGain,
          satiety: nextSatiety - s.pet.satiety,
          msg: `团团吃光了${recipe.name}，好开心！`
        }
      },
      patPet: (now = Date.now()) => {
        const s = settled(get, now)
        const wait = PAT_COOLDOWN_MS - (now - s.pet.lastPatAt)
        if (wait > 0) {
          return { ok: false, msg: `团团还想再眯一会儿（${Math.ceil(wait / 1000)} 秒）` }
        }
        set({
          pet: {
            ...s.pet,
            lastPatAt: now,
            mood: Math.min(100, s.pet.mood + 5),
            affection: Math.min(99, s.pet.affection + 1)
          }
        })
        return { ok: true, msg: '团团开心地摇了摇尾巴～' }
      },
      findTreasure: (now = Date.now()) => {
        const s = settled(get, now)
        const wait = FIND_COOLDOWN_MS - (now - s.pet.lastFindAt)
        if (wait > 0) {
          return { ok: false, coins: 0, msg: `团团还在东闻闻西嗅嗅（${Math.ceil(wait / 1000)} 秒后再试）` }
        }
        const coins = 1 + Math.floor(Math.random() * 5)
        set({ coins: s.coins + coins, pet: { ...s.pet, lastFindAt: now } })
        return { ok: true, coins, msg: `寻宝成功！找到 ${coins} 枚金币` }
      },
      buyOutfit: (id: string) => {
        const now = Date.now()
        const s = settled(get, now)
        const outfit = getOutfit(id)
        if (s.pet.ownedOutfits.includes(id)) {
          set({ pet: { ...s.pet, outfit: id } })
          return { ok: true, msg: `已换上${outfit.name}` }
        }
        if (s.coins < outfit.price) {
          return { ok: false, msg: `金币不够哦，还差 ${outfit.price - s.coins} 枚` }
        }
        set({
          coins: s.coins - outfit.price,
          pet: { ...s.pet, ownedOutfits: [...s.pet.ownedOutfits, id], outfit: id }
        })
        return { ok: true, msg: `买到${outfit.name}啦！已经给团团换上` }
      },
      equipOutfit: (id: string) => {
        const s = get()
        if (!s.pet.ownedOutfits.includes(id)) return
        set({ pet: { ...s.pet, outfit: id } })
      },
      finishWhack: (score: number, now = Date.now()) => {
        const s = settled(get, now)
        const cleared = score >= WHACK_TARGET
        if (!cleared) return { cleared: false, coins: 0, xp: 0 }
        let coins = 0
        let xpGain = 0
        let daily = s.daily
        if (!daily.minigameCoins) {
          coins = MINIGAME_COINS
          daily = { ...daily, minigameCoins: true }
        }
        if (!daily.minigameXp) {
          xpGain = xpGainWithinDailyCap(daily, MINIGAME_XP)
          daily = { ...daily, minigameXp: true, xpEarned: daily.xpEarned + xpGain }
        }
        set({ coins: s.coins + coins, xp: s.xp + xpGain, daily })
        return { cleared: true, coins, xp: xpGain }
      },
      clearStage: (stageId: string, now = Date.now()) => {
        const s = settled(get, now)
        if (s.clearedStages.includes(stageId)) {
          return { first: false, coins: 0, xp: 0 }
        }
        const xpGain = xpGainWithinDailyCap(s.daily, STAGE_CLEAR_XP)
        const daily: DailyState = { ...s.daily, xpEarned: s.daily.xpEarned + xpGain }
        set({
          coins: s.coins + STAGE_CLEAR_COINS,
          xp: s.xp + xpGain,
          daily,
          clearedStages: [...s.clearedStages, stageId]
        })
        return { first: true, coins: STAGE_CLEAR_COINS, xp: xpGain }
      },
      fishingCast: (caught: boolean, now = Date.now()) => {
        const s = settled(get, now)
        if (s.daily.fishLeft <= 0) {
          return { ok: false, left: 0, rewarded: false, coins: 0, xp: 0, msg: '今天钓累啦，明天再来吧～' }
        }
        if (!caught) {
          // 选错小鱼不消耗下竿次数，只提示再想一想
          return { ok: true, left: s.daily.fishLeft, rewarded: false, coins: 0, xp: 0, msg: '小鱼摇摇头游走啦，再想一想～' }
        }
        let coins = 0
        let xpGain = 0
        let rewarded = false
        let daily: DailyState = { ...s.daily, fishLeft: s.daily.fishLeft - 1 }
        if (daily.fishRewarded < FISHING_DAILY_REWARD_LIMIT) {
          coins = FISHING_COINS
          xpGain = xpGainWithinDailyCap(daily, FISHING_XP)
          rewarded = true
          daily = {
            ...daily,
            fishRewarded: daily.fishRewarded + 1,
            xpEarned: daily.xpEarned + xpGain
          }
        }
        set({ coins: s.coins + coins, xp: s.xp + xpGain, daily })
        return {
          ok: true,
          left: daily.fishLeft,
          rewarded,
          coins,
          xp: xpGain,
          msg: rewarded ? '钓到啦！' : '钓到啦！今天的钓鱼奖励已经领满啦'
        }
      },
      finishFrisbee: (catches: number, now = Date.now()) => {
        const s = settled(get, now)
        const cleared = catches >= FRISBEE_TARGET
        if (!cleared) return { cleared: false, coins: 0, xp: 0 }
        let coins = 0
        let xpGain = 0
        let daily = s.daily
        if (!daily.frisbeeCoins) {
          coins = FRISBEE_COINS
          daily = { ...daily, frisbeeCoins: true }
        }
        if (!daily.frisbeeXp) {
          xpGain = xpGainWithinDailyCap(daily, FRISBEE_XP)
          daily = { ...daily, frisbeeXp: true, xpEarned: daily.xpEarned + xpGain }
        }
        set({ coins: s.coins + coins, xp: s.xp + xpGain, daily })
        return { cleared: true, coins, xp: xpGain }
      },
      solveGate: (now = Date.now()) => {
        const s = settled(get, now)
        if (s.daily.gateSolved) return { first: false, coins: 0, xp: 0 }
        const xpGain = xpGainWithinDailyCap(s.daily, GATE_XP)
        const daily: DailyState = {
          ...s.daily,
          gateSolved: true,
          xpEarned: s.daily.xpEarned + xpGain
        }
        set({
          coins: s.coins + GATE_COINS,
          xp: s.xp + xpGain,
          daily
        })
        return { first: true, coins: GATE_COINS, xp: xpGain }
      },
      finishElfMemory: (now = Date.now()) => {
        const s = settled(get, now)
        let coins = 0
        let xpGain = 0
        let daily = s.daily
        if (!daily.elfMemoryCoins) {
          coins = ELF_MEMORY_COINS
          daily = { ...daily, elfMemoryCoins: true }
        }
        if (!daily.elfMemoryXp) {
          xpGain = xpGainWithinDailyCap(daily, ELF_MEMORY_XP)
          daily = { ...daily, elfMemoryXp: true, xpEarned: daily.xpEarned + xpGain }
        }
        set({ coins: s.coins + coins, xp: s.xp + xpGain, daily })
        return { coins, xp: xpGain }
      },
      finishFlipMatch: (now = Date.now()) => {
        const s = settled(get, now)
        let coins = 0
        let xpGain = 0
        let daily = s.daily
        if (!daily.flipMatchCoins) {
          coins = FLIP_MATCH_COINS
          daily = { ...daily, flipMatchCoins: true }
        }
        if (!daily.flipMatchXp) {
          xpGain = xpGainWithinDailyCap(daily, FLIP_MATCH_XP)
          daily = { ...daily, flipMatchXp: true, xpEarned: daily.xpEarned + xpGain }
        }
        set({ coins: s.coins + coins, xp: s.xp + xpGain, daily })
        return { coins, xp: xpGain }
      },
      finishFlightChess: (now = Date.now()) => {
        const s = settled(get, now)
        let coins = 0
        let xpGain = 0
        let daily = s.daily
        if (!daily.flightChessCoins) {
          coins = FLIGHT_CHESS_COINS
          daily = { ...daily, flightChessCoins: true }
        }
        if (!daily.flightChessXp) {
          xpGain = xpGainWithinDailyCap(daily, FLIGHT_CHESS_XP)
          daily = { ...daily, flightChessXp: true, xpEarned: daily.xpEarned + xpGain }
        }
        set({ coins: s.coins + coins, xp: s.xp + xpGain, daily })
        return { coins, xp: xpGain }
      },
      finishPatternQuiz: (now = Date.now()) => {
        const s = settled(get, now)
        let coins = 0
        let xpGain = 0
        let daily = s.daily
        if (!daily.patternCoins) {
          coins = PATTERN_COINS
          daily = { ...daily, patternCoins: true }
        }
        if (!daily.patternXp) {
          xpGain = xpGainWithinDailyCap(daily, PATTERN_XP)
          daily = { ...daily, patternXp: true, xpEarned: daily.xpEarned + xpGain }
        }
        set({ coins: s.coins + coins, xp: s.xp + xpGain, daily })
        return { coins, xp: xpGain }
      },
      finishMissingQuiz: (now = Date.now()) => {
        const s = settled(get, now)
        let coins = 0
        let xpGain = 0
        let daily = s.daily
        if (!daily.missingCoins) {
          coins = MISSING_COINS
          daily = { ...daily, missingCoins: true }
        }
        if (!daily.missingXp) {
          xpGain = xpGainWithinDailyCap(daily, MISSING_XP)
          daily = { ...daily, missingXp: true, xpEarned: daily.xpEarned + xpGain }
        }
        set({ coins: s.coins + coins, xp: s.xp + xpGain, daily })
        return { coins, xp: xpGain }
      },
      recordAnswer: (skill: SkillId, firstTryCorrect: boolean, now = Date.now()) => {
        const s = settled(get, now)
        const recentAnswers = [...(s.recentAnswers ?? []), { correct: firstTryCorrect }].slice(-8)
        set({
          daily: { ...s.daily, questionsDone: s.daily.questionsDone + 1 },
          stats: recordAnswerInStats(s.stats, dailyKey(now), skill, firstTryCorrect),
          recentAnswers
        })
      },
      recordPlay: (activity: ActivityId, now = Date.now()) => {
        const s = settled(get, now)
        set({ stats: recordPlayInStats(s.stats, dailyKey(now), activity) })
      },
      addPlayTime: (seconds: number, now = Date.now()) => {
        const add = Math.round(seconds)
        if (add <= 0) return
        const s = settled(get, now)
        set({ daily: { ...s.daily, playSeconds: s.daily.playSeconds + add } })
      },
      acknowledgeRest: (now = Date.now()) => {
        const s = settled(get, now)
        set({ daily: { ...s.daily, restAcknowledged: true } })
      },
      claimQuest: (id: QuestId, now = Date.now()) => {
        const s = settled(get, now)
        const q = getQuest(id)
        if (questClaimed(id, s.daily)) {
          return { ok: false, coins: 0, xp: 0, msg: '这个任务的奖励已经领过啦' }
        }
        if (questProgress(id, s.daily) < q.target) {
          return { ok: false, coins: 0, xp: 0, msg: '任务还没完成哦，再加油一下～' }
        }
        const xpGain = xpGainWithinDailyCap(s.daily, q.xp)
        const daily = {
          ...s.daily,
          [q.claimKey]: true,
          xpEarned: s.daily.xpEarned + xpGain
        } as DailyState
        set({ coins: s.coins + q.coins, xp: s.xp + xpGain, daily })
        return {
          ok: true,
          coins: q.coins,
          xp: xpGain,
          msg: `任务奖励：金币 +${q.coins}${xpGain > 0 ? `、经验 +${xpGain}` : ''}`
        }
      },
      setDailyQuestionLimit: (limit: number) => {
        const allowed = [5, 10, 15, 20]
        const next = allowed.includes(limit) ? limit : DAILY_QUESTION_LIMIT
        set({ settings: { ...get().settings, dailyQuestionLimit: next } })
      },
      setPlayLimit: (minutes: number) => {
        const allowed = [0, 15, 30, 45, 60]
        const next = allowed.includes(minutes) ? minutes : 0
        set({ settings: { ...get().settings, playLimitMinutes: next } })
      },
      importSave: (raw: string, now = Date.now()) => {
        const res = parseBackup(raw, createInitialSave(now), now)
        if (!res.ok || !res.save) return { ok: false, msg: res.msg }
        set({ ...res.save })
        const patch = settle(res.save, now)
        if (Object.keys(patch).length) set(patch)
        return { ok: true, msg: res.msg }
      },
      setDifficulty: (d: 'auto' | Difficulty) => {
        const settings: SettingsState = { ...get().settings, difficulty: d }
        set({ settings })
      },
      toggleSound: () => {
        const settings: SettingsState = { ...get().settings, sound: !get().settings.sound }
        set({ settings })
      },
      toggleMusic: () => {
        const settings: SettingsState = { ...get().settings, music: get().settings.music === false }
        set({ settings })
      },
      resetSave: () => {
        set({ ...createInitialSave(Date.now()) })
      },
      switchProfile: (id: string) => {
        const current = loadProfileBundle()
        if (!current || !current.profiles.some((item) => item.id === id) || current.activeId === id) return
        const active = current.profiles.find((item) => item.id === current.activeId)
        if (active) active.save = JSON.stringify({ state: pickSave(get()), version: SAVE_VERSION })
        current.activeId = id
        writeProfileBundle(current)
        const nextRaw = current.profiles.find((item) => item.id === id)?.save
        if (!nextRaw) return
        const parsed = JSON.parse(nextRaw) as { state?: unknown }
        set({ ...normalizeSave(parsed.state ?? parsed, createInitialSave(Date.now())) })
      },
      addProfile: (name: string) => {
        const current = loadProfileBundle() ?? {
          activeId: FIRST_PROFILE_ID,
          profiles: [] as { id: string; name: string; save: string }[]
        }
        const snapshot = JSON.stringify({ state: pickSave(get()), version: SAVE_VERSION })
        if (!current.profiles.length) {
          current.profiles.push({ id: FIRST_PROFILE_ID, name: FIRST_PROFILE_NAME, save: snapshot })
          current.activeId = FIRST_PROFILE_ID
        } else {
          const active = current.profiles.find((item) => item.id === current.activeId)
          if (active) active.save = snapshot
        }
        const id = `child-${Date.now().toString(36)}`
        const fresh = createInitialSave(Date.now())
        current.profiles.push({
          id,
          name: cleanProfileName(name),
          save: JSON.stringify({ state: fresh, version: SAVE_VERSION })
        })
        current.activeId = id
        writeProfileBundle(current)
        set({ ...fresh })
        return id
      },
      setPlace: (place) => set({ place }),
      plantCrop: (index, crop) => {
        const s = get()
        set({ garden: plantPlot(s.garden ?? emptyGarden(), index, crop) })
      },
      waterCrop: (index, now = Date.now()) => {
        const s = get()
        set({ garden: waterPlot(s.garden ?? emptyGarden(), index, now) })
      },
      harvestCrop: (index, now = Date.now()) => {
        const s = settled(get, now)
        const result = harvestPlot(s.garden ?? emptyGarden(), index, now)
        if (!result.crop) return { ok: false, coins: 0, xp: 0, crop: null }
        let xpGain = 0
        let daily = s.daily
        if (!daily.gardenXp) {
          xpGain = xpGainWithinDailyCap(daily, GARDEN_HARVEST_XP)
          daily = { ...daily, gardenXp: true, xpEarned: daily.xpEarned + xpGain }
        }
        const pantry = { ...(s.pantry ?? {}) }
        if (FOOD_MAP[result.crop]) pantry[result.crop] = (pantry[result.crop] ?? 0) + 1
        set({
          garden: result.garden,
          pantry,
          coins: s.coins + GARDEN_HARVEST_COINS,
          xp: s.xp + xpGain,
          daily
        })
        return { ok: true, coins: GARDEN_HARVEST_COINS, xp: xpGain, crop: result.crop }
      },
      finishMatch: (score, now = Date.now()) => {
        const s = settled(get, now)
        if (score < 60) return { cleared: false, coins: 0, xp: 0 }
        let coins = 0
        let xpGain = 0
        let daily = s.daily
        if (!daily.matchCoins) {
          coins = MINIGAME_COINS
          daily = { ...daily, matchCoins: true }
        }
        if (!daily.matchXp) {
          xpGain = xpGainWithinDailyCap(daily, MINIGAME_XP)
          daily = { ...daily, matchXp: true, xpEarned: daily.xpEarned + xpGain }
        }
        set({ coins: s.coins + coins, xp: s.xp + xpGain, daily })
        return { cleared: true, coins, xp: xpGain }
      },
      markHanzi: (char) => {
        const learn = get().learn ?? emptyLearn()
        set({ learn: { ...learn, hanzi: { ...learn.hanzi, [char]: (learn.hanzi[char] ?? 0) + 1 } } })
      },
      discoverFood: (foodId, now = Date.now()) => {
        if (!FOOD_MAP[foodId]) return { first: false, coins: 0, xp: 0 }
        const s = settled(get, now)
        const nutrition = s.nutrition ?? initialNutritionState()
        if (nutrition.discoveredFoods.includes(foodId)) return { first: false, coins: 0, xp: 0 }
        const xpGain = xpGainWithinDailyCap(s.daily, 3)
        const daily: DailyState = { ...s.daily, xpEarned: s.daily.xpEarned + xpGain }
        set({
          coins: s.coins + 2,
          xp: s.xp + xpGain,
          daily,
          nutrition: { ...nutrition, discoveredFoods: [...nutrition.discoveredFoods, foodId] }
        })
        return { first: true, coins: 2, xp: xpGain }
      },
      learnNutrient: (nutrientId, now = Date.now()) => {
        if (!isNutrientId(nutrientId)) return { first: false, xp: 0 }
        const s = settled(get, now)
        const nutrition = s.nutrition ?? initialNutritionState()
        if (nutrition.learnedNutrients.includes(nutrientId)) return { first: false, xp: 0 }
        const xpGain = xpGainWithinDailyCap(s.daily, 5)
        const daily: DailyState = { ...s.daily, xpEarned: s.daily.xpEarned + xpGain }
        set({
          xp: s.xp + xpGain,
          daily,
          nutrition: { ...nutrition, learnedNutrients: [...nutrition.learnedNutrients, nutrientId] }
        })
        return { first: true, xp: xpGain }
      },
      completeBodyPartTask: (partId, now = Date.now()) => {
        if (!isBodyPartId(partId)) return { first: false, coins: 0, xp: 0 }
        const s = settled(get, now)
        const nutrition = s.nutrition ?? initialNutritionState()
        if (nutrition.completedBodyParts.includes(partId)) return { first: false, coins: 0, xp: 0 }
        const xpGain = xpGainWithinDailyCap(s.daily, 5)
        const daily: DailyState = { ...s.daily, xpEarned: s.daily.xpEarned + xpGain }
        set({
          coins: s.coins + 5,
          xp: s.xp + xpGain,
          daily,
          nutrition: { ...nutrition, completedBodyParts: [...nutrition.completedBodyParts, partId] }
        })
        return { first: true, coins: 5, xp: xpGain }
      },
      completeMealTask: (taskId, now = Date.now()) => {
        if (!MEAL_TASK_MAP[taskId]) return { first: false, coins: 0, xp: 0 }
        const s = settled(get, now)
        const nutrition = s.nutrition ?? initialNutritionState()
        const first = !nutrition.mealTasksCompleted.includes(taskId)
        const reward = nutritionGameReward(s.daily, 10, 10)
        set({
          coins: s.coins + reward.coins,
          xp: s.xp + reward.xp,
          daily: reward.daily,
          nutrition: {
            ...nutrition,
            mealTasksCompleted: first ? [...nutrition.mealTasksCompleted, taskId] : nutrition.mealTasksCompleted
          }
        })
        return { first, coins: reward.coins, xp: reward.xp }
      },
      completeNutritionLesson: (lessonId, now = Date.now()) => {
        if (!LESSON_IDS.includes(lessonId)) return { first: false, coins: 0, xp: 0 }
        const s = settled(get, now)
        const nutrition = s.nutrition ?? initialNutritionState()
        const doneLessons = nutrition.completedLessons ?? []
        const first = !doneLessons.includes(lessonId)
        const reward = nutritionGameReward(s.daily, 10, 10)
        const bonusCoins = first ? 5 : 0
        set({
          coins: s.coins + reward.coins + bonusCoins,
          xp: s.xp + reward.xp,
          daily: reward.daily,
          nutrition: {
            ...nutrition,
            completedLessons: first ? [...doneLessons, lessonId] : doneLessons
          }
        })
        return { first, coins: reward.coins + bonusCoins, xp: reward.xp }
      },
      completeFoodSort: (now = Date.now()) => {
        const s = settled(get, now)
        const reward = nutritionGameReward(s.daily, 8, 8)
        set({ coins: s.coins + reward.coins, xp: s.xp + reward.xp, daily: reward.daily })
        return { coins: reward.coins, xp: reward.xp }
      },
      recordNutritionQuiz: (nutrientId, correct, now = Date.now()) => {
        const s = settled(get, now)
        const nutrition = s.nutrition ?? initialNutritionState()
        const validNutrient = isNutrientId(nutrientId) ? nutrientId : null
        const wrongSet = new Set(nutrition.wrongNutrients)
        if (validNutrient) {
          if (correct) wrongSet.delete(validNutrient)
          else wrongSet.add(validNutrient)
        }
        const reward = correct ? nutritionGameReward(s.daily, 8, 8) : { coins: 0, xp: 0, daily: s.daily }
        set({
          coins: s.coins + reward.coins,
          xp: s.xp + reward.xp,
          daily: reward.daily,
          nutrition: {
            ...nutrition,
            quizAnswered: nutrition.quizAnswered + 1,
            quizCorrect: nutrition.quizCorrect + (correct ? 1 : 0),
            wrongNutrients: [...wrongSet].slice(-12)
          }
        })
        return { coins: reward.coins, xp: reward.xp }
      },
      markPinyin: () => {
        const learn = get().learn ?? emptyLearn()
        set({ learn: { ...learn, pinyin: learn.pinyin + 1 } })
      },
      markLetter: () => {
        const learn = get().learn ?? emptyLearn()
        set({ learn: { ...learn, letters: learn.letters + 1 } })
      },
      removeProfile: (id: string) => {
        const current = loadProfileBundle()
        if (!current || current.profiles.length < 2) return false
        const stay = current.profiles.filter((item) => item.id !== id)
        if (stay.length === current.profiles.length) return false
        const snapshot = JSON.stringify({ state: pickSave(get()), version: SAVE_VERSION })
        const active = stay.find((item) => item.id === current.activeId)
        if (active) active.save = snapshot
        current.profiles = stay
        if (!stay.some((item) => item.id === current.activeId)) {
          current.activeId = stay[0].id
          writeProfileBundle(current)
          const parsed = JSON.parse(stay[0].save) as { state?: unknown }
          set({ ...normalizeSave(parsed.state ?? parsed, createInitialSave(Date.now())) })
        } else {
          writeProfileBundle(current)
        }
        return true
      }
    }),
    {
      name: 'doudou-tuantou-save',
      version: SAVE_VERSION,
      // 旧版本存档迁移：补齐新玩法、任务、家长设置、学习统计需要的字段
      migrate: (persisted) => {
        const now = Date.now()
        return normalizeSave(persisted, createInitialSave(now), now) as Store
      },
      // 同版本号的旧存档也做字段补全合并，避免后加的嵌套字段（如 nutrition.completedLessons）为 undefined 导致崩溃。
      merge: (persisted, current) => normalizeSave(persisted, current as Store, Date.now()) as Store,
      // 每个孩子一份存档。浏览器里旧的单人存档会收进第一个档案。
      storage: createJSONStorage(() => profileStorage)
    }
  )
)

export { DAILY_XP_CAP }
