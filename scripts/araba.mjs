// Makes assets/F44.glb, the car one drives, from the SketchUp model the user gave. npm run araba
// The given file stays as it is. Every face of it is kept with its direction and its place in the
// picture, only the white paint becomes blue and the car gets the size of the real one. Its doors,
// wheels, brakes and steering wheel are loose pieces already: here each of them joins what it moves
// with. A far lighter version of the same car joins for the view from afar. src/araba-model.ts draws
// it, src/araba.ts drives it.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
// Comes with the types of Three.js, nothing new is installed for it.
import { MeshoptSimplifier } from 'meshoptimizer'
import { save } from './araba-glb.mjs'
import { Outline, Part, pieces, split } from './araba-kes.mjs'
import { add, sheet } from './araba-sac.mjs'
import { openSkp } from './araba-skp.mjs'
import { lighter } from './kamyonet.mjs'
import { pixels, png } from './koy-doku.mjs'

export const SOURCE = {
  file: 'assets/218i/BMW-218i.skp',
  sha256: '1e74078836ff93dd6692f79033c0d99ee09af35c16885fb66806784bcdd22610',
}
const TARGET = 'assets/F44.glb',
  sha = (bytes) => createHash('sha256').update(bytes).digest('hex'),
  OURS = '2021 BMW 218i Gran Coupe_'

// What the axles of the real car are apart. The given one is 1.6 percent larger.
const WHEELBASE = 2.67,
  // The far car may leave the shape by this much, metres.
  LIGHT = 0.012,
  // The hinges on the left side, [x, z].
  HINGE = { F: [0.845, 0.755], R: [0.845, -0.305] },
  // The inner sheet of a door ends this far inside of its outline.
  INSET = 0.03

// SketchUp knows colours, clearness and pictures. How a surface shines is added here: [name, how much
// of a metal, how rough, varnish, how much it mirrors]. The colour stays that of the given model, but
// for the paint. Cloth and soft plastic mirror little, or the black cabin would turn as brown as the
// wood around the garage.
export const BLUE = [0.002428, 0.184475, 0.603827],
  SURFACES = {
    phong1SG: ['Paint', 0.505, 0.2, 0.61],
    lambert2SG: ['Tyre', 0, 0.86],
    lambert3SG: ['Rim', 0.85, 0.26],
    lambert4SG: ['Rim black', 0.1, 0.3, 0.4],
    lambert5SG: ['Emblem', 0.1, 0.3, 0.6],
    lambert6SG: ['Frame', 0.75, 0.3],
    lambert7SG: ['Plate holder', 0, 0.5],
    lambert8SG: ['Black trim', 0, 0.48, 0, 0.6],
    lambert9SG: ['Shade', 0, 0.9, 0, 0.3],
    lambert10SG: ['Low beam', 0.2, 0.12, 0.6],
    lambert11SG: ['Daylight', 0, 0.3],
    lambert12SG: ['Reflector', 0.9, 0.2],
    lambert13SG: ['Lamp shell', 0.3, 0.4],
    lambert14SG: ['Brake', 0.8, 0.38],
    lambert16SG: ['Tail lamp', 0, 0.3],
    lambert18SG: ['Mirror', 1, 0.04],
    lambert19SG: ['Dash', 0, 0.62, 0, 0.3],
    lambert20SG: ['Lining black', 0, 0.8, 0, 0.3],
    lambert21SG: ['Ceiling', 0, 0.9],
    lambert22SG: ['Lining', 0, 0.62, 0, 0.3],
    lambert23SG: ['Front seats', 0, 0.72, 0, 0.3],
    lambert24SG: ['Rear seats', 0, 0.72, 0, 0.3],
    lambert25SG: ['Buckle', 0, 0.5],
    Glass: ['Glass', 0.1, 0.06, 0.5],
    BrakeLights_Glass: ['Tail lens', 0, 0.1, 0.7],
    HeadLights_Glass: ['Lamp lens', 0, 0.06, 0.7],
    '[Color A07]': ['Cat eye', 0.1, 0.25, 0.5],
    Image: ['Plate', 0, 0.5],
  },
  COCKPIT = 'Cockpit'

