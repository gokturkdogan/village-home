// Makes assets/Egea.glb, the Fiat Egea one calls from the menu, from the model the user gave.
// npm run egea
// The given file stays as it is. It is 7.8 percent too long and stands on wheels that are too small:
// here it gets the wheelbase, the length and the tyres of a real one. Its doors, its wheels and its
// steering wheel are parts of their own already. Left out are the engine, the axles and the tank of
// another car below it, its stuck needles and two pictures under the floor. The file gives one colour to
// the whole cabin, so what a piece is made of is told here from where it lies. What was missing is added
// in scripts/egea-ic.mjs (ceiling, pillars, the inner side of the doors, dials) and
// scripts/egea-dis.mjs (brakes, lamps, number plates). Two lighter versions join as in
// scripts/kamyonet.mjs.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'
import { Matrix3, Matrix4, Quaternion, Vector3 } from 'three'
import { open, save } from './araba-glb.mjs'
import { Part, pieces } from './araba-kes.mjs'
import { add } from './araba-sac.mjs'
import { lighter } from './kamyonet.mjs'
import { cabin } from './egea-ic.mjs'
import { outside } from './egea-dis.mjs'

const sha = (bytes) => createHash('sha256').update(bytes).digest('hex')
export const SOURCE = {
    file: 'assets/egea/Egea.glb',
    sha256: '6da472adde6d50d33bf90777895585cc14464fc9b65d73a325d7b06c713cd5a9',
  },
  TARGET = 'assets/Egea.glb'
export const WHEELBASE = 2.638,
  TRACK = 1.53,
  RADIUS = 0.316, // 205/55 R16
  // How far the steering wheel leans back, and the hinges of the left doors: aside and ahead.
  LEAN = 0.3424,
  HINGES = { F: [0.828, 0.852], R: [0.828, -0.212] }
// From the axes of the given car to ours, which look the same way: how much smaller, its middle, and how
// much higher it stands on its larger wheels.
const GIVEN = { radius: 0.3026, aside: -0.0145, axles: [1.3455, -1.499], tyre: 0.249 },
  SMALL = WHEELBASE / (GIVEN.axles[0] - GIVEN.axles[1]),
  MOVE = [
    -GIVEN.aside * SMALL,
    RADIUS - GIVEN.radius * SMALL,
    (-(GIVEN.axles[0] + GIVEN.axles[1]) / 2) * SMALL,
  ]
export const placed = (p) => p.map((v, k) => v * SMALL + MOVE[k % 3])
// How far a lighter version may leave the shape, metres. The full one drops what nobody can see.
const LIGHT = { Mid: 0.0016, Far: 0.014 },
  FINE = 0.00022

