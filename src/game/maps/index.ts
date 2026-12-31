/**
 * 按所在地切换地图：主岛 + 四座小岛（V2.1 §13.4）。
 * TownScene 用 useSave.place 查这里拿到当前 MapDef。
 */
import type { PlaceId } from '../world'
import type { MapDef } from './types'
import { ISLAND_MAIN } from './islandMain'
import { ISLE_HANZI } from './isleHanzi'
import { ISLE_PINYIN } from './islePinyin'
import { ISLE_ENGLISH } from './isleEnglish'
import { ISLE_SHELL } from './isleShell'

export const MAP_BY_PLACE: Record<PlaceId, MapDef> = {
  main: ISLAND_MAIN,
  hanzi: ISLE_HANZI,
  pinyin: ISLE_PINYIN,
  english: ISLE_ENGLISH,
  shell: ISLE_SHELL
}
