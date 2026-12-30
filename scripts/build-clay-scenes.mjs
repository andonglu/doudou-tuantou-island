// 生成「明亮软黏土」场景横幅插画：SVG 矢量源文件存到 design/scenes/，
// 再用本机 Edge 无头截图 + ffmpeg 导出 1400×365 JPG 到 src/assets/ 供弹窗横幅使用。
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const designDir = resolve(root, 'design/scenes')
const tmpDir = resolve(root, 'node_modules/.cache/clay-scenes')
mkdirSync(designDir, { recursive: true })
mkdirSync(tmpDir, { recursive: true })

const EDGE_CANDIDATES = [
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
]
const edge = EDGE_CANDIDATES.find((p) => existsSync(p))

const COMMON_DEFS = `
  <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#FDF2DF"/><stop offset="1" stop-color="#F5DFC0"/>
  </linearGradient>
  <linearGradient id="woodTop" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#F9C980"/><stop offset="1" stop-color="#E8A34E"/>
  </linearGradient>
  <linearGradient id="woodFront" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#EEB060"/><stop offset="1" stop-color="#D58C3A"/>
  </linearGradient>
  <linearGradient id="cabinet" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#FFF6E7"/><stop offset="1" stop-color="#F4E4CB"/>
  </linearGradient>
  <linearGradient id="floorWood" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#F0C488"/><stop offset="1" stop-color="#F8D5A2"/>
  </linearGradient>
  <radialGradient id="blueBody" cx="0.32" cy="0.22" r="0.9">
    <stop offset="0" stop-color="#BCEAF8"/><stop offset="0.55" stop-color="#80CCE8"/><stop offset="1" stop-color="#56A7CC"/>
  </radialGradient>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#7ED5FA"/><stop offset="1" stop-color="#DCF8FF"/>
  </linearGradient>
  <radialGradient id="redFruit" cx="0.34" cy="0.28" r="0.75">
    <stop offset="0" stop-color="#FF8E80"/><stop offset="0.55" stop-color="#F24B3C"/><stop offset="1" stop-color="#C82D28"/>
  </radialGradient>
  <radialGradient id="orangeFruit" cx="0.34" cy="0.28" r="0.75">
    <stop offset="0" stop-color="#FFD27A"/><stop offset="0.55" stop-color="#FF9C2E"/><stop offset="1" stop-color="#E06E14"/>
  </radialGradient>
  <radialGradient id="soil" cx="0.5" cy="0.2" r="0.9">
    <stop offset="0" stop-color="#B77949"/><stop offset="1" stop-color="#8E522B"/>
  </radialGradient>
  <linearGradient id="sofaYellow" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#FFE27C"/><stop offset="0.55" stop-color="#F9BE42"/><stop offset="1" stop-color="#DE9724"/>
  </linearGradient>
  <filter id="softShadow" x="-30%" y="-30%" width="160%" height="180%">
    <feGaussianBlur stdDeviation="5"/>
  </filter>
  <filter id="cloudBlur" x="-20%" y="-20%" width="140%" height="140%">
    <feGaussianBlur stdDeviation="3.2"/>
  </filter>
  <pattern id="ginghamBlue" width="16" height="16" patternUnits="userSpaceOnUse">
    <rect width="16" height="16" fill="#A9DEF5"/>
    <rect width="8" height="16" fill="#7CC5E8" opacity="0.55"/>
    <rect width="16" height="8" fill="#7CC5E8" opacity="0.55"/>
  </pattern>
  <radialGradient id="cabLeaf" cx="0.38" cy="0.28" r="0.8">
    <stop offset="0" stop-color="#D5F7AE"/><stop offset="0.6" stop-color="#A3E373"/><stop offset="1" stop-color="#7BC452"/>
  </radialGradient>
  <linearGradient id="lampShade" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#FFF0C2"/><stop offset="1" stop-color="#EFCB7E"/>
  </linearGradient>
`

function cloud(cx, cy, s = 1) {
  return `<g transform="translate(${cx} ${cy}) scale(${s})" filter="url(#cloudBlur)" opacity="0.96">
    <ellipse cx="0" cy="10" rx="46" ry="18" fill="#FFFFFF"/>
    <circle cx="-22" cy="2" r="20" fill="#FFFFFF"/>
    <circle cx="4" cy="-8" r="26" fill="#FFFFFF"/>
    <circle cx="30" cy="4" r="19" fill="#FFFFFF"/>
  </g>`
}