// Our materials: colour (sRGB), metal, roughness, varnish, and what is special. The red is that of the
// given file.
export const SURFACES = {
  Paint: ['#a80512', 0.35, 0.34, 1],
  Plastic: ['#1c1d1f', 0, 0.62],
  Gloss: ['#0b0c0d', 0, 0.12, 0.8],
  Black: ['#0d0e0f', 0, 0.85],
  Chrome: ['#dfe2e4', 1, 0.1],
  Steel: ['#a9adb0', 0.95, 0.32],
  Iron: ['#55585b', 0.8, 0.5],
  Caliper: ['#23262a', 0.2, 0.5],
  Rim: ['#c3c7ca', 0.9, 0.24, 0.4],
  Spoke: ['#2b2d30', 0.6, 0.38, 0.4],
  Mirror: ['#e8ecee', 1, 0.03],
  Red: ['#b01218', 0.2, 0.4, 0.5],
  Tyre: ['#1a1a1b', 0, 0.82],
  // The cabin: a light ceiling and pillars, all else dark with a strip of satin silver.
  Lining: ['#9b9993', 0, 0.9],
  Trim: ['#2b2d30', 0, 0.72],
  Dash: ['#26282b', 0, 0.66],
  Controls: ['#15161a', 0, 0.5],
  Satin: ['#8b8f93', 0.75, 0.36],
  Marks: ['#d9dcde', 0, 0.6],
  Leather: ['#1e1f21', 0, 0.5],
  Seat: ['#2d2f33', 0, 0.9],
  Cloth: ['#4b4f56', 0, 0.95],
  Thread: ['#a9abad', 0, 0.8],
  Carpet: ['#232427', 0, 0.97],
  Glass: ['#141b1f', 0.1, 0.05, 0, { alpha: 0.5 }],
  Windscreen: ['#43545d', 0.1, 0.05, 0, { alpha: 0.24 }],
  Lens: ['#dfe7ea', 0, 0.05, 0, { alpha: 0.08 }],
  Bowl: ['#878b90', 0.9, 0.22],
  Gauges: ['#050608', 0, 0.4, 0, { glow: 0.85 }],
  Plate: ['#eceeee', 0, 0.45],
  Blue: ['#16418f', 0, 0.45],
  // Dark until the lamps are on.
  'Head lamp': ['#e6eaee', 0.2, 0.15, 0, { glow: 0 }],
  'Day lamp': ['#dfe4e8', 0, 0.2, 0.5, { glow: 0 }],
  'Fog lamp': ['#d5d9dc', 0.5, 0.18, 0, { glow: 0 }],
  'Reverse lamp': ['#d9dcde', 0.1, 0.15, 0.6, { glow: 0 }],
  'Tail lamp': ['#96060a', 0, 0.13, 1, { glow: 0 }],
  'Stop lamp': ['#8a060a', 0, 0.2, 0.6, { glow: 0 }],
  Reflector: ['#8e0a0c', 0.2, 0.3, 0.6],
}

// Nodes that stay away: what lies under the bonnet and the floor, and the needles and signal lamps of
// the dials, which get a picture that moves.
const GONE =
  /^pab_v55_(engine.*|engbaycrap|radiator|fueltank|needle_.*|strut_.*|intercooler|hub_.|swaybar_.|tierod_F|brace|halfshaft_.|transmission_awd|subframe_.|lowerarm_.|driveshaft|diff|upperarm_R|trailingarm_R|coilover_R|decals_gauges)$|^int$|^foto/
// The parts that move. Everything else belongs to the body.
const PLACES = [
  [/^pab_v55_door_(..)$/, (tag) => 'Door_' + tag],
  [/^pab_v55_steer$/, () => 'Steering_Wheel'],
  ...[
    ['(wheel321|tire)', 'FL'],
    ['(wheel321|tire)\\.001', 'RL'],
    ['(wheel321|tire)\\.002', 'RR'],
    ['(wheel321|tire)\\.003', 'FR'],
  ].map(([node, tag]) => [new RegExp(`^(pab_v55_)?${node}$`), () => 'Wheel_' + tag]),
]

