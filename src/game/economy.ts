import type { DailyState, Difficulty, PetState } from './types'
import { FISHING_DAILY_CASTS } from './content'

export const REWARD_COINS = 5
export const REWARD_XP = 5
export const DAILY_QUESTION_LIMIT = 10
export const DAILY_XP_CAP = 100
export const FEED_XP = 10
export const MINIGAME_XP = 10
export const MINIGAME_COINS = 5
export const STAGE_CLEAR_COINS = 10
export const STAGE_CLEAR_XP = 5
export const MAX_LEVEL = 30
export const PAT_COOLDOWN_MS = 4000
export const FIND_COOLDOWN_MS = 60000
export const FOOD_MAX = 6
export const NUTRITION_GAME_DAILY_LIMIT = 5
export const SATIETY_DECAY_MS = 3 * 60 * 1000

/** 达到某一等级所需的累计经验 */
export function xpForLevel(level: number): number {
  const L = Math.max(1, Math.min(MAX_LEVEL, Math.floor(level)))
  if (L <= 1) return 0
  if (L <= 10) return Math.round(300 * Math.pow((L - 1) / 9, 1.35))
  if (L <= 20) return Math.round(300 + 900 * Math.pow((L - 10) / 10, 1.25))
  return Math.round(1200 + 1800 * Math.pow((L - 20) / 10, 1.2))
}

export function levelForXp(xp: number): number {
  let lv = 1
  for (let l = 2; l <= MAX_LEVEL; l++) {
    if (xp >= xpForLevel(l)) lv = l
    else break
  }
  return lv
}

export interface LevelProgress {
  level: number
  isMax: boolean
  current: number
  need: number
  remain: number
  ratio: number
}

export function levelProgress(xp: number): LevelProgress {
  const level = levelForXp(xp)
  const base = xpForLevel(level)
  const isMax = level >= MAX_LEVEL
  const next = isMax ? base : xpForLevel(level + 1)
  const current = Math.max(0, xp - base)
  const need = isMax ? 0 : next - base
  return {
    level,
    isMax,
    current,
    need,
    remain: isMax ? 0 : Math.max(0, next - xp),
    ratio: isMax ? 1 : Math.min(1, current / need)
  }
}

export function dailyKey(now: number): string {
  const d = new Date(now)
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

export function freshDaily(now: number): DailyState {
  return {
    date: dailyKey(now),
    answered: 0,
    xpEarned: 0,
    fedXp: false,
    minigameXp: false,
    minigameCoins: false,
    frisbeeXp: false,
    frisbeeCoins: false,
    fishRewarded: 0,
    fishLeft: FISHING_DAILY_CASTS,
    gateSolved: false,
    elfMemoryCoins: false,
    elfMemoryXp: false,
    patternCoins: false,
    patternXp: false,
    missingCoins: false,
    missingXp: false,
    questionsDone: 0,
    feedCount: 0,
    questAnswer: false,
    questFeed: false,
    questFish: false,
    questGame: false,
    playSeconds: 0,
    restAcknowledged: false,
    matchCoins: false,
    matchXp: false,
    gardenXp: false,
    flipMatchCoins: false,
    flipMatchXp: false,
    flightChessCoins: false,
    flightChessXp: false,
    nutritionGamePlays: 0
  }
}

export function resetDailyIfNeeded(daily: DailyState, now: number): DailyState {
  return daily.date === dailyKey(now) ? daily : freshDaily(now)
}

export function decaySatiety(pet: PetState, now: number): { satiety: number; lastDecayAt: number } {
  if (now <= pet.lastDecayAt) return { satiety: pet.satiety, lastDecayAt: pet.lastDecayAt }
  const steps = Math.floor((now - pet.lastDecayAt) / SATIETY_DECAY_MS)
  if (steps <= 0) return { satiety: pet.satiety, lastDecayAt: pet.lastDecayAt }
  return {
    satiety: Math.max(0, pet.satiety - steps),
    lastDecayAt: pet.lastDecayAt + steps * SATIETY_DECAY_MS
  }
}

export function difficultyFor(level: number, pref: 'auto' | Difficulty): Difficulty {
  if (pref !== 'auto') return pref
  return level >= 4 ? '100' : '20'
}

/**
 * 家长选了 20 或 100 就固定在这个范围。
 * 选了自动时，最近几次大多答对就升到 100 以内，老是答错就回到 20 以内。
 */
export function adaptiveDifficulty(
  level: number,
  pref: 'auto' | Difficulty,
  recent: Array<{ correct: boolean }> = []
): Difficulty {
  if (pref !== 'auto') return pref
  const last = recent.slice(-8)
  if (last.length < 5) return difficultyFor(level, 'auto')
  const correct = last.filter((item) => item.correct).length
  const accuracy = correct / last.length
  if (accuracy >= 0.8) return '100'
  if (accuracy <= 0.45) return '20'
  return difficultyFor(level, 'auto')
}

/** 在已经选定的范围内，最近答错较多时出更小的数。 */
export function paceFor(recent: Array<{ correct: boolean }> = []): 'easy' | 'normal' {
  const last = recent.slice(-6)
  if (last.length < 4) return 'normal'
  const accuracy = last.filter((item) => item.correct).length / last.length
  return accuracy < 0.5 ? 'easy' : 'normal'
}

/** 按每日上限结算经验，返回实际获得的经验 */
export function xpGainWithinDailyCap(daily: DailyState, amount: number): number {
  return Math.max(0, Math.min(amount, DAILY_XP_CAP - daily.xpEarned))
}
