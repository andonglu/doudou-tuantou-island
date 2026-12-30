import { describe, expect, it } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { HANZI, LETTERS, PINYIN_SAMPLES } from './hanzi'
import { voiceFileName, type SpeakLang } from './voice'
import { NUTRITION_VOICE_TEXTS } from './nutrition/voiceTexts'

const audioDir = fileURLToPath(new URL('../../public/audio/', import.meta.url))
const manifest: Record<string, string> = JSON.parse(
  readFileSync(new URL('../../public/audio/manifest.json', import.meta.url), 'utf8')
)

describe('离线语音包', () => {
  it('汉字、拼音、字母都有对应的语音文件', () => {
    const missing: string[] = []
    const check = (text: string, lang: SpeakLang) => {
      if (!existsSync(audioDir + voiceFileName(text, lang))) missing.push(`${lang}|${text}`)
    }
    for (const card of HANZI) {
      check(card.char, 'zh-CN')
      check(card.pinyin, 'zh-CN')
    }
    for (const sample of PINYIN_SAMPLES) check(sample.text, 'zh-CN')
    for (const letter of LETTERS) check(letter, 'en-US')
    for (const text of NUTRITION_VOICE_TEXTS) check(text, 'zh-CN')
    expect(missing).toEqual([])
  })

  it('文件名规则和生成脚本保持一致', () => {
    for (const [key, file] of Object.entries(manifest)) {
      const index = key.indexOf('|')
      const lang = key.slice(0, index) as SpeakLang
      const text = key.slice(index + 1)
      expect(file).toBe(voiceFileName(text, lang))
    }
  })

  it('清单里的文件都真实存在', () => {
    const missing = Object.entries(manifest)
      .filter(([, file]) => !existsSync(audioDir + file))
      .map(([key]) => key)
    expect(missing).toEqual([])
  })
})