// The instruments and the screen in the middle of the dash, which show what the car does. They get a
// picture of their own, src/araba-ekran.ts draws on it: both dials above, the screen below.
export const SCREEN = { wide: 600, high: 470, dials: 262 }
// Where the dials are in the picture of the dash, lying on their side: from their upper left corner.
const DIALS = { left: 441.7, right: 624, top: 1022, bottom: 942.6 }

const steps = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)

// Every loose piece of the car, [{ paint, part, faces, low, high }], in metres of the scene: +y up, +z
// toward the nose, +x to the left of the driver, from the ground in the middle between the axles.
function given(bytes) {
  const { faces, colours, pictures } = openSkp(bytes),
    tyres = faces.filter((f) => f.paint === OURS + 'lambert2SG').flatMap((f) => f.points),
    ends = (points, a) => [
      points.reduce((m, p) => Math.min(m, p[a]), Infinity),
      points.reduce((m, p) => Math.max(m, p[a]), -Infinity),
    ],
    mid = (points, a) => ends(points, a).reduce((s, v) => s + v / 2, 0),
    [left, right] = ends(tyres, 0),
    half = (ends(tyres, 1)[0] + ends(tyres, 1)[1]) / 2,
    front = mid(
      tyres.filter((p) => p[1] < half),
      1,
    ),
    rear = mid(
      tyres.filter((p) => p[1] > half),
      1,
    ),
    size = WHEELBASE / (rear - front),
    place = ([x, y, z]) => [(x - (left + right) / 2) * size, z * size, ((front + rear) / 2 - y) * size],
    parts = new Map()
  for (const { group, paint, points, turns, spots } of faces) {
    const key = group + '|' + paint
    if (!parts.has(key)) parts.set(key, { paint, part: new Part(0, !!colours.get(paint).picture) })
    const { part } = parts.get(key),
      ids = points.map((p, k) =>
        part.point(
          place(p),
          [turns[k][0], turns[k][2], -turns[k][1]],
          // A hair's breadth outside of the picture is its edge.
          spots?.[k].map((v) => (Math.abs(v) < 1e-3 ? Math.max(0, v) : v)),
        ),
      )
    for (let k = 2; k < ids.length; k++) part.i.push(ids[0], ids[k - 1], ids[k])
  }
  return {
    colours,
    pictures,
    loose: [...parts.values()].flatMap(({ paint, part }) =>
      pieces(part).map((piece) => ({ paint: paint.replace(OURS, ''), part, ...piece })),
    ),
  }
}

// Which node a piece belongs to. `near` and `far` are its sides, counted from the middle of the car.
function home({ paint, low, high }, wheels) {
  const left = low[0] + high[0] > 0,
    [near, far] = left ? [low[0], high[0]] : [-high[0], -low[0]],
    side = left ? 'L' : 'R',
    mid = low.map((v, a) => (v + high[a]) / 2)
  for (const [tag, [, y, z]] of Object.entries(wheels)) {
    if (tag[1] !== side) continue
    const off = Math.hypot(mid[1] - y, mid[2] - z),
      reach = Math.max(high[1] - y, y - low[1], high[2] - z, z - low[2])
    if (near < 0.63 || reach > 0.33 || !/^(lambert(2|3|4|5|14)SG)$/.test(paint)) continue
    // The brake hangs beside the axle, everything else goes round with the wheel.
    return (paint === 'lambert14SG' && off > 0.03 && near < 0.83 ? 'Caliper_' : 'Wheel_') + tag
  }
  if (paint === 'lambert19SG' && near > 0.15 && far < 0.56 && high[1] - low[1] > 0.3)
    return 'Steering_Wheel'
  // The glass leans in above, and so do the covers of the pillar at its edges.
  const inner = near > 0.64 || paint === 'Glass' || (paint === 'lambert8SG' && near > 0.58),
    within = (back, front) =>
      inner && far < 1.05 && low[1] > 0.255 && high[1] < 1.33 && low[2] > back && high[2] < front
  if (paint === 'lambert25SG') return 'Coachwork'
  if (within(-0.36, 0.84)) return 'Door_F' + side
  // The cover of the pillar reaches past both doors.
  if (within(-1.2, -0.24) && !(low[2] > -0.45 && high[2] - low[2] > 0.15)) return 'Door_R' + side
  return 'Coachwork'
}

