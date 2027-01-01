// Makes assets/Raptor.glb, the Ford F-150 Raptor one calls from the menu, from the model the user gave.
// npm run raptor
// The given file stays as it is. Its size, points and directions are kept. Its doors, wheels and
// steering wheel are parts of their own already, here they only get the names and hinges the other cars
// have. Left out are the two spare wheels with their straps, the engine below a bonnet that never opens,
// and the lamps of a police car, which the file itself hides. Several materials came without their
// colour, so each gets one below. Two lighter versions join as in scripts/kamyonet.mjs.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'
import { Matrix3, Matrix4, Quaternion, Vector3 } from 'three'
import { open, save } from './araba-glb.mjs'
import { pieces } from './araba-kes.mjs'
import { lighter } from './kamyonet.mjs'

const sha = (bytes) => createHash('sha256').update(bytes).digest('hex')
export const SOURCE = {
    file: 'assets/raptor/Raptor.glb',
    sha256: 'c594e88874c2d320a6aaab572350a20641fdde24ff6cbd29584dc62588d9d325',
  },
  TARGET = 'assets/Raptor.glb'
// The given car looks along −z and hangs in the air. Ours looks along +z, stands on the ground and has
// its middle between the axles.
const UP = 0.627,
  MIDDLE = 0.0525
export const WHEELBASE = 3.75,
  TRACK = 1.804,
  RADIUS = 0.477,
  // How far the steering wheel leans back, and the hinges of the left doors: aside and ahead.
  LEAN = 0.322,
  HINGES = { F: [1, 1.19], R: [1.01, -0.03] }
// How far a lighter version may leave the shape, metres.
const LIGHT = { Mid: 0.0016, Far: 0.014 }

