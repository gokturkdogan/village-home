// Makes assets/Kopek.glb, the chihuahua of the house, from the model the user gave.
// npm run kopek
// The given file stays as it is. It came without any colour, so the coat is painted here after the
// photo of the user's own dog: a fawn back, a pale face, white throat, chest and belly, a brown nose,
// dark rims and brown stains around the eyes, pink inside the ears. It came as one piece that cannot
// move either, so scripts/kopek-iskelet.mjs hangs its skin on bones. The fourth colour is how much of
// the sky each point sees past the body itself. src/kopek.ts lights it from that, wherever it runs.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'
import { BONES, LONG, SIZE, lay } from '../src/kopek-kemik.ts'
import { open } from './araba-glb.mjs'
import { all, between, lid, lips, mouth, sleeve, tongue, weigh } from './kopek-iskelet.mjs'

const sha = (bytes) => createHash('sha256').update(bytes).digest('hex')
export const SOURCE = {
    file: 'assets/chihuahua/Dog-Chihuahua.glb',
    sha256: 'a32ed7f2698f439a5a645ffa3a4a8221529c4d2205393c7ca2b2a29b0fe55074',
  },
  TARGET = 'assets/Kopek.glb'
// The given dog: x across with its middle at MID, y from the nose to the tail, z up from the ground.
// One of its units is SIZE centimetres here, which makes it 24 cm high at the shoulder.
const MID = 1.3157,
  EYES = [0.8735, 1.7575].map((x) => [x, 0.597, 3.571])
// Triangles up close and from some steps away.
const MANY = { Köpek: 90000, 'Köpek uzaktan': 6000 }

function unit(v) {
  const n = Math.hypot(...v) || 1
  return v.map((k) => k / n)
}
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  // From 0 at `a` to 1 at `b`, either way around.
  ramp = (a, b, v) => {
    const t = Math.min(1, Math.max(0, (v - a) / (b - a)))
    return t * t * (3 - 2 * t)
  },
  // 1 inside a ball or an egg around `c`, 0 from its skin on.
  spot = (p, c, r, soft = 0.5) =>
    ramp(1, 1 - soft, Math.hypot(...p.map((v, a) => (v - c[a]) / (r[a] ?? r)))),
  // Screen colours to light.
  light = (rgb) => rgb.map((v) => (v <= 10.3 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4)),
  blend = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k)

// Smooth noise around 0, up to 1.
function grain(x, y, z) {
  const [i, j, k] = [x, y, z].map(Math.floor),
    at = (a, b, c) => {
      let h = Math.imul(a, 374761393) ^ Math.imul(b, 668265263) ^ Math.imul(c, 1274126177)
      h = Math.imul(h ^ (h >>> 13), 1103515245)
      return ((h ^ (h >>> 16)) >>> 0) / 2147483648 - 1
    },
    [u, v, w] = [x - i, y - j, z - k].map((t) => t * t * (3 - 2 * t)),
    line = (b, c) => at(i, b, c) * (1 - u) + at(i + 1, b, c) * u,
    face = (c) => line(j, c) * (1 - v) + line(j + 1, c) * v
  return face(k) * (1 - w) + face(k + 1) * w
}

