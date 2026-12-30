import fs from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'


/** 平板 / 手机打开后，把设备信息回报到本机，方便排查打不开或白屏。 */
function pingEndpoint() {
  return (req: any, res: any, next: () => void) => {
    if (!req.url || !req.url.startsWith('/__ping') || req.method !== 'POST') return next()
    let body = ''
    req.on('data', (chunk: any) => {
      body += chunk
    })
    req.on('end', () => {
      console.log(`[ping] ${body.slice(0, 400)}`)
      res.statusCode = 204
      res.end()
    })
  }
}

/**
 * 缺失的静态文件必须回 404，不能退回 index.html。
 * 平板上没刷新的旧页面会请求已经被重新构建删掉的图片；服务器一旦回一份 HTML，
 * 浏览器就把它当图片解码失败，在角色位置画一个"破图小图标"，看起来像人物和动物变成了图标。
 * 这里让缺图老老实实 404，服务日志里也能一眼看到。
 */
function staticGuard(root: string) {
  return (req: any, res: any, next: () => void) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next()
    const raw = String(req.url || '').split('?')[0].split('#')[0]
    if (!/\.[a-z0-9]{1,8}$/i.test(raw)) return next()
    let file = raw
    try {
      file = decodeURIComponent(raw)
    } catch {
      /* 编码坏了就按原样处理 */
    }
    if (file.includes('..')) return next()
    const abs = path.join(root, file)
    try {
      if (fs.existsSync(abs) && fs.statSync(abs).isFile()) return next()
    } catch {
      /* 读不到就当不存在 */
    }
    res.statusCode = 404
    res.setHeader('Content-Type', 'text/plain; charset=utf-8')
    res.setHeader('Cache-Control', 'no-store')
    res.end('404 Not Found: ' + raw)
  }
}

/** 局域网自检：记录每个请求，方便看平板到底拿到什么；html 不缓存，避免旧页面引用已删除的资源。 */
function lanDiag() {
  const log = (req: any, res: any, next: () => void) => {
    const started = Date.now()
    res.on('finish', () => {
      console.log(`[req] ${res.statusCode} ${req.method} ${req.url} ${Date.now() - started}ms`)
    })
    next()
  }
  const headers = (req: any, res: any, next: () => void) => {
    if (req.url && (req.url === '/' || req.url.endsWith('.html'))) {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate')
    }
    next()
  }
  return {
    name: 'lan-diag',
    configureServer(server: any) {
      server.middlewares.use(pingEndpoint())
      server.middlewares.use(log)
      server.middlewares.use(headers)
    },
    configurePreviewServer(server: any) {
      server.middlewares.use(pingEndpoint())
      server.middlewares.use(log)
      server.middlewares.use(headers)
      server.middlewares.use(staticGuard(path.resolve(process.cwd(), 'dist')))
    }
  }
}

export default defineConfig({
  plugins: [react(), lanDiag()],
  server: { host: '127.0.0.1', port: 5173 },
  // 平板 / 手机上的部分浏览器不认 type="module"，这里打成普通脚本，兼容性最好。
  build: {
    target: 'es2017',
    modulePreload: false,
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        format: 'iife',
        inlineDynamicImports: true,
        entryFileNames: 'assets/app-[hash].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]'
      }
    }
  },
  test: { environment: 'node', include: ['src/**/*.test.ts'] }
})
