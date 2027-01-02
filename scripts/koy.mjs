// Sets up Aktaş köyü around the house: pictures, buildings, poles and signs, and one sample of all
// that grows. The plan stands in src/koy.ts, the ground in src/cevre.ts. src/bitki.ts repeats the
// samples by the thousand while one walks, so the wood and the tea add little to the download.
import { AREA, share } from '../src/aktas.ts'
import { land } from '../src/cevre.ts'
import { PIECES as LANE } from '../src/briket.ts'
import { PIECES as DESCENT } from '../src/inis.ts'
import { PIECES as HILL } from '../src/tepe.ts'
import {
  dust,
  flank,
  garden,
  houses,
  loose,
  minaret,
  mosque,
  poles,
  tea,
  things,
  transit,
  turned,
  wood,
} from '../src/koy.ts'
import { LATER, PIECES as AROUND } from '../src/vadi.ts'
import { Shape, random } from './avlu-sekil.mjs'
import { masts } from './ince-esya.mjs'
import { HOMES as BRICK } from './briket-ev.mjs'
import { HOMES } from './ince-evler.mjs'
import { HOMES as DOWN } from './inis-evler.mjs'
import { Bitki, hydrangeas, kinds, smallOnes, stones, teaBush } from './koy-agac.mjs'
import { bina, cami, ek, indra, minare } from './koy-bina.mjs'
import { above, foliage, map, photo, portraits } from './koy-doku.mjs'
import { cars } from './koy-arac.mjs'
import { lines, place, stores } from './koy-esya.mjs'
import { mark, unseen } from './koy-gizli.mjs'
import { Yapi } from './koy-sekil.mjs'
import { vans } from './vadi-arac.mjs'
import { stream } from './vadi-dere.mjs'
import { HOMES as VALLEY } from './vadi-evler.mjs'
import { HOMES as RIDGE } from './sirt-evler.mjs'
import { HOMES as UPHILL } from './tepe-esya.mjs'
import { HOMES as SLOPE } from './yamac-evler.mjs'
import { cover } from './yamac-ortu.mjs'

const DRAW = {
  ev: bina,
  ek,
  indra,
  cami,
  ...HOMES,
  ...SLOPE,
  ...VALLEY,
  ...DOWN,
  ...RIDGE,
  ...UPHILL,
  ...BRICK,
}
// The far trees: three upright pictures through one axis, 1 m high.
function screens({ wide, high }, n, count) {
  const s = new Bitki(),
    part = s.part('Ağaç')
  for (let k = 0; k < 3; k++) {
    const q = 0.3 + (k * Math.PI) / 3,
      [c, d] = [Math.cos(q) * wide, Math.sin(q) * wide],
      ids = [
        [-1, 0],
        [1, 0],
        [1, 1],
        [-1, 1],
      ].map(([i, j]) =>
        s.put(
          part,
          [i * c, i * d, j * high],
          [(n + 0.5 + i * 0.494) / count, 1 - 0.004 - j * 0.992],
          [255, 255, 255],
        ),
      )
    part.i.push(ids[0], ids[2], ids[1], ids[0], ids[3], ids[2])
  }
  return s
}

