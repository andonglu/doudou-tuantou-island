import type { ActivityId, DayStats, SkillId, SkillStat, StatsState } from './types'
import { dailyKey } from './economy'

export const SKILL_IDS: SkillId[] = ['add', 'sub', 'mul', 'div', 'time', 'money', 'count', 'pattern', 'missing', 'hanzi', 'pinyin', 'letter']
export const SKILL_LABELS: Record<SkillId, string> = {
  add: '加法',
  sub: '减法',
  mul: '乘法',
  div: '除法',
  time: '认识时间',
  money: '人民币',
  count: '数数',
  pattern: '找规律',
  missing: '算式补缺',
  hanzi: '认字',
  pinyin: '拼音',
  letter: '字母'
}

export const ACTIVITY_IDS: ActivityId[] = [
  'chest',
  'whack',
  'fishing',
  'frisbee',
  'library',
  'undersea',
  'memory',
  'pattern',
  'map',
  'missing',
  'count',
  'division',
  'time',
  'money',
  'story',
  'garden',
  'match',
  'hanzi',
  'pinyin',
  'letter',
  'boat',
  'flip',
  'flight',
  'nutrition'
]
export const ACTIVITY_LABELS: Record<ActivityId, string> = {
  chest: '金币宝箱',
  whack: '敲蘑菇',
  fishing: '码头钓鱼',
  frisbee: '团团飞盘',
  library: '树屋图书馆',
  undersea: '海底解谜',
  memory: '星光记忆',
  pattern: '找规律',
  map: '航海指令',
  missing: '算式宝箱',
  count: '数一数',
  division: '分一分',
  time: '认时间',
  money: '认人民币',
  story: '小岛故事',
  garden: '种菜',
  match: '消消乐',
  hanzi: '识字岛',
  pinyin: '拼音岛',
  letter: '英语岛',
  boat: '坐船',
  flip: '翻牌配对',
  flight: '飞行棋',
  nutrition: '营养王国'
}
export const ACTIVITY_ICONS: Record<ActivityId, string> = {
  chest: '🎁',
  whack: '🍄',
  fishing: '🎣',
  frisbee: '🥏',
  library: '📚',
  undersea: '🌊',
  memory: '✨',
  pattern: '🔢',
  map: '🧭',
  missing: '🧮',
  count: '🔢',
  division: '➗',
  time: '🕐',
  money: '🪙',
  story: '💬',
  garden: '🥕',
  match: '🍎',
  hanzi: '📖',
  pinyin: '🔤',
  letter: '🅰️',
  boat: '⛵',
  flip: '🃏',
  flight: '🎲',
  nutrition: '🍎'
}

export const MAX_STAT_DAYS = 14

export function emptyDayStats(): DayStats {
  const skills = {} as Record<SkillId, SkillStat>
  for (const id of SKILL_IDS) skills[id] = { attempts: 0, wrong: 0 }
  return { attempts: 0, correct: 0, skills, plays: {} }
}

function normalizeDayStats(day: DayStats): DayStats {
  const base = emptyDayStats()
  const skills = { ...base.skills }
  for (const id of SKILL_IDS) {
    const v = day.skills ? day.skills[id] : undefined
    if (v) skills[id] = { attempts: v.attempts ?? 0, wrong: v.wrong ?? 0 }
  }
  return {
    attempts: day.attempts ?? 0,
    correct: day.correct ?? 0,
    skills,
    plays: { ...(day.plays ?? {}) }
  }
}

function pruneDays(days: Record<string, DayStats>): Record<string, DayStats> {
  const keys = Object.keys(days).sort()
  while (keys.length > MAX_STAT_DAYS) {
    const oldest = keys.shift()
    if (oldest) delete days[oldest]
  }
  return days
}

export function recordAnswerInStats(stats: StatsState, date: string, skill: SkillId, firstTryCorrect: boolean): StatsState {
  const day = stats.days[date] ? normalizeDayStats(stats.days[date]) : emptyDayStats()
  const cur = day.skills[skill]
  day.attempts += 1
  if (firstTryCorrect) day.correct += 1
  day.skills[skill] = { attempts: cur.attempts + 1, wrong: cur.wrong + (firstTryCorrect ? 0 : 1) }
  const days = pruneDays({ ...stats.days, [date]: day })
  return { days }
}

export function recordPlayInStats(stats: StatsState, date: string, activity: ActivityId): StatsState {
  const day = stats.days[date] ? normalizeDayStats(stats.days[date]) : emptyDayStats()
  day.plays[activity] = (day.plays[activity] ?? 0) + 1
  const days = pruneDays({ ...stats.days, [date]: day })
  return { days }
}

export function lastNDates(now: number, n: number): string[] {
  const d = new Date(now)
  const out: string[] = []
  for (let i = n - 1; i >= 0; i--) {
    const dt = new Date(d.getFullYear(), d.getMonth(), d.getDate() - i, 12, 0, 0)
    out.push(dailyKey(dt.getTime()))
  }
  return out
}

export interface SkillSummary {
  skill: SkillId
  attempts: number
  wrong: number
  accuracy: number
}

export interface WeekSummary {
  dates: string[]
  days: DayStats[]
  attempts: number
  correct: number
  accuracy: number | null
  skills: SkillSummary[]
  plays: Partial<Record<ActivityId, number>>
}

export function summarizeWeek(stats: StatsState, now: number, n = 7): WeekSummary {
  const dates = lastNDates(now, n)
  const days = dates.map((d) => (stats.days[d] ? normalizeDayStats(stats.days[d]) : emptyDayStats()))
  let attempts = 0
  let correct = 0
  const skillAcc: Partial<Record<SkillId, { attempts: number; wrong: number }>> = {}
  const plays: Partial<Record<ActivityId, number>> = {}
  for (const day of days) {
    attempts += day.attempts
    correct += day.correct
    for (const sk of SKILL_IDS) {
      const v = day.skills[sk]
      if (!v || v.attempts === 0) continue
      let acc = skillAcc[sk]
      if (!acc) {
        acc = { attempts: 0, wrong: 0 }
        skillAcc[sk] = acc
      }
      acc.attempts += v.attempts
      acc.wrong += v.wrong
    }
    for (const ac of Object.keys(day.plays) as ActivityId[]) {
      const c = day.plays[ac] ?? 0
      if (c > 0) plays[ac] = (plays[ac] ?? 0) + c
    }
  }
  const skills: SkillSummary[] = (Object.keys(skillAcc) as SkillId[])
    .map((sk) => {
      const v = skillAcc[sk] as { attempts: number; wrong: number }
      return {
        skill: sk,
        attempts: v.attempts,
        wrong: v.wrong,
        accuracy: v.attempts > 0 ? (v.attempts - v.wrong) / v.attempts : 1
      }
    })
    // 正确率低的排前面，方便家长看到需要加强的题型
    .sort((a, b) => a.accuracy - b.accuracy || b.attempts - a.attempts)
  return {
    dates,
    days,
    attempts,
    correct,
    accuracy: attempts > 0 ? correct / attempts : null,
    skills,
    plays
  }
}
