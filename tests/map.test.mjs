import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import jpeg from 'jpeg-js'
import { Box3, Raycaster, Vector3, PerspectiveCamera } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { Walk, stops } from '../src/world.ts'
import { ground as floors, patch, patches, stairs } from '../src/nav-patches.ts'
import { Gates } from '../src/gates.ts'
import { doors } from '../src/doors.ts'
import { SOURCE, garden } from '../scripts/avlu.mjs'
import { open } from '../scripts/ev-glb.mjs'
import { widen } from '../scripts/ev-genis.mjs'
import { GLASS } from '../scripts/ev-ebeveyn.mjs'
import { PANE, TOP } from '../scripts/ev-merdiven-cam.mjs'
import { STAIRS, lines } from '../scripts/ev-merdiven-led.mjs'
import { every, facing, pieces } from '../scripts/ev-parca.mjs'
const input = readFileSync('assets/Dag-Evi-2.glb')
const lock = JSON.parse(readFileSync('world.lock.json', 'utf8'))
test('Ev modeli, yürüyüş ağı ve dağ dokusu kilit kaydıyla aynı', () => {
  for (const rec of Object.values(lock)) {
    const data = readFileSync('assets/' + rec.source)
    assert.equal(data.length, rec.bytes)
    assert.equal(createHash('sha256').update(data).digest('hex'), rec.sha256)
  }
  assert.equal(lock.model.sha256, 'b48e2430da2dfc7c252aed0a7c471b336f62cac44ecce777917001bd0200d0fb')
  assert.equal(input.toString('ascii', 0, 4), 'glTF')
  assert.equal(input.readUInt32LE(4), 2)
  assert.equal(input.readUInt32LE(8), input.length)
  const json = JSON.parse(input.toString('utf8', 20, 20 + input.readUInt32LE(12)))
  assert.equal(json.meshes.length, 55)
  assert.equal(json.nodes.length, 56)
  assert.equal(json.materials.length, 23)
  assert.equal(json.images.length, 21)
  assert(json.images.every((i) => i.bufferView != null && !i.uri))
  assert(json.buffers.every((b) => !b.uri))
  assert.equal(json.cameras.length, 1)
  assert.equal(json.animations.length, 1)
  assert(json.materials.every((m) => m.extensions.KHR_materials_unlit))
})
test('Ebeveyn bölümü: hafif koyu cam duvar, televizyonsuz oda, kabinsiz küvetli banyo', () => {
  const { nodes } = open(input),
    parts = (name) => nodes.find((n) => n.name === name).parts,
    size = (part) =>
      [0, 1, 2].map((k) => {
        const all = Array.from({ length: part.p.length / 3 }, (_, v) => part.p[v * 3 + k])
        return [all.reduce((a, b) => Math.min(a, b)), all.reduce((a, b) => Math.max(a, b))]
      })
  const glass = parts('Ebeveyn odasının camı').get('Cam'),
    [x, , z] = size(glass)
  // From wall to wall and from the floor to the ceiling.
  assert(x[0] < 280 && x[1] > 1081 && z[0] < 309 && z[1] > 585, [x, z].join())
  // Each sheet lets through what its strength leaves, 13 % of it at most is held back.
  const sheets = new Set(
    Array.from({ length: glass.p.length / 3 }, (_, v) => glass.p[v * 3 + 1].toFixed(1)),
  )
  const through = (1 - (0.13 * glass.c[3]) / 255) ** sheets.size
  assert(through > 0.65 && through < 0.85, 'camın geçirgenliği ' + through)
  assert(glass.c[0] < 30 && glass.c[1] < 30 && glass.c[2] < 30)
  for (const name of ['Ebeveyn odası', 'Ebeveyn giyinme odası', 'Ebeveyn banyosu'])
    for (const screen of ['Ekran', 'Monitör', 'Yardımcı ekran'])
      assert(!parts(name).has(screen), name + ' ' + screen)
  // The bed ends at the wall opposite the glass.
  const linen = size(parts('Ebeveyn odası').get('Keten'))
  assert(linen[1][1] > 370 && linen[1][1] < 384, linen.join())
  // No pane in the bath stands higher than the things on the tub.
  const water = size(parts('Ebeveyn banyosu').get('Cam'))
  assert(water[2][1] < 390, 'banyoda yüksek cam ' + water)
  assert(water[0][0] > 842 && water[0][1] < 1018 && water[0][1] - water[0][0] > 150, 'küvet ' + water)
})
test('Çocuk odası: boş köşede oyuncu bilgisayarı, ebeveyn odasında teleskop yok', () => {
  const { nodes } = open(input),
    // Corners of a room inside a box, given as [x0, x1, y0, y1, z0, z1].
    inside = (name, material, [x0, x1, y0, y1, z0, z1]) => {
      const { p } = nodes.find((n) => n.name === name).parts.get(material)
      let count = 0
      for (let k = 0; k < p.length; k += 3)
        if (p[k] > x0 && p[k] < x1 && p[k + 1] > y0 && p[k + 1] < y1 && p[k + 2] > z0 && p[k + 2] < z1)
          count++
      return count
    }
  // The game on the screen, the computer beside it and the chair in front of the desk.
  const corner = [-87, 126, 222, 383]
  assert(inside('Çocuk odası', 'Perde', [-72, -66, 270, 350, 385, 440]) > 50, 'oyun ekranı')
  assert(inside('Çocuk odası', 'Renk', [-80, -30, 236, 260, 380, 424]) > 200, 'kasa')
  assert(inside('Çocuk odası', 'Döşemelik', [...corner, 350, 440]) > 500, 'oyuncu koltuğu')
  assert.equal(inside('Çocuk odası', 'Perde', [-87, 262, -86, 222, 306, 590]), 0)
  // The floor by the glass where the telescope stood is free.
  for (const material of nodes.find((n) => n.name === 'Ebeveyn odası').parts.keys())
    assert.equal(inside('Ebeveyn odası', material, [672, 740, -52, 16, 312, 560]), 0, material)
})
test('Model özgün GLB dosyasından üretilir, bahçedeki her şey eve eski uzaklığında durur', () => {
  // garden() also refuses an original whose own SHA-256 differs.
  const source = readFileSync(SOURCE),
    yard = garden(source)
  assert(widen(yard).equals(input), 'npm run model çıktısı kayıtlı modelden farklı')
  const json = (glb) => JSON.parse(glb.toString('utf8', 20, 20 + glb.readUInt32LE(12))),
    [old, now] = [json(source), json(input)]
  assert.deepEqual([now.materials, now.textures], [old.materials, old.textures])
  const pictures = (glb, { images, bufferViews }) => {
    const bin = 28 + glb.readUInt32LE(12)
    return images.map(({ name, bufferView }) => {
      const { byteOffset = 0, byteLength } = bufferViews[bufferView],
        bytes = glb.subarray(bin + byteOffset, bin + byteOffset + byteLength)
      return name + ' ' + createHash('sha256').update(bytes).digest('hex')
    })
  }
  assert.deepEqual(pictures(input, now), pictures(source, old))
  const box = (glb) => {
    const all = new Map()
    for (const { name, parts, origin = [0, 0, 0] } of open(glb).nodes) {
      const low = [1e9, 1e9, 1e9],
        high = [-1e9, -1e9, -1e9]
      for (const { p } of parts.values())
        for (let k = 0; k < p.length; k++) {
          low[k % 3] = Math.min(low[k % 3], p[k] + origin[k % 3])
          high[k % 3] = Math.max(high[k % 3], p[k] + origin[k % 3])
        }
      all.set(name, [low, high])
    }
    return all
  }
  const [before, after] = [box(yard), box(input)],
    // Free ground between a thing and the outer walls of the house.
    gap = ([low, high], [x0, x1, y0, y1]) => [
      Math.max(x0 - high[0], low[0] - x1, 0),
      Math.max(y0 - high[1], low[1] - y1, 0),
    ]
  for (const name of [
    'Serender',
    'Sauna',
    'Sauna eşyaları',
    'Sıcak havuz',
    'Sıcak havuz eşyaları',
    'Odun kırma yeri',
    'Ateş çukuru',
    'Ateş çukuru eşyaları',
    'Çardak',
    'Çardak eşyaları',
    'Mısır ve fasulye, ön',
    'Garaj düzeni',
    'BMW 218i Gran Coupe',
    'garaj-kepenk',
    'kapi-sauna',
  ]) {
    const [a, b] = [before.get(name), after.get(name)]
    for (let k = 0; k < 3; k++)
      assert(Math.abs(a[1][k] - a[0][k] - b[1][k] + b[0][k]) < 0.05, name + ' boyu değişti')
    const [was, is] = [gap(a, [0, 1000, 0, 850]), gap(b, [-100, 1100, -100, 950])]
    was.forEach((v, k) => assert(Math.abs(v - is[k]) < 0.05, [name, 'uzaklığı', was, is].join(' ')))
  }
})
test('Merdivenlerin yanında tablo yok, lambalar yerinde, üst katlardan vestiyere parça sarkmıyor', () => {
  const { nodes } = open(input),
    beside = ({ x: [a, b], z, top }, { mid }) =>
      mid[0] > a && mid[0] < b && mid[1] > 614 && mid[1] < 940 && mid[2] > z && mid[2] < top
  for (const { name, parts } of nodes)
    if (parts.has('Manzara'))
      for (const q of pieces(parts.get('Manzara')))
        assert(!STAIRS.some((s) => beside(s, q)), [name, 'tablosu', q.mid].join(' '))
  const all = nodes
    .filter(({ name }) => /^(Çatı|Üst kat)/.test(name))
    .flatMap(({ parts }) =>
      [...parts].flatMap(([material, part]) => pieces(part).map((q) => [material, q])),
    )
  // The lamp on the wall over each landing: its body, its holder and the two lights.
  for (const { x, z } of STAIRS)
    assert.equal(
      all.filter(
        ([
          material,
          {
            mid: [a, b, c],
          },
        ]) => material === 'Renk' && a > x[1] - 17 && a < x[1] && b > 895 && c > z + 215 && c < z + 275,
      ).length,
      4,
    )
  for (const [material, { low, high }] of all)
    assert(
      low[2] > 280 || high[0] < -82 || low[0] > 446 || high[1] < 627 || low[1] > 936,
      [material, low, high].join(' '),
    )
})
// Whatever is not glass and reaches into a box of [low, high] per axis.
const reaching = (nodes, box) =>
  nodes.flatMap(({ name, parts, origin = [0, 0, 0] }) =>
    [...parts].flatMap(([material, { p, i }]) => {
      if (material === 'Cam') return []
      const found = []
      for (let t = 0; t < i.length; t += 3)
        if (
          box.every(([low, high], k) => {
            const v = [0, 1, 2].map((q) => p[i[t + q] * 3 + k] + origin[k])
            return Math.max(...v) > low && Math.min(...v) < high
          })
        )
          found.push([name, material, t])
      return found
    }),
  )
