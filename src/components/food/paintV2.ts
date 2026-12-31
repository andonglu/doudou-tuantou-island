/**
 * 营养与身体配图的 V2.0 手绘语言常量。
 *
 * 与地图渲染原语 `src/art/iso/paint.ts`（LINE_W / INK）保持同一套约定，
 * 但那边是 Canvas 2D 的只读参考区，这里只把数值复刻到 SVG，不去改它。
 *
 * - 描边：统一粗细的暖棕墨线（不是黑描边、也不是每张图不同粗细，§1.3）。
 * - 光照：固定左上主光，阴影暖棕、柔和、偏右下（§12.2）。
 * - 体积：靠色块分层（亮部 / 底色 / 暗部）而不是球体径向渐变（§1.3 禁过度渐变、塑料高光）。
 * - 色板：取 §2.1 品牌基础色与同色系浅深阶，收敛高饱和大红 / 大蓝。
 */
import type { BodyPartId } from '../../game/nutrition/types'

/** 统一描边粗细（SVG viewBox 单位；与 paint.ts 的 LINE_W=1.7 同一量级）。 */
export const INK_W = 1.7
/** 更淡的内部结构线。 */
export const INK_SOFT_W = 1.1
/** 暖棕墨线。 */
export const INK = '#594638'
/** 半透明墨线，描在色块上能柔和融入而不是硬边。 */
export const INK_60 = 'rgba(89, 70, 56, 0.6)'
/** 内部结构线。 */
export const INK_26 = 'rgba(89, 70, 56, 0.26)'
/** 暖棕阴影色（RGB 分量，方便拼 rgba）。 */
export const SHADOW = '89, 70, 56'

/** V2.0 §2.1 品牌基础色。 */
export const V2 = {
  primary: '#63B9E8',
  action: '#FFAA55',
  cream: '#FFF5DF',
  success: '#77C99A',
  pink: '#F49AA5',
  purple: '#A99AE8',
  sky: '#A8DDF3',
  yellow: '#FFD76B',
  text: '#594638',
  surfaceMuted: '#E9F2F5'
} as const

/** 身体部位代表色（收敛后的中等饱和度，用于引线 / 高亮环 / 图标主色）。 */
export const PART_TONE: Record<BodyPartId, string> = {
  eye: '#5C8EE0',
  teeth: '#6FB8E8',
  bone: '#A9B8CF',
  muscle: '#EE8A74',
  blood: '#E8746C',
  skin: '#E9B283',
  gut: '#67B87A'
}

/** 通用 SVG 描边属性，散开即可用。 */
export const inkStroke = (w: number = INK_W, color: string = INK_60): CSSPropertiesLike => ({
  stroke: color,
  strokeWidth: w,
  strokeLinecap: 'round',
  strokeLinejoin: 'round'
})

type CSSPropertiesLike = {
  stroke: string
  strokeWidth: number
  strokeLinecap: 'round'
  strokeLinejoin: 'round'
}
