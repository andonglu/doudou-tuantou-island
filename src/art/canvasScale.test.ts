import { describe, expect, it } from 'vitest'
import { computeCanvasPixelScale, MAX_CANVAS_AREA, MAX_CANVAS_SIDE } from './canvasScale'

describe('画布位图像素倍率限制', () => {
  it('主岛世界尺寸在 1x / 1.5x / 2x 屏幕下都不超过安全面积和边长，且横纵倍率一致不变形', () => {
    for (const dpr of [1, 1.25, 1.5, 2]) {
      const s = computeCanvasPixelScale(6980, 4020, dpr)
      const bw = Math.round(6980 * s)
      const bh = Math.round(4020 * s)
      expect(bw * bh).toBeLessThanOrEqual(MAX_CANVAS_AREA + 20000)
      expect(Math.max(bw, bh)).toBeLessThanOrEqual(MAX_CANVAS_SIDE)
      expect(Math.abs((bw / bh) - (6980 / 4020))).toBeLessThan(0.001)
      expect(s).toBeGreaterThan(0.5)
    }
  })

  it('小型弹窗画布保持完整 2 倍高清，不模糊', () => {
    expect(computeCanvasPixelScale(420, 280, 2)).toBe(2)
    expect(computeCanvasPixelScale(420, 280, 1.5)).toBe(1.5)
  })
})
