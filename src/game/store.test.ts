import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.hoisted(() => {
  const mem = new Map<string, string>()
  ;(globalThis as unknown as { localStorage: unknown }).localStorage = {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => {
      mem.set(k, v)
    },
    removeItem: (k: string) => {
      mem.delete(k)
    },
    clear: () => mem.clear()
  }
})

import { createInitialSave, useSave } from './store'
import {
  DAILY_QUESTION_LIMIT,
  FEED_XP,
  MINIGAME_COINS,
  MINIGAME_XP,
  STAGE_CLEAR_COINS,
  STAGE_CLEAR_XP,
  levelForXp,
  xpForLevel
} from './economy'
import {
  ELF_MEMORY_COINS,
  ELF_MEMORY_XP,
  FISHING_COINS,
  FISHING_DAILY_CASTS,
  FISHING_XP,
  FRISBEE_COINS,
  FRISBEE_TARGET,
  FRISBEE_XP,
  GATE_COINS,
  GATE_XP,
  MISSING_COINS,
  MISSING_XP,
  OUTFITS,
  PATTERN_COINS,
  PATTERN_XP,
  RECIPE,
  WHACK_TARGET
} from './content'
import { QUEST_COINS, QUEST_XP } from './quests'
import { serializeBackup } from './backup'

const NOW = new Date(2026, 11, 15, 10, 0, 0).getTime()

beforeEach(() => {
  useSave.setState(createInitialSave(NOW))
})