function plant(x, y, scale = 1, potColor = '#FBF4E8') {
  // (x, y) 为花盆底中心
  const leaves = [
    [-14, -34, -32, -58, '#62B545'],
    [12, -36, 32, -62, '#72C353'],
    [-2, -38, -4, -74, '#5BAE3E'],
    [-18, -26, -38, -36, '#84CE64'],
    [16, -26, 40, -38, '#84CE64'],
    [4, -40, 18, -78, '#69BA4B']
  ]
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    <ellipse cx="0" cy="2" rx="24" ry="6" fill="rgba(110,70,30,0.18)"/>
    ${leaves
      .map(
        ([x1, y1, x2, y2, c]) =>
          `<path d="M0 -18 Q ${x1} ${y1} ${x2} ${y2}" stroke="#4B9333" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="${x2}" cy="${y2}" rx="11" ry="16" fill="${c}" transform="rotate(${(x2 - x1) * 0.7} ${x2} ${y2})"/>`
      )
      .join('')}
    <path d="M-23 -34 H23 L18 0 Q0 5 -18 0 Z" fill="${potColor}"/>
    <path d="M-23 -34 H23 L22 -28 H-22 Z" fill="#FFFFFF" opacity="0.6"/>
    <rect x="-24" y="-37" width="48" height="6" rx="3" fill="#EFE5D4"/>
  </g>`
}

function jar(x, y, w, h, fill, lid) {
  return `<g>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${fill}"/>
    <rect x="${x + 3}" y="${y + 4}" width="4" height="${h - 8}" rx="2" fill="#FFFFFF" opacity="0.38"/>
    <rect x="${x + w * 0.22}" y="${y + h * 0.42}" width="${w * 0.56}" height="${h * 0.26}" rx="3" fill="#FFF9EE" opacity="0.85"/>
    <rect x="${x - 2}" y="${y - 5}" width="${w + 4}" height="7" rx="3.5" fill="${lid}"/>
  </g>`
}

function windowUnit(x, y, w, h, curtains = false) {
  const mull = `<rect x="${x + w / 2 - 4}" y="${y + 8}" width="8" height="${h - 16}" fill="#F4CC92"/>
    <rect x="${x + 8}" y="${y + h * 0.48}" width="${w - 16}" height="8" fill="#F4CC92"/>`
  let curt = ''
  if (curtains) {
    curt = `
      <g filter="url(#softShadow)" opacity="0.28" fill="#B5854A"><path d="M${x - 20} ${y} L${x + 14} ${y} L${x + 12} ${y + h + 10} L${x - 20} ${y + h + 10} Z"/><path d="M${x + w + 20} ${y} L${x + w - 14} ${y} L${x + w - 12} ${y + h + 10} L${x + w + 20} ${y + h + 10} Z"/></g>
      <path d="M${x - 24} ${y - 12} Q${x - 6} ${y + 50} ${x - 18} ${y + 96} Q${x - 26} ${y + 125} ${x - 14} ${y + h + 14} L${x + 22} ${y + h + 10} Q${x + 8} ${y + 95} ${x + 16} ${y} Z" fill="#FFF7EA"/>
      <path d="M${x + w + 24} ${y - 12} Q${x + w + 6} ${y + 50} ${x + w + 18} ${y + 96} Q${x + w + 26} ${y + 125} ${x + w + 14} ${y + h + 14} L${x + w - 22} ${y + h + 10} Q${x + w - 8} ${y + 95} ${x + w - 16} ${y} Z" fill="#FFF7EA"/>
      <rect x="${x - 26}" y="${y + h * 0.62}" width="38" height="10" rx="5" fill="#EBCFA3"/>
      <rect x="${x + w - 12}" y="${y + h * 0.62}" width="38" height="10" rx="5" fill="#EBCFA3"/>
    `
  }
  return `<g>
    <rect x="${x + 4}" y="${y + 8}" width="${w}" height="${h}" rx="14" fill="rgba(140,90,40,0.12)" filter="url(#softShadow)"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="#F0C183"/>
    <rect x="${x + 10}" y="${y + 10}" width="${w - 20}" height="${h - 20}" rx="8" fill="url(#sky)"/>
    ${cloud(x + w * 0.32, y + h * 0.36, 0.42)}
    ${cloud(x + w * 0.72, y + h * 0.26, 0.32)}
    <path d="M${x + 10} ${y + h - 24} Q${x + w * 0.3} ${y + h - 52} ${x + w * 0.55} ${y + h - 28} T${x + w - 10} ${y + h - 30} V${y + h - 10} H${x + 10} Z" fill="#A9E28E"/>
    <circle cx="${x + w * 0.24}" cy="${y + h - 28}" r="22" fill="#8ED474"/>
    <circle cx="${x + w * 0.8}" cy="${y + h - 30}" r="24" fill="#96DA7D"/>
    ${mull}
    <rect x="${x - 12}" y="${y + h - 4}" width="${w + 24}" height="12" rx="6" fill="url(#woodTop)"/>
    ${curt}
  </g>`
}

function wrapSvg(body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1400" height="365" viewBox="0 0 1400 365">
  <defs>${COMMON_DEFS}</defs>
  ${body}
</svg>`
}

