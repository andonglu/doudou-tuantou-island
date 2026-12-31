import BodyPartIcon from './BodyPartIcon'
import { BODY_PART_MAP } from '../../game/nutrition/bodySystems'
import type { BodyPartId } from '../../game/nutrition/types'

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
  accent: string
}

// 引线按上下顺序排列，互不交叉；标签放在身体两侧，不遮挡五官。
const CALLOUTS: CalloutSpec[] = [
  { id: 'teeth', side: 'left', pillCy: 80, tx: 126, ty: 96, accent: '#6FB8E8' },
  { id: 'muscle', side: 'left', pillCy: 164, tx: 96, ty: 162, accent: '#F2846E' },
  { id: 'gut', side: 'left', pillCy: 246, tx: 124, ty: 216, accent: '#67B87A' },
  { id: 'eye', side: 'right', pillCy: 48, tx: 158, ty: 66, accent: '#5C8EE0' },
  { id: 'blood', side: 'right', pillCy: 118, tx: 154, ty: 150, accent: '#F25555' },
  { id: 'bone', side: 'right', pillCy: 186, tx: 148, ty: 174, accent: '#B9C7DC' },
  { id: 'skin', side: 'right', pillCy: 258, tx: 184, ty: 232, accent: '#E9B283' }
]

/** 身体健康小剧场的软陶风小朋友身体模型：圆润可爱，外圈引线标注部位。 */
export default function BodyModel({ selectedId, completedIds, onSelect }: Props) {
  return (
    <svg viewBox="0 0 360 380" className="body-model-svg" role="img" aria-label="小朋友身体部位示意图">
      <defs>
        <radialGradient id="bm2-skin" cx="36%" cy="24%" r="80%">
          <stop offset="0%" stopColor="#FFF1E2" />
          <stop offset="58%" stopColor="#FAD3B6" />
          <stop offset="100%" stopColor="#E5AE8B" />
        </radialGradient>
        <linearGradient id="bm2-hair" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9D6A45" />
          <stop offset="1" stopColor="#6F462B" />
        </linearGradient>
        <linearGradient id="bm2-shirt" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#BCEAF4" />
          <stop offset="100%" stopColor="#78C8E3" />
        </linearGradient>
        <linearGradient id="bm2-overall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8CC8F2" />
          <stop offset="100%" stopColor="#5B9FD9" />
        </linearGradient>
        <filter id="bm2-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3.2" />
        </filter>
      </defs>

      <ellipse cx="180" cy="358" rx="74" ry="12" fill="rgba(120,80,40,0.2)" filter="url(#bm2-shadow)" />

      {/* 腿与鞋 */}
      <rect x="149" y="258" width="25" height="76" rx="12" fill="url(#bm2-skin)" />
      <rect x="186" y="258" width="25" height="76" rx="12" fill="url(#bm2-skin)" />
      <rect x="148" y="318" width="27" height="14" rx="6" fill="#FFFFFF" />
      <rect x="185" y="318" width="27" height="14" rx="6" fill="#FFFFFF" />
      <path d="M139 336 C139 327 168 327 175 333 C178 337 176 348 169 348 H143 C139 348 138 341 139 336 Z" fill="#FF9B54" />
      <path d="M185 336 C185 327 214 327 221 333 C224 337 222 348 215 348 H189 C185 348 184 341 185 336 Z" fill="#FF9B54" />
      <rect x="142" y="344" width="32" height="5" rx="2.5" fill="#FFF6EA" />
      <rect x="186" y="344" width="32" height="5" rx="2.5" fill="#FFF6EA" />

      {/* 手臂（圆润自然下垂微张） */}
      <path d="M137 148 C114 158 106 192 106 226" fill="none" stroke="url(#bm2-skin)" strokeWidth="23" strokeLinecap="round" />
      <path d="M223 148 C246 158 254 192 254 226" fill="none" stroke="url(#bm2-skin)" strokeWidth="23" strokeLinecap="round" />
      <circle cx="106" cy="231" r="12" fill="url(#bm2-skin)" />
      <circle cx="254" cy="231" r="12" fill="url(#bm2-skin)" />
      {/* 短袖袖口 */}
      <path d="M124 138 C112 146 110 166 118 176 L138 168 Z" fill="#78C8E3" />
      <path d="M236 138 C248 146 250 166 242 176 L222 168 Z" fill="#78C8E3" />

      {/* 身体与背带裤 */}
      <path d="M134 134 Q180 122 226 134 L226 248 Q180 260 134 248 Z" fill="url(#bm2-shirt)" />
      <path d="M142 172 H218 L222 258 Q180 268 138 258 Z" fill="url(#bm2-overall)" />
      <rect x="148" y="134" width="14" height="46" rx="6" fill="#6EAFE6" />
      <rect x="198" y="134" width="14" height="46" rx="6" fill="#6EAFE6" />
      <circle cx="155" cy="176" r="4.5" fill="#FFE07A" />
      <circle cx="205" cy="176" r="4.5" fill="#FFE07A" />
      <rect x="163" y="192" width="34" height="28" rx="9" fill="#7CC0EE" />
      {/* 口袋上小苹果 */}
      <circle cx="180" cy="206" r="8" fill="#F2554D" />
      <path d="M180 198 Q182 193 185 192" stroke="#5C9E3C" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      {/* 短裤裤腿 */}
      <path d="M136 252 L176 254 L174 272 H138 Z" fill="#5698D4" />
      <path d="M184 254 L224 252 L222 272 H186 Z" fill="#5698D4" />

      {/* 脖子与头 */}
      <rect x="169" y="110" width="22" height="24" rx="9" fill="url(#bm2-skin)" />
      <circle cx="132" cy="78" r="11" fill="url(#bm2-skin)" />
      <circle cx="228" cy="78" r="11" fill="url(#bm2-skin)" />
      <ellipse cx="180" cy="76" rx="49" ry="48" fill="url(#bm2-skin)" />

      {/* 软萌刘海发型 */}
      <path
        d="M130 72 C126 28 152 16 180 17 C210 16 234 30 230 72 C222 56 214 46 202 46 C198 52 190 52 184 45 C176 54 162 54 156 46 C146 48 138 58 130 72 Z"
        fill="url(#bm2-hair)"
      />
      <path d="M150 28 C164 22 190 22 206 28" stroke="#B9855D" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.55" />

      {/* 可爱五官（无遮挡） */}
      <ellipse cx="162" cy="74" rx="5.5" ry="6.5" fill="#2E2422" />
      <ellipse cx="198" cy="74" rx="5.5" ry="6.5" fill="#2E2422" />
      <circle cx="160" cy="71.5" r="2" fill="#FFFFFF" />
      <circle cx="196" cy="71.5" r="2" fill="#FFFFFF" />
      <path d="M154 63 Q162 59 169 62" stroke="#6E4630" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M191 62 Q198 59 206 63" stroke="#6E4630" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <ellipse cx="150" cy="86" rx="8" ry="5" fill="#FF9090" opacity="0.48" />
      <ellipse cx="210" cy="86" rx="8" ry="5" fill="#FF9090" opacity="0.48" />
      <path d="M171 90 Q180 101 189 90 Z" fill="#E85D68" />
      <path d="M171 90 Q180 101 189 90" fill="none" stroke="#9C4A3C" strokeWidth="2" strokeLinecap="round" />

      {/* 选中的身体部位：柔和的呼吸高亮环（不挡细节） */}
      {(() => {
        const activeSpot = CALLOUTS.find((c) => c.id === selectedId)!
        return (
          <g>
            <circle cx={activeSpot.tx} cy={activeSpot.ty} r="13" fill="#FFE680" opacity="0.32">
              <animate attributeName="r" values="11;17;11" dur="2s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.4;0.12;0.4" dur="2s" repeatCount="indefinite" />
            </circle>
            <circle cx={activeSpot.tx} cy={activeSpot.ty} r="4" fill="#F59E2D" opacity="0.85" />
          </g>
        )
      })()}

      {/* 两侧引线标注卡片 */}
      {CALLOUTS.map((spec) => {
        const part = BODY_PART_MAP[spec.id]
        const active = selectedId === spec.id
        const done = completedIds.includes(spec.id)
        const pillW = 96
        const pillH = 34
        const x = spec.side === 'left' ? 4 : 260
        const pillCy = spec.pillCy
        const edgeX = spec.side === 'left' ? x + pillW : x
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
              stroke={active ? '#F59E2D' : done ? '#78BF60' : '#B9C4CE'}
              strokeWidth={active ? 2.8 : 2}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={active ? undefined : '3 3'}
            />
            <rect
              x={x}
              y={pillCy - pillH / 2}
              width={pillW}
              height={pillH}
              rx="17"
              fill={active ? '#FFF1C9' : done ? '#EFFBE6' : '#FFFDF8'}
              stroke={active ? '#F59E2D' : done ? '#8CCF70' : '#E5D9C4'}
              strokeWidth={active ? 3 : 2}
            />
            <g transform={`translate(${x + 6} ${pillCy - 12})`}>
              <BodyPartIcon id={spec.id} size={24} />
            </g>
            <text
              x={x + 41}
              y={pillCy + 5}
              fontSize="15"
              fontWeight="800"
              fill={active ? '#8A4E0E' : '#4C3A2B'}
            >
              {part.name}
            </text>
            {done && (
              <text x={x + pillW - 17} y={pillCy + 5} fontSize="13" fontWeight="900" fill="#4E9E3A">
                ✓
              </text>
            )}
          </g>
        )
      })}
    </svg>
  )
}
