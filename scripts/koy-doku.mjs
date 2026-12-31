// Draws the pictures the village needs: leaves, spruce twigs, grass and flowers with holes between
// them, asphalt, gravel, and whole trees for the far forest. Everything is computed here, no
// foreign picture is used. The numbers are even random ones, so each run draws the same.
import { crc32, deflateSync } from 'node:zlib'
import jpeg from 'jpeg-js'
import { random } from './avlu-sekil.mjs'

const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k)

// A sheet that is drawn three times too large and then made smaller, so its edges are smooth.
class Sheet {
  constructor(w, h, fine = 3) {
    Object.assign(this, { w, h, fine, W: w * fine, H: h * fine })
    this.d = new Float32Array(this.W * this.H * 4)
  }
  // A filled polygon in shares of a square [x, y, size]. `paint(u, v)` is its colour, 0 to 255.
  fill(points, colour) {
    const p = points.map(([x, y]) => [x * this.fine, y * this.fine]),
      low = Math.max(0, Math.floor(Math.min(...p.map((v) => v[1])))),
      high = Math.min(this.H - 1, Math.ceil(Math.max(...p.map((v) => v[1]))))
    for (let y = low; y <= high; y++) {
      const cuts = []
      for (let k = 0; k < p.length; k++) {
        const [a, b] = [p[k], p[(k + 1) % p.length]]
        if (a[1] > y + 0.5 !== b[1] > y + 0.5)
          cuts.push(a[0] + ((y + 0.5 - a[1]) * (b[0] - a[0])) / (b[1] - a[1]))
      }
      cuts.sort((a, b) => a - b)
      for (let k = 0; k + 1 < cuts.length; k += 2)
        for (
          let x = Math.max(0, Math.ceil(cuts[k] - 0.5));
          x <= Math.min(this.W - 1, Math.floor(cuts[k + 1] - 0.5));
          x++
        ) {
          const o = (y * this.W + x) * 4
          this.d[o] = colour[0]
          this.d[o + 1] = colour[1]
          this.d[o + 2] = colour[2]
          this.d[o + 3] = 1
        }
    }
  }
  // Small again: colour of the drawn part only, and how much of each dot is drawn.
  small() {
    const { w, h, fine, W } = this,
      out = new Float32Array(w * h * 4)
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        let [r, g, b, a] = [0, 0, 0, 0]
        for (let j = 0; j < fine; j++)
          for (let i = 0; i < fine; i++) {
            const o = ((y * fine + j) * W + x * fine + i) * 4,
              k = this.d[o + 3]
            r += this.d[o] * k
            g += this.d[o + 1] * k
            b += this.d[o + 2] * k
            a += k
          }
        const o = (y * w + x) * 4
        if (a) [out[o], out[o + 1], out[o + 2]] = [r / a, g / a, b / a]
        out[o + 3] = a / (fine * fine)
      }
    return out
  }
}
// Colours run on into the holes, so no dark seam shows around a leaf from afar.
function spread(d, w, h, rounds = 24) {
  let known = Uint8Array.from({ length: w * h }, (_, k) => +(d[k * 4 + 3] > 0))
  for (let n = 0; n < rounds; n++) {
    const next = known.slice()
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const k = y * w + x
        if (known[k]) continue
        let [r, g, b, c] = [0, 0, 0, 0]
        for (const [i, j] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          const [p, q] = [x + i, y + j],
            o = q * w + p
          if (p < 0 || q < 0 || p >= w || q >= h || !known[o]) continue
          r += d[o * 4]
          g += d[o * 4 + 1]
          b += d[o * 4 + 2]
          c++
        }
        if (!c) continue
        ;[d[k * 4], d[k * 4 + 1], d[k * 4 + 2]] = [r / c, g / c, b / c]
        next[k] = 1
      }
    known = next
  }
  // Far from any leaf the mean colour.
  const mean = [0, 0, 0]
  let count = 0
  for (let k = 0; k < w * h; k++)
    if (known[k]) {
      count++
      for (let q = 0; q < 3; q++) mean[q] += d[k * 4 + q]
    }
  for (let k = 0; k < w * h; k++)
    if (!known[k]) for (let q = 0; q < 3; q++) d[k * 4 + q] = mean[q] / count
  return d
}
function png(d, w, h) {
  const row = w * 4,
    raw = Buffer.alloc((row + 1) * h),
    px = Uint8Array.from(d, (v, k) => clamp(Math.round(k % 4 === 3 ? v * 255 : v), 0, 255))
  for (let y = 0; y < h; y++) {
    raw[y * (row + 1)] = 4
    for (let x = 0; x < row; x++) {
      const at = (i, j) => (i < 0 || j < 0 ? 0 : px[j * row + i]),
        [a, b, c] = [at(x - 4, y), at(x, y - 1), x < 4 ? 0 : at(x - 4, y - 1)],
        p = a + b - c,
        [da, db, dc] = [Math.abs(p - a), Math.abs(p - b), Math.abs(p - c)]
      raw[y * (row + 1) + 1 + x] =
        (px[y * row + x] - (da <= db && da <= dc ? a : db <= dc ? b : c)) & 255
    }
  }
  const chunk = (name, body) => {
    const out = Buffer.alloc(12 + body.length)
    out.writeUInt32BE(body.length, 0)
    out.write(name, 4, 'latin1')
    body.copy(out, 8)
    out.writeUInt32BE(crc32(out.subarray(4, 8 + body.length)) >>> 0, 8 + body.length)
    return out
  }
  const head = Buffer.alloc(13)
  head.writeUInt32BE(w, 0)
  head.writeUInt32BE(h, 4)
  head.set([8, 6, 0, 0, 0], 8)
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', head),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

// The four fields of the leaf picture, each half as wide as the whole: [u, v] of the upper left.
export const CELLS = { yaprak: [0, 0], ladin: [0.5, 0], ot: [0, 0.5], çiçek: [0.5, 0.5] }
const CELL = 512

// One leaf with a light and a darker half.
function leaf(s, [x, y], long, wide, a, tint) {
  const [c, d] = [Math.cos(a), Math.sin(a)],
    at = (u, v) => [x + c * u * long - d * v * wide, y + d * u * long + c * v * wide],
    edge = [0.02, 0.32, 0.47, 0.5, 0.42, 0.24, 0]
  for (const side of [1, -1])
    s.fill(
      [...edge.map((v, k) => at(k / 6, v * side)), at(0, 0)],
      tint.map((v) => v * (side > 0 ? 1 : 0.86)),
    )
}
function leaves(s, [ox, oy]) {
  const rand = random(12),
    mid = [ox + CELL / 2, oy + CELL / 2],
    all = []
  for (let k = 0; k < 560; k++) {
    const a = rand() * 6.283,
      far =
        CELL * 0.43 * Math.sqrt(rand()) * (0.86 + 0.16 * Math.sin(3 * a + 1) + 0.08 * Math.sin(7 * a)),
      high = rand()
    all.push({ a, far, high, turn: a + 1.5 * (rand() - 0.5), size: 27 + 15 * rand(), warm: rand() })
  }
  // Twigs first, then the leaves from the shade up into the light.
  for (let k = 0; k < 11; k++) {
    const a = (k / 11) * 6.283 + 0.3 * rand(),
      [c, d] = [Math.cos(a), Math.sin(a)],
      r = CELL * 0.36
    s.fill(
      [
        [mid[0] - d * 3, mid[1] + c * 3],
        [mid[0] + d * 3, mid[1] - c * 3],
        [mid[0] + c * r, mid[1] + d * r],
      ],
      [112, 96, 74],
    )
  }
  all.sort((p, q) => p.high - q.high)
  for (const { a, far, high, turn, size, warm } of all)
    leaf(
      s,
      [mid[0] + far * Math.cos(a), mid[1] + far * Math.sin(a)],
      size,
      size * 0.62,
      turn,
      mix([128, 140, 108], mix([222, 236, 186], [246, 240, 176], warm), 0.12 + 0.88 * high),
    )
}
// A spruce branch from its foot on the left to the tip on the right.
function twig(s, [ox, oy]) {
  const rand = random(8),
    foot = [ox + 8, oy + CELL / 2],
    needle = (x, y, a, long, tint) => {
      const [c, d] = [Math.cos(a), Math.sin(a)],
        w = 2.3
      s.fill(
        [
          [x - d * w, y + c * w],
          [x + d * w, y - c * w],
          [x + c * long, y + d * long],
        ],
        tint,
      )
    }
  const line = (x, y, a, long, thick, deep) => {
    const [c, d] = [Math.cos(a), Math.sin(a)]
    for (let k = 0; k <= long; k += 2.6) {
      const t = k / long,
        light = 0.35 + 0.5 * t + 0.25 * rand() - 0.12 * deep
      for (const side of [1, -1])
        needle(
          x + c * k,
          y + d * k,
          a + side * (0.95 - 0.45 * t) + 0.3 * (rand() - 0.5),
          (17 + 7 * rand()) * (1 - 0.35 * t),
          mix([92, 112, 84], [206, 232, 170], clamp(light, 0, 1)),
        )
    }
    s.fill(
      [
        [x - d * thick, y + c * thick],
        [x + d * thick, y - c * thick],
        [x + c * long, y + d * long],
      ],
      [116, 96, 72],
    )
  }
  const long = CELL - 34
  for (let k = 0; k < 21; k++)
    for (const side of [1, -1]) {
      const t = 0.04 + (0.92 * (k + 0.3 * rand())) / 21,
        size = CELL * 0.37 * (1 - t) ** 0.72 * (0.82 + 0.3 * rand()) + 14
      line(foot[0] + long * t, foot[1], side * (0.86 + 0.14 * rand()), size, 2, 0)
    }
  line(...foot, 0, long, 4.5, 0)
}
function blades(s, [ox, oy], count, seed, tall, tints) {
  const rand = random(seed),
    tips = []
  for (let k = 0; k < count; k++) {
    const x = ox + CELL * (0.5 + 0.34 * (rand() + rand() - 1)),
      lean = (x - ox - CELL / 2) * (0.5 + 0.7 * rand()) + 70 * (rand() - 0.5),
      high = CELL * tall * (0.45 + 0.53 * rand()),
      w = 4.4 + 2.6 * rand(),
      tint = mix(tints[0], tints[1], rand()),
      foot = oy + CELL - 1,
      at = (t) => [clamp(x + lean * t * t, ox + 4, ox + CELL - 4), foot - high * t]
    for (let n = 0; n < 5; n++) {
      const [a, b] = [at(n / 5), at((n + 1) / 5)],
        [p, q] = [w * (1 - n / 5), w * (1 - (n + 1) / 5)]
      s.fill(
        [
          [a[0] - p, a[1]],
          [a[0] + p, a[1]],
          [b[0] + q + 0.2, b[1]],
          [b[0] - q - 0.2, b[1]],
        ],
        tint.map((v) => v * (0.5 + 0.5 * ((n + 0.5) / 5))),
      )
    }
    tips.push(at(1))
  }
  return { tips, rand }
}
function flowers(s, at) {
  const { tips, rand } = blades(s, at, 46, 5, 0.8, [
    [104, 140, 66],
    [150, 172, 92],
  ])
  const petals = [
    [250, 248, 238],
    [246, 206, 74],
    [186, 142, 220],
    [250, 248, 238],
    [236, 120, 132],
  ]
  tips.slice(0, 22).forEach(([x, y], k) => {
    const size = 13 + 6 * rand(),
      turn = rand() * 6,
      tint = petals[k % 5]
    for (let n = 0; n < 7; n++)
      leaf(
        s,
        [x, y],
        size,
        size * 0.72,
        turn + n * 0.898,
        tint.map((v) => v * (0.88 + 0.12 * rand())),
      )
    s.fill(
      Array.from({ length: 9 }, (_, n) => [x + 4.2 * Math.cos(n * 0.7), y + 4.2 * Math.sin(n * 0.7)]),
      [232, 176, 50],
    )
  })
}
export function foliage() {
  const s = new Sheet(CELL * 2, CELL * 2)
  leaves(s, [0, 0])
  twig(s, [CELL, 0])
  blades(s, [0, CELL], 120, 3, 0.96, [
    [150, 176, 96],
    [226, 224, 150],
  ])
  flowers(s, [CELL, CELL])
  const w = CELL * 2,
    d = spread(s.small(), w, w)
  return { png: png(d, w, w), d, w, h: w }
}

// Endless pictures, 512 dots wide. They are light, the model gives them their colour.
const SIZE = 512
const wrap = (v) => ((v % SIZE) + SIZE) % SIZE
function tile(at) {
  const data = Buffer.alloc(SIZE * SIZE * 4, 255)
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++)
      at(x, y).forEach((v, k) => (data[(y * SIZE + x) * 4 + k] = clamp(Math.round(v), 0, 255)))
  return Buffer.from(jpeg.encode({ data, width: SIZE, height: SIZE }, 82).data)
}
// Soft endless noise from −1 to 1.
function clouds(seed, cells) {
  const rand = random(seed),
    grid = Array.from({ length: cells * cells }, () => rand() * 2 - 1)
  return (x, y) => {
    const [u, v] = [(x / SIZE) * cells, (y / SIZE) * cells],
      [i, j] = [Math.floor(u), Math.floor(v)],
      [a, b] = [u - i, v - j].map((t) => t * t * (3 - 2 * t)),
      g = (p, q) => grid[(p % cells) + (q % cells) * cells]
    return (
      (g(i, j) * (1 - a) + g(i + 1, j) * a) * (1 - b) +
      (g(i, j + 1) * (1 - a) + g(i + 1, j + 1) * a) * b
    )
  }
}
// Stones of different size: the nearest and second nearest of many points.
function stones(count, seed) {
  const rand = random(seed),
    n = Math.round(Math.sqrt(count)),
    size = SIZE / n,
    at = Array.from({ length: n * n }, (_, k) => [
      ((k % n) + rand()) * size,
      (Math.floor(k / n) + rand()) * size,
      rand(),
      rand(),
    ])
  return (x, y) => {
    let [a, b, id] = [1e9, 1e9, 0]
    const [i, j] = [Math.floor(x / size), Math.floor(y / size)]
    for (let q = -2; q <= 2; q++)
      for (let p = -2; p <= 2; p++) {
        const k = ((i + p + n) % n) + ((j + q + n) % n) * n,
          dx = Math.abs(wrap(at[k][0] - x + SIZE / 2) - SIZE / 2),
          dy = Math.abs(wrap(at[k][1] - y + SIZE / 2) - SIZE / 2),
          d = Math.hypot(dx, dy)
        if (d < a) [a, b, id] = [d, a, k]
        else if (d < b) b = d
      }
    return [a / size, (b - a) / size, at[id][2], at[id][3]]
  }
}
export function asphalt() {
  const grain = stones(16000, 4),
    wide = clouds(5, 4),
    small = clouds(6, 23)
  return tile((x, y) => {
    const [, edge, tone] = grain(x, y),
      v =
        (200 + 44 * (tone - 0.5) + (tone > 0.96 ? 22 : 0) + 7 * wide(x, y) + 7 * small(x, y)) *
        (0.93 + 0.07 * clamp(edge * 4, 0, 1))
    return [v, v, v * 1.005]
  })
}
export function gravel() {
  const big = stones(1500, 9),
    fine = stones(9000, 10),
    wide = clouds(11, 4),
    pick = clouds(12, 13)
  return tile((x, y) => {
    const [d, edge, tone, warm] = big(x, y),
      [, e2, t2] = fine(x, y),
      stone = pick(x, y) + 0.9 * (tone - 0.5) > 0.05,
      v = stone
        ? (178 + 56 * (tone - 0.3)) * (0.62 + 0.38 * clamp(edge * 5, 0, 1)) * (1.06 - 0.16 * d)
        : (166 + 34 * (t2 - 0.5)) * (0.86 + 0.14 * clamp(e2 * 4, 0, 1))
    const k = v + 12 * wide(x, y)
    return [k * (1.01 + 0.03 * warm), k * 0.985, k * (0.95 - 0.05 * warm)]
  })
}

