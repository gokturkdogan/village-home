// Makes assets/Hilux.glb, the Toyota Hilux one calls from the menu, from the model the user gave.
// npm run hilux
// The given file stays as it is. It shows a car from Thailand in great detail, its cabin too, so nothing
// of it is drawn anew. Its steering wheel stands on the right there: scripts/hilux-ic.mjs brings it to the
// left. Plates of ours come from scripts/hilux-dis.mjs, smaller pictures from scripts/hilux-doku.mjs. It
// was 3 percent too small and grows to its real size. Springs and engine covers that nobody sees lose most
// of their points. Two lighter versions join as in scripts/kamyonet.mjs.
// The model is by Asadawut.Kaewma (CC BY 4.0). Their name stays in the credits of the game.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'
import { Matrix3, Matrix4, Quaternion, Vector3 } from 'three'
import { open, save } from './araba-glb.mjs'
import { Part, pieces } from './araba-kes.mjs'
import { add } from './araba-sac.mjs'
import { plates } from './hilux-dis.mjs'
import { small } from './hilux-doku.mjs'
import { DIALS, cabin, hubs } from './hilux-ic.mjs'
import { lighter } from './kamyonet.mjs'

const sha = (bytes) => createHash('sha256').update(bytes).digest('hex')
export const SOURCE = {
    file: 'assets/hilux/Hilux.glb',
    sha256: 'e2936240876af8447e2f12b525b2591f1d2c57eedd21218a5da7afe587fb0e37',
  },
  TARGET = 'assets/Hilux.glb'
export const WHEELBASE = 3.085,
  TRACK = 1.58,
  RADIUS = 0.383,
  // How far the steering wheel leans back, and the hinges of the left doors: aside and ahead.
  LEAN = 0.4036,
  HINGES = { F: [0.86, 1.02], R: [0.865, -0.035] },
  // Where the two levers turn: that of the gears below its leather, that of the parking brake behind.
  LEVER = [0.0064, 0.83, 0.556],
  PULL = [0.0618, 0.848, 0.205]
// The axles of the given car and the lowest point of its tyres, metres.
const GIVEN = { front: 1.3997, rear: -1.5951, low: 0.0127, aside: -0.0015 },
  GROWN = WHEELBASE / (GIVEN.front - GIVEN.rear)
// How far a lighter version may leave the shape, metres.
const LIGHT = { Mid: 0.0016, Far: 0.014 },
  FINE = 0.0002

