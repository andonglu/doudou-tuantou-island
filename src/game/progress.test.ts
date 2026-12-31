import { describe, expect, it } from 'vitest'
import { freshDaily } from './economy'
import {
  ACTIVITY_IDS,
  emptyDayStats,
  lastNDates,
  recordAnswerInStats,
  recordPlayInStats,
  SKILL_IDS,
  summarizeWeek
} from './stats'
import {
  claimedQuestCount,
  DAILY_QUESTS,
  QUEST_COINS,
  questClaimed,
  questProgress,
  questReady,
  readyQuestCount
} from './quests'
import { normalizeSave, parseBackup, serializeBackup } from './backup'
import { createInitialSave } from './store'

const NOW = new Date(2026, 11, 15, 10, 0, 0).getTime()

describe('每日任务', () => {
  it('进度来自每日状态，完成后可领取', () => {
    const daily = freshDaily(NOW)
    expect(DAILY_QUESTS).toHaveLength(4)
    expect(DAILY_QUESTS.every((q) => q.coins === QUEST_COINS)).toBe(true)
    expect(readyQuestCount(daily)).toBe(0)
    expect(questProgress('answer', daily)).toBe(0)

    daily.questionsDone = 5
    expect(questProgress('answer', daily)).toBe(5)
    expect(questReady('answer', daily)).toBe(true)
    expect(readyQuestCount(daily)).toBe(1)
    daily.questAnswer = true
    expect(questClaimed('answer', daily)).toBe(true)
    expect(questReady('answer', daily)).toBe(false)
    expect(claimedQuestCount(daily)).toBe(1)

    daily.feedCount = 1
    daily.fishRewarded = 2
    daily.frisbeeCoins = true
    expect(questReady('feed', daily)).toBe(true)
    expect(questProgress('fish', daily)).toBe(2)
    expect(questReady('fish', daily)).toBe(true)
    expect(questReady('game', daily)).toBe(true)
    daily.frisbeeCoins = false
    expect(questReady('game', daily)).toBe(false)
    daily.minigameCoins = true
    expect(questReady('game', daily)).toBe(true)
    expect(readyQuestCount(daily)).toBe(3)
  })
})

describe('学习统计', () => {
  it('记录答题对错与玩法次数，按日期汇总，薄弱题型排前面', () => {
    let stats = { days: {} }
    stats = recordAnswerInStats(stats, '2026-12-14', 'add', true)
    stats = recordAnswerInStats(stats, '2026-12-14', 'add', false)
    stats = recordAnswerInStats(stats, '2026-12-15', 'sub', true)
    stats = recordAnswerInStats(stats, '2026-12-15', 'sub', false)
    stats = recordAnswerInStats(stats, '2026-12-15', 'sub', false)
    stats = recordPlayInStats(stats, '2026-12-14', 'chest')
    stats = recordPlayInStats(stats, '2026-12-15', 'chest')
    stats = recordPlayInStats(stats, '2026-12-15', 'fishing')

    const w = summarizeWeek(stats, NOW, 7)
    expect(w.dates).toHaveLength(7)
    expect(w.dates[6]).toBe('2026-12-15')
    expect(w.attempts).toBe(5)
    expect(w.correct).toBe(2)
    expect(w.accuracy).toBeCloseTo(0.4)
    expect(w.skills.map((s) => s.skill)).toEqual(['sub', 'add'])
    expect(w.skills[0]).toMatchObject({ skill: 'sub', attempts: 3, wrong: 2 })
    expect(w.skills[0].accuracy).toBeCloseTo(1 / 3)
    expect(w.skills[1]).toMatchObject({ skill: 'add', attempts: 2, wrong: 1 })
    expect(w.plays).toEqual({ chest: 2, fishing: 1 })
    expect(w.days[5].attempts).toBe(2)
    expect(w.days[6].attempts).toBe(3)
  })

  it('7 天窗口外的数据不计入汇总', () => {
    let stats = { days: {} }
    stats = recordAnswerInStats(stats, '2026-12-01', 'add', true)
    stats = recordAnswerInStats(stats, '2026-12-15', 'add', true)
    const w = summarizeWeek(stats, NOW, 7)
    expect(w.attempts).toBe(1)
    expect(w.days[0].attempts).toBe(0)
  })

  it('最多保留 14 天统计', () => {
    let stats = { days: {} }
    for (let d = 1; d <= 20; d++) {
      const day = String(d).padStart(2, '0')
      stats = recordAnswerInStats(stats, `2026-12-${day}`, 'add', true)
    }
    const keys = Object.keys(stats.days).sort()
    expect(keys).toHaveLength(14)
    expect(keys[0]).toBe('2026-12-07')
    expect(keys[13]).toBe('2026-12-20')
  })

  it('emptyDayStats 包含所有题型与玩法常量', () => {
    const day = emptyDayStats()
    expect(Object.keys(day.skills).sort()).toEqual([...SKILL_IDS].sort())
    expect(day.plays).toEqual({})
    expect(ACTIVITY_IDS.length).toBe(24)
    expect(ACTIVITY_IDS).toContain('nutrition')
    expect(ACTIVITY_IDS).toContain('flip')
    expect(ACTIVITY_IDS).toContain('flight')
    expect(ACTIVITY_IDS).toContain('count')
    expect(lastNDates(NOW, 3)).toEqual(['2026-12-13', '2026-12-14', '2026-12-15'])
  })
})

