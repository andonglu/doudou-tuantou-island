import { describe, expect, it } from 'vitest'
import {
  FLIGHT_FINISH,
  FLIGHT_LAYOUT,
  answerTask,
  applyRoll,
  arrive,
  canRoll,
  currentTask,
  isFinished,
  newFlightGame,
  rollDice,
  stepForward,
  taskKindForCell,
  type FlightState
} from './flightChess'

function seeded(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

/** 走完动画：一步一格，然后落地 */
function walk(state: FlightState): { state: FlightState; steps: number[] } {
  const steps: number[] = []
  let s = state
  while (s.phase === 'moving' && s.pos < s.target) {
    s = stepForward(s)
    steps.push(s.pos)
  }
  return { state: arrive(s), steps }
}

function solve(state: FlightState): FlightState {
  const task = currentTask(state)
  if (!task) return state
  return answerTask(state, task.answer).state
}

describe('飞行棋', () => {
  it('骰子只会是 1 到 6', () => {
    const rng = seeded(7)
    const seen = new Set<number>()
    for (let i = 0; i < 3000; i++) {
      const d = rollDice(rng)
      expect(d).toBeGreaterThanOrEqual(1)
      expect(d).toBeLessThanOrEqual(6)
      expect(Number.isInteger(d)).toBe(true)
      seen.add(d)
    }
    expect([...seen].sort()).toEqual([1, 2, 3, 4, 5, 6])
    for (let i = 0; i < 200; i++) {
      const d = rollDice()
      expect(d).toBeGreaterThanOrEqual(1)
      expect(d).toBeLessThanOrEqual(6)
    }
  })

  it('开局在起点，可以直接扔骰子', () => {
    const g = newFlightGame(seeded(1))
    expect(g.pos).toBe(0)
    expect(g.phase).toBe('ready')
    expect(canRoll(g)).toBe(true)
    expect(g.cells).toHaveLength(FLIGHT_FINISH + 1)
    expect(g.cells[0].kind).toBe('start')
    expect(g.cells[FLIGHT_FINISH].kind).toBe('finish')
    expect(FLIGHT_LAYOUT).toHaveLength(FLIGHT_FINISH + 1)
  })

  it('按点数一步一格前进', () => {
    for (let d = 1; d <= 6; d++) {
      const g = applyRoll(newFlightGame(seeded(d)), d)
      expect(g.phase).toBe('moving')
      expect(g.dice).toBe(d)
      const { state, steps } = walk(g)
      expect(steps).toEqual(Array.from({ length: d }, (_, i) => i + 1))
      expect(state.pos).toBe(d)
    }
  })

  it('不合法的点数不会移动', () => {
    const g = newFlightGame(seeded(2))
    expect(applyRoll(g, 0)).toBe(g)
    expect(applyRoll(g, 7)).toBe(g)
    expect(applyRoll(g, 2.5)).toBe(g)
  })

  it('落在哪一格，就出现那一格写的任务', () => {
    for (let d = 1; d <= 6; d++) {
      const { state } = walk(applyRoll(newFlightGame(seeded(11)), d))
      expect(state.phase).toBe('task')
      const task = currentTask(state)
      expect(task).not.toBeNull()
      expect(task).toBe(state.cells[d].task)
      expect(task!.kind).toBe(taskKindForCell(d))
      expect(task!.choices.some((c) => c.id === task!.answer)).toBe(true)
    }
    const kinds = new Set<string>()
    for (let i = 1; i < FLIGHT_FINISH; i++) kinds.add(taskKindForCell(i)!)
    expect([...kinds].sort()).toEqual(['add', 'color', 'count', 'same', 'shape', 'sub'])
  })

  it('任务没完成不能再扔骰子，完成后才能继续', () => {
    const { state } = walk(applyRoll(newFlightGame(seeded(5)), 3))
    expect(state.phase).toBe('task')
    expect(canRoll(state)).toBe(false)
    expect(applyRoll(state, 4)).toBe(state)
    const done = solve(state)
    expect(done.phase).toBe('ready')
    expect(done.pos).toBe(3)
    expect(done.tasksDone).toBe(1)
    expect(canRoll(done)).toBe(true)
    const next = walk(applyRoll(done, 2)).state
    expect(next.pos).toBe(5)
  })

  it('答错可以再试，不会卡死', () => {
    const { state } = walk(applyRoll(newFlightGame(seeded(9)), 2))
    const task = currentTask(state)!
    const wrong = task.choices.find((c) => c.id !== task.answer)!
    const r1 = answerTask(state, wrong.id)
    expect(r1.outcome).toBe('wrong')
    expect(r1.state.phase).toBe('task')
    expect(r1.state.wrongTries).toBe(1)
    const r2 = answerTask(r1.state, wrong.id)
    expect(r2.state.phase).toBe('task')
    const ok = answerTask(r2.state, task.answer)
    expect(ok.outcome).toBe('correct')
    expect(ok.state.phase).toBe('ready')
  })

  it('移动中和做任务时点骰子都不会动', () => {
    const moving = applyRoll(newFlightGame(seeded(3)), 4)
    expect(applyRoll(moving, 2)).toBe(moving)
  })

  it('走到终点算一局完成，超过终点也停在终点', () => {
    let s = newFlightGame(seeded(21))
    let guard = 0
    while (!isFinished(s) && guard++ < 100) {
      if (s.phase === 'ready') s = walk(applyRoll(s, 6)).state
      else if (s.phase === 'task') s = solve(s)
    }
    expect(isFinished(s)).toBe(true)
    expect(s.pos).toBe(FLIGHT_FINISH)
    expect(canRoll(s)).toBe(false)
    expect(applyRoll(s, 3)).toBe(s)
    expect(currentTask(s)).toBeNull()

    // 离终点 2 格，扔到 5：停在终点
    let near: FlightState = { ...newFlightGame(seeded(4)), pos: FLIGHT_FINISH - 2 }
    const w = walk(applyRoll(near, 5))
    expect(w.steps).toEqual([FLIGHT_FINISH - 1, FLIGHT_FINISH])
    expect(w.state.phase).toBe('done')
  })

  it('随机玩很多局都能走到终点', () => {
    const rng = seeded(99)
    for (let game = 0; game < 200; game++) {
      let s = newFlightGame(rng)
      let guard = 0
      while (!isFinished(s) && guard++ < 200) {
        if (s.phase === 'ready') s = walk(applyRoll(s, rollDice(rng))).state
        else if (s.phase === 'task') {
          const task = currentTask(s)!
          if (rng() < 0.3) s = answerTask(s, task.choices.find((c) => c.id !== task.answer)!.id).state
          s = solve(s)
        }
      }
      expect(s.pos).toBe(FLIGHT_FINISH)
      expect(isFinished(s)).toBe(true)
    }
  })

  it('再玩一次回到起点', () => {
    let s = newFlightGame(seeded(8))
    let guard = 0
    while (!isFinished(s) && guard++ < 100) {
      s = s.phase === 'ready' ? walk(applyRoll(s, 5)).state : solve(s)
    }
    expect(isFinished(s)).toBe(true)
    const again = newFlightGame(seeded(8))
    expect(again.pos).toBe(0)
    expect(again.phase).toBe('ready')
    expect(again.dice).toBeNull()
    expect(again.rolls).toBe(0)
    expect(again.tasksDone).toBe(0)
    expect(canRoll(again)).toBe(true)
  })
})
