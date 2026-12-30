import { ball, cylinder, disc, shadow, sunWash, type Ctx } from './clay'
import { drawClayBoat } from './boat'
import { shade, tint } from './pigment'

type Scene = (ctx: Ctx, w: number, h: number) => void
type Who = 'girl' | 'boy' | 'mom' | 'dad' | 'baby' | 'person'
type Arm = 'down' | 'wave' | 'point' | 'chest' | 'look' | 'hear'

function sky(ctx: Ctx, w: number, h: number, color = '#b7e7fb'): void {
  ctx.fillStyle = color
  ctx.fillRect(0, 0, w, h)
}

function ground(ctx: Ctx, w: number, h: number, color = '#7ed15f', y = 0.84): void {
  disc(ctx, w * 0.5, h * (y + 0.16), w * 0.52, h * 0.28, color)
}

function meadow(ctx: Ctx, w: number, h: number, top = '#b7e7fb', land = '#7ed15f'): void {
  sky(ctx, w, h, top)
  ground(ctx, w, h, land)
}

function sun(ctx: Ctx, x: number, y: number, r: number): void {
  ball(ctx, x, y, r * 1.25, '#ffe9a8', 1)
  ball(ctx, x, y, r, '#ffd257')
}

function cloud(ctx: Ctx, x: number, y: number, s: number): void {
  ball(ctx, x - s * 0.7, y + s * 0.12, s * 0.62, '#fffaf0')
  ball(ctx, x + s * 0.72, y + s * 0.1, s * 0.58, '#fffaf0')
  ball(ctx, x, y, s, '#fffaf0')
}

function eyes(ctx: Ctx, x: number, y: number, s: number, gap = 5): void {
  ball(ctx, x - gap * s, y, Math.max(1.4, 1.8 * s), '#3a2a22')
  ball(ctx, x + gap * s, y, Math.max(1.4, 1.8 * s), '#3a2a22')
}

function smile(ctx: Ctx, x: number, y: number, s: number, sad = false): void {
  ctx.save()
  ctx.strokeStyle = '#c45a4a'
  ctx.lineWidth = Math.max(1.5, 1.8 * s)
  ctx.lineCap = 'round'
  ctx.beginPath()
  if (sad) ctx.arc(x, y + 4 * s, 4 * s, Math.PI + 0.35, -0.35)
  else ctx.arc(x, y, 4.2 * s, 0.2, Math.PI - 0.2)
  ctx.stroke()
  ctx.restore()
}

function hairCap(ctx: Ctx, x: number, y: number, r: number, color: string): void {
  ctx.save()
  ctx.beginPath()
  ctx.rect(x - r * 1.05, y - r * 1.05, r * 2.1, r * 0.62)
  ctx.clip()
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fillStyle = color
  ctx.fill()
  ctx.restore()
}

function person(ctx: Ctx, x: number, y: number, s: number, who: Who = 'girl', arm: Arm = 'down'): void {
  const skin = '#ffd0b4'
  const hair = who === 'dad' || who === 'person' ? '#3a2a22' : who === 'boy' ? '#6b3a22' : '#8a5434'
  const body = who === 'boy' || who === 'dad' ? '#4aa3e8' : who === 'baby' ? '#ffe08a' : who === 'mom' ? '#e07a4a' : who === 'person' ? '#7ed15f' : '#ef4b42'
  const head = who === 'baby' ? 16 : 13
  shadow(ctx, x, y, 16 * s, 5 * s, 0.16)
  ball(ctx, x - 7 * s, y - 14 * s, 6 * s, skin, 1.35)
  ball(ctx, x + 7 * s, y - 14 * s, 6 * s, skin, 1.35)
  ball(ctx, x - 8 * s, y - 5 * s, 5.5 * s, who === 'baby' ? '#fff6ea' : '#ef4b42', 0.55)
  ball(ctx, x + 8 * s, y - 5 * s, 5.5 * s, who === 'baby' ? '#fff6ea' : '#ef4b42', 0.55)
  ball(ctx, x, y - 34 * s, (who === 'baby' ? 14 : 16) * s, body, 1.12)
  if (arm === 'wave') {
    ball(ctx, x - 16 * s, y - 32 * s, 5 * s, skin)
    ball(ctx, x + 14 * s, y - 52 * s, 5 * s, skin)
    ball(ctx, x + 16 * s, y - 60 * s, 4 * s, skin)
  } else if (arm === 'point') {
    ball(ctx, x - 16 * s, y - 32 * s, 5 * s, skin)
    ball(ctx, x + 24 * s, y - 36 * s, 5 * s, skin, 0.7)
    ball(ctx, x + 34 * s, y - 36 * s, 3.4 * s, skin)
  } else if (arm === 'chest') {
    ball(ctx, x - 18 * s, y - 32 * s, 5.2 * s, skin, 1.15)
    const fx = x + 1 * s
    const fy = y - 36 * s
    ctx.save()
    ctx.translate(fx, fy)
    ctx.rotate(1.15)
    cylinder(ctx, 0, 0, 5.2 * s, 22 * s, skin)
    ctx.restore()
    ball(ctx, fx, fy, 6.6 * s, skin)
  } else if (arm === 'look') {
    ball(ctx, x - 16 * s, y - 32 * s, 5 * s, skin)
    ball(ctx, x + 6 * s, y - 64 * s, 4.2 * s, skin)
  } else if (arm === 'hear') {
    ball(ctx, x - 16 * s, y - 32 * s, 5 * s, skin)
    ball(ctx, x + 16 * s, y - 58 * s, 5 * s, skin)
  } else {
    ball(ctx, x - 18 * s, y - 32 * s, 5.2 * s, skin, 1.15)
    ball(ctx, x + 18 * s, y - 32 * s, 5.2 * s, skin, 1.15)
  }
  if (who === 'mom') {
    ball(ctx, x - 14 * s, y - 48 * s, 6 * s, hair)
    ball(ctx, x + 14 * s, y - 48 * s, 6 * s, hair)
    ball(ctx, x - 16 * s, y - 38 * s, 5 * s, hair)
    ball(ctx, x + 16 * s, y - 38 * s, 5 * s, hair)
  }
  ball(ctx, x, y - 56 * s, head * s, skin)
  hairCap(ctx, x, y - 58 * s, head * s, hair)
  if (who === 'girl' || who === 'mom') {
    ball(ctx, x - head * s, y - 50 * s, 4 * s, '#ef4b42')
    ball(ctx, x + head * s, y - 50 * s, 4 * s, '#ef4b42')
  }
  eyes(ctx, x, y - 58 * s, s, who === 'baby' ? 4 : 4.4)
  ball(ctx, x - 7 * s, y - 52 * s, 2.4 * s, '#ff9aaa', 0.7)
  ball(ctx, x + 7 * s, y - 52 * s, 2.4 * s, '#ff9aaa', 0.7)
  smile(ctx, x, y - 52 * s, s * 0.9)
  if (arm === 'chest') ball(ctx, x + 2 * s, y - 38 * s, 4 * s, '#ff7f96')
}

function tree(ctx: Ctx, x: number, y: number, s = 1): void {
  cylinder(ctx, x, y - 48 * s, 7 * s, 48 * s, '#c48955')
  ball(ctx, x, y - 64 * s, 26 * s, '#3fa85a')
  ball(ctx, x - 18 * s, y - 50 * s, 16 * s, '#7ed15f')
  ball(ctx, x + 18 * s, y - 48 * s, 15 * s, '#5cbf58')
}

function flower(ctx: Ctx, x: number, y: number, s = 1, color = '#ff9ab8'): void {
  cylinder(ctx, x, y - 22 * s, 1.6 * s, 22 * s, '#3fa85a')
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2
    ball(ctx, x + Math.cos(a) * 8 * s, y - 26 * s + Math.sin(a) * 8 * s, 6 * s, color)
  }
  ball(ctx, x, y - 26 * s, 4.5 * s, '#ffd257')
}

function tuft(ctx: Ctx, x: number, y: number, s = 1): void {
  ctx.save()
  ctx.strokeStyle = '#3fa85a'
  ctx.lineWidth = 3.2 * s
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.quadraticCurveTo(x - 4 * s, y - 14 * s, x - 12 * s, y - 20 * s)
  ctx.moveTo(x, y)
  ctx.quadraticCurveTo(x, y - 16 * s, x + 1 * s, y - 26 * s)
  ctx.moveTo(x, y)
  ctx.quadraticCurveTo(x + 6 * s, y - 12 * s, x + 14 * s, y - 18 * s)
  ctx.stroke()
  ctx.restore()
}

