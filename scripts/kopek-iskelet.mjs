// Hangs the skin of the chihuahua on the bones of src/kopek-kemik.ts, and draws what the given model
// has not got: the lids and the tongue.
// How much of each bone a point of the skin follows is spread like heat: every point is warmed by the
// bone it lies nearest to, and the warmth flows along the skin. So the folds between two bones are
// soft, and a leg never pulls at the other.
import { BONES } from '../src/kopek-kemik.ts'

const ramp = (a, b, v) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
const index = Object.fromEntries(BONES.map(({ name }, k) => [name, k])),
  warm = BONES.flatMap((b, k) => (b.to ? [{ ...b, k }] : []))
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  long = (a) => Math.sqrt(dot(a, a))
const nearest = (p, { at, to }) => {
  const d = minus(to, at),
    t = Math.min(1, Math.max(0, dot(minus(p, at), d) / dot(d, d)))
  return at.map((v, k) => v + d[k] * t)
}

// The height of the line between the lips, as scripts/kopek.mjs paints them.
export const lips = (y) => (y < 0.15 ? 3.2 - 0.47 * Math.max(0, y) : 3.13 - 0.13 * (y - 0.15))
// The heat knows the legs and the tail. What is left for the trunk goes along it by the place alone:
// the skin of the neck is tucked into that of the chest without hanging together, and two points at
// one place must go the same way or a gap opens between them.
const trunk = ['kalça', 'orta', 'göğüs', 'boyun', 'ense', 'baş'].map((name) => index[name])
function spine([x, y, z], row) {
  // A leg takes the skin of its own side with it, not that below the belly.
  const aside = ramp(0.15, 0.5, Math.abs(x)),
    below = ramp(1.56, 1.46, z),
    holds = [Math.max(below, aside * ramp(3.5, 3.05, y)), Math.max(below, aside * ramp(4.55, 5.05, y))]
  for (const [names, k] of [
    [['kürek-', 'kol-', 'önkol-', 'ön-pati-'], 0],
    [['but-', 'baldır-', 'tarak-', 'arka-pati-'], 1],
  ])
    for (const side of ['sol', 'sağ'])
      for (const name of names) {
        const bone = index[name + side],
          gone = row[bone] * (1 - holds[k])
        row[bone] -= gone
        row[index.orta] += gone
      }
  const own = trunk.reduce((sum, k) => sum + row[k], 0),
    // Along the neck, 0 at the chest and 1 at the skull.
    t = (((2.75 - y) * 1.15 + (z - 2.55) * 0.85) / (1.15 ** 2 + 0.85 ** 2)) * 1.03,
    throat = ramp(3.1, 2.75, y),
    up = [0.02, 0.36, 0.7].map((at) => throat * ramp(at, at + 0.36, t)),
    chest = ramp(4.3, 3.2, y),
    hips = ramp(4.1, 5.2, y),
    parts = [hips, 1 - hips - chest, chest * (1 - up[0]), up[0] - up[1], up[1] - up[2], up[2]]
  trunk.forEach((k, n) => (row[k] = own * parts[n]))
}
// What the jaw and the ears take from the head.
function face([x, y, z], row) {
  const side = Math.abs(x)
  const ear = ramp(0.66, 0.95, side + 0.35 * (z - 3.9)) * ramp(3.62, 3.8, z) * ramp(1.1, 1.35, y)
  if (ear > 0) {
    for (let k = 0; k < row.length; k++) row[k] *= 1 - ear
    row[index[x > 0 ? 'kulak-sol' : 'kulak-sağ']] += ear
  }
  // Sharp between the lips, soft behind their corner and down the throat.
  const back = ramp(0.45, 0.95, y),
    gap = z - lips(y),
    jaw =
      y < 0.5
        ? Number(gap < -0.003)
        : ramp(1.1, 0.55, y) * ramp(0, -0.01 - 0.33 * back, gap) * ramp(2.6, 2.9, z)
  if (y < 1.1 && jaw > 0) {
    for (let k = 0; k < row.length; k++) row[k] *= 1 - jaw
    row[index['çene']] += jaw
  }
}

