import { shade, tint } from './pigment'
import {
  archDoor,
  ball,
  clayRoad,
  cylinder,
  disc,
  grain,
  mulberry32,
  paintPath,
  shadow,
  slab,
  star,
  sunWash,
  type Ctx
} from './clay'

export const ELF_FIREFLIES: Array<[number, number]> = [
  [150, 270],
  [282, 352],
  [478, 268],
  [552, 560],
  [726, 300],
  [826, 356],
  [1016, 276],
  [1140, 388],
  [232, 574],
  [430, 620],
  [892, 598],
  [1052, 562]
]

const GLOW_FLOWERS: Array<[number, number, string]> = [
  [180, 430, '#ffe066'],
  [240, 480, '#ff9ad5'],
  [310, 420, '#9fe8ff'],
  [500, 610, '#ffd257'],
  [760, 618, '#ff9ad5'],
  [840, 430, '#ffe066'],
  [1080, 440, '#9fe8ff'],
  [1130, 500, '#ff9ad5'],
  [160, 620, '#9fe8ff'],
  [980, 630, '#ffe066'],
  [470, 560, '#ff9ad5'],
  [880, 336, '#ffe066']
]

function glow(ctx: Ctx, x: number, y: number, r: number, color: string) {
  ctx.save()
  ctx.globalAlpha = 0.28
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(x, y, r * 2.4, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
  ball(ctx, x, y, r, color)
}

function elfFigure(ctx: Ctx, x: number, y: number, s: number, hair: string, robe: string, lantern: boolean) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(s, s)
  shadow(ctx, 42, 90, 30, 8, 0.28)
  if (lantern) {
    cylinder(ctx, 8, 28, 2.2, 48, '#c48955')
    glow(ctx, 8, 26, 8, '#ffe066')
  }
  ball(ctx, 34, 84, 7, '#8a5a35', 0.55)
  ball(ctx, 52, 84, 7, '#8a5a35', 0.55)
  ctx.beginPath()
  ctx.moveTo(20, 86)
  ctx.quadraticCurveTo(12, 50, 42, 44)
  ctx.quadraticCurveTo(72, 50, 64, 86)
  ctx.closePath()
  const g = ctx.createLinearGradient(20, 44, 64, 86)
  g.addColorStop(0, tint(robe, 0.35))
  g.addColorStop(0.5, robe)
  g.addColorStop(1, shade(robe, 0.28))
  ctx.fillStyle = g
  ctx.fill()
  ctx.strokeStyle = '#ffd257'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(28, 64)
  ctx.quadraticCurveTo(42, 70, 56, 64)
  ctx.stroke()
  ball(ctx, 18, 36, 7, '#ffe0c2', 0.72)
  ball(ctx, 66, 36, 7, '#ffe0c2', 0.72)
  ball(ctx, 42, 22, 16, hair)
  ball(ctx, 42, 36, 17, '#ffe0c2')
  ball(ctx, 42, 20, 8, hair, 0.7)
  ball(ctx, 34, 36, 2.3, '#2b1b12')
  ball(ctx, 50, 36, 2.3, '#2b1b12')
  ball(ctx, 28, 42, 3.2, '#ff9aa8', 0.7)
  ball(ctx, 56, 42, 3.2, '#ff9aa8', 0.7)
  ctx.restore()
}

function mushroomHouse(
  ctx: Ctx,
  ox: number,
  oy: number,
  cap: string,
  capPath: string,
  stemX: number,
  doorColor: string
) {
  ctx.save()
  ctx.translate(ox, oy)
  shadow(ctx, 110, 168, 100, 18, 0.26)
  slab(ctx, stemX, 96, 110, 72, 18, '#fff1d6', 8)
  paintPath(ctx, capPath, cap, 0, 0, 220, 120)
  ball(ctx, 56, 54, 11, '#fff8ec')
  ball(ctx, 108, 34, 13, '#fff8ec')
  ball(ctx, 156, 58, 10, '#fff8ec')
  archDoor(ctx, stemX + 26, 112, 52, 56, doorColor)
  ball(ctx, stemX + 64, 142, 4, '#b98046')
  ctx.restore()
}

