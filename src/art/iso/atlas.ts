/**
 * 等距手绘资产表——V2.0 §0.1 原则 3「地图由资产组成」、§13.4「美术与数据分离」。
 *
 * 这里只登记「哪张贴图、多大、锚点在哪」，不含任何绘制逻辑，也不含任何地图坐标。
 * 地图数据按 assetId 来查表，渲染器负责贴图与排序。
 *
 * 贴图由 `scripts/iso-assets.py` 从 AI 原图后处理产出（§12.5），
 * 全部统一：2:1 等距投影、左上光源、暖棕柔和描边、透明底、脚底锚点。
 *
 * **所有 w/h/ax/ay 都是脚本实测输出，不是估值**。改资产后请重跑脚本并同步此表。
 */
import bBakery from '../../assets/iso/b-bakery.webp'
import bHome from '../../assets/iso/b-home.webp'
import bSchool from '../../assets/iso/b-school.webp'
import bMarket from '../../assets/iso/b-market.webp'
import cDoudou from '../../assets/iso/c-doudou.webp'
import cTuantuan from '../../assets/iso/c-tuantuan.webp'
import pAppletree from '../../assets/iso/p-appletree.webp'
import pBridge from '../../assets/iso/p-bridge.webp'
import pBoatDock from '../../assets/iso/p-boat-dock.webp'
import pCampfire from '../../assets/iso/p-campfire.webp'
import pCat from '../../assets/iso/p-cat.webp'
import pChest from '../../assets/iso/p-chest.webp'
import pClamClosed from '../../assets/iso/p-clam-closed.webp'
import pClamOpen from '../../assets/iso/p-clam-open.webp'
import pFishing from '../../assets/iso/p-fishing.webp'
import pFlightchess from '../../assets/iso/p-flightchess.webp'
import pFlipmatch from '../../assets/iso/p-flipmatch.webp'
import pFrisbee from '../../assets/iso/p-frisbee.webp'
import pGarden from '../../assets/iso/p-garden.webp'
import pLetterblocks from '../../assets/iso/p-letterblocks.webp'
import pMatch3 from '../../assets/iso/p-match3.webp'
import pMushroom from '../../assets/iso/p-mushroom.webp'
import pNutrition from '../../assets/iso/p-nutrition.webp'
import pOrchard from '../../assets/iso/p-orchard.webp'
import pToneplate from '../../assets/iso/p-toneplate.webp'
import pTonewheel from '../../assets/iso/p-tonewheel.webp'
import pUndersea from '../../assets/iso/p-undersea.webp'
import bFountain from '../../assets/iso/b-fountain.webp'
import bClassroom from '../../assets/iso/b-classroom.webp'
import bSandcastleBig from '../../assets/iso/b-sandcastle-big.webp'
import bShop from '../../assets/iso/b-shop.webp'
import bTent from '../../assets/iso/b-tent.webp'
import bTreehouse from '../../assets/iso/b-treehouse.webp'
import pTree from '../../assets/iso/p-tree.webp'
import pBush from '../../assets/iso/p-bush.webp'
import pFence from '../../assets/iso/p-fence.webp'
import pFenceX from '../../assets/iso/p-fence-x.webp'
import pBench from '../../assets/iso/p-bench.webp'
import pParasol from '../../assets/iso/p-parasol.webp'
import pPalm from '../../assets/iso/p-palm.webp'
import pPier from '../../assets/iso/p-pier.webp'
import pPebble from '../../assets/iso/p-pebble.webp'
import pLamp from '../../assets/iso/p-lamp.webp'
import pMailbox from '../../assets/iso/p-mailbox.webp'
import pCrate from '../../assets/iso/p-crate.webp'
import pSign from '../../assets/iso/p-sign.webp'
import pStarfish from '../../assets/iso/p-starfish.webp'
import pShell from '../../assets/iso/p-shell.webp'
import pFlowers from '../../assets/iso/p-flowers.webp'
import pGrass from '../../assets/iso/p-grass.webp'
import pRock from '../../assets/iso/p-rock.webp'
import pSandcastle from '../../assets/iso/p-sandcastle.webp'
import iApple from '../../assets/iso/i-apple.webp'
import iMilk from '../../assets/iso/i-milk.webp'
import iBread from '../../assets/iso/i-bread.webp'
import iBook from '../../assets/iso/i-book.webp'
import iChair from '../../assets/iso/i-chair.webp'
import iCup from '../../assets/iso/i-cup.webp'
import iPencil from '../../assets/iso/i-pencil.webp'
import groundGrass from '../../assets/iso/ground-grass.webp'
import groundSand from '../../assets/iso/ground-sand.webp'
import groundWater from '../../assets/iso/ground-water.webp'
import groundDirt from '../../assets/iso/ground-dirt.webp'
import groundRoad from '../../assets/iso/ground-road.webp'
import groundStone from '../../assets/iso/ground-stone.webp'

