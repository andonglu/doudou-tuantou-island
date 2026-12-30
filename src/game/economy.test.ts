import { describe, expect, it } from 'vitest'
import {
  DAILY_XP_CAP,
  dailyKey,
  decaySatiety,
  difficultyFor,
  freshDaily,
  levelForXp,
  levelProgress,
  resetDailyIfNeeded,
  SATIETY_DECAY_MS,
  xpForLevel,
  xpGainWithinDailyCap
} from './economy'
import type { PetState } from './types'

describe('等级与经验曲线', () => {
  it('里程碑等级对应累计经验 300 / 1200 / 3000', () => {
    expect(xpForLevel(1)).toBe(0)
    expect(xpForLevel(10)).toBe(300)
    expect(xpForLevel(20)).toBe(1200)
    expect(xpForLevel(30)).toBe(3000)
  })

  it('等级曲线严格递增', () => {
    for (let l = 2; l <= 30; l++) {
      expect(xpForLevel(l)).toBeGreaterThan(xpForLevel(l - 1))
    }
  })

  it('根据经验求等级与进度', () => {
    expect(levelForXp(0)).toBe(1)
    expect(levelForXp(299)).toBe(9)
    expect(levelForXp(300)).toBe(10)
    expect(levelForXp(1199)).toBe(19)
    expect(levelForXp(1200)).toBe(20)
    expect(levelForXp(3000)).toBe(30)
    expect(levelForXp(99999)).toBe(30)
    const p = levelProgress(350)
    expect(p.level).toBe(10)
    expect(p.current).toBe(50)
    expect(p.remain).toBe(p.need - 50)
    expect(p.ratio).toBeGreaterThan(0)
    expect(p.ratio).toBeLessThan(1)
    expect(levelProgress(3000).isMax).toBe(true)
  })
})

describe('每日重置与上限', () => {
  it('跨天后重置每日计数', () => {
    const day1 = new Date(2026, 11, 15, 10, 0, 0).getTime()
    const day2 = new Date(2026, 11, 16, 0, 0, 1).getTime()
    const daily = { ...freshDaily(day1), answered: 7, xpEarned: 60, fedXp: true }
    expect(resetDailyIfNeeded(daily, day2 - 3600_000 * 12)).toBe(daily)
    const next = resetDailyIfNeeded(daily, day2)
    expect(next).not.toBe(daily)
    expect(next.answered).toBe(0)
    expect(next.xpEarned).toBe(0)
    expect(next.fedXp).toBe(false)
    expect(next.date).toBe(dailyKey(day2))
  })

  it('每日经验不超过 100', () => {
    const daily = { ...freshDaily(0), xpEarned: 95 }
    expect(xpGainWithinDailyCap(daily, 10)).toBe(5)
    expect(xpGainWithinDailyCap({ ...daily, xpEarned: DAILY_XP_CAP }, 10)).toBe(0)
  })

  it('难度随等级自动切换', () => {
    expect(difficultyFor(1, 'auto')).toBe('20')
    expect(difficultyFor(4, 'auto')).toBe('100')
    expect(difficultyFor(1, '100')).toBe('100')
    expect(difficultyFor(9, '20')).toBe('20')
  })
})

describe('饱食度衰减', () => {
  const base: PetState = {
    name: '团团',
    satiety: 55,
    mood: 100,
    affection: 25,
    outfit: 'scarf',
    ownedOutfits: ['none', 'scarf'],
    lastDecayAt: 1000,
    lastPatAt: 0,
    lastFindAt: 0,
    foodReady: 0
  }
  it('每 3 分钟减少 1 点，且不会低于 0', () => {
    expect(decaySatiety(base, 1000 + SATIETY_DECAY_MS * 3 + 50)).toEqual({
      satiety: 52,
      lastDecayAt: 1000 + SATIETY_DECAY_MS * 3
    })
    const low = { ...base, satiety: 2 }
    expect(decaySatiety(low, 1000 + SATIETY_DECAY_MS * 10).satiety).toBe(0)
    expect(decaySatiety(base, 1000 + 10).satiety).toBe(55)
  })
})
