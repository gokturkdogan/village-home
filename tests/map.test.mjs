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
import { NET, inLawn, land, meadow } from '../src/cevre.ts'
import { houses, outline, paved, rails, trees, turned, wholeOf } from '../src/koy.ts'
import { doors } from '../src/doors.ts'
import { SOURCE, garden } from '../scripts/avlu.mjs'
import { open } from '../scripts/ev-glb.mjs'
import { widen } from '../scripts/ev-genis.mjs'
import { Shadows } from '../scripts/avlu-isik.mjs'
import { tiles } from '../scripts/ev-cati-olcu.mjs'
import { GLASS } from '../scripts/ev-ebeveyn.mjs'
import { PANE, TOP } from '../scripts/ev-merdiven-cam.mjs'
import { STAIRS, lines } from '../scripts/ev-merdiven-led.mjs'
import { X as RUNNER_X, Y as RUNNER_Y } from '../scripts/ev-yolluk.mjs'
import { every, facing, pieces } from '../scripts/ev-parca.mjs'
const input = readFileSync('assets/Dag-Evi-2.glb')
const lock = JSON.parse(readFileSync('world.lock.json', 'utf8'))
test('Ev modeli, yürüyüş ağı ve dağ dokusu kilit kaydıyla aynı', () => {
  for (const rec of Object.values(lock)) {
    const data = readFileSync('assets/' + rec.source)
    assert.equal(data.length, rec.bytes)
    assert.equal(createHash('sha256').update(data).digest('hex'), rec.sha256)
  }
  assert.equal(lock.model.sha256, '14089d1572e68658a92dab40671c78c024206af03508eed9057885328ce6b386')
  assert.equal(input.toString('ascii', 0, 4), 'glTF')
  assert.equal(input.readUInt32LE(4), 2)
  assert.equal(input.readUInt32LE(8), input.length)
  const json = JSON.parse(input.toString('utf8', 20, 20 + input.readUInt32LE(12)))
  assert.equal(json.meshes.length, 132)
  assert.equal(json.nodes.length, 133)
  assert.equal(json.materials.length, 28)
  assert.equal(json.images.length, 25)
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
  // The village adds its own materials and pictures behind the old ones.
  // The meadow shows the picture of the lawn, mirrored.
  const own = ['Çayır', 'Asfalt', 'Çakıl', 'Yaprak', 'Ağaç'],
    count = old.materials.length
  assert.deepEqual(
    now.materials.slice(count).map(({ name }) => name),
    own,
  )
  assert.deepEqual(
    [now.materials.slice(0, count), now.textures.slice(0, old.textures.length)],
    [old.materials, old.textures],
  )
  const pictures = (glb, { images, bufferViews }) => {
    const bin = 28 + glb.readUInt32LE(12)
    return images.map(({ name, bufferView }) => {
      const { byteOffset = 0, byteLength } = bufferViews[bufferView],
        bytes = glb.subarray(bin + byteOffset, bin + byteOffset + byteLength)
      return name + ' ' + createHash('sha256').update(bytes).digest('hex')
    })
  }
  assert.deepEqual(pictures(input, now).slice(0, -4), pictures(source, old))
  const box = (glb) => {
    const all = new Map()
    for (const { name, parts, origin = [0, 0, 0] } of open(glb).nodes) {
      const low = [1e9, 1e9, 1e9],
        high = [-1e9, -1e9, -1e9]
      for (const [material, { p }] of parts) {
        // The cladding takes the place of the outer plaster of the garage.
        if (name === 'Garaj düzeni' && material === 'Sıva') continue
        for (let k = 0; k < p.length; k++) {
          low[k % 3] = Math.min(low[k % 3], p[k] + origin[k % 3])
          high[k % 3] = Math.max(high[k % 3], p[k] + origin[k % 3])
        }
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
test('Ön odunluk uzadı: yarılmış ve yuvarlak odunlar duvarların ve çatının içinde, birbirine oturur', () => {
  const { nodes } = open(input),
    part = nodes.find(({ name }) => name === 'Bahçe odunları').parts.get('Meşe'),
    // A crack or the dark sheet behind the pile has only a few triangles.
    logs = pieces(part).filter(({ tris, high }) => tris.length > 60 && high[0] < 1812)
  assert(logs.length > 220, 'odun sayısı ' + logs.length)
  for (const { low, high } of logs)
    assert(
      low[1] > 781 && high[1] < 1165 && low[2] > -39 && high[2] < 136 && low[0] > 1748,
      'odun taşıyor ' + [low, high].map((v) => v.map(Math.round)).join(' | '),
    )
  // No two are alike, and few look straight like the old round ones.
  const sizes = new Set(
    logs.map(({ low, high }) => [1, 2].map((k) => (high[k] - low[k]).toFixed(1)).join()),
  )
  assert(sizes.size > logs.length * 0.95, 'aynı boyda odunlar ' + sizes.size)
  // The pile fills the hut from wall to wall and up to the shade of the roof.
  for (let y = 790; y < 1160; y += 10)
    assert(
      logs.some(({ low, high }) => low[1] <= y && high[1] >= y && high[2] > 100),
      'istifte boşluk ' + y,
    )
  // Of the old hut nothing but its walls, floor and roof is left, and it reaches along the wall.
  const front = nodes.find(({ name }) => name.startsWith('Cephe')).parts,
    hut = pieces(front.get('Meşe')).filter(
      ({ low, high }) => low[0] > 1700 && high[0] < 1940 && low[1] > 725 && high[1] < 1210,
    )
  assert.equal(hut.length, 7)
  assert(Math.max(...hut.map(({ high }) => high[1])) > 1190)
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
  ['Merdiven penceresi', 'Merdivenin camı sahanlıktan tavana', PANE, 153, 590],
  // The soffit of the roof.
  ['Çatı merdiveni penceresi', 'Çatı merdiveninin camı sahanlıktan saçağa', TOP, 459, 592],
])
  test(title + ' kadar tek parçadır, önünden çıta veya duvar geçmez', () => {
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
    tops = ['Merdiven penceresi', 'Çatı merdiveni penceresi'].map((name) =>
      Math.max(
        ...pieces(nodes.find((n) => n.name === name).parts.get('Cam')).map(({ high }) => high[2]),
      ),
    )
  // Seen from the garden both windows end on one line.
  assert.equal(PANE.z[1], TOP.z[1])
  assert(Math.abs(tops[0] - tops[1]) < 0.01, 'cam üstleri ' + tops)
  const upper = nodes.find(({ name }) => name === 'Üst kat | Yapı').parts,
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
test('Çatı kırmadır, yalnız iki odanın yanında güvercinlik vardır, merdivenin başı çıkıntısızdır', () => {
  const { nodes } = open(input),
    roof = nodes.find(({ name }) => name === 'Çatı | Kiremit ve güvercinlikler').parts,
    reach = (k, from) => {
      const { p } = roof.get('Kiremit')
      let [low, high] = [1e9, -1e9]
      for (let v = 0; v < p.length; v += 3)
        if (p[v + 2] > from) {
          low = Math.min(low, p[v + k])
          high = Math.max(high, p[v + k])
        }
      return [low, high]
    }
  // The tiles reach over the walls on every side. Above the dormers, which end at 852, all four
  // slopes run together: the long ones at 0.7, the short ones at 0.9.
  const [x, y] = [0, 1].map((k) => reach(k, 0))
  assert(x[0] < -125 && x[1] > 1125 && y[0] < -135 && y[1] > 985, 'saçaklar ' + [x, y])
  for (const [k, low, high, steep] of [
    [0, -100, 1100, 0.9],
    [1, -100, 950, 0.7],
  ])
    for (const z of [870, 920, 970]) {
      const inward = (z - 640) / steep,
        now = reach(k, z)
      assert(Math.abs(now[0] - low - inward) < 25, 'eğim ' + [k, z, now])
      assert(Math.abs(high - inward - now[1]) < 25, 'eğim ' + [k, z, now])
    }
  // A window over the study and one over the cinema. Front and rear are plain slopes: nothing but
  // the tiles and their caps lies on them.
  const windows = new Set(
    pieces(roof.get('Cam')).map(({ mid }) =>
      [mid[0], mid[1]].map((v) => Math.round(v / 20) * 20).join(),
    ),
  )
  assert.deepEqual([...windows].sort(), ['-40,420', '1040,420'])
  for (const name of ['Kiremit', 'Meşe', 'Cam']) {
    const { p } = roof.get(name)
    for (let v = 0; v < p.length; v += 3) {
      const [x, y, z] = p.slice(v, v + 3)
      if (y > 280 && y < 570) continue
      assert(z < tiles(x, y) + 20, name + ' çatının üstünde ' + [x, y, z].map(Math.round))
    }
  }
  // On the way from the last step to both doors nothing stands out of the walls.
  for (const box of [
    [
      [360, 590],
      [398, 540],
      [616, 845],
    ],
    [
      [360, 440],
      [540, 612],
      [616, 845],
    ],
  ])
    assert.deepEqual(reaching(nodes, box), [], 'sahanlık ' + box)
})
test('Çalışma odası: üç büyük ekran, büyük kasa, tuz lambası ve duvardan duvara bar var, kitaplık, plaklar ve gitar yok', () => {
  const room = open(input).nodes.find(({ name }) => name === 'Çatı | Yazılım çalışma odası'),
    { parts } = room,
    shine = pieces(parts.get('Renk')),
    count = ([x0, x1, y0, y1, z0, z1]) =>
      shine.filter(
        ({ mid: [x, y, z] }) => x > x0 && x < x1 && y > y0 && y < y1 && z > 612 + z0 && z < 612 + z1,
      ).length
  // Letters are pieces of their own: some hundred on every screen.
  for (const [name, box, least] of [
    ['sol ekran', [55, 124, 172, 208, 87, 129], 300],
    ['orta ekran', [124, 196, 174, 177, 87, 129], 900],
    ['sağ ekran', [196, 265, 172, 208, 87, 129], 200],
    ['klavye', [144, 179, 200, 219, 74, 78], 150],
    ['kasa', [293, 325, 155, 217, 74, 141], 300],
    // Labels of the bottles, one row on each shelf.
    ['alt raf', [18, 232, 680, 694, 111, 141], 120],
    ['üst raf', [18, 232, 680, 694, 147, 178], 160],
  ])
    assert(count(box) > least, [name, count(box)].join(' '))
  // The view of the mountains on the right screen. The laptop showed a second one.
  const views = pieces(parts.get('Ekran'))
  assert.equal(views.length, 1)
  assert(views[0].high[2] - views[0].low[2] > 28, 'ekran büyümedi')
  // Where the shelves stood the corner is empty from the wall to the chair, and so is the wall over
  // the rack where the print hung.
  for (const box of [
    [
      [270, 328],
      [236, 426],
      [616, 850],
    ],
    [
      [262, 328],
      [570, 599],
      [742, 850],
    ],
    // The bar is a cupboard and two shelves: nothing stands before it or on it. Records, speakers
    // and the guitar are gone.
    [
      [22, 230],
      [560, 654],
      [616, 700],
    ],
    [
      [22, 230],
      [664, 698],
      [694, 700],
    ],
  ])
    assert.deepEqual(reaching([room], box), [], 'boş kalacak yer ' + box)
  // Cupboard and lower shelf reach from wall to wall.
  const oak = pieces(parts.get('Meşe')).filter(({ low }) => low[1] > 655)
  for (const [name, z] of [
    ['dolap', 79],
    ['alt raf', 111],
  ])
    assert(
      oak.some(({ low, high }) => Math.abs(high[2] - 612 - z) < 0.6 && low[0] < 19 && high[0] > 231),
      name + ' duvardan duvara değil',
    )
  // The lamp of salt stands where the laptop was, and nothing else as high near it.
  const near = shine.filter(
    ({ mid: [x, y], high, low }) =>
      x > 26 && x < 54 && y > 196 && y < 224 && high[2] - 612 > 90 && low[2] - 612 > 70,
  )
  assert(near.length && near.every(({ high }) => high[2] - 612 < 104), 'tuz lambası')
  // Glasses and bottles of clear glass.
  const clear = pieces(parts.get('Cam')).filter(({ mid: [, y] }) => y > 655)
  assert.equal(clear.length, 17 + 10, 'on yedi şişe, on bardak')
})
test('Sinema odası: iki puf, perdeyi kapatmayan hoparlörler, PS5 standı, camın altında mısır makinesi ve dolu buzdolabı, tablo yok', () => {
  const { nodes } = open(input),
    { parts } = nodes.find(({ name }) => name === 'Çatı | Sinema'),
    found = new Map([...parts].map(([material, part]) => [material, pieces(part)])),
    // Pieces whose middle lies in a box, with z from the floor of the room.
    within = (material, [x0, x1, y0, y1, z0, z1]) =>
      found
        .get(material)
        .filter(
          ({ mid: [x, y, z] }) => x > x0 && x < x1 && y > y0 && y < y1 && z > 612 + z0 && z < 612 + z1,
        )
  // No print hangs on a wall.
  assert(!parts.has('Poster'), 'afiş')
  // Two bean bags as large as an armchair, and nothing else to sit on.
  const bags = found.get('Döşemelik').filter(({ low, high }) => high[2] - low[2] > 40)
  assert.deepEqual(bags.map(({ mid }) => Math.round(mid[0] / 20) * 20).sort(), [720, 860], 'puflar')
  for (const { low, high } of bags)
    assert(high[0] - low[0] > 80 && high[1] - low[1] > 85 && high[2] - low[2] > 75, 'puf boyu')
  // The picture keeps its shape, and from every place where one stands or sits all of it is free.
  const [picture] = found.get('Perde'),
    [w, h] = [0, 2].map((k) => picture.high[k] - picture.low[k])
  assert.equal(found.get('Perde').length, 1)
  assert(Math.abs(w / h - 960 / 508) < 0.01, 'perde oranı ' + w / h)
  const points = []
  for (const [material, { p, i }] of parts)
    if (!['Cam', 'Perde'].includes(material))
      for (const v of i) points.push(...p.slice(v * 3, v * 3 + 3))
  const rays = new Shadows(
    Array.from({ length: points.length / 3 }, (_, k) => points.slice(k * 3, k * 3 + 3)),
  )
  for (const eye of [
    [726, 540, 715],
    [854, 540, 715],
    [786, 692, 765],
    [646, 640, 765],
    [890, 640, 765],
    [646, 320, 765],
    [890, 340, 765],
  ])
    for (let a = 0; a <= 8; a++)
      for (let b = 0; b <= 4; b++) {
        const to = [
            picture.low[0] + 1 + ((w - 2) * a) / 8,
            picture.low[1] + 0.2,
            picture.low[2] + 1 + ((h - 2) * b) / 4,
          ],
          way = to.map((v, k) => v - eye[k]),
          far = Math.hypot(...way)
        assert(
          rays.hit(...eye, ...way.map((v) => v / far), far - 2.5, true) >= far - 2.5,
          'perdenin önü kapalı ' + [eye, to.map(Math.round)],
        )
      }
  // Sound from all around: spun cones of copper in front, at the sides, behind and overhead.
  for (const [name, box, least] of [
    ['sol kule', [614, 646, 174, 210, 0, 110], 30],
    ['sağ kule', [902, 934, 174, 210, 0, 110], 30],
    ['orta hoparlör', [744, 804, 170, 210, 8, 31], 20],
    ['sağ bas', [930, 982, 262, 314, 0, 46], 10],
    ['sol bas', [612, 668, 664, 720, 0, 46], 10],
    ['sol yan', [612, 634, 590, 622, 100, 136], 10],
    ['sağ yan', [934, 966, 566, 598, 80, 114], 10],
    ['arka, sol', [650, 680, 696, 720, 104, 138], 10],
    ['arka, sağ', [870, 902, 696, 720, 104, 138], 10],
    ['tavan', [630, 780, 300, 560, 271, 272], 400],
  ])
    assert(within('Renk', box).length > least, name + ' ' + within('Renk', box).length)
  // The console stands upright between its white wings, higher than wide, right of the screen.
  const wings = within('Renk', [930, 980, 176, 226, 61, 104]).filter(
    ({ low, high }) => high[2] - low[2] > 38,
  )
  assert.equal(wings.length, 2, 'PS5 kanatları')
  // The snack bar in the dormer: popcorn behind glass, bottles and cans in the lit fridge.
  assert(within('Renk', [990, 1042, 332, 368, 84, 100]).length > 300, 'patlamış mısır')
  assert(within('Renk', [990, 1036, 397, 452, 20, 72]).length > 90, 'içecekler')
  // The four panes of the machine are one piece, the door of the fridge has a sheet of its own.
  assert(within('Cam', [990, 1042, 332, 368, 84, 112]).length >= 1, 'makinenin camı')
  assert(within('Cam', [988, 1000, 390, 460, 20, 70]).length >= 1, 'dolabın camı')
  assert.deepEqual(
    reaching(
      nodes.filter(({ name }) => name === 'Çatı | Sinema'),
      [
        [990, 1040],
        [368, 482],
        [703, 764],
      ],
    ),
    [],
    'pencerenin önü',
  )
  // From the door one walks to the seats, to the screen and to the snack bar.
  const { grid } = new Walk(patch(new Int16Array(readFileSync('assets/walk.bin').buffer))),
    walk = new Walk(grid),
    seen = new Set(),
    open4 = [[640, 480]]
  while (open4.length) {
    const [x, y] = open4.pop(),
      key = x + ',' + y
    if (seen.has(key) || x < 612 || walk.ground(x, y, 612) !== 612) continue
    seen.add(key)
    for (const [a, b] of [
      [4, 0],
      [-4, 0],
      [0, 4],
      [0, -4],
    ])
      open4.push([x + a, y + b])
  }
  for (const at of [
    [784, 692],
    [776, 240],
    [960, 424],
  ])
    assert(seen.has(at.join()), 'sinemada ulaşılamayan yer ' + at)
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
test('Ortak banyoda duşakabin ve açık pencere, çamaşır dolabında yan yana iki makine vardır', () => {
  const { nodes } = open(input),
    node = (start) => nodes.find((n) => n.name.startsWith(start)),
    span = (part, k, keep = () => true) => {
      const all = pieces(part)
        .filter(keep)
        .flatMap((q) => [q.low[k], q.high[k]])
      return [Math.min(...all), Math.max(...all)]
    }
  // Glass on two sides, from the tray to above the head, with a way in between post and door.
  const glass = node('Ortak banyo').parts.get('Cam')
  assert(span(glass, 2)[0] < 312 && span(glass, 2)[1] > 500, 'cam boyu ' + span(glass, 2))
  assert(span(glass, 0)[0] < -80 && span(glass, 1)[1] > 930)
  assert.deepEqual(
    reaching(nodes, [
      [-2, 30],
      [770, 838],
      [312, 505],
    ]),
    [],
    'duşakabinin girişi',
  )
  // The old green boards had hidden this window.
  assert.deepEqual(
    reaching(nodes, [
      [24, 58],
      [925, 940],
      [484, 538],
    ]),
    [],
    'banyo penceresinin önü',
  )
  // Two bowls of glass side by side, each in its own machine below the top on 94 cm.
  const hall = node('Üst kat | Koridor').parts,
    doors = pieces(hall.get('Cam')).filter((q) => q.high[2] < 380 && q.high[1] - q.low[1] > 30)
  assert.equal(new Set(doors.map((q) => Math.round(q.mid[1] / 10))).size, 2, 'makine kapakları')
  // Towels lie above the machines and nowhere below. The cupboards beside them are not counted.
  const [low, high] = span(
    hall.get('Döşemelik'),
    2,
    (q) => q.mid[0] < 0 && q.mid[1] > 436 && q.mid[1] < 568,
  )
  assert(low > 398 && high > 500, 'havlular ' + [low, high])
  // Neither the old doors nor the frame that had strayed into the hall are left.
  const oak = node('Üst kat | Bölmeler').parts.get('Meşe')
  assert(!pieces(oak).some((q) => q.low[0] < 90 && q.mid[1] > 600))
})
test('Üst kat holünün yolluğunda doku gerilmemiştir, eski halı yoktur', () => {
  const { nodes } = open(input),
    hall = nodes.find((n) => n.name.startsWith('Üst kat | Koridor')).parts
  assert(!hall.has('Kilim'), 'eski halı duruyor')
  let area = 0
  for (const material of ['Döşemelik', 'Yün']) {
    const { p, t, i } = hall.get(material)
    for (let k = 0; k < i.length; k += 3) {
      const [a, b, c] = [i[k], i[k + 1], i[k + 2]],
        at = (v) => [p[v * 3], p[v * 3 + 1], p[v * 3 + 2]],
        [pa, pb, pc] = [a, b, c].map(at)
      // The flat top of the runner.
      const inside = ([x, y, z]) =>
        x > RUNNER_X[0] - 2 &&
        x < RUNNER_X[1] + 2 &&
        y > RUNNER_Y[0] - 2 &&
        y < RUNNER_Y[1] + 2 &&
        z < 308.5
      if (![pa, pb, pc].every(inside)) continue
      if (Math.max(pa[2], pb[2], pc[2]) - Math.min(pa[2], pb[2], pc[2]) > 0.02) continue
      const [x1, y1, x2, y2] = [pb[0] - pa[0], pb[1] - pa[1], pc[0] - pa[0], pc[1] - pa[1]],
        d = x1 * y2 - x2 * y1
      if (Math.abs(d) < 4) continue
      const uv = (v, n) => t[v * 2 + n],
        // How the picture grows along x and along y.
        [ux, uy, vx, vy] = [0, 1].flatMap((n) => {
          const [e, f] = [uv(b, n) - uv(a, n), uv(c, n) - uv(a, n)]
          return [(e * y2 - f * y1) / d, (f * x1 - e * x2) / d]
        }),
        [along, across] = [Math.hypot(ux, vx), Math.hypot(uy, vy)]
      assert(along / across > 0.95 && along / across < 1.05, 'gerilmiş doku ' + [pa, along, across])
      // One picture covers 30 to 50 cm, so single threads stay visible.
      assert(along > 0.02 && along < 0.034, 'doku ölçeği ' + along)
      if (material === 'Döşemelik') area += Math.abs(d) / 2
    }
  }
  assert(area > 430 * 86, 'yolluk alanı ' + area)
})
test('Bahçe kapısı ev kapısının hizasındadır, taş yol dümdüz iner, mavi lastik eski yolun yerindedir', () => {
  const { nodes } = open(input),
    middle = (q, k) => (q.low[k] + q.high[k]) / 2,
    size = (q, k) => q.high[k] - q.low[k],
    all = (material, ...names) =>
      names.flatMap((name) => pieces(nodes.find((n) => n.name.startsWith(name)).parts.get(material))),
    [from, to] = doors.find((d) => d.node === 'kapi-giris').span,
    door = (from + to) / 2,
    near = (v, want, label) => assert(Math.abs(v - want) < 1, label + ' ' + [v, want])
  // The two pillars of the gate are the only narrow ones in the front wall.
  const pillars = all('Kaba taş', 'Bahçe duvarı')
    .filter((q) => middle(q, 1) > 1700 && size(q, 2) > 150 && size(q, 0) < 41 && size(q, 0) > 39)
    .map((q) => middle(q, 0))
  assert.equal(pillars.length, 2)
  near((pillars[0] + pillars[1]) / 2, door, 'bahçe kapısı')
  // Stones lie across the main path. Those of the path beside the house lie across that one.
  const stones = all('Avlu yolu', 'Cephe', 'Bahçe duvarı').filter(
      (q) => middle(q, 1) > 1160 && middle(q, 0) > -100 && middle(q, 0) < 1243 && size(q, 1) < 100,
    ),
    main = stones.filter((q) => size(q, 0) > 120).sort((a, b) => a.low[1] - b.low[1]),
    side = stones.filter((q) => size(q, 0) <= 120).sort((a, b) => a.low[0] - b.low[0])
  for (const q of main) near(middle(q, 0), door, 'yol taşı')
  for (const q of side) near(middle(q, 1), 1238, 'yan yolun taşı')
  // From the steps to the road, and from the main path to the corner of the house, without a gap.
  const steps = all('Karo', 'Cephe').reduce((y, q) => Math.max(y, q.high[1]), 0)
  assert(main[0].low[1] - steps < 15 && main.at(-1).high[1] > 1870, 'yolun uçları')
  assert(side[0].low[0] - main[0].high[0] < 15 && side.at(-1).high[0] > 1235, 'yan yolun uçları')
  for (const [row, k] of [
    [main, 1],
    [side, 0],
  ])
    row.slice(1).forEach((q, n) => {
      const gap = q.low[k] - row[n].high[k]
      assert(gap > 3 && gap < 12, 'taş aralığı ' + [k, n, gap])
    })
  // Its lamps stand in pairs. In the original they were 1.5 cm off the middle of the path.
  const lamps = all('Renk', 'Cephe', 'Bahçe duvarı').filter(
    (q) => middle(q, 1) > 1165 && size(q, 0) < 11 && size(q, 2) > 60 && size(q, 2) < 64,
  )
  assert.equal(lamps.length, 8)
  for (const lamp of lamps)
    assert(
      lamps.some(
        (q) =>
          Math.abs((middle(q, 0) + middle(lamp, 0)) / 2 - door) < 2 &&
          Math.abs(middle(q, 1) - middle(lamp, 1)) < 1,
      ),
      'tek duran yol lambası ' + [middle(lamp, 0), middle(lamp, 1)],
    )
  const tyres = all('Renk', 'Bahçe eşyaları')
    .filter((q) => size(q, 0) > 120 && size(q, 0) < 130 && size(q, 1) > 120 && middle(q, 1) > 1200)
    .map((q) => [middle(q, 0), middle(q, 1)].map(Math.round).join())
  assert.deepEqual([...new Set(tyres)].sort(), ['568,1350', '998,1350'])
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
test('Dış cephe dört yanda ve garajda tek kaplamadır, eski sıva kalmaz, pencerelerin önü açıktır', () => {
  const { nodes } = open(input),
    cladding = nodes.filter(({ name }) => name === 'Dış cephe kaplaması')
  assert.equal(cladding.length, 1)
  // [axis, way, old plane, run, height] of each wall. The first thing met on the way in is the new one.
  const walls = [
    [1, 1, 950, [-100, 1100], 600],
    [1, -1, -100, [-100, 1100], 600],
    [0, 1, 1100, [-100, 950], 600],
    [0, -1, -100, [-100, 950], 600],
    [0, -1, -715, [160, 950], 280],
    [1, -1, 153, [-710, -112], 280],
  ]
  // Between slats, doors and glass, which have fronts of their own.
  const kept = [
    [1, 1, 175, 427, -60, 620],
    [1, 1, 475, 642, 60, 620],
    [1, -1, 419, 608, -60, 250],
    [1, -1, 270, 1091, 300, 600],
    [0, -1, 150, 960, -60, 310],
  ]
  for (const [axis, way, plane, run, top] of walls)
    for (const { name, parts, origin } of nodes) {
      const part = parts.get('Sıva')
      if (!part || origin || !/Yapı$|^Garaj düzeni$/.test(name)) continue
      for (let t = 0; t < part.i.length; t += 3) {
        const v = [0, 1, 2].map((q) => [0, 1, 2].map((k) => part.p[part.i[t + q] * 3 + k])),
          mid = [0, 1, 2].map((k) => (v[0][k] + v[1][k] + v[2][k]) / 3),
          u = mid[1 - axis]
        if (Math.abs(facing(part, t).n[axis]) < 0.9 || mid[2] < -50 || mid[2] > top) continue
        if (u < run[0] || u > run[1]) continue
        const past = (mid[axis] - plane) * way
        if (past < -0.2 || past > 12) continue
        assert(
          kept.some(
            ([a, w, low, high, z0, z1]) =>
              plane !== -715 &&
              plane !== 153 &&
              a === axis &&
              w === way &&
              u > low &&
              u < high &&
              mid[2] > z0 &&
              mid[2] < z1,
          ),
          [name, 'eski sıva', ...mid].join(' '),
        )
      }
    }
  // One paint: every board has the same colour, only its brightness changes with the light. The
  // lamps beside the two doors warm it.
  const boards = cladding[0].parts.get('Renk')
  for (let v = 0; v < boards.p.length / 3; v++) {
    const [r, g, b] = boards.c.subarray(v * 4, v * 4 + 3),
      [x, y] = [boards.p[v * 3], boards.p[v * 3 + 1]]
    if ((y > 940 || y < -90) && x > 0 && x < 850) continue
    if (r < 60) continue
    assert(Math.abs(g / r - 222 / 234) < 0.02 && Math.abs(b / r - 200 / 234) < 0.02, [x, y, r, g, b])
  }
  for (const [x, y, z] of [
    [
      [-55, 108],
      [940, 970],
      [76, 234],
    ],
    [
      [901, 1018],
      [940, 970],
      [152, 233],
    ],
    [
      [20, 109],
      [940, 970],
      [477, 546],
    ],
    [
      [877, 982],
      [940, 970],
      [478, 544],
    ],
    [
      [20, 210],
      [-120, -90],
      [76, 234],
    ],
    [
      [793, 980],
      [-120, -90],
      [76, 234],
    ],
    [
      [20, 210],
      [-120, -90],
      [382, 540],
    ],
    // Front door, terrace door and the glass of the bedroom.
    [
      [180, 336],
      [940, 970],
      [-50, 240],
    ],
    [
      [425, 602],
      [-120, -90],
      [-50, 240],
    ],
    [
      [276, 1085],
      [-120, -90],
      [307, 589],
    ],
    [PANE.x, [940, 970], PANE.z],
    [TOP.x, [940, 970], TOP.z],
  ])
    assert.deepEqual(
      reaching(
        cladding,
        [x, y, z].map(([low, high]) => [low + 0.5, high - 0.5]),
      ),
      [],
    )
})
// The places of a thing that is drawn once and repeated.
const spread = ({ parts, copies }) =>
  (copies ?? [[0, 0, 0, 0, 1]]).flatMap(([x, y, z, turn, size]) => {
    const [c, s] = [Math.cos(turn) * size, Math.sin(turn) * size]
    return [...parts.values()].flatMap(({ p }) =>
      Array.from({ length: p.length / 3 }, (_, k) => [
        x + p[k * 3] * c - p[k * 3 + 1] * s,
        y + p[k * 3] * s + p[k * 3 + 1] * c,
        z + p[k * 3 + 2] * size,
      ]),
    )
  })
test('Köyün zemini modelde yürünen yükseklikte ve deliksizdir', () => {
  const { parts } = open(input).nodes.find(({ name }) => name === 'Çevre | Zemin ve yollar'),
    seen = new Set()
  assert.deepEqual([...parts.keys()].sort(), ['Asfalt', 'Avlu yolu', 'Çakıl', 'Çayır'].sort())
  for (const [name, { p, i }] of parts)
    for (let t = 0; t < i.length; t += 3) {
      const at = [0, 1, 2].map((q) => [0, 1, 2].map((k) => p[i[t + q] * 3 + k])),
        [x, y, z] = [0, 1, 2].map((k) => (at[0][k] + at[1][k] + at[2][k]) / 3)
      // The strip that closes the seam at the gates lies 3 cm below the lawn.
      if (Math.abs(z + 52) < 0.01 && y < 1770 && y > 1670) continue
      assert(Math.abs(land(x, y) - z) < 0.2, name + ' ' + [x, y, z, land(x, y)])
      // Half a metre is the finest mesh. Larger ones cover the places between their corners.
      const n = Math.ceil(
        Math.max(
          ...[0, 1, 2].map((q) =>
            Math.hypot(at[q][0] - at[(q + 1) % 3][0], at[q][1] - at[(q + 1) % 3][1]),
          ),
        ) / 40,
      )
      for (let u = 0; u <= n; u++)
        for (let v = 0; v <= n - u; v++) {
          const [a, b, c] = [u / n, v / n, (n - u - v) / n]
          seen.add(
            [0, 1].map((k) => Math.floor((at[0][k] * a + at[1][k] * b + at[2][k] * c) / 50)).join(),
          )
        }
    }
  let count = 0
  for (let x = -12975; x < 12975; x += 150)
    for (let y = -7975; y < 16200; y += 150) {
      if (meadow(x, y) === -2000) continue
      count++
      assert(seen.has([x, y].map((v) => Math.floor(v / 50)).join()), 'zeminde delik ' + [x, y])
    }
  assert(count > 12000, 'yer sayısı ' + count)
})
test('Köyde duran her şeyin çevresinden dolaşılır, evin arkasında köyden hiçbir şey yoktur', () => {
  const nodes = open(input).nodes.filter(
      ({ name }) => /^(Köy|Çevre) \| /.test(name) && !name.includes('Zemin'),
    ),
    [wide, hits] = [new Set(), new Map()]
  for (const node of nodes)
    for (const [x, y, z] of spread(node)) {
      if (/Evler|Bahçeler|Direkler/.test(node.name))
        assert(y > -300, node.name + ' evin arkasında ' + [x, y])
      if (inLawn(...[NET.x, NET.y].map((row, k) => row.findLastIndex((v) => v <= [x, y][k])))) {
        assert.fail(node.name + ' bahçemizde ' + [x, y])
      }
      // Grass and flowers are lower than this. Trees may lean over someone's head.
      const high = z - land(x, y)
      if (high < 56 || high > 165) continue
      const key = [Math.round(x / 6), Math.round(y / 6)].join()
      if (wide.has(key)) continue
      wide.add(key)
      if (meadow(x, y) !== -2000)
        hits.set(node.name, [...(hits.get(node.name) ?? []), [x, y, high].map(Math.round)])
    }
  assert.deepEqual(
    [...hits].map(([name, at]) => [name, at.length, at.slice(0, 3)]),
    [],
  )
})
test('Evler, çitler ve ağaçlar yolların dışındadır', () => {
  for (const { name, at, a, type } of houses) {
    const [l, r, b] = wholeOf(type),
      f = outline[type].body[3]
    for (let u = 0; u <= 8; u++)
      for (let v = 0; v <= 8; v++) {
        const [x, y] = turned(at, a, l + ((r - l) * u) / 8, b + ((f - b) * v) / 8)
        assert(Math.min(paved('asfalt', x, y), paved('taş', x, y)) > 40, name + ' yolda ' + [x, y])
      }
  }
  for (const { from, to } of rails)
    for (let k = 0; k <= 10; k++) {
      const [x, y] = [0, 1].map((n) => from[n] + ((to[n] - from[n]) * k) / 10)
      assert(paved('asfalt', x, y) > 40, 'çit yolda ' + [x, y])
    }
  for (const { at, kind } of trees) assert(paved('asfalt', ...at) > 40, kind + ' yolda ' + at)
  // From the garden bench toward the mountains the view stays open.
  for (const { at, kind } of trees)
    if (at[1] < -1842) assert(Math.abs(at[0] - 492) > (-1465 - at[1]) * 0.9, kind + ' manzarada ' + at)
})
test('Three.js geometriyi, renkleri ve kullanılan 23 dokuyu okuyabiliyor', async (t) => {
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
    if (blob.type === 'image/png') {
      const bytes = Buffer.from(await blob.arrayBuffer())
      count++
      return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) }
    }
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
  // The two pictures of the old monitor stay in the file, but the new screens are drawn.
  const json = JSON.parse(input.toString('utf8', 20, 20 + input.readUInt32LE(12))),
    shown = new Set(json.meshes.flatMap(({ primitives }) => primitives.map(({ material }) => material)))
  assert.deepEqual(
    json.materials.filter((_, i) => !shown.has(i)).map(({ name }) => name),
    ['Monitör', 'Yardımcı ekran'],
  )
  assert.equal(count, 23)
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
  assert.equal(primitives, 403)
  assert.equal(triangles, 3134842)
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
    [entry, drive, shutter, sauna, hot, ...cupboards] = gates.slice(doors.length)
  for (const leaf of [...entry.leaves, ...drive.leaves]) {
    const mesh = gltf.scene.getObjectByName(leaf.node)
    const at = [mesh.position.x * 100 + 470, mesh.position.z * 100 + 425]
    assert(Math.hypot(at[0] - leaf.x, at[1] - 1720) < 0.05, [leaf.node, 'menteşesi', ...at].join(' '))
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
  for (const { line, turned, leaves, name, floor } of gates.slice(0, doors.length))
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
      const [foot, top] = [min.y, max.y].map((v) => v - floor / 100)
      assert(foot > 0 && foot < 0.03 && top > 2.19 && top < 2.45, name + ' boyu ' + [foot, top])
      // Upstairs one reaches over the runner in the hall.
      if (floor) assert(foot > 0.0175, name + ' yolluğa değiyor ' + foot)
      mesh.removeFromParent()
    }
  // The four doors of the laundry close flush with its front, side by side, and turn clear of the
  // walls beside and of each other.
  assert.equal(cupboards.length, 4)
  let last = 396
  for (const cupboard of cupboards.toReversed()) {
    const [leaf] = cupboard.leaves,
      mesh = gltf.scene.getObjectByName(leaf.node),
      { min, max } = new Box3().setFromObject(mesh),
      ends = [min.z * 100 + 425, max.z * 100 + 425],
      far = leaf.way > 0 ? ends[1] : ends[0]
    assert(Math.abs(mesh.position.x * 100 + 470 - cupboard.line) < 0.01, leaf.node + ' yüzü')
    assert(Math.abs(mesh.position.z * 100 + 425 - leaf.x) < 0.01, leaf.node + ' menteşesi')
    assert(Math.abs(far - leaf.x - leaf.way * leaf.length) < 0.5, leaf.node + ' boyu ' + ends)
    assert(ends[0] - last > 0 && ends[0] - last < 6, leaf.node + ' yeri ' + [last, ends])
    last = ends[1]
    const high = leaf.length > 40 ? 0.8 : 2.2
    assert(min.y > 3.06 && max.y < 5.4 && max.y - min.y > high, leaf.node + ' yüksekliği')
    cupboard.swing = 1.5
    cupboard.pose(mesh, 0)
    mesh.updateMatrixWorld(true)
    // Point by point: the box of the closed leaf, turned, would be larger than the leaf.
    const open = new Box3().setFromObject(mesh, true)
    assert(open.max.x * 100 + 470 > 25, leaf.node + ' hole açılmıyor ' + open.max.x)
    assert(
      open.min.z * 100 + 425 > 396 && open.max.z * 100 + 425 < 609,
      leaf.node + ' duvara giriyor ' + open.min.z,
    )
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
    ['Bahçe odunları'],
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
    ['Ortak banyo', 4.66, 3.31, 306],
    ['Üst kat | Koridor ve çamaşır dolabı', 4.66, 3.31, 306],
    // And that of the attic.
    ['Çatı | Sahanlık', 7.72, 6.37, 612],
    ['Çatı | Yazılım çalışma odası', 7.72, 6.37, 612],
    ['Çatı | Sinema', 7.72, 6.37, 612],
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
  // The runner lies in the middle of the hall, seen from the laundry and from the stairs.
  const free = (x, y, dx, dy) => {
    ray.set(new Vector3((x - 470) / 100, 3.3, (y - 425) / 100), new Vector3(dx, 0, dy))
    return ray.intersectObject(gltf.scene, true)[0].distance * 100
  }
  const [mx, my] = [RUNNER_X, RUNNER_Y].map(([a, b]) => (a + b) / 2)
  const sides = [free(60, my, 0, -1), free(60, my, 0, 1)]
  assert(Math.abs(sides[0] - sides[1]) < 1.5, 'yolluk yanlardan ortada değil ' + sides)
  // The doors of the laundry were taken away above, their front lies on X −5.
  const ends = [mx + 5, free(mx, my, 1, 0)]
  assert(Math.abs(ends[0] - ends[1]) < 1.5, 'yolluk uçlardan ortada değil ' + ends)
  // Between the door of the shared bath and the laundry the hall has a whole wall. Its face was once
  // missing for one metre, and one saw the back of the wall in the bath.
  for (const x of [14, 40, 66, 92])
    for (const z of [312, 330, 420, 520]) {
      ray.set(new Vector3((x - 470) / 100, z / 100, (560 - 425) / 100), new Vector3(0, 0, 1))
      const face = 560 + ray.intersectObject(gltf.scene, true)[0].distance * 100
      assert(face > 607.5 && face < 609.5, 'hol duvarı ' + [x, z, face])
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
