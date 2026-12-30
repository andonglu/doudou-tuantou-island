import type { NutrientId } from '../../game/nutrition/types'

/** 营养充足 vs 长期不足的示意图小动画（知识示意，非疾病诊断）。 */
export default function NutrientCompareArt({ nutrientId }: { nutrientId: NutrientId }) {
  const renderScene = (good: boolean) => {
    switch (nutrientId) {
      case 'carbs':
        return (
          <g>
            {[0, 1, 2, 3].map((i) => (
              <rect
                key={i}
                x={28 + i * 32}
                y={good ? 34 : i === 0 ? 62 : 68}
                width="22"
                height={good ? 48 : i === 0 ? 20 : 14}
                rx="6"
                fill={good ? '#F5B93B' : i === 0 ? '#E8844C' : '#E7DCCB'}
              />
            ))}
          </g>
        )
      case 'protein':
        return good ? (
          <g>
            {[0, 1, 2, 3].map((row) =>
              [0, 1, 2].map((col) => (
                <rect
                  key={`${row}-${col}`}
                  x={36 + col * 38}
                  y={22 + row * 20}
                  width="34"
                  height="17"
                  rx="4"
                  fill={row % 2 === 0 ? '#5AA9E6' : '#8CC8F5'}
                />
              ))
            )}
          </g>
        ) : (
          <g>
            <rect x="36" y="62" width="34" height="17" rx="4" fill="#8CC8F5" />
            <rect x="74" y="62" width="34" height="17" rx="4" fill="#8CC8F5" />
            <rect x="110" y="88" width="34" height="17" rx="4" fill="#C9D6DF" transform="rotate(18 127 96)" />
          </g>
        )
      case 'fat':
        return good ? (
          <g>
            <path d="M84 24 C96 44 110 58 110 74 A26 26 0 0 1 58 74 C58 58 72 44 84 24 Z" fill="#F29544" />
            <circle cx="76" cy="70" r="11" fill="#FFF7E8" />
            <circle cx="93" cy="78" r="11" fill="#FFF7E8" />
            <text x="76" y="75" textAnchor="middle" fontSize="12" fontWeight="800" fill="#5AA9E6">A</text>
            <text x="93" y="83" textAnchor="middle" fontSize="12" fontWeight="800" fill="#5AA9E6">D</text>
          </g>
        ) : (
          <g>
            <path d="M84 24 C96 44 110 58 110 74 A26 26 0 0 1 58 74 C58 58 72 44 84 24 Z" fill="#EAD8C8" stroke="#D4BEA8" strokeWidth="2" strokeDasharray="4 4" />
          </g>
        )
      case 'vitaminC':
        return good ? (
          <g>
            <path d="M84 20 L124 32 V64 C124 88 104 100 84 108 C64 100 44 88 44 64 V32 Z" fill="#68B84C" />
            <path d="M70 64 L80 74 L100 52" fill="none" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" />
          </g>
        ) : (
          <g>
            <path d="M84 20 L124 32 V64 C124 88 104 100 84 108 C64 100 44 88 44 64 V32 Z" fill="#CFE2C6" stroke="#93B987" strokeWidth="2" strokeDasharray="5 4" />
            <circle cx="72" cy="58" r="8" fill="#D98C80" opacity="0.6" />
            <circle cx="96" cy="76" r="9" fill="#D98C80" opacity="0.6" />
          </g>
        )
      case 'vitaminA':
        return (
          <g>
            {good ? (
              <>
                <circle cx="126" cy="26" r="12" fill="#FFE27A" />
                <circle cx="38" cy="28" r="5" fill="#FFE27A" />
                <circle cx="146" cy="54" r="4" fill="#FFE27A" />
              </>
            ) : (
              <>
                <circle cx="40" cy="28" r="16" fill="#B9C2CF" opacity="0.45" />
                <circle cx="124" cy="26" r="14" fill="#B9C2CF" opacity="0.45" />
              </>
            )}
            <path d="M40 66 Q84 34 128 66 Q84 98 40 66 Z" fill="#FFFFFF" stroke={good ? '#9A72D8' : '#9FA8B8'} strokeWidth="4" />
            <circle cx="84" cy="66" r="14" fill={good ? '#9A72D8' : '#A8AEC0'} />
            <circle cx="84" cy="66" r="6" fill="#2F283A" />
          </g>
        )
      case 'calcium':
        return good ? (
          <g>
            {[0, 1, 2].map((r) =>
              [0, 1, 2, 3].map((c) => (
                <rect
                  key={`${r}-${c}`}
                  x={24 + c * 30 + (r % 2 ? 12 : 0)}
                  y={34 + r * 22}
                  width="27"
                  height="19"
                  rx="4"
                  fill="#5B8FD9"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />
              ))
            )}
          </g>
        ) : (
          <g>
            {[0, 1, 2].map((r) =>
              [0, 1, 2, 3].map((c) => {
                const missing = (r === 0 && c === 1) || (r === 1 && c >= 2) || (r === 2 && c === 0)
                if (missing) return null
                return (
                  <rect
                    key={`${r}-${c}`}
                    x={24 + c * 30 + (r % 2 ? 12 : 0)}
                    y={40 + r * 22}
                    width="27"
                    height="19"
                    rx="4"
                    fill="#B7C9DF"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                )
              })
            )}
          </g>
        )
      case 'iron':
        return (
          <g>
            <rect x="30" y="50" width="56" height="34" rx="10" fill={good ? '#E05A52' : '#CBA7A3'} />
            <rect x="86" y="60" width="36" height="24" rx="6" fill={good ? '#E07A70' : '#D8C2BF'} />
            <circle cx="48" cy="88" r="8" fill="#5B4B4B" />
            <circle cx="74" cy="88" r="8" fill="#5B4B4B" />
            <circle cx="98" cy="88" r="6" fill="#5B4B4B" />
            <circle cx="116" cy="88" r="6" fill="#5B4B4B" />
            {good && (
              <>
                <circle cx="48" cy="40" r="11" fill="#CFF1FF" stroke="#5AA9E6" strokeWidth="2" className="nut-bubble b1" />
                <text x="48" y="44" textAnchor="middle" fontSize="10" fontWeight="800" fill="#2B7DA8">O₂</text>
                <circle cx="100" cy="40" r="11" fill="#CFF1FF" stroke="#5AA9E6" strokeWidth="2" className="nut-bubble b2" />
                <text x="100" y="44" textAnchor="middle" fontSize="10" fontWeight="800" fill="#2B7DA8">O₂</text>
              </>
            )}
          </g>
        )
      case 'vitaminD':
        return (
          <g>
            <circle cx="38" cy="38" r="20" fill="#FFD65A" />
            <path d="M52 48 L76 64" stroke={good ? '#E9B92E' : '#D8CDB4'} strokeWidth="5" strokeLinecap="round" strokeDasharray={good ? undefined : '4 5'} />
            <g fill={good ? '#5B8FD9' : '#C3C9D4'} transform={`translate(${good ? 0 : 6} 0)`}>
              <rect x="90" y="56" width="34" height="14" rx="7" />
              <circle cx="88" cy="54" r="8" />
              <circle cx="88" cy="72" r="8" />
              <circle cx="126" cy="54" r="8" />
              <circle cx="126" cy="72" r="8" />
            </g>
          </g>
        )
      case 'fiber':
        return (
          <g>
            <path
              d="M28 42 H110 C128 42 128 78 110 78 H56 C44 78 44 98 60 98 H132"
              fill="none"
              stroke={good ? '#56A96B' : '#BFCAB8'}
              strokeWidth="16"
              strokeLinecap="round"
            />
            {good ? (
              <>
                <circle cx="52" cy="42" r="6" fill="#DFF5D8" className="nut-flow f1" />
                <circle cx="84" cy="42" r="6" fill="#DFF5D8" className="nut-flow f2" />
                <circle cx="108" cy="62" r="6" fill="#DFF5D8" />
              </>
            ) : (
              <>
                <circle cx="52" cy="42" r="7" fill="#9B8B72" />
                <circle cx="66" cy="42" r="7" fill="#9B8B72" />
                <circle cx="104" cy="68" r="7" fill="#9B8B72" />
              </>
            )}
          </g>
        )
    }
  }

  return (
    <div className="nut-compare">
      <div className="nut-compare-panel good">
        <div className="nut-compare-title">平时吃得够</div>
        <svg viewBox="0 0 168 120">{renderScene(true)}</svg>
      </div>
      <div className="nut-compare-panel lack">
        <div className="nut-compare-title">长期摄入不足（示意）</div>
        <svg viewBox="0 0 168 120">{renderScene(false)}</svg>
      </div>
    </div>
  )
}
