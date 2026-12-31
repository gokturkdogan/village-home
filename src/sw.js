// Serves the page and the house from the device, so the installed app opens at once and without a
// network. scripts/cevrimdisi.mjs fills in the names after the build and writes dist/sw.js.
const shell = __SHELL__
const world = __WORLD__
const PAGE = 'dag-evi-__VERSION__'
// src/cevrimdisi.ts puts the house in here on the first visit.
const WORLD = 'dag-evi-dunya'
const find = (path, cacheName) => caches.match(path, { cacheName, ignoreVary: true })

// A new version waits until all of it is here, the new house included. Until then the old one opens.
async function save() {
  const page = await caches.open(PAGE)
  await page.addAll(shell.map((path) => new Request(path, { cache: 'no-cache' })))
  const house = await caches.open(WORLD)
  for (const path of world) if (!(await find(path, WORLD))) await house.add(path)
}
async function clean() {
  for (const name of await caches.keys())
    if (name.startsWith('dag-evi-') && name !== PAGE && name !== WORLD) await caches.delete(name)
  const house = await caches.open(WORLD)
  for (const file of await house.keys())
    if (!world.includes(new URL(file.url).pathname)) await house.delete(file)
}
self.addEventListener('install', (e) => e.waitUntil(save()))
self.addEventListener('activate', (e) => e.waitUntil(clean()))
self.addEventListener('message', (e) => {
  if (e.data === 'renew') self.skipWaiting()
})
// Anything not on the lists goes to the network untouched, so a missing file stays a 404.
self.addEventListener('fetch', (e) => {
  const { origin, pathname } = new URL(e.request.url)
  if (e.request.method !== 'GET' || origin !== location.origin) return
  const path = pathname === '/index.html' ? '/' : pathname
  const name = shell.includes(path) ? PAGE : world.includes(path) ? WORLD : ''
  if (name) e.respondWith(find(path, name).then((kept) => kept ?? fetch(e.request)))
})
