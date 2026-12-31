import type { FoodCategoryId, NutrientId } from '../types'

export type LessonSceneKind = 'story' | 'sim' | 'puzzle' | 'action'

export interface LessonNarration {
  text: string
  /** 舞台元素 focus id，讲到这句时高亮它并压暗其余部件 */
  focus?: string
  /** 舞台一次性触发效果 id（如火车启动、骨房晃动） */
  effect?: string
}

export type LessonTask =
  | { kind: 'tapTrigger'; objectName: string; effect: string; hint: string }
  | { kind: 'energyFuel'; targetCharge: number; foodIds: string[] }
  | { kind: 'collectFood'; mode: 'staple' | 'calcium' | 'iron'; targetCount: number; foodIds: string[] }
  | { kind: 'fireLab'; targetSeconds: number }
  | { kind: 'boneLab'; targetStrength: number }
  | { kind: 'ironLab'; targetOxygen: number }
  | { kind: 'bubbleCatch'; flavor: 'oxygen' | 'star' | 'ca'; targetHits: number }
  | { kind: 'tasteLab'; targetVariety: number; foodIds: string[] }
  | { kind: 'rainbowPlate' }

export interface LessonSceneDef {
  id: string
  title: string
  kind: LessonSceneKind
  narrations: LessonNarration[]
  task: LessonTask
  /** 屏幕上常驻的短任务提示，规范要求 ≤ 30 字 */
  tip: string
}

export interface LessonDef {
  id: string
  title: string
  subtitle: string
  /** 选课地图展示的食物 id */
  coverFoodId: string
  accentColor: string
  softColor: string
  badgeTitle: string
  /** 通关口诀 */
  motto: string
  scenes: LessonSceneDef[]
}

export type FoodCategoryCheck = FoodCategoryId
export type NutrientCheck = NutrientId