// The coat, read from the photo.
const COAT = Object.fromEntries(
  Object.entries({
    fawn: [219, 182, 139],
    rich: [203, 158, 112],
    cream: [233, 209, 175],
    pale: [232, 207, 170],
    white: [243, 235, 223],
    nose: [134, 94, 90],
    nostril: [44, 26, 25],
    lip: [92, 66, 58],
    mouth: [84, 40, 38],
    rim: [50, 31, 24],
    stain: [160, 106, 74],
    pink: [205, 148, 140],
    skin: [214, 170, 144],
    claw: [158, 134, 118],
  }).map(([name, rgb]) => [name, light(rgb)]),
)
// `p` and `n`: place and direction in the axes of the given file.
function coat(p, n) {
  const [x, y, z] = p,
    side = Math.abs(x - MID),
    out = n[0] * Math.sign(x - MID),
    wild = grain(x * 2.3, y * 2.3, z * 2.3),
    rough = grain(x * 9, y * 6, z * 9)
  let c = COAT.fawn
  const over = (colour, k) => (c = blend(c, COAT[colour], Math.min(1, Math.max(0, k))))
  const head = ramp(1.75, 1.2, y) * ramp(2.75, 3.05, z + 0.25 * ramp(1.3, 0.6, y)),
    leg = ramp(1.75, 1.35, z)
  // Darker along the back, the thighs and the sides of the neck, paler down the flanks.
  over('rich', (0.42 + 0.45 * wild) * ramp(1.9, 2.7, z) * (1 - head))
  over('cream', 0.75 * ramp(2.35, 1.6, z + 0.15 * wild))
  // The legs, cream outside and nearly white inside, down to white paws.
  over('cream', 0.8 * leg)
  over('white', 0.75 * leg * ramp(0.1, -0.5, out))
  over('white', 0.75 * ramp(0.5, 0.14, z + 0.05 * wild))
  over('skin', 0.5 * spot(p, [x, 6.13, 0.97], [1, 0.16, 0.2], 0.9))
  over('skin', 0.35 * spot(p, [x, 2.9, 1.42], [1, 0.12, 0.14], 0.9))
  // Belly and the fold before the thighs.
  over(
    'white',
    0.95 * ramp(0.05, -0.55, n[2] + 0.12 * wild) * ramp(2.3, 1.85, z) * ramp(5.9, 5.3, y) * (1 - head),
  )
  over('white', 0.7 * spot(p, [x, 5.1, 1.72], [1, 0.42, 0.3], 0.9) * ramp(0.95, 0.4, out))
  // Throat and chest. The fawn of the neck comes forward on both sides.
  const front = ramp(3, 2.3, y) * ramp(1.35, 1.6, z),
    bib = 0.66 - 0.16 * ramp(2.2, 2.9, z) + 0.1 * wild + 0.05 * rough
  over('cream', 0.5 * front * ramp(0.2, -0.4, n[1]))
  over('white', 0.95 * front * ramp(bib, bib - 0.28, side) * ramp(0.35, -0.25, n[1]))
  // The tail is paler below and at its tip.
  const tail = ramp(6.1, 6.35, y)
  over('cream', tail * (0.7 * ramp(0.1, -0.5, n[2]) + 0.5 * ramp(6.8, 7.1, y)))

  // The face: pale above, white below the eyes and along the muzzle.
  if (head > 0) {
    const back = ramp(0.75, 1.55, y)
    over('pale', head * (0.95 - 0.5 * back + 0.25 * wild))
    over('white', 0.9 * head * ramp(3.48, 3.22, z + 0.08 * wild + 0.14 * back))
    over('white', 0.75 * head * ramp(0.55, 0.38, y))
    for (const [ex, ey, ez] of EYES) {
      const s = Math.sign(ex - MID)
      over('white', 0.85 * spot(p, [ex - s * 0.02, ey - 0.08, ez + 0.24], [0.27, 0.4, 0.14], 0.9))
      over('stain', 0.85 * spot(p, [ex - s * 0.03, ey - 0.02, ez - 0.2], [0.25, 0.34, 0.14], 0.85))
      over('stain', 0.8 * spot(p, [ex - s * 0.19, ey - 0.1, ez - 0.06], [0.11, 0.24, 0.13], 0.9))
      // Only the lids, not the skin that lies on the ball beside them.
      const ahead = dot(unit([x - ex, y - ey, z - ez]), unit([0.42 * s, -1, 0.02]))
      over(
        'rim',
        0.95 * ramp(0.208, 0.182, Math.hypot(x - ex, y - ey, z - ez)) * ramp(0.12, 0.3, ahead),
      )
    }
  }
  // Ears: pink inside behind pale hair, fawn outside.
  const ear = ramp(0, 0.06, side - 0.72 + 0.42 * (z - 3.72)) * ramp(3.68, 3.76, z) * ramp(1.25, 1.4, y)
  if (ear > 0) {
    const inside = 0.78 * out - 0.62 * n[1]
    c = blend(c, blend(COAT.fawn, COAT.cream, 0.25 + 0.3 * wild), ear)
    over('pink', ear * ramp(0.15, 0.6, inside) * (0.95 + 0.25 * rough))
    over('white', ear * ramp(0.1, 0.5, inside) * ramp(4.12, 3.86, z + 0.08 * rough) * 0.75)
    // Where it goes into the head.
    over('stain', 0.7 * spot([side, y, z], [0.72, 1.56, 4.06], [0.12, 0.16, 0.16], 0.9))
  }
  // The dark skin around nose and mouth shows through thin white hair.
  const gap = z - (side < 0.1 && y < 0.15 ? 3.2 - 0.6 * side : lips(y))
  if (y < 0.75 && z < 3.55 && side < 0.5) {
    const near = ramp(0.5, 0.1, y)
    over('lip', 0.75 * near * ramp(0.26, 0.06, side) * ramp(0.2, 0.04, Math.abs(gap)))
    over('lip', 0.25 * near * (1 + 1.4 * rough))
    over('lip', 0.85 * ramp(0.6, 0.45, y) * ramp(0.03, 0.006, Math.abs(gap)))
    over('mouth', 0.8 * ramp(0.62, 0.5, y) * ramp(0.016, 0.003, Math.abs(gap)))
    over('lip', 0.4 * ramp(0.5, 0.15, y) * ramp(0.02, -0.06, gap))
    over('nose', spot(p, [MID, 0.02, 3.392], [0.212, 0.2, 0.142], 0.22))
    over(
      'nostril',
      0.9 * ramp(0.02, 0.008, side) * ramp(3.18, 3.2, z) * ramp(3.36, 3.3, z) * ramp(0.16, 0.1, y),
    )
    over(
      'nostril',
      spot([side, 0, z], [0.085, 0, 3.362], [0.052, 1, 0.036], 0.45) * ramp(0.16, 0.12, y),
    )
  }
  // Claws.
  for (const tip of [2.19, 5.245])
    over(
      'claw',
      0.8 * ramp(tip + 0.03, tip - 0.02, y) * ramp(0.16, 0.1, z) * ramp(tip - 0.3, tip - 0.2, y),
    )
  // Short hair, lying back along the body and down the legs.
  const bare = spot(p, [MID, 0.02, 3.392], [0.23, 0.22, 0.16], 0.2),
    down = ramp(1.5, 1.1, z),
    hair =
      grain(x * 17, y * 4, z * 17) * (1 - down) +
      grain(x * 17, y * 17, z * 4) * down +
      0.7 * grain(x * 33, y * 9, z * 33)
  return c.map((v) => v * (1 + 0.13 * hair * (1 - bare)))
}
// Dark brown eyes that look ahead, a little of the sky in them.
function eye(p, k) {
  const s = k ? 1 : -1,
    way = unit(minus(p, EYES[k])),
    gaze = unit([0.42 * s, -1, 0.02]),
    angle = (d) => (Math.acos(Math.min(1, dot(way, d))) * 180) / Math.PI,
    off = angle(gaze)
  let c = light([66, 46, 36])
  c = blend(c, light([92, 66, 50]), ramp(44, 30, off) * 0.7)
  c = blend(c, light([13, 10, 11]), ramp(27, 21, off))
  c = blend(c, light([24, 17, 15]), ramp(46, 54, off))
  c = blend(c, light([128, 146, 172]), 0.34 * ramp(0.05, 0.75, way[2]))
  return blend(c, [1, 1, 1], ramp(13, 7, angle(unit([0.42 * s - 0.2, -1, 0.36]))))
}

