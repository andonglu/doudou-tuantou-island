import { shade, tint } from './pigment'
import { ball, cylinder, disc, type Ctx } from './clay'

function fish(ctx: Ctx, x: number, y: number, s: number, color: string, flip = false) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(flip ? -s : s, s)
  ctx.beginPath()
  ctx.moveTo(-14, 0)
  ctx.lineTo(-28, -11)
  ctx.quadraticCurveTo(-18, 0, -28, 11)
  ctx.closePath()
  ctx.fillStyle = shade(color, 0.12)
  ctx.fill()
  ball(ctx, 2, 0, 15, color, 0.7)
  ball(ctx, 8, -1, 4.5, tint(color, 0.35), 0.65)
  ctx.beginPath()
  ctx.arc(8, -2, 3.1, 0, Math.PI * 2)
  ctx.fillStyle = '#fff'
  ctx.fill()
  ctx.beginPath()
  ctx.arc(9.1, -2, 1.5, 0, Math.PI * 2)
  ctx.fillStyle = '#243044'
  ctx.fill()
  ctx.restore()
}

function bubble(ctx: Ctx, x: number, y: number, r: number) {
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(255,255,255,0.22)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'
  ctx.lineWidth = Math.max(1.2, r * 0.18)
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(x - r * 0.32, y - r * 0.32, r * 0.28, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(255,255,255,0.9)'
  ctx.fill()
}

function coral(ctx: Ctx, x: number, y: number, color: string) {
  ball(ctx, x, y, 22, color, 0.8)
  ball(ctx, x - 18, y + 8, 14, shade(color, 0.08))
  ball(ctx, x + 16, y + 6, 13, tint(color, 0.12))
  ball(ctx, x, y - 16, 12, tint(color, 0.2))
  cylinder(ctx, x - 8, y + 10, 5, 28, tint(color, 0.05))
  cylinder(ctx, x + 10, y + 12, 4, 24, color)
}

/** 海底弹窗顶上的黏土海底小景。 */
export function paintSea(ctx: Ctx, w: number, h: number) {
  const g = ctx.createLinearGradient(0, 0, 0, h)
  g.addColorStop(0, '#d8f6ff')
  g.addColorStop(0.42, '#5ec4ea')
  g.addColorStop(0.72, '#2f8ec4')
  g.addColorStop(1, '#f6d7a4')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)

  ctx.save()
  ctx.globalAlpha = 0.18
  ctx.fillStyle = '#fff8dc'
  for (const p of [0.18, 0.42, 0.7]) {
    ctx.beginPath()
    ctx.moveTo(w * p, 0)
    ctx.lineTo(w * (p + 0.04), h * 0.7)
    ctx.lineTo(w * (p - 0.03), h * 0.7)
    ctx.closePath()
    ctx.fill()
  }
  ctx.restore()

  disc(ctx, w * 0.5, h * 0.92, w * 0.55, h * 0.16, '#f8e0b0')
  coral(ctx, w * 0.12, h * 0.58, '#ff8fa8')
  coral(ctx, w * 0.88, h * 0.62, '#b98ef0')
  ball(ctx, w * 0.22, h * 0.7, h * 0.08, '#ffb35c')
  ball(ctx, w * 0.78, h * 0.68, h * 0.07, '#7fd8c8')

  ctx.strokeStyle = '#3fae52'
  ctx.lineWidth = 4
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(w * 0.3, h * 0.9)
  ctx.quadraticCurveTo(w * 0.32, h * 0.7, w * 0.28, h * 0.58)
  ctx.stroke()
  ball(ctx, w * 0.28, h * 0.56, 6, '#67c856')

  fish(ctx, w * 0.42, h * 0.38, Math.max(0.7, w / 640), '#ffd36a', false)
  fish(ctx, w * 0.62, h * 0.5, Math.max(0.6, w / 760), '#ff8fb3', true)
  fish(ctx, w * 0.5, h * 0.24, Math.max(0.5, w / 900), '#8fd4ff', false)

  bubble(ctx, w * 0.34, h * 0.3, 7)
  bubble(ctx, w * 0.37, h * 0.18, 5)
  bubble(ctx, w * 0.7, h * 0.28, 8)
  bubble(ctx, w * 0.74, h * 0.14, 4)
  bubble(ctx, w * 0.55, h * 0.42, 5)

  ball(ctx, w * 0.16, h * 0.84, 8, '#f08a62')
  ball(ctx, w * 0.16, h * 0.84, 3.2, '#fff3dc')
}
