// 自动识别外部替换图标：把同名图片放进约定目录，组件会优先用图片替代内置 SVG 插画。
// 详细交接规范见 docs/food-nutrition-and-art-handoff.md。
const foodWebp = import.meta.glob('../../assets/food/*.webp', { eager: true, import: 'default' }) as Record<string, string>
const foodPng = import.meta.glob('../../assets/food/*.png', { eager: true, import: 'default' }) as Record<string, string>
const nutrientWebp = import.meta.glob('../../assets/nutrients/*.webp', { eager: true, import: 'default' }) as Record<string, string>
const nutrientPng = import.meta.glob('../../assets/nutrients/*.png', { eager: true, import: 'default' }) as Record<string, string>

function pickImage(webp: Record<string, string>, png: Record<string, string>, fileKey: string): string | undefined {
  return webp[`../../assets/${fileKey}.webp`] ?? png[`../../assets/${fileKey}.png`]
}

/** foodId（如 apple）或狗饭 dish-{recipeId} */
export function getFoodImageUrl(key: string): string | undefined {
  return pickImage(foodWebp, foodPng, `food/${key}`)
}

export function getNutrientSpriteUrl(nutrientId: string): string | undefined {
  return pickImage(nutrientWebp, nutrientPng, `nutrients/${nutrientId}`)
}
