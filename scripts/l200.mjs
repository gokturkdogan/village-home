// Makes assets/L200.glb, the Mitsubishi L200 of 2019 one drives, from the model the user gave.
// npm run l200
// The given file stays as it is. Its size, points and directions are kept, only triangles that change
// less than a third of a millimetre go, and those that ran the wrong way around are turned. It names its parts by what they are made of, so the doors,
// wheels, brakes and the steering wheel are picked out by where they lie. The file came without a
// dashboard picture and with most of its materials plain black, so those get the colours below. Two
// lighter versions join as in scripts/kamyonet.mjs.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'
import { Matrix3, Matrix4, Quaternion, Vector3 } from 'three'
import { open, save } from './araba-glb.mjs'
import { pieces, split as halve } from './araba-kes.mjs'
import { lighter } from './kamyonet.mjs'
import { SEATS, furnish } from './l200-ic.mjs'
import { HANDBRAKE, LEVER, live } from './l200-konsol.mjs'
import { DIALS, DIAL, PANEL } from '../src/l200-yazi.ts'

const sha = (bytes) => createHash('sha256').update(bytes).digest('hex')
export const SOURCE = {
    file: 'assets/l200-2019/L200.glb',
    sha256: '86698d7f961a2365adf9dedd870f4764078f2cdba12dda62bc1d501e28ed6a28',
  },
  TARGET = 'assets/L200.glb'
// The given car looks along +z like ours, in inches. Ours stands on the ground and has its middle
// between the axles.
export const INCH = 0.0254,
  MIDDLE = 0.2548
const UP = 0.0054
export const WHEELBASE = 3.0137,
  TRACK = 1.52,
  RADIUS = 0.3852,
  // How far the steering wheel leans back, and the hinges of the left doors: aside and ahead.
  LEAN = 0.406,
  HINGES = { F: [0.84, 0.975], R: [0.84, -0.165] }
// How far a lighter version may leave the shape, metres. `Full` also keeps its directions: one that
// turns by a tenth counts like a quarter of a millimetre.
const LIGHT = { Mid: 0.0016, Far: 0.014 },
  FINE = 0.0003,
  TURN = 0.0025

