import { describe, expect, it } from 'vitest'
import { dark, INK, INK_SOFT, LINE_W, lit, SHADOW_RGB } from './paint'
import { hexToRgb } from '../pigment'

/** 相对亮度（0–255 均值），用来断言明暗关系而不是硬编码色值。 */
const lum = (hex: string) => {
  const [r, g, b] = hexToRgb(hex)
  return (r + g + b) / 3
}

describe('手绘原语的色彩与描边规则（V2.0 §1.3 / §7.2）', () => {
  it('描边粗细是全局唯一常量，墨线为暖棕半透明而非纯黑', () => {
    expect(LINE_W).toBe(1.7)
    expect(INK).toBe('rgba(89, 70, 56, 0.5)')
    expect(INK_SOFT).toBe('rgba(89, 70, 56, 0.26)')
    expect(SHADOW_RGB).toBe('89, 70, 56')
    expect(INK).not.toContain('0, 0, 0')
  })

  it('lit 提亮 / dark 压暗，且都是合法 6 位 hex', () => {
    const base = '#8FCB7E'
    const up = lit(base, 0.24)
    const down = dark(base, 0.2)
    for (const c of [up, down]) expect(c).toMatch(/^#[0-9a-f]{6}$/)
    expect(lum(up)).toBeGreaterThan(lum(base))
    expect(lum(down)).toBeLessThan(lum(base))
  })

  it('强度越大明暗差越大（单调），t=0 时原样返回', () => {
    const base = '#E8836F'
    expect(lum(lit(base, 0.4))).toBeGreaterThan(lum(lit(base, 0.1)))
    expect(lum(dark(base, 0.4))).toBeLessThan(lum(dark(base, 0.1)))
    expect(lit(base, 0).toLowerCase()).toBe(base.toLowerCase())
    expect(dark(base, 0).toLowerCase()).toBe(base.toLowerCase())
  })

  it('暗部往暖棕收敛、不会压成纯黑（§1.3 禁死黑）', () => {
    const deep = dark('#7FC0A0', 1)
    expect(deep.toLowerCase()).toBe('#594638')
    expect(lum(deep)).toBeGreaterThan(0)
  })

  it('屋顶受光面明显亮于背光面，差值足以肉眼区分（§6.1）', () => {
    const roof = '#6FA9D8'
    const gap = lum(lit(roof, 0.24)) - lum(dark(roof, 0.2))
    expect(gap).toBeGreaterThan(30)
  })
})