// Our materials: colour (sRGB, or the picture with that number in the given file), metal, roughness,
// varnish, and what is special.
const SURFACES = {
  Paint: ['#323336', 0.25, 0.3, 1],
  Plastic: ['#242527', 0, 0.55],
  Gloss: ['#101113', 0.1, 0.3],
  Shade: ['#0a0b0c', 0, 0.9],
  Frame: ['#1b1c1e', 0.3, 0.55],
  Dull: ['#55585b', 0.6, 0.5],
  Chrome: ['#dde1e4', 1, 0.09],
  Mirror: ['#e4e8ea', 1, 0.03],
  Mark: ['#a01217', 0, 0.35],
  Rim: ['#1a1b1d', 0.6, 0.24, 0.4],
  Spoke: ['#c6c9cd', 0.9, 0.25, 0.3],
  Disc: [14, 0.7, 0.36],
  Tyre: [14, 0, 0.8, 0, { bumps: 15 }],
  Tread: [16, 0, 0.86, 0, { bumps: 17 }],
  Glass: ['#0c1012', 0.1, 0.06, 0, { alpha: 0.66 }],
  Windscreen: ['#42505a', 0.1, 0.06, 0, { alpha: 0.28 }],
  Lens: ['#dfe7ea', 0, 0.05, 0, { alpha: 0.14 }],
  Cover: ['#0e1215', 0, 0.05, 0, { alpha: 0.1 }],
  'Red glass': ['#b00d10', 0, 0.1, 0, { alpha: 0.45 }],
  Plate: ['#e9ebe8', 0, 0.45],
  Blue: ['#1c3f94', 0, 0.45],
  Ink: ['#0d0e10', 0, 0.5],
  // The cabin.
  Dash: ['#232427', 0, 0.62],
  Trim: ['#2a2b2e', 0, 0.48],
  Leather: ['#27282b', 0, 0.5],
  Seat: ['#1d1e21', 0, 0.46],
  Piano: ['#060607', 0, 0.1, 0.6],
  Satin: ['#84878b', 0.9, 0.34],
  Bright: ['#d3d6d9', 1, 0.14],
  Carpet: ['#1d1f21', 0, 0.96],
  Ceiling: ['#aeaba0', 0, 0.62],
  Felt: ['#a8a599', 0, 0.94],
  Buckle: ['#8d0f14', 0, 0.35],
  Belt: [11, 0, 0.75],
  Weave: [10, 0.3, 0.5],
  Pictures: [7, 0, 0.5],
  Stitch: [5, 0, 0.8, 0, { blend: true }],
  Signs: [6, 0, 0.55, 0, { blend: true, glow: 0.42 }],
  'Red sign': [6, 0, 0.55, 0, { blend: true, tint: '#ff3020', glow: 1 }],
  'Green sign': [6, 0, 0.55, 0, { blend: true, tint: '#39e070', glow: 0.9 }],
  Needle: ['#f2f5f8', 0, 0.4, 0, { glow: 0.75 }],
  'Blue light': ['#2f9dff', 0, 0.4, 0, { glow: 0.85 }],
  // What src/hilux-ekran.ts draws into.
  Gauges: ['#050608', 0, 0.35, 0, { glow: 0.9 }],
  // Dark until the lamps are on.
  'Head lamp': ['#cfd6da', 0.8, 0.12, 0, { glow: 0 }],
  'Day lamp': ['#dfe6ea', 0, 0.15, 0, { glow: 0 }],
  'Fog lamp': ['#c9cfd2', 0.9, 0.16, 0, { glow: 0 }],
  'Tail lamp': ['#a80b0c', 0, 0.3, 0, { glow: 0 }],
  'Stop lamp': [7, 0, 0.3, 0, { glow: 0 }],
  'Reverse lamp': ['#d5dbde', 0, 0.18, 0, { glow: 0 }],
  'Turn lamp': ['#d9771c', 0, 0.3],
}
// Smaller pictures: each side divided by this.
const SMALLER = { 7: 1, 10: 2, 11: 2, 14: 1, 15: 1, 16: 2, 17: 2 }
// Which of them each material of the file becomes.
const turned = {
  Paint: ['carpaint'],
  Plastic: ['black_ext', 'black_matt'],
  Gloss: ['black_1_ext', 'grill_black', 'logo_background', 'black'],
  Shade: ['plastic_matt', 'HILUX_EX_WHEEL_TYRE_SHADOW_MAT'],
  Frame: ['black_0', 'HILUX_EX_WHEEL_DRUM_BRAKE_MAT', 'exhuast_revo'],
  Dull: ['Material_362'],
  Chrome: ['chrome_ext', 'chrome'],
  Mirror: ['chrome_matte'],
  Mark: ['Material_26'],
  Rim: ['Material_348'],
  Spoke: ['silver'],
  Disc: ['brakepump'],
  Tyre: ['tire'],
  Tread: ['Material_342'],
  Glass: ['windows_glass'],
  Lens: ['glass_h'],
  Cover: ['glass_dashboard'],
  'Red glass': ['r_glass'],
  Dash: ['black_int', 'black_int_2', 'plastic_int'],
  Trim: ['black_matte_int'],
  Leather: ['leather_int'],
  Seat: ['seat_leather'],
  Piano: ['black_metallic_int'],
  Satin: ['chrome_matte_int'],
  Bright: ['chrome_int'],
  Carpet: ['velvet_ground'],
  Ceiling: ['plastic_roof'],
  Felt: ['velvet_roof'],
  Buckle: ['material'],
  Belt: ['seatbelt'],
  Weave: ['ind_1'],
  Pictures: ['ind_screen', 'sticker_decal'],
  Stitch: ['stitch_int'],
  Signs: ['ind_decal'],
  Gauges: ['Android_Auto', 'Material_349'],
  'Head lamp': ['light'],
  'Tail lamp': ['Material_363'],
  'Turn lamp': ['o_glass'],
  Plate: ['Material_361'],
  // Pieces the file itself does not show, and the frames of its plates.
  undefined: ['chromium_ext', 'Material_359', 'plate_cover_titanium'],
}
const KNOWN = new Map(
  Object.entries(turned).flatMap(([ours, given]) =>
    given.map((name) => [name, ours === 'undefined' ? undefined : ours]),
  ),
)
const numbered = (list) => new RegExp('^Object(' + list + ')$'),
  // The same material does different things in different places.
  SPECIAL = [
    [numbered('050'), () => 'Day lamp'],
    [numbered('049|3692'), () => 'Chrome'],
    [numbered('237'), () => 'Fog lamp'],
    [numbered('053'), () => 'Stop lamp'],
    [numbered('185|218'), () => 'Cover'],
    // The light for going back sits above the turn signal.
    [numbered('081'), ({ low }) => (low[1] > 1.06 ? 'Reverse lamp' : 'Lens')],
    [numbered('043'), ({ low }) => (low[2] > 0 ? 'Windscreen' : 'Glass')],
    // Thin lines on the needles, which shine.
    [numbered('23[01]|29[56]'), () => 'Needle'],
  ]

