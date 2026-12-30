import type { ReactNode } from 'react'

interface Props {
  src: string
  caption: string
  /** 矮窗口里人物偏下时，单独往下取景 */
  focus?: 'lower' | 'down'
  className?: string
  children?: ReactNode
}

/**
 * 小游戏弹窗顶部的场景横幅，样式与「分一分」的果园野餐横幅一致。
 * 只做装饰，不影响玩法；传 children 时可在场景上叠加角色层。
 */
export default function GameSceneBanner({ src, caption, focus, className = '', children }: Props) {
  const cls =
    'division-scene game-scene' +
    (focus === 'lower' ? ' game-scene-lower' : '') +
    (focus === 'down' ? ' game-scene-down' : '') +
    (className ? ' ' + className : '')
  return (
    <div className={cls} aria-hidden="true">
      <img className="division-scene-art" src={src} alt="" draggable={false} />
      {children}
      <div className="division-scene-caption">{caption}</div>
    </div>
  )
}