function apple(ctx: Ctx, x: number, y: number, s = 1, color = '#ef4b42'): void {
  ball(ctx, x, y, 13 * s, color)
  cylinder(ctx, x, y - 18 * s, 1.3 * s, 7 * s, '#6b3a22')
  ball(ctx, x + 6 * s, y - 14 * s, 4 * s, '#7ed15f', 0.55)
}

function house(ctx: Ctx, x: number, y: number, s = 1): void {
  shadow(ctx, x, y, 28 * s, 8 * s, 0.16)
  ctx.fillStyle = '#fff6ea'
  roundBox(ctx, x - 30 * s, y - 46 * s, 60 * s, 46 * s, 8 * s, '#fff6ea')
  roofShape(ctx, x, y - 46 * s, 78 * s, 28 * s, '#e07a4a')
  roundBox(ctx, x - 8 * s, y - 24 * s, 16 * s, 24 * s, 8 * s, '#c48955')
  disc(ctx, x + 16 * s, y - 28 * s, 6 * s, 6 * s, '#9adff6')
}

function roundBox(ctx: Ctx, x: number, y: number, w: number, h: number, r: number, color: string): void {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2))
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
  const g = ctx.createLinearGradient(x, y, x, y + h)
  g.addColorStop(0, tint(color, 0.28))
  g.addColorStop(1, shade(color, 0.12))
  ctx.fillStyle = g
  ctx.fill()
}

function roofShape(ctx: Ctx, x: number, y: number, w: number, h: number, color: string): void {
  ctx.beginPath()
  ctx.moveTo(x - w * 0.5, y + 4)
  ctx.quadraticCurveTo(x, y - h, x + w * 0.5, y + 4)
  ctx.closePath()
  const g = ctx.createLinearGradient(x, y - h, x, y + 4)
  g.addColorStop(0, tint(color, 0.3))
  g.addColorStop(1, shade(color, 0.18))
  ctx.fillStyle = g
  ctx.fill()
}

function heart(ctx: Ctx, x: number, y: number, s: number, color = '#ff7f96'): void {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(s, s)
  ctx.beginPath()
  ctx.moveTo(0, 10)
  ctx.bezierCurveTo(-26, -6, -16, -26, 0, -12)
  ctx.bezierCurveTo(16, -26, 26, -6, 0, 10)
  ctx.closePath()
  const g = ctx.createRadialGradient(-6, -8, 2, 0, 0, 26)
  g.addColorStop(0, tint(color, 0.5))
  g.addColorStop(1, shade(color, 0.18))
  ctx.fillStyle = g
  ctx.fill()
  ctx.restore()
}

function arrow(ctx: Ctx, x: number, y: number, dir: 'up' | 'down' | 'left' | 'right'): void {
  ctx.save()
  ctx.translate(x, y)
  const rot = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 }[dir]
  ctx.rotate(rot)
  ctx.beginPath()
  ctx.moveTo(-22, -7)
  ctx.lineTo(8, -7)
  ctx.lineTo(8, -15)
  ctx.lineTo(26, 0)
  ctx.lineTo(8, 15)
  ctx.lineTo(8, 7)
  ctx.lineTo(-22, 7)
  ctx.closePath()
  const g = ctx.createLinearGradient(-22, 0, 26, 0)
  g.addColorStop(0, '#ffb15a')
  g.addColorStop(1, '#ef4b42')
  ctx.fillStyle = g
  ctx.fill()
  ctx.restore()
}

function mountain(ctx: Ctx, x: number, y: number, w: number, h: number, color: string): void {
  ctx.beginPath()
  ctx.moveTo(x - w / 2, y)
  ctx.quadraticCurveTo(x - w * 0.08, y - h * 0.45, x, y - h)
  ctx.quadraticCurveTo(x + w * 0.08, y - h * 0.45, x + w / 2, y)
  ctx.closePath()
  const g = ctx.createLinearGradient(x, y - h, x, y)
  g.addColorStop(0, tint(color, 0.35))
  g.addColorStop(1, shade(color, 0.15))
  ctx.fillStyle = g
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(x - w * 0.12, y - h * 0.72)
  ctx.quadraticCurveTo(x, y - h * 0.58, x + w * 0.12, y - h * 0.72)
  ctx.quadraticCurveTo(x, y - h * 0.95, x - w * 0.12, y - h * 0.72)
  ctx.fillStyle = '#fffaf0'
  ctx.fill()
}

function flame(ctx: Ctx, x: number, y: number, s: number, color: string): void {
  ctx.beginPath()
  ctx.moveTo(x, y - 30 * s)
  ctx.quadraticCurveTo(x + 16 * s, y - 10 * s, x + 8 * s, y)
  ctx.quadraticCurveTo(x, y - 10 * s, x - 8 * s, y)
  ctx.quadraticCurveTo(x - 14 * s, y - 12 * s, x, y - 30 * s)
  ctx.fillStyle = color
  ctx.fill()
}

function drop(ctx: Ctx, x: number, y: number, s: number): void {
  ctx.beginPath()
  ctx.moveTo(x, y - 14 * s)
  ctx.bezierCurveTo(x + 10 * s, y - 2 * s, x + 8 * s, y + 12 * s, x, y + 12 * s)
  ctx.bezierCurveTo(x - 8 * s, y + 12 * s, x - 10 * s, y - 2 * s, x, y - 14 * s)
  const g = ctx.createLinearGradient(x, y - 14 * s, x, y + 12 * s)
  g.addColorStop(0, '#e7f7ff')
  g.addColorStop(1, '#2f96d4')
  ctx.fillStyle = g
  ctx.fill()
}

function moon(ctx: Ctx, x: number, y: number, r: number): void {
  ctx.save()
  ctx.beginPath()
  ctx.arc(x, y, r, 0.6, Math.PI * 2 - 0.2)
  ctx.arc(x + r * 0.42, y - r * 0.05, r * 0.78, Math.PI * 2 - 0.35, 0.7, true)
  ctx.closePath()
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r)
  g.addColorStop(0, '#fffaf0')
  g.addColorStop(1, '#f0d78a')
  ctx.fillStyle = g
  ctx.fill()
  ctx.restore()
}

function bird(ctx: Ctx, x: number, y: number, s = 1, color = '#7ec8e8'): void {
  ball(ctx, x - 16 * s, y, 7 * s, color, 0.6)
  ball(ctx, x, y, 14 * s, color, 0.75)
  ball(ctx, x + 14 * s, y - 6 * s, 8 * s, color)
  ball(ctx, x + 22 * s, y - 4 * s, 3.2 * s, '#f0a24a')
  ball(ctx, x + 16 * s, y - 9 * s, 1.6 * s, '#3a2a22')
  ball(ctx, x - 2 * s, y - 8 * s, 8 * s, tint(color, 0.35), 0.45)
}

function fish(ctx: Ctx, x: number, y: number, s = 1): void {
  ball(ctx, x - 18 * s, y, 8 * s, '#ffb15a', 0.7)
  ball(ctx, x, y, 16 * s, '#ff8a3a', 0.62)
  ball(ctx, x + 8 * s, y - 2 * s, 2 * s, '#3a2a22')
  ball(ctx, x + 2 * s, y - 10 * s, 5 * s, '#ffd257', 0.45)
}

function bug(ctx: Ctx, x: number, y: number, s = 1): void {
  ball(ctx, x - 12 * s, y, 8 * s, '#8fd16a')
  ball(ctx, x, y, 9 * s, '#5cbf58')
  ball(ctx, x + 12 * s, y, 8 * s, '#b7f08a')
  ball(ctx, x + 18 * s, y - 2 * s, 1.5 * s, '#3a2a22')
  cylinder(ctx, x + 16 * s, y - 16 * s, 1 * s, 10 * s, '#3a2a22')
  cylinder(ctx, x + 22 * s, y - 14 * s, 1 * s, 8 * s, '#3a2a22')
}

function animalBody(ctx: Ctx, x: number, y: number, s: number, color: string): void {
  shadow(ctx, x, y, 28 * s, 7 * s, 0.14)
  ball(ctx, x - 16 * s, y - 10 * s, 6 * s, color, 1.4)
  ball(ctx, x + 10 * s, y - 10 * s, 6 * s, color, 1.4)
  ball(ctx, x - 4 * s, y - 24 * s, 18 * s, color, 0.72)
}

