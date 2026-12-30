import tuantuanIdleWebp from '../assets/actions/opt/tuantuan-idle.webp'
import tuantuanIdlePng from '../assets/actions/opt/tuantuan-idle.png'
import tuantuanWalkAWebp from '../assets/actions/opt/tuantuan-walk-a.webp'
import tuantuanWalkAPng from '../assets/actions/opt/tuantuan-walk-a.png'
import tuantuanWalkBWebp from '../assets/actions/opt/tuantuan-walk-b.webp'
import tuantuanWalkBPng from '../assets/actions/opt/tuantuan-walk-b.png'
import tuantuanJumpWebp from '../assets/actions/opt/tuantuan-jump.webp'
import tuantuanJumpPng from '../assets/actions/opt/tuantuan-jump.png'
import tuantuanEatWebp from '../assets/actions/opt/tuantuan-eat.webp'
import tuantuanEatPng from '../assets/actions/opt/tuantuan-eat.png'
import tuantuanPatWebp from '../assets/actions/opt/tuantuan-pat.webp'
import tuantuanPatPng from '../assets/actions/opt/tuantuan-pat.png'
import { prefersWebp } from '../game/imageFormat'

export type DogPose = 'jump' | 'eat' | 'pat'

interface Props {
  outfit?: string
  className?: string
  walking?: boolean
  flip?: boolean
  /** jump：飞盘追逐；eat：喂食后；pat：摸头后。 */
  pose?: DogPose
}

/** 用户确认的团团设计稿尺寸（已去掉浅色背景，透明底）。 */
const ART_W = 762
const ART_H = 864
/** 跳起帧为了保住两侧耳朵，画布左右各加宽了一点。 */
const JUMP_W = 814
const JUMP_PAD_L = 25

/**
 * 伙伴团团：使用用户确认的动作帧。
 * 待机用待机帧；走路在「这一步」和「另一步」之间切换。
 * 「另一步」本身就是「这一步」的左右镜像，按原样使用，只跟随外层的左右翻转，不再额外镜像，避免叠反。
 * 换装沿用原来的六种，作为矢量配饰叠在当前动作帧上。
 * 外层仍是 svg.dog-svg，沿用原来的尺寸、待机起伏、走路起伏和左右翻转。
 */
