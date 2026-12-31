import type { BodyPartId } from '../../game/nutrition/types'

interface Props {
  id: BodyPartId
  size?: number
}

/** 身体部位小图标：统一柔和造型，替代系统 emoji。 */
export default function BodyPartIcon({ id, size = 32 }: Props) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" style={{ display: 'block' }}>
      {id === 'eye' && (
        <g>
          <path d="M5 24 Q24 8 43 24 Q24 40 5 24 Z" fill="#FFFFFF" stroke="#5E86C7" strokeWidth="3" />
          <circle cx="24" cy="24" r="8.5" fill="#5C8EE0" />
          <circle cx="24" cy="24" r="4.2" fill="#242B3D" />
          <circle cx="21.5" cy="21.5" r="2" fill="#FFFFFF" />
        </g>
      )}
      {id === 'teeth' && (
        <g>
          <path
            d="M12 9 C17 6 20 10 24 10 C28 10 31 6 36 9 C41 12 40 21 37 28 C35 35 33 41 30 40 C27 39 28 30 24 30 C20 30 21 39 18 40 C15 41 13 35 11 28 C8 21 7 12 12 9 Z"
            fill="#FFFDF7"
            stroke="#8EC7E8"
            strokeWidth="2.6"
          />
          <ellipse cx="17" cy="16" rx="3" ry="5" fill="#FFFFFF" />
        </g>
      )}
      {id === 'bone' && (
        <g transform="rotate(-35 24 24)">
          <rect x="12" y="20" width="24" height="8" rx="4" fill="#F6F1E4" />
          <circle cx="11" cy="19" r="5.5" fill="#F6F1E4" />
          <circle cx="11" cy="29" r="5.5" fill="#F6F1E4" />
          <circle cx="37" cy="19" r="5.5" fill="#F6F1E4" />
          <circle cx="37" cy="29" r="5.5" fill="#F6F1E4" />
          <rect x="14" y="21" width="20" height="4" rx="2" fill="#FFFFFF" />
        </g>
      )}
      {id === 'muscle' && (
        <g>
          <path
            d="M9 34 C8 24 12 16 19 15 C20 10 26 8 30 12 C36 14 39 22 36 30 C34 38 24 41 15 39 Z"
            fill="#F2846E"
          />
          <path d="M18 21 C22 18 28 19 30 25" fill="none" stroke="#FFC2B4" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
      {id === 'blood' && (
        <g>
          <path
            d="M24 41 C14 32 6 25 7 17 C8 9 19 7 24 14 C29 7 40 9 41 17 C42 25 34 32 24 41 Z"
            fill="#F25555"
          />
          <ellipse cx="16" cy="18" rx="3.5" ry="5" fill="rgba(255,255,255,0.45)" transform="rotate(-20 16 18)" />
        </g>
      )}
      {id === 'gut' && (
        <g>
          <path
            d="M13 12 H31 C38 12 38 23 31 23 H17 C11 23 11 33 18 33 H35"
            fill="none"
            stroke="#67B87A"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M13 11 H31"
            stroke="#B5E8BF"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </g>
      )}
      {id === 'skin' && (
        <g>
          <rect x="13" y="20" width="22" height="20" rx="8" fill="#F9CDA8" />
          <rect x="13" y="12" width="5" height="14" rx="2.5" fill="#F9CDA8" />
          <rect x="19" y="9" width="5" height="14" rx="2.5" fill="#F9CDA8" />
          <rect x="25" y="11" width="5" height="14" rx="2.5" fill="#F9CDA8" />
          <rect x="31" y="14" width="5" height="14" rx="2.5" fill="#F9CDA8" />
          <path d="M10 25 L14 22" stroke="#F9CDA8" strokeWidth="6" strokeLinecap="round" />
          <path d="M17 32 H31" stroke="#E5A881" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
    </svg>
  )
}