// Pictures of whole trees, seen from the side. `models` hold parts in centimetres with their foot at
// the origin. Each gets a field 256 dots wide and 512 high.
export function portraits(models, leafSheet) {
  const [w, h] = [256, 512],
    out = new Float32Array(models.length * w * h * 4),
    all = models.length * w,
    FINE = 2
  const sizes = models.map(({ parts }, n) => {
    let [wide, high] = [0, 0]
    for (const { p } of parts.values())
      for (let k = 0; k < p.length; k += 3) {
        wide = Math.max(wide, Math.abs(p[k]))
        high = Math.max(high, p[k + 2])
      }
    wide *= 1.02
    high *= 1.01
    const [W, H] = [w * FINE, h * FINE],
      depth = new Float32Array(W * H).fill(-1e9),
      dots = new Float32Array(W * H * 4)
    for (const [name, { p, t, c, i }] of parts)
      for (let k = 0; k < i.length; k += 3) {
        const v = [0, 1, 2].map((q) => {
          const o = i[k + q]
          return {
            x: ((p[o * 3] / wide + 1) / 2) * W,
            y: (1 - p[o * 3 + 2] / high) * H,
            z: p[o * 3 + 1],
            o,
          }
        })
        const area = (a, b, x, y) => (b.x - a.x) * (y - a.y) - (x - a.x) * (b.y - a.y),
          whole = area(v[0], v[1], v[2].x, v[2].y)
        if (Math.abs(whole) < 1e-6) continue
        const [x0, x1] = [Math.min(...v.map((q) => q.x)), Math.max(...v.map((q) => q.x))],
          [y0, y1] = [Math.min(...v.map((q) => q.y)), Math.max(...v.map((q) => q.y))]
        for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(H - 1, y1); y++)
          for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(W - 1, x1); x++) {
            const s = [
              area(v[1], v[2], x + 0.5, y + 0.5) / whole,
              area(v[2], v[0], x + 0.5, y + 0.5) / whole,
            ]
            s.push(1 - s[0] - s[1])
            if (s.some((q) => q < -1e-6)) continue
            const z = s.reduce((sum, q, n) => sum + q * v[n].z, 0),
              o = y * W + x
            if (z <= depth[o]) continue
            const of = (row, size, q) => s.reduce((sum, m, n) => sum + m * row[v[n].o * size + q], 0)
            let light = [1, 1, 1]
            if (name === 'Yaprak') {
              const px = clamp(Math.floor(of(t, 2, 0) * leafSheet.w), 0, leafSheet.w - 1),
                py = clamp(Math.floor(of(t, 2, 1) * leafSheet.h), 0, leafSheet.h - 1),
                m = (py * leafSheet.w + px) * 4
              if (leafSheet.d[m + 3] < 0.45) continue
              light = [0, 1, 2].map((q) => (leafSheet.d[m + q] / 255) ** 2.2)
            }
            depth[o] = z
            for (let q = 0; q < 3; q++)
              dots[o * 4 + q] = 255 * clamp((of(c, 4, q) / 255) * light[q], 0, 1) ** (1 / 2.2)
            dots[o * 4 + 3] = 1
          }
      }
    const s = new Sheet(w, h, FINE)
    s.d = dots
    const small = spread(s.small(), w, h, 40)
    for (let y = 0; y < h; y++)
      out.set(small.subarray(y * w * 4, (y + 1) * w * 4), (y * all + n * w) * 4)
    return { wide, high }
  })
  return { png: png(out, all, h), sizes }
}
