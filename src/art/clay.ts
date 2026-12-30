import { shade, tint } from './pigment'

export type Ctx = CanvasRenderingContext2D

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** 物体脚下的软接触阴影。 */
export function shadow(ctx: Ctx, x: number, y: number, rx: number, ry: number, alpha = 0.22): void {
  ctx.save()
  ctx.filter = `blur(${Math.max(3, rx * 0.16)}px)`
  ctx.fillStyle = `rgba(48, 42, 28, ${alpha})`
  ctx.beginPath()
  ctx.ellipse(x, y, Math.max(1, rx), Math.max(1, ry), 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.filter = 'none'
  ctx.restore()
}

/** 一颗有高光和暗部的黏土圆球。squash < 1 时上下压扁。 */
export function ball(ctx: Ctx, x: number, y: number, r: number, color: string, squash = 1): void {
  if (r <= 0.4) return
  const rx = r
  const ry = Math.max(0.6, r * squash)
  const g = ctx.createRadialGradient(
    x - rx * 0.34,
    y - ry * 0.4,
    Math.max(0.4, r * 0.08),
    x + rx * 0.08,
    y + ry * 0.12,
    Math.max(1, Math.max(rx, ry) * 1.08)
  )
  g.addColorStop(0, tint(color, 0.72))
  g.addColorStop(0.2, tint(color, 0.26))
  g.addColorStop(0.52, color)
  g.addColorStop(0.8, shade(color, 0.22))
  g.addColorStop(1, shade(color, 0.38))
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
  ctx.fill()
  if (r > 3.6) {
    ctx.fillStyle = 'rgba(255,255,255,0.28)'
    ctx.beginPath()
    ctx.ellipse(x - rx * 0.32, y - ry * 0.36, rx * 0.26, ry * 0.15, -0.65, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = 'rgba(255,255,255,0.12)'
    ctx.beginPath()
    ctx.ellipse(x - rx * 0.08, y - ry * 0.12, rx * 0.11, ry * 0.065, -0.4, 0, Math.PI * 2)
    ctx.fill()
  }
}

/** 躺在地面上的圆饼，适合石头、水面和飞盘。 */
export function disc(ctx: Ctx, x: number, y: number, rx: number, ry: number, color: string): void {
  const g = ctx.createRadialGradient(x - rx * 0.15, y - ry * 0.45, rx * 0.05, x, y + ry * 0.1, Math.max(rx, ry))
  g.addColorStop(0, tint(color, 0.42))
  g.addColorStop(0.55, color)
  g.addColorStop(1, shade(color, 0.32))
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = shade(color, 0.16)
  ctx.lineWidth = Math.max(1.2, rx * 0.035)
  ctx.stroke()
  ctx.strokeStyle = 'rgba(255,255,255,0.3)'
  ctx.lineWidth = Math.max(1, rx * 0.025)
  ctx.beginPath()
  ctx.ellipse(x - rx * 0.05, y - ry * 0.2, rx * 0.62, ry * 0.38, 0, Math.PI * 1.05, Math.PI * 1.9)
  ctx.stroke()
}

/**
 * 竖直黏土圆柱。(x, y) 是顶面圆心，h 是柱身高度，rx 是半径。
 */
export function cylinder(ctx: Ctx, x: number, y: number, rx: number, h: number, color: string): void {
  const ry = Math.max(2, rx * 0.42)
  const g = ctx.createLinearGradient(x - rx, y, x + rx, y)
  g.addColorStop(0, shade(color, 0.38))
  g.addColorStop(0.32, tint(color, 0.32))
  g.addColorStop(0.58, color)
  g.addColorStop(1, shade(color, 0.46))
  ctx.fillStyle = g
  ctx.fillRect(x - rx, y, rx * 2, h)
  ctx.beginPath()
  ctx.ellipse(x, y + h, rx, ry, 0, 0, Math.PI * 2)
  ctx.fillStyle = shade(color, 0.22)
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
  const top = ctx.createRadialGradient(x - rx * 0.35, y - ry * 0.4, 0.5, x, y, rx)
  top.addColorStop(0, tint(color, 0.5))
  top.addColorStop(1, color)
  ctx.fillStyle = top
  ctx.fill()
}

export function roundRect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number): void {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2))
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}