// Our materials: colour (sRGB), metal, roughness, varnish, and what is special. Paint, chrome, silver
// and the lamps have the colour of the file.
const SURFACES = {
  Paint: ['#0b0c0e', 0.6, 0.34, 1],
  Gloss: ['#0c0d0e', 0, 0.2],
  Plastic: ['#1b1c1e', 0, 0.58],
  Chassis: ['#101112', 0, 0.8],
  Shade: ['#060607', 0, 0.9],
  Silver: ['#dcdcdc', 1, 0.16],
  Chrome: ['#636466', 0.7, 0.12],
  Reflector: ['#c4c7ca', 1, 0.14],
  Mirror: ['#e4e8ea', 1, 0.04],
  Tyre: ['#141415', 0, 0.9],
  Disc: ['#9a9c9e', 0.8, 0.38],
  Caliper: ['#929292', 0.4, 0.4],
  Plate: ['#dfe0dc', 0, 0.45],
  Leather: ['#242528', 0, 0.5],
  Dash: ['#1e1f22', 0, 0.66],
  Carpet: ['#17181a', 0, 0.95],
  Lining: ['#85827b', 0, 0.92],
  // Of the cabin: silver trim, brushed plates, the middle of the seats, seams, belts and the lamps in
  // the ceiling.
  Satin: ['#d4d6d8', 0.85, 0.34],
  Brushed: ['#7d8083', 0.8, 0.44],
  Suede: ['#3b3c42', 0, 0.97],
  Thread: ['#a3a7ad', 0, 0.8],
  Belt: ['#1d1e21', 0, 0.9],
  Buckle: ['#b3160f', 0, 0.42],
  Dome: ['#d9d8d0', 0, 0.32],
  // The signs on the keys, lit from behind. src/l200-yazi.ts draws them.
  Labels: ['#ffffff', 0, 0.5, 0, { alpha: 1, glow: 0.55 }],
  // The dials, the screen and the climate. src/l200-ekran.ts draws on them.
  Gauges: ['#050608', 0, 0.4, 0, { glow: 0.8 }],
  Glass: ['#0b0f12', 0.1, 0.07, 0, { alpha: 0.5 }],
  Windscreen: ['#3a474e', 0.1, 0.07, 0, { alpha: 0.29 }],
  Lens: ['#dfe7ea', 0, 0.05, 0, { alpha: 0.13 }],
  'Red glass': ['#7c0a0d', 0, 0.08, 0, { alpha: 0.42 }],
  // Dark until the lamps are on.
  'Head lamp': ['#aab4ba', 0.3, 0.06, 0, { glow: 0 }],
  'Day lamp': ['#d9dfe0', 0, 0.3, 0, { glow: 0 }],
  'Turn lamp': ['#d1922f', 0, 0.3],
  'Tail lamp': ['#a80d08', 0, 0.3, 0, { glow: 0 }],
  'Brake lamp': ['#8f0808', 0, 0.3, 0, { glow: 0 }],
  'Reverse lamp': ['#c4c7ca', 0.9, 0.16, 0, { glow: 0 }],
}
// What the materials of the file become.
const KNOWN = {
    body: 'Paint',
    black_m: 'Gloss',
    silver: 'Silver',
    chrome: 'Chrome',
    material: 'Plastic',
    interior: 'Leather',
    glass: 'Lens',
    d_glass: 'Glass',
    r_glass: 'Red glass',
    material_8: 'Brake lamp',
    r_lights: 'Tail lamp',
    o_glass: 'Turn lamp',
    matte_glass: 'Day lamp',
    black: 'Shade',
    tire_mat1: 'Tyre',
    plate: 'Plate',
    brakes1: 'Disc',
    silver_d: 'Caliper',
  },
  // The same material does different things in different parts.
  SPECIAL = [
    [/^gum_02$/, 'Chassis'],
    [/^chrome_13$/, 'Mirror'],
    // Behind the glass of the lamps.
    [/^chrome_(0[125-9]|17|2[0-5])$/, 'Reflector'],
    [/^glass_06$/, 'Head lamp'],
    [/^glass_08$/, 'Reverse lamp'],
    [/^glass_09$/, 'Brake lamp'],
    [/^red_02$/, 'Tail lamp'],
    // The turn signals in the side mirrors.
    [/^matte_glass_02$/, 'Plastic'],
  ],
  // What turns with a wheel, and what stands beside it.
  WHEEL = /^(tire_mat1_0[1235]|silver_0[6-9]|black_m_(0[4-9]|1[01])|chrome_(1[5689])|gum_(2[2-9]))$/,
  BRAKE = /^(brakes1|silver_d)_|^gum_(09|10|18|19|20|21|30|31)$/,
  // Where doors have a piece: skin, mirror, frames, handles, lining and glass.
  DOOR = /^(body_02|gum_0[46]|chrome_1[0-4]|matte_glass_02|interior_01|d_glass_01)$/