describe('store 经济与每日上限', () => {
  it('答题奖励每天上限 10 题，之后进入练习模式', () => {
    for (let i = 0; i < DAILY_QUESTION_LIMIT; i++) {
      const r = useSave.getState().rewardQuestion(NOW + i * 1000)
      expect(r).toEqual({ rewarded: true, coins: 5, xp: 5 })
    }
    const s = useSave.getState()
    expect(s.coins).toBe(createInitialSave(NOW).coins + DAILY_QUESTION_LIMIT * 5)
    expect(s.xp).toBe(50)
    expect(s.daily.answered).toBe(10)
    const extra = useSave.getState().rewardQuestion(NOW + 20000)
    expect(extra).toEqual({ rewarded: false, coins: 0, xp: 0 })
    expect(useSave.getState().coins).toBe(s.coins)
  })

  it('每日经验上限 100，跨天后重置每日状态', () => {
    useSave.setState({
      ...useSave.getState(),
      daily: { ...useSave.getState().daily, xpEarned: 95 }
    })
    const r = useSave.getState().rewardQuestion(NOW)
    expect(r.xp).toBe(5)
    expect(useSave.getState().daily.xpEarned).toBe(100)

    useSave.setState({
      ...useSave.getState(),
      pet: { ...useSave.getState().pet, foodReady: 1 }
    })
    const feed = useSave.getState().feedPet(NOW + 1000)
    expect(feed.ok).toBe(true)
    expect(feed.xp).toBe(0)

    const nextDay = new Date(2026, 11, 16, 8, 0, 0).getTime()
    useSave.getState().refresh(nextDay)
    const s = useSave.getState()
    expect(s.daily.date).not.toBe(createInitialSave(NOW).daily.date)
    expect(s.daily.answered).toBe(0)
    expect(s.daily.xpEarned).toBe(0)
    expect(s.daily.fedXp).toBe(false)
  })

  it('做饭完成自动进喂食栏，喂食增加饱食/心情与每日首次经验', () => {
    expect(useSave.getState().startCooking('clam-corn-soup', NOW).ok).toBe(true)
    expect(useSave.getState().cooking?.finishAt).toBe(NOW + RECIPE.durationMs)
    const tooEarly = useSave.getState().feedPet(NOW + 1000)
    expect(tooEarly.ok).toBe(false)

    useSave.getState().refresh(NOW + RECIPE.durationMs + 10)
    expect(useSave.getState().cooking).toBeNull()
    expect(useSave.getState().pet.foodReady).toBe(1)

    const feed = useSave.getState().feedPet(NOW + RECIPE.durationMs + 20)
    expect(feed.ok).toBe(true)
    expect(feed.xp).toBe(FEED_XP)
    const s = useSave.getState()
    expect(s.pet.foodReady).toBe(0)
    expect(s.pet.satiety).toBe(95)
    expect(s.pet.mood).toBe(100)
    expect(s.pet.affection).toBe(26)
    expect(s.xp).toBe(FEED_XP)
    expect(s.daily.fedXp).toBe(true)

    useSave.setState({ ...s, pet: { ...s.pet, foodReady: 1, satiety: 50 } })
    const feed2 = useSave.getState().feedPet(NOW + RECIPE.durationMs + 30)
    expect(feed2.xp).toBe(0)
    expect(useSave.getState().pet.satiety).toBe(90)
  })

  it('购买与换装：金币不足失败，足够则扣款并自动穿戴', () => {
    const bow = OUTFITS.find((o) => o.id === 'bow')!
    expect(useSave.getState().coins).toBe(20)
    const ok = useSave.getState().buyOutfit('bow')
    expect(ok.ok).toBe(true)
    expect(useSave.getState().coins).toBe(20 - bow.price)
    expect(useSave.getState().pet.ownedOutfits).toContain('bow')
    expect(useSave.getState().pet.outfit).toBe('bow')

    const cape = OUTFITS.find((o) => o.id === 'cape')!
    expect(useSave.getState().coins).toBeLessThan(cape.price)
    const fail = useSave.getState().buyOutfit('cape')
    expect(fail.ok).toBe(false)
    expect(useSave.getState().pet.ownedOutfits).not.toContain('cape')

    useSave.getState().equipOutfit('scarf')
    expect(useSave.getState().pet.outfit).toBe('scarf')
    useSave.getState().equipOutfit('cape')
    expect(useSave.getState().pet.outfit).toBe('scarf')
  })

  it('敲蘑菇：未达目标无奖励，当日首次通关才发金币和经验', () => {
    const fail = useSave.getState().finishWhack(WHACK_TARGET - 5, NOW)
    expect(fail).toEqual({ cleared: false, coins: 0, xp: 0 })
    expect(useSave.getState().coins).toBe(20)

    const pass1 = useSave.getState().finishWhack(WHACK_TARGET, NOW + 30000)
    expect(pass1).toEqual({ cleared: true, coins: MINIGAME_COINS, xp: MINIGAME_XP })
    expect(useSave.getState().coins).toBe(20 + MINIGAME_COINS)
    expect(useSave.getState().xp).toBe(MINIGAME_XP)

    const pass2 = useSave.getState().finishWhack(WHACK_TARGET + 50, NOW + 60000)
    expect(pass2).toEqual({ cleared: true, coins: 0, xp: 0 })
    expect(useSave.getState().coins).toBe(20 + MINIGAME_COINS)

    const nextDay = new Date(2026, 11, 16, 9, 0, 0).getTime()
    const pass3 = useSave.getState().finishWhack(WHACK_TARGET, nextDay)
    expect(pass3).toEqual({ cleared: true, coins: MINIGAME_COINS, xp: MINIGAME_XP })
  })

  it('海底关卡只发一次首通奖励', () => {
    const first = useSave.getState().clearStage('coral', NOW)
    expect(first).toEqual({ first: true, coins: STAGE_CLEAR_COINS, xp: STAGE_CLEAR_XP })
    expect(useSave.getState().clearedStages).toContain('coral')
    const again = useSave.getState().clearStage('coral', NOW + 1000)
    expect(again).toEqual({ first: false, coins: 0, xp: 0 })
    expect(useSave.getState().coins).toBe(20 + STAGE_CLEAR_COINS)
  })

  it('等级随经验提升，累计 15 经验升到 2 级', () => {
    for (let i = 0; i < 3; i++) useSave.getState().rewardQuestion(NOW + i)
    expect(useSave.getState().xp).toBe(15)
    expect(levelForXp(useSave.getState().xp)).toBe(2)
    expect(xpForLevel(2)).toBe(15)
  })
})

