import { BODY_PART_MAP } from '../../game/nutrition/bodySystems'
export { BODY_PARTS } from '../../game/nutrition/bodySystems'
import type { BodyPartId } from '../../game/nutrition/types'

interface Props {
  selectedId: BodyPartId
  completedIds: BodyPartId[]
  onSelect: (id: BodyPartId) => void
}

const SPOTS: { id: BodyPartId; cx: number; cy: number; label: string }[] = [
  { id: 'eye', cx: 130, cy: 62, label: '眼睛' },
  { id: 'teeth', cx: 130, cy: 92, label: '牙齿' },
  { id: 'muscle', cx: 64, cy: 166, label: '肌肉' },
  { id: 'blood', cx: 153, cy: 150, label: '血液' },
  { id: 'bone', cx: 130, cy: 166, label: '骨骼' },
  { id: 'gut', cx: 130, cy: 208, label: '肠道' },
  { id: 'skin', cx: 186, cy: 216, label: '皮肤' }
]

/** 身体健康小剧场的卡通身体示意模型（非角色立绘，不占用豆豆/团团形象）。 */
export default function BodyModel({ selectedId, completedIds, onSelect }: Props) {
  return (
    <svg viewBox="0 0 260 350" className="body-model-svg" role="img" aria-label="身体部位示意图">
      <defs>
        <radialGradient id="bm-skin" cx="36%" cy="26%" r="80%">
          <stop offset="0%" stopColor="#FFF1DF" />
          <stop offset="60%" stopColor="#F7D5B5" />
          <stop offset="100%" stopColor="#DFB28E" />
        </radialGradient>
        <linearGradient id="bm-shirt" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#BFE8F7" />
          <stop offset="100%" stopColor="#7CC6E6" />
        </linearGradient>
      </defs>

      {/* 腿 */}
      <rect x="99" y="250" width="26" height="74" rx="13" fill="url(#bm-skin)" />
      <rect x="135" y="250" width="26" height="74" rx="13" fill="url(#bm-skin)" />
      <ellipse cx="106" cy="324" rx="19" ry="10" fill="#FFFFFF" stroke="#D8CFC4" strokeWidth="2" />
      <ellipse cx="154" cy="324" rx="19" ry="10" fill="#FFFFFF" stroke="#D8CFC4" strokeWidth="2" />
      {/* 手臂 */}
      <path d="M88 136 C62 150 54 190 56 224" fill="none" stroke="url(#bm-skin)" strokeWidth="24" strokeLinecap="round" />
      <path d="M172 136 C198 150 206 190 204 224" fill="none" stroke="url(#bm-skin)" strokeWidth="24" strokeLinecap="round" />
      {/* 身体 */}
      <path d="M86 126 Q130 114 174 126 L176 252 Q130 266 84 252 Z" fill="url(#bm-shirt)" />
      <path d="M96 252 L94 278 H166 L164 252 Z" fill="#6AAAD1" opacity="0.6" />
      {/* 头 */}
      <circle cx="130" cy="68" r="46" fill="url(#bm-skin)" />
      <path d="M86 58 C84 18 112 10 132 12 C156 10 176 24 174 58 C162 38 148 34 130 36 C112 34 98 38 86 58 Z" fill="#8B5E3C" />
      <circle cx="112" cy="62" r="4" fill="#3D2E28" />
      <circle cx="148" cy="62" r="4" fill="#3D2E28" />
      <ellipse cx="102" cy="74" rx="6" ry="3.5" fill="#FF9E9E" opacity="0.45" />
      <ellipse cx="158" cy="74" rx="6" ry="3.5" fill="#FF9E9E" opacity="0.45" />
      <rect x="117" y="82" width="26" height="10" rx="5" fill="#FFFFFF" />

      {SPOTS.map((spot) => {
        const part = BODY_PART_MAP[spot.id]
        const active = selectedId === spot.id
        const done = completedIds.includes(spot.id)
        return (
          <g
            key={spot.id}
            className={`body-spot ${active ? 'active' : ''}`}
            onClick={() => onSelect(spot.id)}
            style={{ cursor: 'pointer' }}
          >
            <circle
              cx={spot.cx}
              cy={spot.cy}
              r={active ? 15 : 12}
              fill={active ? '#FFF6C7' : done ? '#E7F8DC' : '#FFFFFF'}
              fillOpacity="0.94"
              stroke={active ? '#F59E2D' : done ? '#67B74E' : '#6CB8D9'}
              strokeWidth={active ? 4 : 2.5}
            />
            <text x={spot.cx} y={spot.cy + 5} textAnchor="middle" fontSize={active ? 13 : 11}>
              {part.emoji}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