function drawElf(ctx: Ctx) {
  const sky = ctx.createLinearGradient(0, 0, 0, 280)
  sky.addColorStop(0, '#2a3878')
  sky.addColorStop(0.6, '#5a78c4')
  sky.addColorStop(1, '#7eb6d8')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, 1280, 300)
  const rnd = mulberry32(8)
  for (let i = 0; i < 28; i++) {
    glow(ctx, 40 + rnd() * 1200, 16 + rnd() * 140, 1.6 + rnd() * 1.8, '#fff6d0')
  }
  ctx.save()
  ctx.globalAlpha = 0.35
  ctx.fillStyle = '#fff3c4'
  ctx.beginPath()
  ctx.arc(1122, 76, 58, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
  ball(ctx, 1122, 76, 30, '#fff6d4')

  ctx.beginPath()
  ctx.moveTo(0, 256)
  ctx.quadraticCurveTo(200, 196, 420, 234)
  ctx.quadraticCurveTo(640, 190, 860, 230)
  ctx.quadraticCurveTo(1080, 194, 1280, 250)
  ctx.lineTo(1280, 720)
  ctx.lineTo(0, 720)
  ctx.closePath()
  const ground = ctx.createLinearGradient(0, 200, 0, 720)
  ground.addColorStop(0, '#6ed8aa')
  ground.addColorStop(0.55, '#3aaa8c')
  ground.addColorStop(1, '#2b8874')
  ctx.fillStyle = ground
  ctx.fill()
  ctx.globalAlpha = 0.35
  ctx.fillStyle = '#8ae6bc'
  ctx.beginPath()
  ctx.ellipse(640, 480, 420, 160, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.globalAlpha = 1

  clayRoad(ctx, 'M 640 730 C 640 660 620 600 640 520', 72, '#8fd4be', '#e7fff3')
  clayRoad(ctx, 'M 600 500 C 520 484 470 476 420 486', 62, '#8fd4be', '#e7fff3')
  clayRoad(ctx, 'M 690 500 C 760 482 850 478 940 492', 62, '#8fd4be', '#e7fff3')
  clayRoad(ctx, 'M 640 452 C 640 400 640 350 640 300', 56, '#9ad8c4', '#f2fff6')

  ball(ctx, 20, 340, 78, '#2a7a6a')
  ball(ctx, 78, 300, 52, '#348a78')
  cylinder(ctx, 12, 360, 20, 160, '#6a4a3a')
  ball(ctx, 1210, 330, 80, '#2a7a6a')
  ball(ctx, 1160, 280, 50, '#348a78')
  cylinder(ctx, 1248, 360, 20, 160, '#6a4a3a')

  ctx.save()
  ctx.translate(640, 190)
  shadow(ctx, 0, 136, 150, 26, 0.28)
  ctx.beginPath()
  ctx.moveTo(-58, 132)
  ctx.quadraticCurveTo(-30, 60, -36, -6)
  ctx.lineTo(36, -6)
  ctx.quadraticCurveTo(30, 60, 58, 132)
  ctx.closePath()
  const wood = ctx.createLinearGradient(-58, -6, 58, 132)
  wood.addColorStop(0, '#8a6248')
  wood.addColorStop(0.5, '#6b4a3a')
  wood.addColorStop(1, '#4a3028')
  ctx.fillStyle = wood
  ctx.fill()
  ball(ctx, -110, -40, 78, '#2c7a68')
  ball(ctx, 114, -44, 76, '#2c7a68')
  ball(ctx, 0, -86, 92, '#3c9a82')
  ball(ctx, -48, -112, 52, '#52c0a0')
  ball(ctx, 50, -58, 58, '#46b090')
  glow(ctx, -90, -64, 4.5, '#ffe58a')
  glow(ctx, -30, -140, 4.5, '#ffe58a')
  glow(ctx, 46, -112, 4.2, '#ff9ad5')
  glow(ctx, 100, -60, 4.2, '#ffe58a')
  archDoor(ctx, -24, 64, 48, 68, '#ffe9a8')
  ball(ctx, 0, 100, 4, '#ffd257')
  for (const [x, y] of [
    [-140, 8],
    [-90, -20],
    [90, -20],
    [140, 8]
  ] as Array<[number, number]>) {
    cylinder(ctx, x, y - 18, 1.4, 18, '#c9a06a')
    glow(ctx, x, y + 6, 7, '#ffe066')
  }
  ctx.restore()

  mushroomHouse(
    ctx,
    140,
    310,
    '#b67ee8',
    'M 4 98 Q 8 18 105 8 Q 202 18 206 98 Q 105 118 4 98 Z',
    50,
    '#ffe08a'
  )
  mushroomHouse(
    ctx,
    842,
    318,
    '#f0a24a',
    'M 0 106 Q 6 20 118 8 Q 230 20 236 106 Q 118 128 0 106 Z',
    58,
    '#7fe0c8'
  )

  shadow(ctx, 640, 500, 110, 20, 0.2)
  disc(ctx, 640, 482, 120, 42, '#e4e7fb')
  disc(ctx, 640, 474, 92, 30, '#9fe4f8')
  cylinder(ctx, 640, 408, 16, 58, '#ece8f8')
  glow(ctx, 640, 392, 22, '#ffe066')
  star(ctx, 640, 390, 16, '#ffe58a')

  elfFigure(ctx, 360, 406, 1, '#5cc96a', '#49b48a', true)
  elfFigure(ctx, 742, 436, 0.72, '#ff9ad5', '#f0a04b', false)

  ctx.save()
  ctx.translate(540, 672)
  shadow(ctx, 0, 24, 54, 10, 0.22)
  ctx.beginPath()
  ctx.moveTo(-44, 26)
  ctx.lineTo(-44, -4)
  ctx.quadraticCurveTo(-44, -46, 0, -46)
  ctx.quadraticCurveTo(44, -46, 44, -4)
  ctx.lineTo(44, 26)
  ctx.closePath()
  ctx.fillStyle = 'rgba(255, 233, 168, 0.45)'
  ctx.fill()
  ctx.lineWidth = 7
  ctx.strokeStyle = '#ffd257'
  ctx.stroke()
  ball(ctx, -44, 26, 8, '#fff3c2')
  ball(ctx, 44, 26, 8, '#fff3c2')
  ctx.restore()

  for (const [x, y, i] of [
    [470, 640, 0],
    [820, 648, 1],
    [300, 588, 2],
    [1006, 610, 3]
  ] as Array<[number, number, number]>) {
    cylinder(ctx, x, y - 8, 5, 16, '#fff1d6')
    paintPath(
      ctx,
      `M ${x - 16} ${y - 6} Q ${x - 14} ${y - 28} ${x} ${y - 30} Q ${x + 14} ${y - 28} ${x + 16} ${y - 6} Q ${x} ${y} ${x - 16} ${y - 6} Z`,
      i % 2 ? '#ff9ad5' : '#9fe8ff',
      x - 16,
      y - 30,
      32,
      30
    )
  }

  for (const [x, y, c] of GLOW_FLOWERS) {
    glow(ctx, x, y - 5, 4.2, c)
    glow(ctx, x + 5, y, 4, c)
    glow(ctx, x - 4, y + 3, 3.8, c)
    ball(ctx, x, y, 2.8, '#ffd257')
  }

  sunWash(ctx, 1280, 720)
  grain(ctx, 1280, 720, 15)
}

export function paintElf(ctx: Ctx, w: number, h: number) {
  ctx.save()
  ctx.scale(w / 1280, h / 720)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  drawElf(ctx)
  ctx.restore()
}
