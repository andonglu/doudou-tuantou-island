import type { MealTask, MealSlotId } from './types'

export const MEAL_SLOT_ORDER: MealSlotId[] = ['staple', 'protein', 'veg', 'fruit', 'dairy']

export const MEAL_TASKS: MealTask[] = [
  {
    id: 'bf-1',
    title: '元气早餐一',
    mealTime: '早餐',
    prompt: '早晨要有力气上幼儿园：请搭 1 份主食、1 份蛋白质食物、1 杯奶。',
    slots: ['staple', 'protein', 'dairy']
  },
  {
    id: 'bf-2',
    title: '清爽早餐二',
    mealTime: '早餐',
    prompt: '换换花样：请搭 1 份主食、1 份蛋白质食物、1 份水果。',
    slots: ['staple', 'protein', 'fruit']
  },
  {
    id: 'bf-3',
    title: '彩虹早餐三',
    mealTime: '早餐',
    prompt: '早餐想吃得更丰富：请搭 1 份主食、1 份蛋白质食物、1 份奶和 1 份水果。',
    slots: ['staple', 'protein', 'dairy', 'fruit']
  },
  {
    id: 'lu-1',
    title: '午饭小高手一',
    mealTime: '午餐',
    prompt: '午饭要吃饱吃好：请搭 1 份主食、1 份蛋白质食物、1 份蔬菜、1 份水果。',
    slots: ['staple', 'protein', 'veg', 'fruit']
  },
  {
    id: 'lu-2',
    title: '午饭小高手二',
    mealTime: '午餐',
    prompt: '下午要去户外玩耍，午饭不能马虎：请搭 1 份主食、1 份蛋白质食物、1 份蔬菜、1 份奶。',
    slots: ['staple', 'protein', 'veg', 'dairy']
  },
  {
    id: 'lu-3',
    title: '彩虹餐盘挑战',
    mealTime: '午餐',
    prompt: '挑战满满一盘彩虹：1 份主食、1 份蛋白质食物、1 份蔬菜、1 份水果、1 份奶都要齐！',
    slots: ['staple', 'protein', 'veg', 'fruit', 'dairy']
  },
  {
    id: 'dn-1',
    title: '暖暖晚餐一',
    mealTime: '晚餐',
    prompt: '晚上肠胃要轻松一点：请搭 1 份主食、1 份蛋白质食物、1 份蔬菜。',
    slots: ['staple', 'protein', 'veg']
  },
  {
    id: 'dn-2',
    title: '暖暖晚餐二',
    mealTime: '晚餐',
    prompt: '请搭 1 份主食、1 份蛋白质食物、1 份蔬菜和 1 份水果，饭后去散散步吧。',
    slots: ['staple', 'protein', 'veg', 'fruit']
  },
  {
    id: 'dn-3',
    title: '全家晚餐小管家',
    mealTime: '晚餐',
    prompt: '当一次全家小管家：1 份主食、1 份蛋白质食物、1 份蔬菜、1 份奶，安排得妥妥当当！',
    slots: ['staple', 'protein', 'veg', 'dairy']
  }
]

export const MEAL_TASK_MAP: Record<string, MealTask> = Object.fromEntries(
  MEAL_TASKS.map((t) => [t.id, t])
)
