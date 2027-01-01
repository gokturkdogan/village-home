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
test(
  'Paket inerken açılır, bozuk başlangıçta indirme beklenmeden bırakılır',
  { timeout: 5000 },
  async () => {
    const raw = readFileSync('assets/' + lock.grid.source)
    const packed = gzipSync(raw)
    const native = globalThis.DecompressionStream
    try {
      // The second round is a browser without the native stream, such as Safari 16.3.
      for (const stream of [native, undefined]) {
        globalThis.DecompressionStream = stream
        const seen = []
        // Vercel compresses the archive again in transit and sends no Content-Length.
        globalThis.fetch = async () =>
          new Response(
            new ReadableStream({
              start(c) {
                for (let i = 0; i < packed.length; i += 1000) c.enqueue(packed.subarray(i, i + 1000))
                c.close()
              },
            }),
          )
        const buf = await scene.unpack(lock.grid, (v) => seen.push(v))
        assert(Buffer.from(buf).equals(raw))
        assert.equal(buf.byteLength, lock.grid.bytes)
        assert.equal(seen.at(-1), 84)
        assert(seen.length > 10 && seen.every((v, i) => !i || v > seen[i - 1]), 'yüzde ' + seen)
        let cancelled = false
        const endless = new ReadableStream({
          start(c) {
            c.enqueue(Uint8Array.from([31, 139, 8, 0, 0, 0, 0, 0, 0, 3, ...Array(4000).fill(7)]))
          },
          cancel() {
            cancelled = true
          },
        })
        await assert.rejects(
          serve(() => new Response(endless)),
          { message: /bozuk indi/ },
        )
        assert(cancelled, 'indirme sürüyor')
      }
    } finally {
      globalThis.DecompressionStream = native
    }
  },
)
test('Derinlik önceliği yalnız altlık malzemelerde, görünüm değişmeden uygulanır', () => {
  const glb = readFileSync('assets/' + lock.model.source)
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
test('Kamera evde burnunun dibini, köyde uzaktaki evi çizer, evi ikiye bölmez', () => {
  // Indoors, in the garden, at the gate, by a wall in the village and on the road.
  for (const [x, y, want] of [
    [560, 560, 0.022],
    [271, 1400, 0.022],
    [271, 1900, 0.022],
    [-107600, -61500, 0.25],
    [-28624, -11316, 0.25],
  ])
    assert.equal(scene.nearest(x, y), want, [x, y].join())
  // Near and far land are drawn one after the other. The garden lies on one side of the cut.
  for (let far = 0; far < 20000; far += 500)
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [-0.7, 0.7],
    ]) {
      const [x, y] = [190 + dx * far, -60 + dy * far],
        { ours, split } = scene.depths(x, y),
        corners = [-1564, 1944].flatMap((a) =>
          [-1842, 1720].map((b) => Math.hypot(a - x, b - y) / 100),
        ),
        away = Math.hypot(Math.max(-1564 - x, 0, x - 1944), Math.max(-1842 - y, 0, y - 1720))
      assert(split >= 60 && split < 125, [x, y, split].join())
      if (ours) assert(Math.max(...corners) < split - 4, [x, y].join())
      else assert(away / 100 >= split, [x, y].join())
    }
})