function kitchenSvg() {
  const stars = `<path d="M1228 62 l5 11 12 2 -9 8 2 12 -10 -6 -10 6 2 -12 -9 -8 12 -2 Z" fill="#FFD34D"/>`
  return wrapSvg(`
  <rect width="1400" height="275" fill="url(#wall)"/>
  <ellipse cx="160" cy="80" rx="360" ry="220" fill="#FFF9EC" opacity="0.35"/>
  <rect x="0" y="266" width="1400" height="99" fill="url(#floorWood)"/>
  <rect x="0" y="256" width="1400" height="10" fill="#EAD0AC"/>
  ${[286, 312, 338].map((y) => `<line x1="0" y1="${y}" x2="1400" y2="${y}" stroke="#E4B476" stroke-width="1.5" opacity="0.38"/>`).join('')}

  ${windowUnit(36, 18, 210, 138)}

  <!-- 墙面小圆挂钟（纯指针无文字） -->
  <circle cx="1040" cy="42" r="25" fill="#F4C57A"/>
  <circle cx="1040" cy="42" r="19" fill="#FFF9EE"/>
  <path d="M1040 42 V31 M1040 42 L1049 46" stroke="#B57A38" stroke-width="3" stroke-linecap="round"/>

  <!-- 抽油烟机（淡蓝圆润） -->
  <path d="M526 22 H632 L662 84 Q580 102 496 84 Z" fill="url(#blueBody)"/>
  <rect x="492" y="80" width="174" height="15" rx="7.5" fill="#62B4D8"/>
  <rect x="554" y="50" width="48" height="8" rx="4" fill="#FFFFFF" opacity="0.55"/>

  <!-- 厨具挂杆：三把厨具 + 蓝格子隔热手套，各自独立 -->
  <rect x="272" y="48" width="200" height="11" rx="5.5" fill="url(#woodFront)"/>
  ${[292, 334, 376, 446].map((x) => `<circle cx="${x}" cy="54" r="3" fill="#8C6A45"/>`).join('')}
  <g>
    <rect x="289" y="56" width="6" height="42" rx="3" fill="#AEB9C3"/>
    <rect x="283" y="96" width="18" height="34" rx="6" fill="#CFD8E0"/>
    <rect x="287" y="102" width="2.5" height="22" rx="1" fill="#97A5B2"/><rect x="292" y="102" width="2.5" height="22" rx="1" fill="#97A5B2"/>
    <rect x="331" y="56" width="6" height="44" rx="3" fill="#AEB9C3"/>
    <ellipse cx="334" cy="113" rx="11" ry="13" fill="#CFD8E0"/>
    <ellipse cx="334" cy="114" rx="6" ry="7" fill="#B3BFCA"/>
    <rect x="373" y="56" width="6" height="42" rx="3" fill="#C97B32"/>
    <ellipse cx="376" cy="110" rx="10" ry="15" fill="#E59445"/>
  </g>
  <g transform="translate(430 60)">
    <path d="M14 0 Q6 -8 0 4" stroke="#B9DDF0" stroke-width="3" fill="none"/>
    <path d="M0 8 C0 -4 28 -4 28 8 L28 44 C28 54 0 54 0 44 Z" fill="url(#ginghamBlue)"/>
    <path d="M26 14 C38 12 42 24 32 31 L26 33 Z" fill="url(#ginghamBlue)"/>
    <rect x="-1" y="43" width="30" height="8" rx="4" fill="#EAF5FB"/>
  </g>

  <!-- 橱柜台体 -->
  <ellipse cx="430" cy="267" rx="440" ry="7" fill="rgba(130,85,35,0.18)" filter="url(#softShadow)"/>
  <rect x="0" y="190" width="860" height="11" rx="5" fill="url(#woodTop)"/>
  <rect x="0" y="201" width="860" height="65" fill="#F4DFBC"/>
  ${[14, 178, 342, 662].map((x) => `<rect x="${x}" y="205" width="150" height="56" rx="8" fill="url(#cabinet)" stroke="#E5CCA4" stroke-width="1.5"/>`).join('')}
  ${[112, 154, 276, 318, 440, 790].map((x) => `<circle cx="${x}" cy="233" r="4.5" fill="#D98F3E"/>`).join('')}

  <!-- 水槽与水龙头 -->
  <rect x="42" y="186" width="118" height="10" rx="5" fill="#C9D4DC"/>
  <ellipse cx="101" cy="189" rx="44" ry="4" fill="#8FA0AE"/>
  <path d="M92 186 V146 C92 124 132 122 132 142 V158" fill="none" stroke="#B7C4CE" stroke-width="10" stroke-linecap="round"/>
  <path d="M92 186 V146 C92 126 128 124 132 140" fill="none" stroke="#E4EBF0" stroke-width="3.5" stroke-linecap="round"/>
  <rect x="80" y="180" width="24" height="7" rx="3" fill="#A8B6C2"/>

  <!-- 水果碗 -->
  <circle cx="230" cy="170" r="16" fill="url(#orangeFruit)"/>
  <circle cx="206" cy="172" r="14" fill="url(#redFruit)"/>
  <path d="M226 158 Q252 150 266 170 Q246 166 224 164 Z" fill="#FAD041"/>
  <path d="M182 174 H268 C264 190 194 190 182 174 Z" fill="#FBF4E8"/>
  <ellipse cx="225" cy="174" rx="43" ry="5" fill="#EFE4D0"/>

  <!-- 燃气灶与淡蓝汤锅 -->
  <rect x="506" y="183" width="146" height="13" rx="5" fill="#E9EDF0"/>
  <rect x="520" y="186" width="48" height="7" rx="3.5" fill="#5B636B"/><rect x="590" y="186" width="48" height="7" rx="3.5" fill="#5B636B"/>
  <rect x="506" y="196" width="146" height="70" rx="6" fill="url(#cabinet)" stroke="#E2CBA6" stroke-width="1.5"/>
  ${[534, 579, 624].map((x) => `<circle cx="${x}" cy="208" r="5" fill="#D99A43"/>`).join('')}
  <rect x="524" y="222" width="110" height="36" rx="7" fill="#50565E"/>
  <rect x="532" y="228" width="94" height="23" rx="4" fill="#6D7680"/>
  <rect x="536" y="218" width="86" height="4" rx="2" fill="#C8D2DA"/>
  <rect x="518" y="118" width="118" height="65" rx="17" fill="url(#blueBody)"/>
  <rect x="498" y="134" width="22" height="13" rx="6.5" fill="#69B6D8"/>
  <rect x="634" y="134" width="22" height="13" rx="6.5" fill="#69B6D8"/>
  <ellipse cx="577" cy="120" rx="58" ry="11" fill="#9ADCF3"/>
  <path d="M534 120 Q577 92 620 120 Z" fill="#8FD4F0"/>
  <circle cx="577" cy="100" r="8" fill="#55606B"/>
  <rect x="532" y="134" width="12" height="36" rx="6" fill="#FFFFFF" opacity="0.42"/>

  <!-- 料理书立（图案无文字） -->
  <path d="M696 190 L708 136 H762 L774 190 Z" fill="#D99648"/>
  <rect x="700" y="132" width="70" height="48" rx="5" fill="#FFFBF2" transform="rotate(-6 735 156)"/>
  <g transform="translate(734 156) rotate(-6)">
    <ellipse cx="0" cy="4" rx="18" ry="7" fill="#F3A847"/>
    <path d="M-18 4 C-16 14 16 14 18 4 Z" fill="#E08B32"/>
    <path d="M-8 -2 Q-10 -8 -6 -11 M2 -2 Q0 -8 4 -11" stroke="#D9C9AE" stroke-width="2" fill="none" stroke-linecap="round"/>
    <circle cx="20" cy="-6" r="4" fill="#7AC35B"/>
  </g>

  <!-- 木搁板与瓶瓶罐罐 -->
  <rect x="682" y="86" width="190" height="10" rx="5" fill="url(#woodTop)"/>
  ${jar(698, 58, 28, 28, '#F4C55E', '#D8923E')}
  ${jar(736, 56, 28, 30, '#F7E6BF', '#6BB4D8')}
  ${jar(774, 58, 26, 28, '#E9A94F', '#B87A38')}
  ${plant(848, 86, 0.62)}
  <rect x="700" y="136" width="164" height="10" rx="5" fill="url(#woodTop)"/>
  ${jar(716, 112, 24, 24, '#BDE3F2', '#5BA8D0')}
  ${jar(750, 114, 24, 22, '#F6D17B', '#C88A3C')}

  <!-- 台面上的绿植 -->
  ${plant(814, 196, 0.72)}

  <!-- 蓝色大冰箱 -->
  <rect x="1118" y="40" width="190" height="228" rx="26" fill="rgba(70,110,130,0.18)" filter="url(#softShadow)"/>
  <rect x="1112" y="36" width="190" height="232" rx="26" fill="url(#blueBody)"/>
  <line x1="1116" y1="126" x2="1298" y2="126" stroke="#5AA6CC" stroke-width="3"/>
  <rect x="1128" y="56" width="11" height="48" rx="5.5" fill="#F4FAFD"/>
  <rect x="1128" y="144" width="11" height="58" rx="5.5" fill="#F4FAFD"/>
  ${stars}
  <g transform="translate(1250 102) rotate(14)">
    <path d="M0 0 C-5 12 -3 24 0 28 C4 22 7 10 4 0 Z" fill="#FF8438"/>
    <path d="M2 -1 Q-4 -9 -8 -8 M2 -1 Q6 -10 10 -8" stroke="#59AD3E" stroke-width="3" fill="none" stroke-linecap="round"/>
  </g>
  <rect x="1196" y="90" width="28" height="28" rx="5" fill="#FFE58A" transform="rotate(-6 1210 104)"/>
  <circle cx="1209" cy="97" r="3.5" fill="#F2644C"/>
  ${plant(1208, 40, 0.8)}
  <g fill="#6ABE4B">
    <ellipse cx="1290" cy="48" rx="12" ry="8"/><ellipse cx="1302" cy="66" rx="12" ry="8"/>
    <ellipse cx="1298" cy="86" rx="11" ry="8"/><ellipse cx="1306" cy="104" rx="10" ry="7"/>
  </g>

  <!-- 最右侧小挂画 -->
  <rect x="1330" y="58" width="54" height="54" rx="10" fill="url(#woodFront)"/>
  <rect x="1336" y="64" width="42" height="42" rx="6" fill="#FFF8EA"/>
  <circle cx="1357" cy="85" r="12" fill="#FFC83E"/>
  <g stroke="#FFC83E" stroke-width="3" stroke-linecap="round">
    <line x1="1357" y1="68" x2="1357" y2="71"/><line x1="1357" y1="99" x2="1357" y2="102"/>
    <line x1="1340" y1="85" x2="1343" y2="85"/><line x1="1371" y1="85" x2="1374" y2="85"/>
  </g>
  `)
}

