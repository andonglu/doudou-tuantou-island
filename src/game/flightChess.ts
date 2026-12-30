/** 飞行棋：一条从起点到终点的格子路线，扔骰子前进，停在格子上完成那一格的任务。 */

export type FlightTaskKind = 'count' | 'add' | 'sub' | 'color' | 'shape' | 'same'

export interface FlightChoice {
  id: string
  label: string
  /** 选项上显示的图形或颜色块 */
  icon?: string
  color?: string
}

export interface FlightTask {
  kind: FlightTaskKind
  /** 格子上写的任务名 */
  title: string
  icon: string
  prompt: string
  /** 数一数：要数的东西 */
  items?: string[]
  /** 认颜色：要认的颜色 */
  swatch?: string
  /** 认图形：要认的图形 */
  shape?: string
  /** 找相同：要找的图案 */
  target?: string
  choices: FlightChoice[]
  answer: string
}

export type FlightCellKind = 'start' | 'task' | 'finish'

export interface FlightCell {
  index: number
  kind: FlightCellKind
  task: FlightTask | null
}

/** ready：可以扔骰子；moving：棋子正在一步一格地走；task：停在格子上做任务；done：到终点 */
export type FlightPhase = 'ready' | 'moving' | 'task' | 'done'

export interface FlightState {
  cells: FlightCell[]
  pos: number
  phase: FlightPhase
  dice: number | null
  /** 这一次要走到的格子 */
  target: number
  rolls: number
  tasksDone: number
  /** 当前任务答错的次数 */
  wrongTries: number
}

/** 起点 0，终点 15，中间 14 个任务格 */
export const FLIGHT_FINISH = 15
export const FLIGHT_STEP_MS = 320
export const FLIGHT_ROLL_MS = 650

export const TASK_TITLES: Record<FlightTaskKind, { title: string; icon: string }> = {
  count: { title: '数一数', icon: '🔢' },
  add: { title: '加法', icon: '➕' },
  sub: { title: '减法', icon: '➖' },
  color: { title: '认颜色', icon: '🎨' },
  shape: { title: '认图形', icon: '🔷' },
  same: { title: '找相同', icon: '👀' }
}

/** 每个任务格固定一种任务，按顺序轮流出现 */
const KIND_ORDER: FlightTaskKind[] = ['count', 'color', 'add', 'shape', 'same', 'sub']

export function taskKindForCell(index: number): FlightTaskKind | null {
  if (index <= 0 || index >= FLIGHT_FINISH) return null
  return KIND_ORDER[(index - 1) % KIND_ORDER.length]
}

const COUNT_ITEMS = ['🍎', '🍓', '⭐', '🌸', '🐟', '🍊']
const COLORS: { id: string; name: string; hex: string }[] = [
  { id: 'red', name: '红色', hex: '#ef4b4b' },
  { id: 'yellow', name: '黄色', hex: '#ffd23e' },
  { id: 'blue', name: '蓝色', hex: '#3f8ef0' },
  { id: 'green', name: '绿色', hex: '#4cbf5a' },
  { id: 'purple', name: '紫色', hex: '#9b6be0' },
  { id: 'orange', name: '橙色', hex: '#ff9a3c' }
]
const SHAPES: { id: string; name: string }[] = [
  { id: 'circle', name: '圆形' },
  { id: 'square', name: '正方形' },
  { id: 'triangle', name: '三角形' },
  { id: 'star', name: '星形' },
  { id: 'heart', name: '爱心' }
]
const SAME_ICONS = ['🐶', '🐱', '🐰', '🐻', '🐸', '🐵', '🦊', '🐼']

function randInt(rng: () => number, min: number, max: number): number {
  const r = Math.min(0.999999, Math.max(0, rng()))
  return min + Math.floor(r * (max - min + 1))
}

