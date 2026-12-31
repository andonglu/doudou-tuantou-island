/**
 * 地图区域色板——V2.0 §2。
 * 品牌基础色与 V1.0 一致（§2.1），各生物群系另给环境色（§2.2）。
 */

/** §2.1 品牌基础色。 */
export const C = {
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

/**
 * 城镇（草绿 / 暖米白 + 天空蓝 / 木棕 + 橙黄）。
 * 品牌基础色一并并入，道具 / 建筑可直接取用，保证 §2.1 全站同色。
 */
export const TOWN = {
  ...C,
  grass: '#8FCB7E',
  grassAlt: '#9CD489',
  grassDark: '#78B96C',
  dirt: '#C9A87C',
  road: '#E4CFA4',
  roadEdge: '#D2B888',
  stone: '#C3CBD2',
  wood: '#B98A5E',
  woodDark: '#9A6F49',
  wall: '#FFF1DA',
  wallAlt: '#F7E3C6',
  roofRed: '#E8836F',
  roofBlue: '#6FA9D8',
  roofGreen: '#7FC0A0',
  water: '#7FC6E8',
  waterDeep: '#63B9E8',
  sand: '#F0DDB4',
  leaf: '#6FBF7E',
  leafDeep: '#57A86C',
  trunk: '#A8794F'
} as const

/** 海滩（沙黄 / 海蓝 + 浅青 / 米白 + 珊瑚橙）。 */
export const BEACH = {
  sand: '#F2DFB6',
  sandAlt: '#EBD3A2',
  sea: '#79C4E6',
  seaDeep: '#5FB2DC',
  foam: '#E8F6FB',
  coral: '#F08A6A',
  shellPink: '#F6C0C8',
  palm: '#6DBE86'
} as const

/** 森林（中绿 / 浅绿 + 木棕 / 苔藓绿 + 花粉 / 黄）。 */
export const FOREST = {
  grass: '#7CC178',
  canopy: '#63B378',
  canopyDeep: '#4E9C68',
  moss: '#8FBF74',
  trunk: '#9E7248'
} as const