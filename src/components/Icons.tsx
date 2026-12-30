interface IconProps {
  size?: number
  className?: string
}

export function CoinIcon({ size = 22, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="10.5" fill="#ffcf3f" stroke="#e39a1c" strokeWidth="2" />
      <circle cx="12" cy="12" r="7.4" fill="#ffe58a" />
      <path d="M12 6.4l1.55 3.2 3.5.48-2.55 2.46.62 3.5L12 14.36l-3.12 1.68.62-3.5-2.55-2.46 3.5-.48z" fill="#f0a92e" />
    </svg>
  )
}

export function StarIcon({ size = 20, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5L2.5 9.5l6.6-.9z" fill="#ffd257" stroke="#e8a52c" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  )
}

export function HeartIcon({ size = 20, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M12 20.5S3.5 15.2 3.5 8.9C3.5 5.9 5.8 3.8 8.4 3.8c1.6 0 3 .8 3.6 2 .6-1.2 2-2 3.6-2 2.6 0 4.9 2.1 4.9 5.1 0 6.3-8.5 11.6-8.5 11.6z" fill="#ff6f8e" stroke="#e24b6e" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M7.6 7.6c.6-.9 1.6-1.3 2.4-1.2" stroke="#ffd3dd" strokeWidth="1.8" strokeLinecap="round" fill="none" />
    </svg>
  )
}

export function PawIcon({ size = 22, className, color = '#2e9d95' }: IconProps & { color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
      <ellipse cx="12" cy="15.4" rx="6.2" ry="5" fill={color} />
      <ellipse cx="5.2" cy="10.4" rx="2.6" ry="3.3" fill={color} />
      <ellipse cx="18.8" cy="10.4" rx="2.6" ry="3.3" fill={color} />
      <ellipse cx="9.2" cy="5.9" rx="2.5" ry="3.2" fill={color} />
      <ellipse cx="14.8" cy="5.9" rx="2.5" ry="3.2" fill={color} />
    </svg>
  )
}

export function SpeakerIcon({ on = true, size = 22 }: IconProps & { on?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 9.5h3.6L12 5.6v12.8l-4.4-3.9H4z" fill="#6b4423" />
      {on ? (
        <>
          <path d="M15 9c1.4 1.6 1.4 4.4 0 6" stroke="#6b4423" strokeWidth="2" strokeLinecap="round" fill="none" />
          <path d="M17.6 6.6c2.8 2.8 2.8 8 0 10.8" stroke="#6b4423" strokeWidth="2" strokeLinecap="round" fill="none" />
        </>
      ) : (
        <path d="M15.2 9.2l5 5.6m0-5.6l-5 5.6" stroke="#d0554a" strokeWidth="2.2" strokeLinecap="round" />
      )}
    </svg>
  )
}

export function MusicIcon({ on = true, size = 22 }: IconProps & { on?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M9 17.5a2.6 2.6 0 11-2.2-2.55V6.2l10-2v9.2" fill="none" stroke="#6b4423" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="6.6" cy="17.4" r="2.3" fill={on ? '#6b4423' : '#c9b59a'} />
      <circle cx="16.6" cy="13.6" r="2.3" fill={on ? '#6b4423' : '#c9b59a'} />
      {!on && <path d="M4 20L20 4" stroke="#d0554a" strokeWidth="2.2" strokeLinecap="round" />}
    </svg>
  )
}

export function CloseIcon({ size = 20 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" />
    </svg>
  )
}

export function CheckIcon({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4.5 12.5l5 5 10-11" stroke="#22a17e" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  )
}

export function LockIcon({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <rect x="4.5" y="10.5" width="15" height="10.5" rx="3" fill="#f0b84e" stroke="#c88a24" strokeWidth="1.8" />
      <path d="M8 10.5V8.2a4 4 0 018 0v2.3" stroke="#c88a24" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <circle cx="12" cy="15.6" r="1.8" fill="#7a4d14" />
    </svg>
  )
}

export function ChestIcon({ size = 34 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <rect x="5" y="17" width="30" height="18" rx="4" fill="#c9723b" stroke="#9c5528" strokeWidth="2.4" />
      <path d="M4 19c0-7 4-11 16-11s16 4 16 11v1H4z" fill="#e08a4a" stroke="#9c5528" strokeWidth="2.4" />
      <rect x="10" y="8" width="4" height="27" fill="#f7c531" />
      <rect x="26" y="8" width="4" height="27" fill="#f7c531" />
      <rect x="15.5" y="19" width="9" height="10" rx="2.4" fill="#ffd84d" stroke="#b98a1f" strokeWidth="1.8" />
      <circle cx="20" cy="23" r="1.6" fill="#8a5d1a" />
    </svg>
  )
}
