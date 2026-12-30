import type { BodyPartId, BodyPartInfo } from './types'

export const BODY_PARTS: BodyPartInfo[] = [
  {
    id: 'eye',
    name: '眼睛',
    emoji: '👀',
    nutrientIds: ['vitaminA'],
    explanation: '眼睛要在光线暗的地方也看清东西，离不开维生素 A。胡萝卜、红薯里的β-胡萝卜素进到身体后能变成维生素 A。',
    voiceText: '这是眼睛。维生素 A 像眼睛的小帮手，能帮助我们在光线暗的地方看清东西。想保护眼睛，可以多吃胡萝卜、红薯和蛋黄，还要记得少看一会儿屏幕、多看看远处的绿树哦。'
  },
  {
    id: 'teeth',
    name: '牙齿',
    emoji: '🦷',
    nutrientIds: ['calcium', 'vitaminC'],
    explanation: '牙齿的外壳主要由钙构成，需要钙来保持坚硬；牙龈健康也需要维生素 C 来帮忙。',
    voiceText: '这是牙齿。牙齿硬硬的，主要材料是钙，牛奶、酸奶、奶酪和豆腐都能提供钙。牙龈也需要维生素 C 保持健康。除了吃得营养，早晚认真刷牙也很重要哦。'
  },
  {
    id: 'bone',
    name: '骨骼',
    emoji: '🦴',
    nutrientIds: ['calcium', 'vitaminD'],
    explanation: '骨骼就像身体的小房子，需要钙这块“砖块”把它搭结实；维生素 D 则是小搬运工，帮身体把钙吸收进骨头里。',
    voiceText: '这是骨骼。骨骼像撑起身体的小房子，需要钙来做结实的砖块，还需要维生素 D 帮忙把钙吸收进来。只补钙、缺少维生素 D，钙也不容易进到骨头里，所以喝奶吃豆腐的同时，也要多去户外晒太阳、活动身体哦。'
  },
  {
    id: 'muscle',
    name: '肌肉',
    emoji: '💪',
    nutrientIds: ['protein', 'carbs'],
    explanation: '肌肉要长大、有力气，需要蛋白质来搭建和修补；运动时收缩发力，则需要碳水化合物提供能量。',
    voiceText: '这是肌肉。肌肉让我们能跑、能跳、能举起小书包。蛋白质是修补和建造肌肉的材料，碳水化合物则像燃料一样给肌肉提供能量。鸡蛋、鱼肉、牛奶配米饭，肌肉就能干得欢。'
  },
  {
    id: 'blood',
    name: '血液',
    emoji: '🩸',
    nutrientIds: ['iron', 'protein', 'vitaminC'],
    explanation: '血液里的血红蛋白负责把氧气运到全身，制造它需要铁和蛋白质；维生素 C 能帮助植物性食物里的铁更好地吸收。',
    voiceText: '这是血液。血液像身体里的运输车队，把氧气送到每个角落。铁是制造运输车的关键材料，蛋白质也很重要；如果饭里又吃了菠菜或豆腐里的铁，配一点橙子、番茄里的维生素 C，铁会吸收得更好。'
  },
  {
    id: 'gut',
    name: '肠道',
    emoji: '🌀',
    nutrientIds: ['fiber'],
    explanation: '肠道负责消化食物、吸收营养，膳食纤维能帮助肠道规律蠕动、顺畅排便，就像给肠道请了个小清洁工。',
    voiceText: '这是肠道。肠道把食物里的营养一点点吸收进来，再把没用的残渣排出去。膳食纤维就像肠道的小扫帚，帮助肠道动起来、每天按时排便。多吃蔬菜、水果、豆类，还要记得喝够白开水哦。'
  },
  {
    id: 'skin',
    name: '皮肤',
    emoji: '🖐️',
    nutrientIds: ['vitaminC', 'vitaminA', 'protein', 'fat'],
    explanation: '皮肤是身体最外面的小外套，蛋白质帮它修补小伤口，维生素 C 帮助生成胶原蛋白，维生素 A 让皮肤保持滋润不干燥。',
    voiceText: '这是皮肤。皮肤是保护身体的小外套，挡灰挡菌还帮我们感知冷热。蛋白质和维生素 C 能帮助皮肤修补小伤口、保持弹性，维生素 A 让皮肤滋润不干裂。均衡吃饭，皮肤就会健健康康的。'
  }
]

export const BODY_PART_MAP: Record<BodyPartId, BodyPartInfo> = Object.fromEntries(
  BODY_PARTS.map((p) => [p.id, p])
) as Record<BodyPartId, BodyPartInfo>

export function isBodyPartId(id: string): id is BodyPartId {
  return id in BODY_PART_MAP
}
