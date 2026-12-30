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
      expect(renderToStaticMarkup(createElement(PetDishIcon, { recipeId: r.id }))).toContain('<svg')
    }
    for (const n of NUTRIENTS) {
      expect(renderToStaticMarkup(createElement(NutrientSprite, { nutrientId: n.id }))).toContain('<svg')
    }
  })

  it('同一食物同时渲染多份时 SVG 渐变 id 不重复', () => {
    const html = renderToStaticMarkup(
createElement('div', null, createElement(FoodIcon, { id: 'apple' }), createElement(FoodIcon, { id: 'apple' }), createElement(PetDishIcon, { recipeId: 'clam-corn-soup' }), createElement(PetDishIcon, { recipeId: 'clam-corn-soup' }))
    )
    const ids = [...html.matchAll(/id="([^"]+)"/g)].map((m) => m[1])
    expect(ids.length).toBeGreaterThan(0)
    expect(new Set(ids).size).toBe(ids.length)
  })
})
