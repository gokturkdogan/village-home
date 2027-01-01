// Makes assets/Isuzu.glb and assets/L200.glb, the two pickups one drives, from the models the user gave.
// npm run kamyonet [-- isuzu | l200]
// The given files stay as they are. Their points, directions and materials are kept, the doors are cut
// out of the closed bodies and hang on hinges. Two lighter versions of the same car join, made by
// leaving out points nobody sees from there: `Mid` for a few steps away, `Far` for the other end of the
// garden. src/araba-model.ts draws them, src/araclar.ts says how they drive.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
// Comes with the types of Three.js, nothing new is installed for it.
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'
import { Quaternion, Vector3 } from 'three'
import { open, save } from './araba-glb.mjs'
import { doors } from './kamyonet-kapi.mjs'

const sha = (bytes) => createHash('sha256').update(bytes).digest('hex'),
  // The middle of a field of the palette of small parts, 8 across.
  field = (column, row) => [(column + 0.5) / 8, (row + 0.5) / 8]
// Places are [material, x, y, z] of the lowest corner of a piece on the left side, in metres.
export const CARS = {
  isuzu: {
    source: 'assets/isuzu/Isuzu.glb',
    sha256: '91c0474d58b0918216dd12ca9d3cdf3a6660916117e40a1972080d7972eb79f2',
    target: 'assets/Isuzu.glb',
    root: 'Isuzu',
    hinge: { front: [0.79, 1.318] },
    plan: {
      paint: 1,
      trim: 0,
      ring: [0, 0.611, 0.303, 0.126],
      seal: [0, 0.631, 0.958, 0.187],
      centre: [0.65, 0.8],
      // The strip ends in a tip below the hinge. The door does not.
      front: 1.3405,
      sill: 0.3165,
      belt: 0.95,
      inside: 0.69,
      near: 0.64,
      stay: [
        [0, 0.611, 0.303, 0.126], // the gap
        [7, 0.656, 0.857, 0.883], // a knob of the dash
        [2, 0.677, 0.577, 0.177], // belt and buckle
        [2, 0.652, 0.544, 0.28],
        [9, 0.659, 0.632, 0.286],
      ],
      extra: [[0, 0.631, 0.958, 0.187]], // the seal of the window
      hung: { front: [0.45, 0.8] },
      lock: { front: 0.72 },
      tones: { rubber: field(2, 0), lining: field(3, 1), black: field(3, 0), steel: field(1, 2) },
    },
  },
  l200: {
    source: 'assets/l200/L200.glb',
    sha256: 'b2d257f8dc2da35f201d4a52f7fc24f561d3649ebaeeea657b8b0a763c9db492',
    target: 'assets/L200.glb',
    root: 'L200',
    hinge: { front: [0.81, 1.045], rear: [0.81, 0.062] },
    plan: {
      paint: 1,
      trim: 0,
      ring: [0, 0.662, 0.407, -0.734],
      middle: [0, 0.667, 0.411, 0.069],
      seal: [4, 0.686, 1.124, -0.707],
      around: true,
      post: [0.03, 0.127],
      centre: [0.17, 0.95],
      front: 2,
      sill: 0,
      belt: 1.1,
      inside: 0.7,
      near: 0.612,
      stay: [
        [0, 0.662, 0.407, -0.734], // the gap
        [0, 0.634, 1.194, 0.528], // linings of the pillars
        [0, 0.619, 1.211, -0.931],
        [0, 0.648, 1.081, 0.875], // the end of the dash
        [9, 0.638, 0.731, 0.087], // a belt
        [9, 0.669, 1.651, -0.606], // the gutter of the roof
      ],
      extra: [
        [0, 0.667, 0.411, 0.069], // the gap in the middle goes with the rear door
        [4, 0.831, 1.153, 0.892], // the mirror reaches past the line
        [5, 0.839, 1.161, 0.899],
        [6, 0.834, 1.153, 0.922],
        [9, 0.831, 1.151, 0.92],
      ],
      hung: { front: [0.6, 0.95], rear: [0.6, 0.95] },
      lock: { front: 0.88, rear: 0.95 },
      tones: { rubber: field(6, 0), lining: field(5, 1), black: field(6, 1), steel: field(1, 0) },
    },
  },
}
// How far a lighter version may leave the shape, metres.
const LIGHT = { Mid: 0.0016, Far: 0.014 }