/** 建筑贴图 id（与 BuildingDef.assetId 对应）。 */
export type BuildingAssetId =
  | 'home'
  | 'school'
  | 'bakery'
  | 'market'
  // V2.1 主岛地标
  | 'shop'
  | 'fountain'
  | 'treehouse'
  | 'classroom'
  | 'sandcastle-big'
  | 'tent'

/** 环境道具贴图 id（与 PropDef.assetId 对应）。 */
export type PropAssetId =
  | 'tree'
  | 'appletree'
  | 'palm'
  | 'bush'
  | 'fence'
  | 'bench'
  | 'parasol'
  | 'pier'
  | 'pebble'
  | 'lamp'
  | 'mailbox'
  | 'crate'
  | 'sign'
  | 'starfish'
  | 'shell'
  | 'flowers'
  | 'grass'
  | 'rock'
  | 'sandcastle'
  // ---- V2.1 主岛地标 ----
  | 'chest'
  | 'mushroom'
  | 'cat'
  | 'bridge'
  | 'fishing'
  | 'frisbee'
  | 'boat-dock'
  | 'undersea'
  | 'garden'
  | 'nutrition'
  | 'orchard'
  | 'flightchess'
  | 'match3'
  | 'flipmatch'
  | 'campfire'
  // ---- V2.1 小岛地标 ----
  | 'tonewheel'
  | 'toneplate'
  | 'letterblocks'
  | 'clam-open'
  | 'clam-closed'

/** 学习物品贴图 id。 */
export type ItemAssetId = 'apple' | 'milk' | 'bread' | 'book' | 'chair' | 'cup' | 'pencil'

/** 角色贴图 id。 */
export type CharacterAssetId = 'doudou' | 'tuantuan'

/** 地面纹理 id（与 terrain.ts 的 Terrain 一一对应）。 */
export type GroundAssetId = 'grass' | 'sand' | 'water' | 'dirt' | 'road' | 'stone'

export interface Sprite {
  src: string
  /** 后处理后的实际像素尺寸（用于整数倍缩放校验，§3.4） */
  w: number
  h: number
  /**
   * 脚底锚点在贴图内的归一化位置（0~1），§8.4「碰撞以脚底为基准」。
   *
   * ax 取「最底实心行里最长连续段的中心」而非包围盒中线：面包、杯子把手、
   * 斜躺的铅笔都是偏心的，用中线会让物件歪着站在格子里。
   * ay 取最底实心行；建筑的台阶/招牌腿比墙脚更低，故 ay 略小于 1。
   */
  ax: number
  ay: number
}

/**
 * 建筑贴图。
 *
 * 尺寸不是随意缩放，而是按 footprint 反算（§6.3 / §9.3）：
 * footprint 的世界宽度 = (w+h)*32，脚本量出底座菱形占贴图宽度的比例后，
 * 令贴图宽度 = 世界宽度 / 该比例，使**贴图底座与碰撞框严格重合**。
 * 否则会出现「小房子浮在大碰撞框里」，角色能走进房子的视觉区域。
 *   home 4×4 → 256px 宽 / school 5×4 → 288px / bakery 4×3 → 224px / market 4×4 → 256px
 */
export const BUILDINGS: Record<BuildingAssetId, Sprite> = {
  home: { src: bHome, w: 306, h: 347, ax: 0.48, ay: 0.96 },
  school: { src: bSchool, w: 342, h: 364, ax: 0.488, ay: 0.948 },
  bakery: { src: bBakery, w: 288, h: 335, ax: 0.472, ay: 0.937 },
  market: { src: bMarket, w: 283, h: 309, ax: 0.445, ay: 0.935 },
  // ---- V2.1 主岛地标建筑 ----
  // 帐篷篝火是复合图：只按帐篷主体量底座，右侧篝火由独立贴图 p-campfire 在相邻格接管交互。
  shop: { src: bShop, w: 298, h: 306, ax: 0.47, ay: 0.93 },
  fountain: { src: bFountain, w: 261, h: 208, ax: 0.5, ay: 0.97 },
  treehouse: { src: bTreehouse, w: 351, h: 427, ax: 0.48, ay: 0.9 },
  classroom: { src: bClassroom, w: 313, h: 370, ax: 0.5, ay: 0.96 },
  'sandcastle-big': { src: bSandcastleBig, w: 275, h: 307, ax: 0.5, ay: 0.97 },
  tent: { src: bTent, w: 413, h: 360, ax: 0.38, ay: 0.93 }
}
/**
 * 角色贴图（§8.1 角色高 96~128px、头占 25%~32%）。
 * 团团是狗，四足站姿天然比豆豆矮，62px 是对 §8.1 的**有意偏离**，已在落地说明中记录。
 */