/** 有厚度的圆角黏土板，右下能看到暗面。 */
export function slab(ctx: Ctx, x: number, y: number, w: number, h: number, r: number, color: string, depth = 12): void {
  if (w < 2 || h < 2) return
  roundRect(ctx, x + depth * 0.55, y + depth * 0.42, w, h, r)
  ctx.fillStyle = shade(color, 0.38)
  ctx.fill()
  roundRect(ctx, x + depth * 0.15, y + depth * 0.55, w, h, r)
  ctx.fillStyle = shade(color, 0.22)
  ctx.fill()
  roundRect(ctx, x, y, w, h, r)
  const g = ctx.createLinearGradient(x, y, x + w * 0.2, y + h)
  g.addColorStop(0, tint(color, 0.34))
  g.addColorStop(0.45, color)
  g.addColorStop(1, shade(color, 0.16))
  ctx.fillStyle = g
  ctx.fill()
  ctx.save()
  roundRect(ctx, x, y, w, h, r)
  ctx.clip()
  const sheen = ctx.createLinearGradient(x, y, x + w * 0.85, y + h)
  sheen.addColorStop(0, 'rgba(255,255,255,0.4)')
  sheen.addColorStop(0.42, 'rgba(255,255,255,0)')
  ctx.fillStyle = sheen
  ctx.fillRect(x, y, w, h)
  ctx.restore()
}

function roofOutline(ctx: Ctx, x: number, y: number, w: number, h: number): void {
  ctx.beginPath()
  ctx.moveTo(x + w * 0.06, y + h * 0.78)
  ctx.quadraticCurveTo(x + w * 0.0, y + h * 0.22, x + w * 0.5, y + h * 0.02)
  ctx.quadraticCurveTo(x + w, y + h * 0.22, x + w * 0.94, y + h * 0.78)
  ctx.quadraticCurveTo(x + w * 0.5, y + h * 1.08, x + w * 0.06, y + h * 0.78)
  ctx.closePath()
}

/** 胖乎乎的圆屋顶。 */
export function roof(ctx: Ctx, x: number, y: number, w: number, h: number, color: string): void {
  ctx.save()
  ctx.translate(7, 6)
  roofOutline(ctx, x, y, w, h)
  ctx.fillStyle = shade(color, 0.36)
  ctx.fill()
  ctx.restore()
  roofOutline(ctx, x, y, w, h)
  const g = ctx.createLinearGradient(x, y, x + w * 0.15, y + h)
  g.addColorStop(0, tint(color, 0.42))
  g.addColorStop(0.46, color)
  g.addColorStop(1, shade(color, 0.26))
  ctx.fillStyle = g
  ctx.fill()
  ctx.save()
  roofOutline(ctx, x, y, w, h)
  ctx.clip()
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'
  ctx.lineWidth = Math.max(3, w * 0.025)
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(x + w * 0.22, y + h * 0.58)
  ctx.quadraticCurveTo(x + w * 0.38, y + h * 0.16, x + w * 0.58, y + h * 0.26)
  ctx.stroke()
  ctx.restore()
}

