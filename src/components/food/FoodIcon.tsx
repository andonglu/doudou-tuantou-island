import { useId, type ReactNode } from 'react'
import { getFoodImageUrl } from './imageRegistry'

interface FoodIconProps {
  id: string
  size?: number
  className?: string
}

/** 食物单品插画：统一软黏土渐变、柔和高光、暖色接触阴影，不画拟人五官。 */
export default function FoodIcon({ id, size = 72, className }: FoodIconProps) {
  const customUrl = getFoodImageUrl(id)
  const raw = useId().replace(/[^a-zA-Z0-9]/g, '')
  if (customUrl) {
    return (
      <img
        className={className}
        src={customUrl}
        width={size}
        height={size}
        alt={id}
        draggable={false}
        style={{ display: 'block', objectFit: 'contain' }}
      />
    )
  }
  const u = `f${raw}`
  const defs: ReactNode[] = []

  const clay = (light: string, mid: string, dark: string, cx = '34%', cy = '26%') => {
    const gid = `${u}-${defs.length}`
    defs.push(
      <radialGradient key={gid} id={gid} cx={cx} cy={cy} r="76%">
        <stop offset="0%" stopColor={light} />
        <stop offset="48%" stopColor={mid} />
        <stop offset="100%" stopColor={dark} />
      </radialGradient>
    )
    return `url(#${gid})`
  }

  const lin = (light: string, mid: string, dark: string) => {
    const gid = `${u}-${defs.length}`
    defs.push(
      <linearGradient key={gid} id={gid} x1="0" y1="0" x2="0.6" y2="1">
        <stop offset="0%" stopColor={light} />
        <stop offset="55%" stopColor={mid} />
        <stop offset="100%" stopColor={dark} />
      </linearGradient>
    )
    return `url(#${gid})`
  }

  const shadowId = `${u}-sh`
  defs.push(
    <radialGradient key={shadowId} id={shadowId} cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor="rgba(116,74,36,0.34)" />
      <stop offset="65%" stopColor="rgba(116,74,36,0.16)" />
      <stop offset="100%" stopColor="rgba(116,74,36,0)" />
    </radialGradient>
  )
  const sheenId = `${u}-sheen`
  defs.push(
    <radialGradient key={sheenId} id={sheenId} cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor="rgba(255,255,255,0.5)" />
      <stop offset="100%" stopColor="rgba(255,255,255,0)" />
    </radialGradient>
  )

  const softSheen = (cx = 44, cy = 42, rx = 16, ry = 10, rot = -28) => (
    <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#${sheenId})`} transform={`rotate(${rot} ${cx} ${cy})`} />
  )
  const leafPath = (x: number, y: number, s = 1, rot = 25) => (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M0 0 C8 -14 24 -14 30 -6 C24 6 8 10 0 0 Z" fill="#69B84B" />
      <path d="M2 -1 C10 -5 18 -6 26 -5" fill="none" stroke="#4C8F33" strokeWidth="1.6" strokeLinecap="round" />
    </g>
  )

  let art: ReactNode = null

  switch (id) {
    case 'apple':
      art = (
        <>
          <path
            d="M60 36 C46 24 21 32 21 60 C21 86 42 100 60 94 C78 100 99 86 99 60 C99 32 74 24 60 36 Z"
            fill={clay('#FF958A', '#E9433B', '#B42529')}
          />
          <ellipse cx="60" cy="36" rx="9" ry="4" fill="#9E2224" opacity="0.28" />
          <path d="M60 36 C59 26 61 19 66 14" fill="none" stroke="#7E4E2C" strokeWidth="6" strokeLinecap="round" />
          {leafPath(63, 25, 1.05, -18)}
          {softSheen(41, 50, 15, 20, -20)}
        </>
      )
      break
    case 'banana':
      art = (
        <>
          <path
            d="M31 24 C24 58 48 92 97 84 C103 83 104 74 97 72 C63 71 49 54 47 28 C46 20 33 16 31 24 Z"
            fill={clay('#FFE680', '#F8C834', '#D69A1B')}
          />
          <path d="M37 30 C36 56 55 79 91 78" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="32" cy="23" rx="5" ry="4" fill="#7A5226" transform="rotate(-25 32 23)" />
          <ellipse cx="99" cy="78" rx="4" ry="3.5" fill="#6E4823" />
        </>
      )
      break
    case 'orange':
      art = (
        <>
          <circle cx="60" cy="63" r="36" fill={clay('#FFC978', '#FF9428', '#DF6712')} />
          <ellipse cx="60" cy="28" rx="5" ry="3" fill="#B95512" opacity="0.45" />
          <path d="M60 28 L59 23" stroke="#7B4B24" strokeWidth="4" strokeLinecap="round" />
          {leafPath(61, 26, 0.85, -20)}
          {[[46,74],[55,81],[68,77],[75,68],[40,62],[52,68]].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="1.4" fill="#C85B10" opacity="0.25" />
          ))}
          {softSheen(45, 48, 16, 12)}
        </>
      )
      break
    case 'strawberry':
      art = (
        <>
          <path
            d="M60 101 C46 99 23 77 24 53 C25 36 44 32 60 40 C76 32 95 36 96 53 C97 77 74 99 60 101 Z"
            fill={clay('#FF8276', '#EB3E3E', '#B91F2D')}
          />
          {[[43,52],[60,54],[77,52],[35,65],[51,67],[69,67],[85,65],[45,80],[60,82],[75,80],[60,92]].map(([x, y]) => (
            <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="1.8" ry="2.7" fill="#FFD873" />
          ))}
          <path
            d="M60 40 L42 32 L50 42 L32 41 L48 48 L60 43 L72 48 L88 41 L70 42 L78 32 Z"
            fill="#58AC43"
          />
          <path d="M60 41 L61 30" stroke="#3F8730" strokeWidth="4" strokeLinecap="round" />
          {softSheen(42, 54, 10, 14, -18)}
        </>
      )
      break
    case 'carrot':
      art = (
        <g transform="rotate(24 60 62)">
          <path d="M52 32 C44 20 38 14 34 12 C38 10 48 16 56 26 Z" fill="#55A843" />
          <path d="M58 32 C56 16 58 10 60 6 C64 12 64 22 63 32 Z" fill="#6AC055" />
          <path d="M65 32 C72 20 80 14 86 13 C84 20 76 26 69 34 Z" fill="#489739" />
          <path
            d="M42 32 C42 27 78 27 78 32 C74 58 67 84 62 98 C60 102 58 102 56 98 C51 84 45 58 42 32 Z"
            fill={clay('#FFB061', '#F7852C', '#D05D12')}
          />
          <path d="M49 46 Q55 48 59 46 M53 63 Q60 65 65 62 M54 79 Q59 80 62 78" fill="none" stroke="#C85A14" strokeWidth="2.4" strokeLinecap="round" opacity="0.55" />
          {softSheen(52, 48, 7, 16, 6)}
        </g>
      )
      break
    case 'tomato':
      art = (
        <>
          <ellipse cx="60" cy="67" rx="39" ry="31" fill={clay('#FF8F73', '#EE4C37', '#BF2B26')} />
          <path
            d="M60 37 L50 30 L53 39 L38 37 L50 44 L60 41 L70 44 L82 37 L67 39 L70 30 Z"
            fill="#4DA53C"
          />
          <path d="M60 38 L60 27" stroke="#3D8A2F" strokeWidth="5" strokeLinecap="round" />
          {softSheen(41, 56, 15, 11)}
        </>
      )
      break
    case 'broccoli':
      art = (
        <>
          <path d="M48 101 L46 65 Q60 72 74 65 L72 101 Q60 106 48 101 Z" fill={lin('#C9E8A6', '#96C772', '#6C9D4C')} />
          <path d="M55 74 L43 58 M65 74 L77 58" stroke="#8BBF66" strokeWidth="7" strokeLinecap="round" />
          {[
            [38,50,15],[58,40,19],[80,50,15],[30,62,13],[48,57,15],[68,57,16],[90,62,12],[58,64,14],[76,66,12]
          ].map(([cx, cy, r]) => (
            <g key={`${cx}-${cy}`}>
              <circle cx={cx} cy={cy} r={r} fill={clay('#8AD97B', '#49A850', '#2B7B3C', '32%', '28%')} />
            </g>
          ))}
        </>
      )
      break
    case 'cabbage':
      art = (
        <>
          <ellipse cx="40" cy="68" rx="24" ry="31" fill={lin('#BCE291', '#7EC158', '#4D913A')} transform="rotate(-22 40 68)" />
          <ellipse cx="80" cy="68" rx="24" ry="31" fill={lin('#BCE291', '#7EC158', '#4D913A')} transform="rotate(22 80 68)" />
          <ellipse cx="60" cy="65" rx="32" ry="34" fill={clay('#F1FAD3', '#C8E99A', '#88BE5A')} />
          <path
            d="M60 33 C46 44 40 62 44 92 M60 33 C74 44 80 62 76 92 M60 34 C52 56 52 76 60 98 C68 76 68 56 60 34"
            fill="none"
            stroke="#F5FCE2"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.8"
          />
          {softSheen(47, 49, 12, 14)}
        </>
      )
      break
    case 'rice':
      art = (
        <>
          <ellipse cx="60" cy="57" rx="33" ry="14" fill={clay('#FFFFFF', '#FAF5E9', '#E3DAC6', '45%', '35%')} />
          {[[42,53],[50,49],[58,52],[66,48],[75,53],[48,57],[57,56],[65,57],[73,57],[53,45],[63,45]].map(([x,y]) => (
            <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="4.4" ry="2.5" fill="#FFFDF6" stroke="#E5DEC8" strokeWidth="0.8" />
          ))}
          <path d="M20 57 H100 C98 86 80 99 60 99 C40 99 22 86 20 57 Z" fill={lin('#B5E2F7', '#68B4DF', '#3D84B5')} />
          <ellipse cx="60" cy="57" rx="40" ry="11" fill="none" stroke="#E7F6FF" strokeWidth="4" />
          <path d="M32 76 Q60 88 88 76" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
        </>
      )
      break
    case 'corn': {
      const patId = `${u}-kernels`
      defs.push(
        <pattern key={patId} id={patId} width="10" height="10" patternUnits="userSpaceOnUse">
          <rect x="1" y="1" width="8" height="8" rx="3.2" fill="#FFE06A" stroke="#E5A928" strokeWidth="1" />
        </pattern>
      )
      art = (
        <g transform="rotate(-22 60 62)">
          <path d="M46 56 C24 44 20 74 30 98 C44 96 52 82 52 68 Z" fill={lin('#9CD978', '#63B44A', '#3B8430')} />
          <path d="M74 56 C96 44 100 74 90 98 C76 96 68 82 68 68 Z" fill={lin('#9CD978', '#63B44A', '#3B8430')} />
          <rect x="43" y="18" width="34" height="76" rx="17" fill="#F5B62E" />
          <rect x="43" y="18" width="34" height="76" rx="17" fill={`url(#${patId})`} />
          <path d="M48 24 C46 48 46 70 48 88" stroke="rgba(255,255,255,0.35)" strokeWidth="4" strokeLinecap="round" fill="none" />
        </g>
      )
      break
    }
    case 'bread':
      art = (
        <>
          <path
            d="M29 99 L27 50 C20 31 39 22 60 24 C81 22 100 31 93 50 L91 99 Q60 104 29 99 Z"
            fill={lin('#F0B76A', '#CF8A3B', '#9D5E22')}
          />
          <path
            d="M36 91 L35 52 C30 38 44 32 60 33 C76 32 90 38 85 52 L84 91 Q60 95 36 91 Z"
            fill={lin('#FFF3CF', '#F7DFA6', '#E5BE78')}
          />
          <ellipse cx="50" cy="56" rx="3.5" ry="2.5" fill="#DFB66E" opacity="0.6" />
          <ellipse cx="68" cy="68" rx="3" ry="2.5" fill="#DFB66E" opacity="0.6" />
          <ellipse cx="55" cy="78" rx="2.5" ry="2" fill="#DFB66E" opacity="0.6" />
          {softSheen(48, 46, 12, 8)}
        </>
      )
      break
    case 'sweet-potato':
      art = (
        <>
          <ellipse cx="54" cy="56" rx="23" ry="35" fill={clay('#C57B8A', '#925062', '#5E2C3C')} transform="rotate(26 54 56)" />
          <path d="M40 42 Q50 50 54 64 M34 60 Q45 66 50 78" stroke="#6E3346" strokeWidth="2.2" fill="none" opacity="0.45" strokeLinecap="round" />
          <ellipse cx="76" cy="76" rx="24" ry="17" fill={clay('#C57B8A', '#925062', '#5E2C3C')} transform="rotate(18 76 76)" />
          <ellipse cx="76" cy="75" rx="19.5" ry="12.5" fill={clay('#FFC47A', '#F69535', '#D46C1D', '40%', '35%')} transform="rotate(18 76 75)" />
        </>
      )
      break
    case 'egg':
      art = (
        <>
          <ellipse cx="45" cy="52" rx="21" ry="29" fill={clay('#FBE2C0', '#E9B97E', '#C4874B')} transform="rotate(-18 45 52)" />
          {softSheen(38, 42, 8, 12, -18)}
          <ellipse cx="72" cy="78" rx="28" ry="21" fill={clay('#FFFFFF', '#FBF8F0', '#DDD5C4')} transform="rotate(-8 72 78)" />
          <circle cx="74" cy="78" r="12.5" fill={clay('#FFD46B', '#F5A623', '#D17B0F')} />
        </>
      )
      break
    case 'fish':
      art = (
        <>
          <path d="M82 60 L105 41 C101 53 101 67 105 79 Z" fill={lin('#A5D1E0', '#6AA5C0', '#417F9D')} />
          <path d="M50 41 Q60 26 72 42 Z" fill="#5E99B5" />
          <ellipse cx="55" cy="62" rx="36" ry="22" fill={clay('#D5EEF6', '#79B4CC', '#3E7C99', '40%', '28%')} />
          <path d="M42 43 C38 53 38 70 43 80" fill="none" stroke="#4E8AA6" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M55 50 Q64 56 56 62 M68 48 Q77 55 69 63 M56 66 Q65 72 57 78 M70 64 Q79 70 71 76" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2" strokeLinecap="round" />
          <circle cx="31" cy="58" r="3.4" fill="#263642" />
          <circle cx="30" cy="57" r="1.1" fill="#FFFFFF" />
          {softSheen(50, 49, 16, 7, -8)}
        </>
      )
      break
    case 'chicken':
      art = (
        <>
          <ellipse cx="48" cy="48" rx="27" ry="31" fill={clay('#F8C67E', '#DE8C3B', '#A3561B')} transform="rotate(-28 48 48)" />
          <path d="M35 32 C41 26 51 27 57 32" stroke="rgba(255,255,255,0.38)" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M62 68 L86 90" stroke="#FBF4E8" strokeWidth="10" strokeLinecap="round" />
          <circle cx="92" cy="86" r="7" fill="#FBF4E8" />
          <circle cx="83" cy="95" r="7" fill="#F3E7D3" />
          <path d="M61 68 Q68 72 70 78" fill="none" stroke="#B86624" strokeWidth="3" strokeLinecap="round" opacity="0.5" />
        </>
      )
      break
    case 'beef':
      art = (
        <g transform="rotate(-10 60 64)">
          <path d="M24 54 Q60 44 94 54 L92 84 Q60 96 26 84 Z" fill={lin('#C93A3A', '#A6262A', '#7E1B20')} />
          <path d="M24 52 C24 40 96 40 96 52 C96 68 24 70 24 52 Z" fill={clay('#FF8E86', '#E44E49', '#B92D2E')} />
          <path d="M38 52 C46 47 52 58 62 51 M62 60 C72 52 78 62 86 55" fill="none" stroke="#FFC2B4" strokeWidth="3" strokeLinecap="round" opacity="0.85" />
        </g>
      )
      break
    case 'milk':
      art = (
        <>
          <path d="M35 46 L47 27 H83 L85 47 L85 99 Q60 103 35 99 Z" fill={lin('#FFFFFF', '#F3F9FD', '#D8ECF7')} />
          <path d="M35 46 L47 27 L73 27 L62 46 Z" fill="#A9D8F5" />
          <path d="M62 46 L73 27 L83 27 L85 47 Z" fill="#7EC2EA" />
          <path d="M35 62 H85 V82 H35 Z" fill="#5BB3E6" />
          <path d="M38 73 Q50 64 62 73 T84 73" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
          <ellipse cx="66" cy="25" rx="8" ry="4" fill="#FFFFFF" stroke="#B9D8EA" strokeWidth="1.5" />
        </>
      )
      break
    case 'yogurt':
      art = (
        <>
          <path d="M34 42 H86 L78 96 Q60 100 42 96 Z" fill={lin('#FFF7FB', '#F9D8E7', '#E5ADC7')} />
          <path d="M40 62 L80 62 L77 82 L43 82 Z" fill="#F27BA0" opacity="0.85" />
          <circle cx="56" cy="72" r="6" fill="#E83E56" />
          <path d="M53 67 L56 63 L59 67" stroke="#5DA846" strokeWidth="2" fill="none" />
          <ellipse cx="60" cy="42" rx="29" ry="8" fill={clay('#FFFFFF', '#E9E4E8', '#C7BCC6', '40%', '35%')} />
          <path d="M86 26 L70 60" stroke="#E6D2B5" strokeWidth="6" strokeLinecap="round" />
          <ellipse cx="88" cy="24" rx="7" ry="5" fill="#F5E8D5" transform="rotate(35 88 24)" />
        </>
      )
      break
    case 'cheese':
      art = (
        <>
          <path d="M20 79 L76 37 L98 45 L42 87 Z" fill={lin('#FFF0A8', '#FFDE67', '#F0C441')} />
          <path d="M42 87 L98 45 L98 85 L42 94 Z" fill={clay('#FFDB5C', '#F4B82C', '#D29219')} />
          <path d="M20 79 L42 87 L42 94 L20 86 Z" fill="#DFA428" />
          <ellipse cx="62" cy="75" rx="6" ry="5" fill="#D6941C" transform="rotate(-14 62 75)" />
          <ellipse cx="83" cy="66" rx="5" ry="5.5" fill="#D6941C" />
          <ellipse cx="84" cy="80" rx="3.5" ry="3" fill="#D6941C" />
          <ellipse cx="55" cy="67" rx="4.5" ry="3" fill="#E5B32D" />
        </>
      )
      break
    case 'tofu':
      art = (
        <>
          <path d="M24 50 L62 33 L96 50 L58 67 Z" fill={lin('#FFFFFF', '#FBF8EE', '#EDE6D5')} />
          <path d="M24 50 L58 67 L58 99 L24 82 Z" fill={lin('#F8F4E8', '#ECE4D2', '#D6CCB7')} />
          <path d="M58 67 L96 50 L96 82 L58 99 Z" fill={lin('#F2ECDD', '#E2D8C2', '#C8BCA2')} />
          <rect x="48" y="46" width="6" height="4" rx="1.5" fill="#6BBE52" transform="rotate(15 51 48)" />
          <rect x="64" y="44" width="5" height="4" rx="1.5" fill="#5CAF47" transform="rotate(-20 66 46)" />
          <circle cx="58" cy="52" r="2.2" fill="#78C85E" />
        </>
      )
      break
    case 'soybean':
      art = (
        <>
          <path d="M22 60 C36 34 84 34 98 60 C84 72 36 72 22 60 Z" fill={clay('#C2E483', '#8CC653', '#5B9231', '50%', '20%')} />
          {[40, 60, 80].map((cx, i) => (
            <circle key={cx} cx={cx} cy={i === 1 ? 53 : 56} r="10.5" fill={clay('#FFF0A6', '#F2CF4B', '#C99B22')} />
          ))}
          <path d="M24 61 C42 70 78 70 96 61 C84 76 36 76 24 61 Z" fill={lin('#8CC653', '#72AE3D', '#4E7E28')} />
          <circle cx="38" cy="86" r="9.5" fill={clay('#FFF0A6', '#F2CF4B', '#C99B22')} />
          <circle cx="58" cy="92" r="9.5" fill={clay('#FFF0A6', '#F2CF4B', '#C99B22')} />
        </>
      )
      break
    case 'soy-milk':
      art = (
        <>
          <path d="M35 28 H85 L79 96 Q60 101 41 96 Z" fill={lin('#FFFFFF', '#FFFDF5', '#F0E9D2')} />
          <path d="M35 28 H85 L79 96 Q60 101 41 96 Z" fill="rgba(210,236,248,0.22)" stroke="#9CCBDF" strokeWidth="2.6" />
          <ellipse cx="60" cy="29" rx="25" ry="5" fill="none" stroke="#B6D9E9" strokeWidth="2" />
          <path d="M42 38 C41 56 43 74 45 88" stroke="rgba(255,255,255,0.85)" strokeWidth="4" strokeLinecap="round" fill="none" />
          <circle cx="88" cy="90" r="8" fill={clay('#FFF0A6', '#F2CF4B', '#C99B22')} />
        </>
      )
      break
    case 'red-bean': {
      const bean = (cx: number, cy: number, rot: number, r: number) => (
        <g transform={`rotate(${rot} ${cx} ${cy})`}>
          <ellipse cx={cx} cy={cy} rx={r} ry={r * 0.7} fill={clay('#DF635C', '#AE2F30', '#7C1B22', '32%', '30%')} />
          <path d={`M${cx - 4} ${cy} Q${cx} ${cy - 2} ${cx + 4} ${cy}`} fill="none" stroke="#F2B2AA" strokeWidth="1.3" opacity="0.7" strokeLinecap="round" />
        </g>
      )
      art = (
        <>
          {bean(40, 48, -20, 13)}
          {bean(62, 45, 15, 13)}
          {bean(81, 51, -12, 12.5)}
          {bean(31, 67, 25, 12.5)}
          {bean(52, 65, -10, 14)}
          {bean(74, 68, 20, 13.5)}
          {bean(91, 71, -25, 11)}
          {bean(42, 83, 12, 13)}
          {bean(65, 84, -16, 13.5)}
          {bean(82, 87, 8, 11)}
        </>
      )
      break
    }
    case 'walnut':
      art = (
        <>
          <ellipse cx="44" cy="52" rx="20" ry="27" fill={clay('#D6A374', '#A97644', '#744A24')} transform="rotate(-18 44 52)" />
          <path d="M42 26 C45 40 42 58 46 78" stroke="#6A4120" strokeWidth="2.5" fill="none" opacity="0.55" />
          <path
            d="M74 48 C88 44 96 58 91 70 C97 82 86 95 73 92 C60 97 50 85 55 74 C49 62 60 46 74 48 Z"
            fill={clay('#F0CF9C', '#CFA166', '#9C6E37')}
          />
          <path d="M73 51 C68 60 76 66 70 74 M80 56 C86 62 76 72 82 82 M64 72 C70 75 68 83 72 88" fill="none" stroke="#966533" strokeWidth="2.5" strokeLinecap="round" opacity="0.65" />
        </>
      )
      break
    case 'peanut': {
      const shellPat = `${u}-pshell`
      defs.push(
        <pattern key={shellPat} id={shellPat} width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-18 60 60)">
          <path d="M2 2 L5 5 M5 2 L2 5 M2 7 L5 7" stroke="#8E5D2C" strokeWidth="1.2" strokeLinecap="round" opacity="0.45" />
        </pattern>
      )
      art = (
        <g transform="rotate(-18 60 62)">
          <path
            d="M60 18 C79 18 87 37 77 51 C93 63 89 95 60 102 C31 95 27 63 43 51 C33 37 41 18 60 18 Z"
            fill={clay('#F5D7A7', '#D5A669', '#A6783E', '36%', '28%')}
          />
          <path
            d="M60 18 C79 18 87 37 77 51 C93 63 89 95 60 102 C31 95 27 63 43 51 C33 37 41 18 60 18 Z"
            fill={`url(#${shellPat})`}
          />
          <path d="M42 51 Q60 57 78 51" fill="none" stroke="#8E5D2C" strokeWidth="2" opacity="0.35" />
          {softSheen(50, 32, 9, 8)}
        </g>
      )
      break
    }
    case 'sesame': {
      const seeds = [
        [36,52],[46,46],[56,45],[66,46],[75,50],[31,60],[41,56],[51,54],[61,55],[71,56],[81,60],
        [36,65],[46,62],[56,62],[66,63],[75,65],[44,69],[56,69],[67,70]
      ]
      art = (
        <>
          <g transform="rotate(-10 62 68)">
            <rect x="80" y="61" width="30" height="12" rx="6" fill={lin('#DDAE7A', '#B9854E', '#936235')} />
            <ellipse cx="58" cy="68" rx="32" ry="18" fill={lin('#E6BE8E', '#C69360', '#A06E3C')} />
            <ellipse cx="58" cy="65" rx="28" ry="14" fill="#B9854E" />
          </g>
          {seeds.map(([x, y], i) => (
            <ellipse
              key={i}
              cx={x}
              cy={y}
              rx="4.2"
              ry="2.5"
              fill={i % 3 === 0 ? '#E5C894' : '#FFF6DC'}
              stroke="#D6BA84"
              strokeWidth="0.4"
              transform={`rotate(${(i * 43) % 160} ${x} ${y})`}
            />
          ))}
          {[[20,88],[29,94],[95,88],[103,81],[90,97]].map(([x, y]) => (
            <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="4.2" ry="2.5" fill="#F6E8C4" stroke="#D7BE88" strokeWidth="0.7" transform={`rotate(${x} ${x} ${y})`} />
          ))}
        </>
      )
      break
    }
    case 'almond': {
      const nut = (cx: number, cy: number, s: number, rot: number) => (
        <g transform={`translate(${cx} ${cy}) rotate(${rot}) scale(${s})`}>
          <path d="M0 -28 C14 -12 21 8 0 24 C-21 8 -14 -12 0 -28 Z" fill={clay('#E3AC6E', '#B97838', '#7E491B', '34%', '28%')} />
          <path d="M0 -22 C2 -8 2 8 0 19" stroke="#8A5322" strokeWidth="1.6" opacity="0.4" fill="none" />
        </g>
      )
      art = (
        <>
          {nut(31, 56, 0.85, -20)}
          {nut(87, 56, 0.85, 20)}
          {nut(60, 84, 0.92, 0)}
        </>
      )
      break
    }
    case 'avocado':
      art = (
        <>
          <path
            d="M58 17 C75 17 94 50 92 75 C90 101 26 101 24 75 C22 50 41 17 58 17 Z"
            fill={clay('#7BA948', '#4C7C2D', '#2E571A')}
          />
          <path
            d="M58 23 C71 23 87 52 85.5 73 C84 93 32 93 30.5 73 C29 52 45 23 58 23 Z"
            fill={clay('#EFF9B8', '#C5E177', '#8FBA44', '45%', '30%')}
          />
          <circle cx="58" cy="67" r="18.5" fill={clay('#B57B48', '#7E4C23', '#4E2B10', '35%', '30%')} />
          <ellipse cx="51" cy="60" rx="6" ry="4" fill="rgba(255,255,255,0.25)" transform="rotate(-25 51 60)" />
        </>
      )
      break
    case 'olive-oil':
      art = (
        <>
          <rect x="51" y="10" width="18" height="11" rx="3" fill={lin('#F5D46A', '#D4A42E', '#A27818')} />
          <path d="M52 21 H68 V36 L80 50 V96 Q60 100 40 96 V50 L52 36 Z" fill={clay('#89A94B', '#496E2C', '#264518', '35%', '35%')} />
          <rect x="45" y="54" width="30" height="32" rx="6" fill="#F7F0D8" />
          <path d="M60 80 C60 70 60 63 62 58" stroke="#557A2E" strokeWidth="2" fill="none" />
          <ellipse cx="55" cy="68" rx="5" ry="3" fill="#5C8A32" transform="rotate(-30 55 68)" />
          <ellipse cx="65" cy="64" rx="5" ry="3" fill="#6C9B3D" transform="rotate(30 65 64)" />
          <path d="M47 54 C45 68 45 80 47 90" stroke="rgba(255,255,255,0.28)" strokeWidth="3" fill="none" strokeLinecap="round" />
          <ellipse cx="88" cy="89" rx="7" ry="6" fill={clay('#9EC55C', '#6D9736', '#44671E')} />
          <ellipse cx="99" cy="92" rx="6.5" ry="5.5" fill={clay('#5A5430', '#3B371E', '#211E0E')} />
        </>
      )
      break
    case 'butter':
      art = (
        <>
          <ellipse cx="60" cy="82" rx="42" ry="13" fill={clay('#FFFFFF', '#F3F0EA', '#D8D1C4', '50%', '35%')} />
          <path d="M27 55 L75 43 L95 57 L47 70 Z" fill={lin('#FFF4B8', '#FFE788', '#F6D265')} />
          <path d="M27 55 L47 70 L47 87 L27 72 Z" fill={lin('#F0C548', '#DDA930', '#C38E22')} />
          <path d="M47 70 L95 57 L95 74 L47 87 Z" fill={clay('#FFE98C', '#F7CD48', '#DCAA2A', '40%', '25%')} />
        </>
      )
      break
    case 'kiwi':
      art = (
        <>
          <ellipse cx="42" cy="56" rx="20" ry="28" fill={clay('#B98A5E', '#8E6037', '#633E20')} transform="rotate(-18 42 56)" />
          <g transform="rotate(14 72 68)">
            <ellipse cx="72" cy="68" rx="25" ry="32" fill={clay('#B98A5E', '#8E6037', '#633E20')} />
            <ellipse cx="72" cy="68" rx="21" ry="28" fill={clay('#C4EE82', '#83CE47', '#5BA62E')} />
            <ellipse cx="72" cy="68" rx="6" ry="9" fill="#F4F8D8" />
            {Array.from({ length: 14 }).map((_, i) => {
              const a = (i * Math.PI * 2) / 14
              return <ellipse key={i} cx={72 + Math.cos(a) * 13} cy={68 + Math.sin(a) * 19} rx="1.1" ry="2" fill="#2B2A1E" transform={`rotate(${(a * 180) / Math.PI + 90} ${72 + Math.cos(a) * 13} ${68 + Math.sin(a) * 19})`} />
            })}
          </g>
        </>
      )
      break
    case 'pear':
      art = (
        <>
          <path
            d="M60 24 C68 24 70 38 72 46 C76 54 88 60 86 76 C84 94 72 101 60 101 C48 101 36 94 34 76 C32 60 44 54 48 46 C50 38 52 24 60 24 Z"
            fill={clay('#E9F59A', '#C8DE58', '#96B32E', '35%', '28%')}
          />
          <path d="M60 25 C59 18 61 14 64 11" stroke="#7E532B" strokeWidth="5" strokeLinecap="round" fill="none" />
          {leafPath(61, 21, 0.85, -22)}
          {softSheen(48, 62, 11, 14)}
        </>
      )
      break
    case 'watermelon':
      art = (
        <>
          <path d="M18 84 L60 24 L102 84 Q60 102 18 84 Z" fill={clay('#69C454', '#3F9A34', '#2A7326')} />
          <path d="M25 82 L60 31 L95 82 Q60 96 25 82 Z" fill="#E8F6D4" />
          <path d="M30 80 L60 36 L90 80 Q60 91 30 80 Z" fill={clay('#FF7B76', '#EE4448', '#C42B35')} />
          {[[52, 58], [68, 58], [60, 70], [45, 72], [75, 72]].map(([x, y]) => (
            <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="2" ry="3.2" fill="#2B1D1D" />
          ))}
        </>
      )
      break
    case 'blueberry': {
      const berry = (cx: number, cy: number, r: number) => (
        <g>
          <circle cx={cx} cy={cy} r={r} fill={clay('#7A92D9', '#3F559E', '#26326B')} />
          <path d={`M${cx - 4} ${cy - r * 0.45} l4 -3 4 3 l-2 4 h-4 Z`} fill="#25305E" opacity="0.7" />
          <ellipse cx={cx - r * 0.3} cy={cy - r * 0.3} rx={r * 0.28} ry={r * 0.16} fill="rgba(255,255,255,0.35)" transform={`rotate(-30 ${cx - r * 0.3} ${cy - r * 0.3})`} />
        </g>
      )
      art = (
        <>
          {berry(40, 46, 18)}
          {berry(74, 44, 18)}
          {berry(28, 74, 17)}
          {berry(90, 74, 17)}
          {berry(60, 70, 20)}
          {leafPath(58, 28, 0.8, -60)}
        </>
      )
      break
    }
    case 'mango':
      art = (
        <>
          <path
            d="M38 30 C64 16 98 32 94 62 C90 90 62 104 40 96 C24 90 22 68 28 50 C31 40 32 34 38 30 Z"
            fill={clay('#FFDF6B', '#F8AD33', '#DE6A26', '38%', '28%')}
          />
          <path d="M80 30 C94 38 98 56 90 74 C94 52 88 40 76 34 Z" fill="#F2644C" opacity="0.32" />
          <path d="M38 32 Q34 22 28 20" stroke="#6C4B2A" strokeWidth="5" strokeLinecap="round" fill="none" />
          {leafPath(36, 28, 0.85, -150)}
          {softSheen(44, 52, 12, 16, -15)}
        </>
      )
      break
    case 'spinach':
      art = (
        <>
          <path d="M52 100 L38 42 M60 100 L60 30 M68 100 L82 42" stroke="#9BC97A" strokeWidth="5" strokeLinecap="round" />
          <path d="M46 96 C22 80 14 50 26 32 C44 34 54 62 46 96 Z" fill={clay('#7CCB63', '#439B3C', '#2A7030')} />
          <path d="M62 96 C40 68 44 26 62 16 C80 28 82 68 62 96 Z" fill={clay('#8BD66F', '#4DA645', '#2E7A33')} />
          <path d="M74 96 C68 64 78 38 94 30 C104 48 96 80 74 96 Z" fill={clay('#76C65E', '#3F963B', '#276B2C')} />
          <path d="M62 26 V88 M26 42 Q36 64 44 88 M94 40 Q84 62 76 88" stroke="#BCE79E" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.65" />
          <rect x="46" y="88" width="28" height="8" rx="4" fill="#D47C86" opacity="0.75" />
        </>
      )
      break
    case 'pumpkin':
      art = (
        <>
          <path d="M56 28 C52 18 58 10 66 12 C64 18 66 24 68 28 Z" fill={clay('#8BA356', '#5E7B36', '#3D5624')} />
          <ellipse cx="34" cy="66" rx="20" ry="28" fill={clay('#FFA84D', '#ED7822', '#C25012')} transform="rotate(-8 34 66)" />
          <ellipse cx="86" cy="66" rx="20" ry="28" fill={clay('#FFA84D', '#ED7822', '#C25012')} transform="rotate(8 86 66)" />
          <ellipse cx="47" cy="66" rx="20" ry="30" fill={clay('#FFC06A', '#FA8C28', '#D45D14')} />
          <ellipse cx="73" cy="66" rx="20" ry="30" fill={clay('#FFBA60', '#F68224', '#CD5812')} />
          <ellipse cx="60" cy="66" rx="21" ry="31" fill={clay('#FFCA78', '#FF962F', '#D96416', '38%', '26%')} />
          <ellipse cx="54" cy="50" rx="9" ry="12" fill="rgba(255,255,255,0.28)" transform="rotate(-20 54 50)" />
        </>
      )
      break
    case 'bell-pepper':
      art = (
        <>
          <path d="M58 32 C54 22 58 16 64 16 C66 22 66 26 68 32" stroke="#4E9335" strokeWidth="7" strokeLinecap="round" fill="none" />
          <path
            d="M34 38 C44 30 76 30 86 38 C98 48 98 78 88 92 C80 98 72 94 60 95 C48 94 40 98 32 92 C22 78 22 48 34 38 Z"
            fill={clay('#FF8B7A', '#EC4136', '#B42425', '34%', '26%')}
          />
          <ellipse cx="45" cy="66" rx="12" ry="26" fill="#FF6D5E" opacity="0.35" />
          <path d="M44 34 Q60 26 76 34" fill="none" stroke="#4FA338" strokeWidth="5" strokeLinecap="round" />
          {softSheen(40, 52, 8, 16, -10)}
        </>
      )
      break
    case 'cucumber':
      art = (
        <>
          <g transform="rotate(32 56 58)">
            <rect x="44" y="16" width="24" height="82" rx="12" fill={clay('#8CD86A', '#4DA53E', '#2E7C2B', '32%', '28%')} />
            <path d="M50 24 V88 M61 24 V88" stroke="#B4EC98" strokeWidth="2" strokeLinecap="round" opacity="0.45" />
          </g>
          <ellipse cx="80" cy="82" rx="20" ry="17" fill={clay('#6FBE50', '#45993A', '#2B762B')} transform="rotate(-12 80 82)" />
          <ellipse cx="80" cy="82" rx="15" ry="12" fill={clay('#E4F7C8', '#C2E897', '#95CA6B')} transform="rotate(-12 80 82)" />
          {[[75, 80], [84, 79], [80, 86]].map(([x, y]) => (
            <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="1.6" ry="2.4" fill="#A4CE74" />
          ))}
        </>
      )
      break
    case 'mushroom':
      art = (
        <>
          <path d="M52 62 H66 L68 96 Q59 100 50 96 Z" fill={clay('#FBF4E4', '#E8DCC4', '#C7B493')} />
          <path d="M22 64 C20 34 38 22 59 22 C80 22 98 34 96 64 C80 70 38 70 22 64 Z" fill={clay('#B8865A', '#855833', '#59381E', '38%', '26%')} />
          <path d="M42 34 L48 40 L44 46 M62 30 L68 36 L64 42 M74 44 L80 48" stroke="#E2C298" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.65" />
        </>
      )
      break
    case 'green-bean':
      art = (
        <>
          {[-24, 0, 24].map((rot, i) => (
            <g key={i} transform={`rotate(${rot} 60 66)`}>
              <path d={`M${55 + i} 98 C${45 + i * 5} 76 ${48 + i * 5} 42 ${58 + i} 26 Q${63 + i} 22 ${66 + i} 28 C72 50 74 80 ${62 + i} 100 Z`} fill={clay('#AEE486', '#69BE4E', '#3E8E34', '35%', '25%')} />
              <path d={`M${58 + i} 32 C${56 + i} 56 ${57 + i} 78 ${58 + i} 94`} stroke="#D6F3B5" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.7" />
            </g>
          ))}
        </>
      )
      break
    case 'noodles':
      art = (
        <>
          <path d="M20 54 H100 C98 84 80 98 60 98 C40 98 22 84 20 54 Z" fill={lin('#F7C78D', '#DE9B53', '#B87432')} />
          <ellipse cx="60" cy="54" rx="40" ry="11" fill="#FFF4D6" />
          <path d="M34 52 Q42 46 50 52 T66 52 T82 52 M38 57 Q48 51 58 57 T80 57" fill="none" stroke="#E8BE64" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M46 48 L50 32 M52 48 L58 32 M58 48 L64 32" stroke="#F0CA76" strokeWidth="3" strokeLinecap="round" />
          <path d="M52 32 L104 12" stroke="#B7793A" strokeWidth="5" strokeLinecap="round" />
          <path d="M64 34 L110 24" stroke="#CE8E48" strokeWidth="5" strokeLinecap="round" />
        </>
      )
      break
    case 'oats': {
      const flakes = [
        [40, 44, -20], [54, 38, 15], [68, 42, -10], [80, 48, 25], [34, 56, 30], [48, 54, -25], [62, 54, 10], [74, 58, -30], [44, 64, 5], [60, 66, -15], [88, 84, 20], [98, 76, -30]
      ]
      art = (
        <>
          <path d="M24 60 H96 C94 84 80 96 60 96 C40 96 26 84 24 60 Z" fill={lin('#D8B38C', '#B78B60', '#8F633C')} />
          <ellipse cx="60" cy="60" rx="36" ry="10" fill="#C49A6C" />
          {flakes.map(([x, y, r], i) => (
            <g key={i} transform={`rotate(${r} ${x} ${y})`}>
              <ellipse cx={x} cy={y} rx="8" ry="5.5" fill={i > 9 ? '#F5E8CC' : i % 2 ? '#F2E2BF' : '#E8D3AA'} stroke="#CFAF7B" strokeWidth="1" />
              <path d={`M${x - 4} ${y} H${x + 4}`} stroke="#D8BE8E" strokeWidth="1.2" />
            </g>
          ))}
        </>
      )
      break
    }
    case 'mantou':
      art = (
        <>
          <ellipse cx="60" cy="96" rx="42" ry="9" fill={lin('#D9A969', '#B98545', '#966832')} />
          <ellipse cx="41" cy="66" rx="23" ry="25" fill={clay('#FFFFFF', '#F8F3E8', '#DCD2BF')} />
          <ellipse cx="78" cy="68" rx="23" ry="25" fill={clay('#FFFFFF', '#F8F3E8', '#DCD2BF')} />
          <ellipse cx="60" cy="54" rx="26" ry="30" fill={clay('#FFFFFF', '#FCF8EE', '#E2D8C5', '36%', '26%')} />
        </>
      )
      break
    case 'potato':
      art = (
        <>
          <ellipse cx="42" cy="58" rx="24" ry="29" fill={clay('#E6C492', '#C69A61', '#9A6F3D', '34%', '26%')} transform="rotate(-22 42 58)" />
          <ellipse cx="74" cy="72" rx="27" ry="22" fill={clay('#EED09F', '#CFA86E', '#A17746', '36%', '28%')} transform="rotate(14 74 72)" />
          {[[36, 48], [48, 62], [68, 66], [82, 76], [70, 80]].map(([x, y]) => (
            <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="2" ry="1.4" fill="#8E6334" opacity="0.6" />
          ))}
        </>
      )
      break
    case 'shrimp': {
      const one = (x: number, y: number, rot: number) => (
        <g transform={`translate(${x} ${y}) rotate(${rot})`}>
          <path d="M-18 8 C-26 -10 -8 -26 10 -20 C24 -14 24 6 10 12 C2 16 -6 14 -8 8 C-2 8 8 8 10 0 C10 -8 -4 -10 -10 0 Z" fill={clay('#FFB49A', '#F57C5E', '#D44E36', '35%', '30%')} />
          <path d="M-8 -14 L-4 -6 M4 -18 L6 -9 M14 -12 L12 -3" stroke="#C9452E" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
          <path d="M-18 8 L-32 2 L-28 14 L-20 16 Z" fill="#F47E60" />
          <circle cx="12" cy="-13" r="2" fill="#2C2320" />
        </g>
      )
      art = (
        <>
          {one(46, 58, -12)}
          {one(74, 74, 22)}
        </>
      )
      break
    }
    case 'pork-lean':
      art = (
        <g transform="rotate(-10 60 64)">
          <path d="M22 52 C22 38 98 38 98 52 L96 86 C96 98 22 98 22 86 Z" fill={clay('#FAD7CD', '#F0BEB1', '#D69A8E')} />
          <path d="M22 52 C22 38 98 38 98 52 L96 80 C96 90 22 90 22 80 Z" fill={clay('#FFB4AA', '#EE7E77', '#C8524F', '36%', '26%')} />
          <path d="M34 56 Q48 48 62 58 T86 56" fill="none" stroke="#FFCBC2" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
        </g>
      )
      break
    case 'mung-bean': {
      const gbean = (cx: number, cy: number, r: number) => (
        <circle cx={cx} cy={cy} r={r} fill={clay('#9CE07A', '#55AF3D', '#347D2A', '32%', '28%')} />
      )
      art = (
        <>
          <path d="M26 46 C44 28 76 28 94 46 C76 54 44 54 26 46 Z" fill={lin('#A8DE7E', '#77C255', '#4E9333')} />
          {gbean(36, 54, 11)}
          {gbean(56, 50, 11.5)}
          {gbean(76, 54, 11)}
          {gbean(26, 72, 10.5)}
          {gbean(46, 72, 11.5)}
          {gbean(66, 71, 11.5)}
          {gbean(86, 73, 10.5)}
          {gbean(38, 89, 11)}
          {gbean(58, 88, 11.5)}
          {gbean(78, 89, 11)}
        </>
      )
      break
    }
    default:
      art = (
        <>
          <circle cx="60" cy="62" r="34" fill={clay('#FFAC9E', '#E86A5E', '#BC3E39')} />
          {softSheen(46, 48)}
        </>
      )
  }

  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 120 120"
      role="img"
      aria-label={id}
      style={{ display: 'block', overflow: 'visible' }}
    >
      <defs>{defs}</defs>
      <ellipse cx="60" cy="102" rx="38" ry="10" fill={`url(#${shadowId})`} />
      {art}
    </svg>
  )
}