function fence() {
  let posts = ''
  for (let x = -10; x < 1420; x += 92) {
    posts += `<rect x="${x}" y="122" width="14" height="76" rx="4" fill="#EBC086"/><rect x="${x + 2}" y="124" width="4" height="70" rx="2" fill="#F8DCB0" opacity="0.7"/>`
  }
  return `${posts}
    <rect x="0" y="136" width="1400" height="9" rx="4" fill="#F3D29E"/>
    <rect x="0" y="164" width="1400" height="9" rx="4" fill="#F3D29E"/>`
}

function tomatoPlant(x, y, s = 1) {
  const fruits = [
    [-16, -8, 12], [16, -6, 12], [-8, -26, 11], [12, -26, 10], [0, 8, 11]
  ]
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M0 10 C-4 -10 6 -28 0 -50" stroke="#4D9838" stroke-width="5" fill="none" stroke-linecap="round"/>
    <ellipse cx="-16" cy="-26" rx="15" ry="8" fill="#63B647" transform="rotate(-25 -16 -26)"/>
    <ellipse cx="18" cy="-34" rx="15" ry="8" fill="#70C453" transform="rotate(25 18 -34)"/>
    <ellipse cx="-12" cy="-48" rx="13" ry="7" fill="#7CCD59" transform="rotate(-35 -12 -48)"/>
    <ellipse cx="10" cy="-52" rx="12" ry="7" fill="#7CCD59" transform="rotate(30 10 -52)"/>
    ${fruits.map(([fx, fy, r]) => `<circle cx="${fx}" cy="${fy}" r="${r}" fill="url(#redFruit)"/><path d="M${fx - 4} ${fy - r + 3} l4 -3 4 3" stroke="#3F8A30" stroke-width="2.2" fill="none" stroke-linecap="round"/>`).join('')}
  </g>`
}

function carrotPlant(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-10 -2 C-14 -20 -22 -28 -26 -36 C-16 -34 -8 -24 -4 -8 Z" fill="#5DAF42"/>
    <path d="M-2 -4 C-4 -24 -2 -36 0 -42 C6 -34 6 -20 4 -4 Z" fill="#78C857"/>
    <path d="M6 -2 C14 -20 22 -26 28 -32 C26 -22 16 -10 10 0 Z" fill="#56A53C"/>
    <path d="M-14 -2 C-12 -13 14 -13 14 -2 L8 14 Q0 18 -8 14 Z" fill="#F98A2D"/>
    <ellipse cx="-4" cy="-3" rx="3.5" ry="6" fill="#FFB46B" opacity="0.65"/>
  </g>`
}