for (const [name, title, { x, z }, landing, ceiling] of [
  ['Merdiven penceresi', 'Merdivenin camı', PANE, 153, 590],
  // Where the sloping roof meets the wall.
  ['Çatı merdiveni penceresi', 'Çatı merdiveninin camı', TOP, 459, 726],
])
  test(title + ' sahanlıktan tavana kadar tek parçadır, önünden çıta veya duvar geçmez', () => {
    const { nodes } = open(input),
      window = nodes.find((node) => node.name === name),
      glass = window.parts.get('Cam')
    // Four faces of one double glazed sheet, and each of them spans the whole frame.
    const sheets = pieces(glass)
    assert.equal(sheets.length, 4)
    for (const { low, high } of sheets) {
      assert(low[0] - x[0] < 5 && x[1] - high[0] < 5, 'cam eni ' + [low, high])
      assert(low[2] < landing + 20 && high[2] > ceiling - 30, 'cam boyu ' + [low, high])
    }
    // Smoked, but still clear enough to look through.
    const through = sheets.reduce(
      (k, { tris }) => k * (1 - (0.13 * glass.c[glass.i[tris[0]] * 4 + 3]) / 255),
      1,
    )
    assert(through > 0.55 && through < 0.8, 'cam geçirgenliği ' + through)
    assert.deepEqual(
      reaching(nodes, [
        [x[0] + 5, x[1] - 5],
        [930, 966],
        [z[0] + 5, z[1] - 5],
      ]),
      [],
    )
  })
