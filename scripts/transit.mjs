// Makes assets/Transit.glb, the Ford Transit one calls from the menu, from the model the user gave.
// npm run transit
// The given file stays as it is. Its size, points and directions are kept. It is a panel van, ours has
// windows all around: scripts/transit-cam.mjs cuts them where the metal already has their shape. The
// wall behind the front seats goes, two more rows of seats and a ceiling come, see
// scripts/transit-ic.mjs. Its five doors, its wheels and its steering wheel are parts of their own
// already, here they only get the names and hinges the other cars have. Two lighter versions join as in
// scripts/kamyonet.mjs.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'
import { Matrix3, Matrix4, Quaternion, Vector3 } from 'three'
import { open, save } from './araba-glb.mjs'
import { lighter } from './kamyonet.mjs'
import { windows } from './transit-cam.mjs'
import { dials, roof, seats, spare } from './transit-ic.mjs'

const sha = (bytes) => createHash('sha256').update(bytes).digest('hex')
export const SOURCE = {
    file: 'assets/transit/Transit.glb',
    sha256: '0d239bc18e310f5eca2b878d9414d7877a7d0c0cf0d03263a04137b0c6c1dd30',
  },
  TARGET = 'assets/Transit.glb'
// The given car looks along +z and stands on the ground like ours. Ours has its middle between the axles.
export const MIDDLE = 0.2935
export const WHEELBASE = 3.319,
  TRACK = 1.695,
  RADIUS = 0.3655,
  // How far the steering wheel leans back, and the hinges of the doors: aside and ahead. The one on the
  // right side slides, its place is its front edge.
  LEAN = 0.44,
  HINGES = {
    Door_FL: [0.983, 1.5445],
    Door_FR: [-0.983, 1.5445],
    Door_RR: [-0.96, 0.3865],
    Door_TL: [0.891, -2.6235],
    Door_TR: [-0.891, -2.6235],
  }
// How far a lighter version may leave the shape, metres.
const LIGHT = { Mid: 0.0016, Far: 0.014 }

// Nodes that stay away: the wall behind the front seats, the screws and trims of the bare loading
// space, a lock that would hang in a window, and the painted dials, which get a picture that moves.
const GONE =
  /^(interior_(panel|rear)_cover|boot_detail05|boot_edge|side_door_cover_scew|door_boot_detail0[24]|Door_rear_panelling_lock_R|dashboard_panel_part2[3-9])$/
// The parts that move. Everything else belongs to the body.
const PLACES = [
  [/^13_DOOR_FRONT_LEFT$/, 'Door_FL'],
  [/^14_DOOR_FRONT_RIGHT$/, 'Door_FR'],
  [/^15_DOOR_SIDE$/, 'Door_RR'],
  [/^16_DOOR_REAR_L$/, 'Door_TL'],
  [/^16_DOOR_REAR_L\.001$/, 'Door_TR'],
  [/^(steering(_logo(_part)?|_part|_stripe|_wheel_signal)?|det0[12])$/, 'Steering_Wheel'],
  ...[
    ['Front', 'F'],
    ['Rear', 'R'],
  ].flatMap(([end, e]) =>
    [
      ['Left', 'L'],
      ['Right', 'R'],
    ].flatMap(([side, s]) => [
      [new RegExp(`^Tire_${end}_${side}$`), 'Wheel_' + e + s],
      [new RegExp(`^Wheel_${end}_${side}_Brake$`), 'Brake_' + e + s],
    ]),
  ),
]

