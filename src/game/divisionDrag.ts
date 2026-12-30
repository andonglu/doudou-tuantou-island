/** 分一分：拖苹果进盘子的规则。纯数据，界面只负责显示和拖放。 */

/** 苹果所在位置：-1 表示还在苹果堆里，0..groups-1 表示在第几个盘子里。 */
export type AppleSpot = number

export interface DivisionDragState {
  total: number
  groups: number
  /** 每个盘子的预设数量（平均数）。 */
  each: number
  spots: AppleSpot[]
  done: boolean
}

export type MoveOutcome = 'moved' | 'rejected-full' | 'noop' | 'locked'

export interface MoveResult {
  state: DivisionDragState
  outcome: MoveOutcome
}

export const PILE = -1

export function createDivisionDrag(total: number, groups: number): DivisionDragState {
  const safeGroups = Math.max(1, Math.floor(groups))
  const safeTotal = Math.max(0, Math.floor(total))
  return {
    total: safeTotal,
    groups: safeGroups,
    each: Math.floor(safeTotal / safeGroups),
    spots: Array.from({ length: safeTotal }, () => PILE),
    done: false
  }
}

export function plateCount(state: DivisionDragState, plate: number): number {
  return state.spots.filter((s) => s === plate).length
}

export function plateCounts(state: DivisionDragState): number[] {
  return Array.from({ length: state.groups }, (_, g) => plateCount(state, g))
}

export function pileCount(state: DivisionDragState): number {
  return plateCount(state, PILE)
}

export function isPlateFull(state: DivisionDragState, plate: number): boolean {
  return plateCount(state, plate) >= state.each
}

/** 苹果堆空了就算分完。每盘上限是平均数，所以分完时每盘必然一样多。 */
export function isAllPlaced(state: DivisionDragState): boolean {
  return state.total > 0 && pileCount(state) === 0
}

function validTarget(state: DivisionDragState, target: number): boolean {
  return Number.isInteger(target) && target >= PILE && target < state.groups
}

/**
 * 把一个苹果移到 target（-1 为苹果堆，其余为盘子编号）。
 * 目标盘子已满且苹果不在该盘里时拒绝，状态不变。
 * 盘子里的苹果可以拖回苹果堆，或拖到还没满的其他盘子。
 */
export function moveApple(state: DivisionDragState, appleId: number, target: number): MoveResult {
  if (state.done) return { state, outcome: 'locked' }
  if (!Number.isInteger(appleId) || appleId < 0 || appleId >= state.total) return { state, outcome: 'noop' }
  if (!validTarget(state, target)) return { state, outcome: 'noop' }
  const from = state.spots[appleId]
  if (from === target) return { state, outcome: 'noop' }
  if (target !== PILE && isPlateFull(state, target)) return { state, outcome: 'rejected-full' }
  const spots = state.spots.slice()
  spots[appleId] = target
  const next: DivisionDragState = { ...state, spots }
  next.done = isAllPlaced(next)
  return { state: next, outcome: 'moved' }
}

export interface DivisionSummary {
  total: number
  groups: number
  each: number
  lines: string[]
  equation: string
}

/** 全部分完后的总结：总数、盘子数、每盘个数、除法算式。 */
export function divisionSummary(state: DivisionDragState): DivisionSummary {
  const { total, groups, each } = state
  return {
    total,
    groups,
    each,
    lines: [`一共有 ${total} 个苹果`, `一共有 ${groups} 个盘子`, `每个盘子 ${each} 个`],
    equation: `${total} ÷ ${groups} = ${each}`
  }
}
