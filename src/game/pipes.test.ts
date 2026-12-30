import { describe, expect, it } from 'vitest'
import { SEA_STAGES } from './content'
import { evaluatePipes, generatePuzzle, mulberry32, pipeOpenings, rotateCell, type PipeCell } from './pipes'

describe('水管谜题生成器', () => {
  it('每个关卡的解是正确的，初始状态不是已解状态，且把路径格子转到解即可通关', () => {
    for (const stage of SEA_STAGES) {
      for (let extra = 0; extra < 10; extra++) {
        const seed = stage.seed + extra * 97
        const puzzle = generatePuzzle({
          cols: stage.cols,
          rows: stage.rows,
          inRow: stage.inRow,
          outRow: stage.outRow,
          seed
        })
        const { cols, rows, inRow, outRow } = puzzle
        expect(puzzle.solution).toHaveLength(cols * rows)
        expect(puzzle.path[0]).toBe(inRow * cols)
        expect(puzzle.path[puzzle.path.length - 1]).toBe(outRow * cols + cols - 1)
        expect(puzzle.path.length).toBeGreaterThanOrEqual(cols + 2)
        expect(new Set(puzzle.path).size).toBe(puzzle.path.length)

        const solvedEval = evaluatePipes(puzzle.solution, cols, rows, inRow, outRow)
        expect(solvedEval.solved).toBe(true)

        const initialEval = evaluatePipes(puzzle.initial, cols, rows, inRow, outRow)
        expect(initialEval.solved).toBe(false)

        // 仅旋转路径格子到正确朝向（非路径格保持初始），必须能够通关
        const played = puzzle.initial.map((c, i) => (puzzle.path.includes(i) ? puzzle.solution[i] : c))
        expect(evaluatePipes(played, cols, rows, inRow, outRow).solved).toBe(true)
      }
    }
  })

  it('旋转 4 次回到原状态，旋转 1 次开口顺时针变化', () => {
    let cells: PipeCell[] = [{ type: 'elbow', rot: 0 }]
    expect(pipeOpenings(cells[0]).sort()).toEqual(['N', 'W'])
    cells = rotateCell(cells, 0)
    expect(pipeOpenings(cells[0]).sort()).toEqual(['E', 'N'])
    cells = rotateCell(rotateCell(rotateCell(cells, 0), 0), 0)
    expect(cells[0].rot).toBe(0)
  })

  it('相同种子生成相同谜题', () => {
    const opts = { cols: 4, rows: 4, inRow: 1, outRow: 2, seed: 29 }
    const a = generatePuzzle(opts)
    const b = generatePuzzle(opts)
    expect(a.initial).toEqual(b.initial)
    expect(a.solution).toEqual(b.solution)
    expect(a.path).toEqual(b.path)
    expect(typeof mulberry32(1)).toBe('function')
  })
})
