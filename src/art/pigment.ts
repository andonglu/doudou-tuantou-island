/** 把十六进制颜色拆成 0–255 的红绿蓝。 */
export function hexToRgb(hex: string): [number, number, number] {
  let h = hex.trim().replace('#', '')
  if (h.length === 3) h = h.split('').map((c) => c + c).join('')
  const n = Number.parseInt(h, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

export function rgbToHex(r: number, g: number, b: number): string {
  const c = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, '0')
  return `#${c(r)}${c(g)}${c(b)}`
}

export function mixHex(a: string, b: string, t: number): string {
  const A = hexToRgb(a)
  const B = hexToRgb(b)
  const k = Math.max(0, Math.min(1, t))
  return rgbToHex(A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k)
}

/** 往白色混，用来做黏土高光。 */
export function tint(hex: string, t: number): string {
  return mixHex(hex, '#fffaf4', t)
}

/** 往暖深色混，用来做暗部。V1.0：深棕 #594638，比旧 #3a2a22 浅、不再发黑。 */
export function shade(hex: string, t: number): string {
  return mixHex(hex, '#594638', t)
}
