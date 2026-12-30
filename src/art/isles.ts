import { disc, ball, roof, slab, cylinder, shadow, type Ctx } from './clay'
import { drawClayBoat } from './boat'
import { ISLES, isleById, type IsleDef } from '../game/world'

function isleBase(ctx: Ctx, cx: number, cy: number, landR: number, grassR: number) {
  shadow(ctx, cx, cy + landR * 0.42, landR * 0.92, landR * 0.28, 0.2)
  disc(ctx, cx, cy, landR, landR * 0.62, '#f3d7a2')
  disc(ctx, cx, cy - 6, grassR, grassR * 0.62, '#7ed15f')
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

/** 主岛四周的四座小岛，都用原来的黏土画法。 */
export function drawSatelliteIslands(ctx: Ctx) {
  for (const isle of ISLES) {
    isleBase(ctx, isle.cx, isle.cy, isle.landR, isle.grassR)
  }

  const hanzi = isleById('hanzi')
  onIsle(ctx, hanzi, () => {
    slab(ctx, -36, -28, 72, 46, 10, '#fff6ea', 8)
    roof(ctx, -46, -58, 92, 28, '#e07a4a')
    ctx.fillStyle = '#6b3a22'
    ctx.font = '700 28px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('字', 0, 2)
    drawClayBoat(ctx, -hanzi.landR * 0.05 * (OLD_LAND_R.hanzi / hanzi.landR), hanzi.landR * 0.5 * (OLD_LAND_R.hanzi / hanzi.landR), 0.26)
  })

  const pinyin = isleById('pinyin')
  onIsle(ctx, pinyin, () => {
    disc(ctx, 0, 8, 34, 34, '#fffaf0')
    ctx.fillStyle = '#5b3a1e'
    ctx.font = '700 22px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('ā', 0, 16)
    ball(ctx, -48, 18, 10, '#ffd0dc')
    ball(ctx, 48, 16, 10, '#c9ecff')
    drawClayBoat(ctx, 0, pinyin.landR * 0.52 * (OLD_LAND_R.pinyin / pinyin.landR), 0.3)
  })

  const english = isleById('english')
  onIsle(ctx, english, () => {
    // 字母牌略往下移，避免站在招牌旁时被游玩视角顶部裁掉
    cylinder(ctx, -28, -6, 3, 46, '#e0b56a')
    cylinder(ctx, 4, 0, 3, 40, '#e0b56a')
    cylinder(ctx, 34, 6, 3, 34, '#e0b56a')
    ctx.fillStyle = '#fffaf0'
    ctx.font = '800 18px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('A', -28, -10)
    ctx.fillText('B', 4, -4)
    ctx.fillText('C', 34, 2)
    drawClayBoat(ctx, 18, english.landR * 0.46 * (OLD_LAND_R.english / english.landR), 0.28)
  })

  const shell = isleById('shell')
  onIsle(ctx, shell, () => {
    disc(ctx, -24, 8, 16, 10, '#fff6ea')
    disc(ctx, 6, 16, 14, 9, '#ffd0dc')
    disc(ctx, 28, 6, 12, 8, '#c9ecff')
    ball(ctx, -8, -16, 8, '#ffe08a')
    drawClayBoat(ctx, 40, -shell.landR * 0.15 * (OLD_LAND_R.shell / shell.landR), 0.28)
  })
}
