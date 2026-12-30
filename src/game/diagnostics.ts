/**
 * 把页面的启动情况回报给本机的试玩服务（vite 预览时有个 /__ping 接口）。
 * 平板打不开、或者白屏时，在电脑上看服务窗口里的 [ping] 日志就知道发生了什么。
 */
export function reportStatus(text: string): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      navigator.sendBeacon('./__ping', text)
      return
    }
  } catch {
    /* 忽略 */
  }
  try {
    void fetch('./__ping', { method: 'POST', body: text, keepalive: true })
  } catch {
    /* 忽略 */
  }
}

/** 顺便把设备信息带上，方便分辨是哪台设备、哪个浏览器。 */
export function describeDevice(): string {
  if (typeof window === 'undefined') return 'unknown'
  const nav = typeof navigator !== 'undefined' ? navigator : ({} as Navigator)
  return [
    nav.userAgent ? nav.userAgent.slice(0, 120) : 'no-ua',
    'size=' + window.innerWidth + 'x' + window.innerHeight,
    'dpr=' + (window.devicePixelRatio || 1),
    'ro=' + typeof (window as unknown as { ResizeObserver?: unknown }).ResizeObserver,
    'pe=' + typeof (window as unknown as { PointerEvent?: unknown }).PointerEvent,
    'secure=' + (window.isSecureContext === true),
    'sw=' + ('serviceWorker' in (nav as unknown as Record<string, unknown>))
  ].join(' | ')
}

/** 离线缓存有没有真的注册上。 */
export async function describeServiceWorker(): Promise<string> {
  try {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return 'sw=none'
    const regs = await navigator.serviceWorker.getRegistrations()
    const names = typeof caches !== 'undefined' ? await caches.keys() : []
    return 'sw=' + regs.length + ' cache=' + names.join(',')
  } catch (e) {
    return 'sw=error'
  }
}
