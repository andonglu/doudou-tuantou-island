import type { LessonDef } from './types'
import { TASTE_REACTIONS } from './lessonSim'

export const LESSONS: LessonDef[] = [
  {
    id: 'energy-train',
    title: '能量小火车出发啦',
    subtitle: '认识碳水化合物与身体能量',
    coverFoodId: 'rice',
    accentColor: '#F5B93B',
    softColor: '#FFF3D2',
    badgeTitle: '能量小队长',
    motto: '主食薯类像小炭火，稳稳地给身体提供能量！',
    scenes: [
      {
        id: 'et-1',
        title: '小火车抛锚了',
        kind: 'story',
        tip: '点一点小火车头，看看哪里出了问题',
        narrations: [
          { text: '豆豆要去跑小马拉松，可身体小火车没油啦！', focus: 'train', effect: 'train-sleep' },
          { text: '点一下小火车头，看看它肚子里缺什么燃料。', focus: 'train' }
        ],
        task: { kind: 'tapTrigger', objectName: '小火车头', effect: 'train-wake', hint: '滴滴！小火车饿得冒白烟啦' }
      },
      {
        id: 'et-2',
        title: '给锅炉加燃料',
        kind: 'sim',
        tip: '把主食燃料放进锅炉，把电池充到满格',
        narrations: [
          { text: '这里的锅炉最喜欢主食燃料，点米饭试一下吧！', focus: 'boiler' },
          { text: '把主食放进锅炉，看金色能量把电池充到一百！', focus: 'battery' }
        ],
        task: {
          kind: 'energyFuel',
          targetCharge: 100,
          foodIds: ['rice', 'corn', 'sweet-potato', 'mantou', 'milk', 'egg', 'broccoli', 'apple']
        }
      },
      {
        id: 'et-3',
        title: '装满能量粮仓',
        kind: 'puzzle',
        tip: '找出 3 样主食装进粮仓，水果牛奶先放旁边',
        narrations: [
          { text: '小火车吃饱了，豆豆出门的粮食口袋也得装满！', focus: 'barn' },
          { text: '找出三样主食放进粮仓，看看哪些不属于主食？', focus: 'barn' }
        ],
        task: {
          kind: 'collectFood',
          mode: 'staple',
          targetCount: 3,
          foodIds: ['rice', 'bread', 'corn', 'sweet-potato', 'milk', 'apple', 'broccoli', 'egg']
        }
      },
      {
        id: 'et-4',
        title: '火苗长跑比赛',
        kind: 'sim',
        tip: '加糖块或添炭柴，看哪把火烧得久',
        narrations: [
          { text: '糖果火苗窜得快灭得也快，主食像慢慢烧的小炭火。', focus: 'flame' },
          { text: '点点加糖块或添炭柴，比比哪把火烧的时间长！', focus: 'flame' }
        ],
        task: { kind: 'fireLab', targetSeconds: 14 }
      },
      {
        id: 'et-5',
        title: '能量星冲线',
        kind: 'action',
        tip: '点 8 颗空中的金色能量星，帮豆豆冲线',
        narrations: [
          { text: '能量满啦！点天上的金色小星星，帮豆豆冲过终点！', focus: 'stars' },
          { text: '点到八颗能量星就赢啦，不用着急慢慢点！', focus: 'stars' }
        ],
        task: { kind: 'bubbleCatch', flavor: 'star', targetHits: 8 }
      }
    ]
  },
  {
    id: 'bone-builder',
    title: '骨头盖房记',
    subtitle: '钙砖块和维 D 小帮手',
    coverFoodId: 'milk',
    accentColor: '#5B8FD9',
    softColor: '#E4EEFB',
    badgeTitle: '骨骼小建筑师',
    motto: '钙是骨骼的小砖块，维 D 和阳光帮它送进骨头里！',
    scenes: [
      {
        id: 'bb-1',
        title: '摇晃的骨头房子',
        kind: 'story',
        tip: '点一下小骨头房子，看看它晃不晃',
        narrations: [
          { text: '骨骼精灵想盖一座结实的骨头房子，可它总是晃！', focus: 'house', effect: 'house-wobble' },
          { text: '点点小房子摇一摇，看看它缺了哪样好材料。', focus: 'house' }
        ],
        task: { kind: 'tapTrigger', objectName: '骨头小房子', effect: 'house-wobble', hint: '吱呀吱呀——墙砖不够，地基晃悠悠！' }
      },
      {
        id: 'bb-2',
        title: '钙砖与维D小推车',
        kind: 'sim',
        tip: '加钙砖块，再试试打开阳光维 D 小推车',
        narrations: [
          { text: '钙就像盖骨房子的砖块，牛奶和豆腐里都有它。', focus: 'bricks' },
          { text: '先搬几块钙砖，看看不开小推车能收到多少？', focus: 'house' },
          { text: '再打开维 D 阳光小推车，看钙砖跑得多快！', focus: 'sun', effect: 'sun-shine' }
        ],
        task: { kind: 'boneLab', targetStrength: 90 }
      },
      {
        id: 'bb-3',
        title: '钙砖小货车',
        kind: 'puzzle',
        tip: '找出 3 样含钙丰富的食物装上货车',
        narrations: [
          { text: '工地要进新砖啦！把含钙多多的食物装上小货车。', focus: 'truck' },
          { text: '牛奶、酸奶和豆腐含钙多，香蕉苹果今天不装车。', focus: 'truck' }
        ],
        task: {
          kind: 'collectFood',
          mode: 'calcium',
          targetCount: 3,
          foodIds: ['milk', 'yogurt', 'tofu', 'cheese', 'apple', 'banana', 'carrot', 'bread']
        }
      },
      {
        id: 'bb-4',
        title: '金色钙粒子雨',
        kind: 'action',
        tip: '点 8 颗空中金色钙粒子，送进骨头里',
        narrations: [
          { text: '小骨头喊饿啦！点点空中的金色钙粒子送进房子。', focus: 'house' },
          { text: '看，吸饱钙的小骨头变得越来越结实闪亮！', focus: 'house' }
        ],
        task: { kind: 'bubbleCatch', flavor: 'ca', targetHits: 8 }
      }
    ]
  },
  {
    id: 'blood-oxygen',
    title: '红血球快递站',
    subtitle: '铁造运输车，维 C 来帮忙',
    coverFoodId: 'beef',
    accentColor: '#E05A52',
    softColor: '#FBE5E3',
    badgeTitle: '输氧小司机',
    motto: '铁帮血液运送氧气，配点维生素 C 吸收更给力！',
    scenes: [
      {
        id: 'bo-1',
        title: '跑不动的输氧车',
        kind: 'story',
        tip: '点一下输氧小火车，看看空车厢',
        narrations: [
          { text: '血液里有列运氧气的小火车，最近它跑得慢吞吞。', focus: 'iron-train', effect: 'train-tired' },
          { text: '点一下小火车，看看它的车厢里缺了什么零件。', focus: 'iron-train' }
        ],
        task: { kind: 'tapTrigger', objectName: '输氧小火车', effect: 'train-tired', hint: '呜呜……车厢空空的，氧气泡泡不够装！' }
      },
      {
        id: 'bo-2',
        title: '找铁原料送工厂',
        kind: 'puzzle',
        tip: '找出 3 份含铁的食物送进原料箱',
        narrations: [
          { text: '铁是造血红蛋白的原料，像造火车需要的钢铁。', focus: 'factory' },
          { text: '从下面挑出三份含铁多的食物，装进小工厂！', focus: 'factory' }
        ],
        task: {
          kind: 'collectFood',
          mode: 'iron',
          targetCount: 3,
          foodIds: ['beef', 'pork-lean', 'red-bean', 'spinach', 'milk', 'apple', 'banana', 'rice']
        }
      },
      {
        id: 'bo-3',
        title: '维 C 小帮手实验',
        kind: 'sim',
        tip: '投铁原料并打开维 C 帮手，把氧气充满',
        narrations: [
          { text: '点下面的铁原料加进锅炉，看看造出多少红细胞。', focus: 'factory' },
          { text: '再打开橙子维 C 小帮手，铁的吸收一下就更快啦！', focus: 'vc', effect: 'vc-boost' }
        ],
        task: { kind: 'ironLab', targetOxygen: 80 }
      },
      {
        id: 'bo-4',
        title: '氧气泡泡快递',
        kind: 'action',
        tip: '点 8 个空中的氧气泡泡，送给累坏的小人',
        narrations: [
          { text: '氧气泡泡装满啦！快点点泡泡把它们送给小人。', focus: 'bubbles' },
          { text: '看小人从灰扑扑变得红扑扑，站起来蹦跳啦！', focus: 'buddy' }
        ],
        task: { kind: 'bubbleCatch', flavor: 'oxygen', targetHits: 8 }
      }
    ]
  },
  {
    id: 'rainbow-chef',
    title: '彩虹小厨师餐厅',
    subtitle: '不挑食，颜色越多越健康',
    coverFoodId: 'strawberry',
    accentColor: '#F26B5E',
    softColor: '#FBE9E5',
    badgeTitle: '彩虹小厨师',
    motto: '吃饭不挑食，五种颜色搭一搭，像吃一道彩虹！',
    scenes: [
      {
        id: 'rc-1',
        title: '只吃白饭的小客人',
        kind: 'story',
        tip: '先喂小饭团一口白米饭，看看它说什么',
        narrations: [
          { text: '小饭团客人只肯吃白米饭，脸色灰灰的没精神。', focus: 'taster', effect: 'taste-bland' },
          { text: '点下面的白米饭喂它一口，看看它怎么说？', focus: 'tray' }
        ],
        task: { kind: 'tapTrigger', objectName: '小饭团客人', effect: 'taste-bland', hint: '唔……只有白米饭，肚子还是咕噜咕噜叫！' }
      },
      {
        id: 'rc-2',
        title: '自由尝味小厨房',
        kind: 'sim',
        tip: '自由喂它尝一尝，尝遍 4 类食物让它发光',
        narrations: [
          { text: '现在你可以随便喂它尝吃的！看看它的小表情。', focus: 'taster' },
          { text: '当它尝过四类不同的美食，身体就会发光啦！', focus: 'taste-meter' }
        ],
        task: {
          kind: 'tasteLab',
          targetVariety: 4,
          foodIds: ['rice', 'bread', 'egg', 'fish', 'broccoli', 'carrot', 'apple', 'orange', 'milk', 'yogurt']
        }
      },
      {
        id: 'rc-3',
        title: '点亮彩虹盘',
        kind: 'puzzle',
        tip: '选齐 5 种颜色小队，点亮大彩虹盘',
        narrations: [
          { text: '小客人想吃得更棒，我们来搭一盘大彩虹吧！', focus: 'plate' },
          { text: '五个颜色小队各选一样放进来，看彩虹亮起来！', focus: 'plate' }
        ],
        task: { kind: 'rainbowPlate' }
      },
      {
        id: 'rc-4',
        title: '彩虹星雨庆祝',
        kind: 'action',
        tip: '点 8 颗彩虹能量星，和小客人一起庆祝',
        narrations: [
          { text: '彩虹餐盘完成啦！点点小星星，一起开派对吧！', focus: 'stars' },
          { text: '你也记住彩虹口诀了吗？不挑食才能长大个！', focus: 'stars' }
        ],
        task: { kind: 'bubbleCatch', flavor: 'star', targetHits: 8 }
      }
    ]
  }
]

export const LESSON_IDS: string[] = LESSONS.map((l) => l.id)
export const LESSON_MAP: Record<string, LessonDef> = Object.fromEntries(LESSONS.map((l) => [l.id, l]))

const CELEBRATION_LINE = '太棒啦，这枚小勋章送给你！记住我们的口诀，接着去探索下一课吧！'

/** 剧情小课堂里所有需要预生成离线 mp3 的固定文案（旁白、任务提示、尝味反应与授勋词）。 */
export const LESSON_VOICE_TEXTS: string[] = [
  ...new Set([
    ...LESSONS.flatMap((l) => [
      l.title,
      l.motto,
      CELEBRATION_LINE,
      ...l.scenes.flatMap((s) => [
        s.tip,
        ...s.narrations.map((n) => n.text),
        ...(s.task.kind === 'tapTrigger' ? [s.task.hint] : [])
      ])
    ]),
    ...TASTE_REACTIONS
  ])
]
