import type { DailyState } from './types'

export type QuestId = 'answer' | 'feed' | 'fish' | 'game'
export type QuestClaimKey = 'questAnswer' | 'questFeed' | 'questFish' | 'questGame'

export interface QuestDef {
  id: QuestId
  icon: string
  title: string
  desc: string
  target: number
  coins: number
  xp: number
  claimKey: QuestClaimKey
}

export const QUEST_COINS = 5
export const QUEST_XP = 5

export const DAILY_QUESTS: QuestDef[] = [
  {
    id: 'answer',
    icon: '🧮',
    title: '答题小能手',
    desc: '完成 5 道题（宝箱、钓鱼、图书馆、找规律、算式宝箱都算）',
    target: 5,
    coins: QUEST_COINS,
    xp: QUEST_XP,
    claimKey: 'questAnswer'
  },
  {
    id: 'feed',
    icon: '🍚',
    title: '照顾团团',
    desc: '喂团团吃 1 次饭',
    target: 1,
    coins: QUEST_COINS,
    xp: QUEST_XP,
    claimKey: 'questFeed'
  },
  {
    id: 'fish',
    icon: '🎣',
    title: '码头钓鱼',
    desc: '在码头钓到 1 条鱼',
    target: 1,
    coins: QUEST_COINS,
    xp: QUEST_XP,
    claimKey: 'questFish'
  },
  {
    id: 'game',
    icon: '🎮',
    title: '小游戏时间',
    desc: '敲蘑菇或玩飞盘通关 1 次',
    target: 1,
    coins: QUEST_COINS,
    xp: QUEST_XP,
    claimKey: 'questGame'
  }
]

export function getQuest(id: QuestId): QuestDef {
  return DAILY_QUESTS.find((q) => q.id === id) ?? DAILY_QUESTS[0]
}

export function questProgress(id: QuestId, daily: DailyState): number {
  switch (id) {
    case 'answer':
      return Math.max(0, daily.questionsDone)
    case 'feed':
      return Math.max(0, daily.feedCount)
    case 'fish':
      return Math.max(0, daily.fishRewarded)
    case 'game':
      return daily.minigameCoins || daily.frisbeeCoins ? 1 : 0
    default:
      return 0
  }
}

export function questClaimed(id: QuestId, daily: DailyState): boolean {
  return Boolean(daily[getQuest(id).claimKey])
}

export function questReady(id: QuestId, daily: DailyState): boolean {
  const q = getQuest(id)
  return !questClaimed(id, daily) && questProgress(id, daily) >= q.target
}

export function readyQuestCount(daily: DailyState): number {
  return DAILY_QUESTS.filter((q) => questReady(q.id, daily)).length
}

export function claimedQuestCount(daily: DailyState): number {
  return DAILY_QUESTS.filter((q) => questClaimed(q.id, daily)).length
}