// `p`: places of the given model with x from the middle of the dog. `hides` tells whether the skin lies
// between two points.
export function weigh(p, faces, hides) {
  const n = p.length,
    sides = new Map(),
    area = new Float64Array(n),
    put = (a, b, w) => {
      const key = a < b ? a * n + b : b * n + a
      sides.set(key, (sides.get(key) ?? 0) + w)
    }
  for (let f = 0; f < faces.length; f += 3) {
    const t = [faces[f], faces[f + 1], faces[f + 2]],
      whole = long(cross(minus(p[t[1]], p[t[0]]), minus(p[t[2]], p[t[0]])))
    if (whole < 1e-12) continue
    for (let k = 0; k < 3; k++) {
      const [a, b, c] = [t[k], t[(k + 1) % 3], t[(k + 2) % 3]]
      area[a] += whole / 6
      put(b, c, Math.min(5, Math.max(0.02, dot(minus(p[b], p[a]), minus(p[c], p[a])) / whole)) / 2)
    }
  }
  // Rows of the net: neighbours and how well the heat flows to them.
  const count = new Uint32Array(n + 1),
    edges = [...sides].map(([key, w]) => [Math.floor(key / n), key % n, w])
  for (const [a, b] of edges) {
    count[a + 1]++
    count[b + 1]++
  }
  for (let k = 0; k < n; k++) count[k + 1] += count[k]
  const fill = count.slice(),
    other = new Uint32Array(count[n]),
    flow = new Float64Array(count[n]),
    diagonal = new Float64Array(n)
  for (const [a, b, w] of edges) {
    other[fill[a]] = b
    flow[fill[a]++] = w
    other[fill[b]] = a
    flow[fill[b]++] = w
    diagonal[a] += w
    diagonal[b] += w
  }
  const heat = new Float64Array(n),
    source = new Int16Array(n).fill(-1)
  p.forEach((at, v) => {
    const near = warm
      .map((bone) => {
        const q = nearest(at, bone)
        return { k: bone.k, q, d: long(minus(at, q)) }
      })
      .sort((a, b) => a.d - b.d)
      .slice(0, 4)
      .find(({ q }) => !hides(at, q))
    if (!near) return
    heat[v] = area[v] / Math.max(0.0004, near.d ** 2)
    source[v] = near.k
    diagonal[v] += heat[v]
  })
  for (let v = 0; v < n; v++) if (!diagonal[v]) diagonal[v] = 1
  // One bone after the other, by conjugate gradients.
  const weights = Array.from({ length: n }, () => new Float64Array(BONES.length)),
    apply = (x, out) => {
      for (let v = 0; v < n; v++) {
        let sum = diagonal[v] * x[v]
        for (let e = count[v]; e < count[v + 1]; e++) sum -= flow[e] * x[other[e]]
        out[v] = sum
      }
    }
  for (const { k } of warm) {
    const x = new Float64Array(n),
      r = new Float64Array(n),
      q = new Float64Array(n),
      d = new Float64Array(n)
    let rz = 0
    for (let v = 0; v < n; v++) {
      r[v] = source[v] === k ? heat[v] : 0
      d[v] = r[v] / diagonal[v]
      rz += r[v] * d[v]
    }
    const first = rz
    for (let turn = 0; turn < 400 && rz > first * 1e-9; turn++) {
      apply(d, q)
      let dq = 0
      for (let v = 0; v < n; v++) dq += d[v] * q[v]
      const a = rz / dq
      let next = 0
      for (let v = 0; v < n; v++) {
        x[v] += a * d[v]
        r[v] -= a * q[v]
        next += (r[v] * r[v]) / diagonal[v]
      }
      const b = next / rz
      for (let v = 0; v < n; v++) d[v] = r[v] / diagonal[v] + b * d[v]
      rz = next
    }
    for (let v = 0; v < n; v++) weights[v][k] = Math.max(0, x[v])
  }
  return weights.map((row, v) => {
    const sum = row.reduce((a, b) => a + b, 0)
    if (sum > 1e-6) for (let k = 0; k < row.length; k++) row[k] /= sum
    else row[index.orta] = 1
    spine(p[v], row)
    face(p[v], row)
    return four(row)
  })
}
// The four bones a point follows most, in 255 parts.
export function four(row) {
  const best = Array.from(row, (w, k) => [w, k])
      .sort((a, b) => b[0] - a[0] || a[1] - b[1])
      .slice(0, 4),
    sum = best.reduce((s, [w]) => s + w, 0),
    parts = best.map(([w]) => Math.round((w / sum) * 255))
  parts[0] += 255 - parts.reduce((a, b) => a + b, 0)
  return { bones: best.map(([, k], i) => (parts[i] ? k : 0)), parts }
}
export const all = (name) => ({ bones: [index[name], 0, 0, 0], parts: [255, 0, 0, 0] })

