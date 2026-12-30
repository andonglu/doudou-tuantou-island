interface Props {
  src: string
  caption: string
  /** 矮窗口里人物偏下时，单独往下取景 */
  focus?: 'lower' | 'down'
}

/**
 * 小游戏弹窗顶部的场景横幅，样式与「分一分」的果园野餐横幅一致。
 * 只做装饰，不影响玩法。
 */
export default function GameSceneBanner({ src, caption, focus }: Props) {
  return (
    <div className={'division-scene game-scene' + (focus === 'lower' ? ' game-scene-lower' : '') + (focus === 'down' ? ' game-scene-down' : '')} aria-hidden="true">
      <img className="division-scene-art" src={src} alt="" draggable={false} />
      <div className="division-scene-caption">{caption}</div>
    </div>
  )
}
