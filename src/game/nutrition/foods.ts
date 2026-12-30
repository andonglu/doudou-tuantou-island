import type { Food, FoodCategoryId, NutrientId } from './types'

export interface FoodCategoryDef {
  id: FoodCategoryId
  name: string
  hint: string
  color: string
}

export const FOOD_CATEGORIES: FoodCategoryDef[] = [
  { id: 'fruit', name: '水果类', hint: '苹果、橙子、草莓', color: '#FF7B72' },
  { id: 'vegetable', name: '蔬菜类', hint: '胡萝卜、西兰花、番茄', color: '#6BBF59' },
  { id: 'grain', name: '谷物薯类', hint: '米饭、玉米、红薯', color: '#E9B44C' },
  { id: 'protein', name: '肉蛋鱼类', hint: '鱼、鸡蛋、鸡肉、瘦肉', color: '#E8836B' },
  { id: 'dairy', name: '奶制品', hint: '牛奶、酸奶、奶酪', color: '#6FB7E8' },
  { id: 'legume', name: '豆类', hint: '豆腐、黄豆、豆浆', color: '#A9B85A' },
  { id: 'nuts', name: '坚果种子', hint: '核桃、花生、芝麻', color: '#C8965E' },
  { id: 'oil', name: '油脂类', hint: '牛油果、橄榄油、黄油', color: '#B5A642' }
]

export const FOOD_CATEGORY_MAP: Record<FoodCategoryId, FoodCategoryDef> = Object.fromEntries(
  FOOD_CATEGORIES.map((c) => [c.id, c])
) as Record<FoodCategoryId, FoodCategoryDef>

export function categoryName(id: FoodCategoryId): string {
  return FOOD_CATEGORY_MAP[id]?.name ?? id
}