// All parts of the closed car as one list, with the wheels where they stand.
function laid({ json: { nodes }, meshes }, root) {
  const all = new Map(),
    lay = (k, place, turn) => {
      const { translation = [0, 0, 0], rotation = [0, 0, 0, 1], mesh, children = [] } = nodes[k],
        at = new Vector3(...translation).applyQuaternion(turn).add(place),
        way = turn.clone().multiply(new Quaternion(...rotation))
      for (const part of meshes[mesh] ?? []) {
        if (!all.has(part.material))
          all.set(part.material, {
            material: part.material,
            p: [],
            n: [],
            t: part.t ? [] : undefined,
            i: [],
          })
        const to = all.get(part.material),
          from = to.p.length / 3,
          v = new Vector3()
        for (let a = 0; a < part.p.length; a += 3) {
          to.p.push(...v.fromArray(part.p, a).applyQuaternion(way).add(at).toArray())
          to.n.push(...v.fromArray(part.n, a).applyQuaternion(way).toArray())
        }
        if (to.t) for (const c of part.t) to.t.push(c)
        for (const c of part.i) to.i.push(c + from)
      }
      for (const n of children) lay(n, at, way)
    }
  lay(root, new Vector3(), new Quaternion())
  return [...all.values()]
}
// Points at one place become one, then points go as long as the shape stays. What is left gets new
// directions: soft over a curve, hard over an edge. Only colours keep their place in a picture, the
// grain of leather is too fine to see from there.
const EDGE = Math.cos((38 * Math.PI) / 180)
export function lighter(part, error, coloured) {
  const ids = new Map(),
    p = [],
    t = coloured && part.t ? [] : undefined,
    of = Array.from(part.i, (v) => {
      const key = [0, 1, 2].map((a) => Math.round(part.p[v * 3 + a] * 2e4))
      if (t) key.push(...[0, 1].map((a) => Math.round(part.t[v * 2 + a] * 4096)))
      const name = key.join()
      let id = ids.get(name)
      if (id === undefined) {
        ids.set(name, (id = p.length / 3))
        p.push(...[0, 1, 2].map((a) => part.p[v * 3 + a]))
        if (t) t.push(part.t[v * 2], part.t[v * 2 + 1])
      }
      return id
    }),
    solid = []
  for (let k = 0; k < of.length; k += 3) {
    const [a, b, c] = of.slice(k, k + 3)
    if (a !== b && b !== c && c !== a) solid.push(a, b, c)
  }
  const [i] = MeshoptSimplifier.simplify(Uint32Array.from(solid), Float32Array.from(p), 3, 0, error, [
      'ErrorAbsolute',
      'Prune',
    ]),
    spot = (v) => new Vector3().fromArray(p, v * 3),
    faces = Array.from({ length: i.length / 3 }, (_, k) => {
      const [a, b, c] = [0, 1, 2].map((q) => spot(i[k * 3 + q]))
      return b.sub(a).cross(c.sub(a))
    }),
    around = new Map()
  faces.forEach((_, k) => {
    for (let q = 0; q < 3; q++) {
      const v = i[k * 3 + q]
      if (!around.has(v)) around.set(v, [])
      around.get(v).push(k)
    }
  })
  const out = { material: part.material, p: [], n: [], t: t && [], i: [] }
  faces.forEach((own, k) => {
    const flat = own.clone().normalize()
    for (let q = 0; q < 3; q++) {
      const v = i[k * 3 + q],
        n = new Vector3()
      for (const f of around.get(v)) if (faces[f].clone().normalize().dot(flat) > EDGE) n.add(faces[f])
      out.i.push(out.p.length / 3)
      out.p.push(...p.slice(v * 3, v * 3 + 3))
      out.n.push(...n.normalize().toArray())
      if (t) out.t.push(t[v * 2], t[v * 2 + 1])
    }
  })
  return out
}

export async function build(name, bytes) {
  const { root: title, plan, hinge } = CARS[name],
    car = open(bytes),
    { nodes } = car.json,
    at = (name) => nodes.findIndex((n) => n.name === name),
    cut = doors(car.meshes[nodes[at('Coachwork')].mesh], plan),
    keep = (k) => {
      const { name, translation, rotation, mesh, children = [] } = nodes[k]
      return {
        name,
        translation,
        rotation,
        parts: name === 'Coachwork' ? cut.body : mesh === undefined ? undefined : car.meshes[mesh],
        children: children.map(keep),
      }
    },
    root = keep(at(title)),
    // The middle between the axles is the middle of the car.
    spot = (name) => nodes[at(name)].translation[2],
    middle = (spot('Steer_FL') + spot('Wheel_RL')) / 2
  root.name = 'Full'
  for (const [tag, { side, name, parts }] of Object.entries(cut.doors)) {
    const [x, z] = hinge[name],
      by = [x * side, 0, z]
    root.children.push({
      name: 'Door_' + tag,
      translation: by,
      parts: [...parts.values()].map((part) => ({ ...part, p: part.p.map((v, k) => v - by[k % 3]) })),
    })
  }
  for (const part of root.children) {
    const [x, y, z] = part.translation ?? [0, 0, 0]
    part.translation = [x, y, z - middle]
  }
  await Promise.all([MeshoptSimplifier.ready, MeshoptEncoder.ready])
  // Needed to drop small loose pieces.
  MeshoptSimplifier.useExperimentalFeatures = true
  const whole = laid(car, at(title)),
    light = Object.entries(LIGHT).map(([name, error]) => ({
      name,
      translation: [0, 0, -middle],
      parts: whole
        .map((part) =>
          lighter(
            part,
            error,
            !!car.json.materials[part.material].pbrMetallicRoughness.baseColorTexture,
          ),
        )
        .filter((part) => part.i.length),
    }))
  return {
    bytes: save(car, [root, ...light], { generator: 'scripts/kamyonet.mjs', press: MeshoptEncoder }),
    cut,
    light,
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const asked = process.argv.slice(2).filter((a) => a in CARS)
  for (const name of asked.length ? asked : Object.keys(CARS)) {
    const { source, sha256, target } = CARS[name],
      given = readFileSync(source)
    assert.equal(sha(given), sha256, source + ' değişti. Özgün dosyayı geri yükle.')
    const { bytes, cut, light } = await build(name, given),
      digest = sha(bytes),
      many = (parts) => parts.reduce((s, { i }) => s + i.length / 3, 0)
    writeFileSync(process.env.HEDEF ? process.env.HEDEF + '/' + name + '.glb' : target, bytes)
    console.log(target, bytes.length, 'bayt', digest, `araba-${digest.slice(0, 16)}.bin`)
    console.log(light.map((l) => l.name + ' ' + many(l.parts)).join(' · '), cut.log)
  }
}