// Our materials: colour (sRGB, or the picture with that number in the given file), metal, roughness,
// varnish, and what is special. Colours are those of the given file, a little above its deepest black.
const SURFACES = {
  Paint: ['#7e7e7e', 0.85, 0.38, 1],
  Plastic: ['#1b1c1e', 0, 0.6],
  Black: ['#0e0f10', 0, 0.85],
  Chrome: ['#e3e5e7', 1, 0.08],
  Steel: ['#bfbdba', 0.95, 0.3],
  Galvanised: ['#7f8184', 0.9, 0.5],
  Caliper: ['#131415', 0, 0.15],
  Mirror: ['#e8ecee', 1, 0.03],
  Blue: ['#1b2b78', 0.4, 0.35, 0.6],
  Red: ['#c21a1c', 0, 0.5],
  Yellow: ['#e0bd2a', 0, 0.75],
  White: ['#f2f2f0', 0, 0.75],
  // The cabin. Its ceiling and the upper walls are light, the walls below the windows darker.
  Lining: ['#c9c8c4', 0, 0.86],
  Panel: ['#85868a', 0, 0.8],
  Trim: ['#3b3d41', 0, 0.68],
  Dash: ['#4a4b4e', 0, 0.8],
  Controls: ['#393a3d', 0, 0.72],
  Seat: ['#3f4247', 0, 0.92],
  Cloth: ['#5d636b', 0, 0.95],
  Windscreen: ['#42525b', 0.1, 0.05, 0, { alpha: 0.26 }],
  Glass: ['#1a2126', 0.1, 0.05, 0, { alpha: 0.42 }],
  // The black edge of a pane that is glued on.
  Edge: ['#08090a', 0, 0.07, 0.6],
  Lens: ['#dfe7ea', 0, 0.05, 0, { alpha: 0.16 }],
  Tyre: ['#1d1d1e', 0, 0.8, 0, { bumps: 2 }],
  Gauges: ['#050608', 0, 0.4, 0, { glow: 0.85 }],
  // Dark until the lamps are on.
  'Head lamp': ['#e6eaee', 0, 0.2, 0, { glow: 0 }],
  'Day lamp': ['#dfe4e8', 0, 0.2, 0, { glow: 0 }],
  'Fog lamp': ['#e6eaee', 0, 0.2, 0, { glow: 0 }],
  'Turn lamp': ['#e8d8c4', 0, 0.2],
  'Reverse lamp': ['#e6e8ea', 0, 0.2, 0, { glow: 0 }],
  'Tail lamp': ['#a3070b', 0, 0.14, 1, { glow: 0 }],
  'Stop lamp': ['#a3070b', 0, 0.14, 1, { glow: 0 }],
  Reflector: ['#8e0a0c', 0.2, 0.3, 0.6],
}
// Which of them each material of the file becomes, by the beginning of its name.
const KNOWN = [
  ['Plastic_Black', 'Plastic'],
  ['Car Paint', 'Paint'],
  ['Mirror_Glass', 'Mirror'],
  ['Metal_Chrome', 'Chrome'],
  ['Metal_Steel_Galv', 'Galvanised'],
  ['Metal_Steel', 'Steel'],
  ['Coat_Black', 'Caliper'],
  ['Rubber_Tire', 'Tyre'],
  ['Matte_DarkBlack', 'Black'],
  ['MetalOrnamental_Blue', 'Blue'],
  ['MetalOrnamental_Red', 'Red'],
  ['yellow', 'Yellow'],
  ['white', 'White'],
  ['skyblue', 'White'],
  ['interior_second', 'Lining'],
  ['interior_third', 'Dash'],
  ['interior_fourth', 'Controls'],
  ['interior_sixth', 'Controls'],
  ['interior_seventh', 'Controls'],
  ['interior_eighth', 'Seat'],
  ['interior_ninth', 'Cloth'],
  ['Glass_Window', 'Glass'],
  ['Plastic_Clear', 'Lens'],
  ['LightBulb_White_E100', 'Head lamp'],
  ['LightBulb_White', 'Lens'],
  ['Light_White', 'Lens'],
  ['Plastic_Red', 'Tail lamp'],
]
// The same material does different things in different places. With a height, only above or below it.
const SPECIAL = [
  [/^Front_glass$/, 'Glass', 'Windscreen'],
  [/^headlamplamp_glass_white1$/, 'Lens', 'Day lamp'],
  [/^fog_light_lamp_part01$/, 'Lens', 'Fog lamp'],
  [/^Lamp(04|005)$/, 'Lens', 'Turn lamp'],
  [/^Lamp01$/, 'Lens', 'Turn lamp', [1.06, 9]],
  [/^Lamp01$/, 'Lens', 'Reverse lamp', [-9, 1.06]],
  [/^Reflector05\.001$/, 'Lens', 'Reverse lamp', [-9, 1.06]],
  [/^stop_light_(glass|reflector\.002)$/, 'Tail lamp', 'Stop lamp'],
  [/^stop_light_reflector\.002$/, 'Lens', 'Stop lamp'],
  [/^Rad_glass01$/, 'Tail lamp', 'Reflector'],
  // The walls beside the seats are darker than the ceiling, most of all below the windows.
  [/^(boot_detail03|side_door_cover|door_boot_detail0[13])$/, 'Lining', 'Panel', [-9, 1.31]],
  // Bare metal nobody sees any more, and the dark side of the tail doors.
  [/^interior_side_part$/, 'Dash', 'Trim'],
]

