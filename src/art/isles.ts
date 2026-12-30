import { P } from './palette'
import { archDoor, disc, ball, roof, slab, cylinder, shadow, star, type Ctx } from './clay'
import { drawClayBoat } from './boat'
import { ISLES, isleById, type IsleDef } from '../game/world'

function isleBase(ctx: Ctx, cx: number, cy: number, landR: number, grassR: number) {
  shadow(ctx, cx, cy + landR * 0.42, landR * 0.92, landR * 0.28, 0.2)
  disc(ctx, cx, cy, landR, landR * 0.62, P('#f3d7a2'))
  disc(ctx, cx, cy - 6, grassR, grassR * 0.62, P('#7ed15f'))
}

/** 放大前各岛的 landR，岛上的房子、牌子、贝壳、小船按 landR 的比例一起放大。 */
const OLD_LAND_R: Record<IsleDef['id'], number> = { hanzi: 100, pinyin: 142, english: 138, shell: 132 }

/** 把画笔移到岛中心并按放大倍数缩放，之后用放大前的相对坐标画。 */
function onIsle(ctx: Ctx, isle: IsleDef, paint: () => void) {
  const s = isle.landR / OLD_LAND_R[isle.id]
  ctx.save()
  ctx.translate(isle.cx, isle.cy)
  ctx.scale(s, s)
  paint()
  ctx.restore()
}

/* ---- V1.0 重做新增的小装饰：都画在放大前的相对坐标里，随岛一起缩放 ---- */

function isleTree(ctx: Ctx, x: number, y: number, s = 1) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(s, s)
  shadow(ctx, 0, 30, 16, 5, 0.16)
  cylinder(ctx, 0, 14, 4, 16, P('#c48955'))
  ball(ctx, -10, 8, 11, P('#3f9f38'))
  ball(ctx, 10, 9, 10, P('#348c32'))
  ball(ctx, 0, 0, 13, P('#6bcf55'))
  ball(ctx, -4, -5, 5.5, P('#98e184'))
  ctx.restore()
}

function isleBush(ctx: Ctx, x: number, y: number, s = 1) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(s, s)
  shadow(ctx, 0, 9, 13, 4, 0.14)
  ball(ctx, -7, 3, 7, P('#46a83c'))
  ball(ctx, 7, 3, 6.5, P('#3b9840'))
  ball(ctx, 0, -2, 8, P('#74d45c'))
  ctx.restore()
}

function isleFlower(ctx: Ctx, x: number, y: number, color: string, s = 1) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(s, s)
  for (const [px, py] of [
    [0, -2.6],
    [2.4, -0.7],
    [1.5, 2.1],
    [-1.5, 2.1],
    [-2.4, -0.7]
  ] as Array<[number, number]>) {
    ball(ctx, px, py, 1.9, color)
  }
  ball(ctx, 0, 0, 1.4, P('#ffd257'))
  ctx.restore()
}

/** 每座岛通用的花丛点缀，位置避开中央地标与南侧小船。 */
function isleGarden(ctx: Ctx, flowers: Array<[number, number, string]>) {
  isleTree(ctx, -58, -22, 0.9)
  isleTree(ctx, 60, -16, 0.75)
  isleBush(ctx, -44, 26, 0.9)
  isleBush(ctx, 48, 30, 0.8)
  for (const [x, y, c] of flowers) isleFlower(ctx, x, y, c)
}

