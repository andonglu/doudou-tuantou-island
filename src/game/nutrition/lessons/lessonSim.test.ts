import { describe, expect, it } from 'vitest'
import { FOOD_MAP, FOOD_CATEGORIES } from '../foods'
import { NUTRIENT_MAP } from '../nutrients'
import { isBodyPartId } from '../bodySystems'
import { LESSONS, LESSON_IDS, LESSON_VOICE_TEXTS } from './lessons'
import {
  computeBoneSim,
  computeFireCurve,
  computeIronSim,
  isEnergyFuelFood,
  collectFoodMatches,
  tasteGroupOf,
  RAINBOW_GROUPS,
  RAINBOW_TRAY_FOOD_IDS,
  rainbowGroupForFood
} from './lessonSim'

const FORBIDDEN = /治疗|治病|治愈|一定能治|肯定得病/

describe('营养模拟小实验的因果规律（不能做成假按钮）', () => {
  it('钙砖+维D：不开维 D 时即使 12 车砖也达不到 90% 目标，开维 D 后达标', () => {
    const withoutDMax = computeBoneSim(12, false)
    const withD = computeBoneSim(12, true)
    expect(withoutDMax.boneStrength).toBeLessThan(90)
    expect(withD.boneStrength).toBeGreaterThanOrEqual(90)
    expect(withD.absorbedCount).toBeGreaterThan(withoutDMax.absorbedCount)
  })

  it('铁+维C：同样铁原料在维 C 帮助下产氧效率更高，达到目标值', () => {
    const low = computeIronSim(5, false)
    const high = computeIronSim(5, true)
    expect(low.oxygenPct).toBeLessThan(high.oxygenPct)
    expect(computeIronSim(8, true).oxygenPct).toBeGreaterThanOrEqual(80)
  })

  it('糖块火苗短促 vs 主食炭火持久；主食分类与图鉴一致', () => {
    expect(computeFireCurve('sugar', 3).seconds).toBeLessThan(computeFireCurve('staple', 3).seconds)
    expect(isEnergyFuelFood('rice')).toBe(true)
    expect(isEnergyFuelFood('milk')).toBe(false)
    expect(collectFoodMatches('tofu', 'calcium')).toBe(true)
    expect(collectFoodMatches('beef', 'iron')).toBe(true)
    expect(collectFoodMatches('apple', 'iron')).toBe(false)
  })

  it('尝味五类分组与彩虹五色组都有足够的有效食物', () => {
    const groups = new Set(
      ['rice', 'egg', 'broccoli', 'apple', 'milk'].map((id) => tasteGroupOf(id))
    )
    expect(groups.size).toBe(5)
    for (const g of RAINBOW_GROUPS) {
      for (const id of g.foodIds) expect(FOOD_MAP[id], `${g.id} -> ${id}`).toBeTruthy()
    }
    expect(RAINBOW_GROUPS.length).toBe(5)
    for (const id of RAINBOW_TRAY_FOOD_IDS) {
      expect(FOOD_MAP[id]).toBeTruthy()
      expect(rainbowGroupForFood(id)).toBeTruthy()
    }
    for (const g of RAINBOW_GROUPS) {
      expect(RAINBOW_TRAY_FOOD_IDS.filter((id) => rainbowGroupForFood(id)?.id === g.id).length).toBeGreaterThanOrEqual(2)
    }
  })
})

describe('生动课堂规范硬性检查（docs/lively-lesson-design-spec.md）', () => {
  it('课程 id 唯一，每课总幕数 5～6 幕（含最后授勋幕），实质操作幕 ≥ 3 且 story ≤ 2', () => {
    expect(new Set(LESSON_IDS).size).toBe(LESSONS.length)
    expect(LESSONS.length).toBeGreaterThanOrEqual(4)
    for (const lesson of LESSONS) {
      const totalScenes = lesson.scenes.length + 1 // +1 为内置授勋庆祝幕
      expect(totalScenes).toBeGreaterThanOrEqual(5)
      expect(totalScenes).toBeLessThanOrEqual(6)
      const activeScenes = lesson.scenes.filter((s) => s.kind !== 'story').length
      const storyScenes = lesson.scenes.filter((s) => s.kind === 'story').length
      expect(activeScenes).toBeGreaterThanOrEqual(3)
      expect(storyScenes).toBeLessThanOrEqual(2)
    }
  })

  it('每句旁白 ≤ 48 字、常驻提示 ≤ 30 字，所有引用 id 有效，无医疗承诺违禁词', () => {
    for (const lesson of LESSONS) {
      expect(FOOD_MAP[lesson.coverFoodId]).toBeTruthy()
      expect(lesson.motto.length).toBeLessThanOrEqual(40)
      const sceneIds = new Set<string>()
      for (const scene of lesson.scenes) {
        expect(sceneIds.has(scene.id)).toBe(false)
        sceneIds.add(scene.id)
        expect(scene.tip.length, `${scene.id} tip 超长: ${scene.tip}`).toBeLessThanOrEqual(30)
        expect(scene.narrations.length).toBeGreaterThanOrEqual(1)
        expect(scene.narrations.length).toBeLessThanOrEqual(4)
        for (const n of scene.narrations) {
          expect(n.text.length, `旁白超长: ${n.text}`).toBeLessThanOrEqual(48)
          expect(n.text).not.toMatch(FORBIDDEN)
        }
        if (scene.task.kind !== 'tapTrigger' && 'foodIds' in scene.task) {
          for (const id of scene.task.foodIds) expect(FOOD_MAP[id], `${scene.id} foodId ${id}`).toBeTruthy()
        }
        if (scene.task.kind === 'collectFood') {
          const mode = scene.task.mode
          const correctCount = scene.task.foodIds.filter((id) => collectFoodMatches(id, mode)).length
          expect(correctCount).toBeGreaterThanOrEqual(scene.task.targetCount)
        }
      }
      expect(FOOD_CATEGORIES.length).toBe(8)
      expect(Object.keys(NUTRIENT_MAP).length).toBe(9)
      expect(isBodyPartId('bone')).toBe(true)
    }
  })

  it('全部剧情语音文案非空且已纳入离线语音清单', () => {
    expect(LESSON_VOICE_TEXTS.length).toBeGreaterThan(40)
    for (const t of LESSON_VOICE_TEXTS) {
      expect(t.length).toBeGreaterThan(0)
      expect(t).not.toMatch(FORBIDDEN)
    }
  })
})