export function village(glb, nodes) {
  const { json } = glb,
    all = kinds(),
    leaf = foliage(),
    trees = Object.entries(all).flatMap(([kind, shapes]) =>
      shapes.map((shape, n) => [kind + ' ' + (n + 1), shape]),
    ),
    { png, sizes } = portraits(
      trees.map(([, shape]) => shape.far ?? shape),
      leaf,
    )
  const material = (name, source, sampler, extra = {}, webp = false) => {
    json.textures.push(
      webp ? { sampler, extensions: { EXT_texture_webp: { source } } } : { sampler, source },
    )
    json.materials.push({
      name,
      pbrMetallicRoughness: {
        metallicFactor: 0,
        roughnessFactor: 1,
        baseColorTexture: { index: json.textures.length - 1 },
      },
      extensions: { KHR_materials_unlit: {} },
      doubleSided: true,
      ...extra,
    })
  }
  const picture = (name, bytes, mimeType, sampler, extra) =>
      material(
        name,
        json.images.push({ name, mimeType, bytes }) - 1,
        sampler,
        extra,
        mimeType === 'image/webp',
      ),
    photograph = (name, file, extra) => picture(name, photo(file), 'image/webp', 0, extra),
    plain = (name, extra = {}) =>
      json.materials.push({
        name,
        pbrMetallicRoughness: { metallicFactor: 0, roughnessFactor: 1 },
        extensions: { KHR_materials_unlit: {} },
        doubleSided: true,
        ...extra,
      })
  photograph('Çayır', 'cayir')
  photograph('Beton yol', 'beton')
  photograph('Çakıl', 'cakil')
  // Bushes shoulder to shoulder, the way src/bitki.ts sets them around the visitor.
  const side = 760,
    rand = random(5),
    tea1 = [teaBush(12), teaBush(29)],
    field = Array.from({ length: 64 }, (_, k) => [
      tea1[k % 2],
      ((k % 8) + 0.5 + 0.3 * (rand() - 0.5)) * (side / 8),
      (Math.floor(k / 8) + 0.5 + 0.3 * (rand() - 0.5)) * (side / 8),
      rand() * 6.3,
      0.98 + 0.16 * rand(),
    ])
  picture('Çay', above(field, side, leaf, [22, 30, 14]), 'image/jpeg', 0)
  photograph('Orman tabanı', 'orman')
  // Which of them lies where: red the wood, green the tea, blue the bare earth, one dot per 2.5 m.
  picture(
    'Örtü',
    map(AREA, 250, (x, y) => [
      wood(x, y),
      Math.max(0, Math.min(1, 0.5 + tea(x, y))),
      flank(x, y) || dust(x, y) ? 1 : garden(x, y) ? 0 : share(3, x, y),
    ]),
    'image/png',
    1,
  )
  picture('Yaprak', photo('yaprak'), 'image/webp', 1, { alphaMode: 'MASK', alphaCutoff: 0.42 })
  picture('Ağaç', png, 'image/png', 1, { alphaMode: 'MASK', alphaCutoff: 0.42 })
  plain('Uzak')
  photograph('Kabuk', 'kabuk')
  photograph('Köy sıvası', 'siva')
  photograph('Köy kiremidi', 'kiremit')
  photograph('Köy sacı', 'sac')
  photograph('Köy taşı', 'tas')
  photograph('Kuru taş', 'kuru-tas')
  photograph('Köy tahtası', 'tahta')
  photograph('Kir', 'kir')
  photograph('Köy tuğlası', 'tugla')
  photograph('Köy briketi', 'briket')
  // Rooms behind the windows. src/koy-isik.ts lets the sky shine in the panes and in the car paint.
  picture('Köy camı', photo('pencere'), 'image/webp', 1)
  plain('Köy boyası')
  plain('Köy parçası')

  // Buildings by squares of 180 m, each square once with all parts and once in a few faces.
  const squares = new Map()
  houses.forEach((house) => {
    const seed = house.n
    const id = Math.floor(house.at[0] / 18000) + ' ' + Math.floor(house.at[1] / 18000)
    if (!squares.has(id)) squares.set(id, [new Shape(), new Shape()])
    // The entrance lies level with the land before it.
    const [hu, hv] = house.half,
      [du, dv] = [
        [-hu - 90, 0],
        [hu + 90, 0],
        [0, -hv - 90],
        [0, hv + 90],
      ][house.door],
      low = Math.min(
        ...[-1, 1].flatMap((a) =>
          [-1, 1].map((b) => land(...turned(house.at, house.a, a * hu, b * hv))),
        ),
      ),
      z = house.z ?? Math.min(land(...turned(house.at, house.a, du, dv)) + 15, low + 640),
      ground = (u, v) => land(...turned(house.at, house.a, u, v)) - z
    squares.get(id).forEach((shape, far) => {
      const tools = (place) => Object.assign(new Yapi(shape, place), { far: !!far })
      const draw = DRAW[house.look || house.type],
        before = mark(shape)
      draw(tools({ at: house.at, a: house.a, z, seed: seed + 11 }), house, ground, !!far)
      if (!far) unseen(shape, before, land)
      if (house === mosque) minare(tools({ ...minaret, z: land(...minaret.at) }), !!far)
    })
  })
  ;[...squares.values()].forEach(([near, far], k) =>
    nodes.push(
      { name: 'Aktaş | Evler ' + (k + 1), parts: near.parts },
      { name: 'Aktaş | Evler ' + (k + 1) + ' uzaktan', parts: far.parts },
    ),
  )
  const yards = new Shape(),
    valley = new Shape(),
    bend = new Shape(),
    hill = new Shape(),
    shapes = new Map(
      [
        [AROUND, valley],
        [LATER, valley],
        [DESCENT, bend],
        [HILL, hill],
        [LANE, hill],
      ].flatMap(([pieces, shape]) => pieces.map(({ at }) => [at, shape])),
    ),
    wires = new Shape(),
    leaves = new Shape()
  // What stands around the valley, on the way down to it and on the way to our house are parts of
  // their own, so nobody draws them who does not see them.
  things.forEach(
    (thing, k) =>
      loose(thing.name) || thing === transit || place(shapes.get(thing.at) ?? yards, thing, k + 71),
  )
  stream(valley)
  lines(wires, poles)
  masts(wires)
  cover(leaves)
  nodes.push(
    { name: 'Aktaş | Eşyalar', parts: yards.parts },
    { name: 'Aktaş | Eşyalar vadi', parts: valley.parts },
    { name: 'Aktaş | Eşyalar iniş', parts: bend.parts },
    { name: 'Aktaş | Eşyalar tepe', parts: hill.parts },
    { name: 'Aktaş | Direkler ve teller', parts: wires.parts },
    { name: 'Aktaş | Yamaç örtüsü', parts: leaves.parts },
  )

  // Cars, firewood and beehives stand once in the model as well.
  for (const [name, { parts }] of Object.entries({ ...cars(), ...vans(), ...stores() }))
    nodes.push({ name: 'Eşya | ' + name, parts })
  // One sample of each plant and of each picture of the ground. The app takes them out of the scene.
  trees.forEach(([name, shape], n) =>
    nodes.push(
      { name: 'Örnek | ' + name, parts: shape.parts },
      { name: 'Örnek | ' + name + ' uzaktan', parts: screens(sizes[n], n, trees.length).parts },
    ),
  )
  const [pink, blue] = hydrangeas()
  for (const [name, { parts }] of Object.entries({
    ...smallOnes(),
    'çay 1': tea1[0],
    'çay 2': tea1[1],
    'uzak çay': teaBush(12, true),
    'ortanca pembe': pink,
    'ortanca mavi': blue,
    ...stones(),
  }))
    nodes.push({ name: 'Örnek | ' + name, parts })
  const ground = new Shape()
  ;['Çay', 'Orman tabanı', 'Çakıl', 'Örtü', 'Kir'].forEach((name, k) =>
    ground.face(
      name,
      [
        [k, 0, -5000],
        [k + 1, 0, -5000],
        [k + 1, 1, -5000],
      ],
      () => [0, 0],
      () => [255, 255, 255],
    ),
  )
  nodes.push({ name: 'Örnek | zemin', parts: ground.parts })
}