function horse(ctx: Ctx, x: number, y: number, s = 1): void {
  animalBody(ctx, x, y, s, '#c48955')
  ball(ctx, x + 24 * s, y - 40 * s, 10 * s, '#c48955')
  ball(ctx, x + 34 * s, y - 36 * s, 6 * s, '#e2b56e')
  ball(ctx, x + 18 * s, y - 52 * s, 4 * s, '#8a5434')
  ball(ctx, x + 10 * s, y - 46 * s, 4 * s, '#8a5434')
  ball(ctx, x - 24 * s, y - 20 * s, 5 * s, '#8a5434', 0.5)
  ball(ctx, x + 28 * s, y - 42 * s, 1.5 * s, '#3a2a22')
}

function cow(ctx: Ctx, x: number, y: number, s = 1): void {
  animalBody(ctx, x, y, s * 1.05, '#fffaf0')
  ball(ctx, x - 8 * s, y - 28 * s, 6 * s, '#3a2a22')
  ball(ctx, x + 6 * s, y - 22 * s, 5 * s, '#3a2a22')
  ball(ctx, x + 26 * s, y - 30 * s, 10 * s, '#fffaf0')
  ball(ctx, x + 36 * s, y - 28 * s, 5 * s, '#ff9aaa')
  ball(ctx, x + 22 * s, y - 42 * s, 3 * s, '#e2b56e')
  ball(ctx, x + 30 * s, y - 40 * s, 3 * s, '#e2b56e')
  ball(ctx, x + 30 * s, y - 32 * s, 1.5 * s, '#3a2a22')
}

function sheep(ctx: Ctx, x: number, y: number, s = 1): void {
  shadow(ctx, x, y, 26 * s, 6 * s, 0.14)
  ball(ctx, x - 14 * s, y - 8 * s, 4 * s, '#3a2a22', 1.4)
  ball(ctx, x + 12 * s, y - 8 * s, 4 * s, '#3a2a22', 1.4)
  ball(ctx, x - 10 * s, y - 22 * s, 12 * s, '#fffaf0')
  ball(ctx, x + 6 * s, y - 26 * s, 13 * s, '#fffaf0')
  ball(ctx, x, y - 34 * s, 12 * s, '#fffaf0')
  ball(ctx, x + 24 * s, y - 24 * s, 8 * s, '#3a2a22')
  ball(ctx, x + 28 * s, y - 26 * s, 1.4 * s, '#fffaf0')
}

function dog(ctx: Ctx, x: number, y: number, s = 1): void {
  animalBody(ctx, x, y, s * 0.9, '#34343f')
  ball(ctx, x + 20 * s, y - 30 * s, 10 * s, '#34343f')
  ball(ctx, x + 14 * s, y - 40 * s, 5 * s, '#34343f')
  ball(ctx, x + 26 * s, y - 40 * s, 5 * s, '#34343f')
  ball(ctx, x + 28 * s, y - 28 * s, 5 * s, '#ffdca8')
  ball(ctx, x + 32 * s, y - 28 * s, 2.2 * s, '#1c1c24')
  ball(ctx, x + 24 * s, y - 32 * s, 1.5 * s, '#fffaf0')
  ball(ctx, x - 22 * s, y - 16 * s, 4 * s, '#34343f', 0.5)
}

function cat(ctx: Ctx, x: number, y: number, s = 1): void {
  animalBody(ctx, x, y, s * 0.85, '#f0a24a')
  ball(ctx, x + 18 * s, y - 30 * s, 10 * s, '#f0a24a')
  ball(ctx, x + 12 * s, y - 40 * s, 4 * s, '#f0a24a')
  ball(ctx, x + 24 * s, y - 40 * s, 4 * s, '#f0a24a')
  ball(ctx, x + 14 * s, y - 38 * s, 2 * s, '#ff9aaa')
  ball(ctx, x + 22 * s, y - 32 * s, 1.4 * s, '#3a2a22')
  ball(ctx, x + 26 * s, y - 31 * s, 1.4 * s, '#3a2a22')
  ctx.strokeStyle = '#fffaf0'
  ctx.lineWidth = 1.4
  ctx.beginPath()
  ctx.moveTo(x + 28 * s, y - 28 * s)
  ctx.lineTo(x + 40 * s, y - 30 * s)
  ctx.moveTo(x + 28 * s, y - 26 * s)
  ctx.lineTo(x + 40 * s, y - 24 * s)
  ctx.stroke()
}

function face(ctx: Ctx, x: number, y: number, r: number, mood: 'smile' | 'sad' | 'open'): void {
  ball(ctx, x, y, r, '#ffd0b4')
  hairCap(ctx, x, y - r * 0.05, r, '#8a5434')
  eyes(ctx, x, y - r * 0.08, r / 8, 3.2)
  ball(ctx, x - r * 0.42, y + r * 0.12, r * 0.12, '#ff9aaa', 0.7)
  ball(ctx, x + r * 0.42, y + r * 0.12, r * 0.12, '#ff9aaa', 0.7)
  if (mood === 'open') {
    disc(ctx, x, y + r * 0.32, r * 0.42, r * 0.28, '#7a3040')
    ball(ctx, x, y + r * 0.4, r * 0.16, '#ff9aaa', 0.55)
  } else if (mood === 'sad') {
    smile(ctx, x, y + r * 0.16, r / 9, true)
    drop(ctx, x - r * 0.36, y + r * 0.28, r / 18)
    drop(ctx, x + r * 0.4, y + r * 0.36, r / 16)
  } else {
    smile(ctx, x, y + r * 0.18, r / 8)
  }
}

function finger(ctx: Ctx, x: number, y: number, s: number, lean: number): void {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(lean)
  cylinder(ctx, 0, -26 * s, 5 * s, 24 * s, '#ffd0b4')
  ball(ctx, 0, -26 * s, 5.2 * s, '#ffd0b4')
  ctx.restore()
}

function hand(ctx: Ctx, x: number, y: number, s: number, thumb = false): void {
  const skin = '#ffd0b4'
  if (thumb) {
    finger(ctx, x + 18 * s, y - 4 * s, s, -0.9)
    for (let i = 0; i < 4; i++) finger(ctx, x - 16 * s + i * 11 * s, y, s * 0.85, -0.15 + i * 0.08)
  } else {
    for (let i = 0; i < 4; i++) finger(ctx, x - 18 * s + i * 12 * s, y - 4 * s, s, -0.25 + i * 0.16)
    finger(ctx, x - 24 * s, y + 8 * s, s * 0.8, 0.9)
  }
  ball(ctx, x, y + 12 * s, 18 * s, skin, 0.85)
}

function pageLines(ctx: Ctx, x: number, y: number, w: number, rows: number, gap: number): void {
  ctx.save()
  ctx.strokeStyle = '#d5c4a4'
  ctx.lineWidth = 1.6
  ctx.lineCap = 'round'
  for (let i = 0; i < rows; i++) {
    const yy = y + i * gap
    ctx.beginPath()
    ctx.moveTo(x, yy)
    ctx.lineTo(x + w, yy)
    ctx.stroke()
  }
  ctx.restore()
}

function book(ctx: Ctx, x: number, y: number, s = 1, open = false): void {
  shadow(ctx, x, y + 18 * s, 40 * s, 8 * s, 0.16)
  if (open) {
    roundBox(ctx, x - 50 * s, y - 28 * s, 48 * s, 56 * s, 5 * s, '#fffaf0')
    roundBox(ctx, x + 2 * s, y - 28 * s, 48 * s, 56 * s, 5 * s, '#fffaf0')
    ctx.fillStyle = '#c4453a'
    ctx.fillRect(x - 5 * s, y - 28 * s, 10 * s, 56 * s)
    pageLines(ctx, x - 40 * s, y - 12 * s, 28 * s, 4, 8 * s)
    pageLines(ctx, x + 14 * s, y - 12 * s, 28 * s, 4, 8 * s)
    return
  }
  roundBox(ctx, x - 6 * s, y - 30 * s, 48 * s, 58 * s, 4 * s, '#fff4e2')
  pageLines(ctx, x + 2 * s, y - 20 * s, 32 * s, 6, 7 * s)
  roundBox(ctx, x - 34 * s, y - 36 * s, 46 * s, 66 * s, 6 * s, '#e23b32')
  ctx.fillStyle = '#9d241e'
  ctx.fillRect(x - 34 * s, y - 36 * s, 9 * s, 66 * s)
}