describe('新增小游戏与图书馆乘法门', () => {
  it('钓鱼：选错不消耗次数，钓对扣 1 次并给奖励，每天 5 次', () => {
    const miss = useSave.getState().fishingCast(false, NOW)
    expect(miss.ok).toBe(true)
    expect(miss.rewarded).toBe(false)
    expect(useSave.getState().daily.fishLeft).toBe(FISHING_DAILY_CASTS)

    for (let i = 0; i < FISHING_DAILY_CASTS; i++) {
      const hit = useSave.getState().fishingCast(true, NOW + i * 1000)
      expect(hit.ok).toBe(true)
      expect(hit.rewarded).toBe(true)
      expect(hit.coins).toBe(FISHING_COINS)
      expect(hit.xp).toBe(FISHING_XP)
    }
    const s = useSave.getState()
    expect(s.daily.fishLeft).toBe(0)
    expect(s.daily.fishRewarded).toBe(5)
    expect(s.coins).toBe(20 + FISHING_DAILY_CASTS * FISHING_COINS)
    expect(s.xp).toBe(FISHING_DAILY_CASTS * FISHING_XP)

    const over = useSave.getState().fishingCast(true, NOW + 10000)
    expect(over.ok).toBe(false)
    expect(over.rewarded).toBe(false)
    expect(useSave.getState().coins).toBe(s.coins)

    const nextDay = new Date(2026, 11, 16, 8, 0, 0).getTime()
    useSave.getState().refresh(nextDay)
    expect(useSave.getState().daily.fishLeft).toBe(FISHING_DAILY_CASTS)
    expect(useSave.getState().daily.fishRewarded).toBe(0)
  })

  it('钓鱼奖励不超过每日经验上限', () => {
    useSave.setState({
      ...useSave.getState(),
      daily: { ...useSave.getState().daily, xpEarned: 98 }
    })
    const hit = useSave.getState().fishingCast(true, NOW)
    expect(hit.rewarded).toBe(true)
    expect(hit.coins).toBe(FISHING_COINS)
    expect(hit.xp).toBe(2)
    expect(useSave.getState().daily.xpEarned).toBe(100)
  })

  it('飞盘：接住 5 次通关，每天首次通关发金币和经验，且不影响敲蘑菇奖励', () => {
    const fail = useSave.getState().finishFrisbee(FRISBEE_TARGET - 1, NOW)
    expect(fail).toEqual({ cleared: false, coins: 0, xp: 0 })
    const pass = useSave.getState().finishFrisbee(FRISBEE_TARGET, NOW + 1000)
    expect(pass).toEqual({ cleared: true, coins: FRISBEE_COINS, xp: FRISBEE_XP })
    expect(useSave.getState().coins).toBe(20 + FRISBEE_COINS)
    expect(useSave.getState().xp).toBe(FRISBEE_XP)
    const again = useSave.getState().finishFrisbee(FRISBEE_TARGET + 1, NOW + 2000)
    expect(again).toEqual({ cleared: true, coins: 0, xp: 0 })
    const whack = useSave.getState().finishWhack(WHACK_TARGET, NOW + 3000)
    expect(whack).toEqual({ cleared: true, coins: MINIGAME_COINS, xp: MINIGAME_XP })
  })

  it('图书馆乘法门：每天首次解开发奖励，之后只练习', () => {
    const first = useSave.getState().solveGate(NOW)
    expect(first).toEqual({ first: true, coins: GATE_COINS, xp: GATE_XP })
    expect(useSave.getState().coins).toBe(20 + GATE_COINS)
    expect(useSave.getState().xp).toBe(GATE_XP)
    const again = useSave.getState().solveGate(NOW + 1000)
    expect(again).toEqual({ first: false, coins: 0, xp: 0 })
    const nextDay = new Date(2026, 11, 16, 8, 0, 0).getTime()
    const next = useSave.getState().solveGate(nextDay)
    expect(next).toEqual({ first: true, coins: GATE_COINS, xp: GATE_XP })
  })

  it('新玩法的每日字段会跨天重置', () => {
    useSave.setState({
      ...useSave.getState(),
      daily: {
        ...useSave.getState().daily,
        frisbeeXp: true,
        frisbeeCoins: true,
        fishRewarded: 3,
        fishLeft: 1,
        gateSolved: true
      }
    })
    const nextDay = new Date(2026, 11, 16, 8, 0, 0).getTime()
    useSave.getState().refresh(nextDay)
    const d = useSave.getState().daily
    expect(d.frisbeeXp).toBe(false)
    expect(d.frisbeeCoins).toBe(false)
    expect(d.fishRewarded).toBe(0)
    expect(d.fishLeft).toBe(FISHING_DAILY_CASTS)
    expect(d.gateSolved).toBe(false)
  })
})

