/** 角色几何与配色：团团的三个识别特征、豆豆的服装辨识度都锁定在这里。 */

/** 团团：炭黑绒毛小狗，头约占整体高度六成。 */
export const DOG_VIEW = { w: 140, h: 132 }
export const DOG_TOP = 4
export const DOG_GROUND = 126
export const DOG_HEIGHT = DOG_GROUND - DOG_TOP
export const DOG_HEAD_RATIO = 0.6
export const DOG_HEAD_H = DOG_HEIGHT * DOG_HEAD_RATIO
export const DOG_HEAD = {
  cx: 70,
  cy: DOG_TOP + DOG_HEAD_H / 2,
  rx: 38,
  ry: DOG_HEAD_H / 2
}

/** 毛发用深炭灰打底，灰紫高光与边缘光把层次拉开，避免糊成一团黑。 */
export const DOG_PALETTE = {
  fur: '#2f303c',
  furDeep: '#1e1f28',
  furTop: '#4c4d63',
  sheen: '#5a5578',
  ear: '#262733',
  earInner: '#3b3b4b',
  rim: '#a7a2c4',
  muzzle: '#f6e2c2',
  muzzleDeep: '#e6cda7',
  nose: '#23232d',
  collar: '#2bb8a8',
  bell: '#f2c14e',
  paw: '#e6d3b2',
  blush: '#e89a9a',
  scarf: '#e8453c',
  bow: '#ff8fa8',
  pink: '#ff9ab8',
  petal: '#fff8ec',
  leaf: '#5cbf58',
  cape: '#4a7fe0',
  star: '#ffe066',
  bee: '#ffd23e',
  wing: '#ffffff'
} as const

/** 豆豆：约 2.5 头身，黄色草帽配红帽带、棕色双辫、红色背带裙。 */
export const GIRL_VIEW = { w: 120, h: 152 }
export const GIRL_TOP = 6
export const GIRL_GROUND = 146
export const GIRL_HEIGHT = GIRL_GROUND - GIRL_TOP
export const GIRL_HEADS_TALL = 2.5
export const GIRL_HEAD_H = GIRL_HEIGHT / GIRL_HEADS_TALL
export const GIRL_HEAD = {
  cx: 60,
  cy: GIRL_TOP + GIRL_HEAD_H - 20,
  rx: 26,
  ry: 20
}

export const GIRL_PALETTE = {
  skin: '#ffd0b4',
  hair: '#8a5434',
  hairLite: '#b0784c',
  dress: '#ef4b42',
  dressDeep: '#d63b36',
  shirt: '#fff6ea',
  hat: '#f6d056',
  hatDeep: '#e0b03a',
  band: '#ef4b42',
  shoe: '#e4453c',
  sole: '#fff6ea',
  sock: '#fff8f0',
  nose: '#e3a184',
  mouth: '#c45242',
  blush: '#ff8f9e'
} as const
