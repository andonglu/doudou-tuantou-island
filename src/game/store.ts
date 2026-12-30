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
  RECIPE,
  WHACK_TARGET,
  getOutfit
} from './content'

const SAVE_VERSION = 4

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
    learn: emptyLearn()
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
    learn: s.learn ?? emptyLearn()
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
    patch.cooking = null
    pet = { ...pet, foodReady: Math.min(FOOD_MAX, pet.foodReady + 1) }
    patch.pet = pet
  }
  return patch
}

interface Store extends SaveState {
  refresh: (now?: number) => void
  rewardQuestion: (now?: number) => { rewarded: boolean; coins: number; xp: number }
  startCooking: (now?: number) => boolean
  feedPet: (now?: number) => { ok: boolean; xp: number; msg: string }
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
  harvestCrop: (index: number, now?: number) => { ok: boolean; coins: number; xp: number }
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
      startCooking: (now = Date.now()) => {
        const s = settled(get, now)
        if (s.cooking) return true
        if (s.pet.foodReady >= FOOD_MAX) return false
        set({
          cooking: { recipeId: RECIPE.id, startedAt: now, finishAt: now + RECIPE.durationMs }
        })
        return true
      },
      feedPet: (now = Date.now()) => {
        const s = settled(get, now)
        if (s.pet.foodReady <= 0) {
          return { ok: false, xp: 0, msg: '还没有做好的饭，先去厨房煮一碗吧～' }
        }
        if (s.pet.satiety >= 100) {
          return { ok: false, xp: 0, msg: '团团已经吃得饱饱的啦' }
        }
        let xpGain = 0
        let daily: DailyState = { ...s.daily, feedCount: s.daily.feedCount + 1 }
        if (!daily.fedXp) {
          xpGain = xpGainWithinDailyCap(daily, FEED_XP)
          daily = { ...daily, fedXp: true, xpEarned: daily.xpEarned + xpGain }
        }
        const pet: PetState = {
          ...s.pet,
          foodReady: s.pet.foodReady - 1,
          satiety: Math.min(100, s.pet.satiety + RECIPE.satiety),
          mood: Math.min(100, s.pet.mood + RECIPE.mood),
          affection: Math.min(99, s.pet.affection + 1)
        }
        set({ pet, daily, xp: s.xp + xpGain })
        return { ok: true, xp: xpGain, msg: '团团吃得好开心！' }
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
        if (!result.crop) return { ok: false, coins: 0, xp: 0 }
        let xpGain = 0
        let daily = s.daily
        if (!daily.gardenXp) {
          xpGain = xpGainWithinDailyCap(daily, GARDEN_HARVEST_XP)
          daily = { ...daily, gardenXp: true, xpEarned: daily.xpEarned + xpGain }
        }
        set({ garden: result.garden, coins: s.coins + GARDEN_HARVEST_COINS, xp: s.xp + xpGain, daily })
        return { ok: true, coins: GARDEN_HARVEST_COINS, xp: xpGain }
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
      // 每个孩子一份存档。浏览器里旧的单人存档会收进第一个档案。
      storage: createJSONStorage(() => profileStorage)
    }
  )
)

export { DAILY_XP_CAP }
