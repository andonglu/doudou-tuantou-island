import { P } from './palette'
import { ball, cylinder, disc, shadow, type Ctx } from './clay'
import { shade, tint } from './pigment'

export type BoatPart = 'all' | 'back' | 'front'

/** 甲板中心是乘客落脚的位置。back 画船身和帆，front 画靠近镜头的船舷。 */
export function drawClayBoat(ctx: Ctx, x: number, y: number, scale = 1, part: BoatPart = 'all'): void {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scale, scale)
  if (part !== 'front') drawHull(ctx)
  if (part !== 'back') drawNearSide(ctx)
  ctx.restore()
}

function hullPath(ctx: Ctx): void {
  ctx.beginPath()
  ctx.moveTo(-168, -6)
  ctx.bezierCurveTo(-188, 28, -158, 66, -92, 78)
  ctx.bezierCurveTo(0, 96, 96, 86, 146, 54)
  ctx.bezierCurveTo(182, 32, 188, 2, 162, -40)
  ctx.bezierCurveTo(142, -16, 78, -26, 16, -24)
  ctx.lineTo(-148, -18)
  ctx.bezierCurveTo(-166, -16, -174, -10, -168, -6)
  ctx.closePath()
}

function drawHull(ctx: Ctx): void {
  shadow(ctx, 8, 86, 150, 18, 0.2)
  ctx.save()
  ctx.translate(0, 12)
  hullPath(ctx)
  ctx.fillStyle = P('#6a4328')
  ctx.fill()
  ctx.restore()

  hullPath(ctx)
  const hull = ctx.createLinearGradient(-40, -40, 40, 90)
  hull.addColorStop(0, P('#fff6e4'))
  hull.addColorStop(0.42, P('#f0d3a4'))
  hull.addColorStop(0.72, P('#e2b56e'))
  hull.addColorStop(1, P('#c48955'))
  ctx.fillStyle = hull
  ctx.fill()

  ctx.save()
  hullPath(ctx)
  ctx.clip()
  ctx.fillStyle = P('#e8453c')
  ctx.fillRect(-180, 6, 360, 14)
  ctx.fillStyle = 'rgba(255,255,255,0.35)'
  ctx.fillRect(-180, 4, 360, 3)
  ctx.restore()

  disc(ctx, 4, 0, 108, 20, P('#f7e2b4'))
  disc(ctx, 118, 14, 13, 13, P('#7ec8e8'))
  disc(ctx, 78, 22, 9, 9, P('#c9ecff'))
  ball(ctx, 156, -24, 11, P('#ef4b42'))

  ctx.save()
  ctx.fillStyle = shade(P('#fff6ea'), 0.08)
  roundCabin(ctx, -70, -78, 148, 64, 16)
  ctx.fill()
  const wall = ctx.createLinearGradient(-70, -78, 40, -8)
  wall.addColorStop(0, P('#fffaf2'))
  wall.addColorStop(1, P('#f3ddb8'))
  ctx.fillStyle = wall
  roundCabin(ctx, -70, -78, 148, 64, 16)
  ctx.fill()
  ctx.restore()
  disc(ctx, -46, -52, 14, 14, P('#9adff6'))
  disc(ctx, -46, -52, 6, 6, P('#fffaf0'))

  cylinder(ctx, -122, -136, 5, 130, P('#a56b3c'))
  ctx.beginPath()
  ctx.moveTo(-114, -128)
  ctx.lineTo(-186, -104)
  ctx.quadraticCurveTo(-204, -56, -176, -8)
  ctx.lineTo(-112, -2)
  ctx.closePath()
  const sail = ctx.createLinearGradient(-190, -120, -110, -10)
  sail.addColorStop(0, P('#fffaf2'))
  sail.addColorStop(0.55, P('#fff1d4'))
  sail.addColorStop(1, shade(P('#f0d7a8'), 0.08))
  ctx.fillStyle = sail
  ctx.fill()
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(-148, -108)
  ctx.quadraticCurveTo(-168, -62, -156, -24)
  ctx.stroke()
  ctx.strokeStyle = P('#e07a4a')
  ctx.lineWidth = 8
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(-154, -100)
  ctx.quadraticCurveTo(-172, -58, -160, -26)
  ctx.stroke()
  ctx.strokeStyle = P('#a56b3c')
  ctx.lineWidth = 7
  ctx.beginPath()
  ctx.moveTo(-116, -4)
  ctx.lineTo(-166, -14)
  ctx.stroke()

  ctx.beginPath()
  ctx.moveTo(-122, -136)
  ctx.lineTo(-84, -124)
  ctx.lineTo(-122, -114)
  ctx.closePath()
  ctx.fillStyle = P('#e07a4a')
  ctx.fill()
  ball(ctx, -122, -140, 5, P('#ffd257'))
}

function roundCabin(ctx: Ctx, x: number, y: number, w: number, h: number, r: number): void {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}

function drawNearSide(ctx: Ctx): void {
  ctx.beginPath()
  ctx.moveTo(-112, -22)
  ctx.quadraticCurveTo(6, -34, 120, -18)
  ctx.quadraticCurveTo(132, 2, 122, 16)
  ctx.quadraticCurveTo(6, 30, -114, 14)
  ctx.quadraticCurveTo(-130, -2, -112, -22)
  ctx.closePath()
  const side = ctx.createLinearGradient(0, -34, 0, 28)
  side.addColorStop(0, tint(P('#f0d3a4'), 0.25))
  side.addColorStop(0.4, P('#e2b56e'))
  side.addColorStop(1, shade(P('#c48955'), 0.18))
  ctx.fillStyle = side
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(-106, -16)
  ctx.quadraticCurveTo(6, -26, 114, -14)
  ctx.quadraticCurveTo(6, -6, -106, -8)
  ctx.closePath()
  ctx.fillStyle = tint(P('#fff1d4'), 0.4)
  ctx.fill()
  ctx.fillStyle = P('#e8453c')
  ctx.beginPath()
  ctx.moveTo(-108, 0)
  ctx.quadraticCurveTo(6, 10, 116, 2)
  ctx.lineTo(114, 10)
  ctx.quadraticCurveTo(6, 18, -108, 8)
  ctx.closePath()
  ctx.fill()
}