// What a piece is made of. `low` and `high` are the corners of its box in the axes of the given file,
// `many` its triangles. Nothing means that it stays away.
const between = (v, a, b) => v >= a && v <= b
function made(node, given, many, low, high) {
  const mid = low.map((v, k) => (v + high[k]) / 2),
    [x, y, z] = mid,
    wide = Math.abs(x + 0.0145),
    name = node.replace('pab_v55_', '')
  if (name.startsWith('wheel321'))
    return { black: 'Spoke', metal: 'Rim', silver: 'Iron', chrome: 'Chrome', red: 'Red' }[given]
  if (name.startsWith('tire')) return 'Tyre'
  if (name === 'steer')
    return {
      leather: 'Leather',
      red: 'Red',
      black_glossy: 'Controls',
      silver: 'Satin',
      sym: 'Marks',
      symbols: 'Marks',
    }[given]
  if (name === 'seats_FR') return cockpit(given, many, low, high, mid)
  if (name.startsWith('paspaslar')) return given === 'leather' ? 'Steel' : 'Black'
  if (name.startsWith('underbody')) {
    // Loose splinters of the exhaust of the other car.
    if (high[1] < 0.24) return
    return many === 2242 || many === 614 ? 'Plastic' : y > 0.9 ? 'Gloss' : 'Black'
  }
  if (name.startsWith('door_')) {
    const front = name[5] === 'F'
    return {
      black: front ? 'Controls' : 'Gloss',
      leather: 'Dash',
      red: 'Red',
      // The pane of the mirror looks back.
      black_glossy: low[2] > 0.5 && high[2] < 0.62 && many < 400 ? 'Mirror' : 'Gloss',
      glass: 'Glass',
      silver: 'Satin',
      chrome: 'Chrome',
      paint: 'Paint',
      wood: 'Satin',
      sym: 'Marks',
      symbols: 'Marks',
      speakers_dark: 'Black',
    }[given]
  }
  if (name === 'headlightglass_R') return 'Lens'
  if (name === 'hood') return 'Paint'
  if (name === 'trunk') {
    // Its name was written there, scripts/egea-dis.mjs writes the one it has here.
    if (given === 'chrome' && high[1] < 0.9) return
    return { red: 'Red', chrome: 'Chrome', paint: 'Paint' }[given]
  }
  if (name.startsWith('bootcam')) return 'Tail lamp'
  if (name.startsWith('boot')) return
  if (name === 'bumper_F_base')
    return { black: 'Black', black_glossy: 'Gloss', chrome: 'Chrome', paint: 'Paint' }[given]
  if (name === 'bump_front_ok.002') return 'Fog lamp'
  if (name.startsWith('bump_front')) return 'Lens'
  if (name === 'bumper_R')
    return { black_glossy: 'Plastic', paint: 'Paint', reverselight: 'Reflector' }[given]
  if (name.startsWith('bump_rear')) return 'Reflector'
  assert.equal(name, 'body', 'Bilinmeyen parça: ' + node)
  if (given === 'paint') return 'Paint'
  if (given === 'running') return 'Day lamp'
  if (given === 'door_lr_ok.3') return
  if (given === 'red') return 'Tail lamp'
  // The inside of the tail lamps, all of it behind their red glass.
  if (given === 'taillight') return
  if (given === 'glass') {
    if (many === 1616) return 'Windscreen'
    if (many === 1681) return 'Glass'
    if (wide > 0.85) return 'Chrome'
    if (z > 0) return
    return between(wide, 0.55, 0.8) && many > 1000 ? 'Reverse lamp' : undefined
  }
  // The edge around a tail lamp, and the insides of the head lamps.
  if (z < 0) return many > 7000 ? 'Gloss' : undefined
  if (wide > 0.89) return 'Gloss'
  return 'Gloss'
}
function cockpit(given, many, low, high, [x, y, z]) {
  const aside = Math.abs(x)
  if (given === 'black') return 'Black'
  if (given === 'black_glossy') return 'Carpet'
  if (given === 'silver')
    // The strip across the dash, the rings around vents, dials and knobs, and everything written.
    return many === 1227 || many === 455 || many > 100 || high[0] - low[0] > 0.05 ? 'Satin' : 'Marks'
  // The displays go, the picture takes their place. Two knobs stay.
  if (given === 'red') return many === 18 ? 'Satin' : undefined
  if (many > 4000) return 'Dash'
  if (z > 0.85 && high[1] < 0.6) return many === 91 ? 'Black' : 'Steel'
  if (z > 0.49) return 'Controls'
  // The boot of the gear lever, its knob, the arm rest and the hand brake.
  if (aside < 0.1 && z > -0.1) return 'Leather'
  if (z > -0.3) return /^(456|348|138|124|119|304)$/.test(many) && high[1] < 1.2 ? 'Cloth' : 'Seat'
  return aside < 0.5 && high[0] - low[0] > 0.3 && high[1] < 1.19 ? 'Cloth' : 'Seat'
}

