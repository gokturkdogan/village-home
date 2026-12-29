import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { createServer } from 'vite'
import { Mesh, MeshBasicMaterial, Group } from 'three'

let vite, scene
const lock = JSON.parse(readFileSync('world.lock.json', 'utf8'))
const realFetch = globalThis.fetch
before(async () => {
  vite = await createServer({
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
    appType: 'custom',
    logLevel: 'error',
  })
  scene = await vite.ssrLoadModule('/src/scene.ts')
})
after(async () => {
  globalThis.fetch = realFetch
  await vite?.close()
})
const serve = (make) => {
  globalThis.fetch = async () => make()
  return scene.unpack(lock.grid, () => {})
}
test('Sağlam paket kaynakla aynı baytları verir', async () => {
  const raw = readFileSync('assets/' + lock.grid.source)
  const packed = gzipSync(raw)
  const size = { 'Content-Length': String(packed.length) }
  assert(Buffer.from(await serve(() => new Response(packed, { headers: size }))).equals(raw))
  // Some hosts already decode the archive in transit.
  assert(Buffer.from(await serve(() => new Response(raw))).equals(raw))
})
test('Eksik, kesilen ve bozuk indirme anlaşılır Türkçe mesaj verir', async () => {
  const raw = readFileSync('assets/' + lock.grid.source)
  const wrong = Buffer.from(raw)
  wrong[1000] ^= 1
  const cut = () =>
    new ReadableStream({
      pull(c) {
        c.error(new TypeError('network error'))
      },
    })
  const cases = [
    [() => new Response('', { status: 404 }), /^Yürüyüş verisi yüklenemedi \(HTTP 404\)/],
    [() => Promise.reject(new TypeError('Failed to fetch')), /^Yürüyüş verisi indirilemedi/],
    [() => new Response(cut()), /^Yürüyüş verisi indirilemedi/],
    [() => new Response(cut(), { headers: { 'Content-Length': '9' } }), /^Yürüyüş verisi indirilemedi/],
    [() => new Response(gzipSync(raw).subarray(0, 9000)), /^Yürüyüş verisi (bozuk|eksik) indi/],
    [() => new Response(Buffer.from([31, 139, 8, 0, 0, 0, 0, 0, 0, 3, 7, 7, 7, 7])), /bozuk indi/],
    [() => new Response('<!doctype html>'), /^Yürüyüş verisi eksik indi/],
    [() => new Response(gzipSync(wrong)), /^Yürüyüş verisi doğrulanamadı/],
  ]
  for (const [make, expected] of cases) await assert.rejects(serve(make), { message: expected })
})
test('Derinlik önceliği yalnız altlık malzemelerde, görünüm değişmeden uygulanır', () => {
  const glb = readFileSync('assets/Dag-Evi.glb')
  const json = JSON.parse(glb.toString('utf8', 20, 20 + glb.readUInt32LE(12)))
  const root = new Group()
  for (const { name } of json.materials) {
    const material = new MeshBasicMaterial({ color: 0x8899aa })
    material.name = name
    root.add(new Mesh(undefined, material))
  }
  scene.settle(root)
  const moved = root.children.filter((m) => m.material.polygonOffset).map((m) => m.material.name)
  assert.deepEqual(moved.sort(), [...scene.backing].sort())
  for (const { material } of root.children) {
    assert.equal(material.color.getHex(), 0x8899aa)
    assert(material.depthTest && material.depthWrite && !material.transparent)
  }
})