// A lid lies folded back in the head, above the ball of the eye, and comes down over it.
export function lid(k, [x, y, z], r, colour) {
  const p = [],
    n = [],
    c = [],
    faces = [],
    A = 20,
    B = 7
  for (let b = 0; b <= B; b++)
    for (let a = 0; a <= A; a++) {
      // Its edge lies 50 degrees above the gaze. Turned down by SHUT it closes the eye.
      const u = (a / A) * Math.PI,
        v = ((50 + (b / B) * 100) * Math.PI) / 180,
        way = [Math.cos(u), -Math.sin(u) * Math.cos(v), Math.sin(u) * Math.sin(v)]
      p.push([x + way[0] * r, y + way[1] * r, z + way[2] * r])
      n.push(way)
      c.push(colour(b / B))
      if (a < A && b < B) {
        const q = a + b * (A + 1)
        faces.push(q, q + A + 1, q + 1, q + 1, q + A + 1, q + A + 2)
      }
    }
  return { p, n, c, faces, bone: k ? 'kapak-sağ' : 'kapak-sol' }
}
// The tongue lies in the closed mouth, rounded at its tip and hollow along the middle.
export function tongue(colour) {
  const p = [],
    n = [],
    c = [],
    faces = [],
    A = 8,
    B = 12
  for (const s of [1, -1]) {
    const from = p.length
    for (let b = 0; b <= B; b++)
      for (let a = 0; a <= A; a++) {
        const t = b / B,
          u = (a / A) * 2 - 1,
          wide = 0.125 * Math.sqrt(Math.max(0, 1 - Math.max(0, (t - 0.72) / 0.28) ** 2)) + 0.004,
          thick = 0.022 * Math.sqrt(Math.max(0, 1 - u * u)) * (1 - 0.5 * t)
        p.push([u * wide, 0.86 - 0.44 * t, 3.14 - 0.02 * (1 - u * u) + s * thick])
        n.push([0, 0, s])
        c.push(colour(t, u, s))
        if (a < A && b < B) {
          const q = from + a + b * (A + 1),
            four = [q, q + 1, q + A + 1, q + 1, q + A + 2, q + A + 1]
          faces.push(...(s > 0 ? four : four.toReversed()))
        }
      }
  }
  return { p, n, c, faces, bone: 'dil' }
}