/** 主岛四周的四座小岛：V1.0 轻拟物 3D 卡通，结构与旧版一致，配色与装饰整组重做。 */
export function drawSatelliteIslands(ctx: Ctx) {
  for (const isle of ISLES) {
    isleBase(ctx, isle.cx, isle.cy, isle.landR, isle.grassR)
  }

  const hanzi = isleById('hanzi')
  onIsle(ctx, hanzi, () => {
    isleGarden(ctx, [
      [-30, 34, P('#ff8fb3')],
      [26, 36, P('#ffd257')],
      [58, 10, P('#b98ef0')]
    ])
    // 识字小屋：奶油墙 + 橙屋顶 + 拱门，招牌「字」保留
    slab(ctx, -36, -28, 72, 46, 10, P('#fff6ea'), 8)
    roof(ctx, -46, -58, 92, 28, P('#e07a4a'))
    archDoor(ctx, 14, -6, 16, 24, P('#3fb7ad'))
    slab(ctx, -30, -20, 34, 26, 6, P('#fffaf0'), 3)
    ctx.fillStyle = P('#6b3a22')
    ctx.font = '700 22px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('字', -13, 1)
    drawClayBoat(ctx, -hanzi.landR * 0.05 * (OLD_LAND_R.hanzi / hanzi.landR), hanzi.landR * 0.5 * (OLD_LAND_R.hanzi / hanzi.landR), 0.26)
  })

  const pinyin = isleById('pinyin')
  onIsle(ctx, pinyin, () => {
    isleGarden(ctx, [
      [-34, 32, P('#ffd257')],
      [30, 34, P('#ff8fb3')],
      [-60, 6, P('#fff8ec')]
    ])
    // 拼音圆台：ā 主牌 + 两侧声调小圆牌
    disc(ctx, 0, 8, 34, 34, P('#fffaf0'))
    ctx.fillStyle = P('#5b3a1e')
    ctx.font = '700 22px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('ā', 0, 16)
    ball(ctx, -48, 18, 10, P('#ffd0dc'))
    ball(ctx, 48, 16, 10, P('#c9ecff'))
    ctx.font = '700 11px sans-serif'
    ctx.fillText('á', -48, 22)
    ctx.fillText('ǎ', 48, 20)
    drawClayBoat(ctx, 0, pinyin.landR * 0.52 * (OLD_LAND_R.pinyin / pinyin.landR), 0.3)
  })

  const english = isleById('english')
  onIsle(ctx, english, () => {
    isleGarden(ctx, [
      [-40, 34, P('#ff8fb3')],
      [44, 32, P('#ffd257')],
      [62, 12, P('#fff8ec')]
    ])
    // 字母牌略往下移，避免站在招牌旁时被游玩视角顶部裁掉；V1.0 加了木质牌面
    const sign = (x: number, y: number, h: number, letter: string) => {
      cylinder(ctx, x, y, 3, h, P('#e0b56a'))
      slab(ctx, x - 11, y - 20, 22, 18, 5, P('#fffaf0'), 3)
      ctx.fillStyle = P('#5b3a1e')
      ctx.font = '800 13px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(letter, x, y - 6)
    }
    sign(-28, -6, 46, 'A')
    sign(4, 0, 40, 'B')
    sign(34, 6, 34, 'C')
    star(ctx, -52, -26, 5, P('#ffd257'))
    drawClayBoat(ctx, 18, english.landR * 0.46 * (OLD_LAND_R.english / english.landR), 0.28)
  })

  const shell = isleById('shell')
  onIsle(ctx, shell, () => {
    // 贝壳湾：沙色为主，草地点缀靠边，贝壳整组加大
    isleTree(ctx, -56, -24, 0.8)
    isleBush(ctx, 52, -20, 0.8)
    isleFlower(ctx, -40, 26, P('#ff8fb3'))
    isleFlower(ctx, 44, 28, P('#ffd257'))
    disc(ctx, -24, 8, 16, 10, P('#fff6ea'))
    disc(ctx, 6, 16, 14, 9, P('#ffd0dc'))
    disc(ctx, 28, 6, 12, 8, P('#c9ecff'))
    ball(ctx, -8, -16, 8, P('#ffe08a'))
    // 海星移到沙滩上，避免被南侧小船船身盖住
    star(ctx, 74, 30, 6, P('#ff9a5a'))
    star(ctx, -70, 22, 4.5, P('#f6a6d8'))
    drawClayBoat(ctx, 40, -shell.landR * 0.15 * (OLD_LAND_R.shell / shell.landR), 0.28)
  })
}