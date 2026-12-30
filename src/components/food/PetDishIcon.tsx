import { useId, type ReactNode } from 'react'
import { getFoodImageUrl } from './imageRegistry'

interface Props {
  recipeId: string
  size?: number
}

/** 宠物狗饭成品插画：统一奶白陶碗配薄荷蓝边，碗里按食谱画不同食材。 */
export default function PetDishIcon({ recipeId, size = 80 }: Props) {
  const customUrl = getFoodImageUrl(`dish-${recipeId}`)
  const u = `pd${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  if (customUrl) {
    return (
      <img
        src={customUrl}
        width={size}
        height={size}
        alt={recipeId}
        draggable={false}
        style={{ display: 'block', objectFit: 'contain' }}
      />
    )
  }
  const bowlId = `${u}-bowl`
  const foodId = `${u}-food`

  let soupColor = ['#FFE39A', '#F2B544', '#D99525']
  const bits: ReactNode[] = []

  if (recipeId === 'clam-corn-soup') {
    soupColor = ['#FFE9A8', '#F4BD48', '#D69326']
    bits.push(
      <path key="clam1" d="M38 56 C36 44 50 40 54 52 Z" fill="#FFF3DC" stroke="#D9B98E" strokeWidth="1.5" />,
      <path key="clam2" d="M68 54 C70 42 84 44 82 57 Z" fill="#FFF3DC" stroke="#D9B98E" strokeWidth="1.5" />,
      <ellipse key="c1" cx="58" cy="54" rx="4" ry="3" fill="#FFD53E" />,
      <ellipse key="c2" cx="64" cy="58" rx="4" ry="3" fill="#FFD53E" />,
      <ellipse key="s1" cx="52" cy="57" rx="3" ry="2" fill="#6BBE52" />,
      <ellipse key="s2" cx="74" cy="58" rx="3" ry="2" fill="#6BBE52" />
    )
  } else if (recipeId === 'chicken-carrot-porridge') {
    soupColor = ['#FFFFFF', '#FAF3E1', '#E8DCC2']
    bits.push(
      <rect key="r1" x="46" y="50" width="11" height="7" rx="2.5" fill="#E89A4A" transform="rotate(18 51 53)" />,
      <rect key="r2" x="64" y="54" width="10" height="7" rx="2.5" fill="#F0A356" transform="rotate(-15 69 57)" />,
      <ellipse key="c1" cx="59" cy="51" rx="8" ry="4.5" fill="#F5DFC0" />,
      <ellipse key="c2" cx="48" cy="59" rx="6" ry="3.5" fill="#F0D4AE" />,
      <ellipse key="g" cx="62" cy="58" rx="3" ry="1.8" fill="#73C05B" />
    )
  } else if (recipeId === 'beef-sweetpotato-bowl') {
    soupColor = ['#FFFFFF', '#F8F0DE', '#E5D5B7']
    bits.push(
      <rect key="b1" x="42" y="49" width="13" height="9" rx="3" fill="#A64E32" />,
      <rect key="b2" x="64" y="48" width="12" height="9" rx="3" fill="#964229" />,
      <rect key="b3" x="55" y="57" width="12" height="8" rx="3" fill="#B4593A" />,
      <rect key="p1" x="50" y="58" width="9" height="7" rx="3" fill="#F28C32" />,
      <rect key="p2" x="75" y="55" width="9" height="7" rx="3" fill="#F59C42" />
    )
  } else if (recipeId === 'fish-egg-custard') {
    soupColor = ['#FFF6C9', '#F8DF7E', '#E3BD4E']
    bits.push(
      <ellipse key="f1" cx="50" cy="53" rx="9" ry="4" fill="#FAD6C4" transform="rotate(-18 50 53)" />,
      <ellipse key="f2" cx="68" cy="51" rx="8" ry="4" fill="#FAD6C4" transform="rotate(20 68 51)" />,
      <circle key="p1" cx="60" cy="59" r="3" fill="#7EC45C" />,
      <circle key="p2" cx="75" cy="58" r="2.8" fill="#7EC45C" />,
      <circle key="p3" cx="44" cy="58" r="2.5" fill="#7EC45C" />
    )
  } else if (recipeId === 'beef-cabbage-balls') {
    soupColor = ['#CBEBA8', '#93CE66', '#6AA843']
    bits.push(
      <circle key="m1" cx="47" cy="55" r="11" fill="#A95335" />,
      <circle key="m2" cx="72" cy="54" r="11" fill="#9C482D" />,
      <circle key="m3" cx="60" cy="62" r="10" fill="#B25B3A" />,
      <ellipse key="h1" cx="44" cy="51" rx="3.5" ry="2.2" fill="rgba(255,255,255,0.35)" />,
      <ellipse key="h2" cx="69" cy="50" rx="3.5" ry="2.2" fill="rgba(255,255,255,0.35)" />
    )
  } else {
    soupColor = ['#FFF3B8', '#F7D969', '#E0B845']
    bits.push(
      <rect key="t1" x="44" y="49" width="12" height="10" rx="2.5" fill="#FFFDF4" stroke="#E5DEC8" />,
      <rect key="t2" x="63" y="51" width="12" height="10" rx="2.5" fill="#FFFDF4" stroke="#E5DEC8" />,
      <rect key="t3" x="54" y="58" width="10" height="8" rx="2" fill="#FFFFFF" stroke="#E5DEC8" />,
      <circle key="g1" cx="50" cy="62" r="2.4" fill="#64B84E" />,
      <circle key="g2" cx="71" cy="61" r="2.4" fill="#64B84E" />
    )
  }

  return (
    <svg width={size} height={size} viewBox="0 28 120 88" role="img" aria-label={recipeId} style={{ display: 'block' }}>
      <defs>
        <linearGradient id={bowlId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="60%" stopColor="#F3F1EC" />
          <stop offset="100%" stopColor="#D5D2CB" />
        </linearGradient>
        <radialGradient id={foodId} cx="45%" cy="35%" r="70%">
          <stop offset="0%" stopColor={soupColor[0]} />
          <stop offset="60%" stopColor={soupColor[1]} />
          <stop offset="100%" stopColor={soupColor[2]} />
        </radialGradient>
      </defs>
      <ellipse cx="60" cy="103" rx="38" ry="8" fill="rgba(120,80,40,0.2)" />
      <ellipse cx="60" cy="96" rx="33" ry="5" fill="#E8E4DC" />
      <path d="M20 60 C22 89 38 99 60 99 C82 99 98 89 100 60 Z" fill={`url(#${bowlId})`} />
      <path d="M30 78 Q60 92 90 78" fill="none" stroke="#6FC3C9" strokeWidth="5" strokeLinecap="round" />
      <ellipse cx="60" cy="60" rx="40" ry="13" fill="#F4F1EB" />
      <ellipse cx="60" cy="60" rx="35" ry="10" fill={`url(#${foodId})`} />
      {bits}
    </svg>
  )
}