export const CHARACTERS: Record<CharacterAssetId, Sprite> = {
  doudou: { src: cDoudou, w: 54, h: 96, ax: 0.593, ay: 1 },
  tuantuan: { src: cTuantuan, w: 52, h: 62, ax: 0.538, ay: 1 }
}

/**
 * 可沿路径重复的「单节」道具。
 *
 * runW = 相邻两节的间距（瓦片数）。有了它，栅栏/栈桥就能按 `to` 指定的格数
 * 自动铺够长度，而不是把一张贴图硬拉成歪斜长条（§5.5 禁硬拼）。
 *
 * 间距与方向都是**人工目检实测**（把贴图放大到 5~8 倍、叠像素网格读角点坐标）：
 * - fence：三根桩脚底中心 (6.5,50) / (20.5,43) / (34.5,35)，桩距 14px、
 *   往右上抬升——正是 **ty 递减**方向（一个 tile 投影 (32,-16)）。
 *   14px ≈ 14/32 = 0.44 格，取 0.45 让桩距略松、不粘连。
 *   贴图**没有水平镜像版本**，所以只能沿 -ty 铺；渲染层会自动把 to 换到起点，
 *   地图数据不必关心朝向。沿 tx 铺需要另一张镜像资产（§13.4 数据可先于资产）。
 * - pier：桥面四角实测 N(30,2) E(60,17) S(30,32) W(0,17)，
 *   即桥面宽 60px / 高 30px，而逻辑瓦片 64×32 → **一块桥面 = 0.94 格**。
 *   取 0.9 让相邻平台边缘轻微搭接，不露水面缝隙。
 *   桥面是菱形平台，四向对称，沿任一轴铺都成立。
 *   （曾误记为 1.5 格，会在水面留缝，已按实拍叠图纠正。）
 */
/** 线性道具的延伸轴（等距两根网格轴之一）。 */
export type RunAxis = 'tx' | 'ty'

export interface RunAsset {
  /** 相邻两节的间距（瓦片数） */
  runW: number
  /**
   * true = 贴图朝该轴的**负方向**延伸（栅栏桩往屏幕上方排），
   * 渲染前需把端点按该轴降序摆正。缺省 false（四向对称或不敏感）。
   */
  descend?: boolean
  /**
   * 按延伸轴选贴图。缺省用 PROPS 里的主贴图（四向对称，如栈桥平台）。
   * 这是**美术侧**的选择，不进 PropAssetId——地图只说「栅栏从 A 到 B」，
   * 用原图还是镜像图由渲染层按轴查表（§13.4 美术与数据分离）。
   */
  axisSprites?: Partial<Record<RunAxis, Sprite>>
}

/**
 * 方向变体的实测依据：
 * 等距投影下 +tx=(32,16) 右下、-tx=(-32,-16) 左上、+ty=(-32,16) 左下、-ty=(32,-16) 右上。
 * p-fence 三根桩往**右上**排 → 天然沿 ty 轴；
 * p-fence-x 是它的水平镜像（Pillow FLIP_LEFT_RIGHT，非重新生成），
 * 桩往**左上**排 → 沿 tx 轴。桩脚实测 ax=0.841（原图 0.148 的镜像），ay=1。
 * 两轴桩距都是 14px≈0.44 格，故共用 runW=0.45。
 */
export const RUN_ASSETS: Partial<Record<PropAssetId, RunAsset>> = {
  fence: {
    runW: 0.45,
    descend: true,
    axisSprites: { tx: { src: pFenceX, w: 44, h: 52, ax: 0.841, ay: 1 } }
  },
  pier: { runW: 0.9 }
}