// The outline of a door seen from the side, from its outer sheet: [{ q: [z, y], x }], evenly around.
const AROUND = 160
function outlined({ part: { p, i }, faces, low, high }) {
  const [cz, cy] = [(low[2] + high[2]) / 2, (low[1] + high[1]) / 2],
    best = Array.from({ length: AROUND }, () => [0])
  for (const f of faces)
    for (let k = 0; k < 3; k++) {
      const [a, b] = [i[f + k], i[f + ((k + 1) % 3)]].map((v) => p.slice(v * 3, v * 3 + 3))
      for (let s = 0; s <= 1; s += 1 / 64) {
        const [x, y, z] = a.map((v, q) => v + (b[q] - v) * s),
          r = Math.hypot(z - cz, y - cy),
          at = Math.floor(((Math.atan2(y - cy, z - cz) / Math.PI / 2 + 1) % 1) * AROUND)
        if (r > best[at][0]) best[at] = [r, { q: [z, y], x: Math.abs(x) }]
      }
    }
  return best.map(([, spot]) => spot)
}

// The direction of an axle through a round piece that looks up and back: where it is thinnest.
function tilt(points) {
  const many = points.length,
    [y, z] = [1, 2].map((a) => points.reduce((s, p) => s + p[a], 0) / many),
    [yy, zz, yz] = points.reduce(
      ([a, b, c], p) => [a + (p[1] - y) ** 2, b + (p[2] - z) ** 2, c + (p[1] - y) * (p[2] - z)],
      [0, 0, 0],
    )
  // Turned around x by this much, z runs along the axle.
  return 0.5 * Math.atan2(2 * yz, yy - zz)
}