// The given triangles with one point per place. Each eye hangs on its own.
function whole(given) {
  const ids = new Map(),
    p = [],
    n = [],
    i = []
  for (const [part] of given)
    for (const v of part.i) {
      const at = [0, 1, 2].map((a) => part.p[v * 3 + a]),
        key = at.map((c) => Math.round(c * 1e4)).join()
      let id = ids.get(key)
      if (id === undefined) {
        ids.set(key, (id = p.length))
        p.push(at)
        n.push([0, 0, 0])
      }
      for (let a = 0; a < 3; a++) n[id][a] += part.n[v * 3 + a]
      i.push(id)
    }
  const to = p.map((_, k) => k),
    root = (k) => {
      while (to[k] !== k) k = to[k] = to[to[k]]
      return k
    }
  for (let f = 0; f < i.length; f += 3) {
    to[root(i[f])] = root(i[f + 1])
    to[root(i[f + 1])] = root(i[f + 2])
  }
  const sizes = new Map()
  p.forEach((_, k) => sizes.set(root(k), (sizes.get(root(k)) ?? 0) + 1))
  const ball = p.map((at, k) => (sizes.get(root(k)) > 5000 ? -1 : at[0] < MID ? 0 : 1))
  return { p, n: n.map(unit), i: Uint32Array.from(i), ball }
}

