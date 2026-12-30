#!/usr/bin/env node
/**
 * 用本机 VoxCPM2 模型服务合成「美食营养王国」的离线语音 mp3（音色自然，适合儿童）。
 *
 * 依赖：
 *   1. 本机已启动 VoxCPM2 FastAPI 服务（默认 http://127.0.0.1:8000，可用 VOXCPM_URL 覆盖），
 *      接口为 POST /tts/upload（multipart form: text, reference_audio, cfg_value, inference_timesteps...），
 *      返回 audio/wav。服务需与本项目同源实现脚本一致。
 *   2. 本机有 ffmpeg / ffprobe（命令行可用）。
 *
 * 用法：
 *   npm run voice:items        # 先刷新 manifest.json（包含新增食物文案）
 *   npm run voice:nutrition    # 增量合成：已用当前音色+参考音频合成过的自动跳过
 *   node scripts/build-nutrition-voices.mjs --force            # 全部营养语音重跑覆盖
 *   node scripts/build-nutrition-voices.mjs --limit=3          # 只跑前 3 条（冒烟测试）
 *   node scripts/build-nutrition-voices.mjs --timesteps=8      # 指定推理步数（默认 6）
 *
 * 进度记录写在 scripts/nutrition-voice-manifest.json（随仓库提交）：
 * 只要换过参考音频文件（refSha1 变化），或某条文案改动导致文件名/文本哈希变化，就会自动重新合成对应条目。
 */
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { createRequire } from 'node:module'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')
const require = createRequire(import.meta.url)
const esbuild = require('esbuild')

// 与 src/game/voice.ts 的 voiceFileName 保持一致（voice.test.ts 会校验两者一致）
function shortTextHash(text) {
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return (h >>> 0).toString(16).padStart(8, '0')
}
function voiceFileName(text, lang) {
  if (text.length > 30) return `n${shortTextHash(text)}${text.length.toString(36)}-${lang}.mp3`
  return `${Buffer.from(text, 'utf8').toString('hex')}-${lang}.mp3`
}
const sha1 = (data) => createHash('sha1').update(data).digest('hex')

const args = process.argv.slice(2)
const hasFlag = (f) => args.includes(`--${f}`)
const argNum = (name, def) => {
  const hit = args.find((a) => a.startsWith(`--${name}=`))
  return hit ? Number(hit.split('=')[1]) : def
}

const BASE = (process.env.VOXCPM_URL || argStr('url', 'http://127.0.0.1:8000')).replace(/\/+$/, '')
function argStr(name, def) {
  const hit = args.find((a) => a.startsWith(`--${name}=`))
  return hit ? hit.split('=').slice(1).join('=') : def
}
const FORCE = hasFlag('force')
const LIMIT = argNum('limit', 0)
const TIMESTEPS = argNum('timesteps', 6)
const CFG = argNum('cfg', 2.0)

const REF_PATH = path.join(here, 'voice-refs', 'nutrition-guide.wav')
if (!fs.existsSync(REF_PATH)) {
  console.error(`找不到参考音频: ${REF_PATH}`)
  process.exit(1)
}
const refBytes = fs.readFileSync(REF_PATH)
const refSha1 = sha1(refBytes)

// 打包纯数据文案
const bundled = esbuild.buildSync({
  entryPoints: [path.join(root, 'src/game/nutrition/voiceTexts.ts')],
  bundle: true,
  write: false,
  format: 'esm',
  platform: 'node'
})
const { NUTRITION_VOICE_TEXTS } = await import(
  'data:text/javascript;base64,' + Buffer.from(bundled.outputFiles[0].text, 'utf8').toString('base64')
)

const MANIFEST_PATH = path.join(here, 'nutrition-voice-manifest.json')
let state = { engine: 'voxcpm2', refSha1, items: {} }
if (fs.existsSync(MANIFEST_PATH)) {
  try {
    const parsed = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'))
    if (parsed && parsed.engine === 'voxcpm2' && parsed.refSha1 === refSha1 && parsed.items && typeof parsed.items === 'object') {
      state = parsed
    } else {
      console.log('参考音频或引擎已变化，所有营养语音将重新合成。')
    }
  } catch {
    // 损坏的旧状态文件忽略
  }
}
state.refSha1 = refSha1

function saveState() {
  const tmp = MANIFEST_PATH + '.tmp'
  fs.writeFileSync(tmp, JSON.stringify(state, null, 2) + '\n', 'utf8')
  fs.renameSync(tmp, MANIFEST_PATH)
}

