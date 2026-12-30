import type { Difficulty, Op, Question, QuestionPace, VisualAid } from './types'

type Rng = () => number

const FRUITS = ['🍓', '🍎', '🍑', '🍊', '🫐', '🍒']

export function randInt(rng: Rng, min: number, max: number): number {
  if (max <= min) return min
  return Math.floor(rng() * (max - min + 1)) + min
}

export function shuffle<T>(list: T[], rng: Rng = Math.random): T[] {
  const arr = [...list]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

function make20(rng: Rng, pace: QuestionPace = 'normal'): { a: number; b: number; op: Op; answer: number } {
  if (pace === 'easy') {
    const op: Op = rng() < 0.6 ? '+' : '-'
    if (op === '+') {
      const a = randInt(rng, 1, 5)
      const b = randInt(rng, 1, 5)
      return { a, b, op, answer: a + b }
    }
    const a = randInt(rng, 3, 9)
    const b = randInt(rng, 1, a - 1)
    return { a, b, op, answer: a - b }
  }
  const op: Op = rng() < 0.55 ? '+' : '-'
  if (op === '+') {
    const roll = rng()
    let a: number
    let b: number
    if (roll < 0.65) {
      // 进位加法：和 11~18
      a = randInt(rng, 4, 9)
      b = randInt(rng, Math.max(2, 11 - a), 9)
    } else if (roll < 0.85) {
      // 不进位加法：和 ≤ 10
      a = randInt(rng, 1, 9)
      b = randInt(rng, 1, Math.max(1, 10 - a))
    } else {
      // 十几 + 几
      a = randInt(rng, 10, 15)
      b = randInt(rng, 1, 20 - a)
    }
    return { a, b, op, answer: a + b }
  }
  if (rng() < 0.65) {
    // 退位减法：十几 - 几
    const a = 10 + randInt(rng, 1, 8)
    const b = randInt(rng, (a % 10) + 1, 9)
    return { a, b, op, answer: a - b }
  }
  const a = randInt(rng, 5, 9)
  const b = randInt(rng, 1, a - 1)
  return { a, b, op, answer: a - b }
}

function make100(rng: Rng, pace: QuestionPace = 'normal'): { a: number; b: number; op: Op; answer: number } {
  if (pace === 'easy') {
    const op: Op = rng() < 0.55 ? '+' : '-'
    if (op === '+') {
      const a = randInt(rng, 10, 30)
      const b = randInt(rng, 1, 9)
      return { a, b, op, answer: a + b }
    }
    const a = randInt(rng, 20, 40)
    const b = randInt(rng, 1, 9)
    return { a, b, op, answer: a - b }
  }
  let op: Op = rng() < 0.5 ? '+' : '-'
  if (op === '+') {
    if (rng() < 0.65) {
      const a = randInt(rng, 12, 69)
      const aOnes = a % 10
      const bOnes = aOnes === 0 ? randInt(rng, 1, 9) : randInt(rng, 10 - aOnes, 9)
      const maxTens = Math.floor((100 - a - bOnes) / 10)
      if (maxTens >= 1) {
        const bTens = randInt(rng, 1, maxTens)
        const b = bTens * 10 + bOnes
        return { a, b, op, answer: a + b }
      }
    }
    const a = randInt(rng, 12, 78)
    const b = randInt(rng, 11, 100 - a)
    return { a, b, op, answer: a + b }
  }
  const aTens = randInt(rng, 3, 9)
  const aOnes = randInt(rng, 1, 9)
  const a = aTens * 10 + aOnes
  if (aOnes < 9 && rng() < 0.65) {
    // 退位减法
    const bOnes = randInt(rng, aOnes + 1, 9)
    const bTens = randInt(rng, 1, aTens - 1)
    const b = bTens * 10 + bOnes
    return { a, b, op, answer: a - b }
  }
  // 不退位减法
  const bTens = randInt(rng, 1, aTens - 1)
  const bOnes = randInt(rng, 0, aOnes)
  const b = bTens * 10 + bOnes
  op = '-'
  return { a, b, op, answer: a - b }
}

export function buildChoices(answer: number, op: Op, rng: Rng = Math.random): number[] {
  const offsets = op === '+' ? [1, -1, 10, -10, 2, -2, 9, -9, 20, -20] : [1, -1, 10, -10, 2, -2, 9, -9, 11, -11]
  const candidates: number[] = []
  const push = (n: number) => {
    if (n >= 0 && n !== answer && !candidates.includes(n)) candidates.push(n)
  }
  const swapped = Number(String(answer).split('').reverse().join(''))
  if (Number.isFinite(swapped)) push(swapped)
  for (const d of shuffle(offsets, rng)) {
    push(answer + d)
    if (candidates.length >= 6) break
  }
  const distractors = shuffle(candidates, rng).slice(0, 2)
  return shuffle([answer, ...distractors], rng)
}

export interface MulQuestion {
  a: number
  b: number
  answer: number
  choices: number[]
}

/** 乘法题（2~9 的乘法口诀，最多 9×9=81），用于树屋图书馆的乘法门 */
export function generateMulQuestion(rng: Rng = Math.random, fixed?: { a: number; b: number }): MulQuestion {
  const a = fixed?.a ?? randInt(rng, 2, 9)
  const b = fixed?.b ?? randInt(rng, 2, 9)
  const answer = a * b
  const candidates: number[] = []
  const push = (n: number) => {
    if (n > 0 && n !== answer && !candidates.includes(n)) candidates.push(n)
  }
  // 常见错误：把乘法算成加法、多加/少加一个数、相邻数
  push(a + b)
  push(answer + a)
  push(answer - b)
  push(answer + b)
  push(answer + 1)
  push(answer - 1)
  push(answer + 2)
  push(answer - 2)
  push(answer + 10)
  const distractors = shuffle(candidates, rng).slice(0, 2)
  return { a, b, answer, choices: shuffle([answer, ...distractors], rng) }
}

export function generateQuestion(difficulty: Difficulty, rng: Rng = Math.random, pace: QuestionPace = 'normal'): Question {
  const base = difficulty === '20' ? make20(rng, pace) : make100(rng, pace)
  let visual: VisualAid
  if (difficulty === '20') {
    visual = {
      kind: 'fruits',
      op: base.op,
      a: base.a,
      b: base.b,
      emoji: FRUITS[randInt(rng, 0, FRUITS.length - 1)]
    }
  } else {
    visual = {
      kind: 'blocks',
      op: base.op,
      aTens: Math.floor(base.a / 10),
      aOnes: base.a % 10,
      bTens: Math.floor(base.b / 10),
      bOnes: base.b % 10
    }
  }
  return {
    ...base,
    choices: buildChoices(base.answer, base.op, rng),
    difficulty,
    visual
  }
}

export interface CountQuestion {
  emoji: string
  name: string
  count: number
  choices: number[]
}

const COUNT_THINGS = [
  ['🍎', '苹果'],
  ['🐚', '贝壳'],
  ['⭐', '星星'],
  ['🐟', '小鱼']
] as const

/** 开局就能玩的数数：1 到 8 个物品，问一共有几个。 */
export function generateCountQuestion(rng: Rng = Math.random): CountQuestion {
  const [emoji, name] = COUNT_THINGS[randInt(rng, 0, COUNT_THINGS.length - 1)]
  const count = randInt(rng, 1, 8)
  const pool = [count]
  for (const delta of shuffle([1, -1, 2, -2, 3], rng)) {
    const n = count + delta
    if (n >= 1 && n <= 10 && !pool.includes(n)) pool.push(n)
    if (pool.length >= 3) break
  }
  return { emoji, name, count, choices: shuffle(pool, rng) }
}

export interface DivisionQuestion {
  total: number
  groups: number
  answer: number
  choices: number[]
}

/** 平均分：总数能被组数整除；题面先把苹果放在一起，再问每个盘子几个。 */
export function generateDivisionQuestion(rng: Rng = Math.random): DivisionQuestion {
  const groups = randInt(rng, 2, 4)
  const answer = randInt(rng, 2, 6)
  const total = groups * answer
  const pool = [answer]
  for (const n of shuffle([answer + 1, answer - 1, groups, total, answer + 2, 1], rng)) {
    if (n > 0 && n !== answer && !pool.includes(n)) pool.push(n)
    if (pool.length >= 3) break
  }
  return { total, groups, answer, choices: shuffle(pool, rng) }
}

export interface TimeQuestion {
  hour: number
  minute: 0 | 30
  choices: string[]
}

function timeLabel(hour: number, minute: number): string {
  return `${hour}:${minute === 0 ? '00' : '30'}`
}

/** 整点和半点。 */
export function generateTimeQuestion(rng: Rng = Math.random): TimeQuestion {
  const hour = randInt(rng, 1, 12)
  const minute: 0 | 30 = rng() < 0.55 ? 0 : 30
  const answer = timeLabel(hour, minute)
  const pool = [answer]
  const nextHour = hour === 12 ? 1 : hour + 1
  const prevHour = hour === 1 ? 12 : hour - 1
  for (const label of shuffle(
    [timeLabel(hour, minute === 0 ? 30 : 0), timeLabel(nextHour, minute), timeLabel(prevHour, 0), timeLabel(nextHour, 0)],
    rng
  )) {
    if (!pool.includes(label)) pool.push(label)
    if (pool.length >= 3) break
  }
  return { hour, minute, choices: shuffle(pool, rng) }
}

export interface MoneyPiece {
  yuan: number
  note: boolean
}

export interface MoneyQuestion {
  pieces: MoneyPiece[]
  answer: number
  choices: number[]
}

/** 一元硬币、五元和十元纸币，问一共几元。 */
export function generateMoneyQuestion(rng: Rng = Math.random): MoneyQuestion {
  const pieces: MoneyPiece[] = []
  const coins = randInt(rng, 1, 4)
  for (let i = 0; i < coins; i++) pieces.push({ yuan: 1, note: false })
  if (rng() < 0.7) pieces.push({ yuan: 5, note: true })
  if (rng() < 0.35) pieces.push({ yuan: 10, note: true })
  const answer = pieces.reduce((sum, piece) => sum + piece.yuan, 0)
  const pool = [answer]
  for (const n of shuffle([answer + 1, answer - 1, answer + 5, answer - 5, answer + 2], rng)) {
    if (n > 0 && n !== answer && !pool.includes(n)) pool.push(n)
    if (pool.length >= 3) break
  }
  return { pieces, answer, choices: shuffle(pool, rng) }
}
