import FoodIcon from './FoodIcon'
import NutrientSprite from './NutrientSprite'
import BodyPartIcon from './BodyPartIcon'
import { INK_60, INK_SOFT_W, V2, inkStroke } from './paintV2'
import { NUTRIENT_MAP } from '../../game/nutrition/nutrients'
import { BODY_PART_MAP } from '../../game/nutrition/bodySystems'
import type { BodyPartId, Food, NutrientId } from '../../game/nutrition/types'

interface Props {
  food: Food
  onOpenNutrient?: (id: NutrientId) => void
}

const PART_SHORT: Record<BodyPartId, string> = {
  eye: '看得清',
  teeth: '牙齿硬',
  bone: '骨结实',
  muscle: '有力量',
  blood: '送氧气',
  gut: '排便顺',
  skin: '皮肤好'
}

// 营养卡与部位卡的垂直分布区间。列标题胶囊占 y 8~38，卡片顶边 = cy - 34~36，
// top 取 80 保证第一张卡与标题之间留出 4px 以上间隙，不再压住「③ 去到身体帮忙」。
function spreadCenters(n: number, top = 80, bottom = 236): number[] {
  if (n <= 1) return [150]
  if (n === 2) return [104, 196]
  const step = (bottom - top) / (n - 1)
  return Array.from({ length: n }, (_, i) => top + i * step)
}

