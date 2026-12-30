import { describe, expect, it } from 'vitest'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import FoodIcon from './FoodIcon'
import PetDishIcon from './PetDishIcon'
import NutrientSprite from './NutrientSprite'
import { FOODS } from '../../game/nutrition/foods'
import { NUTRIENTS } from '../../game/nutrition/nutrients'
import { PET_RECIPES } from '../../game/petFood'

describe('食物与营养插画组件', () => {
  it('30 种食物、6 道狗饭、9 个精灵都能渲染出非空图形', () => {
    for (const f of FOODS) {
      const html = renderToStaticMarkup(createElement(FoodIcon, { id: f.id, size: 64 }))
      expect(html.startsWith('<svg') || html.startsWith('<img')).toBe(true)
      expect(html.length).toBeGreaterThan(100)
    }
    for (const r of PET_RECIPES) {
      const html = renderToStaticMarkup(createElement(PetDishIcon, { recipeId: r.id }))
      expect(html.startsWith('<svg') || html.startsWith('<img')).toBe(true)
      expect(html.length).toBeGreaterThan(100)
    }
    for (const n of NUTRIENTS) {
      const html = renderToStaticMarkup(createElement(NutrientSprite, { nutrientId: n.id }))
      expect(html.startsWith('<svg') || html.startsWith('<img')).toBe(true)
      expect(html.length).toBeGreaterThan(100)
    }
  })

  it('同一食物同时渲染多份时 SVG 渐变 id 不重复', () => {
    // 走内置 SVG 分支：注册表中不存在的 id 会回落到矢量插画
    const html = renderToStaticMarkup(
      createElement(
        'div',
        null,
        createElement(FoodIcon, { id: '__svg-fallback-apple' }),
        createElement(FoodIcon, { id: '__svg-fallback-apple' }),
        createElement(PetDishIcon, { recipeId: '__svg-fallback-dish' }),
        createElement(PetDishIcon, { recipeId: '__svg-fallback-dish' })
      )
    )
    expect(html).toContain('<svg')
    const ids = [...html.matchAll(/id="([^"]+)"/g)].map((m) => m[1])
    expect(ids.length).toBeGreaterThan(0)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('有真实插画图时组件渲染 <img>，同一食物多份实例的 src 一致且带 alt', () => {
    const probe = FOODS[0]
    const recipe = PET_RECIPES[0]
    const hasFoodImage = renderToStaticMarkup(createElement(FoodIcon, { id: probe.id })).startsWith('<img')
    const hasDishImage = renderToStaticMarkup(createElement(PetDishIcon, { recipeId: recipe.id })).startsWith('<img')
    // 当前资源到位时走图片分支；资源缺失时这条用例自动不生效，由上一条 SVG 用例兜底
    if (!hasFoodImage && !hasDishImage) return
    if (hasFoodImage) {
      const html = renderToStaticMarkup(
        createElement('div', null, createElement(FoodIcon, { id: probe.id }), createElement(FoodIcon, { id: probe.id, size: 32 }))
      )
      const srcs = [...html.matchAll(/src="([^"]+)"/g)].map((m) => m[1])
      expect(srcs).toHaveLength(2)
      expect(new Set(srcs)).toHaveLength(1)
      expect(html).toContain(`alt="${probe.id}"`)
    }
    if (hasDishImage) {
      const html = renderToStaticMarkup(createElement('div', null, createElement(PetDishIcon, { recipeId: recipe.id })))
      expect(html).toContain(`alt="${recipe.id}"`)
      expect(html).not.toContain('<svg')
    }
  })
})
