// Drawing tools for scripts/avlu.mjs. Sizes are design centimetres: x right, y toward the
// road, z up. The scene has no lights, so every point carries its own baked shade.
export const GROUND = -49
// Texture repeats per centimetre, as measured on the original surfaces.
export const SCALE = {
  Meşe: 0.00719,
  'Kaba taş': 0.00532,
  'Avlu yolu': 0.003056,
  Çim: 1 / 298,
  Sıva: 0.004,
}
export const OAK = [152, 88, 38],
  RAIL = [44, 15, 5],
  STONE = [142, 130, 120],
  CAP = [112, 102, 92],
  STEEL = [9, 9, 10]
// Baked daylight by face direction, taken from the original fence posts.
const LIGHT = { '+x': 0.73, '-x': 0.8, '+y': 0.84, '-y': 0.74, '+z': 1, '-z': 0.14 }

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]
export const unit = (v) => {
  const n = Math.hypot(...v) || 1
  return v.map((k) => k / n)
}
export const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k)
const minus = (a, b) => add(a, b, -1)
// Screen colours to the linear values stored in the model.
export const paint = (r, g, b) => [r, g, b].map((v) => 255 * (v / 255) ** 2.2)
export const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k)
export function random(seed) {
  let n = seed * 7919 + 17
  return () => (n = (n * 16807) % 2147483647) / 2147483647
}
// Daylight on any surface: the six box directions blended, darker near the ground.
export function daylight(n, z, fade = 70) {
  const side = n.reduce((sum, v, k) => sum + v * v * LIGHT[(v < 0 ? '-' : '+') + 'xyz'[k]], 0)
  const low = 0.52 + 0.48 * Math.min(1, Math.max(0, (z - GROUND) / fade)) ** 0.7
  return side * (low + (1 - low) * Math.max(0, n[2]))
}