// Every piece of the given car in our axes: its node, its material and the part it belongs to.
function parts({ json, meshes }) {
  const found = [],
    walk = (k, above, name) => {
      const {
          name: title,
          matrix,
          translation = [0, 0, 0],
          rotation = [0, 0, 0, 1],
          scale = [1, 1, 1],
          mesh,
          children = [],
        } = json.nodes[k],
        own = matrix
          ? new Matrix4().fromArray(matrix)
          : new Matrix4().compose(
              new Vector3(...translation),
              new Quaternion(...rotation),
              new Vector3(...scale),
            )
      own.premultiply(above)
      if (GONE.test(title)) return
      // Names of meshes hang below the name of their part.
      for (const part of meshes[mesh] ?? []) found.push(...laid(part, own, name))
      for (const n of children) walk(n, own, title)
    },
    laid = ({ p, n, i, material }, own, node) => {
      const v = new Vector3(),
        straight = new Matrix3().getNormalMatrix(own),
        given = json.materials[material].name.replace('pab_v55_', ''),
        [, place] = PLACES.find(([is]) => is.test(node)) ?? [],
        home = place ? place(node.match(/door_(..)$/)?.[1]) : 'Coachwork',
        all = { p: [], n: [], i: Array.from(i) }
      for (let a = 0; a < p.length; a += 3) {
        all.p.push(...v.fromArray(p, a).applyMatrix4(own))
        all.n.push(...v.fromArray(n, a).applyMatrix3(straight).normalize())
      }
      if (own.determinant() < 0)
        for (let k = 0; k < i.length; k += 3) [all.i[k], all.i[k + 1]] = [i[k + 1], i[k]]
      return pieces(all).flatMap(({ faces, low, high }) => {
        const kind = made(node, given, faces.length, low, high)
        if (!kind) return []
        assert(SURFACES[kind], 'Bilinmeyen malzeme: ' + kind)
        const part = new Part(kind, false)
        add(part, { ...all, i: faces.flatMap((f) => all.i.slice(f, f + 3)) })
        part.p = home.startsWith('Wheel_') ? rolled(part.p, home) : placed(part.p)
        return [{ ...part, node, home }]
      })
    }
  for (const k of json.scenes[0].nodes) walk(k, new Matrix4(), '')
  return found
}
// Each wheel in its place with a tyre of the right size.
const SIDE = { L: 1, R: -1 }
export const hub = (tag) => [
  (SIDE[tag[1]] * TRACK) / 2,
  RADIUS,
  ((tag[0] === 'F' ? 1 : -1) * WHEELBASE) / 2,
]
const CENTRES = {
  FL: [0.7737, 0.3019, 1.3369],
  RL: [0.7737, 0.3019, -1.499],
  RR: [-0.805, 0.3019, -1.499],
  FR: [-0.805, 0.3019, 1.3541],
}
function rolled(p, home) {
  const tag = home.slice(6),
    [from, to] = [CENTRES[tag], hub(tag)],
    size = [0.212 / GIVEN.tyre, RADIUS / GIVEN.radius, RADIUS / GIVEN.radius]
  return p.map((v, k) => (v - from[k % 3]) * size[k % 3] + to[k % 3])
}
// All pieces as part of the car → material → triangles.
function gathered(list) {
  const found = new Map()
  for (const piece of list) {
    const { home, material, t } = piece
    if (!found.has(home)) found.set(home, new Map())
    const all = found.get(home)
    if (!all.has(material)) all.set(material, new Part(material, !!t))
    add(all.get(material), piece)
  }
  return found
}