function cabbageHead(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="-14" cy="2" rx="17" ry="14" fill="#7ECA53" transform="rotate(-20 -14 2)"/>
    <ellipse cx="14" cy="2" rx="17" ry="14" fill="#7ECA53" transform="rotate(20 14 2)"/>
    <circle cx="0" cy="-2" r="20" fill="url(#cabLeaf)"/>
    <path d="M0 -21 C-10 -10 -12 4 -8 16 M0 -21 C10 -10 12 4 8 16" stroke="#D9F7B2" stroke-width="3" fill="none" stroke-linecap="round"/>
    <ellipse cx="-5" cy="-8" rx="8" ry="10" fill="#C4F38E" opacity="0.65"/>
  </g>`
}

function cornPlant(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M0 12 L0 -46" stroke="#67B246" stroke-width="6" stroke-linecap="round"/>
    <path d="M0 -6 C-20 -12 -26 -28 -24 -34 C-12 -30 -4 -18 0 -6 Z" fill="#6DBE4B"/>
    <path d="M0 -14 C20 -20 28 -34 26 -40 C14 -36 4 -24 0 -14 Z" fill="#7DCB58"/>
    <ellipse cx="-9" cy="-26" rx="7" ry="15" fill="#FFD44A" transform="rotate(-12 -9 -26)"/>
    <path d="M-9 -40 C-16 -32 -17 -20 -12 -12" stroke="#5BA840" stroke-width="3" fill="none"/>
  </g>`
}

function soilBed(x, y, w) {
  return `<g>
    <ellipse cx="${x + w / 2}" cy="${y + 24}" rx="${w / 2 + 8}" ry="14" fill="rgba(70,95,30,0.22)"/>
    <rect x="${x}" y="${y}" width="${w}" height="28" rx="12" fill="#A86B3A"/>
    <rect x="${x + 6}" y="${y - 6}" width="${w - 12}" height="26" rx="12" fill="url(#soil)"/>
  </g>`
}

