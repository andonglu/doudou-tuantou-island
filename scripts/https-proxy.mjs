// 在 vite 预览服务前面加一层 https，平板 / 手机可以用 https 打开。
// 有了安全上下文，浏览器才允许注册 Service Worker，之后就能离线打开。
import { createServer } from 'node:https'
import { readFileSync, existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import http from 'node:http'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const pfxPath = resolve(root, 'certs/lgame-cert.pfx')
const httpPort = Number(process.env.LGAME_HTTP_PORT || 4173)
const httpsPort = Number(process.env.LGAME_HTTPS_PORT || 4174)

if (!existsSync(pfxPath)) {
  console.error('找不到证书 ' + pfxPath + '，先运行 npm run cert')
  process.exit(1)
}

const server = createServer(
  { pfx: readFileSync(pfxPath), passphrase: 'lgame' },
  (req, res) => {
    const proxied = http.request(
      { host: '127.0.0.1', port: httpPort, method: req.method, path: req.url, headers: req.headers },
      (upstream) => {
        res.writeHead(upstream.statusCode || 502, upstream.headers)
        upstream.pipe(res)
      }
    )
    proxied.on('error', (err) => {
      res.writeHead(502, { 'content-type': 'text/plain; charset=utf-8' })
      res.end('试玩服务没在运行，请先运行 npm run preview')
      console.error('[https] proxy error: ' + err.message)
    })
    req.pipe(proxied)
  }
)

server.listen(httpsPort, '0.0.0.0', () => {
  console.log('[https] 已启动 https://0.0.0.0:' + httpsPort + '/ （转发到 127.0.0.1:' + httpPort + '）')
})