// Fewer triangles where neither shape nor colour needs them.
function fewer({ p, c, i, ball }, triangles, keepEyes) {
  const [index] = MeshoptSimplifier.simplifyWithAttributes(
      i,
      Float32Array.from(p.flat()),
      3,
      Float32Array.from(c.flatMap((rgb) => rgb.map(Math.sqrt))),
      3,
      [0.35, 0.35, 0.35],
      keepEyes ? Uint8Array.from(ball, (k) => (k < 0 ? 0 : 1)) : null,
      triangles * 3,
      0.05,
    ),
    ids = new Map()
  const faces = Array.from(index, (v) => {
    if (!ids.has(v)) ids.set(v, ids.size)
    return ids.get(v)
  })
  return { points: [...ids.keys()], faces }
}

// Whether something stands in the way of a ray, up to `reach` times its length: boxes in boxes around
// triangles.
function blocker(p, faces) {
  const all = []
  for (let f = 0; f < faces.length; f += 3) {
    const [a, b, c] = [0, 1, 2].map((q) => p[faces[f + q]])
    all.push({
      a,
      u: minus(b, a),
      v: minus(c, a),
      mid: a.map((v, k) => (v + b[k] + c[k]) / 3),
      pts: [a, b, c],
    })
  }
  const grow = (list) => {
    const low = [0, 1, 2].map((k) => Math.min(...list.flatMap(({ pts }) => pts.map((q) => q[k])))),
      high = [0, 1, 2].map((k) => Math.max(...list.flatMap(({ pts }) => pts.map((q) => q[k]))))
    if (list.length < 6) return { low, high, list }
    const axis = [0, 1, 2].reduce((m, k) => (high[k] - low[k] > high[m] - low[m] ? k : m), 0),
      sorted = list.sort((a, b) => a.mid[axis] - b.mid[axis]),
      half = sorted.length >> 1
    return { low, high, kids: [grow(sorted.slice(0, half)), grow(sorted.slice(half))] }
  }
  const tree = grow(all)
  const hits = (box, o, d, reach) => {
    let near = 0,
      far = reach
    for (let k = 0; k < 3; k++) {
      const a = (box.low[k] - o[k]) / d[k],
        b = (box.high[k] - o[k]) / d[k]
      near = Math.max(near, Math.min(a, b))
      far = Math.min(far, Math.max(a, b))
    }
    if (near > far) return false
    if (box.kids) return hits(box.kids[0], o, d, reach) || hits(box.kids[1], o, d, reach)
    return box.list.some(({ a, u, v }) => {
      const h = cross(d, v),
        det = dot(u, h)
      if (Math.abs(det) < 1e-12) return false
      const s = minus(o, a),
        m = dot(s, h) / det
      if (m < 0 || m > 1) return false
      const q = cross(s, u),
        w = dot(d, q) / det
      const t = dot(v, q) / det
      return w >= 0 && m + w <= 1 && t > 1e-4 && t < reach
    })
  }
  return (o, d, reach = 1e9) => hits(tree, o, d, reach)
}
// Even directions around a point.
const AROUND = Array.from({ length: 180 }, (_, k) => {
  const up = 1 - (2 * k + 1) / 180,
    r = Math.sqrt(1 - up * up),
    a = k * Math.PI * (3 - Math.sqrt(5)) + 0.1
  return [r * Math.cos(a), up, r * Math.sin(a)]
})
// How much of what is around it a point sees past the body, 0 to 1.
function sees(at, n, hidden) {
  const from = at.map((v, k) => v + n[k] * 0.0025)
  let most = 0,
    free = 0
  for (const d of AROUND) {
    const w = dot(n, d)
    if (w <= 0.02) continue
    most += w
    if (!hidden(from, d)) free += w
  }
  return free / most
}
// Directions turn into the scene as places do, without the way from the nose.
const turn = ([x, y, z]) => [-x, z, y]

