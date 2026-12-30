/**
 * 观察元素大小。老版本平板浏览器没有 ResizeObserver，
 * 那就退回用 window 的 resize / orientationchange 事件，别让整页崩掉。
 */
export function observeResize(el: HTMLElement, onChange: () => void): () => void {
  const w = window as unknown as {
    ResizeObserver?: new (cb: () => void) => { observe: (target: Element) => void; disconnect: () => void }
  }
  if (typeof w.ResizeObserver === 'function') {
    try {
      const ro = new w.ResizeObserver(() => onChange())
      ro.observe(el)
      return () => ro.disconnect()
    } catch {
      /* 建不起来就用兜底方案 */
    }
  }
  const handler = () => onChange()
  window.addEventListener('resize', handler)
  window.addEventListener('orientationchange', handler)
  onChange()
  return () => {
    window.removeEventListener('resize', handler)
    window.removeEventListener('orientationchange', handler)
  }
}