function gardenSvg() {
  let flowers = ''
  const flowerPts = [
    [28, 320], [72, 344], [180, 326], [260, 350], [420, 330], [540, 348], [650, 322], [760, 346], [880, 326], [1010, 340], [1080, 308], [1290, 344], [1350, 320]
  ]
  for (const [fx, fy] of flowerPts) {
    flowers += `<g transform="translate(${fx} ${fy})"><circle cx="-4" cy="0" r="4" fill="#FFFDF4"/><circle cx="4" cy="0" r="4" fill="#FFFDF4"/><circle cx="0" cy="-4" r="4" fill="#FFFDF4"/><circle cx="0" cy="4" r="4" fill="#FFFDF4"/><circle cx="0" cy="0" r="2.8" fill="#FFC83E"/></g>`
  }

  return wrapSvg(`
  <rect width="1400" height="205" fill="url(#sky)"/>
  ${cloud(310, 48, 1.05)}${cloud(660, 36, 0.85)}${cloud(1010, 44, 0.95)}
  <ellipse cx="140" cy="30" rx="260" ry="130" fill="#FFFFFF" opacity="0.22"/>
  <path d="M0 156 Q180 92 390 138 T790 124 T1400 136 V210 H0 Z" fill="#B4E58C"/>
  <path d="M0 176 Q260 124 520 162 T1040 152 T1400 168 V215 H0 Z" fill="#97D872"/>
  <rect x="0" y="184" width="1400" height="181" fill="url(#grassField)"/>
  <defs>
    <linearGradient id="grassField" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#9EDF72"/><stop offset="0.5" stop-color="#88D35C"/><stop offset="1" stop-color="#74C24B"/>
    </linearGradient>
  </defs>

  <!-- 远处右侧树木与红色谷仓 -->
  <circle cx="1320" cy="92" r="76" fill="#77C453"/>
  <circle cx="1296" cy="72" r="54" fill="#92D86B"/>
  <ellipse cx="1180" cy="202" rx="150" ry="16" fill="rgba(70,95,30,0.2)" filter="url(#softShadow)"/>
  <g>
    <rect x="1062" y="78" width="222" height="124" rx="8" fill="#F06A56"/>
    <path d="M1082 84 V196 M1112 84 V196 M1142 84 V196 M1232 84 V196 M1258 84 V196" stroke="#DA5341" stroke-width="2" opacity="0.4"/>
    <path d="M1042 92 L1100 36 H1246 L1304 92 Z" fill="#D65342"/>
    <path d="M1044 92 L1100 36 H1246 L1302 92" fill="none" stroke="#FFF4E2" stroke-width="8" stroke-linejoin="round"/>
    <rect x="1148" y="58" width="50" height="34" rx="6" fill="#FFF6E8"/>
    <rect x="1154" y="63" width="38" height="24" rx="3" fill="#9AD9F2"/>
    <line x1="1173" y1="63" x2="1173" y2="87" stroke="#FFF6E8" stroke-width="4"/>
    <line x1="1154" y1="75" x2="1192" y2="75" stroke="#FFF6E8" stroke-width="4"/>
    <rect x="1114" y="118" width="118" height="84" rx="4" fill="#FFF4E2"/>
    <rect x="1123" y="126" width="100" height="76" fill="#E45B47"/>
    <line x1="1124" y1="127" x2="1222" y2="201" stroke="#FFF4E2" stroke-width="8"/>
    <line x1="1222" y1="127" x2="1124" y2="201" stroke="#FFF4E2" stroke-width="8"/>
    <line x1="1173" y1="126" x2="1173" y2="202" stroke="#FFF4E2" stroke-width="5"/>
  </g>

  <!-- 风车 -->
  <ellipse cx="960" cy="200" rx="44" ry="8" fill="rgba(70,95,30,0.18)"/>
  <path d="M938 198 L950 96 H976 L988 198 Z" fill="#FBF8F0"/>
  <path d="M945 96 L963 76 L981 96 Z" fill="#DF9450"/>
  ${[103, 122, 142, 162].map((y, i) => `<rect x="${956 + (y - 140) * 0.04}" y="${y}" width="${14 - i}" height="8" rx="3" fill="#9EC8D8"/>`).join('')}
  <g transform="translate(963 92) rotate(24)">
    ${[0, 90, 180, 270].map((r) => `<g transform="rotate(${r})"><rect x="-4" y="-62" width="8" height="62" rx="3" fill="#D99A52"/><rect x="-12" y="-58" width="24" height="36" rx="4" fill="#F4D6A5" stroke="#D99A52" stroke-width="3"/><line x1="-12" y1="-46" x2="12" y2="-46" stroke="#D99A52" stroke-width="2"/><line x1="-12" y1="-34" x2="12" y2="-34" stroke="#D99A52" stroke-width="2"/></g>`).join('')}
    <circle cx="0" cy="0" r="8" fill="#C9833A"/>
  </g>

  ${fence()}

  <!-- 左侧大树与鸟屋 -->
  <path d="M42 218 L50 110 H74 L84 218 Z" fill="#9C6A3C"/>
  <circle cx="58" cy="78" r="68" fill="#6FBF4B"/>
  <circle cx="118" cy="66" r="64" fill="#86CE5F"/>
  <circle cx="22" cy="52" r="54" fill="#95DA6F"/>
  <circle cx="78" cy="36" r="52" fill="#A7E483"/>
  ${[[38, 66], [102, 92], [146, 56], [68, 112]].map(([ax, ay]) => `<circle cx="${ax}" cy="${ay}" r="11" fill="url(#redFruit)"/>`).join('')}
  <g transform="translate(162 104)">
    <line x1="0" y1="-28" x2="0" y2="0" stroke="#8B6236" stroke-width="2.5"/>
    <rect x="-18" y="0" width="36" height="30" rx="4" fill="#E7B272"/>
    <path d="M-24 2 L0 -16 L24 2 Z" fill="#BD7F3F"/>
    <circle cx="0" cy="14" r="6.5" fill="#5E3D1F"/>
  </g>

  <!-- 菜畦 -->
  ${soilBed(30, 250, 330)}
  ${tomatoPlant(86, 250, 1.05)}${tomatoPlant(160, 254, 1.1)}${tomatoPlant(234, 250, 1.02)}${tomatoPlant(306, 254, 1.08)}

  ${soilBed(382, 252, 262)}
  ${carrotPlant(420, 254, 1.28)}${carrotPlant(478, 256, 1.3)}${carrotPlant(538, 254, 1.26)}${carrotPlant(598, 256, 1.28)}

  ${soilBed(666, 252, 266)}
  ${cabbageHead(712, 256, 1.05)}${cabbageHead(772, 258, 1.08)}${cabbageHead(832, 256, 1.02)}
  ${cornPlant(892, 256, 1.08)}${cornPlant(928, 258, 1.0)}

  <!-- 小土路延伸到谷仓 -->
  <path d="M1160 365 Q1130 300 1180 256 Q1225 226 1210 200 L1258 200 Q1270 244 1236 280 Q1212 310 1270 365 Z" fill="#F4DDAE"/>
  <ellipse cx="1196" cy="338" rx="20" ry="6" fill="#E7C68E"/>
  <ellipse cx="1178" cy="300" rx="16" ry="5" fill="#E7C68E"/>

  <!-- 蓝色小水壶（小雏菊图案） -->
  <g transform="translate(1038 292)">
    <ellipse cx="0" cy="8" rx="40" ry="8" fill="rgba(60,90,30,0.22)"/>
    <path d="M-26 -28 C-28 -56 28 -56 26 -28" fill="none" stroke="#6BBCE0" stroke-width="7" stroke-linecap="round"/>
    <path d="M-28 -12 L-56 -32 L-62 -24 L-32 -2 Z" fill="#69BCE0"/>
    <ellipse cx="-60" cy="-28" rx="7" ry="11" fill="#9CDCF3" transform="rotate(-45 -60 -28)"/>
    <rect x="-30" y="-32" width="60" height="44" rx="14" fill="url(#blueBody)"/>
    <ellipse cx="0" cy="-32" rx="24" ry="5" fill="#B4E8F8"/>
    <circle cx="4" cy="-10" r="4.5" fill="#FFC83E"/>
    ${[0, 60, 120, 180, 240, 300].map((r) => `<ellipse cx="${4 + Math.cos((r * Math.PI) / 180) * 9}" cy="${-10 + Math.sin((r * Math.PI) / 180) * 9}" rx="5.5" ry="4" fill="#FFFFFF" transform="rotate(${r} ${4 + Math.cos((r * Math.PI) / 180) * 9} ${-10 + Math.sin((r * Math.PI) / 180) * 9})"/>`).join('')}
  </g>

  ${flowers}
  `)
}

function pawPrint(cx, cy, s = 1, color = '#C0834B') {
  return `<g transform="translate(${cx} ${cy}) scale(${s})" fill="${color}">
    <ellipse cx="0" cy="4" rx="11" ry="9"/>
    <ellipse cx="-12" cy="-7" rx="4.5" ry="5.5" transform="rotate(-20 -12 -7)"/>
    <ellipse cx="-4" cy="-12" rx="4.5" ry="5.5"/>
    <ellipse cx="5" cy="-12" rx="4.5" ry="5.5"/>
    <ellipse cx="13" cy="-6" rx="4.5" ry="5.5" transform="rotate(20 13 -6)"/>
  </g>`
}

