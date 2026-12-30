import { useEffect, useState } from 'react'

/** 在 active 为 true 时按固定间隔返回当前时间戳，用于倒计时/冷却显示 */
export function useNow(active = true, interval = 250): number {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!active) return
    setNow(Date.now())
    const t = window.setInterval(() => setNow(Date.now()), interval)
    return () => window.clearInterval(t)
  }, [active, interval])
  return now
}
