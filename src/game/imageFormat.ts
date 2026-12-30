/**
 * 老浏览器可能不认 WebP，这时退回 PNG。
 * 优化过的 PNG 也比原始设计稿小很多，所以两条路都快。
 */
let cached: boolean | null = null

export function prefersWebp(): boolean {
  if (cached !== null) return cached
  if (typeof document === 'undefined') return false
  try {
    const canvas = document.createElement('canvas')
    canvas.width = 1
    canvas.height = 1
    cached = canvas.toDataURL('image/webp').indexOf('data:image/webp') === 0
  } catch {
    cached = false
  }
  return cached
}
