import BodyPartIcon from './BodyPartIcon'
import { BODY_PART_MAP } from '../../game/nutrition/bodySystems'
import type { BodyPartId } from '../../game/nutrition/types'
import { INK, V2, PART_TONE } from './paintV2'
import kidArt from '../../assets/food/body-kid.webp'

interface Props {
  selectedId: BodyPartId
  completedIds: BodyPartId[]
  onSelect: (id: BodyPartId) => void
}

interface CalloutSpec {
  id: BodyPartId
  side: 'left' | 'right'
  pillCy: number
  tx: number
  ty: number
}

/*
 * 画布 440×720。人物是项目角色 Leo（蓝星星 T 恤 + 米色短裤，身份基准见
 * docs/art-reference/character-boy-turnaround.jpg），V2.0 手绘位图 body-kid.webp
 * （321×680）按原比例放入 x 95~345 / y 95~625。
 * Leo 两手张开（左手举拇指、右手叉腰），人物几乎占满位图宽度，
 * 故画布加宽到 440，两侧各留约 95px 放胶囊，保证引线不压手臂。
 * 引线、胶囊、选中高亮全部程序绘制（V2.0 §12.1 原则 4）。
 */
const KID = { x: 95, y: 95, w: 250, h: 530 }
const CANVAS_W = 440

/** 位图像素坐标（321×680 原图）→ 画布坐标。 */
const at = (px: number, py: number): [number, number] => [KID.x + px * (KID.w / 321), KID.y + py * (KID.h / 680)]

/** 胶囊尺寸与左右边距。 */
const PILL = { w: 88, h: 34, gap: 4 }

/*
 * 锚点 (tx, ty) 为 body-kid.webp（321×680）上的像素坐标，经 anchor() 换算到画布。
 * 全部用「胶囊沿→锚点」线段的逐像素采样核对过（透明 / 肤色 / T 恤分类计数），
 * 锚点本身再按部位像素实测定位（牙齿白色齿列带中心、T 恤下摆等），不目测。
 * 布局原则：胶囊与锚点同侧、同一水平带，引线进入人物后尽快落到目标部位。
 * Leo 左手竖拇指贴身、右手叉腰，两侧躯干都被手臂挡住：
 * - 牙齿取口腔内白色齿列带中心（实测 x 162~183 / y 224~231）；左侧 y 240~300 是举起的手，故放右侧；
 * - 血液胶囊放在 y=392（左手前臂下缘之下），线一路透明直达 T 恤，不穿手臂；
 * - 肠道指肚子，锚点放 T 恤下摆上方的腹部（下摆实测 y=438），不落在短裤上。
 */
const CALLOUTS: CalloutSpec[] = [
  { id: 'eye', side: 'right', pillCy: 222, ...anchor(228, 172) },
  { id: 'teeth', side: 'right', pillCy: 278, ...anchor(172, 228) },
  { id: 'skin', side: 'left', pillCy: 326, ...anchor(42, 297) },
  { id: 'blood', side: 'left', pillCy: 392, ...anchor(130, 400) },
  { id: 'muscle', side: 'right', pillCy: 426, ...anchor(295, 395) },
  { id: 'gut', side: 'left', pillCy: 470, ...anchor(150, 426) },
  { id: 'bone', side: 'right', pillCy: 538, ...anchor(236, 568) }
]

function anchor(px: number, py: number) {
  const [tx, ty] = at(px, py)
  return { tx, ty }
}

export default function BodyModel({ selectedId, completedIds, onSelect }: Props) {
  const activeSpot = CALLOUTS.find((c) => c.id === selectedId)!
  return (
    <svg viewBox={`0 0 ${CANVAS_W} 720`} className="body-model-svg" role="img" aria-label="小朋友身体部位示意图">
      <image href={kidArt} x={KID.x} y={KID.y} width={KID.w} height={KID.h} preserveAspectRatio="xMidYMid meet" />

      {/* 选中的身体部位：柔和的呼吸高亮环（不挡细节） */}
      <g pointerEvents="none">
        <circle cx={activeSpot.tx} cy={activeSpot.ty} r="13" fill={V2.yellow} opacity="0.32">
          <animate attributeName="r" values="11;17;11" dur="2s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.4;0.12;0.4" dur="2s" repeatCount="indefinite" />
        </circle>
        <circle cx={activeSpot.tx} cy={activeSpot.ty} r="4" fill={V2.action} opacity="0.9" stroke={INK} strokeWidth="0.9" />
      </g>

      {/* 两侧引线标注卡片 */}
      {CALLOUTS.map((spec) => {
        const part = BODY_PART_MAP[spec.id]
        const active = selectedId === spec.id
        const done = completedIds.includes(spec.id)
        const x = spec.side === 'left' ? PILL.gap : CANVAS_W - PILL.gap - PILL.w
        const pillCy = spec.pillCy
        const edgeX = spec.side === 'left' ? x + PILL.w : x
        const elbowX = spec.side === 'left' ? edgeX + 16 : edgeX - 16
        return (
          <g
            key={spec.id}
            className="body-callout"
            style={{ cursor: 'pointer' }}
            onClick={() => onSelect(spec.id)}
          >
            <polyline
              points={`${edgeX},${pillCy} ${elbowX},${pillCy} ${spec.tx},${spec.ty}`}
              fill="none"
              stroke={active ? V2.action : done ? V2.success : PART_TONE[spec.id]}
              strokeWidth={active ? 2.8 : 2}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={active ? undefined : '3 3'}
            />
            <circle cx={spec.tx} cy={spec.ty} r="3" fill={active ? V2.action : done ? V2.success : PART_TONE[spec.id]} />
            <rect
              x={x}
              y={pillCy - PILL.h / 2}
              width={PILL.w}
              height={PILL.h}
              rx={PILL.h / 2}
              fill={active ? '#FFF1C9' : done ? '#EFFBE6' : V2.cream}
              stroke={active ? V2.action : done ? V2.success : 'rgba(89, 70, 56, 0.28)'}
              strokeWidth={active ? 3 : 1.7}
            />
            <g transform={`translate(${x + 6} ${pillCy - 12})`}>
              <BodyPartIcon id={spec.id} size={24} />
            </g>
            <text
              x={x + 37}
              y={pillCy + 5}
              fontSize="14"
              fontWeight="800"
              fill={active ? '#8A4E0E' : V2.text}
            >
              {part.name}
            </text>
            {done && (
              <text x={x + PILL.w - 14} y={pillCy + 5} fontSize="12" fontWeight="900" fill="#4E9E3A">
                ✓
              </text>
            )}
          </g>
        )
      })}
    </svg>
  )
}
