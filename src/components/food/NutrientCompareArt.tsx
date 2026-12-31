import type { NutrientId } from '../../game/nutrition/types'
import { INK_60, INK_26, inkStroke } from './paintV2'

/**
 * 营养「平时吃得够 vs 长期摄入不足」循环小动画。
 * 使用 SVG SMIL（animate / animateTransform / animateMotion），声明式循环播放，不占用 JS 定时器。
 * V2.0 手绘风：主色沿用 nutrients.ts 的营养识别色，描边统一暖棕，去掉纯白描边与高饱和硬边。
 */

/** lack 态（长期摄入不足）的统一低饱和暖灰系。 */
const LACK = { base: '#D9CFBF', mid: '#C4B8A6', soft: '#E8E0D3', line: '#B9A98F' }
export default function NutrientCompareArt({ nutrientId }: { nutrientId: NutrientId }) {
  const renderScene = (good: boolean) => {
    switch (nutrientId) {
      case 'carbs':
        return (
          <g>
            <rect x="34" y="42" width="108" height="54" rx="13" fill="#FFFDF6" {...inkStroke(1.7, good ? INK_60 : LACK.line)} />
            <rect x="142" y="56" width="10" height="26" rx="4" fill={good ? '#F5B93B' : LACK.base} {...inkStroke(1.1, INK_26)} />
            {[0, 1, 2, 3].map((i) => (
              <g key={i}>
                <rect
                  x={45 + i * 23}
                  y="53"
                  width="17"
                  height="32"
                  rx="5"
                  fill={good ? '#F5B93B' : i === 0 ? '#F08552' : LACK.soft}
                  {...inkStroke(1.1, INK_26)}
                  opacity={good ? undefined : 0.75}
                >
                  {good && <animate attributeName="opacity" values="0.3;1;1;0.3" dur="2.4s" begin={`-${i * 0.5}s`} repeatCount="indefinite" />}
                </rect>
              </g>
            ))}
            {good ? (
              <g transform="translate(84 28)">
                <g>
                  <animateTransform attributeName="transform" type="scale" values="0.85;1.18;0.85" dur="1.4s" repeatCount="indefinite" />
                  <path d="M2 -14 L-10 2 H-1 L-5 14 L10 -4 H1 Z" fill="#FFD23E" {...inkStroke(1.3, INK_60)} />
                </g>
              </g>
            ) : (
              <g>
                <path d="M168 52 L168 86 M160 78 L168 88 L176 78" fill="none" stroke="#D47728" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                  <animateTransform attributeName="transform" type="translate" values="0 -4; 0 5; 0 -4" dur="2.2s" repeatCount="indefinite" />
                </path>
              </g>
            )}
          </g>
        )
      case 'protein': {
        const rowsGood = [0, 1, 2]
        const cols = [0, 1, 2]
        return good ? (
          <g>
            {rowsGood.map((r) =>
              cols.map((c) => (
                <rect
                  key={`${r}-${c}`}
                  x={34 + c * 38 + (r % 2 ? 10 : 0)}
                  y={20 + r * 28}
                  width="33"
                  height="24"
                  rx="7"
                  fill={r % 2 === 0 ? '#5AA9E6' : '#9AD1EA'}
                  {...inkStroke(1.3, INK_60)}
                >
                  <animate attributeName="opacity" values="0.35;1;1" keyTimes="0;0.35;1" dur="3s" begin={`-${(2 - r) * 0.35 + c * 0.1}s`} repeatCount="indefinite" />
                </rect>
              ))
            )}
            <path d="M90 2 L93 9 L101 10 L95 15 L97 23 L90 19 L83 23 L85 15 L79 10 L87 9 Z" fill="#FFD34D" {...inkStroke(1.1, INK_60)}>
              <animate attributeName="opacity" values="0.3;1;0.3" dur="1.5s" repeatCount="indefinite" />
            </path>
          </g>
        ) : (
          <g>
            <rect x="40" y="76" width="36" height="24" rx="7" fill="#B8D4E8" {...inkStroke(1.3, INK_26)} />
            <rect x="80" y="76" width="36" height="24" rx="7" fill="#B8D4E8" {...inkStroke(1.3, INK_26)} />
            <rect x="50" y="48" width="36" height="24" rx="7" fill="#C9DCEA" opacity="0.85" {...inkStroke(1.3, INK_26)}>
              <animateTransform attributeName="transform" type="translate" values="0 0; 7 2; 0 0" dur="2.2s" repeatCount="indefinite" />
            </rect>
            {[[86, 48], [48, 20], [86, 20]].map(([x, y], i) => (
              <rect key={i} x={x} y={y} width="36" height="24" rx="7" fill="none" stroke={LACK.line} strokeWidth="1.7" strokeDasharray="5 4">
                <animate attributeName="opacity" values="0.3;0.9;0.3" dur="2.5s" repeatCount="indefinite" />
              </rect>
            ))}
          </g>
        )
      }
      case 'fat':
        return (
          <g>
            <g transform="translate(90 66)">
              <g>
                <animateTransform attributeName="transform" type="translate" values="0 -4; 0 4; 0 -4" dur="2.6s" repeatCount="indefinite" />
                <path
                  d="M0 -42 C12 -22 28 -6 28 12 A28 28 0 0 1 -28 12 C-28 -6 -12 -22 0 -42 Z"
                  fill={good ? '#F29544' : LACK.soft}
                  {...inkStroke(1.7, good ? INK_60 : LACK.line)}
                  strokeDasharray={good ? undefined : '5 4'}
                />
                {good ? (
                  <>
                    <path d="M-12 -18 C-6 -10 -2 -2 -1 8" fill="none" stroke="#FFC48E" strokeWidth="5" strokeLinecap="round" opacity="0.85" />
                    <circle cx="-10" cy="12" r="10" fill="#FFF8EC" {...inkStroke(1.1, INK_26)}>
                      <animate attributeName="r" values="8.5;11;8.5" dur="2s" repeatCount="indefinite" />
                    </circle>
                    <circle cx="11" cy="16" r="10" fill="#FFF8EC" {...inkStroke(1.1, INK_26)}>
                      <animate attributeName="r" values="11;8.5;11" dur="2s" repeatCount="indefinite" />
                    </circle>
                    <text x="-10" y="17" textAnchor="middle" fontSize="13" fontWeight="800" fill="#4389BE">A</text>
                    <text x="11" y="21" textAnchor="middle" fontSize="13" fontWeight="800" fill="#D47728">D</text>
                  </>
                ) : (
                  <g opacity="0.6">
                    <circle cx="-9" cy="22" r="8" fill={LACK.mid} />
                    <circle cx="10" cy="24" r="8" fill={LACK.mid} />
                  </g>
                )}
              </g>
            </g>
          </g>
        )
      case 'vitaminC':
        return (
          <g>
            {good && (
              <circle cx="90" cy="64" r="42" fill="none" stroke="#8FD67A" strokeWidth="3">
                <animate attributeName="r" values="36;58" dur="2.2s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.7;0" dur="2.2s" repeatCount="indefinite" />
              </circle>
            )}
            <g transform="translate(90 64)">
              <g>
                <animateTransform attributeName="transform" type="scale" values={good ? '1;1.07;1' : '1;1.03;1'} dur={good ? '1.6s' : '2.8s'} repeatCount="indefinite" />
                <path
                  d="M0 -38 L34 -26 V4 C34 26 18 36 0 44 C-18 36 -34 26 -34 4 V-26 Z"
                  fill={good ? '#68B84C' : LACK.soft}
                  {...inkStroke(1.7, good ? INK_60 : LACK.line)}
                  strokeDasharray={good ? undefined : '6 4'}
                />
                {good ? (
                  <>
                    <path d="M-30 -22 L0 -34 L30 -22 L30 -14 L0 -25 L-30 -14 Z" fill="#A5DB8C" opacity="0.8" />
                    <path d="M-14 3 L-4 14 L16 -10" fill="none" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
                  </>
                ) : (
                  <path d="M-6 -12 L5 2 L-3 14" fill="none" stroke="#A8BFA0" strokeWidth="3" strokeLinecap="round" />
                )}
              </g>
            </g>
            {/* 小病毒球：健康时被弹开，不足时飘进来 */}
            {[[26, 44], [154, 52], [32, 92]].map(([gx, gy], i) => (
              <circle key={i} cx={gx} cy={gy} r="8" fill="#E28A7D" {...inkStroke(1.1, INK_60)} opacity={good ? 0.9 : 0.75}>
                {good ? (
                  <animate attributeName="cx" values={`${gx};${gx};${i === 1 ? gx + 10 : gx - 10};${gx}`} dur="2s" begin={`-${i * 0.5}s`} repeatCount="indefinite" />
                ) : (
                  <animate
                    attributeName="cx"
                    values={`${gx};${i === 1 ? 110 : 76};${gx}`}
                    dur="4.5s"
                    begin={`-${i * 1.3}s`}
                    repeatCount="indefinite"
                  />
                )}
              </circle>
            ))}
          </g>
        )
      case 'vitaminA':
        return (
          <g>
            <rect x="10" y="12" width="160" height="98" rx="16" fill={good ? '#3A4A78' : LACK.mid} {...inkStroke(1.7, INK_60)} />
            {[38, 66, 118, 146, 92].map((sx, i) => {
              const sy = i % 2 === 0 ? 28 : 96
              return (
                <circle key={i} cx={sx} cy={sy} r="3.5" fill="#FFE27A" opacity={good ? undefined : 0.25}>
                  {good && <animate attributeName="opacity" values="0.25;1;0.25" dur="1.8s" begin={`-${i * 0.35}s`} repeatCount="indefinite" />}
                </circle>
              )
            })}
            <path d="M34 62 Q90 30 146 62 Q90 94 34 62 Z" fill="#FFFFFF" {...inkStroke(1.7, good ? '#8A6AC8' : LACK.line)} />
            <g>
              <animateTransform attributeName="transform" type="translate" values={good ? '-5 0;5 0;-5 0' : '0 0;2 0;0 0'} dur="3.2s" repeatCount="indefinite" />
              <circle cx="90" cy="62" r="14" fill={good ? '#8A6AC8' : '#9AA3B8'} {...inkStroke(1.1, INK_60)} />
              <circle cx="90" cy="62" r="6.5" fill="#241C33" />
              <circle cx="85" cy="57" r="3" fill="#FFFFFF" opacity={good ? 1 : 0.3} />
            </g>
            {!good && (
              <>
                <ellipse cx="50" cy="50" rx="34" ry="15" fill="#D9E0EB" opacity="0.75">
                  <animateTransform attributeName="transform" type="translate" values="-14 0;24 0;-14 0" dur="4.5s" repeatCount="indefinite" />
                </ellipse>
                <ellipse cx="130" cy="78" rx="36" ry="16" fill="#D9E0EB" opacity="0.8">
                  <animateTransform attributeName="transform" type="translate" values="18 0;-22 0;18 0" dur="5s" repeatCount="indefinite" />
                </ellipse>
              </>
            )}
          </g>
        )
      case 'calcium':
        return (
          <g>
            <g>
              {!good && (
                <animateTransform attributeName="transform" type="translate" values="0 0;-1.5 0;1.5 0;0 0" dur="2.6s" repeatCount="indefinite" />
              )}
              {[0, 1, 2].map((r) =>
                [0, 1, 2, 3].map((c) => {
                  const missing = !good && ((r === 0 && c === 1) || (r === 1 && c >= 2))
                  if (missing) {
                    return (
                      <rect key={`${r}-${c}`} x={24 + c * 32 + (r % 2 ? 12 : 0)} y={46 + r * 22} width="29" height="19" rx="4" fill="none" stroke="#D47728" strokeWidth="1.7" strokeDasharray="4 3">
                        <animate attributeName="opacity" values="0.3;1;0.3" dur="2s" repeatCount="indefinite" />
                      </rect>
                    )
                  }
                  return (
                    <rect
                      key={`${r}-${c}`}
                      x={24 + c * 32 + (r % 2 ? 12 : 0)}
                      y={46 + r * 22}
                      width="29"
                      height="19"
                      rx="4"
                      fill={good ? (r % 2 === 0 ? '#5B8FD9' : '#9ABBEA') : LACK.base}
                      {...inkStroke(1.2, good ? INK_60 : INK_26)}
                    />
                  )
                })
              )}
            </g>
            {good ? (
              <>
                {[
                  { p: 'M16 10 Q30 30 44 54', b: '0s' },
                  { p: 'M90 4 Q92 28 88 58', b: '-0.8s' },
                  { p: 'M164 12 Q146 32 136 76', b: '-1.6s' }
                ].map((pt, i) => (
                  <circle key={i} r="5.5" fill="#F5C233" {...inkStroke(1.3, INK_60)}>
                    <animateMotion dur="2.4s" begin={pt.b} repeatCount="indefinite" path={pt.p} />
                  </circle>
                ))}
              </>
            ) : null}
          </g>
        )
      case 'iron':
        return (
          <g>
            <line x1="18" y1="96" x2="162" y2="96" stroke="#A79E96" strokeWidth="4" strokeLinecap="round" />
            <line x1="24" y1="104" x2="156" y2="104" stroke="#D4C9BF" strokeWidth="3" strokeDasharray="6 5" strokeLinecap="round" />
            <g>
              <animateTransform attributeName="transform" type="translate" values={good ? '-5 0;7 0;-5 0' : '0 0;1 0;0 0'} dur={good ? '3s' : '4s'} repeatCount="indefinite" />
              <rect x="42" y="52" width="54" height="36" rx="10" fill={good ? '#E05A52' : LACK.mid} {...inkStroke(1.5, good ? INK_60 : INK_26)} />
              <rect x="96" y="64" width="38" height="24" rx="6" fill={good ? '#F08A80' : LACK.base} {...inkStroke(1.5, good ? INK_60 : INK_26)} />
              {!good && <rect x="101" y="68" width="28" height="16" rx="4" fill="none" stroke="#FFFFFF" strokeWidth="1.5" strokeDasharray="3 3" />}
              <rect x="50" y="38" width="16" height="16" rx="3" fill={good ? '#C6433B' : '#A39693'} {...inkStroke(1.2, INK_60)} />
              <circle cx="58" cy="92" r="8" fill="#4E4545" {...inkStroke(1.1, INK_60)} />
              <circle cx="84" cy="92" r="8" fill="#4E4545" {...inkStroke(1.1, INK_60)} />
              <circle cx="110" cy="92" r="6" fill="#4E4545" />
              <circle cx="125" cy="92" r="6" fill="#4E4545" />
              {good &&
                [0, 1].map((i) => (
                  <g key={i}>
                    <circle cx="58" cy="34" r="10" fill="#D6F4FF" {...inkStroke(1.3, INK_60)} opacity="0">
                      <animate attributeName="cy" values="36;8" dur="2.2s" begin={`-${i * 1.1}s`} repeatCount="indefinite" />
                      <animate attributeName="opacity" values="0;1;0" dur="2.2s" begin={`-${i * 1.1}s`} repeatCount="indefinite" />
                    </circle>
                    <text x="58" y="24" textAnchor="middle" fontSize="9" fontWeight="800" fill="#4389BE" opacity="0">
                      O₂
                      <animate attributeName="y" values="36;8" dur="2.2s" begin={`-${i * 1.1}s`} repeatCount="indefinite" />
                      <animate attributeName="opacity" values="0;1;0" dur="2.2s" begin={`-${i * 1.1}s`} repeatCount="indefinite" />
                    </text>
                  </g>
                ))}
            </g>
          </g>
        )
      case 'vitaminD':
        return (
          <g>
            <g transform="translate(38 40)">
              <g>
                <animateTransform attributeName="transform" type="rotate" from="0 0 0" to="360 0 0" dur="18s" repeatCount="indefinite" />
                {Array.from({ length: 8 }).map((_, i) => (
                  <line key={i} x1="0" y1="-24" x2="0" y2="-31" stroke="#FFD14D" strokeWidth="4" strokeLinecap="round" transform={`rotate(${i * 45})`} />
                ))}
              </g>
              <circle cx="0" cy="0" r="18" fill={good ? '#FFD65A' : LACK.soft} {...inkStroke(1.3, INK_60)} />
            </g>
            {/* 骨头 */}
            <g transform="translate(132 74)">
              {good && (
                <circle cx="0" cy="0" r="28" fill="#FFE27A" opacity="0.25">
                  <animate attributeName="opacity" values="0.12;0.35;0.12" dur="2s" repeatCount="indefinite" />
                </circle>
              )}
              <g transform="rotate(-30)">
                <rect x="-22" y="-8" width="44" height="16" rx="8" fill={good ? '#6B9CE6' : LACK.base} />
                <circle cx="-22" cy="-8" r="10" fill={good ? '#6B9CE6' : LACK.base} />
                <circle cx="-22" cy="8" r="10" fill={good ? '#6B9CE6' : LACK.base} />
                <circle cx="22" cy="-8" r="10" fill={good ? '#6B9CE6' : LACK.base} />
                <circle cx="22" cy="8" r="10" fill={good ? '#6B9CE6' : LACK.base} />
              </g>
            </g>
            {/* 钙粒子：沿路径进入骨头 vs 半路返回 */}
            {[0, 1, 2].map((i) => (
              <circle key={i} r="6" fill="#F5C233" {...inkStroke(1.3, INK_60)}>
                {good ? (
                  <animateMotion dur="3s" begin={`-${i}s`} repeatCount="indefinite" path="M52 84 Q92 108 118 82" />
                ) : (
                  <animateTransform attributeName="transform" type="translate" values={`${58 + i * 14} ${82 + i * 4};${78 + i * 14} ${88 + i * 4};${58 + i * 14} ${82 + i * 4}`} dur="2.6s" begin={`-${i * 0.6}s`} repeatCount="indefinite" />
                )}
              </circle>
            ))}
            {!good && <line x1="92" y1="64" x2="92" y2="102" stroke="#E08B6B" strokeWidth="3" strokeDasharray="4 4" />}
          </g>
        )
      case 'fiber': {
        const gutPath = 'M28 34 H126 C154 34 154 68 126 68 H56 C34 68 34 96 62 96 H148'
        return (
          <g>
            {/* 肠道：外层暖棕描边 + 内层粉色管壁 + 浅色内腔，三层色块分层 */}
            <path d={gutPath} fill="none" stroke={good ? INK_26 : 'rgba(89, 70, 56, 0.2)'} strokeWidth="24.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d={gutPath} fill="none" stroke={good ? '#F2B49A' : LACK.mid} strokeWidth="22" strokeLinecap="round" strokeLinejoin="round" />
            <path d={gutPath} fill="none" stroke={good ? '#FCE0D2' : LACK.soft} strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
            {good ? (
              [0, 1, 2, 3].map((i) => (
                <g key={i}>
                  <circle r="6.5" fill="#5CBF67" {...inkStroke(1.3, INK_60)}>
                    <animateMotion dur="4s" begin={`-${i * 1}s`} repeatCount="indefinite" path={gutPath} />
                  </circle>
                </g>
              ))
            ) : (
              <>
                {[
                  [126, 52],
                  [140, 54],
                  [124, 68]
                ].map(([x, y], i) => (
                  <circle key={i} cx={x} cy={y} r="7" fill="#A89578" {...inkStroke(1.1, INK_60)}>
                    <animate attributeName="cx" values={`${x - 1};${x + 1};${x - 1}`} dur="0.8s" repeatCount="indefinite" />
                  </circle>
                ))}
                <g transform="translate(126 20)">
                  <circle cx="0" cy="0" r="11" fill="#F2A541" {...inkStroke(1.3, INK_60)}>
                    <animate attributeName="opacity" values="0.55;1;0.55" dur="1.5s" repeatCount="indefinite" />
                  </circle>
                  <text x="0" y="5" textAnchor="middle" fontSize="14" fontWeight="900" fill="#FFFFFF">!</text>
                </g>
              </>
            )}
          </g>
        )
      }
    }
  }

  return (
    <div className="nut-compare">
      <div className="nut-compare-panel good">
        <div className="nut-compare-title">平时吃得够（动态示意）</div>
        <svg viewBox="0 0 180 120">{renderScene(true)}</svg>
      </div>
      <div className="nut-compare-panel lack">
        <div className="nut-compare-title">长期摄入不足（动态示意）</div>
        <svg viewBox="0 0 180 120">{renderScene(false)}</svg>
      </div>
    </div>
  )
}