// The shadow on the ground: how much of the sky the trunk takes from it. The paws have their own,
// src/kopek.ts draws them. Its alpha counts.
function shadow(hidden) {
  const N = 36,
    R = 0.46,
    p = [],
    n = [],
    c = [],
    i = []
  for (let b = 0; b <= N; b++)
    for (let a = 0; a <= N; a++) {
      const [u, v] = [(a / N) * 2 - 1, (b / N) * 2 - 1],
        at = [u * R, 0.004, v * R]
      let sky = 0,
        most = 0
      for (const d of AROUND) {
        if (d[1] < 0.03) continue
        most += d[1]
        if (!hidden(at, d)) sky += d[1]
      }
      p.push(at)
      n.push([0, 1, 0])
      c.push([
        0.004,
        0.006,
        0.004,
        ramp(1, 0.55, Math.hypot(u, v)) * Math.min(0.85, 1.05 * (1 - sky / most)),
      ])
      if (a < N && b < N) {
        const k = a + b * (N + 1)
        i.push(k, k + N + 1, k + 1, k + 1, k + N + 1, k + N + 2)
      }
    }
  return { p, n, c, faces: i }
}

// Places with 16 bits, which is 0.01 mm here, and colours with 16 bits for the dark eyes.
function write(parts) {
  const chunks = [],
    // Where the bones stand, each against its parent, all without a turn.
    spots = BONES.map(({ at }) => lay(at)),
    above = BONES.map(({ parent }) => BONES.findIndex(({ name }) => name === parent)),
    json = {
      asset: { version: '2.0', generator: 'scripts/kopek.mjs' },
      scene: 0,
      scenes: [{ nodes: [0, ...parts.map((_, k) => BONES.length + k)] }],
      extensionsUsed: ['KHR_materials_unlit', 'KHR_mesh_quantization'],
      extensionsRequired: ['KHR_mesh_quantization'],
      nodes: BONES.map(({ name }, k) => {
        const children = above.flatMap((up, c) => (up === k ? [c] : []))
        return {
          name,
          translation: spots[k].map((v, a) => v - (above[k] < 0 ? 0 : spots[above[k]][a])),
          ...(children.length && { children }),
        }
      }),
      meshes: [],
      skins: [],
      materials: ['Köpek', 'Köpek gölgesi'].map((name, k) => ({
        name,
        pbrMetallicRoughness: { metallicFactor: 0, roughnessFactor: 1 },
        ...(k && { alphaMode: 'BLEND' }),
        extensions: { KHR_materials_unlit: {} },
      })),
      accessors: [],
      bufferViews: [],
      buffers: [{ byteLength: 0 }],
    }
  let total = 0
  const view = (bytes, more) => {
    json.bufferViews.push({ buffer: 0, byteOffset: total, byteLength: bytes.length, ...more })
    chunks.push(bytes, Buffer.alloc(-bytes.length & 3))
    total += (bytes.length + 3) & ~3
    return json.bufferViews.length - 1
  }
  for (const { name, p, n, c, w, faces } of parts) {
    const low = [0, 1, 2].map((k) => p.reduce((m, v) => Math.min(m, v[k]), 9)),
      high = [0, 1, 2].map((k) => p.reduce((m, v) => Math.max(m, v[k]), -9)),
      mid = low.map((v, k) => (v + high[k]) / 2),
      half = Math.max(...low.map((v, k) => (high[k] - v) / 2)),
      // Neighbours in the list are neighbours on the dog.
      index = Uint32Array.from(faces),
      [to, count] = MeshoptEncoder.reorderMesh(index, true, true),
      step = w ? 28 : 20,
      data = Buffer.alloc(count * step),
      ends = [
        [32767, 32767, 32767],
        [-32767, -32767, -32767],
      ]
    assert(count === p.length && count < 65536)
    p.forEach((at, v) => {
      const o = to[v] * step
      for (let k = 0; k < 3; k++) {
        const q = Math.round(((at[k] - mid[k]) / half) * 32767)
        ends[0][k] = Math.min(ends[0][k], q)
        ends[1][k] = Math.max(ends[1][k], q)
        data.writeInt16LE(q, o + k * 2)
        data.writeInt8(Math.round(n[v][k] * 127), o + 16 + k)
      }
      for (let k = 0; k < 4; k++) {
        data.writeUInt16LE(Math.round(Math.min(1, c[v][k] ?? 1) * 65535), o + 8 + k * 2)
        if (w) {
          data.writeUInt8(w[v].bones[k], o + 20 + k)
          data.writeUInt8(w[v].parts[k], o + 24 + k)
        }
      }
    })
    const points = view(data, { byteStride: step, target: 34962 }),
      list = view(Buffer.from(Uint16Array.from(index).buffer), { target: 34963 }),
      add = (a) => json.accessors.push(a) - 1,
      row = (byteOffset, componentType, type, normalized) =>
        add({
          bufferView: points,
          byteOffset,
          componentType,
          count,
          type,
          ...(normalized && { normalized }),
        })
    json.meshes.push({
      name,
      primitives: [
        {
          attributes: {
            POSITION: add({
              bufferView: points,
              componentType: 5122,
              normalized: true,
              count,
              type: 'VEC3',
              min: ends[0],
              max: ends[1],
            }),
            COLOR_0: row(8, 5123, 'VEC4', true),
            NORMAL: row(16, 5120, 'VEC3', true),
            ...(w && { JOINTS_0: row(20, 5121, 'VEC4'), WEIGHTS_0: row(24, 5121, 'VEC4', true) }),
          },
          indices: add({ bufferView: list, componentType: 5123, count: index.length, type: 'SCALAR' }),
          material: name.endsWith('gölgesi') ? 1 : 0,
        },
      ],
    })
    const node = { name, mesh: json.meshes.length - 1 }
    if (w) {
      // The bones carry the places out of their 16 bits as well.
      const carry = Float32Array.from(
        spots.flatMap((at) => [
          ...[half, 0, 0, 0, 0, half, 0, 0, 0, 0, half, 0],
          ...mid.map((v, k) => v - at[k]),
          1,
        ]),
      )
      json.skins.push({
        skeleton: 0,
        joints: BONES.map((_, k) => k),
        inverseBindMatrices: add({
          bufferView: view(Buffer.from(carry.buffer)),
          componentType: 5126,
          count: BONES.length,
          type: 'MAT4',
        }),
      })
      node.skin = json.skins.length - 1
    } else Object.assign(node, { translation: mid, scale: [half, half, half] })
    json.nodes.push(node)
  }
  json.buffers[0].byteLength = total
  let text = Buffer.from(JSON.stringify(json))
  text = Buffer.concat([text, Buffer.alloc(-text.length & 3, 32)])
  const head = Buffer.alloc(20),
    mid = Buffer.alloc(8)
  head.write('glTF')
  head.writeUInt32LE(2, 4)
  head.writeUInt32LE(28 + text.length + total, 8)
  head.writeUInt32LE(text.length, 12)
  head.write('JSON', 16)
  mid.writeUInt32LE(total, 0)
  mid.write('BIN\0', 4)
  return Buffer.concat([head, text, mid, ...chunks])
}

