/**
 * V1.0 色板（docs/kids-learning-art-spec-v1.md §2）与旧「软黏土」色到新色板的映射。
 *
 * 地图渲染层（island / isles / boat）整组重做时用 P() 把旧色换算成 V1.0 色，
 * 几何布局与绘制顺序保持不变——只换颜色与材质，不动 world.ts 坐标。
 * 场景自然色（草地/沙滩/木头）向品牌辅助色靠拢，不要求 UI 占比硬套到自然场景。
 */

/** 品牌主色。 */
export const V1 = {
  blue: '#63B9E8',
  orange: '#FFAA55',
  cream: '#FFF5DF',
  green: '#77C99A',
  pink: '#F49AA5',
  purple: '#A99AE8',
  sky: '#A8DDF3',
  yellow: '#FFD76B',
  brown: '#594638',
  mist: '#E9F2F5'
} as const

/** 旧色 → V1.0 色。只收录地图三个模块里实际出现的色值。 */
const REMAP: Record<string, string> = {
  // 草地 / 植物绿
  '#b6ee8e': '#B2E6B6',
  '#7ed15f': '#7ACD9C',
  '#62be4c': '#63BE8A',
  '#c8f5a4': '#D2F0D4',
  '#5aaa46': '#66BC86',
  '#9adf78': '#9CDBB0',
  '#4f9a3e': '#52A276',
  '#3f9f38': '#5CB784',
  '#348c32': '#51AA7B',
  '#6bcf55': '#7ACD9C',
  '#98e184': '#AEE4C0',
  '#46a83c': '#5EB886',
  '#3b9840': '#54AE7F',
  '#74d45c': '#8CD6A9',
  '#8ed36a': '#9CDBB0',
  '#7ed36a': '#8CD6A9',
  '#7fe0a8': '#8FDDB2',
  '#b7f0a8': '#C4EDCB',
  '#3fae52': '#5EB886',
  '#67c856': '#7ACD9C',
  // 沙滩 / 奶油底
  '#ffe7b8': '#FFEDC4',
  '#f0c98a': '#F4D9A4',
  '#f3d7a2': '#F6DFAF',
  '#f3e2c0': '#F3E6C8',
  '#f8ecc9': '#F8EFD4',
  '#fbf3dc': '#FBF5E2',
  '#fff6e4': '#FFF5DF',
  '#fff6ea': '#FFF5DF',
  '#fffaf0': '#FFF9EC',
  '#fff1d4': '#FFF1D6',
  '#fff1d6': '#FFF3DC',
  '#fff6d4': '#FFF6D8',
  '#7a4b28': '#7A5230',
  '#fff8ec': '#FFF8EA',
  '#f7e6b8': '#F6E7BE',
  '#e4c48c': '#E9CD9C',
  '#f6e3bd': '#F6E6C2',
  '#f4e2c4': '#F4E6C8',
  '#eadcc4': '#EDE0C6',
  '#f7f1e4': '#F7F2E4',
  '#f4efe6': '#F5F0E6',
  '#fff3d6': '#FFF3D8',
  '#fff3dc': '#FFF3DE',
  '#f6e2bf': '#F6E6C4',
  '#f0c48a': '#F0CC96',
  '#ffe3b0': '#FFE6BC',
  '#f3ddb8': '#F4E0BC',
  '#fffaf2': '#FFFAF0',
  '#fffaf4': '#FFFAF2',
  '#ffe0c4': '#FFE4C8',
  '#f2c39a': '#F2CBA2',
  '#e4b08a': '#E4B892',
  '#f7e2b4': '#F7E6BE',
  '#f0d3a4': '#F0D8AC',
  '#e2b56e': '#E2BC7C',
  '#f0d7a8': '#F0DCAE',
  '#f8e0b0': '#F8E4B8',
  '#f6d7a4': '#F6DCAE',
  // 木质 / 棕
  '#c48955': '#C08A5A',
  '#b98046': '#B5824C',
  '#a56b3c': '#A06E40',
  '#8f5f33': '#8A6136',
  '#8a5f3a': '#87613E',
  '#e0a45c': '#E0AA66',
  '#d07a42': '#CE8048',
  '#e89652': '#E89C58',
  '#f0c27a': '#F0C684',
  '#c9a06a': '#C9A472',
  '#e0b56a': '#E0BA74',
  '#e2b56a': '#E2BA74',
  '#c98a4b': '#C68E52',
  '#d7b07a': '#D7B482',
  '#d29a58': '#D29E60',
  '#e8bc86': '#E8C08E',
  '#f6d7a6': '#F6DCAE',
  '#6a4328': '#6A4A2E',
  // 文字深棕（V1.0 规定不用纯黑）
  '#5b3a1e': '#594638',
  '#6b3a22': '#6A4E3C',
  '#8a5d1a': '#8A6428',
  '#2b1b12': '#3E2E22',
  '#3a2412': '#4A3424',
  '#1f4f86': '#2F5F96',
  '#243044': '#3A4658',
  // 水面 / 天空蓝
  '#9adff6': '#A8DDF3',
  '#2f8ec4': '#4E9FD4',
  '#b7ecff': '#C4ECFB',
  '#5ec8f0': '#63B9E8',
  '#2f96d4': '#4E9FD4',
  '#eef9ff': '#F0FAFF',
  '#7fd4f4': '#8FD2F0',
  '#d9f6ff': '#DFF4FC',
  '#f4fcff': '#F4FCFF',
  '#e7f8ff': '#EAF7FC',
  '#8fd4f2': '#96D6F0',
  '#8fd0ff': '#96D2F0',
  '#5bb8f0': '#63B9E8',
  '#e7f6ff': '#EAF6FC',
  '#8fb9ff': '#96C2F0',
  '#c9ecff': '#CDEBFA',
  '#7ec8e8': '#8ACDEA',
  '#d8f6ff': '#DFF4FC',
  '#5ec4ea': '#63B9E8',
  '#8fd4ff': '#96D6F2',
  '#3fb7ad': '#55BFB4',
  '#2f9f96': '#45A99E',
  '#3ecfbf': '#5AC8BC',
  '#6fd8c9': '#7ED6CA',
  '#7fd8c8': '#8ADACB',
  // 屋顶 / 强调橙红
  '#f07158': '#F08060',
  '#e85a4a': '#E86A55',
  '#e07a4a': '#E0854F',
  '#f0a24a': '#F0A850',
  '#e08a4a': '#E0924F',
  '#ff9a5a': '#FFAA55',
  '#ffb35c': '#FFB45F',
  '#ffb347': '#FFB44F',
  '#f0a92e': '#F0AE38',
  '#ffb65c': '#FFB968',
  '#f08a62': '#F09068',
  // 黄（星星 / 奖励）
  '#ffd257': '#FFD76B',
  '#ffe38a': '#FFE38E',
  '#f7c531': '#F7C944',
  '#ffe06a': '#FFE072',
  '#fff4b0': '#FFF4B4',
  '#ffe08a': '#FFE192',
  '#ffd36a': '#FFD772',
  '#ffd0dc': '#FFD6DE',
  // 粉 / 紫（装饰）
  '#ff8fb3': '#F49AA5',
  '#ff8fae': '#F49AA8',
  '#ff8fa8': '#F49AA5',
  '#f6a6d8': '#F0ACD4',
  '#fff6f8': '#FFF6F8',
  '#b98ef0': '#A99AE8',
  '#b67ee8': '#A99AE8',
  // 果实红
  '#e8453c': '#E85A4C',
  '#ef5548': '#EF6052',
  '#e23b32': '#E24C40',
  '#ef4b42': '#EF584C',
  '#e8695a': '#E8705E',
  '#ff8a7a': '#FF9484',
  // 其它
  '#3f6fb5': '#5580C0',
  '#3b3f55': '#4A4E64'
}

/** 把旧色映射到 V1.0；未收录的色值原样返回（映射表漏项在测试里兜底）。 */
export function P(hex: string): string {
  return REMAP[hex.toLowerCase()] ?? hex
}

/** 测试用：导出映射表副本。 */
export function remapTable(): Readonly<Record<string, string>> {
  return REMAP
}