const linear = (hex) =>
  [1, 3, 5].map((k) => {
    const v = parseInt(hex.slice(k, k + 2), 16) / 255
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
const look = {
  json: {
    extensionsUsed: ['KHR_materials_clearcoat'],
    materials: Object.entries(SURFACES).map(
      ([name, [colour, metallicFactor, roughnessFactor, varnish = 0, { alpha, glow } = {}]]) => ({
        name,
        // Glass has two sides of its own.
        doubleSided: alpha === undefined,
        ...(alpha && { alphaMode: 'BLEND' }),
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
    ),
    textures: [],
    samplers: [],
  },
  images: [],
}
// Points nobody would miss, left out. What stays keeps its place and its direction. The paint keeps all of
// them: its long reflections show the smallest step. Lamps and rims are thin sheets close upon each other.
const WHOLE = /^(Paint|Glass|Windscreen|Lens|Tail lamp|Rim|Spoke)$/
function finer(part) {
  if (part.i.length < 600 || part.t || WHOLE.test(part.material)) return part
  const [i] = MeshoptSimplifier.simplifyWithAttributes(
    Uint32Array.from(part.i),
    Float32Array.from(part.p),
    3,
    Float32Array.from(part.n),
    3,
    [0.002, 0.002, 0.002],
    null,
    0,
    FINE,
    ['ErrorAbsolute'],
  )
  return { ...part, i: Array.from(i) }
}

export async function build(bytes, { press = true, lights = LIGHT } = {}) {
  await Promise.all([MeshoptSimplifier.ready, MeshoptEncoder.ready])
  MeshoptSimplifier.useExperimentalFeatures = true
  const given = parts(open(bytes)),
    found = gathered([...cabin(given), ...outside(given)]),
    names = Object.keys(SURFACES)
  for (const all of found.values()) for (const [name, part] of all) all.set(name, finer(part))
  // The parts of a node, seen from a place and turned back by the lean of the steering wheel.
  const cut = (name, [x, y, z] = [0, 0, 0], lean = 0) => {
      const back = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -lean),
        v = new Vector3()
      return [...found.get(name)]
        .filter(([, { i }]) => i.length)
        .map(([material, { p, n, t, i }]) => {
          const out = { material: names.indexOf(material), p: [], n: [], t, i }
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
  for (const tag of ['FL', 'FR', 'RL', 'RR']) {
    const at = hub(tag),
      both = ['Brake_' + tag, 'Wheel_' + tag]
    // The front brakes turn with their wheels, yet do not spin.
    if (tag[0] === 'F')
      children.push({
        name: 'Steer_' + tag,
        translation: at,
        children: both.map((name) => ({ name, parts: cut(name, at) })),
      })
    else children.push(...both.map((name) => node(name, at)))
  }
  for (const tag of ['FL', 'FR', 'RL', 'RR']) {
    const [aside, ahead] = HINGES[tag[0]]
    children.push(node('Door_' + tag, [SIDE[tag[1]] * aside, 0, ahead]))
  }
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

  const whole = new Map()
  for (const name of found.keys())
    for (const part of cut(name)) {
      if (!whole.has(part.material)) whole.set(part.material, new Part(part.material, !!part.t))
      add(whole.get(part.material), part)
    }
  const gauges = names.indexOf('Gauges'),
    light = Object.entries(lights).map(([name, error]) => ({
      name,
      parts: [...whole.values()]
        .map((part) => lighter(part, error, part.material === gauges))
        .filter((part) => part.i.length),
    }))
  return {
    bytes: save(look, [{ name: 'Full', children }, ...light], {
      generator: 'scripts/egea.mjs',
      press: press ? MeshoptEncoder : undefined,
    }),
    light,
    full: [...whole.values()].reduce((s, { i }) => s + i.length / 3, 0),
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const given = readFileSync(SOURCE.file)
  assert.equal(sha(given), SOURCE.sha256, SOURCE.file + ' değişti. Özgün dosyayı geri yükle.')
  const { bytes, light, full } = await build(given, { press: !process.argv[2] }),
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