/** 环境道具贴图（L3 层级，不抢学习物品的视线）。 */
export const PROPS: Record<PropAssetId, Sprite> = {
  tree: { src: pTree, w: 96, h: 128, ax: 0.516, ay: 0.984 },
  appletree: { src: pAppletree, w: 105, h: 132, ax: 0.443, ay: 0.985 },
  palm: { src: pPalm, w: 91, h: 118, ax: 0.637, ay: 0.992 },
  bush: { src: pBush, w: 68, h: 56, ax: 0.566, ay: 0.982 },
  fence: { src: pFence, w: 44, h: 52, ax: 0.148, ay: 1 },
  bench: { src: pBench, w: 43, h: 48, ax: 0.349, ay: 1 },
  parasol: { src: pParasol, w: 80, h: 96, ax: 0.519, ay: 0.99 },
  // 栈桥是**平铺平台**不是立式物件：锚点取桥面菱形中心 (30,17)，
  // 而不是包围盒底部（底部是水下木桩，用 ay=1 会让桥面整体上浮 29px）。
  pier: { src: pPier, w: 61, h: 46, ax: 0.492, ay: 0.37 },
  pebble: { src: pPebble, w: 43, h: 30, ax: 0.523, ay: 0.967 },
  lamp: { src: pLamp, w: 24, h: 92, ax: 0.479, ay: 1 },
  mailbox: { src: pMailbox, w: 36, h: 62, ax: 0.514, ay: 1 },
  crate: { src: pCrate, w: 42, h: 44, ax: 0.5, ay: 1 },
  sign: { src: pSign, w: 41, h: 60, ax: 0.207, ay: 1 },
  starfish: { src: pStarfish, w: 28, h: 26, ax: 0.643, ay: 1 },
  shell: { src: pShell, w: 29, h: 28, ax: 0.534, ay: 1 },
  flowers: { src: pFlowers, w: 49, h: 40, ax: 0.49, ay: 0.975 },
  grass: { src: pGrass, w: 28, h: 30, ax: 0.518, ay: 1 },
  rock: { src: pRock, w: 41, h: 34, ax: 0.439, ay: 0.971 },
  sandcastle: { src: pSandcastle, w: 42, h: 46, ax: 0.512, ay: 1 },
  // ---- V2.1 主岛地标 ----
  chest: { src: pChest, w: 65, h: 72, ax: 0.485, ay: 1 },
  mushroom: { src: pMushroom, w: 86, h: 88, ax: 0.535, ay: 1 },
  cat: { src: pCat, w: 50, h: 64, ax: 0.54, ay: 1 },
  bridge: { src: pBridge, w: 206, h: 150, ax: 0.383, ay: 0.993 },
  fishing: { src: pFishing, w: 160, h: 130, ax: 0.512, ay: 0.992 },
  frisbee: { src: pFrisbee, w: 199, h: 140, ax: 0.533, ay: 0.986 },
  'boat-dock': { src: pBoatDock, w: 169, h: 120, ax: 0.251, ay: 1 },
  undersea: { src: pUndersea, w: 82, h: 110, ax: 0.402, ay: 1 },
  garden: { src: pGarden, w: 208, h: 150, ax: 0.5, ay: 0.5 },
  nutrition: { src: pNutrition, w: 222, h: 130, ax: 0.486, ay: 1 },
  orchard: { src: pOrchard, w: 176, h: 150, ax: 0.5, ay: 0.5 },
  flightchess: { src: pFlightchess, w: 208, h: 150, ax: 0.5, ay: 0.5 },
  match3: { src: pMatch3, w: 186, h: 150, ax: 0.5, ay: 0.5 },
  flipmatch: { src: pFlipmatch, w: 195, h: 150, ax: 0.5, ay: 0.5 },
  campfire: { src: pCampfire, w: 54, h: 60, ax: 0.481, ay: 1 },
  // ---- V2.1 小岛地标 ----
  tonewheel: { src: pTonewheel, w: 60, h: 110, ax: 0.475, ay: 1 },
  toneplate: { src: pToneplate, w: 122, h: 100, ax: 0.475, ay: 0.93 },
  letterblocks: { src: pLetterblocks, w: 116, h: 90, ax: 0.5, ay: 1 },
  // 扇贝开合两张图必须共用同一锚点，否则切换时会跳位（视觉主体居中，脚底 ay 对齐）
  'clam-open': { src: pClamOpen, w: 115, h: 120, ax: 0.5, ay: 1 },
  'clam-closed': { src: pClamClosed, w: 133, h: 120, ax: 0.5, ay: 1 }
}
/** 学习物品贴图（L1 层级，饱和度与对比高于环境，§1.4 / §2.3）。 */
export const ITEMS: Record<ItemAssetId, Sprite> = {
  apple: { src: iApple, w: 37, h: 44, ax: 0.5, ay: 0.932 },
  milk: { src: iMilk, w: 35, h: 52, ax: 0.5, ay: 0.962 },
  bread: { src: iBread, w: 45, h: 38, ax: 0.311, ay: 0.947 },
  book: { src: iBook, w: 49, h: 46, ax: 0.571, ay: 0.957 },
  chair: { src: iChair, w: 38, h: 60, ax: 0.487, ay: 1 },
  cup: { src: iCup, w: 41, h: 40, ax: 0.415, ay: 0.95 },
  pencil: { src: iPencil, w: 29, h: 30, ax: 0.897, ay: 0.933 }
}