/** 「食物 → 营养元素 → 身体部位」关系配图：彩色流动粒子沿曲线把营养送进对应身体部位。 */
export default function NutrientFlowDiagram({ food, onOpenNutrient }: Props) {
  const topNutrients = food.nutrients.slice(0, 3)
  const partIds: BodyPartId[] = []
  for (const item of topNutrients) {
    for (const pid of NUTRIENT_MAP[item.nutrientId].bodyPartIds) {
      if (!partIds.includes(pid)) partIds.push(pid)
    }
  }
  const shownParts = partIds.slice(0, 3)

  const nutCenters = spreadCenters(topNutrients.length)
  const partCenters = spreadCenters(shownParts.length)

  return (
    <div className="nut-flow-wrap">
      <svg className="nut-flow-svg" viewBox="0 0 860 290" role="img" aria-label={`${food.name}的营养成分作用流向图`}>
        {/* 列标题：奶油底 + 暖棕细描边，文字统一暖棕 */}
        <rect x="24" y="8" width="152" height="30" rx="15" fill={V2.cream} {...inkStroke(INK_SOFT_W, 'rgba(89, 70, 56, 0.28)')} />
        <text x="100" y="29" textAnchor="middle" fontSize="15" fontWeight="800" fill={V2.text}>① 我们吃的食物</text>
        <rect x="328" y="8" width="176" height="30" rx="15" fill={V2.cream} {...inkStroke(INK_SOFT_W, 'rgba(89, 70, 56, 0.28)')} />
        <text x="416" y="29" textAnchor="middle" fontSize="15" fontWeight="800" fill={V2.text}>② 里面的小营养</text>
        <rect x="638" y="8" width="190" height="30" rx="15" fill={V2.cream} {...inkStroke(INK_SOFT_W, 'rgba(89, 70, 56, 0.28)')} />
        <text x="733" y="29" textAnchor="middle" fontSize="15" fontWeight="800" fill={V2.text}>③ 去到身体帮忙</text>

        {/* 左侧：食物卡片 */}
        <rect x="12" y="62" width="176" height="156" rx="24" fill={V2.cream} {...inkStroke(INK_SOFT_W, 'rgba(89, 70, 56, 0.28)')} />
        <foreignObject x="44" y="64" width="112" height="112">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '112px', height: '112px' }}>
            <FoodIcon id={food.id} size={98} />
          </div>
        </foreignObject>
        <text x="100" y="194" textAnchor="middle" fontSize="20" fontWeight="800" fill={V2.text}>{food.name}</text>

        {/* 中间：营养精灵卡片 */}
        {topNutrients.map((item, i) => {
          const n = NUTRIENT_MAP[item.nutrientId]
          const cy = nutCenters[i]
          return (
            <g
              key={item.nutrientId}
              style={{ cursor: onOpenNutrient ? 'pointer' : 'default' }}
              onClick={() => onOpenNutrient?.(item.nutrientId)}
            >
              <rect x="316" y={cy - 36} width="200" height="72" rx="22" fill={n.softColor} {...inkStroke(INK_SOFT_W, 'rgba(89, 70, 56, 0.28)')} />
              <foreignObject x="322" y={cy - 27} width="56" height="56">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '56px', height: '56px' }}>
                  <NutrientSprite nutrientId={item.nutrientId} size={52} />
                </div>
              </foreignObject>
              <text x="388" y={cy + 6} fontSize="16" fontWeight="800" fill={V2.text}>{n.name}</text>
            </g>
          )
        })}

        {/* 右侧：身体部位卡片 */}
        {shownParts.map((pid, i) => {
          const part = BODY_PART_MAP[pid]
          const cy = partCenters[i]
          return (
            <g key={pid}>
              <rect x="628" y={cy - 34} width="216" height="68" rx="22" fill="#F5FBEF" {...inkStroke(INK_SOFT_W, 'rgba(89, 70, 56, 0.28)')} />
              <g transform={`translate(636 ${cy - 20})`}>
                <BodyPartIcon id={pid} size={40} />
              </g>
              <text x="686" y={cy - 1} fontSize="16" fontWeight="800" fill={V2.text}>{part.name}</text>
              <text x="686" y={cy + 19} fontSize="12" fontWeight="700" fill={INK_60}>{PART_SHORT[pid]}</text>
            </g>
          )
        })}

        {/* 左→中 流动连线（画在上层下方，先画线再画箭头？这里线在节点后绘制用半透明柔和色+粒子） */}
        {topNutrients.map((item, i) => {
          const n = NUTRIENT_MAP[item.nutrientId]
          const cy = nutCenters[i]
          const d = `M188 140 C245 140 260 ${cy} 316 ${cy}`
          return (
            <g key={`l-${item.nutrientId}`} pointerEvents="none">
              <path d={d} fill="none" stroke={n.color} strokeWidth="5" strokeOpacity="0.24" strokeLinecap="round" />
              <circle r="5.5" fill={n.color}>
                <animateMotion dur="2.4s" begin={`-${i * 0.7}s`} repeatCount="indefinite" path={d} />
              </circle>
              <circle r="3.5" fill="#FFFFFF" opacity="0.85">
                <animateMotion dur="2.4s" begin={`-${i * 0.7 + 1.2}s`} repeatCount="indefinite" path={d} />
              </circle>
            </g>
          )
        })}

        {/* 中→右 流动连线：只连接真正与这个营养相关的部位 */}
        {topNutrients.map((item, i) => {
          const n = NUTRIENT_MAP[item.nutrientId]
          const linkedParts = n.bodyPartIds.filter((pid) => shownParts.includes(pid))
          const targets = linkedParts.length ? linkedParts : shownParts.slice(0, 1)
          const cyFrom = nutCenters[i]
          return targets.map((pid, ti) => {
            const pi = shownParts.indexOf(pid)
            const cyTo = partCenters[pi]
            const d = `M516 ${cyFrom} C574 ${cyFrom} 572 ${cyTo} 628 ${cyTo}`
            return (
              <g key={`r-${item.nutrientId}-${pid}`} pointerEvents="none">
                <path d={d} fill="none" stroke={n.color} strokeWidth="4" strokeOpacity="0.22" strokeLinecap="round" />
                <circle r="5" fill={n.color}>
                  <animateMotion dur="2.8s" begin={`-${(i + ti) * 0.6}s`} repeatCount="indefinite" path={d} />
                </circle>
              </g>
            )
          })
        })}

        <text x="430" y="282" textAnchor="middle" fontSize="12" fontWeight="700" fill={INK_60}>
          流动的小圆点表示营养被身体吸收后，去各个部位帮忙（示意图）
        </text>
      </svg>
    </div>
  )
}