function shirt(ctx: Ctx, x: number, y: number, s = 1): void {
  ball(ctx, x - 28 * s, y, 14 * s, '#4aa3e8', 0.7)
  ball(ctx, x + 28 * s, y, 14 * s, '#4aa3e8', 0.7)
  roundBox(ctx, x - 22 * s, y - 16 * s, 44 * s, 48 * s, 12 * s, '#4aa3e8')
  disc(ctx, x, y - 8 * s, 8 * s, 6 * s, '#fff6ea')
}

function bowl(ctx: Ctx, x: number, y: number, s = 1): void {
  disc(ctx, x, y, 26 * s, 12 * s, '#fff6ea')
  ball(ctx, x - 6 * s, y - 6 * s, 8 * s, '#fffaf0')
  ball(ctx, x + 8 * s, y - 4 * s, 6 * s, '#7ed15f')
  ball(ctx, x + 1 * s, y - 8 * s, 5 * s, '#ef4b42')
}

function cup(ctx: Ctx, x: number, y: number, s = 1): void {
  roundBox(ctx, x - 12 * s, y - 28 * s, 24 * s, 32 * s, 6 * s, '#fffaf0')
  disc(ctx, x, y - 28 * s, 10 * s, 4 * s, '#d8f3ff')
  ctx.strokeStyle = '#e2b56e'
  ctx.lineWidth = 3 * s
  ctx.beginPath()
  ctx.arc(x + 16 * s, y - 12 * s, 7 * s, -1.2, 1.2)
  ctx.stroke()
}

function car(ctx: Ctx, x: number, y: number, s = 1): void {
  shadow(ctx, x, y, 40 * s, 8 * s, 0.14)
  roundBox(ctx, x - 36 * s, y - 28 * s, 72 * s, 26 * s, 8 * s, '#ef4b42')
  roundBox(ctx, x - 16 * s, y - 48 * s, 36 * s, 24 * s, 8 * s, '#ef4b42')
  disc(ctx, x - 8 * s, y - 38 * s, 8 * s, 6 * s, '#c9ecff')
  disc(ctx, x + 12 * s, y - 38 * s, 7 * s, 5 * s, '#c9ecff')
  ball(ctx, x - 22 * s, y - 6 * s, 8 * s, '#3a2a22')
  ball(ctx, x + 22 * s, y - 6 * s, 8 * s, '#3a2a22')
  ball(ctx, x - 22 * s, y - 6 * s, 3 * s, '#e2b56e')
  ball(ctx, x + 22 * s, y - 6 * s, 3 * s, '#e2b56e')
}

function tooth(ctx: Ctx, x: number, y: number, s = 1): void {
  ctx.beginPath()
  ctx.moveTo(x - 16 * s, y - 18 * s)
  ctx.quadraticCurveTo(x, y - 36 * s, x + 16 * s, y - 18 * s)
  ctx.lineTo(x + 14 * s, y + 6 * s)
  ctx.quadraticCurveTo(x + 7 * s, y + 22 * s, x, y + 6 * s)
  ctx.quadraticCurveTo(x - 7 * s, y + 22 * s, x - 14 * s, y + 6 * s)
  ctx.closePath()
  const g = ctx.createLinearGradient(x, y - 30 * s, x, y + 16 * s)
  g.addColorStop(0, '#ffffff')
  g.addColorStop(1, '#e4d8c8')
  ctx.fillStyle = g
  ctx.fill()
  ctx.lineWidth = Math.max(2.4, 2.8 * s)
  ctx.strokeStyle = '#8d7b6c'
  ctx.stroke()
}

function lamp(ctx: Ctx, x: number, y: number, s = 1): void {
  const glow = ctx.createRadialGradient(x, y - 30 * s, 4, x, y - 30 * s, 48 * s)
  glow.addColorStop(0, 'rgba(255, 226, 120, 0.9)')
  glow.addColorStop(1, 'rgba(255, 226, 120, 0)')
  ctx.fillStyle = glow
  ctx.beginPath()
  ctx.arc(x, y - 30 * s, 48 * s, 0, Math.PI * 2)
  ctx.fill()
  cylinder(ctx, x, y - 20 * s, 4 * s, 28 * s, '#c48955')
  ball(ctx, x, y - 28 * s, 12 * s, '#ffe08a')
}

function snowman(ctx: Ctx, x: number, y: number, s = 1): void {
  ball(ctx, x, y - 16 * s, 18 * s, '#fffaf0')
  ball(ctx, x, y - 42 * s, 13 * s, '#fffaf0')
  ball(ctx, x, y - 62 * s, 9 * s, '#fffaf0')
  ball(ctx, x - 3 * s, y - 64 * s, 1.4 * s, '#3a2a22')
  ball(ctx, x + 3 * s, y - 64 * s, 1.4 * s, '#3a2a22')
  ball(ctx, x, y - 58 * s, 1.6 * s, '#f0a24a')
  cylinder(ctx, x, y - 78 * s, 10 * s, 8 * s, '#ef4b42')
}

function sleeper(ctx: Ctx, x: number, y: number, s = 1): void {
  ball(ctx, x - 28 * s, y - 8 * s, 14 * s, '#fff6ea', 0.6)
  ball(ctx, x + 16 * s, y - 10 * s, 24 * s, '#7ec8e8', 0.42)
  ball(ctx, x - 22 * s, y - 16 * s, 12 * s, '#ffd0b4')
  hairCap(ctx, x - 22 * s, y - 18 * s, 12 * s, '#8a5434')
  ctx.strokeStyle = '#3a2a22'
  ctx.lineWidth = 1.6
  ctx.beginPath()
  ctx.moveTo(x - 28 * s, y - 18 * s)
  ctx.quadraticCurveTo(x - 24 * s, y - 16 * s, x - 20 * s, y - 18 * s)
  ctx.moveTo(x - 16 * s, y - 18 * s)
  ctx.quadraticCurveTo(x - 12 * s, y - 16 * s, x - 8 * s, y - 18 * s)
  ctx.stroke()
}

function apples(ctx: Ctx, w: number, h: number, n: number): void {
  meadow(ctx, w, h)
  const cols = Math.min(5, n)
  for (let i = 0; i < n; i++) {
    const col = i % cols
    const row = Math.floor(i / cols)
    const x = w * 0.5 + (col - (cols - 1) / 2) * (n === 1 ? 0 : 42)
    const y = h * (n > 5 ? 0.46 : 0.55) + row * 46
    apple(ctx, x, y, n === 1 ? 1.7 : 1)
  }
}

function table(ctx: Ctx, x: number, y: number): void {
  cylinder(ctx, x - 28, y - 8, 4, 28, '#a56b3c')
  cylinder(ctx, x + 28, y - 8, 4, 28, '#a56b3c')
  roundBox(ctx, x - 46, y - 28, 92, 18, 8, '#e2b56e')
}

