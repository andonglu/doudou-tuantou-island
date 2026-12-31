import { useLayoutEffect, useRef } from 'react'
import type { Ctx } from '../art/clay'
import { computeCanvasPixelScale } from '../art/canvasScale'

interface Props {
  paint: (ctx: Ctx, w: number, h: number) => void
  className?: string
}

/** 按父元素尺寸画一次黏土场景，高分屏用更高的位图。 */
export default function ClayCanvas({ paint, className }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)

  useLayoutEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    let stop = false
    const draw = () => {
      if (stop) return
      const parent = canvas.parentElement
      const w = parent?.clientWidth ?? 0
      const h = parent?.clientHeight ?? 0
      if (w < 2 || h < 2) {
        requestAnimationFrame(draw)
        return
      }
      const rawDpr = Math.min(2, window.devicePixelRatio || 1)
      const scale = computeCanvasPixelScale(w, h, rawDpr)
      const bw = Math.max(1, Math.round(w * scale))
      const bh = Math.max(1, Math.round(h * scale))
      if (canvas.width !== bw || canvas.height !== bh) {
        canvas.width = bw
        canvas.height = bh
      }
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      ctx.setTransform(bw / w, 0, 0, bh / h, 0, 0)
      ctx.clearRect(0, 0, w, h)
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      paint(ctx, w, h)
    }
    draw()
    return () => {
      stop = true
    }
  }, [paint])

  return <canvas ref={ref} className={className} aria-hidden="true" />
}