function shuffle<T>(list: T[], rng: () => number): T[] {
  const arr = [...list]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = randInt(rng, 0, i)
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

function pick<T>(list: T[], rng: () => number): T {
  return list[randInt(rng, 0, list.length - 1)]
}

function numberChoices(answer: number, rng: () => number, min = 0): FlightChoice[] {
  const set = new Set<number>([answer])
  let guard = 0
  while (set.size < 3 && guard++ < 50) {
    const delta = pick([-2, -1, 1, 2], rng)
    const v = answer + delta
    if (v >= min) set.add(v)
  }
  let extra = answer + 3
  while (set.size < 3) set.add(extra++)
  return shuffle([...set], rng).map((n) => ({ id: String(n), label: String(n) }))
}

export function makeTask(kind: FlightTaskKind, rng: () => number = Math.random): FlightTask {
  const meta = TASK_TITLES[kind]
  if (kind === 'count') {
    const n = randInt(rng, 2, 8)
    const icon = pick(COUNT_ITEMS, rng)
    return {
      kind,
      ...meta,
      prompt: '数一数，一共有几个？',
      items: Array.from({ length: n }, () => icon),
      choices: numberChoices(n, rng, 1),
      answer: String(n)
    }
  }
  if (kind === 'add') {
    const a = randInt(rng, 1, 6)
    const b = randInt(rng, 1, Math.min(6, 10 - a))
    return {
      kind,
      ...meta,
      prompt: a + ' + ' + b + ' = ?',
      choices: numberChoices(a + b, rng, 0),
      answer: String(a + b)
    }
  }
  if (kind === 'sub') {
    const a = randInt(rng, 3, 10)
    const b = randInt(rng, 1, a - 1)
    return {
      kind,
      ...meta,
      prompt: a + ' − ' + b + ' = ?',
      choices: numberChoices(a - b, rng, 0),
      answer: String(a - b)
    }
  }
  if (kind === 'color') {
    const c = pick(COLORS, rng)
    const others = shuffle(COLORS.filter((x) => x.id !== c.id), rng).slice(0, 2)
    return {
      kind,
      ...meta,
      prompt: '这是什么颜色？',
      swatch: c.hex,
      choices: shuffle([c, ...others], rng).map((x) => ({ id: x.id, label: x.name, color: x.hex })),
      answer: c.id
    }
  }
  if (kind === 'shape') {
    const s = pick(SHAPES, rng)
    const others = shuffle(SHAPES.filter((x) => x.id !== s.id), rng).slice(0, 2)
    return {
      kind,
      ...meta,
      prompt: '这是什么图形？',
      shape: s.id,
      choices: shuffle([s, ...others], rng).map((x) => ({ id: x.id, label: x.name })),
      answer: s.id
    }
  }
  const icons = shuffle(SAME_ICONS, rng)
  const target = icons[0]
  const options = shuffle(icons.slice(0, 3), rng)
  return {
    kind,
    ...meta,
    prompt: '哪一个和它一样？',
    target,
    choices: options.map((x) => ({ id: x, label: x, icon: x })),
    answer: target
  }
}

export function makeCells(rng: () => number = Math.random): FlightCell[] {
  const cells: FlightCell[] = []
  for (let i = 0; i <= FLIGHT_FINISH; i++) {
    const kind = taskKindForCell(i)
    cells.push({
      index: i,
      kind: i === 0 ? 'start' : i === FLIGHT_FINISH ? 'finish' : 'task',
      task: kind ? makeTask(kind, rng) : null
    })
  }
  return cells
}

export function newFlightGame(rng: () => number = Math.random): FlightState {
  return {
    cells: makeCells(rng),
    pos: 0,
    phase: 'ready',
    dice: null,
    target: 0,
    rolls: 0,
    tasksDone: 0,
    wrongTries: 0
  }
}

/** 骰子：1 到 6 */
export function rollDice(rng: () => number = Math.random): number {
  return randInt(rng, 1, 6)
}

export function canRoll(state: FlightState): boolean {
  return state.phase === 'ready'
}

/** 扔出 dice 点。只有在可以扔的时候才前进；超过终点就停在终点。 */
export function applyRoll(state: FlightState, dice: number): FlightState {
  if (!canRoll(state)) return state
  if (!Number.isInteger(dice) || dice < 1 || dice > 6) return state
  const target = Math.min(FLIGHT_FINISH, state.pos + dice)
  return { ...state, dice, target, phase: 'moving', rolls: state.rolls + 1 }
}

/** 棋子向前走一格（动画每一步调用一次） */
export function stepForward(state: FlightState): FlightState {
  if (state.phase !== 'moving') return state
  if (state.pos >= state.target) return state
  return { ...state, pos: state.pos + 1 }
}

/** 棋子走完了：到终点就结束，否则开始做这一格的任务 */
export function arrive(state: FlightState): FlightState {
  if (state.phase !== 'moving') return state
  if (state.pos !== state.target) return state
  if (state.pos >= FLIGHT_FINISH) return { ...state, phase: 'done' }
  return { ...state, phase: 'task', wrongTries: 0 }
}

/** 当前格子的任务 */
export function currentTask(state: FlightState): FlightTask | null {
  if (state.phase !== 'task') return null
  return state.cells[state.pos]?.task ?? null
}

export type AnswerOutcome = 'ignored' | 'correct' | 'wrong'

export function answerTask(state: FlightState, choiceId: string): { state: FlightState; outcome: AnswerOutcome } {
  const task = currentTask(state)
  if (!task) return { state, outcome: 'ignored' }
  if (choiceId === task.answer) {
    return { state: { ...state, phase: 'ready', tasksDone: state.tasksDone + 1 }, outcome: 'correct' }
  }
  return { state: { ...state, wrongTries: state.wrongTries + 1 }, outcome: 'wrong' }
}

export function isFinished(state: FlightState): boolean {
  return state.phase === 'done'
}

/** 地图节点的位置（百分比）。路线从左下的起点出发，弯弯曲曲经过小路、小桥，到右上的终点。 */
export const FLIGHT_LAYOUT: { x: number; y: number }[] = [
  { x: 9, y: 84 },
  { x: 23, y: 76 },
  { x: 37, y: 83 },
  { x: 51, y: 75 },
  { x: 65, y: 82 },
  { x: 80, y: 74 },
  { x: 90, y: 60 },
  { x: 78, y: 50 },
  { x: 63, y: 55 },
  { x: 48, y: 48 },
  { x: 33, y: 54 },
  { x: 18, y: 46 },
  { x: 11, y: 31 },
  { x: 25, y: 21 },
  { x: 41, y: 27 },
  { x: 57, y: 16 }
]

export interface FlightPoint {
  x: number
  y: number
}

/**
 * 两个节点之间的小路：用一段二次曲线，往路线前进方向的侧面弯一点，
 * 相邻两段弯向相反，看起来像地图上弯弯曲曲的路。坐标与 FLIGHT_LAYOUT 相同（百分比）。
 */
export function segmentControl(i: number): FlightPoint {
  const a = FLIGHT_LAYOUT[i]
  const b = FLIGHT_LAYOUT[i + 1]
  const mx = (a.x + b.x) / 2
  const my = (a.y + b.y) / 2
  const dx = b.x - a.x
  const dy = b.y - a.y
  const len = Math.hypot(dx, dy) || 1
  const bend = (i % 2 === 0 ? 1 : -1) * Math.min(4.5, len * 0.22)
  return { x: mx + (-dy / len) * bend, y: my + (dx / len) * bend }
}

/** 第 i 段小路（从节点 i 到 i+1）上，t 从 0 到 1 的位置 */
export function pointOnSegment(i: number, t: number): FlightPoint {
  const a = FLIGHT_LAYOUT[i]
  const b = FLIGHT_LAYOUT[i + 1]
  const c = segmentControl(i)
  const u = 1 - t
  return {
    x: u * u * a.x + 2 * u * t * c.x + t * t * b.x,
    y: u * u * a.y + 2 * u * t * c.y + t * t * b.y
  }
}

/** 整条小路的 SVG path（百分比坐标） */
export function flightRoadPath(): string {
  let d = 'M ' + FLIGHT_LAYOUT[0].x + ' ' + FLIGHT_LAYOUT[0].y
  for (let i = 0; i < FLIGHT_LAYOUT.length - 1; i++) {
    const c = segmentControl(i)
    const b = FLIGHT_LAYOUT[i + 1]
    d += ' Q ' + c.x.toFixed(2) + ' ' + c.y.toFixed(2) + ' ' + b.x + ' ' + b.y
  }
  return d
}