// Points that lost all their triangles go.
function tidy({ faces, ...rows }) {
  const used = [...new Set(faces)],
    to = new Map(used.map((k, v) => [k, v]))
  for (const k of ['p', 'n', 'c', 'w']) rows[k] = used.map((v) => rows[k][v])
  return { ...rows, faces: faces.map((v) => to.get(v)) }
}
export async function build(bytes) {
  await Promise.all([MeshoptSimplifier.ready, MeshoptEncoder.ready])
  // Needed to let colours count, not only the shape.
  MeshoptSimplifier.useExperimentalFeatures = true
  const dog = whole(open(bytes).meshes),
    own = dog.p.map(([x, y, z]) => [x - MID, y, z])
  dog.c = dog.p.map((at, k) => (dog.ball[k] < 0 ? coat(at, dog.n[k]) : eye(at, dog.ball[k])))
  const places = own.map(lay),
    rough = fewer(dog, 9000, false),
    block = (p) =>
      blocker(
        rough.points.map((k) => p[k]),
        rough.faces,
      ),
    hidden = block(places),
    inside = block(own),
    // The way to a bone begins a little below the skin.
    weights = weigh(own, dog.i, (from, to) => {
      const d = minus(to, from),
        far = Math.hypot(...d)
      if (far < 0.12) return false
      const at = from.map((v, k) => v + (d[k] / far) * 0.06)
      return inside(at, d, 1 - 0.07 / far)
    }),
    // How big the balls of the eyes are, for the lids over them.
    balls = [0, 1].map((e) => {
      const far = dog.p.flatMap((at, k) =>
        dog.ball[k] === e ? [Math.hypot(...minus(at, EYES[e]))] : [],
      )
      return far.reduce((a, b) => Math.max(a, b))
    }),
    more = [
      ...EYES.map(([x, y, z], e) =>
        lid(e ? 0 : 1, [x - MID, y, z], balls[e] + 0.008, (t) =>
          blend(COAT.rim, blend(COAT.fawn, COAT.pale, 0.4), ramp(0, 0.3, t)),
        ),
      ),
      tongue((t, u, s) =>
        blend(
          [0.62, 0.2, 0.2],
          [0.34, 0.08, 0.085],
          Math.min(1, 0.75 * ramp(0.25, 0, Math.abs(u)) + (s < 0 ? 0.4 : 0)),
        ),
      ),
      ...mouth(own, (t) => blend([0.085, 0.02, 0.021], [0.012, 0.003, 0.003], t)),
      sleeve(own, ([x, y, z], n) => coat([x + MID, y, z], n)),
    ]
  const parts = Object.entries(MANY).map(([name, triangles]) => {
    const { points, faces } = fewer(dog, triangles, name === 'Köpek'),
      part = {
        name,
        faces: [...faces],
        p: points.map((k) => places[k]),
        n: points.map((k) => turn(dog.n[k])),
        c: points.map((k) => [
          ...dog.c[k],
          // What lies in the folds of the neck comes to light when the dog bends it.
          dog.ball[k] < 0
            ? Math.max(
                sees(places[k], unit(turn(dog.n[k])), hidden),
                0.62 *
                  ramp(1.7, 1.95, own[k][1]) *
                  ramp(3.1, 2.8, own[k][1]) *
                  ramp(1.9, 2.2, own[k][2]),
              )
            : 1,
        ]),
        w: points.map((k) => (dog.ball[k] < 0 ? weights[k] : all('baş'))),
      }
    if (name === 'Köpek') {
      part.faces = part.faces.filter((_, f) => {
        const t = f - (f % 3),
          three = [0, 1, 2].map((k) => faces[t + k])
        return !between(
          three.map((k) => own[points[k]]),
          three.map((k) => part.w[k]),
        )
      })
      for (const { p, n, c, w, faces, bone } of more) {
        const from = part.p.length
        part.p.push(...p.map(lay))
        part.n.push(...n.map(turn))
        part.c.push(...c.map((rgb) => [...rgb, 0.85]))
        part.w.push(...(w ?? p.map(() => all(bone))))
        part.faces.push(...faces.map((k) => from + k))
      }
    }
    return tidy(part)
  })
  // Without the legs.
  const high = rough.faces.filter((_, f) => {
    const t = f - (f % 3)
    return [0, 1, 2].every((k) => own[rough.points[rough.faces[t + k]]][2] > 1.45)
  })
  parts.push({
    name: 'Köpek gölgesi',
    ...shadow(
      blocker(
        rough.points.map((k) => places[k]),
        high,
      ),
    ),
  })
  return { bytes: write(parts), parts, balls }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const given = readFileSync(SOURCE.file)
  assert.equal(sha(given), SOURCE.sha256, SOURCE.file + ' değişti. Özgün dosyayı geri yükle.')
  const { bytes, parts } = await build(given),
    digest = sha(bytes)
  writeFileSync(process.env.HEDEF ?? TARGET, bytes)
  console.log(TARGET, bytes.length, 'bayt', digest, `kopek-${digest.slice(0, 16)}.bin`)
  console.log(parts.map(({ name, faces }) => name + ' ' + faces.length / 3).join(' · '))
}
