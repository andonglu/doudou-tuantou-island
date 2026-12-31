import BodyPartIcon from './BodyPartIcon'
import { BODY_PART_MAP } from '../../game/nutrition/bodySystems'
import type { BodyPartId } from '../../game/nutrition/types'
import { INK, INK_60, PART_TONE, V2, inkStroke } from './paintV2'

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

// 锚点 (tx, ty) 落在胶囊同侧的对应部位上，引线走身体外侧短直路径，不横穿躯干、不遮挡五官。
// pillCy / side / 引线折点算法保持不变（CALLOUTS 避让机制）。
const CALLOUTS: CalloutSpec[] = [
  { id: 'teeth', side: 'left', pillCy: 80, tx: 168, ty: 94, accent: '#6FB8E8' },
  { id: 'muscle', side: 'left', pillCy: 164, tx: 118, ty: 204, accent: '#F2846E' },
  { id: 'gut', side: 'left', pillCy: 246, tx: 156, ty: 236, accent: '#67B87A' },
  { id: 'eye', side: 'right', pillCy: 48, tx: 198, ty: 70, accent: '#5C8EE0' },
  { id: 'blood', side: 'right', pillCy: 118, tx: 218, ty: 144, accent: '#F25555' },
  { id: 'bone', side: 'right', pillCy: 186, tx: 236, ty: 204, accent: '#B9C7DC' },
  { id: 'skin', side: 'right', pillCy: 258, tx: 256, ty: 232, accent: '#E9B283' }
]

/**
 * V2.0 平涂色板：不再用径向 / 线性渐变塑体积，而是「底色 + 左上亮部 + 右下暗部」三层色块。
 * 皮肤 / 头发 / 衣服都取中等饱和度的暖色，描边统一走 paintV2 的暖棕墨线。
 */
const SKIN = '#F6C99E'
const SKIN_LIT = '#FBDDBE'
const SKIN_SHADE = '#E3A87A'
const HAIR = '#8E6240'
const HAIR_LIT = '#B07A50'
const HAIR_SHADE = '#6F4A2E'
const SHIRT = '#9AD1EA'
const SHIRT_LIT = '#BFE6F4'
const SHIRT_SHADE = '#74B5D8'
const OVERALL = '#6FA9D8'
const OVERALL_LIT = '#8CC3E8'
const OVERALL_SHADE = '#5590C4'
const SHOE = '#F0A060'
const SHOE_LIT = '#F7BE8C'
const SHOE_SHADE = '#D8854A'
const BLOOMER = '#5E9BC8'

