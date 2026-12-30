const CACHE = 'doudou-island-v11'

async function warm(cache) {
  const indexRes = await fetch('./index.html', { cache: 'no-store' })
  if (!indexRes.ok) return
  const html = await indexRes.clone().text()
  await cache.put('./index.html', indexRes.clone())
  await cache.put(new Request('./'), indexRes.clone())
  const urls = new Set(['./manifest.webmanifest', './icon-192.png', './icon-512.png'])
  for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    const url = match[1]
    if (url.startsWith('data:') || url.startsWith('http')) continue
    urls.add(url.startsWith('/') || url.startsWith('./') ? url : `./${url}`)
  }
  await Promise.all(
    [...urls].map(async (url) => {
      try {
        const res = await fetch(url, { cache: 'no-store' })
        if (res && res.ok) await cache.put(url, res.clone())
      } catch {
        /* 单个文件失败不挡住安装 */
      }
    })
  )
}

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then(warm).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  event.respondWith(
    fetch(request)
      .then((response) => {
        // 只缓存真正的静态文件：图片被服务器回成 HTML 时不能存，
        // 否则断网重放会一直拿着 HTML 当图片，角色位置就会显示破图小图标。
        const type = response && response.headers ? response.headers.get('content-type') || '' : ''
        const isHtml = type.includes('text/html')
        if (response && response.ok && !(isHtml && request.mode !== 'navigate')) {
          const copy = response.clone()
          caches.open(CACHE).then((cache) => cache.put(request, copy))
        }
        return response
      })
      .catch(async () => {
        const cached = await caches.match(request)
        if (cached) return cached
        if (request.mode === 'navigate') {
          return (await caches.match('./index.html')) || (await caches.match('./')) || Response.error()
        }
        return Response.error()
      })
  )
})
