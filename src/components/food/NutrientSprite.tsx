import { useId, type ReactNode } from 'react'
import { getNutrientSpriteUrl } from './imageRegistry'
import { isNutrientId, nutrientById } from '../../game/nutrition/nutrients'
import type { NutrientId } from '../../game/nutrition/types'

interface Props {
  nutrientId: NutrientId | string
  size?: number
}

/** 营养小精灵：统一五官模板 + 不同黏土素体和胸口徽章。 */
export default function NutrientSprite({ nutrientId, size = 88 }: Props) {
  const id = isNutrientId(nutrientId) ? nutrientById(nutrientId).id : 'carbs'
  const n = nutrientById(id)
  const customUrl = getNutrientSpriteUrl(id)
  const u = `ns${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  if (customUrl) {
    return (
      <img
        src={customUrl}
        width={size}
        height={size}
        alt={n.spiritName}
        draggable={false}
        style={{ display: 'block', objectFit: 'contain' }}
      />
    )
  }
  const bodyG = `${u}-body`

  const face = (cy = 58) => (
    <>
      <ellipse cx={39} cy={cy + 8} rx="7" ry="4.5" fill="#FF8F9C" opacity="0.6" />
      <ellipse cx={81} cy={cy + 8} rx="7" ry="4.5" fill="#FF8F9C" opacity="0.6" />
      <ellipse cx={46} cy={cy} rx="5.5" ry="6.5" fill="#2B2426" />
      <ellipse cx={74} cy={cy} rx="5.5" ry="6.5" fill="#2B2426" />
      <circle cx={44.5} cy={cy - 2} r="1.8" fill="#FFFFFF" />
      <circle cx={72.5} cy={cy - 2} r="1.8" fill="#FFFFFF" />
      <path d={`M53 ${cy + 9} Q60 ${cy + 16} 67 ${cy + 9}`} fill="none" stroke="#5A3535" strokeWidth="3" strokeLinecap="round" />
    </>
  )

  const limbs = (
    <>
      <path d="M24 70 Q12 74 12 64 M96 70 Q108 74 108 62" fill="none" stroke={n.color} strokeWidth="7" strokeLinecap="round" />
      <path d="M46 102 L44 110 M74 102 L76 110" stroke={n.color} strokeWidth="8" strokeLinecap="round" />
      <ellipse cx="42" cy="111" rx="7" ry="4" fill="#4B3A35" />
      <ellipse cx="78" cy="111" rx="7" ry="4" fill="#4B3A35" />
    </>
  )

  let body: ReactNode = null
  let badge: ReactNode = null

  switch (id) {
    case 'carbs':
      body = (
        <>
          {Array.from({ length: 10 }).map((_, i) => (
            <path
              key={i}
              d="M60 2 L55 12 L65 12 Z"
              fill={n.color}
              opacity="0.75"
              transform={`rotate(${i * 36} 60 62)`}
            />
          ))}
          <circle cx="60" cy="62" r="44" fill={`url(#${bodyG})`} />
        </>
      )
      badge = <path d="M61 73 L53 85 L60 85 L57 95 L68 82 L61 82 Z" fill={n.color} />
      break
    case 'protein':
      body = (
        <>
          {limbs}
          <rect x="20" y="24" width="80" height="82" rx="28" fill={`url(#${bodyG})`} />
          {face(56)}
        </>
      )
      badge = (
        <path
          d="M60 73 L63.5 80 L71.5 81 L65.5 86.5 L67.5 94.5 L60 90.2 L52.5 94.5 L54.5 86.5 L48.5 81 L56.5 80 Z"
          fill={n.color}
        />
      )
      break
    case 'fat':
      body = (
        <>
          {limbs}
          <path
            d="M60 14 C72 34 102 54 100 76 C98 102 78 106 60 106 C42 106 22 102 20 76 C18 54 48 34 60 14 Z"
            fill={`url(#${bodyG})`}
          />
          {face(62)}
        </>
      )
      badge = <path d="M60 74 C64 80 67 84 67 88 A7 7 0 0 1 53 88 C53 84 56 80 60 74 Z" fill={n.color} />
      break
    case 'vitaminC':
      body = (
        <>
          {limbs}
          <circle cx="60" cy="63" r="43" fill={`url(#${bodyG})`} />
          <path d="M60 22 C66 12 80 10 86 16 C80 25 68 27 60 22 Z" fill="#3E8E3A" />
          {face(56)}
        </>
      )
      badge = (
        <text x="60" y="93" textAnchor="middle" fontSize="21" fontWeight="800" fill={n.color} fontFamily="system-ui, sans-serif">
          C
        </text>
      )
      break
    case 'vitaminA':
      body = (
        <>
          {limbs}
          <path d="M24 28 Q60 16 96 28 V64 C96 92 78 104 60 109 C42 104 24 92 24 64 Z" fill={`url(#${bodyG})`} />
          {face(53)}
        </>
      )
      badge = (
        <>
          <path d="M47 84 Q60 74 73 84 Q60 94 47 84 Z" fill="#FFFFFF" stroke={n.color} strokeWidth="2" />
          <circle cx="60" cy="84" r="4" fill={n.color} />
        </>
      )
      break
    case 'calcium':
      body = (
        <>
          {limbs}
          <rect x="22" y="24" width="76" height="82" rx="32" fill={`url(#${bodyG})`} />
          {face(54)}
        </>
      )
      badge = (
        <g fill={n.color} transform="rotate(-30 60 84)">
          <rect x="51" y="81" width="18" height="6" rx="3" />
          <circle cx="50" cy="80" r="4" />
          <circle cx="50" cy="88" r="4" />
          <circle cx="70" cy="80" r="4" />
          <circle cx="70" cy="88" r="4" />
        </g>
      )
      break
    case 'iron':
      body = (
        <>
          {limbs}
          <rect x="20" y="26" width="80" height="80" rx="24" fill={`url(#${bodyG})`} />
          <path d="M28 26 V20 H92 V26" stroke={n.color} strokeWidth="6" strokeLinecap="round" fill="none" />
          {face(55)}
        </>
      )
      badge = (
        <text x="60" y="93" textAnchor="middle" fontSize="17" fontWeight="800" fill={n.color} fontFamily="system-ui, sans-serif">
          Fe
        </text>
      )
      break
    case 'vitaminD':
      body = (
        <>
          {Array.from({ length: 12 }).map((_, i) => (
            <line
              key={i}
              x1="60"
              y1="4"
              x2="60"
              y2="14"
              stroke="#F2C32E"
              strokeWidth="5"
              strokeLinecap="round"
              transform={`rotate(${i * 30} 60 62)`}
            />
          ))}
          <circle cx="60" cy="62" r="43" fill={`url(#${bodyG})`} />
          {face(56)}
        </>
      )
      badge = (
        <g stroke={n.color} strokeWidth="2.5" strokeLinecap="round">
          <circle cx="60" cy="84" r="5" fill={n.color} />
          <line x1="60" y1="74" x2="60" y2="77" />
          <line x1="60" y1="91" x2="60" y2="94" />
          <line x1="50" y1="84" x2="53" y2="84" />
          <line x1="67" y1="84" x2="70" y2="84" />
        </g>
      )
      break
    case 'fiber':
      body = (
        <>
          <circle cx="32" cy="82" r="19" fill={n.color} opacity="0.75" />
          <circle cx="86" cy="82" r="19" fill={n.color} opacity="0.75" />
          <circle cx="60" cy="58" r="38" fill={`url(#${bodyG})`} />
          <path d="M50 24 Q46 12 40 12 M70 24 Q74 12 80 12" stroke="#3E8452" strokeWidth="4" strokeLinecap="round" fill="none" />
          <circle cx="40" cy="12" r="4.5" fill="#3E8452" />
          <circle cx="80" cy="12" r="4.5" fill="#3E8452" />
          {face(55)}
        </>
      )
      badge = (
        <path d="M50 88 C54 78 68 78 70 85 C66 92 56 95 50 88 Z" fill={n.color} />
      )
      break
  }

  const isFullBody = id === 'protein' || id === 'fat' || id === 'vitaminA'

  return (
    <svg width={size} height={size} viewBox="0 0 120 120" role="img" aria-label={n.spiritName} style={{ display: 'block' }}>
      <defs>
        <radialGradient id={bodyG} cx="34%" cy="26%" r="76%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.55" />
          <stop offset="35%" stopColor={n.color} />
          <stop offset="100%" stopColor={n.color} />
        </radialGradient>
      </defs>
      {!isFullBody && limbs}
      {body}
      {badge}
    </svg>
  )
}