// Nodes that stay away: the engine, and the wheels in the bed.
const GONE = /^(engine_new|Police Ford Raptor\.00[45])$/
// The parts that move. Everything else belongs to the body.
const PLACES = [
  [/^door_dside_f|^window_lf/, 'Door_FL'],
  [/^door_dside_r|^window_lr/, 'Door_RL'],
  [/^door_pside_f|^window_rf/, 'Door_FR'],
  [/^door_pside_r|^window_rr/, 'Door_RR'],
  [/^steeringwheel/, 'Steering_Wheel'],
  [/^\[wheel_lf_57\.001$/, 'Wheel_FL'],
  [/^\[wheel_l_58$/, 'Wheel_FR'],
  [/^\[wheel_lf\]_49$/, 'Wheel_RL'],
  [/^\[wheel_59$/, 'Wheel_RR'],
  [/^hub_lf/, 'Brake_FL'],
  [/^hub_lr/, 'Brake_RL'],
  [/^hub_rr/, 'Brake_RR'],
]

// Our materials: colour (sRGB, or the picture with that number in the given file), metal, roughness,
// varnish, and what is special. Where the file has a colour, it is that one.
const SURFACES = {
  // White, as the file shows a body without a colour.
  Paint: ['#dcdddc', 0, 0.3, 0.9],
  // Grille, bumper, bed and the strips around the cabin.
  Plastic: ['#2e2f31', 0, 0.5],
  Black: ['#17181a', 0, 0.5],
  Shade: ['#0a0b0c', 0, 0.9],
  Steel: ['#8d9093', 0.9, 0.3],
  Dull: ['#55585b', 0.6, 0.5],
  Mirror: ['#e4e8ea', 1, 0.04],
  Red: ['#a01217', 0.3, 0.4, 0.4],
  Rim: ['#81848a', 0.95, 0.27, 0.3],
  Dash: ['#282c30', 0, 0.62],
  Carpet: ['#212429', 0, 0.89],
  Leather: ['#2e3034', 0, 0.44],
  Grip: ['#222629', 0, 0.49],
  Thread: ['#868581', 0, 0.8],
  Glass: ['#10161a', 0.1, 0.07, 0, { alpha: 0.62 }],
  Windscreen: ['#51626c', 0.1, 0.07, 0, { alpha: 0.3 }],
  Lens: ['#dfe7ea', 0, 0.06, 0, { alpha: 0.16 }],
  Tyre: [20, 0, 0.72, 0, { bumps: 19 }],
  Disc: [18, 0.5, 0.45],
  Stitch: [44, 0, 0.8, 0, { blend: true }],
  Pedals: [14, 0.3, 0.5],
  Signs: [42, 0, 0.5],
  Letters: [41, 0, 0.5],
  Keyhole: [40, 0.3, 0.5],
  Console: [58, 0, 0.58],
  Badge: [59, 0, 0.4],
  Gauges: [46, 0, 0.55, 0, { glow: 0.8 }],
  // Dark until the lamps are on, then as bright as their picture is.
  'Head lamp': [26, 0, 0.18, 0, { glow: 0 }],
  'Front lamp': [26, 0, 0.18, 0, { glow: 0 }],
  'Brake lamp': [26, 0, 0.3, 0, { glow: 0 }],
  'Reverse lamp': [26, 0, 0.3, 0, { glow: 0 }],
  'Turn lamp': [26, 0, 0.3],
  'Tail lamp': ['#a50605', 0, 0.3, 0, { glow: 0 }],
  'Lamp glass': [55, 0, 0.3, 0.6],
  'Lamp frame': [56, 0, 0.3, 0.6],
}
// Which of them each material of the file becomes. `undefined` leaves its triangles out.
const turned = {
  Paint: ['PAİNT HUH', 'vehicle_generic_smallspecmap'],
  Plastic: ['b55.004', 'leathersw.003', 'leathers', '11BLACK.001'],
  Black: [
    'dinghyblack.012',
    'blackish.003',
    'goma.002',
    '665.001',
    'plastic_spec2',
    'hen_velociraptor6x6_18_doortags_diff.001',
    'vehicle_generic_carbon.001',
    'vehicle_generic_smallspecmap.001',
    'grill.001',
    'blank_normal.001',
  ],
  Shade: ['bw00a.002', 'undercarriage.004'],
  Steel: ['crome.011', 'stitch_001_opac__PAINT_2_.001', 'screw.001', 'rivet.001'],
  Dull: ['vehicle_generic_tyrewallblack__PAINT_2_.001', 'carpet.003'],
  Mirror: ['chrome'],
  Red: ['redpul', 'red.001'],
  Rim: ['Wheel | neutral machined gunmetal'],
  Dash: ['Interior | grained soft-touch dashboard'],
  Carpet: ['Interior | floor carpet textile'],
  Leather: ['Interior | charcoal automotive leather'],
  Grip: ['Interior | fine steering leather'],
  Thread: ['st'],
  Glass: ['glass.006'],
  Lens: ['Cockpit | anti-reflection instrument glass'],
  Tyre: ['vehicle_generic_tyrewallblack.001', 'vehicle_generic_tyrewallblack.002'],
  Disc: ['discbrake.004'],
  Stitch: ['stitch.001'],
  Pedals: ['pedals.001'],
  Signs: ['symbols.001'],
  Letters: ['symbol3.001'],
  Keyhole: ['keyhole.001'],
  Console: ['console.003'],
  Badge: ['for_badge.001'],
  Gauges: ['Cockpit | readable gauges'],
  'Head lamp': ['Headlamp | Object_10', 'Headlamp | Object_179', 'Headlamp | Object_181'],
  'Front lamp': ['183', '142', '185', '110'].map((n) => 'Headlamp | Object_' + n),
  'Turn lamp': ['vehiclelights.010'],
  'Tail lamp': ['deng.001'],
  'Lamp glass': ['vehiclelights128.001'],
  'Lamp frame': ['lasluces.001'],
  // The straps of the spare wheels, and the lamps the file hides.
  undefined: ['ceinture_gr.001', 'vehicle_generic_detail2.001', 'MAATE_WhelenDominator.001'],
}
const KNOWN = new Map(
  Object.entries(turned).flatMap(([ours, given]) =>
    given.map((name) => [name, ours === 'undefined' ? undefined : ours]),
  ),
)
// The same material does different things in different places.
const SPECIAL = [
  [/^brakelight/, 'Turn lamp', 'Brake lamp'],
  [/^reversinglight/, 'Turn lamp', 'Reverse lamp'],
  [/^windscreen_56/, 'Glass', 'Windscreen'],
  // The glass before the lamps and the dials.
  [/^Object_19\.001/, 'Glass', 'Lens'],
]
// Buckles and ratchets of the straps: small pieces of the rack where the spare wheels were.
const buckle = ({ faces, low, high }) => {
  const [a, b] = [
    Math.min(Math.abs(low[0]), Math.abs(high[0])),
    Math.max(Math.abs(low[0]), Math.abs(high[0])),
  ]
  return faces.length < 200 && low[0] * high[0] > 0 && a > 0.31 && b < 0.58 && high[1] < 1.95
}

// Every part of the given car in our axes, under the name of what it belongs to.
function parts({ json, meshes }) {
  const found = new Map(),
    ours = new Matrix4().makeRotationY(Math.PI).setPosition(0, UP, MIDDLE),
    walk = (k, above, place, path) => {
      const {
        name,
        translation = [0, 0, 0],
        rotation = [0, 0, 0, 1],
        scale = [1, 1, 1],
        mesh,
        children = [],
      } = json.nodes[k]
      if (GONE.test(name)) return
      const own = new Matrix4()
          .compose(new Vector3(...translation), new Quaternion(...rotation), new Vector3(...scale))
          .premultiply(above),
        to = PLACES.find(([is]) => is.test(name))?.[1] ?? place,
        way = [...path, name]
      for (const part of meshes[mesh] ?? []) {
        const given = json.materials[part.material].name
        assert(KNOWN.has(given), 'Bilinmeyen malzeme: ' + given)
        let material = KNOWN.get(given),
          home = to
        if (!material) continue
        for (const [is, from, other] of SPECIAL)
          if (material === from && way.some((n) => is.test(n))) material = other
        // One brake hangs on the wheel it belongs beside.
        if (material === 'Dull' && /^Wheel_/.test(to)) home = to.replace('Wheel', 'Brake')
        add(home, material, part, own, way)
      }
      for (const n of children) walk(n, own, to, way)
    },
    add = (home, material, { p, n, t, i }, own, way) => {
      if (!found.has(home)) found.set(home, new Map())
      const all = found.get(home),
        drawn = typeof SURFACES[material][0] === 'number'
      if (!all.has(material)) all.set(material, { p: [], n: [], t: drawn ? [] : undefined, i: [] })
      const to = all.get(material),
        v = new Vector3(),
        straight = new Matrix3().getNormalMatrix(own),
        moved = { p: [], i }
      for (let a = 0; a < p.length; a += 3) moved.p.push(...v.fromArray(p, a).applyMatrix4(own))
      const from = to.p.length / 3
      for (const c of moved.p) to.p.push(c)
      for (let a = 0; a < n.length; a += 3)
        to.n.push(...v.fromArray(n, a).applyMatrix3(straight).normalize())
      if (drawn) for (const c of t) to.t.push(c)
      const loose = way.includes('offroadback')
        ? new Set(
            pieces(moved)
              .filter(buckle)
              .flatMap((g) => g.faces),
          )
        : undefined
      for (let f = 0; f < i.length; f += 3)
        if (!loose?.has(f)) to.i.push(i[f] + from, i[f + 1] + from, i[f + 2] + from)
    }
  for (const k of json.scenes[0].nodes) walk(k, ours, 'Coachwork', [])
  return found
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
    picture = (k) => {
      let index = own.indexOf(images[k])
      if (index < 0) {
        index = own.push(images[k]) - 1
        textures.push({ source: index, sampler: 0 })
      }
      return { index }
    },
    materials = Object.entries(SURFACES).map(
      ([name, [colour, metallicFactor, roughnessFactor, varnish = 0, more = {}]]) => {
        const { alpha, bumps, glow, blend } = more,
          drawn = typeof colour === 'number'
        return {
          name,
          // Glass has two sides of its own.
          doubleSided: alpha === undefined,
          ...((alpha || blend) && { alphaMode: 'BLEND' }),
          ...(bumps && { normalTexture: picture(bumps) }),
          pbrMetallicRoughness: {
            ...(drawn
              ? { baseColorTexture: picture(colour) }
              : { baseColorFactor: [...linear(colour), alpha ?? 1] }),
            metallicFactor,
            roughnessFactor,
          },
          ...(glow !== undefined && {
            emissiveFactor: [glow, glow, glow],
            ...(drawn && { emissiveTexture: picture(colour) }),
          }),
          ...(varnish && {
            extensions: {
              KHR_materials_clearcoat: { clearcoatFactor: varnish, clearcoatRoughnessFactor: 0.06 },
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

export async function build(bytes) {
  const given = open(bytes),
    found = parts(given),
    look = surfaces(given),
    names = Object.keys(SURFACES),
    // The parts of a node, seen from a place and turned back by the lean of the steering wheel.
    cut = (name, [x, y, z] = [0, 0, 0], lean = 0) => {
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
        [aside, hinge] = HINGES[end],
        both = ['Brake_' + tag, 'Wheel_' + tag]
      // The front brakes turn with their wheels, yet do not spin.
      if (end === 'F')
        children.push({
          name: 'Steer_' + tag,
          translation: at,
          children: both.map((name) => ({ name, parts: cut(name, at) })),
        })
      else children.push(...both.map((name) => node(name, at)))
      children.push(node('Door_' + tag, [aside * sign, 0, hinge]))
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
  const light = Object.entries(LIGHT).map(([name, error]) => ({
    name,
    parts: [...whole.values()]
      .map((part) => lighter(part, error, !!part.t))
      .filter((part) => part.i.length),
  }))
  return {
    bytes: save(look, [{ name: 'Full', children }, ...light], {
      generator: 'scripts/raptor.mjs',
      press: MeshoptEncoder,
    }),
    light,
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const given = readFileSync(SOURCE.file)
  assert.equal(sha(given), SOURCE.sha256, SOURCE.file + ' değişti. Özgün dosyayı geri yükle.')
  const { bytes, light } = await build(given),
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
  console.log(light.map((l) => l.name + ' ' + many(l.parts)).join(' · '))
}