const near = (v, want) => Math.abs(v - want) < 0.003
// From here to `build` all places are those of the given file, in metres.
// The pieces of a door lie on the side of the car, between the gaps around it.
function door(part, { low, high }) {
  const inner = Math.max(low[0], -high[0]),
    side = low[0] > 0 ? 'L' : 'R'
  // The bolster of the rear seat comes close, the linings of the doors lie farther out.
  if (inner < (part === 'interior_01' ? 0.69 : 0.6) || low[1] < 0.49) return
  if (low[2] > 0.07 && high[2] < 1.28) return 'Door_F' + side
  if (low[2] > -0.845 && high[2] < 0.125) return 'Door_R' + side
}
// The cabin is one material in the file. What its pieces are is told by their lowest corners.
function cabin(piece, { p, n, i }) {
  const { low, high } = piece,
    is = (...want) => want.every((v, a) => near(low[a], v)),
    mean = (list, f, a) => [0, 1, 2].reduce((s, k) => s + list[i[f + k] * 3 + a], 0) / 3
  if (is(0.177, 1.058, 0.741)) return () => 'Leather'
  // The hood of the dials. Their face is the one flat plane in it, turned to the driver.
  if (is(0.139, 1.153, 0.958))
    return (f) => {
      const depth = FACE.way[1] * mean(p, f, 1) + FACE.way[2] * mean(p, f, 2) - FACE.depth
      return Math.abs(depth) < 0.0025 && mean(n, f, 2) < -0.85 ? 'Gauges' : 'Dash'
    }
  // Dashboard with the console, and the column.
  if (is(-0.761, 0.616, 0.141) || is(0.263, 1.059, 0.835)) return () => 'Dash'
  // The mirror and its foot.
  if (is(-0.111, 1.535, 0.825)) return (f) => (mean(n, f, 2) < -0.9 ? 'Mirror' : 'Plastic')
  if (is(-0.024, 1.563, 0.846)) return () => 'Plastic'
  if (is(-0.83, 0.603, -0.617)) return () => 'Carpet'
  // Walls, pillars and roof hang together.
  if (is(-0.812, 0.572, -0.922)) return (f) => (mean(p, f, 1) > 1.24 ? 'Lining' : 'Dash')
  // The linings of the doors.
  if (Math.max(low[0], -high[0]) > 0.69) return () => 'Dash'
  return () => 'Leather'
}
// The lowest corners of what the new parts of the cabin lie on.
const UNDER = {
  dash: [[-0.761, 0.616, 0.141]],
  walls: [[-0.812, 0.572, -0.922]],
  cushions: [
    [0.147, 0.796, 0.248],
    [-0.598, 0.796, 0.248],
  ],
  backs: [
    [0.127, 0.783, -0.019],
    [-0.619, 0.783, -0.019],
  ],
  'rear cushions': [
    [0.142, 0.744, -0.519],
    [-0.62, 0.744, -0.519],
  ],
  'rear backs': [
    [0.075, 0.738, -0.701],
    [-0.689, 0.738, -0.701],
  ],
  'rear tops': [
    [0.075, 1.077, -0.86],
    [-0.689, 1.077, -0.86],
  ],
  'front doors': [[0.726, 0.577, 0.213]],
  'rear doors': [[0.696, 0.572, -0.651]],
}
// Where the given dashboard gives way: behind the vents at its ends, and below the new console.
const hollow = (x, y, z) =>
  Math.max(
    Math.min(0.064 - Math.abs(Math.abs(x) - 0.663), 0.031 - Math.abs(y - 1.108), 1.01 - z),
    Math.min(0.1 - Math.abs(x), z - 0.355, 0.86 - z, y - 0.845),
  )
const WHEEL_LOW = [0.177, 1.058, 0.741],
  FACE = { way: [0, 0.3955, -0.9184], depth: -0.4748, aside: [0.155, 0.506], up: [1.157, 1.284] }

// Two homes that are no nodes: the pieces that were cut, and the same pieces as they came.
const CUT = 'Cut',
  PLAIN = 'Plain'
