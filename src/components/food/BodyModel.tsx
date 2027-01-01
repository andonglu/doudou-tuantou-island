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
 * 画布 360×720。人物位图 body-kid.webp（270×640）按原比例居中，
 * 占 x 45~315 / y 40~680，两侧各留约 100px 给胶囊标签。
 * 人物由 V2.0 手绘位图负责；引线、胶囊、选中高亮全部程序绘制（V2.0 §12.1 原则 4）。
 */
const KID = { x: 45, y: 40, w: 270, h: 640 }

/** 位图像素坐标 → 画布坐标。 */
const at = (px: number, py: number): [number, number] => [KID.x + px, KID.y + py]

/** 胶囊尺寸与左右边距。 */
const PILL = { w: 96, h: 34, gap: 4 }

/*
 * 锚点 (tx, ty) 落在对应部位上；引线从胶囊同侧出发、经一个折点走身体外侧，
 * 不横穿躯干、不遮挡五官。pillCy / side / 折点算法沿用原 CALLOUTS 避让机制，只按新人物重标锚点。
 * 胶囊与锚点放在同一侧、同一水平带，引线短直（最长约 60px）。
 */
const CALLOUTS: CalloutSpec[] = [
  { id: 'eye', side: 'right', pillCy: 218, ...anchor(183, 176) },
  { id: 'teeth', side: 'left', pillCy: 272, ...anchor(112, 234) },
  { id: 'blood', side: 'right', pillCy: 428, ...anchor(155, 388) },
  { id: 'muscle', side: 'left', pillCy: 445, ...anchor(40, 405) },
  { id: 'gut', side: 'left', pillCy: 490, ...anchor(118, 448) },
  { id: 'skin', side: 'right', pillCy: 492, ...anchor(240, 452) },
  { id: 'bone', side: 'right', pillCy: 585, ...anchor(176, 556) }
]

function anchor(px: number, py: number) {
  const [tx, ty] = at(px, py)
  return { tx, ty }
}

export default function BodyModel({ selectedId, completedIds, onSelect }: Props) {
  const activeSpot = CALLOUTS.find((c) => c.id === selectedId)!
  return (
    <svg viewBox="0 0 360 720" className="body-model-svg" role="img" aria-label="小朋友身体部位示意图">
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
        const x = spec.side === 'left' ? PILL.gap : 360 - PILL.gap - PILL.w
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
              x={x + 41}
              y={pillCy + 5}
              fontSize="15"
              fontWeight="800"
              fill={active ? '#8A4E0E' : V2.text}
            >
              {part.name}
            </text>
            {done && (
              <text x={x + PILL.w - 17} y={pillCy + 5} fontSize="13" fontWeight="900" fill="#4E9E3A">
                ✓
              </text>
            )}
          </g>
        )
      })}
    </svg>
  )
}
