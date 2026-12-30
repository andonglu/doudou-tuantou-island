import doudouIdleWebp from '../assets/actions/opt/doudou-idle.webp'
import doudouIdlePng from '../assets/actions/opt/doudou-idle.png'
import doudouWalkAWebp from '../assets/actions/opt/doudou-walk-a.webp'
import doudouWalkAPng from '../assets/actions/opt/doudou-walk-a.png'
import doudouWalkBWebp from '../assets/actions/opt/doudou-walk-b.webp'
import doudouWalkBPng from '../assets/actions/opt/doudou-walk-b.png'
import doudouHopWebp from '../assets/actions/opt/doudou-hop.webp'
import doudouHopPng from '../assets/actions/opt/doudou-hop.png'
import doudouThrowWebp from '../assets/actions/opt/doudou-throw.webp'
import doudouThrowPng from '../assets/actions/opt/doudou-throw.png'
import { prefersWebp } from '../game/imageFormat'

interface Props {
  className?: string
  walking?: boolean
  flip?: boolean
  /** throw：飞盘扔出后；hop：小跳帧，目前没有对应的玩法状态，先留着备用。 */
  pose?: 'throw' | 'hop'
}

/** 用户确认的豆豆设计稿尺寸（已去掉浅色背景，透明底）。 */
const ART_W = 600
const ART_H = 991

/**
 * 主角豆豆：使用用户确认的动作帧。
 * 待机用待机帧；走路在「这一步」和「另一步」之间切换。
 * 「另一步」本身就是「这一步」的左右镜像，按原样使用，只跟随外层的左右翻转，不再额外镜像，避免叠反。
 * 帧图是按实际显示尺寸（游戏里只有 94px 高）压缩过的，WebP 不支持时退回 PNG。
 * 外层仍是 svg.girl-svg，沿用原来的尺寸、待机起伏、走路起伏和左右翻转。
 */
export default function Girl({ className = '', walking = false, flip = false, pose }: Props) {
  const webp = prefersWebp()
  const doudouIdle = webp ? doudouIdleWebp : doudouIdlePng
  const doudouWalkA = webp ? doudouWalkAWebp : doudouWalkAPng
  const doudouWalkB = webp ? doudouWalkBWebp : doudouWalkBPng
  const doudouHop = webp ? doudouHopWebp : doudouHopPng
  const doudouThrow = webp ? doudouThrowWebp : doudouThrowPng
  const wide = pose === 'throw' ? 743 : pose === 'hop' ? 605 : ART_W
  const frame = pose === 'throw' ? doudouThrow : pose === 'hop' ? doudouHop : null
  return (
    <svg
      className={`girl-svg ${walking && !pose ? 'walking' : ''} ${pose ? `pose-${pose}` : ''} ${className}`}
      viewBox={`0 0 ${wide} ${ART_H}`}
      style={{
        ...(flip ? { scale: '-1 1' } : {}),
        ...(wide !== ART_W ? { width: `${((wide / ART_W) * 100).toFixed(2)}%` } : {})
      }}
      data-pose={pose ?? (walking ? 'walk' : 'idle')}
      aria-hidden="true"
    >
      {frame ? (
        <image data-part="approved-doudou" href={frame} x="0" y="0" width={wide} height={ART_H} preserveAspectRatio="xMidYMid meet" />
      ) : (
        <>
          <image className="pose-idle" data-part="approved-doudou" href={doudouIdle} x="0" y="0" width={ART_W} height={ART_H} preserveAspectRatio="xMidYMid meet" />
          <image className="pose-walk-a" data-part="doudou-walk-a" href={doudouWalkA} x="0" y="0" width={ART_W} height={ART_H} preserveAspectRatio="xMidYMid meet" />
          <image className="pose-walk-b" data-part="doudou-walk-b" href={doudouWalkB} x="0" y="0" width={ART_W} height={ART_H} preserveAspectRatio="xMidYMid meet" />
        </>
      )}
    </svg>
  )
}
