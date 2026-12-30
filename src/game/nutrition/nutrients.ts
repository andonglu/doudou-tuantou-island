import type { Nutrient, NutrientId, NutrientLevel } from './types'

export const NUTRIENTS: Nutrient[] = [
  {
    id: 'carbs',
    name: '碳水化合物',
    spiritName: '能量精灵',
    color: '#F5B93B',
    softColor: '#FFF3D2',
    unitLabel: '克',
    thresholds: { high: 15, medium: 5 },
    role: '为身体和大脑活动提供能量，跑跳、玩耍、思考都离不开它。',
    deficiency: '长期主食吃得太少，可能容易没力气、疲劳，注意力和学习状态也会受影响。',
    bodyPartIds: ['muscle', 'blood'],
    voiceText:
      '我是能量精灵，代表碳水化合物。米饭、面条、面包、玉米和红薯里都有很多碳水化合物，它们像小电池一样，给身体和大脑提供能量。长期不吃主食，人就容易没力气、累得快哦。'
  },
  {
    id: 'protein',
    name: '蛋白质',
    spiritName: '成长精灵',
    color: '#5AA9E6',
    softColor: '#E1F0FD',
    unitLabel: '克',
    thresholds: { high: 8, medium: 2.5 },
    role: '帮助身体长大、修补组织，是肌肉、皮肤、头发和身体修复的重要材料。',
    deficiency: '长期蛋白质摄入不足，可能影响生长发育，身体的修复能力也会变差。',
    bodyPartIds: ['muscle', 'skin', 'blood'],
    voiceText:
      '我是成长精灵，代表蛋白质。鸡蛋、鱼肉、瘦肉、牛奶和豆腐都能提供优质蛋白质。蛋白质是身体盖房子用的砖头，帮助小朋友长高、长肌肉，还能修补受伤的小地方。长期吃得太少，可能会影响生长发育。'
  },
  {
    id: 'fat',
    name: '脂肪',
    spiritName: '活力精灵',
    color: '#F29544',
    softColor: '#FFE9D2',
    unitLabel: '克',
    thresholds: { high: 15, medium: 3 },
    role: '提供能量、帮助身体吸收维生素 A 和 D 等脂溶性维生素，还能保护内脏和保暖。',
    deficiency: '长期脂肪摄入过低，可能影响生长发育和必需脂肪酸的供应；但吃太多也会超出身体需要。',
    bodyPartIds: ['skin'],
    voiceText:
      '我是活力精灵，代表脂肪。植物油、坚果、鱼类和牛油果里都有脂肪。适量的脂肪能提供能量，还能帮身体吸收维生素 A 和维生素 D。不过油脂热量很高，每天只要一点点就够啦。'
  },
  {
    id: 'vitaminC',
    name: '维生素C',
    spiritName: '免疫精灵',
    color: '#68B84C',
    softColor: '#E5F5DC',
    unitLabel: '毫克',
    thresholds: { high: 30, medium: 8 },
    role: '帮助胶原蛋白形成，支持皮肤、牙龈健康和正常的免疫功能，还能帮助铁吸收。',
    deficiency: '长期严重缺乏可能出现牙龈出血、伤口愈合变慢等坏血病表现，新鲜蔬果补充不足是常见原因。',
    bodyPartIds: ['skin', 'teeth', 'blood'],
    voiceText:
      '我是免疫精灵，代表维生素 C。新鲜蔬菜和水果里含量丰富，比如橙子、草莓、猕猴桃和西兰花。维生素 C 能帮助牙龈和皮肤保持健康，支持身体防御，还能帮助吸收铁。维生素 C 怕高温久煮，蔬菜轻轻快炒或焯水更好哦。'
  },
  {
    id: 'vitaminA',
    name: '维生素A',
    spiritName: '眼睛精灵',
    color: '#9A72D8',
    softColor: '#EFE7FC',
    unitLabel: '微克',
    thresholds: { high: 200, medium: 20 },
    role: '帮助维持正常视力和暗处看清东西的能力，也帮助皮肤和黏膜保持健康。',
    deficiency: '长期缺乏可能出现暗处看不清（夜盲）、眼睛干涩，皮肤也容易干燥。',
    bodyPartIds: ['eye', 'skin'],
    voiceText:
      '我是眼睛精灵，代表维生素 A。胡萝卜、红薯、菠菜、南瓜和蛋黄里都有它的身影。它能帮助眼睛在光线暗的地方也看清东西，还能保护皮肤和呼吸道。不过维生素 A 也不能过量补充，正常吃饭搭配最重要。'
  },
  {
    id: 'calcium',
    name: '钙',
    spiritName: '骨骼精灵',
    color: '#5B8FD9',
    softColor: '#E4EEFB',
    unitLabel: '毫克',
    thresholds: { high: 100, medium: 40 },
    role: '帮助骨骼和牙齿变得坚固，也参与肌肉收缩和神经信号传递。',
    deficiency: '长期摄入不足可能影响骨骼矿化和骨骼健康，儿童时期还可能影响长个子和牙齿发育。',
    bodyPartIds: ['teeth', 'bone'],
    voiceText:
      '我是骨骼精灵，代表钙。牛奶、酸奶、奶酪和豆腐都是很好的钙来源。钙就像搭骨房子的砖块，让骨头和牙齿结结实实。要提醒小朋友，芝麻虽然钙很多，但每次吃得太少，补钙还是要多喝奶、常吃豆制品哦。'
  },
  {
    id: 'iron',
    name: '铁',
    spiritName: '输氧精灵',
    color: '#E05A52',
    softColor: '#FBE5E3',
    unitLabel: '毫克',
    thresholds: { high: 3, medium: 1.2 },
    role: '参与血红蛋白形成，帮助血液把氧气运到全身各个地方。',
    deficiency: '长期铁摄入不足可能导致缺铁性贫血，让人感觉容易疲劳、脸色发白、注意力下降。',
    bodyPartIds: ['blood'],
    voiceText:
      '我是输氧精灵，代表铁。瘦牛肉、瘦肉、豆类和深绿色蔬菜里都含有铁。铁能帮助血液制造血红蛋白，像小火车一样把氧气送到全身。如果饮食中长期缺少含铁食物，可能会贫血、容易累。搭配橙子等富含维生素 C 的食物一起吃，能帮助铁更好地吸收。'
  },
  {
    id: 'vitaminD',
    name: '维生素D',
    spiritName: '阳光精灵',
    color: '#E9B92E',
    softColor: '#FDF4D3',
    unitLabel: '微克',
    thresholds: { high: 5, medium: 1 },
    role: '帮助身体吸收和利用钙，维持骨骼健康。',
    deficiency: '长期缺乏会影响钙的吸收，儿童可能出现佝偻病、骨骼发育受影响。',
    bodyPartIds: ['bone', 'teeth'],
    voiceText:
      '我是阳光精灵，代表维生素 D。含脂肪多的鱼类和蛋黄里有维生素 D，不过食物里的来源不算多。多进行户外活动、适当晒太阳，也能帮助身体自己制造维生素 D。它最大的本领是帮身体把钙吸收进骨头里。'
  },
  {
    id: 'fiber',
    name: '膳食纤维',
    spiritName: '肠道精灵',
    color: '#56A96B',
    softColor: '#E1F4E6',
    unitLabel: '克',
    thresholds: { high: 4.5, medium: 1.8 },
    role: '帮助肠道正常蠕动、维持排便规律，也是肠道有益菌喜欢的“食物”。',
    deficiency: '长期膳食纤维和饮水不足，可能增加便秘发生的可能性，肚子容易胀胀的不舒服。',
    bodyPartIds: ['gut'],
    voiceText:
      '我是肠道精灵，代表膳食纤维。蔬菜、水果、全谷物和豆类里都有丰富的膳食纤维，苹果里的果胶也是其中一种。膳食纤维像肠道里的小扫帚，帮助肠道蠕动、排便规律。记得同时要喝够白开水哦。'
  }
]

export const NUTRIENT_MAP: Record<NutrientId, Nutrient> = Object.fromEntries(
  NUTRIENTS.map((n) => [n.id, n])
) as Record<NutrientId, Nutrient>

export function nutrientById(id: string): Nutrient {
  return NUTRIENT_MAP[id as NutrientId] ?? NUTRIENTS[0]
}

export function isNutrientId(id: string): id is NutrientId {
  return id in NUTRIENT_MAP
}

/** 按每 100 克参考含量和阈值表计算等级，不在 UI 中手填等级，保证数据一致。 */
export function levelForAmount(nutrientId: NutrientId, amount: number): NutrientLevel {
  const t = nutrientById(nutrientId).thresholds
  if (amount >= t.high) return 'high'
  if (amount >= t.medium) return 'medium'
  return 'low'
}

export function levelLabel(level: NutrientLevel): string {
  if (level === 'high') return '含量丰富'
  if (level === 'medium') return '含有'
  return '少量'
}