export class Shape {
  parts = new Map()
  part(material) {
    if (!this.parts.has(material)) this.parts.set(material, { p: [], t: [], c: [], i: [] })
    return this.parts.get(material)
  }
  // Corners run around the face. Rows split it so the shade near the ground can fade.
  face(material, corners, uv, colour) {
    const { p, t, c, i } = this.part(material),
      n = p.length / 3
    corners.forEach((v, k) => {
      p.push(...v)
      t.push(...uv(v))
      c.push(...colour(v), 255)
      if (k > 1) i.push(n, n + k, n + k - 1)
    })
  }
  box(
    material,
    [x0, x1],
    [y0, y1],
    [z0, z1],
    tint,
    { grain = 'z', fade = 70, origin = [0, 0, 0] } = {},
  ) {
    const s = SCALE[material] ?? 0.005,
      at = (v) => v.map((n, k) => n + origin[k])
    const shade = (dir) => (v) => {
      const h = Math.min(1, Math.max(0, (v[2] + origin[2] - GROUND) / fade))
      const k = LIGHT[dir] * (dir === '+z' ? 1 : 0.52 + 0.48 * h ** 0.7)
      return tint.map((n) => Math.round(n * k))
    }
    // The grain of the oak texture runs along u. Stone starts at the foot of the wall, so the
    // edge of its picture stays out of sight.
    const uv = (dir) => (v) => {
      const [x, y, height] = at(v),
        z = material === 'Kaba taş' ? height + 54 : height
      const flat = dir[1] === 'z' ? [x, y] : [dir[1] === 'x' ? y : x, -z]
      if (material !== 'Meşe') return [flat[0] * s, flat[1] * s]
      const long = { x, y, z: -z }[grain],
        side = grain === 'z' ? (dir[1] === 'x' ? y : x) : dir[1] === 'z' ? (grain === 'x' ? y : x) : -z
      return [long * s, side * s]
    }
    const rows = [z0]
    for (const step of [8, 22, 45]) if (z0 < 0 && z0 + step < z1 - 4) rows.push(z0 + step)
    rows.push(z1)
    for (let r = 1; r < rows.length; r++) {
      const a = rows[r - 1],
        b = rows[r]
      const side = (dir, p, q) =>
        this.face(
          material,
          [
            [...p, a],
            [...q, a],
            [...q, b],
            [...p, b],
          ],
          uv(dir),
          shade(dir),
        )
      side('+y', [x0, y1], [x1, y1])
      side('+x', [x1, y1], [x1, y0])
      side('-y', [x1, y0], [x0, y0])
      side('-x', [x0, y0], [x0, y1])
    }
    const lid = (z, order) => order.map(([x, y]) => [x, y, z])
    const ring = [
      [x0, y1],
      [x1, y1],
      [x1, y0],
      [x0, y0],
    ]
    this.face(material, lid(z1, ring), uv('+z'), shade('+z'))
    this.face(material, lid(z0, ring.toReversed()), uv('-z'), shade('-z'))
  }
  // A flat convex face at any angle. `inside` is a point behind it, `grain` its long direction.
  flat(material, corners, tint, { inside, grain = [0, 0, 1], fade, dim = 1 }) {
    let n = [0, 0, 0]
    for (let k = 2; k < corners.length; k++)
      n = add(n, cross(minus(corners[k - 1], corners[0]), minus(corners[k], corners[0])))
    n = unit(n)
    if (dot(n, minus(corners[0], inside)) < 0) n = n.map((v) => -v)
    const s = SCALE[material] ?? 0.005
    let u = add(grain, n, -dot(grain, n))
    u = unit(Math.hypot(...u) < 1e-3 ? cross(n, [n[2], n[0], n[1]]) : u)
    const w = cross(n, u)
    this.face(
      material,
      corners,
      // Counted from the ground, so the edge of the oak picture falls below it.
      (p) => [dot(add(p, [0, 0, 1], 2 - GROUND), u) * s, dot(p, w) * s],
      (p) => tint.map((v) => Math.min(255, Math.round(v * dim * daylight(n, p[2], fade)))),
    )
  }
  // A smooth sheet through rows of points. `out` hints which way a point faces.
  skin(material, rows, { tint, out, ring = false, uv, fade, dim = () => 1 }) {
    const { p, t, c, i } = this.part(material),
      first = p.length / 3,
      high = rows.length,
      wide = rows[0].length,
      s = SCALE[material] ?? 0.005
    rows.forEach((row, a) =>
      row.forEach((at, b) => {
        const up = rows[Math.min(a + 1, high - 1)][b],
          down = rows[Math.max(a - 1, 0)][b],
          left = ring ? row[(b + wide - 2) % (wide - 1)] : row[Math.max(b - 1, 0)],
          right = ring ? row[(b % (wide - 1)) + 1] : row[Math.min(b + 1, wide - 1)]
        const hint = unit(out(at, a, b))
        let n = cross(minus(up, down), minus(right, left))
        n = Math.hypot(...n) < 1e-6 ? hint : unit(n)
        if (dot(n, hint) < 0) n = n.map((v) => -v)
        const k = daylight(n, at[2], fade) * dim(a, b)
        p.push(...at)
        t.push(...(uv ? uv(a, b).map((v) => v * s) : [0, 0]))
        c.push(...tint(a, b).map((v) => Math.min(255, Math.round(v * k))), 255)
      }),
    )
    for (let a = 1; a < high; a++)
      for (let b = 1; b < wide; b++) {
        const k = first + a * wide + b
        i.push(k, k - 1, k - wide, k - 1, k - wide - 1, k - wide)
      }
  }
  // Turns a profile of [radius, z] around an upright axis. Outside, it runs from bottom to top.
  lathe(material, [x, y], profile, { tint, around = 28, bulge = () => 0, oval = [1, 1], ...rest }) {
    const angle = (b) => (b / around) * 2 * Math.PI
    const rows = profile.map(([r, z], a) =>
      Array.from({ length: around + 1 }, (_, b) => {
        const q = r + (r ? bulge(a, b % around) : 0)
        return [x + q * oval[0] * Math.cos(angle(b)), y + q * oval[1] * Math.sin(angle(b)), z]
      }),
    )
    const slope = profile.map((_, a) => {
      let i = a,
        j = a
      const same = (k) => profile[k][0] === profile[a][0] && profile[k][1] === profile[a][1]
      while (j < profile.length - 1 && same(j)) j++
      while (i > 0 && same(i)) i--
      return [profile[j][1] - profile[i][1], profile[i][0] - profile[j][0]]
    })
    this.skin(material, rows, {
      ring: true,
      tint: (a, b) => (typeof tint === 'function' ? tint(a, b % around) : tint),
      out: (_, a, b) => [
        slope[a][0] * Math.cos(angle(b)),
        slope[a][0] * Math.sin(angle(b)),
        slope[a][1],
      ],
      ...rest,
    })
  }
  // A round bar through the given points.
  tube(material, path, radius, tint, { around = 8, flat = 1, ...rest } = {}) {
    let side = null
    const rows = path.map((at, a) => {
      const along = unit(minus(path[Math.min(a + 1, path.length - 1)], path[Math.max(a - 1, 0)]))
      side = unit(side ? add(side, along, -dot(side, along)) : cross(along, [0.12, 0.31, 0.94]))
      const other = cross(along, side),
        r = typeof radius === 'function' ? radius(a) : radius
      return Array.from({ length: around + 1 }, (_, b) => {
        const q = ((b % around) / around) * 2 * Math.PI
        return add(add(at, side, r * Math.cos(q)), other, r * flat * Math.sin(q))
      })
    })
    this.skin(material, rows, {
      ring: true,
      tint: typeof tint === 'function' ? tint : () => tint,
      out: (at, a) => minus(at, path[a]),
      ...rest,
    })
    for (const end of [0, path.length - 1])
      this.flat(material, rows[end].slice(1), typeof tint === 'function' ? tint(end, 0) : tint, {
        inside: path[end ? end - 1 : 1],
      })
  }
}