describe('存档备份与迁移', () => {
  it('旧版存档缺失的字段会被补全，已有数据保留', () => {
    const base = createInitialSave(NOW)
    const oldSave = {
      version: 1,
      coins: 77,
      xp: 120,
      daily: { date: '2026-12-15', answered: 3, xpEarned: 15, fedXp: true, minigameXp: false, minigameCoins: false },
      pet: {
        name: '团团',
        satiety: 60,
        mood: 90,
        affection: 30,
        outfit: 'scarf',
        ownedOutfits: ['none', 'scarf'],
        lastDecayAt: NOW,
        lastPatAt: 0,
        lastFindAt: 0,
        foodReady: 1
      },
      cooking: null,
      clearedStages: ['coral'],
      settings: { sound: false, difficulty: '100' }
    }
    const s = normalizeSave(oldSave, base, NOW)
    expect(s.coins).toBe(77)
    expect(s.xp).toBe(120)
    expect(s.daily.answered).toBe(3)
    expect(s.daily.questionsDone).toBe(0)
    expect(s.daily.questAnswer).toBe(false)
    expect(s.daily.playSeconds).toBe(0)
    expect(s.settings.dailyQuestionLimit).toBe(10)
    expect(s.settings.playLimitMinutes).toBe(0)
    expect(s.settings.sound).toBe(false)
    expect(s.settings.music).toBe(true)
    expect(s.settings.difficulty).toBe('100')
    expect(s.stats).toEqual({ days: {} })
    expect(s.clearedStages).toEqual(['coral'])
    expect(s.version).toBe(6)
    expect(s.petMeals['clam-corn-soup']).toBe(1)
    expect(s.pet.foodReady).toBe(1)
  })

  it('导出后再解析能还原存档；垃圾数据会被拒绝，负数金币会被修正', () => {
    const base = createInitialSave(NOW)
    base.coins = 99
    base.xp = 300
    base.stats = { days: { '2026-12-15': { ...emptyDayStats(), attempts: 2, correct: 1 } } }
    base.settings.dailyQuestionLimit = 15
    const raw = serializeBackup(base, NOW)
    expect(raw).toContain('doudou-tuantou-island')
    const parsed = parseBackup(raw, createInitialSave(NOW), NOW)
    expect(parsed.ok).toBe(true)
    expect(parsed.save?.coins).toBe(99)
    expect(parsed.save?.xp).toBe(300)
    expect(parsed.save?.settings.dailyQuestionLimit).toBe(15)
    expect(parsed.save?.stats.days['2026-12-15'].attempts).toBe(2)

    expect(parseBackup('not json', createInitialSave(NOW), NOW).ok).toBe(false)
    expect(parseBackup('{"hello":"world"}', createInitialSave(NOW), NOW).ok).toBe(false)
    expect(parseBackup('[]', createInitialSave(NOW), NOW).ok).toBe(false)
    const negative = parseBackup('{"coins":-5,"xp":10,"pet":{},"daily":{}}', createInitialSave(NOW), NOW)
    expect(negative.ok).toBe(true)
    expect(negative.save?.coins).toBe(0)
  })
})
