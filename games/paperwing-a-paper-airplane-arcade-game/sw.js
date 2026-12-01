const CACHE_NAME = 'demos-arcade-v22'
const SHELL_URLS = [
  '/games',
  '/games/manifest.webmanifest',
  '/games/icons/arcade-icon.svg',
  '/games/icons/icon-180.png',
  '/games/icons/icon-192.png',
  '/games/icons/icon-512.png',
  '/games/shared/vfx/noise.webp',
  '/games/shared/vfx/flowmap.webp',
  '/games/shared/vfx/smoke-puff.webp',
  '/games/shared/vfx/star-glint.webp',
  '/games/shared/vfx/thinfilm-lut.webp',
]

function extractStaticJsImports(code) {
  const imports = []
  for (const m of code.matchAll(/(?:from|import)\s*["']\.\/([A-Za-z0-9_-]+\.js)["']/g)) {
    imports.push('/assets/' + m[1])
  }
  return imports
}

async function resolveGameSeedUrls(cache, slug) {
  if (typeof slug !== 'string' || !/^[a-z0-9-]+$/.test(slug)) return null
  const shell = await cache.match('/games', { ignoreVary: true })
  if (!shell) return null
  const html = await shell.text()
  const indexMatch = html.match(/src="(\/assets\/index-[A-Za-z0-9_-]+\.js)"/)
  if (!indexMatch) return null
  const indexResp = await cache.match(indexMatch[1], { ignoreVary: true })
  if (!indexResp) return null
  const indexCode = await indexResp.text()

  const escaped = slug.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const mapDepsRe = new RegExp(
    'import\\(["\'`]\\.\\/(' + escaped + '-[A-Za-z0-9_-]+\\.js)["\'`]\\)\\s*,\\s*__vite__mapDeps\\(\\[([0-9,\\s]*)\\]\\)',
  )
  const mapMatch = indexCode.match(mapDepsRe)
  if (mapMatch) {
    const urls = new Set(['/assets/' + mapMatch[1]])
    const tableMatch = indexCode.match(/m\.f=\[("[A-Za-z0-9_./-]+"(?:,"[A-Za-z0-9_./-]+")*)\]/)
    if (tableMatch) {
      const table = JSON.parse('[' + tableMatch[1] + ']')
      const indices = mapMatch[2]
        .split(',')
        .map((part) => Number(part.trim()))
        .filter((n) => Number.isInteger(n) && n >= 0 && n < table.length)
      for (const idx of indices) {
        const entry = table[idx]
        if (typeof entry === 'string' && entry.length > 0) {
          urls.add('/' + entry.replace(/^\/+/, ''))
        }
      }
    }
    return Array.from(urls)
  }

  const directRe = new RegExp('import\\(["\'`]\\.\\/(' + escaped + '-[A-Za-z0-9_-]+\\.js)["\'`]\\)')
  const directMatch = indexCode.match(directRe)
  if (!directMatch) return null
  return ['/assets/' + directMatch[1]]
}

async function cacheAndCrawlGraph(cache, seedUrls) {
  const seen = new Set()
  const queue = []
  for (const url of seedUrls) {
    if (typeof url === 'string' && url.startsWith('/') && !seen.has(url)) {
      seen.add(url)
      queue.push(url)
    }
  }

  while (queue.length > 0) {
    const batch = queue.splice(0, queue.length)
    await Promise.all(
      batch.map(async (url) => {
        let resp = await cache.match(url, { ignoreVary: true })
        if (!resp) {
          const fetched = await fetch(url)
          if (!fetched.ok) {
            throw new Error(`HTTP ${fetched.status} for ${url}`)
          }
          await cache.put(url, fetched.clone())
          resp = fetched
        }
        if (url.endsWith('.js') && !/\/index-[A-Za-z0-9_-]+\.js$/.test(url)) {
          const code = await resp.clone().text()
          for (const next of extractStaticJsImports(code)) {
            if (!seen.has(next)) {
              seen.add(next)
              queue.push(next)
            }
          }
        }
      }),
    )
  }

  return Array.from(seen)
}

async function verifyGameCached(cache, slug, extraUrls) {
  const seedUrls = await resolveGameSeedUrls(cache, slug)
  if (!seedUrls || seedUrls.length === 0) return false

  const seen = new Set()
  const queue = []
  for (const url of [...seedUrls, ...(Array.isArray(extraUrls) ? extraUrls : [])]) {
    if (typeof url === 'string' && url.startsWith('/') && !seen.has(url)) {
      seen.add(url)
      queue.push(url)
    }
  }

  while (queue.length > 0) {
    const url = queue.shift()
    const cached = await cache.match(url, { ignoreVary: true })
    if (!cached) return false
    if (url.endsWith('.js') && !/\/index-[A-Za-z0-9_-]+\.js$/.test(url)) {
      const code = await cached.clone().text()
      for (const next of extractStaticJsImports(code)) {
        if (!seen.has(next)) {
          seen.add(next)
          queue.push(next)
        }
      }
    }
  }
  return true
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then(async (cache) => {
        await cache.addAll(SHELL_URLS)
        const shell = await cache.match('/games')
        if (shell) {
          const html = await shell.text()
          const initial = Array.from(html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g), (m) => m[1])
          const seen = new Set(initial)
          const queue = [...initial]
          while (queue.length > 0) {
            const batch = queue.splice(0, queue.length)
            await Promise.all(
              batch.map(async (path) => {
                try {
                  const resp = await fetch(path)
                  if (!resp.ok) return
                  await cache.put(path, resp.clone())
                  if (!path.endsWith('.js')) return
                  const code = await resp.text()
                  if (!/\/index-[A-Za-z0-9_-]+\.js$/.test(path)) {
                    for (const next of extractStaticJsImports(code)) {
                      if (!seen.has(next)) {
                        seen.add(next)
                        queue.push(next)
                      }
                    }
                  }
                  for (const m of code.matchAll(/["'](?:\/assets\/|\.\.?\/)?(GamesApp-[A-Za-z0-9_-]+\.(?:js|css)|GameCanvasHost-[A-Za-z0-9_-]+\.js)["']/g)) {
                    const next = '/assets/' + m[1]
                    if (!seen.has(next)) {
                      seen.add(next)
                      queue.push(next)
                    }
                  }
                  for (const m of code.matchAll(/["']assets\/([A-Za-z0-9_-]+\.(?:js|css))["']/g)) {
                    const file = m[1]
                    if (file.startsWith('GamesApp-')) {
                      const next = '/assets/' + file
                      if (!seen.has(next)) {
                        seen.add(next)
                        queue.push(next)
                      }
                    }
                  }
                } catch {}
              }),
            )
          }
        }
      })
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('message', (event) => {
  const data = event.data
  const replyPort = event.ports && event.ports[0]
  if (!data || typeof data.type !== 'string') return

  if (data.type === 'GET_CACHE_NAME') {
    replyPort?.postMessage({ ok: true, cacheName: CACHE_NAME })
    return
  }

  if (data.type === 'CACHE_GAME_OFFLINE') {
    event.waitUntil(
      caches
        .open(CACHE_NAME)
        .then(async (cache) => {
          const seedUrls = await resolveGameSeedUrls(cache, data.slug)
          if (!seedUrls || seedUrls.length === 0) {
            throw new Error(`Could not resolve bundle graph for ${data.slug}`)
          }
          const extraUrls = Array.isArray(data.urls) ? data.urls : []
          const cachedUrls = await cacheAndCrawlGraph(cache, [...seedUrls, ...extraUrls])
          const verified = await verifyGameCached(cache, data.slug, extraUrls)
          if (!verified) {
            throw new Error(`Cache verification failed for ${data.slug}`)
          }
          replyPort?.postMessage({ ok: true, cacheName: CACHE_NAME, urls: cachedUrls })
        })
        .catch((err) => {
          replyPort?.postMessage({
            ok: false,
            cacheName: CACHE_NAME,
            error: err instanceof Error ? err.message : 'Cache failed',
          })
        }),
    )
    return
  }

  if (data.type === 'VERIFY_GAMES_OFFLINE') {
    const games = Array.isArray(data.games) ? data.games : []
    event.waitUntil(
      caches
        .open(CACHE_NAME)
        .then(async (cache) => {
          const readySlugs = []
          for (const item of games) {
            if (!item || typeof item.slug !== 'string') continue
            if (await verifyGameCached(cache, item.slug, item.urls)) {
              readySlugs.push(item.slug)
            }
          }
          replyPort?.postMessage({ ok: true, cacheName: CACHE_NAME, readySlugs })
        })
        .catch(() => {
          replyPort?.postMessage({ ok: false, cacheName: CACHE_NAME, readySlugs: [] })
        }),
    )
  }
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return

  if (request.mode === 'navigate' && url.pathname.startsWith('/games')) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone()
            event.waitUntil(
              caches.open(CACHE_NAME).then((cache) => {
                const writes = [cache.put(url.pathname, copy.clone())]
                if (url.pathname !== '/games') writes.push(cache.put('/games', copy))
                return Promise.all(writes)
              }),
            )
          }
          return response
        })
        .catch(async () => {
          const cache = await caches.open(CACHE_NAME)
          return (await cache.match(url.pathname, { ignoreVary: true })) || (await cache.match('/games', { ignoreVary: true }))
        }),
    )
    return
  }

  const isGameAsset =
    url.pathname.startsWith('/assets/') ||
    url.pathname.startsWith('/games/') ||
    url.pathname.startsWith('/thumbnails/') ||
    url.pathname === '/favicon.svg'
  if (!isGameAsset) return

  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = (await cache.match(url.pathname, { ignoreVary: true })) || (await cache.match(request, { ignoreVary: true }))
      if (cached) return cached
      const response = await fetch(request)
      if (response.ok) {
        const copy = response.clone()
        event.waitUntil(cache.put(url.pathname, copy))
      }
      return response
    }),
  )
})
