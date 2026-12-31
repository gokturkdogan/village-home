// The installed app: opens without a network, takes a new version whole, recovers from a bad copy.
// Runs on its own small server, because Chrome's offline switch does not reach a service worker.
import { createServer } from 'node:http'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { extname } from 'node:path'
import { launches } from '../acilis.mjs'

const types = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json',
}
// Width and height from the frame header.
function jpegSize(bytes) {
  for (let i = 2; bytes[i] === 0xff; i += 2 + bytes.readUInt16BE(i + 2))
    if (bytes[i + 1] === 0xc0 || bytes[i + 1] === 0xc2)
      return [bytes.readUInt16BE(i + 7), bytes.readUInt16BE(i + 5)]
}
function host() {
  const seen = [],
    changed = {}
  const server = createServer((req, res) => {
    const path = new URL(req.url, 'http://x').pathname.replace(/\/$/, '/index.html'),
      file = 'dist' + path
    seen.push(path)
    if (!changed[path] && !(existsSync(file) && statSync(file).isFile()))
      return res.writeHead(404).end()
    // As on Vercel. Vary once kept a font from being found again.
    const cache = path.startsWith('/world/')
      ? 'max-age=31536000, immutable'
      : 'max-age=0, must-revalidate'
    res.writeHead(200, {
      'content-type': types[extname(path)] ?? 'application/octet-stream',
      'cache-control': 'public, ' + cache,
      vary: 'Origin',
    })
    res.end(changed[path] ?? readFileSync(file))
  })
  let port = 0
  return {
    seen,
    changed,
    start: () =>
      new Promise((resolve) =>
        server.listen(port, '127.0.0.1', () => resolve((port = server.address().port))),
      ),
    stop: () => {
      server.closeAllConnections()
      return new Promise((resolve) => server.close(resolve))
    },
  }
}

export async function cevrimdisi({ ok, note }, browser) {
  const site = host(),
    url = `http://127.0.0.1:${await site.start()}/`,
    p = await browser.page({
      size: [402, 874],
      phone: true,
      safe: [62, 0, 34, 0],
      go: false,
      worker: true,
    })
  const open = async (step) => {
    await p.cdp('Page.navigate', { url: 'about:blank' })
    await p.cdp('Page.navigate', { url })
    ok(await p.menu(), step + ': menü açılmadı')
  }
  const settled = (state) =>
    p.until(
      async (state) => !!(await navigator.serviceWorker.getRegistration())?.[state],
      [state],
      20000,
    )
  const models = () => site.seen.filter((f) => f.startsWith('/world/ev-')).length
  try {
    await open('ilk açılış')
    ok(await settled('active'), 'çevrimdışı kopya kurulmadı')
    ok(models() === 1, 'model ' + models() + ' kez indi')
    // The pages here are private windows, the only reason not to install that may remain.
    const { installabilityErrors } = await p.cdp('Page.getInstallabilityErrors'),
      reasons = installabilityErrors.map((e) => e.errorId).filter((id) => id !== 'in-incognito')
    ok(!reasons.length, 'kurulamıyor: ' + reasons)
    // Every launch picture must exist and fit its screen, or iOS shows a white page.
    const links = await p.eval(() =>
      [...document.querySelectorAll('link[rel=apple-touch-startup-image]')].map((l) => l.media),
    )
    ok(links.length === launches.length, 'açılış resmi bağlantısı ' + links.length)
    for (const { file, size, ratio } of launches) {
      const picture = existsSync('dist/' + file) && jpegSize(readFileSync('dist/' + file))
      ok(
        picture && picture[0] === size[0] * ratio && picture[1] === size[1] * ratio,
        file + ' eksik veya boyu yanlış',
      )
    }

    await site.stop()
    await open('internetsiz')
    await p.tap('#start')
    ok((await p.state()).state === 'playing', 'internetsiz gezinti başlamadı')
    const fonts = await p.eval(async () => {
      await document.fonts.ready
      return ['Manrope', 'Fraunces'].every((f) => document.fonts.check(`16px "${f} Variable"`, 'ğşİ'))
    })
    ok(fonts, 'internetsiz yazı tipi yok')
    ok(!p.errors.length, 'internetsiz ' + p.errors.join(' | '))

    // A new version arrives while the old one is open, and takes over on the next visit.
    await site.start()
    const next = readFileSync('dist/index.html', 'utf8').replace('<title>', '<title>Yeni ')
    site.changed['/index.html'] = next
    site.changed['/sw.js'] = readFileSync('dist/sw.js', 'utf8').replace(
      /dag-evi-[0-9a-f]{16}/,
      'dag-evi-yeni',
    )
    const title = () => p.eval(() => document.title.startsWith('Yeni '))
    await open('güncelleme inerken')
    ok(!(await title()), 'yeni sürüm açık oyunu böldü')
    ok(await settled('waiting'), 'yeni sürüm inmedi')
    ok(!(await title()), 'yeni sürüm beklemedi')
    await open('güncelleme sonrası')
    ok(await p.until(() => document.title.startsWith('Yeni ')), 'yeni sürüm açılmadı')
    ok(await p.menu(), 'yeni sürümde menü açılmadı')
    const names = await p.eval(() => caches.keys())
    ok(names.sort().join() === 'dag-evi-dunya,dag-evi-yeni', 'eski kopya duruyor: ' + names)
    ok(models() === 1, 'değişmeyen model yeniden indi')

    // A damaged copy on the device is dropped, and the next try downloads the house again.
    await p.eval(async () => {
      const house = await caches.open('dag-evi-dunya')
      for (const file of await house.keys())
        if (file.url.includes('/world/ev-')) await house.put(file, new Response('bozuk'))
    })
    await p.cdp('Page.navigate', { url: 'about:blank' })
    await p.cdp('Page.navigate', { url })
    ok(
      await p.until(() => document.getElementById('retry')?.hidden === false),
      'bozuk kopya fark edilmedi',
    )
    await p.eval(() => document.getElementById('retry').click())
    await p.wait(200)
    ok(await p.menu(), 'bozuk kopyadan sonra açılmadı')
    note('kurulum, internetsiz açılış, güncelleme, bozuk kopya')
  } finally {
    await site.stop()
  }
  return p
}
