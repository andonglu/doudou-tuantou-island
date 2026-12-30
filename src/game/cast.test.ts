import { describe, expect, it } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { BARKS, INTERACTIVE, STORIES, barkFileName, castFileName, type Speaker } from './cast'

const castDir = fileURLToPath(new URL('../../public/audio/cast/', import.meta.url))
const manifest: Record<string, string> = JSON.parse(
  readFileSync(new URL('../../public/audio/cast/manifest.json', import.meta.url), 'utf8')
)

describe('角色配音包', () => {
  it('故事里豆豆和旁白的每一句都有语音文件', () => {
    const missing: string[] = []
    for (const story of STORIES) {
      for (const line of story.lines) {
        if (line.speaker === 'tuantuan') continue
        if (!existsSync(castDir + castFileName(line.speaker, line.text))) {
          missing.push(`${line.speaker}|${line.text}`)
        }
      }
    }
    expect(missing).toEqual([])
  })

  it('团团的每种叫声都有音效文件', () => {
    const missing = BARKS.filter((bark) => !existsSync(castDir + barkFileName(bark)))
    expect(missing).toEqual([])
  })

  it('互动场景里豆豆的台词都有语音文件', () => {
    const missing: string[] = []
    const check = (text: string) => {
      if (!existsSync(castDir + castFileName('doudou', text))) missing.push(text)
    }
    for (const text of INTERACTIVE.girlTap) check(text)
    for (const key of ['petFeed', 'petPat', 'petFind', 'petDress', 'learnCorrect', 'learnWrong', 'arrive'] as const) {
      check(INTERACTIVE[key])
    }
    expect(missing).toEqual([])
  })

  it('文件名规则和生成脚本保持一致', () => {
    for (const [key, file] of Object.entries(manifest)) {
      const index = key.indexOf('|')
      if (index < 0) {
        // 叫声条目：key 就是 bark id
        expect(file).toBe(barkFileName(key as (typeof BARKS)[number]))
        continue
      }
      const speaker = key.slice(0, index) as Speaker
      const text = key.slice(index + 1)
      expect(file).toBe(castFileName(speaker, text))
    }
  })

  it('清单里的文件都真实存在', () => {
    const missing = Object.entries(manifest)
      .filter(([, file]) => !existsSync(castDir + file))
      .map(([key]) => key)
    expect(missing).toEqual([])
  })
})
