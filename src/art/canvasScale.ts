export const MAX_CANVAS_AREA = 16_000_000
export const MAX_CANVAS_SIDE = 8192

/**
 * 计算画布位图相对 CSS 尺寸的像素倍率：
 * 小画布正常用高分屏 dpr（最高 2）；主岛这种 6980×4020 的大画布限制总像素与边长，
 * 避免 2 倍屏下生成 13960×8040 的巨型位图导致浏览器画布超限变空白或比例异常。
 */
export function computeCanvasPixelScale(w: number, h: number, dpr: number): number {
  const safeW = Math.max(1, w)
  const safeH = Math.max(1, h)
  const target = Math.max(0.1, Math.min(2, dpr || 1))
  return Math.min(target, Math.sqrt(MAX_CANVAS_AREA / (safeW * safeH)), MAX_CANVAS_SIDE / safeW, MAX_CANVAS_SIDE / safeH)
}
