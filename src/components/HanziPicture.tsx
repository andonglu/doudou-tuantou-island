import { useCallback } from 'react'
import ClayCanvas from './ClayCanvas'
import { drawHanziPicture } from '../art/hanziArt'
import type { Ctx } from '../art/clay'

export default function HanziPicture({ char }: { char: string }) {
  const paint = useCallback(
    (ctx: Ctx, w: number, h: number) => {
      drawHanziPicture(ctx, char, w, h)
    },
    [char]
  )
  return (
    <div className="hanzi-pic" aria-hidden="true">
      <ClayCanvas paint={paint} />
    </div>
  )
}
