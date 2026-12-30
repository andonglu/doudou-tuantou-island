import { shade, tint } from './pigment'
import { ball, cylinder, disc, paw, roundRect, slab, type Ctx } from './clay'

function curtain(ctx: Ctx, x: number, y: number, w: number, h: number, color: string) {
  const g = ctx.createLinearGradient(x, y, x + w, y)
  g.addColorStop(0, shade(color, 0.2))
  g.addColorStop(0.4, tint(color, 0.25))
  g.addColorStop(1, shade(color, 0.28))
  roundRect(ctx, x, y, w, h, w * 0.45)
  ctx.fillStyle = g
  ctx.fill()
  ball(ctx, x + w * 0.5, y + h, w * 0.48, color, 0.7)
}

/** 团团的家：软木地板、圆床和窗，中间留给站着的团团。 */
export function paintPetRoom(ctx: Ctx, w: number, h: number) {
  const floorY = h * 0.38
  const wall = ctx.createLinearGradient(0, 0, 0, floorY)
  wall.addColorStop(0, '#fff6ea')
  wall.addColorStop(1, '#f3c99a')
  ctx.fillStyle = wall
  ctx.fillRect(0, 0, w, floorY)

  ctx.fillStyle = 'rgba(255, 236, 206, 0.55)'
  ctx.beginPath()
  ctx.ellipse(w * 0.22, h * 0.12, w * 0.2, h * 0.1, 0, 0, Math.PI * 2)
  ctx.fill()

  const floor = ctx.createLinearGradient(0, floorY, 0, h)
  floor.addColorStop(0, '#f3c98a')
  floor.addColorStop(1, '#c98448')
  ctx.fillStyle = floor
  ctx.fillRect(0, floorY, w, h - floorY)
  ctx.strokeStyle = 'rgba(120, 70, 30, 0.22)'
  ctx.lineWidth = Math.max(1.4, h * 0.007)
  for (let i = 1; i < 7; i++) {
    const y = floorY + ((h - floorY) * i) / 7
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(w, y)
    ctx.stroke()
  }
  for (let i = 0; i <= 8; i++) {
    const bx = (w * i) / 8
    ctx.beginPath()
    ctx.moveTo(w * 0.5 + (bx - w * 0.5) * 0.08, floorY)
    ctx.lineTo(bx, h)
    ctx.stroke()
  }
  slab(ctx, 0, floorY - h * 0.035, w, h * 0.05, 0, '#e7b06a', 3)

  ctx.strokeStyle = '#e7b878'
  ctx.lineWidth = Math.max(2, h * 0.012)
  ctx.beginPath()
  ctx.moveTo(w * 0.08, h * 0.075)
  ctx.quadraticCurveTo(w * 0.5, h * 0.13, w * 0.92, h * 0.07)
  ctx.stroke()
  const flags: Array<[number, string]> = [
    [0.16, '#ff8a7a'],
    [0.28, '#ffd257'],
    [0.4, '#7fd8c8'],
    [0.52, '#8fb9ff'],
    [0.64, '#f6a6d8'],
    [0.76, '#ffb35c'],
    [0.86, '#b98ef0']
  ]
  for (const [p, c] of flags) {
    const x = w * p
    const y = h * 0.09
    ctx.beginPath()
    ctx.moveTo(x - w * 0.016, y)
    ctx.lineTo(x + w * 0.016, y)
    ctx.lineTo(x, y + h * 0.05)
    ctx.closePath()
    ctx.fillStyle = c
    ctx.fill()
  }

  const wx = w * 0.05
  const wy = h * 0.145
  const ww = w * 0.28
  const wh = h * 0.2
  slab(ctx, wx - 4, wy - 4, ww + 8, wh + 8, 10, '#fffaf2', 4)
  roundRect(ctx, wx, wy, ww, wh, 8)
  const sky = ctx.createLinearGradient(wx, wy, wx, wy + wh)
  sky.addColorStop(0, '#8fd4f5')
  sky.addColorStop(0.58, '#d8f4ff')
  sky.addColorStop(0.58, '#8ed36a')
  sky.addColorStop(1, '#5cb84c')
  ctx.fillStyle = sky
  ctx.fill()
  ball(ctx, wx + ww * 0.72, wy + wh * 0.28, wh * 0.16, '#fff6c4')
  ctx.strokeStyle = '#fffaf2'
  ctx.lineWidth = Math.max(3, w * 0.008)
  ctx.beginPath()
  ctx.moveTo(wx + ww / 2, wy + 3)
  ctx.lineTo(wx + ww / 2, wy + wh - 3)
  ctx.moveTo(wx + 3, wy + wh / 2)
  ctx.lineTo(wx + ww - 3, wy + wh / 2)
  ctx.stroke()
  curtain(ctx, wx - w * 0.012, wy, w * 0.04, wh * 0.9, '#7fd0c4')
  curtain(ctx, wx + ww - w * 0.028, wy, w * 0.04, wh * 0.9, '#7fd0c4')

  disc(ctx, w * 0.86, h * 0.16, w * 0.045, w * 0.045, '#fffaf2')
  ctx.strokeStyle = '#e07a4a'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(w * 0.86, h * 0.145)
  ctx.lineTo(w * 0.86, h * 0.175)
  ctx.moveTo(w * 0.845, h * 0.16)
  ctx.lineTo(w * 0.875, h * 0.16)
  ctx.stroke()
  ball(ctx, w * 0.86, h * 0.16, w * 0.012, '#e07a4a')

  const potX = w * 0.9
  const potY = h * 0.34
  cylinder(ctx, potX, potY, w * 0.032, h * 0.09, '#f08a62')
  ball(ctx, potX, potY - h * 0.03, w * 0.038, '#5cbf58')
  ball(ctx, potX - w * 0.028, potY, w * 0.028, '#3fae52')
  ball(ctx, potX + w * 0.026, potY + h * 0.008, w * 0.024, '#7ed36a')

  disc(ctx, w * 0.46, h * 0.78, w * 0.2, h * 0.12, '#ffe58a')
  disc(ctx, w * 0.46, h * 0.78, w * 0.12, h * 0.07, '#fff6c8')
  paw(ctx, w * 0.46, h * 0.74, Math.min(w, h) * 0.045, '#f0b44a')

  const bedX = w * 0.78
  const bedY = h * 0.62
  slab(ctx, bedX - w * 0.12, bedY - h * 0.02, w * 0.26, h * 0.16, 16, '#f27b86', 6)
  disc(ctx, bedX, bedY + h * 0.02, w * 0.09, h * 0.055, '#ffe7c2')
  ball(ctx, bedX + w * 0.04, bedY, Math.min(w, h) * 0.04, '#fffaf0')
  paw(ctx, bedX + w * 0.05, bedY + h * 0.02, Math.min(w, h) * 0.018, '#f0b44a')

  cylinder(ctx, w * 0.12, h * 0.72, w * 0.028, h * 0.07, '#f2d2a4')
  disc(ctx, w * 0.12, h * 0.72, w * 0.034, h * 0.02, '#fff6e4')
  ball(ctx, w * 0.11, h * 0.7, w * 0.01, '#e07a4a')
  cylinder(ctx, w * 0.2, h * 0.74, w * 0.026, h * 0.06, '#d7ecf5')
  disc(ctx, w * 0.2, h * 0.74, w * 0.03, h * 0.018, '#b9d8ea')
  ball(ctx, w * 0.08, h * 0.86, Math.min(16, w * 0.028), '#ff8fb3')
  ball(ctx, w * 0.14, h * 0.88, Math.min(12, w * 0.02), '#7fd8c8')
}
