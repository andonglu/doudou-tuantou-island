import { tint, shade } from './pigment'

/** 同一份颜色在每个形状自己的包围盒里形成黏土高光。 */
export function ClayDefs({ uid, colors }: { uid: string; colors: Record<string, string> }) {
  return (
    <defs>
      {Object.entries(colors).map(([name, color]) => (
        <radialGradient key={name} id={`${uid}-${name}`} cx="32%" cy="28%" r="74%">
          <stop offset="0%" stopColor={tint(color, 0.62)} />
          <stop offset="38%" stopColor={color} />
          <stop offset="100%" stopColor={shade(color, 0.4)} />
        </radialGradient>
      ))}
    </defs>
  )
}

export function clayFill(uid: string, name: string) {
  return `url(#${uid}-${name})`
}

export function Gloss({ cx, cy, rx, ry }: { cx: number; cy: number; rx: number; ry: number }) {
  return <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#fff" opacity="0.72" />
}