// Every part of the given car under the name of what it belongs to.
function parts({ json, meshes }) {
  const sorted = new Map(),
    walk = (k, above, path) => {
      const { name, matrix, translation, rotation, scale, mesh, children = [] } = json.nodes[k],
        own = matrix
          ? new Matrix4().fromArray(matrix)
          : new Matrix4().compose(
              new Vector3(...(translation ?? [0, 0, 0])),
              new Quaternion(...(rotation ?? [0, 0, 0, 1])),
              new Vector3(...(scale ?? [1, 1, 1])),
            )
      own.premultiply(above)
      // Below five nodes of the export comes that of the part, with a number of its own at the end.
      for (const { material, p, n, i } of meshes[mesh] ?? []) {
        const part = path[5].replace(/_\d+$/, '')
        if (!sorted.has(part))
          sorted.set(part, { given: json.materials[material].name, p: [], n: [], i: [] })
        const to = sorted.get(part),
          from = to.p.length / 3,
          straight = new Matrix3().getNormalMatrix(own),
          v = new Vector3()
        for (let a = 0; a < p.length; a += 3) {
          to.p.push(...v.fromArray(p, a).applyMatrix4(own).multiplyScalar(INCH).toArray())
          to.n.push(...v.fromArray(n, a).applyMatrix3(straight).normalize().toArray())
        }
        // A quarter of the triangles of the file run against their own directions and would be lit from
        // behind.
        for (let f = 0; f < i.length; f += 3) {
          const [a, b, c] = [0, 1, 2].map((k) => i[f + k] + from),
            [u, w, way] = [new Vector3(), new Vector3(), new Vector3()]
          v.fromArray(to.p, a * 3)
          u.fromArray(to.p, b * 3).sub(v)
          w.fromArray(to.p, c * 3).sub(v)
          for (const q of [a, b, c]) way.add(v.fromArray(to.n, q * 3))
          to.i.push(a, ...(u.cross(w).dot(way) < 0 ? [c, b] : [b, c]))
        }
      }
      for (const n of children) walk(n, own, [...path, name])
    }
  for (const k of json.scenes[json.scene ?? 0].nodes) walk(k, new Matrix4(), [])

  const found = new Map(),
    // The pieces that l200-ic.mjs puts something on.
    inside = { given: sorted.get('interior_01'), pieces: {} },
    add = (home, material, { p, n, i }, faces) => {
      if (!found.has(home)) found.set(home, new Map())
      const all = found.get(home)
      if (!all.has(material))
        all.set(material, { p: [], n: [], t: material === 'Gauges' ? [] : undefined, i: [] })
      const to = all.get(material),
        ids = new Map()
      for (const f of faces)
        for (const v of [i[f], i[f + 1], i[f + 2]]) {
          if (!ids.has(v)) {
            ids.set(v, to.p.length / 3)
            to.p.push(...p.slice(v * 3, v * 3 + 3))
            to.n.push(...n.slice(v * 3, v * 3 + 3))
            if (to.t) {
              const [x, y] = p.slice(v * 3, v * 3 + 2),
                { aside, up } = FACE,
                [left, top, right, bottom] = live(PANEL.dials)
              to.t.push(
                left + ((aside[1] - x) / (aside[1] - aside[0])) * (right - left),
                top + ((up[1] - y) / (up[1] - up[0])) * (bottom - top),
              )
            }
          }
          to.i.push(ids.get(v))
        }
    }
  for (const [name, part] of sorted) {
    assert(part.given in KNOWN, 'Bilinmeyen malzeme: ' + part.given)
    const plain = SPECIAL.find(([is]) => is.test(name))?.[1] ?? KNOWN[part.given]
    for (const piece of pieces(part)) {
      const { low, high, faces } = piece,
        corner = (low[2] + high[2] > 0 ? 'F' : 'R') + (low[0] + high[0] > 0 ? 'L' : 'R')
      let home = 'Coachwork',
        of = () => plain
      if (WHEEL.test(name)) home = 'Wheel_' + corner
      else if (BRAKE.test(name)) home = 'Brake_' + corner
      else if (DOOR.test(name)) home = door(name, piece) ?? home
      if (name === 'interior_01') {
        of = cabin(piece, part)
        for (const [name, lows] of Object.entries(UNDER))
          if (lows.some((corner) => corner.every((v, a) => near(low[a], v))))
            (inside.pieces[name] ??= []).push(piece)
        // What is cut belongs to the whole car only. The lighter versions take the piece as it came.
        const whole = ({ i }) => Array.from({ length: i.length / 3 }, (_, k) => k * 3),
          last = (name) => inside.pieces[name]?.at(-1) === piece
        if (last('dash')) {
          const { outside: kept } = halve(part, faces, hollow, 0.012)
          add(CUT, 'Dash', kept, whole(kept))
          add(PLAIN, 'Dash', part, faces)
          continue
        }
        // The seats have another cover between their seams, where they face whoever sits there.
        const seat = SEATS.find(({ on }) => last(on))
        if (seat) {
          const { lie, aside, ends } = seat,
            { inside: middle, outside: rest } = halve(
              part,
              faces,
              (x, y, z) => {
                const to = lie ? z : y
                return Math.min(
                  Math.abs(x) - aside[0],
                  aside[1] - Math.abs(x),
                  to - ends[0] + 0.01,
                  ends[1] + 0.004 - to,
                )
              },
              0.012,
            ),
            front = (f) => middle.n[middle.i[f] * 3 + (lie ? 1 : 2)] > 0
          add(CUT, 'Leather', rest, whole(rest))
          add(
            CUT,
            'Leather',
            middle,
            whole(middle).filter((f) => !front(f)),
          )
          add(CUT, 'Suede', middle, whole(middle).filter(front))
          add(PLAIN, 'Leather', part, faces)
          continue
        }
        if (WHEEL_LOW.every((v, a) => near(low[a], v))) home = 'Steering_Wheel'
      }
      if (name === 'd_glass_01' && low[2] > 0.6) of = () => 'Windscreen'
      // The lower bowl of the tail lamp belongs to the white light.
      if (name === 'chrome_21' && high[1] < 1.05) of = () => 'Reverse lamp'
      const split = new Map()
      for (const f of faces) {
        const material = of(f)
        if (!split.has(material)) split.set(material, [])
        split.get(material).push(f)
      }
      for (const [material, own] of split) add(home, material, part, own)
    }
  }
  // Below the dashboard one could look through to the grille. A dark wall with a slope for the feet.
  const wall = { p: [], n: [], i: [] },
    line = [
      [0.585, 1.06],
      [0.76, 1.235],
      [1.14, 1.245],
    ]
  for (const [k, [y, z]] of line.slice(1).entries()) {
    const [by, bz] = line[k],
      way = new Vector3(0, z - bz, by - y).normalize().toArray(),
      from = wall.p.length / 3
    wall.p.push(-0.825, by, bz, 0.825, by, bz, 0.825, y, z, -0.825, y, z)
    for (let c = 0; c < 4; c++) wall.n.push(...way)
    wall.i.push(from, from + 2, from + 1, from, from + 3, from + 2)
  }
  add('Coachwork', 'Carpet', wall, [0, 3, 6, 9])
  return { found, inside }
}