// Which door a piece belongs to. Outside and inside have numbers of their own. The linings change sides
// with the cabin.
const DOORS = [
  [/^Object(06\d)$/, 'FL', 'FR'],
  [/^Object(08[4-9]|09[0-3])$/, 'FR', 'FL'],
  [/^Object(07[0-5])$/, 'RL', 'RR'],
  [/^Object(09[4-8]|127)$/, 'RR', 'RL'],
  [/^(Object(13[7-9]|14[0-8])|.*_LEFT_FRONT_DOOR_MESH)$/, 'FL', 'FR'],
  [/^(Object(11[4-9]|12[0-5]|3685)|.*_RIGHT_FRONT_DOOR_MESH)$/, 'FR', 'FL'],
  [/^(Object(149|15[0-8])|.*_LEFT_REAR_DOOR_MESH)$/, 'RL', 'RR'],
  [/^(Object(126|12[89]|13[0-6])|.*_RIGHT_REAR_DOOR_MESH)$/, 'RR', 'RL'],
]
const INSIDE =
    /^(Dash|Trim|Leather|Seat|Piano|Satin|Bright|Carpet|Ceiling|Felt|Buckle|Belt|Weave|Pictures|Stitch|Signs|Gauges|Cover|Needle)$/,
  // The mirror in the cabin, the wipers and the pockets of the window switches go with it. The assist of
  // the tailgate is outside.
  ALSO = /^(HILUX_IN_.*|Object(067|075|091|127|25[5-9]|260))$/,
  NOT = /^HILUX_EX_ACC_.*$/,
  WHEELS = /^(Tyre|Tread|Disc|Rim|Spoke)$|^(chrome|glass|black_matt)_\d+$|^Object0(05|35)$/