const health = await (await fetch(`${BASE}/health`, { signal: AbortSignal.timeout(10_000) })).json()
if (!health?.ok) {
  console.error(`VoxCPM2 服务未就绪: ${JSON.stringify(health)}`)
  process.exit(1)
}
console.log(`VoxCPM2 已就绪 (采样率 ${health.sample_rate}Hz, ${health.device})；营养文案共 ${NUTRITION_VOICE_TEXTS.length} 条，timesteps=${TIMESTEPS}`)

const audioDir = path.join(root, 'public', 'audio')
const tmpDir = path.join(root, 'node_modules', '.cache', 'nutrition-voice')
fs.mkdirSync(tmpDir, { recursive: true })

const pending = []
let skipped = 0
for (const text of NUTRITION_VOICE_TEXTS) {
  const file = voiceFileName(text, 'zh-CN')
  const textSha = sha1(text)
  const target = path.join(audioDir, file)
  const alreadyDone =
    !FORCE &&
    state.items[file] === textSha &&
    fs.existsSync(target) &&
    fs.statSync(target).size > 1000
  if (alreadyDone) {
    skipped++
  } else {
    pending.push({ text, file, textSha, target })
  }
}

const queue = LIMIT > 0 ? pending.slice(0, LIMIT) : pending
console.log(`跳过已完成 ${skipped} 条，本次待合成 ${queue.length} 条（剩余未跑 ${pending.length - queue.length} 条）。`)
if (queue.length === 0) process.exit(0)

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const failures = []
const tStart = Date.now()

for (let i = 0; i < queue.length; i++) {
  const item = queue[i]
  let ok = false
  let lastErr = ''
  for (let attempt = 1; attempt <= 3 && !ok; attempt++) {
    const t0 = Date.now()
    const wavPath = path.join(tmpDir, `clip-${process.pid}-${i}.wav`)
    const mp3Tmp = path.join(tmpDir, `clip-${process.pid}-${i}.mp3`)
    try {
      const form = new FormData()
      form.append('text', item.text)
      form.append('cfg_value', String(CFG))
      form.append('inference_timesteps', String(TIMESTEPS))
      form.append('normalize', 'false')
      form.append('denoise', 'false')
      form.append('reference_audio', new Blob([refBytes], { type: 'audio/wav' }), 'nutrition-guide.wav')

      const res = await fetch(`${BASE}/tts/upload`, {
        method: 'POST',
        body: form,
        signal: AbortSignal.timeout(300_000)
      })
      const buf = Buffer.from(await res.arrayBuffer())
      if (!res.ok || buf.length < 2000 || buf.toString('ascii', 0, 4) !== 'RIFF') {
        throw new Error(`http=${res.status} bytes=${buf.length} ${buf.toString('utf8').slice(0, 120)}`)
      }
      fs.writeFileSync(wavPath, buf)

      execFileSync('ffmpeg', [
        '-hide_banner', '-loglevel', 'error', '-y', '-i', wavPath,
        '-af', 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.15,areverse,loudnorm=I=-20:TP=-2.5:LRA=11',
        '-ac', '1', '-ar', '22050', '-codec:a', 'libmp3lame', '-b:a', '48k', mp3Tmp
      ], { stdio: 'pipe' })

      const mp3Size = fs.statSync(mp3Tmp).size
      if (mp3Size < 1000) throw new Error(`mp3 too small: ${mp3Size}`)
      fs.renameSync(mp3Tmp, item.target)
      const dur = Number(
        execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', item.target])
          .toString()
          .trim()
      )
      fs.rmSync(wavPath, { force: true })

      state.items[item.file] = item.textSha
      saveState()
      ok = true
      const sec = ((Date.now() - t0) / 1000).toFixed(1)
      const totalMin = ((Date.now() - tStart) / 60000).toFixed(1)
      console.log(
        `[${i + 1}/${queue.length}] ok ${item.text.length}字 -> ${dur.toFixed(1)}s音频 (合成${sec}s, 已用${totalMin}分) ${item.text.slice(0, 16)}...`
      )
    } catch (err) {
      lastErr = err instanceof Error ? err.message : String(err)
      console.warn(`[${i + 1}/${queue.length}] 第 ${attempt} 次失败: ${lastErr.slice(0, 200)}`)
      if (attempt < 3) await sleep(2000)
    } finally {
      fs.rmSync(mp3Tmp, { force: true })
    }
  }
  if (!ok) failures.push({ text: item.text, file: item.file, error: lastErr })
}

console.log(`完成：成功 ${queue.length - failures.length} / ${queue.length}，失败 ${failures.length}，用时 ${((Date.now() - tStart) / 60000).toFixed(1)} 分钟`)
if (failures.length) {
  console.error('失败条目（下次重跑会自动只补这些）:', failures.map((f) => f.text.slice(0, 24)))
  process.exit(1)
}