// The inside of the mouth: from the line of the lips back to a deep fold, the palate on the head and
// the floor on the jaw. `p` is the skin, for how wide the muzzle is.
export function mouth(p, colour) {
  // The upper lip hangs over the lower one, so the lower one counts.
  const line = p.filter(([, y, z]) => y < 0.66 && z < lips(y) - 0.012 && z > lips(y) - 0.05),
    first = line.reduce((m, [, y]) => Math.min(m, y), 9),
    wide = (y) =>
      line.reduce((m, [x, a]) => (Math.abs(a - y) < 0.03 ? Math.max(m, Math.abs(x)) : m), 0),
    ys = Array.from({ length: 12 }, (_, k) => first + 0.03 + ((0.6 - first) * k ** 1.5) / 11 ** 1.5),
    half = ys.map((y) => [Math.max(0.01, wide(y) - 0.035), y]),
    ring = [...half.toReversed().map(([x, y]) => [-x, y]), ...half],
    out = []
  for (const s of [1, -1]) {
    const part = { p: [], n: [], c: [], faces: [], bone: s > 0 ? 'baş' : 'çene' },
      D = 5
    // First a hem behind the lip, which closes the line between them.
    for (let d = -1; d <= D; d++)
      ring.forEach(([x, y], k) => {
        const t = Math.max(0, d / D),
          bulge = s > 0 ? 0.055 : -0.022
        part.p.push([
          x * (1 - 0.55 * t),
          y + (0.82 - y) * t,
          lips(y) +
            (3.13 - lips(y)) * t +
            (d < 0 ? s * 0.03 : s * 0.002 + bulge * Math.sin(Math.PI * t)),
        ])
        part.n.push(d < 0 ? [0, -1, 0] : [0, 0, -s])
        part.c.push(colour(d < 0 ? 0.5 : t))
        if (d < D && k < ring.length - 1) {
          const q = k + (d + 1) * ring.length,
            four = [q, q + 1, q + ring.length, q + 1, q + ring.length + 1, q + ring.length]
          part.faces.push(...(s > 0 ? four.toReversed() : four))
        }
      })
    out.push(part)
  }
  return out
}
// Whether a triangle of the skin goes from one lip to the other. The open mouth has none.
export const between = (places, weights) => {
  const jaw = weights.map(({ bones, parts }) =>
    bones.reduce((sum, k, n) => sum + (k === index['çene'] ? parts[n] : 0), 0),
  )
  return places.every(([, y]) => y < 0.6) && Math.max(...jaw) - Math.min(...jaw) > 110
}
// Below the seam where the neck comes out of the chest: a sleeve a little under the skin, so a deep
// bend shows a fold and no gap.
export function sleeve(p, colour) {
  const from = [0, 2.95, 2.5],
    way = [0, -0.77, 0.64],
    up = [0, 0.64, 0.77],
    A = 28,
    B = 12,
    out = { p: [], n: [], c: [], w: [], faces: [] },
    ray = (a, b) => {
      const u = (a / A) * 2 * Math.PI
      return {
        dir: [Math.cos(u), up[1] * Math.sin(u), up[2] * Math.sin(u)],
        mid: from.map((v, k) => v + way[k] * (b / B) * 1.35),
      }
    },
    // The nearest skin in a direction, 9 where there is none.
    near = (a, b) => {
      const { dir, mid } = ray(a, b)
      let r = 9
      for (const q of p) {
        const d = minus(q, mid),
          along = dot(d, way)
        if (Math.abs(along) > 0.07) continue
        const off = dot(d, dir)
        if (off < 0.3 || off > 1.4) continue
        const beside = Math.sqrt(Math.max(0, dot(d, d) - along * along - off * off))
        if (beside < 0.13 * off) r = Math.min(r, off)
      }
      return r
    },
    radii = Array.from({ length: B + 1 }, (_, b) => Array.from({ length: A }, (_, a) => near(a, b)))
  for (let b = 0; b <= B; b++)
    for (let a = 0; a < A; a++) {
      const { dir, mid } = ray(a, b),
        r = Math.min(
          ...[-1, 0, 1].flatMap((i) =>
            [-1, 0, 1].map((j) => radii[Math.min(B, Math.max(0, b + j))][(a + i + A) % A]),
          ),
        ),
        at = mid.map((v, k) => v + dir[k] * (Math.min(r, 0.8) - 0.03)),
        row = new Float64Array(BONES.length)
      row[index.orta] = 1
      spine(at, row)
      out.p.push(at)
      out.n.push(dir)
      out.c.push(colour(at, dir))
      out.w.push(four(row))
      if (b < B) {
        const [q, next] = [a + b * A, ((a + 1) % A) + b * A]
        out.faces.push(q, next, q + A, next, next + A, q + A)
      }
    }
  return out
}