// Every part of the given car in our axes, grown to its size.
function parts({ json, meshes }) {
  const found = [],
    ours = new Matrix4()
      .makeScale(GROWN, GROWN, GROWN)
      .multiply(
        new Matrix4().makeTranslation(-GIVEN.aside, -GIVEN.low, -(GIVEN.front + GIVEN.rear) / 2),
      ),
    walk = (k, above) => {
      const {
          name,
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
      for (const part of meshes[mesh] ?? []) lay(part, own, name)
      for (const n of children) walk(n, own)
    },
    lay = ({ p, n, t, i, material }, own, name) => {
      const given = json.materials[material].name
      assert(KNOWN.has(given), 'Bilinmeyen malzeme: ' + given)
      if (!KNOWN.get(given)) return
      assert(own.determinant() > 0, name + ' ters duruyor.')
      const v = new Vector3(),
        straight = new Matrix3().getNormalMatrix(own),
        // The name of the mesh ends with that of its material, written in the way of the file.
        id = name
          .replace(/_(?:Material #\d+|[a-z][a-z_0-9]*?)_0$/, '')
          .replace(/^(Object\d+)_.*$/, '$1'),
        all = { id, given, p: [], n: [], t: t && Array.from(t), i: Array.from(i) }
      for (let a = 0; a < p.length; a += 3) {
        all.p.push(...v.fromArray(p, a).applyMatrix4(own))
        all.n.push(...v.fromArray(n, a).applyMatrix3(straight).normalize())
      }
      const special = SPECIAL.find(([is]) => is.test(id))
      if (!special) return void found.push({ ...all, material: KNOWN.get(given) })
      // Some pieces of one mesh do different things.
      const kinds = new Map()
      for (const g of pieces(all)) {
        const kind = special[1](g)
        if (!kinds.has(kind)) kinds.set(kind, [])
        kinds.get(kind).push(...g.faces)
      }
      for (const [kind, faces] of kinds)
        found.push({ ...all, material: kind, i: faces.flatMap((f) => all.i.slice(f, f + 3)) })
    }
  for (const k of json.scenes[0].nodes) walk(k, ours)
  return found
}
// The part of the car each piece moves with.
function housed(q, inside) {
  const { id, material, p } = q
  if (WHEELS.test(material) || WHEELS.test(id)) {
    const [x, , z] = [0, 1, 2].map((a) => p[q.i[0] * 3 + a]),
      tag = (z > 0 ? 'F' : 'R') + (x > 0 ? 'L' : 'R')
    // Callipers and drums do not turn. The disc is the flat one with few points.
    return (
      (id === 'Object010' || id === 'Object028' || /^Object0(05|35)$/.test(id) ? 'Brake_' : 'Wheel_') +
      tag
    )
  }
  const door = DOORS.find(([is]) => is.test(id))
  if (door) return 'Door_' + door[inside ? 2 : 1]
  return 'Coachwork'
}
// The knob and its collar with the gear lever, the grip and its button with that of the parking brake, and
// the leather at the foot of both, which bends with them.
function levers(list) {
  return list.flatMap((q) => {
    const sort = (is, home) => {
      const kinds = new Map()
      for (const g of pieces(q)) {
        const to = is(g) ? home : q.home
        if (!kinds.has(to)) kinds.set(to, [])
        kinds.get(to).push(...g.faces)
      }
      return [...kinds].map(([to, faces]) => ({
        ...q,
        home: to,
        i: faces.flatMap((f) => q.i.slice(f, f + 3)),
      }))
    }
    if (q.id === 'Object266') return sort(({ low }) => low[1] > 0.95, 'Shifter')
    if (q.id === 'Object3686') return sort(({ low }) => low[1] > 1.01, 'Shifter')
    if (q.id === 'Object269') return [{ ...q, home: 'Shifter' }]
    if (/^Object27[12]$/.test(q.id)) return [{ ...q, home: 'Shifter_Boot' }]
    if (q.id === 'Object201') return sort(({ high }) => high[2] < 0.6, 'Handbrake')
    if (q.id === 'Object202') return [{ ...q, home: 'Handbrake' }]
    if (/^Object(198|203)$/.test(q.id)) return [{ ...q, home: 'Handbrake_Boot' }]
    return [q]
  })
}

// All pieces as part of the car → material → triangles.
function gathered(list) {
  const found = new Map()
  for (const piece of list) {
    const { home, material } = piece,
      drawn = typeof SURFACES[material][0] === 'number' || material === 'Gauges'
    if (!found.has(home)) found.set(home, new Map())
    const all = found.get(home)
    if (!all.has(material)) all.set(material, new Part(material, drawn))
    add(all.get(material), piece)
  }
  return found
}
// Springs, axles and covers below the car: tens of thousands of triangles nobody ever sees from near.
const COARSE = /^(Frame|Dull)$/,
  // Their long reflections show the smallest step. Chrome only has small badges and frames besides.
  WHOLE = /^(Paint|Glass|Windscreen|Lens|Cover|Red glass|Mirror)$/,
  CLEAR = /^Chrome$/
function finer(part) {
  const { material, p, n, t, i } = part
  if (i.length < 900 || WHOLE.test(material)) return part
  if (COARSE.test(material)) {
    const { p, n, i } = lighter(part, 0.0012)
    return { ...part, p, n, i }
  }
  // Places in the picture count as much as directions do.
  const wide = t ? 5 : 3,
    marks = new Float32Array((p.length / 3) * wide)
  for (let v = 0; v < p.length / 3; v++) {
    for (let a = 0; a < 3; a++) marks[v * wide + a] = n[v * 3 + a]
    if (t) for (let a = 0; a < 2; a++) marks[v * wide + 3 + a] = t[v * 2 + a]
  }
  const [out] = MeshoptSimplifier.simplifyWithAttributes(
    Uint32Array.from(i),
    Float32Array.from(p),
    3,
    marks,
    wide,
    [0.002, 0.002, 0.002, 0.02, 0.02].slice(0, wide),
    null,
    0,
    CLEAR.test(material) ? FINE / 3 : FINE,
    ['ErrorAbsolute'],
  )
  return { ...part, i: Array.from(out) }
}

const linear = (hex) =>
  [1, 3, 5].map((k) => {
    const v = parseInt(hex.slice(k, k + 2), 16) / 255
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
// The list of materials, with only the pictures they need.
function surfaces({ images }) {
  const own = [],
    textures = [],
    known = new Map(),
    picture = (k) => {
      if (!known.has(k)) {
        known.set(k, own.push(SMALLER[k] ? small(images[k], SMALLER[k]) : images[k]) - 1)
        textures.push({ source: known.get(k), sampler: 0 })
      }
      return { index: known.get(k) }
    },
    materials = Object.entries(SURFACES).map(
      ([name, [colour, metallicFactor, roughnessFactor, varnish = 0, more = {}]]) => {
        const { alpha, bumps, glow, blend, tint } = more,
          drawn = typeof colour === 'number',
          light = glow && (tint ?? (!drawn && name !== 'Gauges' ? colour : undefined))
        return {
          name,
          // Glass has two sides of its own.
          doubleSided: alpha === undefined,
          ...((alpha || blend) && { alphaMode: 'BLEND' }),
          ...(bumps && { normalTexture: picture(bumps) }),
          pbrMetallicRoughness: {
            ...(drawn
              ? {
                  baseColorTexture: picture(colour),
                  ...(tint && { baseColorFactor: [...linear(tint), 1] }),
                }
              : { baseColorFactor: [...linear(colour), alpha ?? 1] }),
            metallicFactor,
            roughnessFactor,
          },
          ...(glow !== undefined && {
            emissiveFactor: light ? linear(light).map((v) => v * glow) : [glow, glow, glow],
            ...(drawn && { emissiveTexture: picture(colour) }),
          }),
          ...(varnish && {
            extensions: {
              KHR_materials_clearcoat: { clearcoatFactor: varnish, clearcoatRoughnessFactor: 0.05 },
            },
          }),
        }
      },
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

const SIDE = { L: 1, R: -1 }
export const hub = (tag) => [
  (SIDE[tag[1]] * TRACK) / 2,
  RADIUS,
  ((tag[0] === 'F' ? 1 : -1) * WHEELBASE) / 2,
]
// Everything the car is made of, each piece with its material and its home.
export function made(given) {
  const all = parts(given),
    old = all.filter(({ material }) => material === 'Plate'),
    inner = ({ id, material }) => (INSIDE.test(material) && !NOT.test(id)) || ALSO.test(id),
    [inside, outside] = [true, false].map((is) =>
      all
        .filter((q) => q.material !== 'Plate' && (inner(q) && q.id !== 'Object053') === is)
        .map((q) => ({ ...q, home: housed(q, is) })),
    )
  return [...levers(cabin(inside)), ...outside, ...plates(old)].map((q) =>
    // The weave repeats all over its disc.
    q.material === 'Weave' ? { ...q, t: q.t.map((v) => v * 64) } : q,
  )
}
export async function build(bytes, { press = true } = {}) {
  await Promise.all([MeshoptSimplifier.ready, MeshoptEncoder.ready])
  MeshoptSimplifier.useExperimentalFeatures = true
  const given = open(bytes),
    found = gathered(made(given)),
    look = surfaces(given),
    names = Object.keys(SURFACES)
  for (const all of found.values()) for (const [name, part] of all) all.set(name, finer(part))
  // The parts of a node, seen from a place and turned back by how far it leans.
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
    node = (name, translation, lean = 0) => ({
      name,
      translation,
      ...(lean && {
        rotation: new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), lean).toArray(),
      }),
      parts: cut(name, translation, lean),
    }),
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
  children.push(node('Steering_Wheel', centre, LEAN))
  for (const [name, at] of Object.entries(hubs)) children.push(node(name, at, DIALS.lean))
  children.push(
    ...['Shifter', 'Shifter_Boot'].map((name) => node(name, LEVER)),
    ...['Handbrake', 'Handbrake_Boot'].map((name) => node(name, PULL)),
    ...['Sign_Park', 'Sign_Lights'].map((name) => node(name)),
  )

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
  const light = Object.entries(LIGHT).map(([name, error]) => ({
    name,
    parts: [...whole.values()]
      .map((part) => lighter(part, error, !!part.t))
      .filter((part) => part.i.length),
  }))
  return {
    bytes: save(look, [{ name: 'Full', children }, ...light], {
      generator: 'scripts/hilux.mjs',
      ...(press && { press: MeshoptEncoder }),
    }),
    children,
    light,
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const given = readFileSync(SOURCE.file)
  assert.equal(sha(given), SOURCE.sha256, SOURCE.file + ' değişti. Özgün dosyayı geri yükle.')
  const { bytes, children, light } = await build(given),
    digest = sha(bytes),
    many = (list) => list.reduce((s, { i }) => s + i.length / 3, 0),
    full = ({ parts = [], children = [] }) => many(parts) + children.reduce((s, n) => s + full(n), 0)
  writeFileSync(process.argv[2] ?? TARGET, bytes)
  console.log(
    process.argv[2] ?? TARGET,
    bytes.length,
    'bayt',
    digest,
    `araba-${digest.slice(0, 16)}.bin`,
  )
  console.log(
    ['Full ' + full({ children }), ...light.map((l) => l.name + ' ' + many(l.parts))].join(' · '),
  )
}
