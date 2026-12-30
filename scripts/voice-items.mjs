// 生成需要朗读的内容清单，供 scripts/build-voice-bank.ps1 合成语音。
// 汉字、拼音音节、字母都各生成一条 mp3：中文用「字」来发音，
// 拼音音节也借用同音的字来发音，避免英文语音把带声调的拼音读成字母。
import { HANZI, PINYIN_SAMPLES, LETTERS } from '../src/game/hanzi.ts'
import { writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { createRequire } from 'node:module'

const here = dirname(fileURLToPath(import.meta.url))

// 拼音样本里这几个音节在汉字表里没有同音字，手动指定一个同音字来发音。
const EXTRA_PINYIN_CHAR = {
  'má': '麻',
  'mà': '骂',
  'pá': '爬',
  'dǎ': '打',
  'nà': '那',
  'fā': '发',
  'lǎ': '喇',
  'gē': '哥',
  'kè': '课',
  'lüè': '略',
  'ēn': '恩',
  'áng': '昂'
}

/** 文件名 = 文本 UTF-8 字节的十六进制 + 语言标记，前后端共用这一套规则。 */
function shortTextHash(text) {
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return (h >>> 0).toString(16).padStart(8, '0')
}

export function voiceFileName(text, lang) {
  if (text.length > 30) return `n${shortTextHash(text)}${text.length.toString(36)}-${lang}.mp3`
  const hex = Buffer.from(text, 'utf8').toString('hex')
  return `${hex}-${lang}.mp3`
}

const items = new Map()

function add(text, lang, say) {
  const key = `${lang}|${text}`
  if (items.has(key)) return
  items.set(key, { text, lang, say, file: voiceFileName(text, lang) })
}

// 1. 汉字：直接读这个字
for (const card of HANZI) add(card.char, 'zh-CN', card.char)

// 2. 汉字的拼音：读同音的字
const charByPinyin = new Map()
for (const card of HANZI) if (!charByPinyin.has(card.pinyin)) charByPinyin.set(card.pinyin, card.char)
for (const card of HANZI) add(card.pinyin, 'zh-CN', charByPinyin.get(card.pinyin) ?? card.char)

// 3. 拼音样本：优先用汉字表里的同音字
for (const sample of PINYIN_SAMPLES) {
  const say = charByPinyin.get(sample.text) ?? EXTRA_PINYIN_CHAR[sample.text]
  if (!say) throw new Error(`拼音 ${sample.text} 找不到同音字，请补到 EXTRA_PINYIN_CHAR`)
  add(sample.text, 'zh-CN', say)
}

// 4. 字母：英文语音读字母本身
for (const letter of LETTERS) add(letter, 'en-US', letter)

// 5. 营养与食物模块：打包纯数据文案后逐条朗读
const require = createRequire(import.meta.url)
const esbuild = require('esbuild')
const bundled = esbuild.buildSync({
  entryPoints: [resolve(here, '../src/game/nutrition/voiceTexts.ts')],
  bundle: true,
  write: false,
  format: 'esm',
  platform: 'node'
})
const code = bundled.outputFiles[0].text
const { NUTRITION_VOICE_TEXTS } = await import('data:text/javascript;base64,' + Buffer.from(code, 'utf8').toString('base64'))
for (const text of NUTRITION_VOICE_TEXTS) add(text, 'zh-CN', text)

const list = [...items.values()].sort((a, b) => (a.lang === b.lang ? a.text.localeCompare(b.text) : a.lang.localeCompare(b.lang)))

writeFileSync(resolve(here, 'voice-items.json'), JSON.stringify(list, null, 2), 'utf8')
mkdirSync(resolve(here, '../public/audio'), { recursive: true })
writeFileSync(
  resolve(here, '../public/audio/manifest.json'),
  JSON.stringify(Object.fromEntries(list.map((it) => [`${it.lang}|${it.text}`, it.file])), null, 2),
  'utf8'
)
console.log(`voice items: ${list.length} 条（zh ${list.filter((i) => i.lang === 'zh-CN').length} / en ${list.filter((i) => i.lang === 'en-US').length}）`)