// Points that agree in place and direction become one, then triangles go as long as neither the shape
// nor the shine on it changes.
function finer({ p, n, t, i, ...rest }) {
  const known = new Map(),
    at = [],
    way = [],
    of = Uint32Array.from(i, (v) => {
      const key = [0, 1, 2]
        .flatMap((a) => [Math.round(p[v * 3 + a] * 5e4), Math.round(n[v * 3 + a] * 250)])
        .join()
      let id = known.get(key)
      if (id === undefined) {
        known.set(key, (id = at.length / 3))
        at.push(...p.slice(v * 3, v * 3 + 3))
        way.push(...n.slice(v * 3, v * 3 + 3))
      }
      return id
    }).reduce((out, v, k, all) => {
      if (k % 3 === 2 && all[k - 2] !== all[k - 1] && all[k - 1] !== v && v !== all[k - 2])
        out.push(all[k - 2], all[k - 1], v)
      return out
    }, [])
  // The face of the dials keeps its places in the picture, and it is flat anyway.
  if (t) return { ...rest, p, n, t, i }
  const [less] = MeshoptSimplifier.simplifyWithAttributes(
    Uint32Array.from(of),
    Float32Array.from(at),
    3,
    Float32Array.from(way),
    3,
    [TURN, TURN, TURN],
    null,
    0,
    FINE,
    ['ErrorAbsolute'],
  )
  return { ...rest, p: at, n: way, t, i: less }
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
      ([name, [colour, metallicFactor, roughnessFactor, varnish, more = {}]]) => ({
        name,
        // Glass has two sides of its own.
        doubleSided: more.alpha === undefined,
        ...(more.alpha && { alphaMode: 'BLEND' }),
        pbrMetallicRoughness: {
          baseColorFactor: [...linear(colour), more.alpha ?? 1],
          metallicFactor,
          roughnessFactor,
        },
        ...(more.glow !== undefined && { emissiveFactor: [more.glow, more.glow, more.glow] }),
        ...(varnish && {
          extensions: {
            KHR_materials_clearcoat: { clearcoatFactor: varnish, clearcoatRoughnessFactor: 0.05 },
          },
        }),
      }),
    ),
  },
  images: [],
}