/**
 * 地面无缝纹理（俯视绘制，程序用菱形蒙版裁切，§5.3）。
 * 256² = 逻辑瓦片 64×32 的 4 倍密度，供整数倍缩放不糊（§3.4）。
 * 地面是平铺纹理不是立式物件，锚点取中心。
 */
export const GROUNDS: Record<GroundAssetId, Sprite> = {
  grass: { src: groundGrass, w: 256, h: 256, ax: 0.5, ay: 0.5 },
  sand: { src: groundSand, w: 256, h: 256, ax: 0.5, ay: 0.5 },
  water: { src: groundWater, w: 256, h: 256, ax: 0.5, ay: 0.5 },
  dirt: { src: groundDirt, w: 256, h: 256, ax: 0.5, ay: 0.5 },
  road: { src: groundRoad, w: 256, h: 256, ax: 0.5, ay: 0.5 },
  stone: { src: groundStone, w: 256, h: 256, ax: 0.5, ay: 0.5 }
}

/** 全部贴图 src 列表，供预加载（§14.4）。含方向变体，去重。 */
export const ALL_SPRITE_SRCS: string[] = [
  ...new Set(
    [
      ...Object.values(BUILDINGS),
      ...Object.values(CHARACTERS),
      ...Object.values(PROPS),
      ...Object.values(ITEMS),
      ...Object.values(GROUNDS),
      ...Object.values(RUN_ASSETS).flatMap((r) => Object.values(r?.axisSprites ?? {}))
    ].map((s) => s.src)
  )
]

/**
 * 贴图绘制矩形：把脚底锚点对齐到给定世界坐标。
 * 纯函数，便于单测（不依赖 canvas）。
 */
export function spriteRect(
  s: Sprite,
  x: number,
  y: number,
  scale = 1
): { dx: number; dy: number; dw: number; dh: number } {
  const dw = s.w * scale
  const dh = s.h * scale
  return { dx: x - dw * s.ax, dy: y - dh * s.ay, dw, dh }
}

/**
 * 建筑底座菱形占贴图宽度的比例（**人工目检实测常量**）。
 *
 * 测法：把贴图放大 2 倍叠像素网格，逐栋把 2:1 参照菱形的四个角对到墙脚，
 * 读南角像素坐标与底座宽度。实测记录（贴图原始像素）：
 *   home   306x347  S(147,333) 底座 262px → 0.856
 *   school 342x364  S(167,345) 底座 290px → 0.848
 *   bakery 288x335  S(136,314) 底座 242px → 0.840
 *   market 283x309  S(126,289) 底座 250px → 0.883
 *
 * **不做算法自动测**：屋檐、雨棚、门前台阶、门口菜箱/面包箱都比底座更宽或更低，
 * 「最宽行」「轮廓斜率转折」「2:1 模板匹配」「底部轮廓直线拟合」全部被这些附属物污染
 * （试过六轮，含限定下半部 + RANSAC 取众数，仍出现负宽度）。
 * 改贴图后请重新目检这四个数，不要试图自动化。
 */
export const BUILDING_BASE_RATIO: Record<BuildingAssetId, number> = {
  home: 0.856,
  school: 0.848,
  bakery: 0.84,
  market: 0.883,
  // V2.1 地标（10% 网格叠图目检，帐篷只量主体）
  shop: 0.86,
  fountain: 0.98,
  treehouse: 0.73,
  classroom: 0.92,
  'sandcastle-big': 0.93,
  tent: 0.62
}

/**
 * 建筑贴图应当渲染的缩放系数：让底座宽度精确等于 footprint 的世界宽度。
 * 纯函数。footprint 的世界宽度 = (w+h)*HALF_W。
 */
export function buildingScale(
  id: BuildingAssetId,
  footprintW: number,
  footprintH: number,
  halfTileW = 32
): number {
  const s = BUILDINGS[id]
  return ((footprintW + footprintH) * halfTileW) / (s.w * BUILDING_BASE_RATIO[id])
}