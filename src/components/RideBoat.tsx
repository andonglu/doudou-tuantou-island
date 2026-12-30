import { useCallback } from 'react'
import ClayCanvas from './ClayCanvas'
import { drawClayBoat } from '../art/boat'
import type { Ctx } from '../art/clay'

function paintBoat(part: 'back' | 'front') {
  return (ctx: Ctx, w: number, h: number) => {
    drawClayBoat(ctx, w * 0.54, h * 0.6, Math.min(w / 400, h / 250), part)
  }
}

/** 坐船时的小船。船身在人物后面，近处船舷画在人物前面，人就坐在船舱里。 */
export default function RideBoat({ left, top }: { left: number; top: number }) {
  const back = useCallback(paintBoat('back'), [])
  const front = useCallback(paintBoat('front'), [])
  const style = { left, top }
  return (
    <>
      <div className="ride-boat ride-boat-back" style={style}>
        <ClayCanvas className="ride-boat-canvas" paint={back} />
      </div>
      <div className="ride-boat ride-boat-front" style={style}>
        <ClayCanvas className="ride-boat-canvas" paint={front} />
      </div>
    </>
  )
}