describe('精灵王国与岛外世界奖励', () => {
  it('星光记忆、找规律、算式补缺每天各自只发一次金币和经验，跨天重置', () => {
    expect(useSave.getState().finishElfMemory(NOW)).toEqual({ coins: ELF_MEMORY_COINS, xp: ELF_MEMORY_XP })
    expect(useSave.getState().finishElfMemory(NOW + 1000)).toEqual({ coins: 0, xp: 0 })
    expect(useSave.getState().finishPatternQuiz(NOW + 2000)).toEqual({ coins: PATTERN_COINS, xp: PATTERN_XP })
    expect(useSave.getState().finishPatternQuiz(NOW + 3000)).toEqual({ coins: 0, xp: 0 })
    expect(useSave.getState().finishMissingQuiz(NOW + 4000)).toEqual({ coins: MISSING_COINS, xp: MISSING_XP })
    expect(useSave.getState().finishMissingQuiz(NOW + 5000)).toEqual({ coins: 0, xp: 0 })
    expect(useSave.getState().coins).toBe(20 + ELF_MEMORY_COINS + PATTERN_COINS + MISSING_COINS)
    expect(useSave.getState().xp).toBe(ELF_MEMORY_XP + PATTERN_XP + MISSING_XP)
    const nextDay = new Date(2026, 11, 16, 8, 0, 0).getTime()
    expect(useSave.getState().finishElfMemory(nextDay)).toEqual({ coins: ELF_MEMORY_COINS, xp: ELF_MEMORY_XP })
  })

  it('三种新奖励都受每日 100 经验上限限制', () => {
    useSave.setState({
      ...useSave.getState(),
      daily: { ...useSave.getState().daily, xpEarned: 94 }
    })
    expect(useSave.getState().finishElfMemory(NOW).xp).toBe(6)
    expect(useSave.getState().finishPatternQuiz(NOW + 1000).xp).toBe(0)
    expect(useSave.getState().daily.xpEarned).toBe(100)
    expect(useSave.getState().finishMissingQuiz(NOW + 2000).coins).toBe(MISSING_COINS)
    expect(useSave.getState().finishMissingQuiz(NOW + 3000).xp).toBe(0)
  })
})

