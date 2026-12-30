import { PET_RECIPES } from './petFood'

export interface Outfit {
  id: string
  name: string
  price: number
  desc: string
}

export const OUTFITS: Outfit[] = [
  { id: 'none', name: '不穿', price: 0, desc: '清清爽爽的团团' },
  { id: 'scarf', name: '红围巾', price: 0, desc: '精神抖擞的红围巾' },
  { id: 'bow', name: '蝴蝶结', price: 15, desc: '粉粉的蝴蝶结' },
  { id: 'bee', name: '蜜蜂装', price: 25, desc: '嗡嗡嗡的小蜜蜂' },
  { id: 'flower', name: '小花冠', price: 25, desc: '春天的小花冠' },
  { id: 'cape', name: '星星斗篷', price: 35, desc: '会发光的星星斗篷' }
]

export function getOutfit(id: string): Outfit {
  return OUTFITS.find((o) => o.id === id) ?? OUTFITS[0]
}

/** 默认宠物食谱（蛤蜊玉米汤），多食谱列表见 petFood.ts 的 PET_RECIPES。 */
export const RECIPE = PET_RECIPES[0]

export interface Milestone {
  level: number
  name: string
  desc: string
  xp: number
  area: string
}

export const MILESTONES: Milestone[] = [
  { level: 10, name: '海底世界', desc: '北岸找美人鱼，乘法门也在这一级打开', xp: 300, area: 'undersea' },
  { level: 20, name: '精灵王国', desc: '树屋二楼 · 需要邀请函', xp: 1200, area: 'elf' },
  { level: 30, name: '岛外世界', desc: '从西边的桥出发', xp: 3000, area: 'outside' }
]

export const UNDESEA_UNLOCK_LEVEL = 10
/** 树屋图书馆的乘法门。海底世界也是 10 级，两件事一起解锁。 */
export const LIBRARY_UNLOCK_LEVEL = 10

export interface SeaStage {
  id: string
  index: number
  name: string
  cols: number
  rows: number
  inRow: number
  outRow: number
  seed: number
  emoji: string
}

export const SEA_STAGES: SeaStage[] = [
  { id: 'coral', index: 1, name: '珊瑚花园', cols: 4, rows: 4, inRow: 1, outRow: 1, seed: 11, emoji: '🐚' },
  { id: 'shipwreck', index: 2, name: '沉船', cols: 4, rows: 4, inRow: 1, outRow: 2, seed: 29, emoji: '⛵' },
  { id: 'crystal', index: 3, name: '水晶洞', cols: 5, rows: 4, inRow: 0, outRow: 3, seed: 41, emoji: '💎' }
]

export const WHACK_TARGET = 60
/** 一局 40 秒。 */
export const WHACK_DURATION_MS = 40_000
/** 一只蘑菇停在洞口的时间，够小朋友看清再点。 */
export const WHACK_MOLE_MS = 3200
/** 上一只离开后，隔这么久再冒下一只。 */
export const WHACK_GAP_MS = 450

export const FISHING_DAILY_CASTS = 5
export const FISHING_DAILY_REWARD_LIMIT = 10
export const FISHING_COINS = 3
export const FISHING_XP = 5

export const FRISBEE_TARGET = 5
export const FRISBEE_THROWS = 6
export const FRISBEE_COINS = 5
export const FRISBEE_XP = 10

export const GATE_COINS = 10
export const GATE_XP = 10

export const ELF_UNLOCK_LEVEL = 20
export const OUTER_UNLOCK_LEVEL = 30

export const ELF_MEMORY_COINS = 10
export const ELF_MEMORY_XP = 10
export const FLIP_MATCH_COINS = 10
export const FLIP_MATCH_XP = 10
export const FLIGHT_CHESS_COINS = 10
export const FLIGHT_CHESS_XP = 10
export const PATTERN_COINS = 10
export const PATTERN_XP = 10
export const MISSING_COINS = 10
export const MISSING_XP = 10

export const PET_SKILLS = [
  { id: 'find', name: '寻宝', desc: '每 60 秒可以带着团团在附近找一找金币' },
  { id: 'pat', name: '陪伴', desc: '摸摸团团的头，心情 +5、亲密度 +1' },
  { id: 'frisbee', name: '飞盘', desc: '去草地上的飞盘乐园，和团团一起接飞盘' }
]

export const DAILY_XP_RULES = '答题 +5 · 喂食 +10 · 小游戏 +10 · 玩具 +5~10'
