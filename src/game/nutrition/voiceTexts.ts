import { FOODS } from './foods'
import { NUTRIENTS } from './nutrients'
import { BODY_PARTS } from './bodySystems'
import { MEAL_TASKS } from './recipes'
import { LESSON_VOICE_TEXTS } from './lessons/lessons'

/** 需要预生成离线 mp3 的营养学习固定文案（口播稿、食物名、任务题面）。 */
export const NUTRITION_VOICE_TEXTS: string[] = [
  ...new Set([
    ...FOODS.flatMap((f) => [f.name, f.voiceText]),
    ...NUTRIENTS.flatMap((n) => [n.name, n.spiritName, n.voiceText]),
    ...BODY_PARTS.flatMap((p) => [p.voiceText, p.explanation]),
    ...MEAL_TASKS.map((t) => t.prompt),
    ...LESSON_VOICE_TEXTS
  ])
]