const SCENES: Record<string, Scene> = {
  人: (ctx, w, h) => {
    meadow(ctx, w, h)
    person(ctx, w * 0.5, h * 0.8, 1.35, 'person')
  },
  口: (ctx, w, h) => {
    sky(ctx, w, h, '#ffe7c2')
    face(ctx, w * 0.5, h * 0.46, 54, 'open')
  },
  手: (ctx, w, h) => {
    sky(ctx, w, h, '#fff1d4')
    hand(ctx, w * 0.5, h * 0.58, 2.1)
  },
  目: (ctx, w, h) => {
    sky(ctx, w, h, '#fff6ea')
    ball(ctx, w * 0.34, h * 0.48, 42, '#fffaf0')
    ball(ctx, w * 0.66, h * 0.48, 42, '#fffaf0')
    ball(ctx, w * 0.34, h * 0.48, 18, '#4aa3e8')
    ball(ctx, w * 0.66, h * 0.48, 18, '#4aa3e8')
    ball(ctx, w * 0.34, h * 0.48, 8, '#3a2a22')
    ball(ctx, w * 0.66, h * 0.48, 8, '#3a2a22')
  },
  耳: (ctx, w, h) => {
    sky(ctx, w, h, '#d7eefb')
    ball(ctx, w * 0.4, h * 0.5, 48, '#ffd0b4')
    hairCap(ctx, w * 0.4, h * 0.46, 48, '#8a5434')
    eyes(ctx, w * 0.36, h * 0.48, 1.4, 5)
    ctx.save()
    ctx.translate(w * 0.66, h * 0.48)
    ctx.beginPath()
    ctx.ellipse(0, 0, 28, 42, 0.2, 0, Math.PI * 2)
    ctx.fillStyle = '#f0a888'
    ctx.fill()
    ctx.lineWidth = 6
    ctx.strokeStyle = '#9a4e32'
    ctx.stroke()
    ctx.beginPath()
    ctx.ellipse(3, 2, 12, 22, 0.2, 0.6, Math.PI * 1.7)
    ctx.lineWidth = 4
    ctx.stroke()
    ball(ctx, 2, 30, 9, '#e09070')
    ctx.restore()
  },
  日: (ctx, w, h) => {
    sky(ctx, w, h, '#c9ecff')
    sun(ctx, w * 0.5, h * 0.48, 54)
  },
  月: (ctx, w, h) => {
    sky(ctx, w, h, '#24345a')
    moon(ctx, w * 0.5, h * 0.46, 52)
  },
  水: (ctx, w, h) => {
    sky(ctx, w, h, '#d8f3ff')
    disc(ctx, w * 0.5, h * 0.7, w * 0.36, 36, '#2f96d4')
    drop(ctx, w * 0.28, h * 0.32, 1.3)
    drop(ctx, w * 0.72, h * 0.28, 1.1)
    drop(ctx, w * 0.5, h * 0.22, 0.9)
  },
  火: (ctx, w, h) => {
    sky(ctx, w, h, '#3a2a22')
    ctx.save()
    ctx.translate(w * 0.5, h * 0.7)
    ctx.rotate(0.5)
    roundBox(ctx, -34, -6, 68, 12, 6, '#6b3a22')
    ctx.rotate(-1)
    roundBox(ctx, -34, -6, 68, 12, 6, '#8a5434')
    ctx.restore()
    flame(ctx, w * 0.5, h * 0.62, 1.8, '#ffb15a')
    flame(ctx, w * 0.5, h * 0.56, 1.15, '#ffe08a')
  },
  山: (ctx, w, h) => {
    sky(ctx, w, h, '#c9ecff')
    mountain(ctx, w * 0.3, h * 0.82, 150, 90, '#7aa36a')
    mountain(ctx, w * 0.68, h * 0.82, 170, 120, '#5c8a52')
  },
  木: (ctx, w, h) => {
    meadow(ctx, w, h)
    tree(ctx, w * 0.5, h * 0.82, 1.45)
  },
  田: (ctx, w, h) => {
    sky(ctx, w, h, '#c9ecff')
    ctx.beginPath()
    ctx.moveTo(w * 0.08, h * 0.84)
    ctx.lineTo(w * 0.92, h * 0.84)
    ctx.lineTo(w * 0.74, h * 0.26)
    ctx.lineTo(w * 0.26, h * 0.26)
    ctx.closePath()
    ctx.fillStyle = '#7ed15f'
    ctx.fill()
    ctx.lineWidth = 12
    ctx.strokeStyle = '#a56b32'
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(w * 0.16, h * 0.56)
    ctx.lineTo(w * 0.84, h * 0.56)
    ctx.moveTo(w * 0.5, h * 0.26)
    ctx.lineTo(w * 0.5, h * 0.84)
    ctx.stroke()
    for (const [px, py] of [
      [0.32, 0.4],
      [0.62, 0.4],
      [0.28, 0.68],
      [0.66, 0.68]
    ] as Array<[number, number]>) {
      ball(ctx, w * px, h * py, 5, '#3fa85a')
      ball(ctx, w * px + 14, h * py + 8, 4, '#5cbf58')
    }
  },
  土: (ctx, w, h) => {
    sky(ctx, w, h, '#c9ecff')
    disc(ctx, w * 0.5, h * 0.7, 90, 36, '#a56b3c')
    ball(ctx, w * 0.38, h * 0.58, 22, '#c48955')
    ball(ctx, w * 0.62, h * 0.56, 18, '#8a5434')
  },
  大: (ctx, w, h) => {
    meadow(ctx, w, h)
    person(ctx, w * 0.38, h * 0.82, 1.35, 'person')
    person(ctx, w * 0.78, h * 0.8, 0.48, 'boy')
  },
  小: (ctx, w, h) => {
    meadow(ctx, w, h)
    const x = w * 0.62
    const y = h * 0.7
    ball(ctx, x, y, 8, '#c0c6cc')
    ball(ctx, x + 8, y - 4, 6, '#c0c6cc')
    ball(ctx, x + 4, y - 10, 4, '#fffaf0')
    ball(ctx, x + 12, y - 10, 4, '#fffaf0')
    ball(ctx, x + 10, y - 4, 1.2, '#3a2a22')
    ctx.strokeStyle = '#c0c6cc'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(x - 6, y)
    ctx.quadraticCurveTo(x - 24, y - 10, x - 30, y + 4)
    ctx.stroke()
  },
  上: (ctx, w, h) => {
    meadow(ctx, w, h)
    table(ctx, w * 0.42, h * 0.62)
    ball(ctx, w * 0.42, h * 0.4, 16, '#ef4b42')
    arrow(ctx, w * 0.78, h * 0.42, 'up')
  },
  下: (ctx, w, h) => {
    meadow(ctx, w, h)
    ball(ctx, w * 0.42, h * 0.78, 16, '#4aa3e8')
    table(ctx, w * 0.42, h * 0.58)
    arrow(ctx, w * 0.78, h * 0.62, 'down')
  },
  中: (ctx, w, h) => {
    meadow(ctx, w, h)
    ball(ctx, w * 0.24, h * 0.58, 18, '#ffd0b4')
    ball(ctx, w * 0.76, h * 0.58, 18, '#ffd0b4')
    disc(ctx, w * 0.5, h * 0.52, 34, 34, '#ffe08a')
    ball(ctx, w * 0.5, h * 0.52, 16, '#ef4b42')
  },
  天: (ctx, w, h) => {
    sky(ctx, w, h, '#9adff6')
    sun(ctx, w * 0.28, h * 0.3, 28)
    cloud(ctx, w * 0.68, h * 0.34, 26)
    cloud(ctx, w * 0.46, h * 0.22, 16)
    ground(ctx, w, h, '#7ed15f', 0.9)
  },
  女: (ctx, w, h) => {
    meadow(ctx, w, h)
    person(ctx, w * 0.5, h * 0.8, 1.3, 'girl')
  },
  子: (ctx, w, h) => {
    meadow(ctx, w, h)
    person(ctx, w * 0.5, h * 0.78, 0.85, 'baby')
  },
  妈: (ctx, w, h) => {
    meadow(ctx, w, h)
    person(ctx, w * 0.4, h * 0.8, 1.35, 'mom')
    person(ctx, w * 0.68, h * 0.8, 0.7, 'baby')
  },
  爸: (ctx, w, h) => {
    meadow(ctx, w, h)
    person(ctx, w * 0.4, h * 0.8, 1.4, 'dad')
    person(ctx, w * 0.7, h * 0.8, 0.85, 'boy')
  },
  我: (ctx, w, h) => {
    meadow(ctx, w, h)
    person(ctx, w * 0.5, h * 0.8, 1.3, 'girl', 'chest')
  },
  你: (ctx, w, h) => {
    meadow(ctx, w, h)
    person(ctx, w * 0.32, h * 0.8, 1.15, 'girl', 'point')
    person(ctx, w * 0.72, h * 0.8, 1.15, 'boy')
  },
  他: (ctx, w, h) => {
    meadow(ctx, w, h)
    person(ctx, w * 0.5, h * 0.8, 1.3, 'boy', 'wave')
  },
  一: (ctx, w, h) => apples(ctx, w, h, 1),
  二: (ctx, w, h) => apples(ctx, w, h, 2),
  三: (ctx, w, h) => apples(ctx, w, h, 3),
  四: (ctx, w, h) => apples(ctx, w, h, 4),
  五: (ctx, w, h) => apples(ctx, w, h, 5),
  六: (ctx, w, h) => apples(ctx, w, h, 6),
  七: (ctx, w, h) => apples(ctx, w, h, 7),
  八: (ctx, w, h) => apples(ctx, w, h, 8),
  九: (ctx, w, h) => apples(ctx, w, h, 9),
  十: (ctx, w, h) => apples(ctx, w, h, 10),
  百: (ctx, w, h) => {
    sky(ctx, w, h, '#c9ecff')
    ground(ctx, w, h, '#7ed15f', 0.9)
    const colors = ['#ef4b42', '#ffd257', '#4aa3e8', '#7ed15f', '#ff9ab8']
    for (let row = 0; row < 6; row++) {
      for (let col = 0; col < 8; col++) {
        const n = row * 8 + col
        apple(ctx, w * (0.06 + col * 0.125), h * (0.16 + row * 0.14), 0.38 + (n % 3) * 0.08, colors[n % colors.length])
      }
    }
  },
  个: (ctx, w, h) => {
    meadow(ctx, w, h)
    disc(ctx, w * 0.5, h * 0.68, 40, 14, '#fff6ea')
    ball(ctx, w * 0.5, h * 0.52, 22, '#f0a24a')
  },
  不: (ctx, w, h) => {
    sky(ctx, w, h, '#fff1d4')
    apple(ctx, w * 0.5, h * 0.55, 2.2)
    ctx.save()
    ctx.strokeStyle = '#ef4b42'
    ctx.lineWidth = 10
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.arc(w * 0.5, h * 0.5, 58, 0, Math.PI * 2)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(w * 0.5 - 40, h * 0.5 + 40)
    ctx.lineTo(w * 0.5 + 40, h * 0.5 - 40)
    ctx.stroke()
    ctx.restore()
  },
  来: (ctx, w, h) => {
    meadow(ctx, w, h)
    disc(ctx, w * 0.28, h * 0.72, 8, 4, '#c48955')
    disc(ctx, w * 0.4, h * 0.66, 8, 4, '#c48955')
    person(ctx, w * 0.62, h * 0.8, 1.2, 'girl', 'wave')
  },
  去: (ctx, w, h) => {
    meadow(ctx, w, h)
    person(ctx, w * 0.58, h * 0.78, 1.15, 'boy')
    arrow(ctx, w * 0.82, h * 0.48, 'right')
  },
  白: (ctx, w, h) => {
    meadow(ctx, w, h)
    ball(ctx, w * 0.5, h * 0.62, 28, '#fffaf0')
    ball(ctx, w * 0.5, h * 0.4, 18, '#fffaf0')
    ball(ctx, w * 0.4, h * 0.24, 8, '#fffaf0', 1.6)
    ball(ctx, w * 0.6, h * 0.24, 8, '#fffaf0', 1.6)
    ball(ctx, w * 0.42, h * 0.28, 4, '#ff9aaa')
    ball(ctx, w * 0.58, h * 0.28, 4, '#ff9aaa')
    eyes(ctx, w * 0.5, h * 0.4, 1.2, 4)
    ball(ctx, w * 0.5, h * 0.46, 3, '#ff9aaa')
  },
  红: (ctx, w, h) => {
    sky(ctx, w, h, '#fff1d4')
    apple(ctx, w * 0.38, h * 0.48, 1.8, '#ef4b42')
    ball(ctx, w * 0.68, h * 0.58, 28, '#e8453c')
  },
  花: (ctx, w, h) => {
    meadow(ctx, w, h)
    flower(ctx, w * 0.5, h * 0.7, 2.2, '#ff7fa5')
    flower(ctx, w * 0.28, h * 0.78, 1.2, '#ffe08a')
    flower(ctx, w * 0.72, h * 0.78, 1.2, '#c9ecff')
  },
  草: (ctx, w, h) => {
    sky(ctx, w, h, '#c9ecff')
    ground(ctx, w, h)
    for (let i = 0; i < 7; i++) tuft(ctx, w * 0.16 + i * w * 0.11, h * 0.78, 1.5)
  },
  鸟: (ctx, w, h) => {
    sky(ctx, w, h, '#c9ecff')
    bird(ctx, w * 0.5, h * 0.5, 1.8)
  },
  鱼: (ctx, w, h) => {
    sky(ctx, w, h, '#d8f3ff')
    disc(ctx, w * 0.5, h * 0.62, w * 0.42, 48, '#2f96d4')
    fish(ctx, w * 0.48, h * 0.55, 1.6)
  },
  虫: (ctx, w, h) => {
    meadow(ctx, w, h)
    bug(ctx, w * 0.5, h * 0.58, 2)
    tuft(ctx, w * 0.3, h * 0.72, 1.2)
  },
  马: (ctx, w, h) => {
    meadow(ctx, w, h)
    horse(ctx, w * 0.46, h * 0.78, 1.45)
  },
  牛: (ctx, w, h) => {
    meadow(ctx, w, h)
    cow(ctx, w * 0.46, h * 0.78, 1.4)
  },
  羊: (ctx, w, h) => {
    meadow(ctx, w, h)
    sheep(ctx, w * 0.48, h * 0.74, 1.5)
  },
  狗: (ctx, w, h) => {
    meadow(ctx, w, h)
    dog(ctx, w * 0.46, h * 0.76, 1.55)
  },
  猫: (ctx, w, h) => {
    meadow(ctx, w, h)
    cat(ctx, w * 0.46, h * 0.76, 1.55)
  },
  书: (ctx, w, h) => {
    sky(ctx, w, h, '#fff1d4')
    book(ctx, w * 0.5, h * 0.55, 1.8)
  },
  字: (ctx, w, h) => {
    sky(ctx, w, h, '#f3e6d0')
    shadow(ctx, w * 0.4, h * 0.8, w * 0.3, 10, 0.12)
    roundBox(ctx, w * 0.08, h * 0.16, w * 0.56, h * 0.66, 8, '#fffaf0')
    const tipX = w * 0.46
    const tipY = h * 0.62
    ctx.save()
    ctx.strokeStyle = '#241c16'
    ctx.lineCap = 'round'
    ctx.lineWidth = 12
    ctx.beginPath()
    ctx.moveTo(w * 0.18, h * 0.42)
    ctx.quadraticCurveTo(w * 0.3, h * 0.36, tipX, tipY)
    ctx.stroke()
    ctx.restore()
    ball(ctx, w * 0.24, h * 0.58, 6, '#241c16')
    roundBox(ctx, w * 0.72, h * 0.58, 40, 24, 8, '#3a2a22')
    disc(ctx, w * 0.78, h * 0.64, 12, 7, '#1a1410')
    const ang = -0.8
    ctx.save()
    ctx.translate(tipX - Math.sin(ang) * 34, tipY + Math.cos(ang) * 34)
    ctx.rotate(ang)
    cylinder(ctx, 0, -28, 4.2, 36, '#6b3a22')
    ball(ctx, 0, -34, 5.5, '#1c1c24')
    ball(ctx, -7, 4, 7, '#ffd0b4')
    ball(ctx, 7, 6, 7, '#ffd0b4')
    ball(ctx, 0, 14, 10, '#ffd0b4')
    ctx.restore()
  },
  学: (ctx, w, h) => {
    meadow(ctx, w, h)
    roundBox(ctx, w * 0.28, h * 0.58, 120, 16, 6, '#e2b56e')
    book(ctx, w * 0.58, h * 0.5, 0.95, true)
    person(ctx, w * 0.34, h * 0.78, 1.05)
  },
  校: (ctx, w, h) => {
    meadow(ctx, w, h)
    roundBox(ctx, w * 0.1, h * 0.3, w * 0.8, h * 0.38, 8, '#fff6ea')
    roofShape(ctx, w * 0.5, h * 0.3, w * 0.92, 26, '#e07a4a')
    cylinder(ctx, w * 0.16, h * 0.12, 2.4, h * 0.2, '#c48955')
    ctx.beginPath()
    ctx.moveTo(w * 0.16, h * 0.14)
    ctx.lineTo(w * 0.3, h * 0.18)
    ctx.lineTo(w * 0.16, h * 0.24)
    ctx.closePath()
    ctx.fillStyle = '#e23b32'
    ctx.fill()
    for (let i = 0; i < 4; i++) {
      const x = w * (0.16 + i * 0.18)
      const y = h * 0.38
      roundBox(ctx, x, y, w * 0.12, h * 0.12, 3, '#7ec8e8')
      ctx.strokeStyle = '#fffaf0'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(x + w * 0.06, y + 2)
      ctx.lineTo(x + w * 0.06, y + h * 0.12 - 2)
      ctx.moveTo(x + 2, y + h * 0.06)
      ctx.lineTo(x + w * 0.12 - 2, y + h * 0.06)
      ctx.stroke()
    }
    roundBox(ctx, w * 0.44, h * 0.5, w * 0.12, h * 0.16, 4, '#c48955')
    ball(ctx, w * 0.53, h * 0.58, 3, '#ffd257')
    roundBox(ctx, w * 0.42, h * 0.66, w * 0.16, 8, 3, '#e2b56e')
  },
  门: (ctx, w, h) => {
    sky(ctx, w, h, '#d7eefb')
    roundBox(ctx, w * 0.14, h * 0.14, w * 0.72, h * 0.74, 8, '#f4e2c4')
    roundBox(ctx, w * 0.28, h * 0.2, w * 0.44, h * 0.64, 8, '#8a5a32')
    roundBox(ctx, w * 0.32, h * 0.24, w * 0.36, h * 0.58, 6, '#d39a55')
    roundBox(ctx, w * 0.36, h * 0.3, w * 0.28, 24, 4, '#f0c48a')
    roundBox(ctx, w * 0.36, h * 0.52, w * 0.28, 28, 4, '#f0c48a')
    ball(ctx, w * 0.62, h * 0.56, 5, '#ffd257')
  },
  开: (ctx, w, h) => {
    sky(ctx, w, h, '#d7eefb')
    roundBox(ctx, w * 0.1, h * 0.14, w * 0.62, h * 0.74, 8, '#f4e2c4')
    roundBox(ctx, w * 0.22, h * 0.22, w * 0.32, h * 0.58, 6, '#ffe08a')
    ctx.save()
    ctx.translate(w * 0.52, h * 0.24)
    ctx.rotate(0.65)
    roundBox(ctx, 0, 0, 52, 86, 6, '#d39a55')
    roundBox(ctx, 8, 10, 36, 26, 4, '#f0c48a')
    roundBox(ctx, 8, 46, 36, 28, 4, '#f0c48a')
    ball(ctx, 12, 44, 4, '#ffd257')
    ctx.restore()
  },
  东: (ctx, w, h) => {
    sky(ctx, w, h, '#ffe1b0')
    ground(ctx, w, h, '#7ed15f')
    sun(ctx, w * 0.82, h * 0.62, 26)
    tree(ctx, w * 0.28, h * 0.8, 0.9)
    arrow(ctx, w * 0.55, h * 0.42, 'right')
  },
  西: (ctx, w, h) => {
    sky(ctx, w, h, '#f0b07a')
    ground(ctx, w, h, '#6aaa58')
    sun(ctx, w * 0.18, h * 0.62, 26)
    tree(ctx, w * 0.72, h * 0.8, 0.9)
    arrow(ctx, w * 0.48, h * 0.4, 'left')
  },
  南: (ctx, w, h) => {
    sky(ctx, w, h, '#9adff6')
    sun(ctx, w * 0.5, h * 0.24, 24)
    ground(ctx, w, h, '#7ed15f')
    flower(ctx, w * 0.3, h * 0.75, 1.1)
    flower(ctx, w * 0.7, h * 0.75, 1.1)
    arrow(ctx, w * 0.5, h * 0.55, 'down')
  },
  北: (ctx, w, h) => {
    sky(ctx, w, h, '#d5e6f5')
    ground(ctx, w, h, '#fffaf0', 0.86)
    snowman(ctx, w * 0.38, h * 0.8, 0.8)
    arrow(ctx, w * 0.7, h * 0.4, 'up')
  },
  春: (ctx, w, h) => {
    meadow(ctx, w, h, '#c9ecff')
    flower(ctx, w * 0.32, h * 0.72, 1.3, '#ff9ab8')
    flower(ctx, w * 0.55, h * 0.66, 1.5, '#ffe08a')
    flower(ctx, w * 0.74, h * 0.74, 1.1, '#c9ecff')
    ball(ctx, w * 0.62, h * 0.36, 6, '#ffd257')
    ball(ctx, w * 0.7, h * 0.32, 8, '#fffaf0', 0.5)
  },
  夏: (ctx, w, h) => {
    sky(ctx, w, h, '#9adff6')
    sun(ctx, w * 0.72, h * 0.28, 28)
    ground(ctx, w, h)
    disc(ctx, w * 0.42, h * 0.62, 36, 36, '#3fa85a')
    disc(ctx, w * 0.42, h * 0.62, 28, 28, '#ef4b42')
    ball(ctx, w * 0.36, h * 0.56, 2, '#3a2a22')
    ball(ctx, w * 0.46, h * 0.66, 2, '#3a2a22')
  },
  秋: (ctx, w, h) => {
    sky(ctx, w, h, '#f3c98a')
    ground(ctx, w, h, '#e2b56e')
    tree(ctx, w * 0.46, h * 0.82, 1.2)
    ball(ctx, w * 0.46, h * 0.4, 16, '#e07a4a')
    ball(ctx, w * 0.66, h * 0.48, 8, '#f0a24a')
    ball(ctx, w * 0.28, h * 0.58, 7, '#c48955')
  },
  冬: (ctx, w, h) => {
    sky(ctx, w, h, '#d5e6f5')
    ground(ctx, w, h, '#fffaf0', 0.86)
    snowman(ctx, w * 0.5, h * 0.82, 1.15)
  },
  风: (ctx, w, h) => {
    sky(ctx, w, h, '#c9ecff')
    ground(ctx, w, h)
    ctx.save()
    ctx.translate(w * 0.4, h * 0.78)
    ctx.rotate(-0.4)
    tree(ctx, 0, 0, 1.1)
    ctx.restore()
    ball(ctx, w * 0.7, h * 0.4, 7, '#e07a4a')
    ball(ctx, w * 0.82, h * 0.48, 6, '#f0a24a')
    ctx.strokeStyle = '#fffaf0'
    ctx.lineWidth = 4
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(w * 0.15, h * 0.35)
    ctx.quadraticCurveTo(w * 0.4, h * 0.28, w * 0.62, h * 0.36)
    ctx.stroke()
  },
  雨: (ctx, w, h) => {
    sky(ctx, w, h, '#8fb4c8')
    cloud(ctx, w * 0.5, h * 0.28, 34)
    for (let i = 0; i < 6; i++) drop(ctx, w * 0.28 + i * 24, h * 0.5 + (i % 2) * 16, 0.7)
  },
  云: (ctx, w, h) => {
    sky(ctx, w, h, '#9adff6')
    cloud(ctx, w * 0.4, h * 0.46, 36)
    cloud(ctx, w * 0.68, h * 0.4, 24)
  },
  雪: (ctx, w, h) => {
    sky(ctx, w, h, '#e7f2fb')
    cloud(ctx, w * 0.5, h * 0.28, 30)
    for (let i = 0; i < 7; i++) ball(ctx, w * 0.22 + (i % 4) * 48, h * 0.48 + Math.floor(i / 4) * 28, 6, '#fffaf0')
  },
  电: (ctx, w, h) => {
    sky(ctx, w, h, '#3d4d66')
    cloud(ctx, w * 0.48, h * 0.3, 32)
    ctx.beginPath()
    ctx.moveTo(w * 0.52, h * 0.4)
    ctx.lineTo(w * 0.62, h * 0.55)
    ctx.lineTo(w * 0.54, h * 0.55)
    ctx.lineTo(w * 0.66, h * 0.78)
    ctx.lineTo(w * 0.46, h * 0.58)
    ctx.lineTo(w * 0.56, h * 0.58)
    ctx.closePath()
    ctx.fillStyle = '#ffe08a'
    ctx.fill()
  },
  河: (ctx, w, h) => {
    sky(ctx, w, h, '#c9ecff')
    ground(ctx, w, h, '#7ed15f', 0.7)
    ctx.strokeStyle = '#2f96d4'
    ctx.lineWidth = 34
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(-10, h * 0.95)
    ctx.bezierCurveTo(w * 0.3, h * 0.7, w * 0.55, h * 0.55, w + 8, h * 0.4)
    ctx.stroke()
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'
    ctx.lineWidth = 4
    ctx.stroke()
  },
  海: (ctx, w, h) => {
    sky(ctx, w, h, '#9adff6')
    ctx.fillStyle = '#2f8ec4'
    ctx.fillRect(0, h * 0.48, w, h * 0.52)
    disc(ctx, w * 0.3, h * 0.62, 50, 14, '#5ec8f0')
    disc(ctx, w * 0.7, h * 0.74, 60, 16, '#7ad4f0')
    sun(ctx, w * 0.78, h * 0.28, 18)
  },
  金: (ctx, w, h) => {
    sky(ctx, w, h, '#fff1d4')
    roundBox(ctx, w * 0.32, h * 0.4, 70, 36, 8, '#ffd257')
    ball(ctx, w * 0.4, h * 0.62, 14, '#ffd257')
    ball(ctx, w * 0.58, h * 0.66, 12, '#f0c24a')
    ball(ctx, w * 0.72, h * 0.58, 10, '#ffe08a')
  },
  心: (ctx, w, h) => {
    sky(ctx, w, h, '#ffe7ef')
    heart(ctx, w * 0.5, h * 0.52, 2.4)
  },
  牙: (ctx, w, h) => {
    sky(ctx, w, h, '#6d3040')
    disc(ctx, w * 0.5, h * 0.55, 78, 48, '#4a2030')
    disc(ctx, w * 0.5, h * 0.46, 62, 22, '#e8899a')
    tooth(ctx, w * 0.4, h * 0.48, 1.7)
    tooth(ctx, w * 0.6, h * 0.48, 1.7)
  },
  衣: (ctx, w, h) => {
    sky(ctx, w, h, '#fff1d4')
    shirt(ctx, w * 0.5, h * 0.52, 1.8)
  },
  食: (ctx, w, h) => {
    sky(ctx, w, h, '#fff6ea')
    bowl(ctx, w * 0.5, h * 0.58, 1.8)
  },
  车: (ctx, w, h) => {
    sky(ctx, w, h, '#c9ecff')
    ground(ctx, w, h, '#e2b56e', 0.86)
    car(ctx, w * 0.5, h * 0.7, 1.5)
  },
  船: (ctx, w, h) => {
    sky(ctx, w, h, '#9adff6')
    ctx.fillStyle = '#2f8ec4'
    ctx.fillRect(0, h * 0.62, w, h)
    drawClayBoat(ctx, w * 0.52, h * 0.58, 0.42)
  },
  飞: (ctx, w, h) => {
    sky(ctx, w, h, '#c9ecff')
    bird(ctx, w * 0.48, h * 0.42, 1.7)
    ctx.strokeStyle = '#fffaf0'
    ctx.lineWidth = 4
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(w * 0.22, h * 0.55)
    ctx.lineTo(w * 0.38, h * 0.5)
    ctx.moveTo(w * 0.24, h * 0.66)
    ctx.lineTo(w * 0.4, h * 0.6)
    ctx.stroke()
  },
  星: (ctx, w, h) => {
    sky(ctx, w, h, '#24345a')
    starClay(ctx, w * 0.5, h * 0.48, 36)
    ball(ctx, w * 0.22, h * 0.3, 3, '#fffaf0')
    ball(ctx, w * 0.78, h * 0.28, 2.4, '#fffaf0')
    ball(ctx, w * 0.7, h * 0.68, 2, '#fffaf0')
  },
  明: (ctx, w, h) => {
    sky(ctx, w, h, '#3d4d66')
    lamp(ctx, w * 0.5, h * 0.7, 1.6)
  },
  早: (ctx, w, h) => {
    sky(ctx, w, h, '#ffd7a8')
    ground(ctx, w, h, '#7ed15f')
    sun(ctx, w * 0.5, h * 0.7, 30)
    bird(ctx, w * 0.72, h * 0.36, 0.9)
  },
  晚: (ctx, w, h) => {
    sky(ctx, w, h, '#24345a')
    moon(ctx, w * 0.72, h * 0.3, 22)
    ground(ctx, w, h, '#3a4a38', 0.86)
    house(ctx, w * 0.4, h * 0.82, 1)
    disc(ctx, w * 0.46, h * 0.62, 6, 6, '#ffe08a')
  },
  看: (ctx, w, h) => {
    meadow(ctx, w, h)
    flower(ctx, w * 0.74, h * 0.7, 1.3)
    person(ctx, w * 0.34, h * 0.8, 1.15, 'girl', 'look')
  },
  听: (ctx, w, h) => {
    meadow(ctx, w, h)
    person(ctx, w * 0.38, h * 0.8, 1.2, 'girl', 'hear')
    ctx.save()
    ctx.strokeStyle = '#1d6fad'
    ctx.lineWidth = 6
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.arc(w * 0.62, h * 0.4, 16, -1, 1)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(w * 0.62, h * 0.4, 28, -0.9, 0.9)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(w * 0.62, h * 0.4, 40, -0.8, 0.8)
    ctx.stroke()
    ctx.restore()
  },
  说: (ctx, w, h) => {
    meadow(ctx, w, h)
    person(ctx, w * 0.36, h * 0.8, 1.15, 'girl')
    roundBox(ctx, w * 0.52, h * 0.28, 70, 40, 16, '#fffaf0')
    ball(ctx, w * 0.62, h * 0.42, 4, '#e2b56e')
    ball(ctx, w * 0.72, h * 0.42, 4, '#e2b56e')
    ball(ctx, w * 0.82, h * 0.42, 4, '#e2b56e')
  },
  走: (ctx, w, h) => {
    meadow(ctx, w, h)
    disc(ctx, w * 0.28, h * 0.74, 8, 4, '#c48955')
    disc(ctx, w * 0.4, h * 0.7, 8, 4, '#c48955')
    person(ctx, w * 0.62, h * 0.8, 1.2, 'boy')
  },
  跑: (ctx, w, h) => {
    meadow(ctx, w, h)
    ctx.save()
    ctx.translate(w * 0.55, h * 0.78)
    ctx.rotate(-0.35)
    person(ctx, 0, 0, 1.15, 'girl')
    ctx.restore()
    ctx.strokeStyle = '#fffaf0'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.moveTo(w * 0.22, h * 0.48)
    ctx.lineTo(w * 0.4, h * 0.52)
    ctx.moveTo(w * 0.18, h * 0.6)
    ctx.lineTo(w * 0.36, h * 0.64)
    ctx.stroke()
  },
  吃: (ctx, w, h) => {
    meadow(ctx, w, h)
    person(ctx, w * 0.36, h * 0.8, 1.15, 'girl')
    bowl(ctx, w * 0.68, h * 0.66, 1.2)
  },
  喝: (ctx, w, h) => {
    meadow(ctx, w, h)
    person(ctx, w * 0.36, h * 0.8, 1.15, 'boy')
    cup(ctx, w * 0.68, h * 0.58, 1.4)
  },
  睡: (ctx, w, h) => {
    sky(ctx, w, h, '#24345a')
    moon(ctx, w * 0.78, h * 0.24, 16)
    ground(ctx, w, h, '#6a7a88', 0.9)
    sleeper(ctx, w * 0.42, h * 0.7, 1.4)
  },
  笑: (ctx, w, h) => {
    sky(ctx, w, h, '#fff1d4')
    face(ctx, w * 0.5, h * 0.5, 62, 'smile')
  },
  哭: (ctx, w, h) => {
    sky(ctx, w, h, '#d8e8f5')
    face(ctx, w * 0.5, h * 0.48, 62, 'sad')
  },
  爱: (ctx, w, h) => {
    meadow(ctx, w, h)
    person(ctx, w * 0.3, h * 0.8, 1)
    person(ctx, w * 0.7, h * 0.8, 1, 'boy')
    heart(ctx, w * 0.5, h * 0.4, 1.3)
  },
  家: (ctx, w, h) => {
    meadow(ctx, w, h)
    house(ctx, w * 0.5, h * 0.78, 1.8)
  },
  友: (ctx, w, h) => {
    meadow(ctx, w, h)
    person(ctx, w * 0.38, h * 0.8, 1.15, 'girl')
    person(ctx, w * 0.64, h * 0.8, 1.15, 'boy')
  },
  好: (ctx, w, h) => {
    sky(ctx, w, h, '#fff6ea')
    hand(ctx, w * 0.5, h * 0.62, 2, true)
  }
}

function starClay(ctx: Ctx, x: number, y: number, r: number): void {
  ctx.beginPath()
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5
    const b = a + Math.PI / 5
    const ox = x + Math.cos(a) * r
    const oy = y + Math.sin(a) * r
    const ix = x + Math.cos(b) * r * 0.42
    const iy = y + Math.sin(b) * r * 0.42
    if (i === 0) ctx.moveTo(ox, oy)
    else ctx.lineTo(ox, oy)
    ctx.lineTo(ix, iy)
  }
  ctx.closePath()
  const g = ctx.createRadialGradient(x - r * 0.2, y - r * 0.3, 2, x, y, r)
  g.addColorStop(0, '#fffaf0')
  g.addColorStop(1, '#ffd257')
  ctx.fillStyle = g
  ctx.fill()
}

export function hanziPictureChars(): string[] {
  return Object.keys(SCENES)
}

export function drawHanziPicture(ctx: Ctx, char: string, w: number, h: number): void {
  const scene = SCENES[char]
  if (!scene) return
  ctx.clearRect(0, 0, w, h)
  scene(ctx, w, h)
  sunWash(ctx, w, h)
}