test('Çatı merdiveninin camı alttakiyle aynı ende ve aynı latalar arasındadır, eski pencereden iz yok', () => {
  assert.deepEqual(
    TOP.x.map((v) => v + 215),
    PANE.x,
  )
  assert.equal(TOP.z[0] - 459, PANE.z[0] - 153)
  const { nodes } = open(input),
    upper = nodes.find(({ name }) => name === 'Üst kat | Yapı').parts,
    inOld = ({ low, high }) =>
      low[0] > 290 && high[0] < 400 && low[1] > 930 && high[1] < 956 && low[2] > 350 && high[2] < 530
  assert.equal(pieces(upper.get('Renk')).filter(inOld).length, 0)
  // As many slats start below the pane as beside the lower one, evenly spaced from edge to edge.
  const slats = pieces(upper.get('Meşe')).filter(
    ({ low, high }) => low[1] > 956.5 && low[0] > 255 && high[0] < 430 && low[2] < 270,
  )
  assert.equal(slats.length, 33)
  for (const { high } of slats.filter(({ mid }) => mid[0] > TOP.x[0] && mid[0] < TOP.x[1]))
    assert(Math.abs(high[2] - TOP.z[0]) < 0.1)
})
test('Evin iki merdiveninde her basamağın ön kenarının altında görünen bir LED çizgisi var', () => {
  const { nodes } = open(input)
  assert.equal(lines.length, 36)
  for (const { name, z } of STAIRS) {
    const { parts } = nodes.find((node) => node.name === name),
      oak = parts.get('Meşe'),
      // Undersides of the front edges.
      under = every(oak)
        .map((t) => ({ ...facing(oak, t), t }))
        .filter(({ n }) => n[2] < -0.98)
        .map(({ t }) => [0, 1, 2].map((k) => oak.p.slice(oak.i[t + k] * 3, oak.i[t + k] * 3 + 3))),
      strips = pieces(parts.get('Renk')).filter(
        ({ low, high }) => high[0] - low[0] > 90 && high[0] - low[0] < 92 && high[2] - low[2] < 2.5,
      ),
      mine = lines.filter(({ low }) => low >= z && low < z + 306)
    assert.equal(strips.length, 18)
    for (const { x, y, way, low } of mine) {
      const found = strips.filter(
        ({ low: a, high: b }) =>
          Math.abs(a[0] - x[0]) < 0.2 &&
          Math.abs(b[0] - x[1]) < 0.2 &&
          // It stands out from the riser, on the side one climbs from.
          (way < 0 ? y - a[1] : b[1] - y) > 0.2 &&
          Math.abs(way < 0 ? y - a[1] : b[1] - y) < 1 &&
          a[2] > low &&
          b[2] < low + 17,
      )
      assert.equal(found.length, 1, 'LED ' + [name, y, low])
      // The edge of the step reaches over it.
      const [{ low: a, high: b }] = found
      assert(
        under.some(
          (q) =>
            Math.abs(q[0][2] - b[2]) < 0.5 &&
            q.some((v) => (way < 0 ? v[1] < a[1] : v[1] > b[1])) &&
            q.some((v) => v[0] > a[0] - 3 && v[0] < b[0] + 3),
        ),
        'basamak kenarı ' + [name, y, low],
      )
    }
  }
})
test('Misafir WC duşsuzdur, penceresinin önü açıktır', () => {
  const { nodes } = open(input)
  // The mirror once hung in front of the window. The blind ends above this box.
  assert.deepEqual(
    reaching(nodes, [
      [914, 1011],
      [860, 940],
      [160, 200],
    ]).filter(([name]) => name !== 'Zemin | Yapı ve merdiven'),
    [],
  )
  // Between door, counter and toilet the floor is free. The lowered ceiling lies on 274.
  assert.deepEqual(
    reaching(nodes, [
      [925, 1015],
      [740, 860],
      [4, 270],
    ]),
    [],
  )
})
test('Three.js geometriyi, renkleri ve 21 JPEG dokuyu okuyabiliyor', async (t) => {
  // Node has no DOM. Use a real JPEG decoder only for the ImageBitmap boundary.
  const oldSelf = globalThis.self,
    oldBitmap = globalThis.createImageBitmap
  t.after(() => {
    globalThis.self = oldSelf
    globalThis.createImageBitmap = oldBitmap
  })
  globalThis.self = globalThis
  let count = 0
  globalThis.createImageBitmap = async (blob) => {
    const image = jpeg.decode(new Uint8Array(await blob.arrayBuffer()), {
      useTArray: true,
      tolerantDecoding: false,
    })
    assert(image.width > 64 && image.height > 64)
    count++
    return image
  }
  const gltf = await new GLTFLoader().parseAsync(new Uint8Array(input).buffer, '')
  assert.equal(gltf.animations[0].duration, 195)
  assert.equal(count, 21)
  let primitives = 0,
    triangles = 0,
    mapCount = 0
  gltf.scene.updateMatrixWorld(true)
  gltf.scene.traverse((m) => {
    if (!m.isMesh) return
    assert(m.isMesh)
    primitives++
    assert(m.material.isMeshBasicMaterial)
    assert(m.geometry.attributes.color.normalized)
    assert(m.geometry.attributes.uv)
    if (m.material.map?.image?.width) mapCount++
    triangles += m.geometry.index.count / 3
  })
  assert(mapCount > 20)
  assert.equal(primitives, 235)
  assert.equal(triangles, 2059951)
  const w = new Walk(patch(new Int16Array(readFileSync('assets/walk.bin').buffer)))
  const ray = new Raycaster(),
    cam = new PerspectiveCamera(61, 16 / 9, 0.022, 135)
  for (const [i, stop] of stops.entries()) {
    w.goto(i)
    cam.position.set((w.x - 470) / 100, w.eye / 100, (w.y - 425) / 100)
    cam.rotation.set(w.pitch, -w.yaw, 0, 'YXZ')
    cam.updateMatrixWorld()
    ray.set(cam.position, new Vector3(0, -1, 0))
    const ground = ray.intersectObject(gltf.scene, true)[0]
    assert(
      ground && ground.distance > 0.55 && ground.distance <= 1.62,
      stop[0] + ' zemini ' + ground?.distance,
    )
    ray.set(cam.position, cam.getWorldDirection(new Vector3()))
    const hit = ray.intersectObject(gltf.scene, true)[0]
    assert(!hit || hit.distance > 0.26, stop[0] + ' bakışı bir nesnede ' + hit?.distance)
  }
  // The leaves turn with src/gates.ts and are measured on their own.
  const gates = new Gates().all,
    [entry, drive, shutter, sauna, hot] = gates.slice(doors.length)
  for (const leaf of [...entry.leaves, ...drive.leaves]) {
    const mesh = gltf.scene.getObjectByName(leaf.node)
    assert.deepEqual(
      [mesh.position.x * 100 + 470, mesh.position.z * 100 + 425].map(Math.round),
      [leaf.x, 1720],
      leaf.node,
    )
    const box = new Box3().setFromObject(mesh),
      far = leaf.way > 0 ? box.max.x : box.min.x
    assert(Math.abs(far * 100 + 470 - leaf.x - leaf.way * leaf.length) < 0.5, leaf.node + ' boyu')
    mesh.removeFromParent()
  }
  for (const { line, turned, leaves } of [sauna, hot]) {
    const [leaf] = leaves,
      mesh = gltf.scene.getObjectByName(leaf.node),
      at = [mesh.position.x * 100 + 470, mesh.position.z * 100 + 425].map(Math.round)
    assert.deepEqual(turned ? at.reverse() : at, [leaf.x, line], leaf.node)
    const { min, max } = new Box3().setFromObject(mesh),
      far = turned
        ? (leaf.way > 0 ? max.z : min.z) * 100 + 425
        : (leaf.way > 0 ? max.x : min.x) * 100 + 470
    // A hand's gap to the frame is part of the length.
    assert(Math.abs(far - leaf.x - leaf.way * leaf.length) < 1.5, leaf.node + ' boyu')
    // Neither the sill nor the floor is touched while the door turns.
    assert(min.y > -0.33 && max.y > 1.5, leaf.node + ' yüksekliği ' + [min.y, max.y])
    mesh.removeFromParent()
  }
  // The doors of the house fill their openings, stand on the floor and hang between the two faces
  // of their wall.
  for (const { line, turned, leaves, name } of gates.slice(0, doors.length))
    for (const leaf of leaves) {
      const mesh = gltf.scene.getObjectByName(leaf.node),
        { min, max } = new Box3().setFromObject(mesh),
        plan = [min.x * 100 + 470, max.x * 100 + 470, min.z * 100 + 425, max.z * 100 + 425],
        [a, b, c, d] = turned ? [...plan.slice(2), ...plan.slice(0, 2)] : plan,
        ends = [leaf.x, leaf.x + leaf.way * leaf.length].sort((v, w) => v - w)
      assert(
        a - ends[0] > -1.5 && a - ends[0] < 2 && ends[1] - b > -1.5 && ends[1] - b < 2,
        name + ' eni',
      )
      assert(c < line && d > line && d - c < 22, name + ' kalınlığı ' + [c, d])
      assert(min.y > 0 && min.y < 0.03 && max.y > 2.2 && max.y < 2.45, name + ' boyu ' + [min.y, max.y])
      mesh.removeFromParent()
    }
  // The shutter closes the whole opening, and fully up it leaves room to walk below.
  const curtain = gltf.scene.getObjectByName(shutter.nodes[0]),
    hung = new Box3().setFromObject(curtain)
  assert.deepEqual(
    [hung.min.x, hung.max.x, hung.min.y].map((v, k) => Math.round(v * 100 + (k < 2 ? 470 : 0))),
    [shutter.from - 2, shutter.to + 2, -44],
  )
  assert(hung.max.y > 2.06, 'kepenk kutuya ulaşmıyor')
  assert.equal(Math.round(curtain.position.z * 100 + 425), shutter.line)
  assert(hung.min.y * 100 + shutter.clear > -44 + 180, 'kepenk altı boyu')
  curtain.removeFromParent()
  // No window is left in the garage. Every look outward ends on a wall.
  for (const [x, y] of [
    [-640, 350],
    [-640, 480],
    [-640, 630],
    [-340, 300],
    [-340, 800],
    [-230, 880],
  ])
    for (const [dx, dy] of [[-1, 0], [0, -1], ...(x > -290 ? [[0, 1]] : [])])
      for (const z of [30, 110, 190]) {
        ray.set(
          new Vector3((x - 470) / 100, z / 100, (y - 425) / 100),
          new Vector3(dx, 0, dy).normalize(),
        )
        const wall = ray.intersectObject(gltf.scene, true)[0]
        assert(wall, 'garaj duvarı ' + [x, y, dx, dy, z])
        const [wx, wy] = [wall.point.x * 100 + 470, wall.point.z * 100 + 425]
        assert(wx > -716 && wy > 152 && wy < 956, 'garajda açıklık ' + [x, y, dx, dy, z])
      }
  // Nothing taller than a split log may stand on walkable ground.
  const solid = new Vector3()
  for (const [name, high = Infinity, low = -0.33, level = -49] of [
    ['Bahçe eşyaları'],
    ['Bahçe duvarı ve yollar'],
    ['Duvar lambaları'],
    // The store room is overhead and leaves may lean over the paths. Stems may not.
    ['Serender', 1.15],
    ['Mısır ve fasulye, ön', -0.2],
    ['Mısır ve fasulye, arka', -0.2],
    ['Salatalık ve domates', -0.2],
    ['Salatalık, biber ve lahana', -0.2],
    ['Garaj düzeni', 1.3],
    ['BMW 218i Gran Coupe', 1.3],
    // The floor of the sauna lies at -0.33.
    ['Sauna', 1.3, -0.28],
    ['Sauna eşyaları', 1.3, -0.28],
    ['Odun kırma yeri'],
    // Its steps are meant to be walked on and are measured below.
    ['Sıcak havuz', 1.5],
    ['Sıcak havuz eşyaları', 1.5],
    ['Ateş çukuru'],
    ['Ateş çukuru eşyaları'],
    // The floor of the pavilion lies at -0.31.
    ['Çardak', 1.5, -0.26],
    ['Çardak eşyaları', 1.5, -0.26],
    // The furniture of the ground floor. Rugs, mats and what hangs above the head do not count.
    ['Mutfak ve yemek alanı', 1.6, 0.25, 0],
    ['Salon', 1.6, 0.25, 0],
    ['Giriş holü ve misafir WC', 1.6, 0.25, 0],
    // And that of the rooms on the garden side of the first floor.
    ['Çocuk odası', 4.66, 3.31, 306],
    ['Ebeveyn odası', 4.66, 3.31, 306],
    ['Ebeveyn giyinme odası', 4.66, 3.31, 306],
    ['Ebeveyn banyosu', 4.66, 3.31, 306],
  ]) {
    const root = gltf.scene.children.find((o) => o.userData.name === name)
    let points = 0
    root.traverse((m) => {
      if (!m.isMesh) return
      const at = m.geometry.attributes.position
      for (let i = 0; i < at.count; i++) {
        solid.fromBufferAttribute(at, i)
        if (solid.y < low || solid.y > high) continue
        points++
        const [x, y] = [solid.x * 100 + 470, solid.z * 100 + 425]
        if (y > stairs.at[1] && Math.hypot(x - stairs.at[0], y - stairs.at[1]) < 214) continue
        assert.equal(w.ground(x, y, level), -2000, name + ' yürünen yerde ' + [x, y, solid.y * 100])
      }
    })
    assert(points > 500, name)
  }
  // The parents look out through one wall of glass, and nothing opaque stands behind it but its two
  // slim posts.
  for (let x = 352; x <= 1010; x += 14)
    for (const z of [312, 380, 460, 540, 580]) {
      if (GLASS.posts.some((at) => Math.abs(x - at) < 3)) continue
      ray.set(new Vector3((x - 470) / 100, z / 100, (-86 - 425) / 100), new Vector3(0, 0, -1))
      const hits = ray.intersectObject(gltf.scene, true),
        solid = hits.find((h) => h.object.material.name !== 'Cam')
      assert(!solid || solid.distance > 1.5, 'camın önü kapalı ' + [x, z, solid?.distance])
      const sheets = hits.filter((h) => h.distance < 0.2).length
      assert(sheets >= 1, 'cam yok ' + [x, z])
    }
  // From the pillows the view is free up to the mountains.
  for (const x of [500, 548, 596]) {
    ray.set(new Vector3((x - 470) / 100, 4.25, (322 - 425) / 100), new Vector3(0, 0.03, -1).normalize())
    const hit = ray.intersectObject(gltf.scene, true).find((h) => h.object.material.name !== 'Cam')
    assert(!hit || hit.distance > 6, 'yataktan manzara kapalı ' + [x, hit?.distance])
  }
  // The steps of the hot tub: the treads of the model and those of the walk grid, up to its rim.
  stairs.z.forEach((z, k) => {
    for (const a of [-0.38, 0, 0.38])
      for (const r of [stairs.r[k] + 5, stairs.r[k + 1] - 5]) {
        const [x, y] = [stairs.at[0] + r * Math.sin(a), stairs.at[1] + r * Math.cos(a)]
        ray.set(new Vector3((x - 470) / 100, 1.5, (y - 425) / 100), new Vector3(0, -1, 0))
        const tread = 150 - ray.intersectObject(gltf.scene, true)[0].distance * 100
        assert(Math.abs(tread - z) < 1.5, 'basamak ' + [k, a, r, tread])
        assert.equal(w.ground(x, y, z), z, 'basamak zemini ' + [k, a, r])
      }
  })
  // Between the sauna and the garden wall behind it there is room for one person.
  for (const y of [-1660, -1500, -1300, -1100, -960]) {
    const gap = [-1, 1].reduce((sum, way) => {
      ray.set(new Vector3((-1507 - 470) / 100, 0, (y - 425) / 100), new Vector3(way, 0, 0))
      return sum + ray.intersectObject(gltf.scene, true)[0].distance * 100
    }, 0)
    assert(gap > 75 && gap < 95, 'sauna arkası ' + [y, gap])
  }
  // Every opened area needs a real floor at its height and standing headroom.
  for (const { name, x, y, z } of [...floors, ...patches])
    for (const px of [x[0], (x[0] + x[1]) / 2, x[1]])
      for (const py of [y[0], (y[0] + y[1]) / 2, y[1]]) {
        // Something added later may stand here. Then the ground is closed again.
        const level = w.ground(px, py, z)
        if (level === -2000) continue
        const from = new Vector3((px - 470) / 100, (level + 100) / 100, (py - 425) / 100)
        ray.set(from, new Vector3(0, -1, 0))
        const floor = ray.intersectObject(gltf.scene, true)[0]
        const height = level + 100 - floor?.distance * 100
        assert(
          [z, level].some((h) => Math.abs(h - height) < 3),
          name + ' zemini ' + [px, py, height],
        )
        ray.set(from, new Vector3(0, 1, 0))
        const above = ray.intersectObject(gltf.scene, true)[0]
        assert(!above || above.distance > 0.8, name + ' tavanı ' + [px, py, above?.distance])
      }
})