/** 圆拱门。 */
export function archDoor(ctx: Ctx, x: number, y: number, w: number, h: number, color: string): void {
  const draw = () => {
    const rad = w / 2
    ctx.beginPath()
    ctx.moveTo(x, y + h)
    ctx.lineTo(x, y + rad)
    ctx.arc(x + rad, y + rad, rad, Math.PI, 0)
    ctx.lineTo(x + w, y + h)
    ctx.closePath()
  }
  draw()
  const g = ctx.createLinearGradient(x, y, x + w, y + h)
  g.addColorStop(0, tint(color, 0.34))
  g.addColorStop(0.5, color)
  g.addColorStop(1, shade(color, 0.32))
  ctx.fillStyle = g
  ctx.fill()
  ctx.save()
  draw()
  ctx.clip()
  ctx.fillStyle = 'rgba(40, 24, 16, 0.16)'
  ctx.fillRect(x, y + h * 0.58, w, h * 0.45)
  ctx.fillStyle = 'rgba(255,255,255,0.22)'
  ctx.beginPath()
  ctx.ellipse(x + w * 0.32, y + h * 0.28, w * 0.16, h * 0.12, -0.6, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

/** 按 SVG 路径填一块有厚度的黏土。x,y,w,h 用来放渐变。 */
export function paintPath(ctx: Ctx, d: string, color: string, x: number, y: number, w: number, h: number): void {
  const p = new Path2D(d)
  ctx.save()
  ctx.translate(5, 5)
  ctx.fillStyle = shade(color, 0.34)
  ctx.fill(p)
  ctx.restore()
  const g = ctx.createLinearGradient(x, y, x + w * 0.2, y + h)
  g.addColorStop(0, tint(color, 0.4))
  g.addColorStop(0.45, color)
  g.addColorStop(1, shade(color, 0.28))
  ctx.fillStyle = g
  ctx.fill(p)
}

/** 沙土或发光小路。d 是 SVG 路径。 */
export function clayRoad(ctx: Ctx, d: string, width: number, edge = '#e4c48c', fill = '#f7e6b8'): void {
  const p = new Path2D(d)
  ctx.save()
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.strokeStyle = 'rgba(80, 54, 24, 0.16)'
  ctx.lineWidth = width + 16
  ctx.stroke(p)
  ctx.strokeStyle = edge
  ctx.lineWidth = width
  ctx.stroke(p)
  ctx.strokeStyle = fill
  ctx.lineWidth = width * 0.66
  ctx.stroke(p)
  ctx.strokeStyle = 'rgba(255,255,255,0.42)'
  ctx.lineWidth = Math.max(2, width * 0.1)
  ctx.stroke(p)
  ctx.restore()
}

export function paw(ctx: Ctx, x: number, y: number, s: number, color: string): void {
  ball(ctx, x, y + s * 0.35, s * 0.48, color, 0.86)
  ball(ctx, x - s * 0.42, y - s * 0.22, s * 0.2, color)
  ball(ctx, x + s * 0.42, y - s * 0.22, s * 0.2, color)
  ball(ctx, x - s * 0.16, y - s * 0.5, s * 0.18, color)
  ball(ctx, x + s * 0.16, y - s * 0.5, s * 0.18, color)
}

export function star(ctx: Ctx, x: number, y: number, r: number, color: string): void {
  ctx.beginPath()
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5
    const b = a + Math.PI / 5
    const ox = x + Math.cos(a) * r
    const oy = y + Math.sin(a) * r
    const ix = x + Math.cos(b) * r * 0.45
    const iy = y + Math.sin(b) * r * 0.45
    if (i === 0) ctx.moveTo(ox, oy)
    else ctx.lineTo(ox, oy)
    ctx.lineTo(ix, iy)
  }
  ctx.closePath()
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r)
  g.addColorStop(0, tint(color, 0.45))
  g.addColorStop(1, shade(color, 0.15))
  ctx.fillStyle = g
  ctx.fill()
}

/** 左上角暖光和四周轻轻压暗，让整张画有同一盏灯。 */
export function sunWash(ctx: Ctx, w: number, h: number): void {
  const g = ctx.createRadialGradient(w * 0.16, h * 0.02, 30, w * 0.55, h * 0.5, w * 0.78)
  g.addColorStop(0, 'rgba(255, 246, 214, 0.34)')
  g.addColorStop(0.42, 'rgba(255,255,255,0)')
  g.addColorStop(1, 'rgba(36, 52, 32, 0.1)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
}

export function grain(ctx: Ctx, w: number, h: number, seed: number): void {
  const rnd = mulberry32(seed)
  for (let i = 0; i < 700; i++) {
    const x = rnd() * w
    const y = rnd() * h
    const a = 0.015 + rnd() * 0.04
    ctx.fillStyle = rnd() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(70, 48, 28, ${a * 0.7})`
    ctx.fillRect(x, y, 1.6, 1.6)
  }
}
