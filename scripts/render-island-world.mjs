#!/usr/bin/env node
/**
 * 在电脑上预渲染主岛静态背景为 WebP 图片（src/assets/island-world.webp），
 * 平板/手机打开时直接用 <img> 原生解码显示，免去 6980×4020 画布在客户端现场绘制导致的秒级主线程卡顿。
 *
 * 运行：npm run world:render   （需要本机装有 Edge 与 Node >= 20）
 */
import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const require = createRequire(import.meta.url)
const esbuild = require('esbuild')

const W = 5600
const H = Math.round((W * 4020) / 6980) // 与 WORLD_W:WORLD_H 等比例

const cacheDir = path.join(root, 'node_modules', '.cache', 'island-render')
fs.mkdirSync(cacheDir, { recursive: true })

await esbuild.build({
  entryPoints: [path.join(root, 'src/art/island.ts')],
  bundle: true,
  format: 'iife',
  globalName: 'IslandArt',
  outfile: path.join(cacheDir, 'island.js'),
  platform: 'browser',
  logLevel: 'error'
})

const jsCode = fs.readFileSync(path.join(cacheDir, 'island.js'), 'utf8')
const html = `<!doctype html><html><head><meta charset="utf-8"></head><body style="margin:0">
<canvas id="cv" width="${W}" height="${H}"></canvas>
<script>${jsCode}</script>
<script>
window.renderWorld = function () {
  const cv = document.getElementById('cv')
  const ctx = cv.getContext('2d')
  const t0 = performance.now()
  IslandArt.paintIslandWorld(ctx, ${W}, ${H})
  const drawMs = Math.round(performance.now() - t0)
  return { drawMs, dataUrl: cv.toDataURL('image/webp', 0.9) }
}
</script>
</body></html>`
const htmlPath = path.join(cacheDir, 'render.html')
fs.writeFileSync(htmlPath, html, 'utf8')

const EDGE = [
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
].find((p) => fs.existsSync(p))
if (!EDGE) throw new Error('找不到 Microsoft Edge，无法预渲染画布')

const port = 9420
const proc = spawn(EDGE, [
  '--headless', '--disable-gpu', '--no-first-run',
  `--remote-debugging-port=${port}`,
  '--user-data-dir=' + path.join(cacheDir, 'profile'),
  'about:blank'
], { stdio: 'ignore' })

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let wsUrl
for (let i = 0; i < 60 && !wsUrl; i++) {
  try {
    const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json()
    wsUrl = list.find((t) => t.type === 'page')?.webSocketDebuggerUrl
  } catch {}
  if (!wsUrl) await sleep(200)
}

try {
  const ws = new WebSocket(wsUrl)
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject })
  let seq = 0
  const pending = new Map()
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data)
    if (m.id && pending.has(m.id)) {
      const p = pending.get(m.id)
      pending.delete(m.id)
      m.error ? p.reject(new Error(JSON.stringify(m.error))) : p.resolve(m.result)
    }
  }
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++seq
    pending.set(id, { resolve, reject })
    ws.send(JSON.stringify({ id, method, params }))
  })
  await send('Page.enable')
  await send('Page.navigate', { url: 'file:///' + htmlPath.replace(/\\/g, '/') })
  await sleep(800)
  const r = await send('Runtime.evaluate', {
    expression: 'JSON.stringify(window.renderWorld())',
    awaitPromise: true,
    returnByValue: true
  })
  const parsed = JSON.parse(r.result.value)
  const b64 = parsed.dataUrl.replace(/^data:image\/webp;base64,/, '')
  const outPath = path.join(root, 'src/assets/island-world.webp')
  fs.writeFileSync(outPath, Buffer.from(b64, 'base64'))
  const kb = Math.round(fs.statSync(outPath).size / 1024)
  console.log(`预渲染主岛完成: ${W}x${H}, 电脑渲染耗时 ${parsed.drawMs}ms, WebP 大小 ${kb} KB -> src/assets/island-world.webp`)
  ws.close()
} finally {
  proc.kill()
}
