import type { VisualAid } from '../game/types'

function TensOnesGroup({ tens, ones, tone }: { tens: number; ones: number; tone: 'a' | 'b' }) {
  return (
    <div className={`block-card tone-${tone}`}>
      <div className="rods">
        {Array.from({ length: tens }).map((_, i) => (
          <span key={i} className="rod" />
        ))}
      </div>
      {ones > 0 && (
        <div className="ones">
          {Array.from({ length: ones }).map((_, i) => (
            <span key={i} className="one" />
          ))}
        </div>
      )}
    </div>
  )
}

export default function VisualAidView({ visual }: { visual: VisualAid }) {
  if (visual.kind === 'fruits') {
    if (visual.op === '-') {
      const remain = visual.a - visual.b
      return (
        <div className="fruit-aid" aria-label={`${visual.a} 个水果划掉 ${visual.b} 个`}>
          {Array.from({ length: visual.a }).map((_, i) => (
            <span key={i} className={`fruit ${i >= remain ? 'crossed' : ''}`}>
              {visual.emoji}
            </span>
          ))}
        </div>
      )
    }
    return (
      <div className="fruit-aid" aria-label={`${visual.a} 加 ${visual.b} 个水果`}>
        <span className="fruit-group">
          {Array.from({ length: visual.a }).map((_, i) => (
            <span key={i} className="fruit">
              {visual.emoji}
            </span>
          ))}
        </span>
        <span className="aid-op">+</span>
        <span className="fruit-group">
          {Array.from({ length: visual.b }).map((_, i) => (
            <span key={i} className="fruit">
              {visual.emoji}
            </span>
          ))}
        </span>
      </div>
    )
  }
  return (
    <div className="blocks-aid" aria-label={`${visual.op === '+' ? '加法' : '减法'}积木教具`}>
      <TensOnesGroup tens={visual.aTens} ones={visual.aOnes} tone="a" />
      <span className="aid-op">{visual.op === '+' ? '+' : '−'}</span>
      <TensOnesGroup tens={visual.bTens} ones={visual.bOnes} tone="b" />
    </div>
  )
}