// Every part of the given car in our axes, with its name, its material and what it belongs to.
function parts({ json, meshes }) {
  const found = [],
    walk = (k, above, place, name) => {
      const {
          name: title,
          translation = [0, 0, 0],
          rotation = [0, 0, 0, 1],
          scale = [1, 1, 1],
          mesh,
          children = [],
        } = json.nodes[k],
        own = new Matrix4()
          .compose(new Vector3(...translation), new Quaternion(...rotation), new Vector3(...scale))
          .premultiply(above),
        called = title ?? name,
        to = PLACES.find(([is]) => is.test(called))?.[1] ?? place
      if (GONE.test(called)) return
      for (const part of meshes[mesh] ?? []) {
        const given = json.materials[part.material],
          material = KNOWN.find(([begin]) => given.name.startsWith(begin))?.[1]
        assert(material, 'Bilinmeyen malzeme: ' + given.name)
        found.push(laid(part, own, { name: called, home: to, material, given }))
      }
      for (const n of children) walk(n, own, to, called)
    },
    laid = ({ p, n, t, i }, own, more) => {
      const v = new Vector3(),
        straight = new Matrix3().getNormalMatrix(own),
        turned = own.determinant() < 0,
        out = { ...more, p: [], n: [], t: undefined, i: Array.from(i) }
      for (let a = 0; a < p.length; a += 3) out.p.push(...v.fromArray(p, a).applyMatrix4(own))
      for (let a = 0; a < n.length; a += 3)
        out.n.push(...v.fromArray(n, a).applyMatrix3(straight).normalize())
      if (turned) for (let k = 0; k < i.length; k += 3) [out.i[k], out.i[k + 1]] = [i[k + 1], i[k]]
      // Only the tyres have a picture. Its places are written as steps of a smaller type.
      if (more.material === 'Tyre') {
        const { offset, scale } = more.given.normalTexture.extensions.KHR_texture_transform,
          most = t instanceof Uint16Array ? 65535 : 1
        out.t = Array.from(t, (c, k) => offset[k % 2] + (c / most) * scale[k % 2])
      }
      return out
    }
  for (const k of json.scenes[0].nodes)
    walk(k, new Matrix4().makeTranslation(0, 0, -MIDDLE), 'Coachwork', '')
  return found
}
// What a piece is made of where it lies.
function sorted(piece) {
  let rest = [piece]
  for (const [is, from, other, height] of SPECIAL) {
    if (!is.test(piece.name)) continue
    rest = rest.flatMap((q) => {
      if (q.material !== from) return [q]
      if (!height) return [{ ...q, material: other }]
      const [hit, left] = [[], []]
      for (let f = 0; f < q.i.length; f += 3) {
        const own = q.i.slice(f, f + 3),
          middle = own.reduce((sum, v) => sum + q.p[v * 3 + 1] / 3, 0)
        ;(middle > height[0] && middle < height[1] ? hit : left).push(...own)
      }
      return [
        { ...q, material: other, i: hit },
        { ...q, i: left },
      ]
    })
  }
  return rest.filter(({ i }) => i.length)
}
// All pieces as part of the car → material → triangles.
function gathered(pieces) {
  const found = new Map()
  for (const { home, material, p, n, t, i } of pieces) {
    if (!found.has(home)) found.set(home, new Map())
    const all = found.get(home)
    if (!all.has(material)) all.set(material, { p: [], n: [], t: t && [], i: [] })
    const to = all.get(material),
      from = to.p.length / 3
    for (const v of p) to.p.push(v)
    for (const v of n) to.n.push(v)
    if (t) for (const v of t) to.t.push(v)
    for (const v of i) to.i.push(v + from)
  }
  return found
}

