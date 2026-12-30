import type { ReactNode } from 'react'
import { useUi } from '../game/ui'
import { useSave } from '../game/store'
import { sfx } from '../game/sfx'
import { CloseIcon, SpeakerIcon } from './Icons'

interface ModalProps {
  title: string
  icon?: ReactNode
  children: ReactNode
  className?: string
  onBack?: () => void
  extra?: ReactNode
  closable?: boolean
}

export default function Modal({ title, icon, children, className = '', onBack, extra, closable = true }: ModalProps) {
  const close = useUi((s) => s.close)
  const sound = useSave((s) => s.settings.sound)
  const toggleSound = useSave((s) => s.toggleSound)

  const handleClose = () => {
    if (!closable) return
    sfx.close()
    close()
  }

  return (
    // 遮罩上不绑定关闭：孩子玩到一半点到弹窗外面，不应该被弹回主页面。
    // 想退出只能点右上角的关闭按钮（或者按 Esc）。
    <div className="modal-backdrop">
      <div className={`modal-card ${className}`} role="dialog" aria-label={title}>
        <div className="modal-head">
          <div className="modal-head-left">
            {onBack && (
              <button
                className="round-btn back"
                onClick={() => {
                  sfx.click()
                  onBack()
                }}
                aria-label="返回"
              >
                ←
              </button>
            )}
            <div className="modal-title">
              {icon && <span className="modal-icon">{icon}</span>}
              <span>{title}</span>
            </div>
          </div>
          <div className="modal-head-right">
            {extra}
            <button
              className="round-btn sound"
              onClick={() => {
                toggleSound()
                sfx.click()
              }}
              aria-label="声音开关"
              title={sound ? '关闭声音' : '打开声音'}
            >
              <SpeakerIcon on={sound} />
            </button>
            {closable && (
              <button className="round-btn close" onClick={handleClose} aria-label="关闭">
                <CloseIcon />
              </button>
            )}
          </div>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  )
}