export async function build(bytes) {
  await Promise.all([MeshoptSimplifier.ready, MeshoptEncoder.ready])
  MeshoptSimplifier.useExperimentalFeatures = true
  const { found, inside } = parts(open(bytes)),
    names = Object.keys(SURFACES),
    // The parts of a node in our axes, seen from a place and turned back by the lean of the steering
    // wheel.
    cut = (name, [x, y, z] = [0, 0, 0], lean = 0) => {
      const back = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -lean),
        v = new Vector3()
      return [...found.get(name)].map(([material, { p, n, t, i }]) => {
        const out = { material: names.indexOf(material), p: [], n: [], t, i }
        for (let a = 0; a < p.length; a += 3) {
          v.set(p[a] - x, p[a + 1] + UP - y, p[a + 2] - MIDDLE - z).applyQuaternion(back)
          out.p.push(v.x, v.y, v.z)
          v.fromArray(n, a).applyQuaternion(back)
          out.n.push(v.x, v.y, v.z)
        }
        return out
      })
    },
    middle = (list) => {
      const ends = [0, 1, 2].map(() => [Infinity, -Infinity])
      for (const { p } of list)
        p.forEach((v, k) => {
          const e = ends[k % 3]
          e[0] = Math.min(e[0], v)
          e[1] = Math.max(e[1], v)
        })
      return ends.map(([a, b]) => (a + b) / 2)
    }
  // From farther away nobody sees what l200-ic.mjs adds, so the lighter versions go without it.
  const whole = new Map()
  for (const name of [...found.keys()].filter((name) => name !== CUT))
    for (const { material, p, n, i } of cut(name)) {
      if (!whole.has(material)) whole.set(material, { material, p: [], n: [], i: [] })
      const to = whole.get(material),
        from = to.p.length / 3
      for (const v of p) to.p.push(v)
      for (const v of n) to.n.push(v)
      for (const v of i) to.i.push(v + from)
    }
  const light = Object.entries(LIGHT).map(([name, error]) => ({
    name,
    parts: [...whole.values()].map((part) => lighter(part, error)).filter((part) => part.i.length),
  }))
  const body = found.get('Coachwork')
  for (const [material, { p, n, i }] of found.get(CUT)) {
    if (!body.has(material)) body.set(material, { p: [], n: [], i: [] })
    const to = body.get(material),
      from = to.p.length / 3
    for (const v of p) to.p.push(v)
    for (const v of n) to.n.push(v)
    for (const v of i) to.i.push(v + from)
  }
  // The wheel turns about the middle of its rim.
  const turn = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), LEAN),
    centre = new Vector3(...middle(cut('Steering_Wheel', undefined, LEAN)))
      .applyQuaternion(turn)
      .toArray()
  furnish(
    found,
    inside.given,
    inside.pieces,
    DIALS.map((x) => {
      const { way, depth, aside, up } = FACE,
        [, , wide, high] = PANEL.dials,
        y = up[1] - (DIAL.y / high) * (up[1] - up[0])
      return [
        aside[1] - (x / wide) * (aside[1] - aside[0]),
        y,
        (depth - way[1] * y) / way[2],
        (DIAL.r / wide) * (aside[1] - aside[0]),
      ]
    }),
  )
  const node = (name, translation, from = translation) => ({
      name,
      translation,
      parts: cut(name, from).map(finer),
    }),
    children = [{ name: 'Coachwork', parts: cut('Coachwork').map(finer) }]
  for (const [end, ahead] of [
    ['F', WHEELBASE / 2],
    ['R', -WHEELBASE / 2],
  ])
    for (const [side, sign] of [
      ['L', 1],
      ['R', -1],
    ]) {
      const tag = end + side,
        // The wheel turns about the middle of its tyre, which hangs on the axle as all of them do.
        tyre = cut('Wheel_' + tag).filter(({ material }) => names[material] === 'Tyre'),
        own = middle(tyre),
        at = [own[0], RADIUS, ahead],
        [aside, hinge] = HINGES[end]
      // The front brakes turn with their wheels, yet do not spin.
      if (end === 'F')
        children.push({
          name: 'Steer_' + tag,
          translation: at,
          children: ['Brake_' + tag, 'Wheel_' + tag].map((name) => ({
            name,
            parts: cut(name, own).map(finer),
          })),
        })
      else children.push(node('Brake_' + tag, at, own), node('Wheel_' + tag, at, own))
      children.push(node('Door_' + tag, [aside * sign, 0, hinge]))
    }
  // The lever of the gearbox and the handbrake move about places of their own.
  for (const [name, [x, y, z]] of [
    ['Shifter', LEVER],
    ['Handbrake', HANDBRAKE],
  ])
    children.push(node(name, [x, y + UP, z - MIDDLE]))
  children.push({
    name: 'Steering_Wheel',
    translation: centre,
    rotation: turn.toArray(),
    parts: cut('Steering_Wheel', centre, LEAN).map(finer),
  })

  return {
    bytes: save(look, [{ name: 'Full', children }, ...light], {
      generator: 'scripts/l200.mjs',
      press: MeshoptEncoder,
    }),
    full: children.flatMap((c) => [c, ...(c.children ?? [])]).flatMap((c) => c.parts ?? []),
    light,
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const given = readFileSync(SOURCE.file)
  assert.equal(sha(given), SOURCE.sha256, SOURCE.file + ' değişti. Özgün dosyayı geri yükle.')
  const { bytes, full, light } = await build(given),
    digest = sha(bytes),
    many = (list) => list.reduce((s, { i }) => s + i.length / 3, 0),
    target = process.argv[2] ?? TARGET
  writeFileSync(target, bytes)
  console.log(target, bytes.length, 'bayt', digest, `araba-${digest.slice(0, 16)}.bin`)
  console.log(
    [{ name: 'Full', parts: full }, ...light].map((l) => l.name + ' ' + many(l.parts)).join(' · '),
  )
}