describe('每日任务与家长中心', () => {
  it('完成答题/喂食/钓鱼/小游戏任务后可领取奖励，每天只能领一次', () => {
    expect(useSave.getState().claimQuest('answer', NOW).ok).toBe(false)
    for (let i = 0; i < 5; i++) useSave.getState().recordAnswer('add', i !== 4, NOW + i * 1000)
    expect(useSave.getState().daily.questionsDone).toBe(5)
    expect(useSave.getState().stats.days['2026-12-15'].attempts).toBe(5)
    expect(useSave.getState().stats.days['2026-12-15'].correct).toBe(4)
    expect(useSave.getState().stats.days['2026-12-15'].skills.add).toEqual({ attempts: 5, wrong: 1 })

    const claim = useSave.getState().claimQuest('answer', NOW + 10000)
    expect(claim).toEqual({
      ok: true,
      coins: QUEST_COINS,
      xp: QUEST_XP,
      msg: `任务奖励：金币 +${QUEST_COINS}、经验 +${QUEST_XP}`
    })
    expect(useSave.getState().coins).toBe(20 + QUEST_COINS)
    expect(useSave.getState().xp).toBe(QUEST_XP)
    expect(useSave.getState().claimQuest('answer', NOW + 11000).ok).toBe(false)

    useSave.setState({
      ...useSave.getState(),
      pet: { ...useSave.getState().pet, foodReady: 1, satiety: 40 }
    })
    useSave.getState().feedPet(NOW + 20000)
    expect(useSave.getState().daily.feedCount).toBe(1)
    expect(useSave.getState().claimQuest('feed', NOW + 21000).ok).toBe(true)

    useSave.getState().fishingCast(true, NOW + 30000)
    expect(useSave.getState().claimQuest('fish', NOW + 31000).ok).toBe(true)

    useSave.getState().finishWhack(WHACK_TARGET, NOW + 40000)
    expect(useSave.getState().claimQuest('game', NOW + 41000).ok).toBe(true)
  })

  it('任务奖励受每日经验上限限制，跨天后任务进度和领取状态重置', () => {
    for (let i = 0; i < 5; i++) useSave.getState().recordAnswer('sub', true, NOW + i)
    useSave.setState({
      ...useSave.getState(),
      daily: { ...useSave.getState().daily, xpEarned: 98 }
    })
    const c = useSave.getState().claimQuest('answer', NOW + 1000)
    expect(c.ok).toBe(true)
    expect(c.coins).toBe(QUEST_COINS)
    expect(c.xp).toBe(2)
    expect(useSave.getState().daily.xpEarned).toBe(100)

    const nextDay = new Date(2026, 11, 16, 8, 0, 0).getTime()
    useSave.getState().refresh(nextDay)
    const d = useSave.getState().daily
    expect(d.questionsDone).toBe(0)
    expect(d.questAnswer).toBe(false)
    expect(useSave.getState().claimQuest('answer', nextDay).ok).toBe(false)
    expect(useSave.getState().stats.days['2026-12-15'].attempts).toBe(5)
  })

  it('recordPlay 记录玩法次数，addPlayTime 累计时长，休息确认跨天重置', () => {
    useSave.getState().recordPlay('chest', NOW)
    useSave.getState().recordPlay('chest', NOW + 1)
    useSave.getState().recordPlay('fishing', NOW + 2)
    expect(useSave.getState().stats.days['2026-12-15'].plays).toEqual({ chest: 2, fishing: 1 })
    useSave.getState().addPlayTime(10, NOW)
    useSave.getState().addPlayTime(15, NOW + 1000)
    expect(useSave.getState().daily.playSeconds).toBe(25)
    useSave.getState().acknowledgeRest(NOW + 2000)
    expect(useSave.getState().daily.restAcknowledged).toBe(true)
    const nextDay = new Date(2026, 11, 16, 8, 0, 0).getTime()
    useSave.getState().refresh(nextDay)
    expect(useSave.getState().daily.playSeconds).toBe(0)
    expect(useSave.getState().daily.restAcknowledged).toBe(false)
  })

  it('家长设置的每日题量与游玩时长会生效', () => {
    useSave.getState().setDailyQuestionLimit(5)
    expect(useSave.getState().settings.dailyQuestionLimit).toBe(5)
    for (let i = 0; i < 5; i++) {
      expect(useSave.getState().rewardQuestion(NOW + i).rewarded).toBe(true)
    }
    expect(useSave.getState().rewardQuestion(NOW + 100).rewarded).toBe(false)
    useSave.getState().setDailyQuestionLimit(999)
    expect(useSave.getState().settings.dailyQuestionLimit).toBe(10)
    useSave.getState().setPlayLimit(30)
    expect(useSave.getState().settings.playLimitMinutes).toBe(30)
    useSave.getState().setPlayLimit(7)
    expect(useSave.getState().settings.playLimitMinutes).toBe(0)
  })

  it('导出后导入存档可以恢复金币、经验、设置与统计', () => {
    for (let i = 0; i < 3; i++) useSave.getState().recordAnswer('add', true, NOW + i)
    useSave.getState().setPlayLimit(45)
    useSave.getState().rewardQuestion(NOW + 5000)
    const st = useSave.getState()
    const raw = serializeBackup(
      {
        version: st.version,
        coins: st.coins,
        xp: st.xp,
        daily: st.daily,
        pet: st.pet,
        cooking: st.cooking,
        clearedStages: st.clearedStages,
        settings: st.settings,
        stats: st.stats,
        recentAnswers: st.recentAnswers ?? [],
        place: st.place ?? 'main',
        garden: st.garden,
        learn: st.learn,
        pantry: st.pantry,
        petMeals: st.petMeals,
        nutrition: st.nutrition
      },
      NOW
    )
    useSave.setState(createInitialSave(NOW))
    expect(useSave.getState().coins).toBe(20)
    const imp = useSave.getState().importSave(raw, NOW)
    expect(imp.ok).toBe(true)
    expect(useSave.getState().coins).toBe(25)
    expect(useSave.getState().xp).toBe(5)
    expect(useSave.getState().settings.playLimitMinutes).toBe(45)
    expect(useSave.getState().stats.days['2026-12-15'].attempts).toBe(3)
    expect(useSave.getState().importSave('{bad json', NOW).ok).toBe(false)
    expect(useSave.getState().importSave('{"hello":"world"}', NOW).ok).toBe(false)
  })
})