/** 数据参考《中国食物成分表》与 USDA FoodData Central 常见可食部每 100 克近似值整理。 */
export const FOODS: Food[] = [
  {
    id: 'apple',
    name: '苹果',
    category: 'fruit',
    appearance: '圆圆的果子，有红色、绿色和黄色，果皮光滑，吃起来脆脆甜甜、多汁。',
    nutrients: [
      { nutrientId: 'carbs', amount: 13.8 },
      { nutrientId: 'fiber', amount: 2.4 }
    ],
    pairingIds: ['yogurt', 'milk', 'bread'],
    eatingTip: '吃之前用流动水洗干净，苹果核有籽、吃起来苦涩，要把果核去掉再吃。',
    funFact: '苹果里的果胶是一种水溶性膳食纤维，对肠道很有好处。它长在树上，开花结果从一朵朵粉白色小花开始。',
    voiceText:
      '这是苹果，有红色、绿色和黄色，吃起来香甜多汁。苹果里有碳水化合物能提供能量，还有丰富的膳食纤维帮助肠道工作。苹果里的果胶就是一种有用的膳食纤维。洗干净、去掉果核再吃，也可以搭配酸奶一起吃哦。'
  },
  {
    id: 'banana',
    name: '香蕉',
    category: 'fruit',
    appearance: '弯弯的像小船，外面是黄色果皮，剥开后果肉软软的、甜甜的。',
    nutrients: [
      { nutrientId: 'carbs', amount: 22 },
      { nutrientId: 'fiber', amount: 2.6 }
    ],
    pairingIds: ['milk', 'yogurt', 'bread'],
    eatingTip: '香蕉皮滑滑的容易让人踩摔倒，剥下来的果皮要扔进垃圾桶。已经发黑的香蕉要检查有没有变质再吃。',
    funFact: '香蕉是草本的果实，不是长在木头树上的哦。运动前后吃一根香蕉，能比较快补充能量。',
    voiceText:
      '香蕉弯弯的像小船，剥开皮后果肉软软的、甜甜的。香蕉含有不少碳水化合物，能快速给身体补充能量，也有膳食纤维帮助肠道。记得把香蕉皮扔进垃圾桶，不要随手乱扔哦。'
  },
  {
    id: 'orange',
    name: '橙子',
    category: 'fruit',
    appearance: '圆圆的橙色果子，皮上有很多细小的油点，剥开后一瓣一瓣挤在一起。',
    nutrients: [
      { nutrientId: 'vitaminC', amount: 33 },
      { nutrientId: 'carbs', amount: 11.8 },
      { nutrientId: 'fiber', amount: 2.4 }
    ],
    pairingIds: ['yogurt', 'tofu', 'bread'],
    eatingTip: '直接吃橙子瓣比喝橙汁更好，因为能吃到果肉里的膳食纤维。果汁喝多了容易糖超标。',
    funFact: '橙子的白色“橘络”也是可以吃的，里面同样含有膳食纤维，不用专门剥得干干净净。',
    voiceText:
      '橙子是橙色的圆形水果，一瓣一瓣酸酸甜甜。橙子最出名的是含有丰富的维生素 C，能帮助牙龈和皮肤健康，也能帮助身体吸收铁。橙子还有碳水化合物和膳食纤维。直接吃橙子瓣，比只喝橙汁更有营养哦。'
  },
  {
    id: 'strawberry',
    name: '草莓',
    category: 'fruit',
    appearance: '红红的爱心形状，表面有一粒粒小籽，头顶戴着绿色的叶子小帽子。',
    nutrients: [
      { nutrientId: 'vitaminC', amount: 47 },
      { nutrientId: 'carbs', amount: 7.7 },
      { nutrientId: 'fiber', amount: 2 }
    ],
    pairingIds: ['yogurt', 'milk', 'bread'],
    eatingTip: '草莓表面凹凸不平容易藏灰尘，要用清水轻轻冲洗几遍，洗干净再吃，不要吃烂掉的草莓。',
    funFact: '我们吃到的红色香甜部分其实是草莓膨大的花托，外面那一粒粒小籽才是真正的果实。',
    voiceText:
      '草莓红红的像小爱心，戴着绿色的叶子帽子。草莓含有丰富的维生素 C，能帮助身体保持正常的免疫力和牙龈健康，也含有碳水化合物和膳食纤维。草莓表面容易藏灰尘，吃之前要轻轻洗干净哦。'
  },
  {
    id: 'carrot',
    name: '胡萝卜',
    category: 'vegetable',
    appearance: '橙红色的长圆锥形根茎，头顶长着细细的绿叶，咬一口脆脆的。',
    nutrients: [
      { nutrientId: 'vitaminA', amount: 419 },
      { nutrientId: 'fiber', amount: 2.8 },
      { nutrientId: 'carbs', amount: 9.6 }
    ],
    pairingIds: ['beef', 'chicken', 'rice'],
    eatingTip: '胡萝卜要洗干净泥土，可以切丝、切块煮熟吃。和一点含油脂的食物一起吃，胡萝卜素吸收得更好。',
    funFact: '我们吃的胡萝卜是它地下的根！胡萝卜里的β-胡萝卜素到了身体里可以转换成维生素 A。',
    voiceText:
      '胡萝卜是橙红色的根茎，我们吃的是它长在地下的根。胡萝卜含有对眼睛特别好的β-胡萝卜素，进到身体里会变成维生素 A，帮助我们在光线暗的地方也看清东西。胡萝卜还有膳食纤维。和鸡蛋或肉类一起炒着吃，营养吸收更好哦。'
  },
  {
    id: 'tomato',
    name: '番茄',
    category: 'vegetable',
    appearance: '圆圆的、红扑扑的，顶部有绿色的五角星蒂，切开里面是多汁的果肉和小籽。',
    nutrients: [
      { nutrientId: 'vitaminC', amount: 14 },
      { nutrientId: 'vitaminA', amount: 42 }
    ],
    pairingIds: ['egg', 'beef', 'rice'],
    eatingTip: '没有熟透发青的番茄含有较多龙葵碱，吃起来又涩又可能让人不舒服，不要生吃青番茄。',
    funFact: '番茄既可以做菜也可以当水果吃。它里面的番茄红素让它看起来红红的，做熟以后更容易被身体吸收。',
    voiceText:
      '番茄也叫西红柿，红红的、圆圆的，酸酸甜甜。番茄含有维生素 C，帮助皮肤、牙龈和免疫系统保持健康，也含有一些对眼睛有益的维生素 A。红红的番茄炒蛋又好看又有营养。注意青色的生番茄没有熟透，不能直接生吃哦。'
  },
  {
    id: 'broccoli',
    name: '西兰花',
    category: 'vegetable',
    appearance: '像一棵小小的绿色大树，上面有很多紧紧挤在一起的小花蕾，下面是粗粗的茎。',
    nutrients: [
      { nutrientId: 'vitaminC', amount: 56 },
      { nutrientId: 'vitaminA', amount: 31 },
      { nutrientId: 'fiber', amount: 3.3 },
      { nutrientId: 'calcium', amount: 47 }
    ],
    pairingIds: ['chicken', 'rice', 'carrot'],
    eatingTip: '小花蕾缝里容易藏小虫和灰尘，先用淡盐水或清水泡一泡、冲洗干净，再下锅煮熟。',
    funFact: '我们吃的绿色花球其实是西兰花还没有开放的花和花茎，等它开花变黄就不好吃了。',
    voiceText:
      '西兰花像一棵绿色的小树，我们吃的是它的花和花茎。别看它是蔬菜，它的维生素 C 含量很丰富，比很多水果都高呢！它还含有膳食纤维、钙和少量蛋白质。吃之前要把小花蕾洗干净，煮熟了再吃。'
  },
  {
    id: 'cabbage',
    name: '白菜',
    category: 'vegetable',
    appearance: '一片片叶子层层叠叠包成一棵，叶子白绿相间，帮子厚厚的、水分很足。',
    nutrients: [
      { nutrientId: 'vitaminC', amount: 25 },
      { nutrientId: 'calcium', amount: 50 }
    ],
    pairingIds: ['tofu', 'beef', 'rice'],
    eatingTip: '外层老叶子可能有虫眼和泥土，剥掉后把叶片一片片掰开冲洗干净。煮熟吃对小朋友肠胃更温和。',
    funFact: '白菜含水量很高，咬起来脆生生的。冬天天气冷的时候它也能在地里长得很好。',
    voiceText:
      '白菜的叶子一片包着一片，白白绿绿的，水分特别多。白菜含有维生素 C，帮助身体抵抗寒冷和保持健康，也含有一些钙。白菜帮子和叶子都能吃，要掰开洗干净、煮熟吃哦。'
  },
  {
    id: 'rice',
    name: '米饭',
    category: 'grain',
    appearance: '一粒粒白白胖胖的小饭粒聚在一起，热腾腾的时候软软的，有淡淡的米香。',
    nutrients: [
      { nutrientId: 'carbs', amount: 25.9 },
      { nutrientId: 'protein', amount: 2.6 }
    ],
    pairingIds: ['fish', 'broccoli', 'egg', 'tomato'],
    eatingTip: '米饭要煮熟煮透再吃，吃多少盛多少，不浪费粮食。夏天剩饭容易坏，要放进冰箱并彻底加热。',
    funFact: '米饭是大米加水煮出来的，大米则来自田里生长的水稻。水稻的种子脱去外壳就是我们见到的大米。',
    voiceText:
      '米饭是我们餐桌上最常见的主食。它最主要的营养是碳水化合物，像给身体加油一样提供能量，让我们有力气跑跳、让大脑有力气思考。米饭里还有一点点蛋白质。米饭要搭配肉、蛋和蔬菜一起吃，营养才全面哦。'
  },
  {
    id: 'corn',
    name: '玉米',
    category: 'grain',
    appearance: '一根金黄色的棒子，上面整整齐齐排着好多小颗粒，外面包着几层绿叶子。',
    nutrients: [
      { nutrientId: 'carbs', amount: 22.8 },
      { nutrientId: 'fiber', amount: 2.9 },
      { nutrientId: 'protein', amount: 4 }
    ],
    pairingIds: ['milk', 'egg', 'chicken'],
    eatingTip: '玉米粒外皮不容易嚼碎，年纪小或肠胃弱的小朋友可以把玉米粒剥下来煮粥，或者做成玉米糊。',
    funFact: '玉米虽然是蔬菜摊上常见的食物，但按营养特点它属于谷物主食，和米饭、小麦是一类。',
    voiceText:
      '玉米黄澄澄的，颗粒排得整整齐齐。虽然常常把玉米当菜吃，但从营养上看它属于谷物主食，含有丰富的碳水化合物，能给身体提供能量，还有膳食纤维帮助肠道。把玉米和胡萝卜一起煮汤，又香又甜。'
  },
  {
    id: 'bread',
    name: '面包',
    category: 'grain',
    appearance: '金黄金黄的外皮，掰开里面是松软的小孔，麦香味浓浓的。',
    nutrients: [
      { nutrientId: 'carbs', amount: 49 },
      { nutrientId: 'protein', amount: 8.3 }
    ],
    pairingIds: ['milk', 'egg', 'cheese'],
    eatingTip: '面包容易干硬或发霉，要放在干燥地方保存。看到绿色或黑色霉点就整个丢掉，不能只撕掉发霉那一块。',
    funFact: '面包是用小麦磨成面粉后，加水、酵母揉成团发酵烤出来的。酵母吐出的气泡让面团变得松松软软。',
    voiceText:
      '面包是用小麦面粉发酵烤出来的主食，外皮金黄、里面松软。面包里最多的是碳水化合物，给身体提供能量，也含有一些蛋白质。面包要搭配牛奶、鸡蛋和蔬菜一起吃，光吃白面包营养不够丰富。发霉的面包千万不能吃哦。'
  },
  {
    id: 'sweet-potato',
    name: '红薯',
    category: 'grain',
    appearance: '外皮紫紫的或棕褐色，形状像胖胖的小萝卜，蒸烤熟后果肉金黄金黄的。',
    nutrients: [
      { nutrientId: 'vitaminA', amount: 709 },
      { nutrientId: 'carbs', amount: 20.1 },
      { nutrientId: 'fiber', amount: 3 }
    ],
    pairingIds: ['milk', 'egg', 'broccoli'],
    eatingTip: '红薯一定要蒸透或煮熟，生吃又硬又难消化。长了黑斑、有苦味的红薯不要吃。',
    funFact: '红薯鼓鼓的部分是它的块根。它的叶子红薯叶也是可以吃的绿叶蔬菜哦。',
    voiceText:
      '红薯烤熟以后金黄金黄、甜甜的。它含有碳水化合物，是可以当主食的薯类；而且红薯富含β-胡萝卜素，进到身体里能变成维生素 A，保护我们的眼睛。红薯还有膳食纤维。把它蒸熟当主食，比只吃白米饭多了一种营养哦。'
  },
  {
    id: 'egg',
    name: '鸡蛋',
    category: 'protein',
    appearance: '椭圆形的外壳有白色或浅褐色，敲开后有透明的蛋清和圆圆黄黄的蛋黄。',
    nutrients: [
      { nutrientId: 'protein', amount: 13.3 },
      { nutrientId: 'vitaminA', amount: 145 },
      { nutrientId: 'vitaminD', amount: 2 },
      { nutrientId: 'iron', amount: 1.4 }
    ],
    pairingIds: ['tomato', 'rice', 'broccoli'],
    eatingTip: '鸡蛋一定要煮熟吃，生鸡蛋可能有沙门氏菌。敲鸡蛋的蛋壳边会有细菌，掰完生鸡蛋要洗手。',
    funFact: '蛋黄是鸡蛋里营养最集中的地方，维生素 A、维生素 D、铁和卵磷脂大多藏在蛋黄里，所以蛋黄和蛋白都要吃。',
    voiceText:
      '鸡蛋有硬硬的壳，里面分成蛋清和蛋黄。鸡蛋含有非常优质的蛋白质，帮助身体长高、修补组织；蛋黄里还有维生素 A、维生素 D 和铁。所以吃鸡蛋不要只吃蛋白丢掉蛋黄哦。鸡蛋要煮熟再吃，吃完蛋记得洗手。'
  },
  {
    id: 'fish',
    name: '鱼肉',
    category: 'protein',
    appearance: '白白的鱼肉带着淡淡的粉色或雪白色，肉质细嫩，上面可以看到一条条纹理。',
    nutrients: [
      { nutrientId: 'protein', amount: 20 },
      { nutrientId: 'fat', amount: 13.4 },
      { nutrientId: 'vitaminD', amount: 11 }
    ],
    pairingIds: ['rice', 'broccoli', 'carrot'],
    eatingTip: '鱼肉好吃但刺多，小朋友吃鱼一定要请大人帮忙挑干净鱼刺，或者选去刺鱼柳慢慢小口抿。',
    funFact: '深海鱼含有较多的维生素 D 和 Omega-3 不饱和脂肪酸。常给大脑和骨骼“加油”的鱼要每周吃几次哦。',
    voiceText:
      '鱼肉白白嫩嫩的，含有大量优质蛋白质，帮助肌肉和身体生长修复。鱼肉里的脂肪大多是对身体友好的不饱和脂肪酸，而且鱼肉还是少有的维生素 D 食物来源，能帮助身体吸收钙、让骨头更强壮。吃鱼的时候一定要小心鱼刺哦。'
  },
  {
    id: 'chicken',
    name: '鸡肉',
    category: 'protein',
    appearance: '煮熟后肉色偏浅或金黄，去皮后肉质清爽不柴，鸡腿上连着一根骨头。',
    nutrients: [
      { nutrientId: 'protein', amount: 19.3 },
      { nutrientId: 'fat', amount: 6.7 }
    ],
    pairingIds: ['rice', 'carrot', 'cabbage'],
    eatingTip: '鸡肉和鸡骨头要分开，吃鸡腿时先把肉拆下来，避免咬碎小骨头卡到喉咙。',
    funFact: '去皮的鸡胸肉脂肪含量比较低。鸡汤里其实没有鸡肉本身的蛋白质多，补营养还是要吃鸡肉本身。',
    voiceText:
      '鸡肉是常见的肉类，含有丰富又容易消化吸收的蛋白质，能帮助小朋友长肌肉、长身体。鸡肉里也有一定脂肪，去掉鸡皮脂肪会少一些。要注意喝鸡汤不能代替吃鸡肉，因为大部分蛋白质还在肉里面呢。'
  },
  {
    id: 'beef',
    name: '牛肉',
    category: 'protein',
    appearance: '生牛肉是鲜红色的，煮熟后变成棕褐色，瘦肉里能看到细细的白色花纹。',
    nutrients: [
      { nutrientId: 'protein', amount: 20 },
      { nutrientId: 'iron', amount: 3.3 },
      { nutrientId: 'fat', amount: 6 }
    ],
    pairingIds: ['carrot', 'tomato', 'rice', 'broccoli'],
    eatingTip: '牛肉纤维比较粗，要炖软烂、切小块再吃，方便小朋友咀嚼和消化。彻底煮熟不吃半生的。',
    funFact: '瘦牛肉里的铁很容易被身体吸收利用，比植物里的铁吸收得更好，搭配蔬菜一起吃营养更均衡。',
    voiceText:
      '牛肉是很好的瘦肉来源，含有许多优质蛋白质，能帮助身体生长和修复。瘦牛肉里还含有容易被身体吸收的铁，铁能帮助血液把氧气送到全身。如果饮食里总是缺铁，人可能会容易累、注意力下降。牛肉要炖得软软烂烂的再吃哦。'
  },
  {
    id: 'milk',
    name: '牛奶',
    category: 'dairy',
    appearance: '乳白色的液体，倒进杯子里滑滑的，闻起来有淡淡的奶香。',
    nutrients: [
      { nutrientId: 'calcium', amount: 104 },
      { nutrientId: 'protein', amount: 3 },
      { nutrientId: 'fat', amount: 3.2 }
    ],
    pairingIds: ['bread', 'egg', 'banana'],
    eatingTip: '喝牛奶前先确认保质期，开了封要及时喝完或放冰箱冷藏。乳糖不耐受、喝牛奶肚子痛的小朋友可以告诉家长换成无乳糖奶。',
    funFact: '牛奶里的钙很容易吸收，是很方便的补钙来源。不过牛奶不能当水喝，每天一杯到两杯就够啦。',
    voiceText:
      '牛奶是乳白色的饮品，含有丰富的钙和优质蛋白质。钙能帮助我们的骨头和牙齿长得结结实实，蛋白质帮助身体生长。不过牛奶再好也不能当水喝，每天适量喝一点，再搭配其他食物才健康。'
  },
  {
    id: 'yogurt',
    name: '酸奶',
    category: 'dairy',
    appearance: '白白的、稠稠的，装在杯子里用勺子挖着吃，原味有点酸酸的。',
    nutrients: [
      { nutrientId: 'calcium', amount: 118 },
      { nutrientId: 'protein', amount: 3.2 },
      { nutrientId: 'carbs', amount: 9.3 }
    ],
    pairingIds: ['banana', 'strawberry', 'apple'],
    eatingTip: '常温酸奶经过杀菌处理没有活菌，低温酸奶才有较多活性益生菌。含糖酸奶甜甜的很好喝，但也要注意糖分不要过量。',
    funFact: '酸奶是牛奶加了乳酸菌发酵做出来的。乳糖不耐受的小朋友，有些人喝酸奶会比喝牛奶舒服一些。',
    voiceText:
      '酸奶是用牛奶发酵做出来的，稠稠的、酸酸甜甜。酸奶保留了牛奶里的钙和蛋白质，对骨骼和牙齿很有好处。有些低温酸奶还含有活的乳酸菌。往酸奶里放一点切好的香蕉或草莓，就是很棒的营养搭配哦。'
  },
  {
    id: 'cheese',
    name: '奶酪',
    category: 'dairy',
    appearance: '淡黄色的一小块或三角形，质地浓浓的，切开有小圆孔，奶香味特别浓。',
    nutrients: [
      { nutrientId: 'calcium', amount: 700 },
      { nutrientId: 'protein', amount: 25 },
      { nutrientId: 'fat', amount: 32 }
    ],
    pairingIds: ['bread', 'egg', 'milk'],
    eatingTip: '奶酪浓缩了牛奶的营养，一小块的钙和脂肪都很多，所以每次吃一小块就够，别当成糖果不停吃。',
    funFact: '大约十杯牛奶才能浓缩做出一块不小的奶酪，所以奶酪也叫“奶黄金”，但它的脂肪和盐分也不少。',
    voiceText:
      '奶酪是用牛奶浓缩做出来的奶制品，奶香味浓浓的。它的钙和蛋白质含量都特别高，一小块奶酪就有很多钙。不过奶酪里的脂肪和盐分也比较高，所以每次吃一点点就够了，这是它会提醒我们“适量”的地方。'
  },
  {
    id: 'tofu',
    name: '豆腐',
    category: 'legume',
    appearance: '白白嫩嫩的小方块，摸起来软软的、滑滑的，晃一晃会轻轻抖。',
    nutrients: [
      { nutrientId: 'protein', amount: 8.1 },
      { nutrientId: 'calcium', amount: 138 },
      { nutrientId: 'iron', amount: 2.5 }
    ],
    pairingIds: ['cabbage', 'tomato', 'egg', 'rice'],
    eatingTip: '豆腐很软嫩容易碎，要用锅铲轻轻翻。豆腐是豆制品，一定要彻底煮熟再吃，吃不完要放冰箱冷藏。',
    funFact: '豆腐是黄豆磨成豆浆后，加入凝固剂让蛋白质“抱在一起”凝成的小块。传统用石膏点的豆腐钙含量特别高。',
    voiceText:
      '豆腐是黄豆做的，白白嫩嫩、软软滑滑。别看它软，它含有不少优质植物蛋白，还有丰富的钙和一些铁，能帮助骨骼和肌肉健康。豆腐要煮熟了吃，既可以和白菜煮汤，也可以和鸡蛋一起蒸。'
  },
  {
    id: 'soybean',
    name: '黄豆',
    category: 'legume',
    appearance: '干的时候是圆圆鼓鼓的小黄珠子，泡在水里一晚上会变得更大更饱满。',
    nutrients: [
      { nutrientId: 'protein', amount: 35 },
      { nutrientId: 'fiber', amount: 15 },
      { nutrientId: 'iron', amount: 8.2 },
      { nutrientId: 'calcium', amount: 191 }
    ],
    pairingIds: ['rice', 'corn', 'tofu'],
    eatingTip: '干黄豆很难直接嚼烂，要提前泡涨，再彻底煮熟煮透。没煮熟的豆子含有抗营养因子，吃了容易肚子痛。',
    funFact: '黄豆被叫做“地里长出来的肉”，因为它的蛋白质含量比很多肉类都高。豆腐、豆浆都是它变出来的。',
    voiceText:
      '黄豆是豆类里营养特别丰富的一员。它的蛋白质含量很高，还含有膳食纤维、铁和钙。黄豆还是变形金刚呢——磨碎做成豆浆，点成豆腐，小朋友爱吃的豆制品大多来自它。豆子要提前泡水、煮熟煮透再吃哦。'
  },
  {
    id: 'soy-milk',
    name: '豆浆',
    category: 'legume',
    appearance: '像牛奶一样乳白色的液体，细细滑滑的，有一股温暖的豆子香味。',
    nutrients: [
      { nutrientId: 'protein', amount: 3 },
      { nutrientId: 'fat', amount: 1.6 }
    ],
    pairingIds: ['bread', 'egg', 'sweet-potato'],
    eatingTip: '生豆浆含有皂苷等物质，煮的时候“假沸”冒泡还没熟透，要继续小火煮开几分钟才能喝。',
    funFact: '豆浆和牛奶虽然都是白色的，但钙含量差别很大。没有额外加钙的豆浆，补钙本领比不上牛奶。',
    voiceText:
      '豆浆是黄豆磨碎加水煮出来的饮品，能提供植物蛋白质，早上配面包和鸡蛋很不错。不过要注意，普通豆浆里的钙比牛奶少很多，所以不能用豆浆完全代替牛奶补钙。豆浆一定要彻底煮透才能喝，生的豆浆喝了会肚子痛哦。'
  },
  {
    id: 'red-bean',
    name: '红豆',
    category: 'legume',
    appearance: '一颗颗深红色的小椭圆豆，煮熟以后外皮软软糯糯的，里面粉粉的。',
    nutrients: [
      { nutrientId: 'protein', amount: 7.5 },
      { nutrientId: 'fiber', amount: 7 },
      { nutrientId: 'iron', amount: 2.5 },
      { nutrientId: 'carbs', amount: 25 }
    ],
    pairingIds: ['rice', 'milk', 'sweet-potato'],
    eatingTip: '红豆不容易煮烂，煮之前先泡两三个小时更容易煮开花。红豆沙加很多糖很好吃，但糖要适量少放。',
    funFact: '红豆里既有淀粉也有丰富的膳食纤维和植物蛋白。注意红豆不是有毒的相思子，厨房吃的红豆是食用赤豆。',
    voiceText:
      '红豆是红色的小豆子，煮熟后粉粉糯糯。红豆含有不少碳水化合物和植物蛋白质，最突出的是膳食纤维很多，能帮助肠道蠕动、排便规律，也含有铁。把红豆和大米一起煮成红豆饭，比单吃白米饭营养更丰富。'
  },
  {
    id: 'walnut',
    name: '核桃',
    category: 'nuts',
    appearance: '外壳硬硬的有凹凸花纹，砸开里面是像小小大脑一样的核桃仁。',
    nutrients: [
      { nutrientId: 'fat', amount: 65 },
      { nutrientId: 'protein', amount: 15 },
      { nutrientId: 'fiber', amount: 6.7 }
    ],
    pairingIds: ['yogurt', 'bread', 'milk'],
    eatingTip: '小朋友吃核桃一定要先砸开去壳、挑出里面的小硬皮，掰成小块嚼碎。有哈喇味的核桃已经变质，不能吃。',
    funFact: '核桃仁长得像大脑，所以大家喜欢拿它开玩笑，但它“补脑”不是让人变聪明药，而是提供优质脂肪和蛋白质。',
    voiceText:
      '核桃外壳硬硬的，里面的果仁像小脑袋。核桃里最多的是不饱和脂肪，能帮助吸收脂溶性维生素、提供能量，也含有蛋白质和膳食纤维。不过核桃油脂很多，每天吃一两个就够了。小朋友吃一定要大人帮忙去壳、弄小块。'
  },
  {
    id: 'peanut',
    name: '花生',
    category: 'nuts',
    appearance: '外壳像细细的网纹葫芦，剥开以后里面躺着两三粒穿红皮的胖花生仁。',
    nutrients: [
      { nutrientId: 'fat', amount: 49 },
      { nutrientId: 'protein', amount: 24 },
      { nutrientId: 'fiber', amount: 5.5 }
    ],
    pairingIds: ['soybean', 'rice', 'bread'],
    eatingTip: '整粒花生容易呛进气管，太小的宝宝不能吃，大一点的孩子也要坐着安静嚼碎，边跑边吃最危险。发霉花生有黄曲霉素，绝对不能吃。',
    funFact: '花生虽然叫“坚果”，但它在植物学上是豆科植物，果实是长在地底下的！',
    voiceText:
      '花生外面有一层带网纹的壳，剥开里面是一粒粒红衣花生。花生含有较多的油脂和优质蛋白质，也有膳食纤维。有个小秘密，花生其实是豆科植物，果实长在地底下呢！花生油脂不少，每次一小把就够。发苦发霉的花生千万不能吃。'
  },
  {
    id: 'sesame',
    name: '芝麻',
    category: 'nuts',
    appearance: '很小很小的一粒粒，有白色和黑色两种，扁扁的像小水滴，闻起来香香的。',
    nutrients: [
      { nutrientId: 'calcium', amount: 975 },
      { nutrientId: 'iron', amount: 8 },
      { nutrientId: 'fat', amount: 50 },
      { nutrientId: 'fiber', amount: 11 }
    ],
    pairingIds: ['rice', 'bread', 'yogurt'],
    eatingTip: '整粒芝麻外面有层小壳，直接吞下去常常原样排出来，磨碎或做成芝麻酱后营养更容易吸收。',
    funFact: '芝麻按每 100 克算钙特别多，但我们一次只撒一点点，所以不能只靠撒芝麻来补钙，还是要喝牛奶吃豆腐。',
    voiceText:
      '芝麻是一粒粒很小的种子，有白的也有黑的。芝麻里的钙、铁、脂肪和蛋白质都很丰富，把芝麻磨碎撒在米饭或面包上特别香。不过要告诉小朋友：一次只能吃一点点芝麻，所以它不能代替牛奶和豆腐补钙哦。'
  },
  {
    id: 'almond',
    name: '杏仁',
    category: 'nuts',
    appearance: '水滴形状的小果仁，一头尖尖的，外壳是浅棕色，上面有一条细细的纹路。',
    nutrients: [
      { nutrientId: 'fat', amount: 50 },
      { nutrientId: 'protein', amount: 21 },
      { nutrientId: 'calcium', amount: 260 }
    ],
    pairingIds: ['yogurt', 'milk', 'apple'],
    eatingTip: '市面上当零食的是甜杏仁（巴旦木），发苦的生苦杏仁含有苦杏仁苷不能乱吃。小朋友要嚼碎再吃。',
    funFact: '我们当坚果吃的“美国大杏仁”其实是扁桃的种子，和核桃一样都是树的种子。',
    voiceText:
      '杏仁是水滴形状的坚果，吃起来脆脆香香。杏仁里含有比较多的不饱和脂肪、蛋白质和钙，当一小把加餐零食很不错。不过坚果的油脂多，不能抓一大把当饭吃。要认准甜的食用杏仁，发苦的苦杏仁可不能随便吃。'
  },
  {
    id: 'avocado',
    name: '牛油果',
    category: 'oil',
    appearance: '外皮深绿色、梨形的样子，切开后果肉是嫩嫩的黄绿色，中间躺着一颗圆圆的大核。',
    nutrients: [
      { nutrientId: 'fat', amount: 15.3 },
      { nutrientId: 'fiber', amount: 6.7 },
      { nutrientId: 'carbs', amount: 8.5 }
    ],
    pairingIds: ['bread', 'egg', 'milk'],
    eatingTip: '熟透的牛油果按上去软软的才好吃，太硬切开不好吃。中间那颗大核不能吃，切开时刀不要对着手。',
    funFact: '牛油果虽然长得像水果，但它的油脂特别多，所以在营养学里常把它和油脂类放在一起介绍。',
    voiceText:
      '牛油果外皮绿绿的、形状像梨，切开里面有一颗大圆核。牛油果虽然是一种水果，但它最大的营养特点是含有很多脂肪，而且大多是不饱和脂肪，还含有膳食纤维。因为脂肪含量高，我们把它放在油脂类里认识。一次吃半个就够啦。'
  },
  {
    id: 'olive-oil',
    name: '橄榄油',
    category: 'oil',
    appearance: '黄绿色到金黄色的清亮液体，装在瓶子里，倒出来有一点点果香味。',
    nutrients: [{ nutrientId: 'fat', amount: 99.9 }],
    pairingIds: ['broccoli', 'tomato', 'bread'],
    eatingTip: '炒菜做饭每种油用量都不要多，大概每天两三小勺油就够全天的需要了。油壶要盖好放阴凉处，别放在灶台边晒着。',
    funFact: '橄榄油是用油橄榄果实压榨出来的。油瓶上的绿色橄榄枝标志比一瓶油有多少用处更直观——油主要提供的就是脂肪。',
    voiceText:
      '橄榄油是一种植物油，倒出来清清亮亮的，颜色黄绿。油脂类的主要营养就是脂肪，能提供能量，还能帮助身体吸收维生素 A、D 这些脂溶性维生素。不过油的热量非常高，做饭只要放几小勺就够，可不能多多益善哦。'
  },
  {
    id: 'butter',
    name: '黄油',
    category: 'oil',
    appearance: '淡黄色的小方块，硬硬的像香皂，放在热面包上一会儿就慢慢融化变软了。',
    nutrients: [{ nutrientId: 'fat', amount: 81 }],
    pairingIds: ['bread', 'milk', 'egg'],
    eatingTip: '黄油是从牛奶脂肪里提炼浓缩出来的，含较多饱和脂肪，抹一点在面包上增香可以，不要大块大块吃。',
    funFact: '把牛奶不停地搅打，里面的脂肪小球就会抱成一团分离出来，变成黄油和脱脂牛奶。',
    voiceText:
      '黄油是淡黄色的块状油脂，是从牛奶脂肪里提炼出来的，放在热面包上涂一点特别香。它几乎全都是脂肪，主要作用是给食物增香、提供能量。黄油的饱和脂肪比较多，所以要吃得少少的，只当作调味用一小块就够。'
  }
,
  {
    "id": "kiwi",
    "name": "猕猴桃",
    "category": "fruit",
    "appearance": "椭圆的果子，外皮棕褐色带着细细的绒毛，切开后果肉鲜绿，中间有一圈黑色小籽。",
    "nutrients": [
      {
        "nutrientId": "vitaminC",
        "amount": 62
      },
      {
        "nutrientId": "fiber",
        "amount": 2.6
      },
      {
        "nutrientId": "carbs",
        "amount": 14.7
      }
    ],
    "pairingIds": [
      "yogurt",
      "banana",
      "milk"
    ],
    "eatingTip": "软一点的猕猴桃比较甜，对半切开用小勺子挖着吃最方便。果皮绒毛要洗干净再削皮，别让绒毛沾到嘴巴痒。",
    "funFact": "猕猴桃也叫奇异果。它的维生素 C 含量比橙子还要高不少，熟透后软软的特别甜。",
    "voiceText": "猕猴桃外面有一层棕褐色的细绒毛，切开以后里面是鲜绿色的果肉和一圈黑色小籽。它最厉害的地方是维生素 C 含量特别丰富，比橙子还多，能帮助牙龈和皮肤健康，也有膳食纤维帮助肠道。把它对半切开，用小勺挖着吃最方便啦。"
  },
  {
    "id": "pear",
    "name": "梨",
    "category": "fruit",
    "appearance": "上面小下面大的葫芦形，外皮黄绿色或浅褐色，果肉雪白，咬一口水分特别多。",
    "nutrients": [
      {
        "nutrientId": "fiber",
        "amount": 3.1
      },
      {
        "nutrientId": "carbs",
        "amount": 13.3
      }
    ],
    "pairingIds": [
      "yogurt",
      "tofu",
      "bread"
    ],
    "eatingTip": "梨核里的籽不要去咬，果肉洗干净带皮吃或削皮吃都可以。梨糖分不算低，一天吃一两个中等大小的就够。",
    "funFact": "梨被称为“天然的矿泉水”，因为它大部分重量都是水分。煮熟做成冰糖炖梨后质地更软和。",
    "voiceText": "梨上面小下面大，切开后果肉雪白雪白的，咬一口汁水直流。梨含有丰富的碳水化合物提供能量，还有膳食纤维帮助肠道顺畅工作。梨的水分特别足，洗干净可以带皮吃，记得把果核去掉哦。"
  },
  {
    "id": "watermelon",
    "name": "西瓜",
    "category": "fruit",
    "appearance": "大大的圆球或椭圆瓜，外皮绿色带深绿条纹，切开里面是鲜红多汁的瓜瓤和黑色瓜子。",
    "nutrients": [
      {
        "nutrientId": "carbs",
        "amount": 7.6
      },
      {
        "nutrientId": "vitaminC",
        "amount": 8.1
      }
    ],
    "pairingIds": [
      "yogurt",
      "bread",
      "banana"
    ],
    "eatingTip": "西瓜水分多很解渴，但糖也是糖，一次吃一两块就够，不能抱着半个用勺子挖个没完。切开的西瓜要放冰箱冷藏并尽快吃完。",
    "funFact": "西瓜身体里有百分之九十以上都是水。瓜皮靠近外皮那层白色部分也可以炒菜吃，清脆清爽。",
    "voiceText": "西瓜圆圆的穿着绿条纹外衣，切开是红红的瓜瓤。它含的水分特别多，夏天吃几块又解渴又补充水分，也有碳水化合物和一点点维生素 C。不过西瓜甜甜的也是糖，一次吃一两块就好，不要贪多哦。"
  },
  {
    "id": "blueberry",
    "name": "蓝莓",
    "category": "fruit",
    "appearance": "小小的深蓝色圆果子，表面像蒙了一层薄薄的白霜，顶端有一个小小的五角星形果蒂。",
    "nutrients": [
      {
        "nutrientId": "vitaminC",
        "amount": 10
      },
      {
        "nutrientId": "fiber",
        "amount": 2.4
      },
      {
        "nutrientId": "carbs",
        "amount": 14.5
      }
    ],
    "pairingIds": [
      "yogurt",
      "oats",
      "milk"
    ],
    "eatingTip": "蓝莓表面那层白霜叫果粉，是它自己长出来的天然保护层，用清水轻轻冲洗就能吃。一小把一小把慢慢嚼，比一口吞一大把更安全。",
    "funFact": "蓝莓的蓝紫色来自果皮里的花青素。把它撒在酸奶或燕麦粥上，酸酸甜甜颜色也很好看。",
    "voiceText": "蓝莓是一颗颗深蓝色的小果子，表面那层薄薄的白霜是它自己长的果粉，洗干净就能吃。蓝莓含有维生素 C、膳食纤维和碳水化合物，小小的身材营养不少。把它拌进酸奶或燕麦粥里，又好看又好吃。"
  },
  {
    "id": "mango",
    "name": "芒果",
    "category": "fruit",
    "appearance": "椭圆或肾形的大果子，外皮黄灿灿的有的带一点红晕，果肉橙黄细腻，中间有一片扁扁的大核。",
    "nutrients": [
      {
        "nutrientId": "vitaminA",
        "amount": 54
      },
      {
        "nutrientId": "vitaminC",
        "amount": 27
      },
      {
        "nutrientId": "carbs",
        "amount": 14.5
      }
    ],
    "pairingIds": [
      "yogurt",
      "milk",
      "oats"
    ],
    "eatingTip": "芒果皮容易沾到汁液引起过敏，削皮切块后吃，吃完擦擦嘴。有的小朋友接触芒果皮会嘴边发红发痒，不舒服要马上告诉家长。",
    "funFact": "芒果是热带水果，喜欢暖暖的阳光。橙黄色的果肉里藏着β-胡萝卜素，进到身体里能变成维生素 A。",
    "voiceText": "芒果黄澄澄的，剥开皮后果肉橙黄香甜，中间有一片扁扁的大核。芒果里的β-胡萝卜素能变成维生素 A，对眼睛和皮肤好，还含有维生素 C 和碳水化合物。削皮切成小块吃最干净，如果吃完嘴边发痒发红要告诉爸爸妈妈。"
  },
  {
    "id": "spinach",
    "name": "菠菜",
    "category": "vegetable",
    "appearance": "叶片长长的尖尖的，颜色深绿，底下有细细的粉红色菜根，叶子上纹路很清楚。",
    "nutrients": [
      {
        "nutrientId": "vitaminA",
        "amount": 469
      },
      {
        "nutrientId": "vitaminC",
        "amount": 32
      },
      {
        "nutrientId": "iron",
        "amount": 2.9
      },
      {
        "nutrientId": "calcium",
        "amount": 66
      }
    ],
    "pairingIds": [
      "egg",
      "tofu",
      "beef"
    ],
    "eatingTip": "菠菜含有较多草酸，直接炒会有点涩口，先用开水焯烫半分钟捞出来再炒或煮汤更好吃也更舒服。",
    "funFact": "大力水手吃菠菜的故事很有名，但菠菜里的铁是植物性铁，吸收率比瘦肉里的铁低，所以补铁要荤素搭配。",
    "voiceText": "菠菜有着深绿色的大叶子和小小的粉红色菜根。它含有β-胡萝卜素能变成维生素 A 保护眼睛，也含有维生素 C、铁和钙。菠菜草酸比较多，先焯水再炒着吃更好。而且菠菜里的铁没有牛肉里的铁那么好吸收，所以补铁不能只靠菠菜哦。"
  },
  {
    "id": "pumpkin",
    "name": "南瓜",
    "category": "vegetable",
    "appearance": "扁圆的大瓜，外皮橙黄色或橙红色，身上有一道道竖棱，切开里面有很多籽和金黄色的瓜肉。",
    "nutrients": [
      {
        "nutrientId": "vitaminA",
        "amount": 300
      },
      {
        "nutrientId": "carbs",
        "amount": 6.5
      }
    ],
    "pairingIds": [
      "milk",
      "rice",
      "chicken"
    ],
    "eatingTip": "老南瓜皮硬，大人帮忙削皮切块后蒸熟或煮粥。南瓜子晒干炒熟也能吃，但不要一次吃一大把。",
    "funFact": "我们常说南瓜是菜，其实它的碳水化合物不少，蒸南瓜也可以当一部分主食替换米饭。",
    "voiceText": "南瓜胖胖的、橙黄色的，身上有一道道的纹路。它的橙黄色来自丰富的β-胡萝卜素，进到身体里能变成维生素 A，对眼睛特别友好。南瓜也含有一些碳水化合物，蒸着吃甜甜的软软的，也可以煮进小米粥里。"
  },
  {
    "id": "bell-pepper",
    "name": "甜椒",
    "category": "vegetable",
    "appearance": "胖胖的灯笼形，有红的、黄的、绿的，外皮光亮厚实，切开里面是空心的一腔，有白色筋络和籽。",
    "nutrients": [
      {
        "nutrientId": "vitaminC",
        "amount": 128
      },
      {
        "nutrientId": "vitaminA",
        "amount": 157
      },
      {
        "nutrientId": "fiber",
        "amount": 2.1
      },
      {
        "nutrientId": "carbs",
        "amount": 6
      }
    ],
    "pairingIds": [
      "beef",
      "egg",
      "chicken"
    ],
    "eatingTip": "甜椒也叫彩椒、柿子椒，味道清甜不辣，可以和辣的辣椒区分开。切开后把里面的白筋和籽去掉洗净，快炒几分钟脆脆的最好吃。",
    "funFact": "红甜椒的维生素 C 含量在常见蔬菜里数一数二，比橙子高出好几倍，而且越熟透变红的甜椒营养越足。",
    "voiceText": "甜椒长得像小灯笼，有红有黄，吃起来脆脆甜甜的一点都不辣。它的维生素 C 含量超级高，比橙子高出好几倍，能帮助皮肤、牙龈和免疫系统保持健康，还有丰富的维生素 A。甜椒不要煮太久，快炒一下保留营养更好哦。"
  },
  {
    "id": "cucumber",
    "name": "黄瓜",
    "category": "vegetable",
    "appearance": "长长的绿色瓜条，表皮上有小小的刺瘤，切开里面浅绿色的果肉中间有一排透明的小籽。",
    "nutrients": [
      {
        "nutrientId": "vitaminC",
        "amount": 9
      },
      {
        "nutrientId": "carbs",
        "amount": 3.6
      }
    ],
    "pairingIds": [
      "egg",
      "tofu",
      "rice"
    ],
    "eatingTip": "黄瓜表面的小刺容易扎手也可能藏泥土，用流动水搓洗干净再吃。它还带一点清香气，切片或拍碎加少量醋凉拌很清爽。",
    "funFact": "黄瓜身体里绝大部分都是水，脆脆的口感主要来自水分和细胞壁里的纤维。",
    "voiceText": "黄瓜长长的、绿绿的，表皮有小刺瘤，咬一口清脆又多水。黄瓜热量不高，含有一点维生素 C，生吃凉拌都很清爽。不过黄瓜的营养比较单一，吃饭时不能只挑黄瓜吃，要和主食、蛋肉和别的蔬菜搭配起来哦。"
  },
  {
    "id": "mushroom",
    "name": "香菇",
    "category": "vegetable",
    "appearance": "上面一把圆圆厚厚的褐色小伞盖，伞盖上有浅色花纹，下面一根米白色的粗柄，翻过来伞底下有细细的褶皱。",
    "nutrients": [
      {
        "nutrientId": "fiber",
        "amount": 3.3
      },
      {
        "nutrientId": "carbs",
        "amount": 5.2
      }
    ],
    "pairingIds": [
      "chicken",
      "rice",
      "cabbage"
    ],
    "eatingTip": "香菇柄底下和伞褶里容易藏泥沙，用流水快速冲洗或湿布擦净，一定要煮熟煮透。野外不认识的蘑菇绝对不要采回家吃。",
    "funFact": "香菇属于食用菌，长在木头上。香菇经过太阳晒一晒，身体里的麦角固醇还能转变成一些维生素 D。",
    "voiceText": "香菇像一把褐色的小伞，伞盖厚墩墩的，炖汤或者炒鸡肉都特别鲜。香菇里有膳食纤维，能帮助肠道正常工作，也含一些碳水化合物。菌菇类必须煮熟煮透再吃，野外的野蘑菇不认识的可千万不能采来吃哦。"
  },
  {
    "id": "green-bean",
    "name": "四季豆",
    "category": "vegetable",
    "appearance": "细细长长的绿色豆荚，扁圆的一条，两头尖尖的，掰开里面排着几粒小豆子。",
    "nutrients": [
      {
        "nutrientId": "vitaminC",
        "amount": 12
      },
      {
        "nutrientId": "vitaminA",
        "amount": 35
      },
      {
        "nutrientId": "fiber",
        "amount": 2.1
      }
    ],
    "pairingIds": [
      "pork-lean",
      "rice",
      "egg"
    ],
    "eatingTip": "四季豆一定要煮熟煮透！生的或半生不熟的四季豆吃了容易肚子痛、呕吐，炒的时候要炒到豆荚完全变软变色，最好焯水后再炒。",
    "funFact": "四季豆两边的硬筋叫做“豆筋”，掐掉两头时顺手撕掉，吃起来就不会塞牙缝啦。",
    "voiceText": "四季豆是细细长长的绿色豆荚，掰开里面藏着小豆子。它含有维生素 C、维生素 A 和膳食纤维，营养不错，但有一个特别重要的安全知识：四季豆绝不能生吃，半生的也不行！一定要煮熟煮透才能吃哦。"
  },
  {
    "id": "noodles",
    "name": "面条",
    "category": "grain",
    "appearance": "一根根长长的白色或淡黄色面条，煮好以后软软的，盛在碗里滑溜溜的。",
    "nutrients": [
      {
        "nutrientId": "carbs",
        "amount": 24
      },
      {
        "nutrientId": "protein",
        "amount": 4.5
      }
    ],
    "pairingIds": [
      "egg",
      "beef",
      "spinach"
    ],
    "eatingTip": "面条刚煮好很烫，吹一吹再吸溜着吃，别大口吞烫着喉咙。煮面时加个蛋、几片青菜和瘦肉，就是营养很全的一碗面。",
    "funFact": "面条和小麦做的馒头面包一样属于谷物主食。小麦磨成面粉做成面团，再压成或拉成一根根细条就是面条。",
    "voiceText": "面条是用小麦面粉做出来的主食，长长的软软的。它含有许多碳水化合物，能像小电池一样给身体提供跑跳和学习的能量，也有少量蛋白质。煮面条的时候加上鸡蛋、牛肉和青菜一起煮，这一碗的营养一下子就丰富起来啦。"
  },
  {
    "id": "oats",
    "name": "燕麦片",
    "category": "grain",
    "appearance": "一片片扁扁的椭圆形小薄片，颜色是浅麦色或奶白色，泡进热水或热牛奶里会吸水变软膨胀。",
    "nutrients": [
      {
        "nutrientId": "carbs",
        "amount": 61
      },
      {
        "nutrientId": "protein",
        "amount": 12
      },
      {
        "nutrientId": "fiber",
        "amount": 10
      }
    ],
    "pairingIds": [
      "milk",
      "yogurt",
      "blueberry"
    ],
    "eatingTip": "数据是按每 100 克干燕麦片算的。燕麦片吸水很强，平时一小把（约三四十克）加热水或热牛奶煮几分钟就变软了。选配料表只有燕麦的原味燕麦片。",
    "funFact": "燕麦片里的膳食纤维含量很高，其中有一种叫β-葡聚糖的可溶性纤维，煮熟以后会让燕麦粥变得黏黏滑滑的。",
    "voiceText": "燕麦片是扁扁的浅麦色小薄片，它和米饭馒头一样属于谷物主食。燕麦片的蛋白质比普通大米高，膳食纤维尤其丰富，里面有一种叫β-葡聚糖的营养素，煮出来黏黏滑滑的对肠道很好。早上用牛奶泡燕麦片，再放几颗蓝莓，是很棒的营养早餐。"
  },
  {
    "id": "mantou",
    "name": "馒头",
    "category": "grain",
    "appearance": "白白胖胖圆鼓鼓的一团，表皮光滑细腻，用手按一下能慢慢弹回来，撕开里面全是细小的气孔。",
    "nutrients": [
      {
        "nutrientId": "carbs",
        "amount": 47
      },
      {
        "nutrientId": "protein",
        "amount": 7
      }
    ],
    "pairingIds": [
      "egg",
      "milk",
      "soy-milk"
    ],
    "eatingTip": "馒头冷掉变硬后可以上锅蒸热再吃，不要用微波炉干烤太久容易变得干硬。馒头也是主食，吃了馒头就少吃点米饭。",
    "funFact": "馒头里的小气孔是酵母菌发酵“吹”出来的二氧化碳泡泡。蒸馒头时泡泡受热撑开，馒头就变得又大又松软。",
    "voiceText": "馒头白白的圆圆的，掰开里面有许多细小的气孔，又松又软。它是用小麦面粉发酵蒸出来的谷物主食，含有碳水化合物提供能量，也有少量蛋白质。吃馒头可以搭配牛奶、鸡蛋和蔬菜，不要只吃白馒头当一餐哦。"
  },
  {
    "id": "potato",
    "name": "土豆",
    "category": "grain",
    "appearance": "圆圆或椭圆形的浅土黄色块茎，皮上有几个凹下去的小芽眼，切开里面是浅黄色或乳白色的肉。",
    "nutrients": [
      {
        "nutrientId": "carbs",
        "amount": 17.2
      },
      {
        "nutrientId": "vitaminC",
        "amount": 14
      },
      {
        "nutrientId": "fiber",
        "amount": 2.2
      }
    ],
    "pairingIds": [
      "beef",
      "chicken",
      "broccoli"
    ],
    "eatingTip": "土豆一定要去皮煮熟吃。已经发芽或者表皮变绿的土豆含有较多龙葵素，可能让人中毒，必须整个扔掉不能吃！",
    "funFact": "土豆和红薯一样长在地底下，但红薯是根，土豆是植物的块茎。土豆的英文名叫 potato，在国外常当主食吃。",
    "voiceText": "土豆圆滚滚的带着小芽眼，长在泥土底下。土豆主要是碳水化合物，是可以当主食的薯类，还含有维生素 C 和膳食纤维。炖土豆烧牛肉香喷喷的很好吃。但是记住哦，发芽了或者皮变绿的土豆有毒，千万不能吃，一定要扔掉！"
  },
  {
    "id": "shrimp",
    "name": "虾",
    "category": "protein",
    "appearance": "弯弯的虾身像一座小桥，外壳青灰色，煮熟后变成漂亮的橙红色，长着长长的触须和扇子一样的尾巴。",
    "nutrients": [
      {
        "nutrientId": "protein",
        "amount": 18.6
      },
      {
        "nutrientId": "calcium",
        "amount": 62
      }
    ],
    "pairingIds": [
      "rice",
      "broccoli",
      "noodles"
    ],
    "eatingTip": "虾要彻底煮熟，煮到虾身完全变成橙红色弯曲起来。吃之前请大人帮忙去掉虾枪、虾须和背上的虾线，虾壳较硬小朋友最好剥壳后再吃。",
    "funFact": "虾煮熟变红是因为壳里原本藏着虾红色素，遇热后其他颜色退掉，漂亮的虾红色就显出来啦。",
    "voiceText": "虾煮熟以后身体弯弯的，变成漂亮的橙红色。虾肉里的优质蛋白质非常丰富，脂肪却很少，还含一些钙，能帮身体长肌肉。虾煮熟时弯成一座小桥最好看。吃虾一定要大人帮忙处理干净虾线和虾壳，彻底煮熟后再吃哦。"
  },
  {
    "id": "pork-lean",
    "name": "猪瘦肉",
    "category": "protein",
    "appearance": "鲜嫩的粉红色瘦肉块，纹理比牛肉细一些，边缘可能带薄薄一层白色脂肪，煮熟后变成浅灰白色。",
    "nutrients": [
      {
        "nutrientId": "protein",
        "amount": 20
      },
      {
        "nutrientId": "iron",
        "amount": 3
      },
      {
        "nutrientId": "fat",
        "amount": 6
      }
    ],
    "pairingIds": [
      "rice",
      "green-bean",
      "cabbage"
    ],
    "eatingTip": "瘦肉要彻底煮熟，不吃里面还带粉红血水的猪肉。把白色肥肉部分切掉一些再炒，脂肪会更少。",
    "funFact": "猪瘦肉里的铁和牛肉里的铁一样属于血红素铁，比菠菜里的铁更容易被身体吸收利用。",
    "voiceText": "猪瘦肉煮熟后白白嫩嫩，含有丰富的优质蛋白质和容易被身体吸收的铁。铁能帮助血液把氧气运到全身，蛋白质帮助身体长高和修补组织。选瘦肉要比选肥五花肉好，把肥肉部分切掉一些，而且一定要彻底煮熟才能吃。"
  },
  {
    "id": "mung-bean",
    "name": "绿豆",
    "category": "legume",
    "appearance": "一颗颗小小的圆形绿豆子，穿着深绿色的外衣，用水煮开花后里面露出浅黄色的豆蓉。",
    "nutrients": [
      {
        "nutrientId": "protein",
        "amount": 21.6
      },
      {
        "nutrientId": "fiber",
        "amount": 6.4
      },
      {
        "nutrientId": "iron",
        "amount": 6.5
      }
    ],
    "pairingIds": [
      "rice",
      "milk",
      "sweet-potato"
    ],
    "eatingTip": "干绿豆煮之前先泡一两个小时更容易煮软烂。夏天煮的绿豆汤冷藏后别冰得太凉，小朋友喝温温的最好。",
    "funFact": "绿豆发芽以后就是菜市场里白白脆脆的绿豆芽！豆瓣提供营养，让小小的芽苗在几天里长大。",
    "voiceText": "绿豆是穿着绿衣服的小圆豆子，别看它小，干绿豆里的蛋白质含量很高，还有丰富的膳食纤维和铁。把绿豆提前泡一泡，和大米一起煮成绿豆粥，或者煮开花做绿豆汤都很好喝。绿豆泡在水里发芽，就变成脆脆的绿豆芽啦。"
  }]


export const FOOD_MAP: Record<string, Food> = Object.fromEntries(FOODS.map((f) => [f.id, f]))

export function foodById(id: string): Food | undefined {
  return FOOD_MAP[id]
}

export function isFoodId(id: string): boolean {
  return id in FOOD_MAP
}

export function isCategoryId(id: string): id is FoodCategoryId {
  return id in FOOD_CATEGORY_MAP
}

export function mainNutrientIds(food: Food, max = 4): NutrientId[] {
  return food.nutrients.slice(0, max).map((n) => n.nutrientId)
}