export default function Dog({ outfit = 'none', className = '', walking = false, flip = false, pose }: Props) {
  const webp = prefersWebp()
  const tuantuanIdle = webp ? tuantuanIdleWebp : tuantuanIdlePng
  const tuantuanWalkA = webp ? tuantuanWalkAWebp : tuantuanWalkAPng
  const tuantuanWalkB = webp ? tuantuanWalkBWebp : tuantuanWalkBPng
  const tuantuanJump = webp ? tuantuanJumpWebp : tuantuanJumpPng
  const tuantuanEat = webp ? tuantuanEatWebp : tuantuanEatPng
  const tuantuanPat = webp ? tuantuanPatWebp : tuantuanPatPng
  const jumping = pose === 'jump'
  const viewW = jumping ? JUMP_W : ART_W
  const padL = jumping ? JUMP_PAD_L : 0
  const special = pose === 'jump' ? tuantuanJump : pose === 'eat' ? tuantuanEat : pose === 'pat' ? tuantuanPat : null
  const style: Record<string, string> = {}
  if (flip) style.scale = '-1 1'
  if (jumping) {
    style.width = `${((JUMP_W / ART_W) * 100).toFixed(2)}%`
    style.marginLeft = `${((-JUMP_PAD_L / ART_W) * 100).toFixed(2)}%`
  }

  return (
    <svg
      className={`dog-svg ${walking && !pose ? 'walking' : ''} ${pose ? `pose-${pose}` : ''} ${className}`}
      viewBox={`0 0 ${viewW} ${ART_H}`}
      style={Object.keys(style).length ? style : undefined}
      data-pose={pose ?? (walking ? 'walk' : 'idle')}
      aria-hidden="true"
    >
      <g transform={padL ? `translate(${padL} 0)` : undefined}>
        {outfit === 'cape' && (
          <g className="tt-cape" data-part="outfit-cape">
            <path
              d="M250 500 C150 590 120 720 150 830 Q400 872 640 830 C670 720 640 590 540 500 Q400 556 250 500 Z"
              fill="#4a7fe0"
            />
            <path
              d="M168 700 l16 32 36 5 -26 25 6 36 -32 -17 -32 17 6 -36 -26 -25 36 -5z"
              fill="#ffe066"
            />
            <path
              d="M600 700 l16 32 36 5 -26 25 6 36 -32 -17 -32 17 6 -36 -26 -25 36 -5z"
              fill="#ffe066"
            />
          </g>
        )}

        {outfit === 'bee' && (
          <g data-part="outfit-bee-wings">
            <ellipse cx="168" cy="590" rx="78" ry="108" fill="#ffffff" opacity="0.78" transform="rotate(-28 168 590)" />
            <ellipse cx="640" cy="560" rx="78" ry="108" fill="#ffffff" opacity="0.78" transform="rotate(28 640 560)" />
          </g>
        )}
      </g>

      {special ? (
        <image
          data-part="approved-tuantuan"
          href={special}
          x="0"
          y="0"
          width={viewW}
          height={ART_H}
          preserveAspectRatio="xMidYMid meet"
        />
      ) : (
        <>
          <image className="pose-idle" data-part="approved-tuantuan" href={tuantuanIdle} x="0" y="0" width={ART_W} height={ART_H} preserveAspectRatio="xMidYMid meet" />
          <image className="pose-walk-a" data-part="tuantuan-walk-a" href={tuantuanWalkA} x="0" y="0" width={ART_W} height={ART_H} preserveAspectRatio="xMidYMid meet" />
          <image className="pose-walk-b" data-part="tuantuan-walk-b" href={tuantuanWalkB} x="0" y="0" width={ART_W} height={ART_H} preserveAspectRatio="xMidYMid meet" />
        </>
      )}

      <g transform={padL ? `translate(${padL} 0)` : undefined}>
        {outfit === 'scarf' && (
          <g data-part="outfit-scarf">
            <path d="M292 540 Q400 600 512 540 L470 690 Q400 724 334 684 Z" fill="#e8453c" />
            <path d="M300 548 Q400 596 504 548" stroke="#c9342e" strokeWidth="8" fill="none" opacity="0.55" />
            <circle cx="400" cy="566" r="22" fill="#f26158" />
          </g>
        )}

        {outfit === 'bee' && (
          <g className="tt-antenna" data-part="outfit-bee">
            <path d="M330 40 Q280 -6 236 16" stroke="#3a2f22" strokeWidth="16" strokeLinecap="round" fill="none" />
            <path d="M500 40 Q550 -6 594 16" stroke="#3a2f22" strokeWidth="16" strokeLinecap="round" fill="none" />
            <circle cx="230" cy="14" r="26" fill="#ffd23e" stroke="#3a2f22" strokeWidth="9" />
            <circle cx="600" cy="14" r="26" fill="#ffd23e" stroke="#3a2f22" strokeWidth="9" />
          </g>
        )}

        {outfit === 'bow' && (
          <g data-part="outfit-bow" transform="translate(292 62) rotate(-16)">
            <ellipse cx="-52" cy="8" rx="62" ry="40" fill="#ff8fa8" />
            <ellipse cx="70" cy="8" rx="62" ry="40" fill="#ff8fa8" />
            <circle cx="8" cy="12" r="26" fill="#ff9ab8" />
            <ellipse cx="-58" cy="-2" rx="18" ry="10" fill="#fff" opacity="0.35" />
          </g>
        )}

        {outfit === 'flower' && (
          <g data-part="outfit-flower">
            {[292, 410, 528].map((x) => (
              <g key={x} transform={`translate(${x} 58)`}>
                <circle cx="0" cy="-20" r="19" fill="#fff8ec" />
                <circle cx="18" cy="-6" r="19" fill="#fff8ec" />
                <circle cx="11" cy="17" r="19" fill="#fff8ec" />
                <circle cx="-11" cy="17" r="19" fill="#fff8ec" />
                <circle cx="-18" cy="-6" r="19" fill="#fff8ec" />
                <circle cx="0" cy="0" r="14" fill="#f2c14e" />
              </g>
            ))}
            <path d="M292 104 Q410 60 528 104" stroke="#5cbf58" strokeWidth="14" strokeLinecap="round" fill="none" />
          </g>
        )}
      </g>
    </svg>
  )
}