function daisyBunch(x, y) {
  const blooms = [
    [-12, -26], [12, -30], [0, -42]
  ]
  return `<g transform="translate(${x} ${y})">
    <path d="M-12 -24 L0 -6 M12 -28 L0 -6 M0 -40 L0 -6" stroke="#5CA63F" stroke-width="3" stroke-linecap="round"/>
    <ellipse cx="-10" cy="-12" rx="8" ry="4" fill="#76BE55" transform="rotate(-30 -10 -12)"/>
    ${blooms
      .map(
        ([bx, by]) => `<g transform="translate(${bx} ${by})">
        ${[0, 45, 90, 135, 180, 225, 270, 315].map((r) => `<ellipse cx="0" cy="-7" rx="3.6" ry="6" fill="#FFFFFF" transform="rotate(${r})"/>`).join('')}
        <circle cx="0" cy="0" r="4.5" fill="#FFC83E"/>
      </g>`
      )
      .join('')}
    <path d="M-14 -10 H14 L11 12 Q0 16 -11 12 Z" fill="#FFFFFF"/>
    <path d="M-13 -9 H13" stroke="#EFE7DA" stroke-width="2"/>
  </g>`
}

function livingSvg() {
  const books = [
    ['#F2836B', 30], ['#6CB7E4', 36], ['#7CCB78', 32], ['#F5C94F', 38], ['#B598E8', 30], ['#F29BB2', 35], ['#64C6C0', 33]
  ]
  let shelfBooks = ''
  let bx = 612
  books.forEach(([c, h], i) => {
    shelfBooks += `<rect x="${bx}" y="${174 - h}" width="17" height="${h}" rx="4" fill="${c}"/><rect x="${bx + 3}" y="${174 - h + 6}" width="11" height="3" rx="1.5" fill="#FFFFFF" opacity="0.4"/>`
    bx += 20 + (i % 3 === 0 ? 2 : 0)
  })
  let lowBooks = ''
  bx = 616
  for (const [c, h] of books.slice().reverse()) {
    lowBooks += `<rect x="${bx}" y="${236 - h * 0.8}" width="18" height="${h * 0.8}" rx="4" fill="${c}"/>`
    bx += 22
  }

  return wrapSvg(`
  <rect width="1400" height="268" fill="url(#wall)"/>
  <ellipse cx="280" cy="80" rx="400" ry="220" fill="#FFF9EC" opacity="0.4"/>
  <rect x="0" y="262" width="1400" height="103" fill="url(#floorWood)"/>
  <rect x="0" y="254" width="1400" height="9" fill="#EAD0AC"/>
  ${[288, 314, 340].map((y) => `<line x1="0" y1="${y}" x2="1400" y2="${y}" stroke="#E4B476" stroke-width="1.5" opacity="0.35"/>`).join('')}

  <!-- 窗户与窗帘 -->
  ${windowUnit(104, 14, 348, 164, true)}

  <!-- 左侧大绿植 -->
  ${plant(54, 264, 1.28)}

  <!-- 地毯 -->
  <ellipse cx="360" cy="322" rx="248" ry="38" fill="#FDF7EC"/>
  <ellipse cx="360" cy="322" rx="222" ry="31" fill="none" stroke="#BFE4F4" stroke-width="6" opacity="0.85"/>

  <!-- 书架 -->
  <rect x="590" y="92" width="250" height="172" rx="12" fill="url(#woodFront)"/>
  <rect x="602" y="102" width="226" height="76" rx="6" fill="#C9833A"/>
  <rect x="602" y="182" width="226" height="62" rx="6" fill="#C9833A"/>
  ${shelfBooks}
  ${lowBooks}
  <rect x="750" y="130" width="26" height="44" rx="6" fill="#E9EEF2"/>
  <rect x="754" y="140" width="18" height="18" rx="3" fill="#BFE0F2"/>
  <rect x="782" y="136" width="28" height="38" rx="7" fill="#F6C66B"/>
  <rect x="600" y="176" width="230" height="7" rx="3.5" fill="#F3BC6F"/>
  <rect x="600" y="243" width="230" height="7" rx="3.5" fill="#F3BC6F"/>
  ${plant(806, 92, 0.62)}
  <!-- 书架上方挂画 -->
  <rect x="644" y="28" width="118" height="54" rx="9" fill="#E3BA84"/>
  <rect x="650" y="34" width="106" height="42" rx="5" fill="#E8F7FD"/>
  <path d="M650 76 L678 48 L698 66 L720 44 L756 76 Z" fill="#9AD586"/>
  <circle cx="738" cy="44" r="7" fill="#FFD24A"/>

  <!-- 黄色沙发（圆润厚块） -->
  <ellipse cx="342" cy="272" rx="235" ry="16" fill="rgba(130,80,25,0.22)" filter="url(#softShadow)"/>
  <rect x="160" y="266" width="18" height="20" rx="5" fill="#A76B30"/>
  <rect x="504" y="266" width="18" height="20" rx="5" fill="#A76B30"/>
  <rect x="142" y="100" width="400" height="136" rx="36" fill="url(#sofaYellow)"/>
  <rect x="164" y="112" width="176" height="94" rx="26" fill="#FFDD72" opacity="0.55"/>
  <rect x="344" y="112" width="176" height="94" rx="26" fill="#FFDD72" opacity="0.45"/>
  <rect x="148" y="204" width="388" height="60" rx="24" fill="url(#sofaYellow)"/>
  <line x1="342" y1="206" x2="342" y2="252" stroke="#D89122" stroke-width="3" opacity="0.45"/>
  <!-- 靠垫 -->
  <g transform="translate(216 164) rotate(-10)">
    <rect x="-40" y="-36" width="80" height="74" rx="16" fill="#FFF6E5"/>
    ${pawPrint(0, 6, 1.1)}
  </g>
  <g transform="translate(452 168) rotate(9)">
    <rect x="-40" y="-36" width="80" height="72" rx="16" fill="url(#ginghamBlue)"/>
    <path d="M0 -18 L4 -6 L16 -5 L6 3 L10 15 L0 8 L-10 15 L-6 3 L-16 -5 L-4 -6 Z" fill="#FFFFFF" opacity="0.8"/>
  </g>
  <!-- 扶手在前 -->
  <rect x="120" y="156" width="64" height="118" rx="28" fill="url(#sofaYellow)"/>
  <rect x="500" y="156" width="64" height="118" rx="28" fill="url(#sofaYellow)"/>

  <!-- 落地灯（右侧） -->
  <circle cx="1226" cy="120" r="66" fill="#FFF2B8" opacity="0.28"/>
  <ellipse cx="1226" cy="262" rx="28" ry="7" fill="#C78A42"/>
  <rect x="1221" y="122" width="10" height="138" rx="5" fill="#DFA057"/>
  <path d="M1196 78 H1256 L1272 124 H1180 Z" fill="url(#lampShade)" stroke="#E5BE73" stroke-width="1.5"/>
  <path d="M1196 78 H1256 L1258 84 H1194 Z" fill="#FFFFFF" opacity="0.5"/>

  <!-- 电视柜与电视机 -->
  <ellipse cx="1030" cy="266" rx="160" ry="11" fill="rgba(130,80,25,0.18)"/>
  <rect x="892" y="218" width="276" height="46" rx="10" fill="url(#woodFront)"/>
  <rect x="902" y="225" width="84" height="32" rx="6" fill="#F4C27E"/>
  <rect x="994" y="225" width="84" height="32" rx="6" fill="#F4C27E"/>
  <rect x="1086" y="225" width="72" height="32" rx="6" fill="#F4C27E"/>
  <circle cx="976" cy="241" r="3.5" fill="#B8732C"/><circle cx="1004" cy="241" r="3.5" fill="#B8732C"/><circle cx="1148" cy="241" r="3.5" fill="#B8732C"/>
  <rect x="1014" y="202" width="32" height="16" rx="4" fill="#4A4B50"/>
  <ellipse cx="1030" cy="217" rx="36" ry="4" fill="#3B3C40"/>
  <rect x="924" y="104" width="212" height="102" rx="12" fill="#3A3B40"/>
  <rect x="932" y="111" width="196" height="88" rx="8" fill="#4A4C52"/>
  <path d="M934 196 L1036 111 H1096 L964 199 Z" fill="#FFFFFF" opacity="0.06"/>

  <!-- 狗爪挂画 -->
  <rect x="1206" y="22" width="64" height="52" rx="10" fill="url(#woodFront)" transform="translate(40 2)"/>
  <rect x="1252" y="30" width="50" height="38" rx="6" fill="#FFF8EA"/>
  ${pawPrint(1277, 50, 0.62)}

  <!-- 蓝色狗窝与玩具球 -->
  <ellipse cx="1272" cy="322" rx="76" ry="12" fill="rgba(130,80,25,0.18)"/>
  <rect x="1202" y="282" width="140" height="42" rx="24" fill="url(#blueBody)"/>
  <ellipse cx="1272" cy="286" rx="56" ry="14" fill="#CBEEFA"/>
  <ellipse cx="1272" cy="290" rx="48" ry="11" fill="#E4F6FD"/>
  <g fill="#FFFFFF">
    <rect x="1252" y="300" width="40" height="9" rx="4.5"/>
    <circle cx="1251" cy="299" r="5.5"/><circle cx="1251" cy="310" r="5.5"/>
    <circle cx="1293" cy="299" r="5.5"/><circle cx="1293" cy="310" r="5.5"/>
  </g>
  <circle cx="1362" cy="318" r="11" fill="#FFD34D"/>
  <circle cx="1359" cy="315" r="3.5" fill="#FFE88A"/>

  <!-- 圆形茶几与书、花瓶 -->
  <ellipse cx="358" cy="332" rx="150" ry="12" fill="rgba(130,80,25,0.2)"/>
  <rect x="238" y="280" width="20" height="52" rx="7" fill="#C98438"/>
  <rect x="458" y="280" width="20" height="52" rx="7" fill="#C98438"/>
  <rect x="292" y="282" width="18" height="48" rx="7" fill="#D89245"/>
  <rect x="406" y="282" width="18" height="48" rx="7" fill="#D89245"/>
  <path d="M196 272 H520 L510 286 Q358 300 206 286 Z" fill="#C98438"/>
  <ellipse cx="358" cy="272" rx="162" ry="22" fill="url(#woodTop)"/>
  <rect x="252" y="248" width="70" height="11" rx="3" fill="#67B6E0"/>
  <rect x="256" y="258" width="64" height="5" rx="2" fill="#FFFFFF"/>
  <rect x="256" y="236" width="60" height="12" rx="3" fill="#F4C64D"/>
  ${daisyBunch(432, 254)}
  `)
}