const linear = (hex) =>
  [1, 3, 5].map((k) => {
    const v = parseInt(hex.slice(k, k + 2), 16) / 255
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
// The list of materials, with only the picture of the tyres.
function surfaces({ images }) {
  const own = [],
    textures = [],
    picture = (k) => {
      let index = own.indexOf(images[k])
      if (index < 0) {
        index = own.push(images[k]) - 1
        textures.push({ source: index, sampler: 0 })
      }
      return { index }
    },
    materials = Object.entries(SURFACES).map(
      ([
        name,
        [colour, metallicFactor, roughnessFactor, varnish = 0, { alpha, bumps, glow } = {}],
      ]) => ({
        name,
        // Glass has two sides of its own.
        doubleSided: alpha === undefined,
        ...(alpha && { alphaMode: 'BLEND' }),
        ...(bumps !== undefined && { normalTexture: picture(bumps) }),
        pbrMetallicRoughness: {
          baseColorFactor: [...linear(colour), alpha ?? 1],
          metallicFactor,
          roughnessFactor,
        },
        ...(glow !== undefined && { emissiveFactor: [glow, glow, glow] }),
        ...(varnish && {
          extensions: {
            KHR_materials_clearcoat: { clearcoatFactor: varnish, clearcoatRoughnessFactor: 0.05 },
          },
        }),
      }),
    )
  return {
    json: {
      extensionsUsed: ['KHR_materials_clearcoat'],
      materials,
      textures,
      samplers: [{ magFilter: 9729, minFilter: 9987 }],
    },
    images: own,
  }
}

export async function build(bytes) {
  const given = open(bytes),
    all = parts(given),
    found = gathered(
      [...all.filter((q) => !spare(q)), ...seats(all), ...roof(all), dials(all)].flatMap(sorted),
    )
  windows(found, MIDDLE, { glass: 'Glass', edge: 'Edge', frame: 'Trim' })
  const look = surfaces(given),
    names = Object.keys(SURFACES),
    // The parts of a node, seen from a place and turned back by the lean of the steering wheel.
    cut = (name, [x, y, z] = [0, 0, 0], lean = 0) => {
      const back = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -lean),
        v = new Vector3()
      return [...found.get(name)]
        .filter(([, { i }]) => i.length)
        .map(([material, { p, n, t, i }]) => {
          const out = { material: names.indexOf(material), p: [], n: [], t, i }
          assert(out.material >= 0, 'Renksiz malzeme: ' + material)
          for (let a = 0; a < p.length; a += 3) {
            v.set(p[a] - x, p[a + 1] - y, p[a + 2] - z).applyQuaternion(back)
            out.p.push(v.x, v.y, v.z)
            v.fromArray(n, a).applyQuaternion(back)
            out.n.push(v.x, v.y, v.z)
          }
          return out
        })
    },
    node = (name, translation) => ({ name, translation, parts: cut(name, translation) }),
    children = [{ name: 'Coachwork', parts: cut('Coachwork') }]
  for (const [end, ahead] of [
    ['F', WHEELBASE / 2],
    ['R', -WHEELBASE / 2],
  ])
    for (const [side, sign] of [
      ['L', 1],
      ['R', -1],
    ]) {
      const tag = end + side,
        at = [(sign * TRACK) / 2, RADIUS, ahead],
        both = ['Brake_' + tag, 'Wheel_' + tag]
      // The front brakes turn with their wheels, yet do not spin.
      if (end === 'F')
        children.push({
          name: 'Steer_' + tag,
          translation: at,
          children: both.map((name) => ({ name, parts: cut(name, at) })),
        })
      else children.push(...both.map((name) => node(name, at)))
    }
  for (const [name, [aside, ahead]] of Object.entries(HINGES))
    children.push(node(name, [aside, 0, ahead]))
  // The steering wheel turns about its own middle.
  const ends = [0, 1, 2].map(() => [Infinity, -Infinity])
  for (const { p } of cut('Steering_Wheel', undefined, LEAN))
    p.forEach((v, k) => {
      const e = ends[k % 3]
      e[0] = Math.min(e[0], v)
      e[1] = Math.max(e[1], v)
    })
  const turn = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), LEAN),
    centre = new Vector3(...ends.map(([a, b]) => (a + b) / 2)).applyQuaternion(turn).toArray()
  children.push({
    name: 'Steering_Wheel',
    translation: centre,
    rotation: turn.toArray(),
    parts: cut('Steering_Wheel', centre, LEAN),
  })

  await Promise.all([MeshoptSimplifier.ready, MeshoptEncoder.ready])
  MeshoptSimplifier.useExperimentalFeatures = true
  const whole = new Map()
  for (const name of found.keys())
    for (const { material, p, n, t, i } of cut(name)) {
      if (!whole.has(material)) whole.set(material, { material, p: [], n: [], t: t && [], i: [] })
      const to = whole.get(material),
        from = to.p.length / 3
      for (const v of p) to.p.push(v)
      for (const v of n) to.n.push(v)
      if (t) for (const v of t) to.t.push(v)
      for (const v of i) to.i.push(v + from)
    }
  const gauges = names.indexOf('Gauges'),
    light = Object.entries(LIGHT).map(([name, error]) => ({
      name,
      parts: [...whole.values()]
        .map((part) => lighter(part, error, part.material === gauges))
        .filter((part) => part.i.length),
    }))
  return {
    bytes: save(look, [{ name: 'Full', children }, ...light], {
      generator: 'scripts/transit.mjs',
      press: MeshoptEncoder,
    }),
    light,
    full: [...whole.values()].reduce((s, { i }) => s + i.length / 3, 0),
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const given = readFileSync(SOURCE.file)
  assert.equal(sha(given), SOURCE.sha256, SOURCE.file + ' değişti. Özgün dosyayı geri yükle.')
  const { bytes, light, full } = await build(given),
    digest = sha(bytes),
    many = (list) => list.reduce((s, { i }) => s + i.length / 3, 0)
  writeFileSync(process.argv[2] ?? TARGET, bytes)
  console.log(
    process.argv[2] ?? TARGET,
    bytes.length,
    'bayt',
    digest,
    `araba-${digest.slice(0, 16)}.bin`,
  )
  console.log('Full ' + full, ...light.map((l) => '· ' + l.name + ' ' + many(l.parts)))
}
