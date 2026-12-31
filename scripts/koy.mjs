// Sets up the village around the house: pictures, buildings, fences, fields, poles and all that grows.
// The plan stands in src/koy.ts, the ground in src/cevre.ts. Trees, bushes and grass are drawn once
// and repeated by the graphics card, so they add little to the download.
import { land } from '../src/cevre.ts'
import { bushes as shrubs, fields, houses, poles, rails, things, trees } from '../src/koy.ts'
import { Shape, mix } from './avlu-sekil.mjs'
import { forest, wild } from './avlu-cevre.mjs'
import { Bitki, bushes, kinds, tufts } from './koy-agac.mjs'
import { asphalt, foliage, gravel, portraits } from './koy-doku.mjs'
import { ahır, konak, kulübe, köşk, looks } from './koy-ev.mjs'
import { crop, fence, lines, place } from './koy-esya.mjs'
import { Yapi } from './koy-sekil.mjs'
import { cami, kahve, serender } from './koy-yapi.mjs'

const BUILD = { konak, köşk, kulübe, ahır, cami, kahve, serender }
// The far trees: three upright pictures through one axis.
function screens(size, n, count) {
  const s = new Bitki(),
    part = s.part('Ağaç'),
    { wide, high } = size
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
          j ? [255, 255, 255] : [150, 156, 160],
        ),
      )
    part.i.push(ids[0], ids[2], ids[1], ids[0], ids[3], ids[2])
  }
  return s
}

export function village(glb, nodes, edge) {
  const { json } = glb,
    all = kinds(),
    leaf = foliage(),
    // Those that also stand in the far forest.
    far = [all.ladin[0], all.ladin[1], all.ceviz[0], all.gürgen[0]],
    { png, sizes } = portraits(far, leaf)
  const material = (name, source, sampler, extra = {}) => {
    json.textures.push({ sampler, source })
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
    material(name, json.images.push({ name, mimeType, bytes }) - 1, sampler, extra)
  // The edges of the lawn picture do not meet. In the garden nobody sees it, on the wide meadow every
  // second one is mirrored, so no lines run through the grass.
  const lawn = json.materials.find(({ name }) => name === 'Çim').pbrMetallicRoughness.baseColorTexture
      .index,
    { sampler, source } = json.textures[lawn],
    mirrored = json.samplers.push({ ...json.samplers[sampler], wrapS: 33648, wrapT: 33648 }) - 1
  material('Çayır', source, mirrored)
  picture('Asfalt', asphalt(), 'image/jpeg', 0)
  picture('Çakıl', gravel(), 'image/jpeg', 0)
  picture('Yaprak', leaf.png, 'image/png', 1, { alphaMode: 'MASK', alphaCutoff: 0.42 })
  picture('Ağaç', png, 'image/png', 1, { alphaMode: 'MASK', alphaCutoff: 0.42 })

  // Houses in four quarters, so only those in view are drawn.
  const quarter = ([x, y]) => (x < 300 ? 0 : 1) + (y < 7600 ? 0 : 2),
    homes = Array.from({ length: 4 }, () => new Shape()),
    yards = Array.from({ length: 4 }, () => new Shape()),
    wires = new Shape()
  houses.forEach(({ name, type, at, a }, k) =>
    BUILD[type](new Yapi(homes[quarter(at)], { at, a, z: land(...at), seed: k + 11 }), looks(name)),
  )
  rails.forEach((rail, k) => fence(yards[quarter(rail.from)], rail, k + 5))
  fields.forEach((field, k) => crop(yards[quarter(field.at)], field, k + 41))
  things.forEach((thing, k) => place(yards[quarter(thing.at)], thing, k + 71))
  lines(wires, poles)
  homes.forEach(({ parts }, k) => nodes.push({ name: 'Köy | Evler ' + (k + 1), parts }))
  yards.forEach(({ parts }, k) => nodes.push({ name: 'Köy | Bahçeler ' + (k + 1), parts }))
  nodes.push({ name: 'Köy | Direkler ve teller', parts: wires.parts })

  // What grows. Tone runs from a cool dark green to a warm light one.
  const tint = (tone, haze = 0) => {
    const green = mix([206, 226, 214], [255, 246, 206], tone)
    return mix(green, [150, 182, 208], haze)
  }
  const grow = (name, { parts }, copies) =>
    copies.length && nodes.push({ name: 'Köy | ' + name, parts, copies })
  const deep = forest(),
    near = deep.filter((t) => t.far < 560),
    wood = deep.filter((t) => t.far >= 560)
  for (const [kind, shapes] of Object.entries(all))
    shapes.forEach((shape, n) => {
      const mine = trees.filter((t, k) => t.kind === kind && k % shapes.length === n),
        copies = mine.map(({ at, h, turn, tone }) => [
          ...at,
          land(...at) - 4,
          turn,
          h / 1000,
          ...tint(tone),
        ])
      // The first row of the forest is made of real trees too.
      if (kind === 'ladin' || kind === 'gürgen')
        near.forEach(({ at, h, turn, tone, pick }, k) => {
          if ((pick < 0.68 ? 'ladin' : 'gürgen') === kind && k % shapes.length === n)
            copies.push([...at, turn, h / 1000, ...tint(tone, 0.12)])
        })
      for (const [side, part] of [
        ['sol', copies.filter((c) => c[0] < 300)],
        ['sağ', copies.filter((c) => c[0] >= 300)],
      ])
        grow('Ağaç, ' + kind + ' ' + (n + 1) + ' ' + side, shape, part)
    })
  bushes().forEach((shape, n) =>
    grow(
      'Çalı ' + (n + 1),
      shape,
      shrubs
        .filter((b) => b.kind === n)
        .map(({ at, size, turn }) => [...at, land(...at) - 3, turn, size, 255, 255, 255]),
    ),
  )
  const grass = wild(edge),
    { ot, çiçek } = tufts()
  for (const [side, of] of [
    ['sol', (c) => c[0] < 300],
    ['sağ', (c) => c[0] >= 300],
  ]) {
    grow('Otlar ' + side, ot, grass.ot.filter(of))
    grow('Çiçekler ' + side, çiçek, grass.çiçek.filter(of))
  }
  // The far trees, in six sectors.
  far.forEach((_, n) => {
    const shape = screens(sizes[n], n, far.length),
      own = wood.filter(({ pick }) => (pick < 0.34 ? 0 : pick < 0.68 ? 1 : pick < 0.86 ? 2 : 3) === n)
    for (let k = 0; k < 6; k++)
      grow(
        'Orman ' + (n + 1) + ' ' + (k + 1),
        shape,
        own
          .filter(
            ({ at }) =>
              Math.floor(((Math.atan2(at[1] - 3500, at[0]) / Math.PI + 1) / 2) * 5.9999) === k,
          )
          .map(({ at, h, turn, tone, far }) => [
            ...at,
            turn,
            h / 1000,
            ...tint(tone, Math.min(0.62, 0.14 + far / 9500)).map((v) => v * (0.8 + 0.2 * tone)),
          ]),
      )
  })
}