export async function build(bytes) {
  const { colours, pictures, loose } = given(bytes),
    wheels = {}
  for (const { paint, low, high } of loose)
    if (paint === 'lambert2SG')
      wheels[(low[2] > 0 ? 'F' : 'R') + (low[0] > 0 ? 'L' : 'R')] = low.map((v, a) => (v + high[a]) / 2)
  const nodes = new Map(),
    materials = [],
    images = [],
    textures = [],
    ids = new Map()
  const picture = (name, mimeType, bytes) => {
    images.push({ name, mimeType, bytes })
    return textures.push({ source: images.length - 1, sampler: 0 }) - 1
  }
  const known = new Map(),
    material = (paint) => {
      if (ids.has(paint)) return ids.get(paint)
      const { colour, clear, picture: file } = colours.get(OURS + paint) ?? colours.get(paint),
        [name, metallicFactor, roughnessFactor, varnish, specularFactor] = SURFACES[paint]
      if (file && !known.has(file))
        known.set(
          file,
          picture(file, file.endsWith('.jpg') ? 'image/jpeg' : 'image/png', pictures.get(file)),
        )
      ids.set(
        paint,
        materials.push({
          name,
          doubleSided: true,
          pbrMetallicRoughness: {
            ...(file
              ? { baseColorTexture: { index: known.get(file) } }
              : { baseColorFactor: [...(name === 'Paint' ? BLUE : colour.map(steps)), clear] }),
            metallicFactor,
            roughnessFactor,
          },
          // Dark until the lamps are on, then it shines as bright as its picture is.
          ...(name === 'Tail lamp' && {
            emissiveFactor: [0, 0, 0],
            emissiveTexture: { index: known.get(file) },
          }),
          ...(clear < 1 && { alphaMode: 'BLEND' }),
          ...((varnish || specularFactor) && {
            extensions: {
              ...(varnish && {
                KHR_materials_clearcoat: { clearcoatFactor: varnish, clearcoatRoughnessFactor: 0.06 },
              }),
              ...(specularFactor && { KHR_materials_specular: { specularFactor } }),
            },
          }),
        }) - 1,
      )
      return ids.get(paint)
    },
    join = (node, id, part) => {
      if (!nodes.has(node)) nodes.set(node, new Map())
      const own = nodes.get(node)
      if (!own.has(id)) own.set(id, new Part(id, !!part.t))
      add(own.get(id), part)
    }
  // The dials, upright, and a dark screen.
  const dash = pixels(pictures.get(colours.get(OURS + 'lambert19SG').picture)),
    shown = new Float32Array(SCREEN.wide * SCREEN.high * 4)
  for (let j = 0; j < SCREEN.high; j++)
    for (let i = 0; i < SCREEN.wide; i++) {
      const o = (i + j * SCREEN.wide) * 4,
        v = DIALS.left + ((i + 0.5) / SCREEN.wide) * (DIALS.right - DIALS.left) - 0.5,
        u = DIALS.top + ((j + 0.5) / SCREEN.dials) * (DIALS.bottom - DIALS.top) - 0.5,
        [x, y] = [Math.floor(u), Math.floor(v)],
        at = (a, b, q) => dash.d[(Math.min(a, dash.w - 1) + b * dash.w) * 4 + q]
      shown[o + 3] = 1
      if (j < SCREEN.dials)
        for (let q = 0; q < 3; q++)
          shown[o + q] =
            (at(x, y, q) * (x + 1 - u) + at(x + 1, y, q) * (u - x)) * (y + 1 - v) +
            (at(x, y + 1, q) * (x + 1 - u) + at(x + 1, y + 1, q) * (u - x)) * (v - y)
    }
  const live = () => {
    if (!ids.has(COCKPIT)) {
      const index = picture(COCKPIT, 'image/png', png(shown, SCREEN.wide, SCREEN.high))
      ids.set(
        COCKPIT,
        materials.push({
          name: COCKPIT,
          doubleSided: true,
          emissiveFactor: [1, 1, 1],
          emissiveTexture: { index },
          pbrMetallicRoughness: {
            baseColorTexture: { index },
            metallicFactor: 0,
            roughnessFactor: 0.3,
          },
        }) - 1,
      )
    }
    return ids.get(COCKPIT)
  }

  // Behind the doors of each side one sheet closes the car from sill to window. Each door takes its
  // share of it along as its inner side, and a folded edge joins that to the outer one.
  const sheets = loose.filter(
      ({ paint, low, high }) =>
        paint === 'lambert20SG' && high[2] - low[2] > 1.9 && low[0] * high[0] > 0,
    ),
    skins = loose.filter(
      (piece) =>
        piece.paint === 'phong1SG' && piece.faces.length > 500 && /^Door/.test(home(piece, wheels)),
    )
  assert(sheets.length === 2 && skins.length === 4, 'Kapıların levhası bulunamadı.')
  for (const { paint, part, faces, low } of sheets) {
    const side = Math.sign(low[0]),
      id = material(paint)
    let now = part,
      left = faces
    for (const skin of skins) {
      if (skin.low[0] * side < 0) continue
      const line = outlined(skin),
        outline = new Outline(line.map(({ q }) => q)),
        node = home(skin, wheels),
        // It reaches a little above the door, up to the glass. That strip goes along.
        cut = split(
          now,
          left,
          (_, y, z) => outline.away(z, y > 0.8 ? Math.max(0.8, y - 0.14) : y) - INSET,
          0.04,
        )
      join(node, id, cut.inside)
      now = cut.outside
      left = Array.from({ length: now.i.length / 3 }, (_, k) => k * 3)
      // The sheet is nearly flat: how far out it lies follows from its height and length.
      const spots = Array.from(new Set(cut.inside.i), (v) => [2, 1, 0].map((a) => now.p[v * 3 + a])),
        depth = ([z, y]) =>
          spots.reduce(
            ([d, x], [sz, sy, sx]) => {
              const own = Math.hypot(sz - z, sy - y)
              return own < d ? [own, Math.abs(sx)] : [d, x]
            },
            [Infinity, 0],
          )[1],
        edge = new Part(0),
        middle = [0, 1].map((a) => (outline.low[a] + outline.high[a]) / 2),
        rows = [...line, line[0]].map(({ q, x }) => {
          const way = [middle[0] - q[0], middle[1] - q[1]],
            l = Math.hypot(...way),
            inward = (by) => [q[0] + (way[0] / l) * by, q[1] + (way[1] / l) * by],
            [a, b] = [inward(0.003), inward(INSET * 1.15)]
          return [
            [side * (x - 0.002), a[1], a[0]],
            [side * (x - 0.02), a[1], a[0]],
            [side * depth(b), b[1], b[0]],
          ]
        })
      sheet(edge, rows, (q) => [0, q[1] - middle[1], q[2] - middle[0]])
      join(node, material('phong1SG'), edge)
    }
    join('Coachwork', id, now)
  }

  // So is the trim around the windows one ring from the first to the last: below them it goes with the
  // doors.
  const rings = loose.filter(
    ({ paint, low, high }) => paint === 'lambert8SG' && high[2] - low[2] > 2 && low[0] * high[0] > 0,
  )
  assert(rings.length === 4, 'Camların çevresi bulunamadı.')
  for (const { paint, part, faces, low } of rings) {
    let now = part,
      left = faces
    for (const skin of skins) {
      if (skin.low[0] * low[0] < 0) continue
      const outline = new Outline(outlined(skin).map(({ q }) => q)),
        cut = split(now, left, (_, y, z) => outline.away(z, y) + 0.055, 0.04)
      join(home(skin, wheels), material(paint), cut.inside)
      now = cut.outside
      left = Array.from({ length: now.i.length / 3 }, (_, k) => k * 3)
    }
    join('Coachwork', material(paint), now)
  }

  for (const piece of loose) {
    if (sheets.includes(piece) || rings.includes(piece)) continue
    const { paint, part, faces, low, high } = piece,
      node = home(piece, wheels),
      indices = (list) => list.flatMap((f) => [0, 1, 2].map((q) => part.i[f + q])),
      like = (...want) => paint === 'lambert19SG' && want.every((v, k) => Math.abs(v - low[k]) < 0.004)
    // The dials are a flat sheet of two triangles, the screen the front of a small box.
    const dials = like(0.206, 0.86, 0.552),
      screen = like(-0.165, 0.892, 0.486)
    if (!dials && !screen) {
      join(node, material(paint), { ...part, i: indices(faces) })
      continue
    }
    const t = part.t.slice(),
      seen = faces.filter((f) => {
        const ids = [0, 1, 2].map((q) => part.i[f + q])
        return dials || ids.every((v) => part.n[v * 3 + 2] < -0.8 && part.n[v * 3 + 1] > 0.3)
      })
    for (const v of indices(seen)) {
      const [x, y] = [part.p[v * 3], part.p[v * 3 + 1]],
        down = Math.max(0, Math.min(1, (high[1] - y) / (high[1] - low[1]))),
        // The screen leans toward the driver: its rows begin farther and farther to the right.
        [from, to] = dials ? [high[0], low[0]] : [0.196 - 0.047 * down, -0.087 - 0.078 * down],
        share = SCREEN.dials / SCREEN.high
      t[v * 2] = Math.max(0, Math.min(1, (x - from) / (to - from)))
      t[v * 2 + 1] = dials ? down * share : share + 0.01 + down * (0.99 - share)
    }
    join(node, live(), { ...part, t, i: indices(seen) })
    const rest = new Set(seen)
    join(node, material(paint), { ...part, i: indices(faces.filter((f) => !rest.has(f))) })
  }

  // The wheels, doors and the steering wheel move around points of their own.
  const moved = (node, by, turn = 0) => {
      const [s, c] = [Math.sin(-turn), Math.cos(-turn)],
        way = ([x, y, z]) => [x, y * c - z * s, y * s + z * c]
      return [...nodes.get(node).values()].map((part) => {
        const out = { ...part, p: [], n: [] }
        for (let v = 0; v < part.p.length; v += 3) {
          out.p.push(...way([0, 1, 2].map((a) => part.p[v + a] - by[a])))
          out.n.push(...way([0, 1, 2].map((a) => part.n[v + a])))
        }
        return out
      })
    },
    root = {
      name: 'F44',
      children: [{ name: 'Coachwork', parts: [...nodes.get('Coachwork').values()] }],
    },
    origin = [0, 0, 0]
  for (const tag of ['FL', 'FR', 'RL', 'RR']) {
    const at = wheels[tag],
      kids = ['Caliper_', 'Wheel_'].map((name) => ({ name: name + tag, parts: moved(name + tag, at) }))
    if (tag[0] === 'F') root.children.push({ name: 'Steer_' + tag, translation: at, children: kids })
    else root.children.push(...kids.map((kid) => ({ ...kid, translation: at })))
  }
  {
    const points = [...nodes.get('Steering_Wheel').values()].flatMap(({ p }) =>
        Array.from({ length: p.length / 3 }, (_, v) => p.slice(v * 3, v * 3 + 3)),
      ),
      ends = (list, a) => [Math.min(...list.map((p) => p[a])), Math.max(...list.map((p) => p[a]))],
      mid = [0, 1, 2].map((a) => ends(points, a).reduce((s, v) => s + v / 2, 0)),
      // Its hub sticks out, only the ring tells how it stands.
      ring = points.filter((p) => Math.hypot(p[0] - mid[0], p[1] - mid[1], p[2] - mid[2]) > 0.165),
      turn = tilt(ring),
      middle = [0, 1, 2].map((a) => ends(ring, a).reduce((s, v) => s + v / 2, 0))
    root.children.push({
      name: 'Steering_Wheel',
      translation: middle,
      rotation: [Math.sin(turn / 2), 0, 0, Math.cos(turn / 2)],
      parts: moved('Steering_Wheel', middle, turn),
    })
  }
  for (const [end, [x, z]] of Object.entries(HINGE))
    for (const side of ['L', 'R']) {
      const by = [side === 'L' ? x : -x, 0, z]
      root.children.push({
        name: 'Door_' + end + side,
        translation: by,
        parts: moved('Door_' + end + side, by),
      })
    }

  // The whole car in one piece, without the points nobody sees from afar.
  await MeshoptSimplifier.ready
  MeshoptSimplifier.useExperimentalFeatures = true
  const whole = new Map()
  for (const parts of nodes.values())
    for (const [id, part] of parts) {
      if (!whole.has(id)) whole.set(id, new Part(id, !!part.t))
      add(whole.get(id), part)
    }
  const far = [...whole.values()]
    .map((part) => lighter(part, LIGHT, !!part.t))
    .filter((part) => part.i.length)
  return save(
    {
      json: {
        extensionsUsed: ['KHR_materials_clearcoat', 'KHR_materials_specular'],
        materials,
        textures,
        samplers: [{ magFilter: 9729, minFilter: 9987 }],
      },
      images,
    },
    [root, { name: 'Far', translation: origin, parts: far }],
  )
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const bytes = readFileSync(SOURCE.file)
  assert.equal(sha(bytes), SOURCE.sha256, SOURCE.file + ' değişti. Özgün dosyayı geri yükle.')
  const out = await build(bytes),
    digest = sha(out)
  writeFileSync(process.argv[2] ?? TARGET, out)
  console.log(process.argv[2] ?? TARGET, out.length, 'bayt', digest, `araba-${digest.slice(0, 16)}.bin`)
}
