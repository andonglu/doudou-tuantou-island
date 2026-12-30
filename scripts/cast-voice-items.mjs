// 生成角色配音的合成清单，供 scripts/build-cast-voice-bank.ps1 合成语音。
// 台词文件名用「说话人 + 文本的 UTF-8 十六进制」，文本改了文件名就跟着变，
// 所以旧语音不会被误用，也不会出现改了台词却还播旧声音的情况。
// 团团的叫声不走文字合成，用固定的几个音效文件。
import { writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { BARKS, INTERACTIVE, STORIES, barkFileName, castFileName } from '../src/game/cast.ts'

const here = dirname(fileURLToPath(import.meta.url))

const items = []
const seen = new Set()

function addSpeech(speaker, text) {
  const key = `${speaker}|${text}`
  if (seen.has(key)) return
  seen.add(key)
  items.push({ kind: 'speech', speaker, text, file: castFileName(speaker, text) })
}

// 1. 故事里的台词
for (const story of STORIES) {
  for (const line of story.lines) {
    if (line.speaker === 'tuantuan') continue
    addSpeech(line.speaker, line.text)
  }
}

// 2. 互动场景里豆豆说的话
for (const text of INTERACTIVE.girlTap) addSpeech('doudou', text)
for (const key of ['petFeed', 'petPat', 'petFind', 'petDress', 'learnCorrect', 'learnWrong', 'arrive']) {
  addSpeech('doudou', INTERACTIVE[key])
}

// 3. 团团的叫声
for (const bark of BARKS) {
  items.push({ kind: 'bark', bark, file: barkFileName(bark) })
}

const list = items.sort((a, b) => (a.kind === b.kind ? a.file.localeCompare(b.file) : a.kind.localeCompare(b.kind)))

writeFileSync(resolve(here, 'cast-voice-items.json'), JSON.stringify(list, null, 2), 'utf8')
mkdirSync(resolve(here, '../public/audio/cast'), { recursive: true })
// 清单和识字岛的语音包一个格式：key 是「说话人|台词」或叫声 id，值是文件名。
writeFileSync(
  resolve(here, '../public/audio/cast/manifest.json'),
  JSON.stringify(
    Object.fromEntries(
      list.map((it) => [it.kind === 'speech' ? `${it.speaker}|${it.text}` : it.bark, it.file])
    ),
    null,
    2
  ),
  'utf8'
)
const speechCount = list.filter((i) => i.kind === 'speech').length
console.log(`cast voice items: ${list.length} 条（台词 ${speechCount} / 叫声 ${list.length - speechCount}）`)