/** 身体健康小剧场的 V2.0 手绘风小朋友身体模型：圆润可爱，色块分层 + 暖棕描边，外圈引线标注部位。 */
export default function BodyModel({ selectedId, completedIds, onSelect }: Props) {
  return (
    <svg viewBox="0 0 360 380" className="body-model-svg" role="img" aria-label="小朋友身体部位示意图">
      {/* 地面投影：暖棕柔和椭圆，不再用高斯模糊滤镜 */}
      <ellipse cx="180" cy="358" rx="70" ry="10" fill="rgba(89, 70, 56, 0.16)" />

      {/* 腿与鞋 */}
      <rect x="149" y="258" width="25" height="76" rx="12" fill={SKIN} {...inkStroke(1.6, INK_60)} />
      <rect x="186" y="258" width="25" height="76" rx="12" fill={SKIN} {...inkStroke(1.6, INK_60)} />
      <rect x="152" y="262" width="9" height="60" rx="4.5" fill={SKIN_LIT} opacity="0.9" />
      <rect x="189" y="262" width="9" height="60" rx="4.5" fill={SKIN_LIT} opacity="0.9" />
      <rect x="148" y="318" width="27" height="14" rx="6" fill="#FFFFFF" {...inkStroke(1.4, INK_60)} />
      <rect x="185" y="318" width="27" height="14" rx="6" fill="#FFFFFF" {...inkStroke(1.4, INK_60)} />
      <path d="M139 336 C139 327 168 327 175 333 C178 337 176 348 169 348 H143 C139 348 138 341 139 336 Z" fill={SHOE} {...inkStroke()} />
      <path d="M185 336 C185 327 214 327 221 333 C224 337 222 348 215 348 H189 C185 348 184 341 185 336 Z" fill={SHOE} {...inkStroke()} />
      <path d="M141 333.5 C145 328.5 156 328 162 330.5 L160 336 H142 Z" fill={SHOE_LIT} />
      <path d="M187 333.5 C191 328.5 202 328 208 330.5 L206 336 H188 Z" fill={SHOE_LIT} />
      <path d="M169 348 H143 C140.5 348 139 344 139 340 L176 340 C177 344 175 348 169 348 Z" fill={SHOE_SHADE} opacity="0.8" />
      <path d="M215 348 H189 C186.5 348 185 344 185 340 L222 340 C223 344 221 348 215 348 Z" fill={SHOE_SHADE} opacity="0.8" />
      <rect x="142" y="344" width="32" height="5" rx="2.5" fill="#FFF6EA" />
      <rect x="186" y="344" width="32" height="5" rx="2.5" fill="#FFF6EA" />

      {/* 手臂（圆润自然下垂微张） */}
      <path d="M137 148 C114 158 106 192 106 226" fill="none" stroke={INK} strokeWidth="26.4" strokeLinecap="round" opacity="0.5" />
      <path d="M223 148 C246 158 254 192 254 226" fill="none" stroke={INK} strokeWidth="26.4" strokeLinecap="round" opacity="0.5" />
      <path d="M137 148 C114 158 106 192 106 226" fill="none" stroke={SKIN} strokeWidth="23" strokeLinecap="round" />
      <path d="M223 148 C246 158 254 192 254 226" fill="none" stroke={SKIN} strokeWidth="23" strokeLinecap="round" />
      <circle cx="106" cy="231" r="12" fill={SKIN} {...inkStroke()} />
      <circle cx="254" cy="231" r="12" fill={SKIN} {...inkStroke()} />
      <path d="M128 160 C120 172 117 186 116 200" fill="none" stroke={SKIN_LIT} strokeWidth="5" strokeLinecap="round" opacity="0.9" />
      <path d="M232 160 C240 172 243 186 244 200" fill="none" stroke={SKIN_SHADE} strokeWidth="4" strokeLinecap="round" opacity="0.7" />
      {/* 短袖袖口 */}
      <path d="M124 138 C112 146 110 166 118 176 L138 168 Z" fill={SHIRT} {...inkStroke()} />
      <path d="M236 138 C248 146 250 166 242 176 L222 168 Z" fill={SHIRT} {...inkStroke()} />

      {/* 身体与背带裤：底色 + 左上亮部 + 右下暗部，暖棕描边 */}
      <path d="M134 134 Q180 122 226 134 L226 248 Q180 260 134 248 Z" fill={SHIRT} {...inkStroke()} />
      <path d="M138 136.5 Q160 128 180 128 L180 138 Q160 140 140 146 Z" fill={SHIRT_LIT} opacity="0.9" />
      <path d="M222 140 L226 134 L226 248 Q205 254 190 256 L190 246 Q208 244 222 240 Z" fill={SHIRT_SHADE} opacity="0.85" />
      <path d="M142 172 H218 L222 258 Q180 268 138 258 Z" fill={OVERALL} {...inkStroke()} />
      <path d="M146 174 H214 L215 182 H145 Z" fill={OVERALL_LIT} />
      <path d="M214 190 L218 172 L222 258 Q205 263 190 265 L190 256 Q206 254 216 250 Z" fill={OVERALL_SHADE} opacity="0.85" />
      <rect x="148" y="134" width="14" height="46" rx="6" fill={OVERALL_LIT} {...inkStroke(1.4, INK_60)} />
      <rect x="198" y="134" width="14" height="46" rx="6" fill={OVERALL_LIT} {...inkStroke(1.4, INK_60)} />
      <rect x="205" y="136" width="4" height="42" fill={OVERALL_SHADE} opacity="0.7" />
      <circle cx="155" cy="176" r="4.5" fill="#FFDF7A" {...inkStroke(1.2, INK_60)} />
      <circle cx="205" cy="176" r="4.5" fill="#FFDF7A" {...inkStroke(1.2, INK_60)} />
      <rect x="163" y="192" width="34" height="28" rx="9" fill={OVERALL_LIT} {...inkStroke(1.4, INK_60)} />
      <rect x="166" y="195" width="10" height="6" rx="3" fill="#FFFFFF" opacity="0.55" />
      {/* 口袋上小苹果 */}
      <circle cx="180" cy="206" r="8" fill="#EE7A70" {...inkStroke(1.3, INK_60)} />
      <path d="M175.5 201.5 C176.5 199.5 178.5 199 180 199.5 L180 203 C177.8 203 176.2 202.4 175.5 201.5 Z" fill="#F7A79F" />
      <path d="M180 198 Q182 193 185 192" stroke="#5C9E3C" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      {/* 短裤裤腿 */}
      <path d="M136 252 L176 254 L174 272 H138 Z" fill={BLOOMER} {...inkStroke(1.5, INK_60)} />
      <path d="M184 254 L224 252 L222 272 H186 Z" fill={BLOOMER} {...inkStroke(1.5, INK_60)} />
      <path d="M138 268 H173 M187 268 H222" stroke={OVERALL_SHADE} strokeWidth="2" strokeLinecap="round" opacity="0.8" />

      {/* 脖子与头 */}
      <rect x="169" y="110" width="22" height="24" rx="9" fill={SKIN} {...inkStroke(1.5, INK_60)} />
      <rect x="169" y="122" width="22" height="8" rx="4" fill={SKIN_SHADE} opacity="0.6" />
      <circle cx="132" cy="78" r="11" fill={SKIN} {...inkStroke()} />
      <circle cx="228" cy="78" r="11" fill={SKIN} {...inkStroke()} />
      <ellipse cx="180" cy="76" rx="49" ry="48" fill={SKIN} {...inkStroke()} />
      <ellipse cx="180" cy="76" rx="49" ry="48" fill="none" stroke={INK} strokeWidth="1.7" strokeLinecap="round" opacity="0.35" transform="translate(0.9 0.9)" />
      {/* 左上亮部：额头与左脸颊 */}
      <path d="M141 62 C146 44 160 34 176 32.5 L176 47 C163 49 152 56 146 68 Z" fill={SKIN_LIT} opacity="0.85" />
      <path d="M134.5 84 C137 92 142 98 148 102 L146 108 C139 103 135 95 134 87 Z" fill={SKIN_LIT} opacity="0.7" />
      {/* 右下暖色暗部：右下颌 */}
      <path d="M224 88 C222 100 214 110 202 116 C210 118 216 116 220 112 C223 105 225 96 224 88 Z" fill={SKIN_SHADE} opacity="0.7" />

      {/* 软萌刘海发型：底色 + 左上高光带 + 右下暗部 */}
      <path
        d="M130 72 C126 28 152 16 180 17 C210 16 234 30 230 72 C222 56 214 46 202 46 C198 52 190 52 184 45 C176 54 162 54 156 46 C146 48 138 58 130 72 Z"
        fill={HAIR}
        {...inkStroke()}
      />
      <path d="M148 30 C162 22 190 21 206 30 C194 26 170 26 148 30 Z" fill={HAIR_LIT} />
      <path d="M212 36 C222 44 227 56 229 70 C224 58 218 50 212 46 C210 42 210 38 212 36 Z" fill={HAIR_SHADE} opacity="0.85" />
      <path d="M132 66 C136 52 142 44 150 42 C148 50 144 60 140 68 Z" fill={HAIR_LIT} opacity="0.7" />
      <path d="M150 28 C164 22 190 22 206 28" stroke="#B9855D" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.5" />

      {/* 可爱五官（无遮挡） */}
      <ellipse cx="162" cy="74" rx="5.5" ry="6.5" fill="#3B2E2A" />
      <ellipse cx="198" cy="74" rx="5.5" ry="6.5" fill="#3B2E2A" />
      <circle cx="160" cy="71.5" r="2" fill="#FFFFFF" />
      <circle cx="196" cy="71.5" r="2" fill="#FFFFFF" />
      <path d="M154 63 Q162 59 169 62" stroke="#6E4630" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M191 62 Q198 59 206 63" stroke="#6E4630" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <ellipse cx="150" cy="86" rx="8" ry="5" fill="#F6A79A" opacity="0.55" />
      <ellipse cx="210" cy="86" rx="8" ry="5" fill="#F6A79A" opacity="0.55" />
      <path d="M171 90 Q180 101 189 90 Z" fill="#E8666F" {...inkStroke(1.3, INK_60)} />

      {/* 选中的身体部位：柔和的呼吸高亮环（不挡细节） */}
      {(() => {
        const activeSpot = CALLOUTS.find((c) => c.id === selectedId)!
        return (
          <g>
            <circle cx={activeSpot.tx} cy={activeSpot.ty} r="13" fill={V2.yellow} opacity="0.32">
              <animate attributeName="r" values="11;17;11" dur="2s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.4;0.12;0.4" dur="2s" repeatCount="indefinite" />
            </circle>
            <circle cx={activeSpot.tx} cy={activeSpot.ty} r="4" fill={V2.action} opacity="0.9" stroke={INK} strokeWidth="0.9" />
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
              stroke={active ? V2.action : done ? V2.success : PART_TONE[spec.id]}
              strokeWidth={active ? 2.8 : 2}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={active ? undefined : '3 3'}
            />
            <circle cx={spec.tx} cy={spec.ty} r="3" fill={active ? V2.action : done ? V2.success : PART_TONE[spec.id]} />
            <rect
              x={x}
              y={pillCy - pillH / 2}
              width={pillW}
              height={pillH}
              rx="17"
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