const scenes = [
  {
    id: 'kitchen',
    svg: kitchenSvg(),
    out: 'src/assets/cook/clay-kitchen-scene.jpg'
  },
  {
    id: 'garden',
    svg: gardenSvg(),
    out: 'src/assets/garden/clay-garden-scene.jpg'
  },
  {
    id: 'living',
    svg: livingSvg(),
    out: 'src/assets/pet/clay-living-scene.jpg'
  }
]

if (!edge) throw new Error('找不到 Edge 浏览器用于渲染场景图')

for (const sc of scenes) {
  const svgPath = resolve(designDir, `${sc.id}.svg`)
  const htmlPath = resolve(tmpDir, `${sc.id}.html`)
  const pngPath = resolve(tmpDir, `${sc.id}.png`)
  const jpgPath = resolve(root, sc.out)
  writeFileSync(svgPath, sc.svg, 'utf8')
  writeFileSync(
    htmlPath,
    `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;width:1400px;height:365px;overflow:hidden;background:#fff}svg{display:block}</style></head><body>${sc.svg}</body></html>`,
    'utf8'
  )
  execFileSync(edge, [
    '--headless', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
    '--allow-file-access-from-files', '--window-size=1400,365',
    `--screenshot=${pngPath}`, `file:///${htmlPath.replace(/\\/g, '/')}`
  ], { stdio: 'ignore' })
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', pngPath, '-q:v', '2', jpgPath])
  console.log('built', sc.out)
}
