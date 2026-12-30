import { useEffect } from 'react'

/** 答完题后把「下一题」滚进视野，避免矮窗口里按钮被挡住点不到。 */
export function useScrollNextVisible(active: boolean, depKey: string | number = 0) {
  useEffect(() => {
    if (!active) return
    const id = window.requestAnimationFrame(() => {
      const body = document.querySelector('.modal-body') as HTMLElement | null
      if (!body) return
      const btn = body.querySelector('.btn-next') as HTMLElement | null
      btn?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    })
    return () => window.cancelAnimationFrame(id)
  }, [active, depKey])
}
