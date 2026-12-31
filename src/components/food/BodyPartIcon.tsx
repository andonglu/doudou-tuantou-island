import type { BodyPartId } from '../../game/nutrition/types'
import { INK, INK_SOFT_W, inkStroke } from './paintV2'

interface Props {
  id: BodyPartId
  size?: number
}

/**
 * 身体部位小图标：V2.0 手绘语言——统一暖棕细描边 + 色块分层 + 左上亮部，
 * 替代系统 emoji。被 BodyModel / BodyHealth / NutrientFlowDiagram / LessonStage 复用。
 */
export default function BodyPartIcon({ id, size = 32 }: Props) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" style={{ display: 'block' }}>
      {id === 'eye' && (
        <g>
          <path d="M5 24 Q24 8 43 24 Q24 40 5 24 Z" fill="#FFFDF7" {...inkStroke()} />
          <path d="M9 22.5 Q24 12 39 22.5" fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="24" cy="24" r="8.5" fill="#6FA3E6" {...inkStroke(INK_SOFT_W, INK)} />
          <circle cx="24" cy="24" r="4.2" fill="#3A3B4E" />
          <circle cx="21.5" cy="21.5" r="2" fill="#FFFFFF" />
        </g>
      )}
      {id === 'teeth' && (
        <g>
          <path
            d="M12 9 C17 6 20 10 24 10 C28 10 31 6 36 9 C41 12 40 21 37 28 C35 35 33 41 30 40 C27 39 28 30 24 30 C20 30 21 39 18 40 C15 41 13 35 11 28 C8 21 7 12 12 9 Z"
            fill="#FFFDF7"
            {...inkStroke()}
          />
          {/* 左上亮部 + 右下暖色暗部，替代原来的单一蓝描边 */}
          <path d="M14 11.5 C17 10 20 12 23 12.3 L23 27 C20 28.5 16.5 28 14.5 24 C12.8 20.5 12.4 14.5 14 11.5 Z" fill="#FFFFFF" opacity="0.75" />
          <path d="M35.5 12.5 C37.6 16 37 22.5 35 28 C33.5 32.5 32.2 35.6 30.5 36.8 C29.6 31 29.2 27 26 26.5 L26 12.3 C29.5 11 33 10.5 35.5 12.5 Z" fill="#DCEFF7" opacity="0.9" />
        </g>
      )}
      {id === 'bone' && (
        <g transform="rotate(-35 24 24)">
          <path
            d="M11 13.5 C14.8 13.5 16.2 16 16.2 18.6 L31.8 18.6 C31.8 16 33.2 13.5 37 13.5 C40.6 13.5 42.5 16.4 42.5 19 C42.5 21.6 40.6 24.5 37 24.5 C33.2 24.5 31.8 22 31.8 19.4 L16.2 19.4 C16.2 22 14.8 24.5 11 24.5 C7.4 24.5 5.5 21.4 5.5 19 C5.5 17.5 6.1 16.4 7 15.5 Z"
            fill="#F6F1E4"
            {...inkStroke()}
          />
          <path d="M8.2 15.6 C9.6 14.6 11.2 14.8 12.6 15.6 L13.4 18.4 L31 18.4" fill="none" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" opacity="0.85" />
          <path d="M36.6 22.6 C35.4 23.4 34 23.4 33 22.4 L32.4 20.4 L16.4 20.4" fill="none" stroke="#D9CFB8" strokeWidth="1.4" strokeLinecap="round" opacity="0.9" />
        </g>
      )}
      {id === 'muscle' && (
        <g>
          <path
            d="M9 34 C8 24 12 16 19 15 C20 10 26 8 30 12 C36 14 39 22 36 30 C34 38 24 41 15 39 Z"
            fill="#EE8A74"
            {...inkStroke()}
          />
          {/* 左上亮部 + 右下暗部，替代原来的单色块 */}
          <path d="M20.5 17 C21 12.8 25.6 11.2 28.6 14.2 C31.6 15.8 33.6 19.4 34.2 23.4 C30 20.6 25.6 18.6 20.5 17 Z" fill="#F7B4A2" />
          <path d="M12.2 33.8 C11.6 27.6 13.6 21.8 18.4 19.4 C21.4 23.2 25.6 26 31.6 27.4 C33.6 28.4 34.2 30.2 33.6 32.4 C31.4 36.8 24.4 38.8 17.2 37.8 C14.4 37.2 12.6 36 12.2 33.8 Z" fill="#D96C58" opacity="0.85" />
          <path d="M18 21 C22 18 28 19 30 25" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="2.6" strokeLinecap="round" />
        </g>
      )}
      {id === 'blood' && (
        <g>
          <path
            d="M24 41 C14 32 6 25 7 17 C8 9 19 7 24 14 C29 7 40 9 41 17 C42 25 34 32 24 41 Z"
            fill="#E8746C"
            {...inkStroke()}
          />
          <path d="M11.5 18.5 C11.6 13.6 17.2 11.4 21.6 15.6 C19.6 19.4 18.2 23.6 18.4 27.8 C14.8 25.4 11.4 22.2 11.5 18.5 Z" fill="#F6A29A" />
          <path d="M34.5 16 C37.4 19.6 36.6 24.6 33.2 28.6 C30.4 31.8 27 34.6 24 37.2 C26.4 31 27.6 24 26.6 16.6 C29.2 12.8 32.6 13 34.5 16 Z" fill="#CC5A52" opacity="0.85" />
          <ellipse cx="16" cy="18" rx="3.5" ry="5" fill="rgba(255,255,255,0.45)" transform="rotate(-20 16 18)" />
        </g>
      )}
      {id === 'gut' && (
        <g>
          <path
            d="M13 12 H31 C38 12 38 23 31 23 H17 C11 23 11 33 18 33 H35"
            fill="none"
            stroke={INK}
            strokeWidth="10.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.55"
          />
          <path
            d="M13 12 H31 C38 12 38 23 31 23 H17 C11 23 11 33 18 33 H35"
            fill="none"
            stroke="#7CC48E"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M13 11 H31"
            stroke="#C9EDD1"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {/* 右下暖色暗部：沿管道下缘补一条细线 */}
          <path
            d="M19 35.2 H34"
            stroke="#4E9B62"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.9"
          />
        </g>
      )}
      {id === 'skin' && (
        <g>
          <path
            d="M13 28 V20 C13 15.6 16.6 12 21 12 H27 C31.4 12 35 15.6 35 20 V32 C35 36.4 31.4 40 27 40 H21 C16.6 40 13 36.4 13 32 Z"
            fill="#F6C99E"
            {...inkStroke()}
          />
          <path d="M15 12 L14 22 M21 9 L20 22 M27 11 L26 22 M33 14 L32 22" stroke={INK} strokeWidth="6.4" strokeLinecap="round" opacity="0.5" />
          <path d="M15 12 L14 22 M21 9 L20 22 M27 11 L26 22 M33 14 L32 22" stroke="#F6C99E" strokeWidth="4.6" strokeLinecap="round" />
          <path d="M10 25 L14 22" stroke={INK} strokeWidth="7.4" strokeLinecap="round" opacity="0.5" />
          <path d="M10 25 L14 22" stroke="#F6C99E" strokeWidth="5.6" strokeLinecap="round" />
          {/* 左上亮部 + 右下暗部 */}
          <path d="M16 16.5 C17.4 15 20 14.5 22 15.4 L22 27 C19.4 27 16.6 25.4 15.6 22.4 Z" fill="#FBDDBE" />
          <path d="M33 26.4 C33 31 30 34.6 26 35.2 L26 27.4 C28.6 27.2 31.4 27 33 26.4 Z" fill="#E3A87A" opacity="0.9" />
          <path d="M17 32 H31" stroke="#D9996A" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
    </svg>
  )
}
