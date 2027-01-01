// Pictures of the village. The photographs in assets/doku were prepared once by scripts/koy-foto.py
// from free ones, see docs/KAYNAKLAR.md. This file reads them and draws what is made of the model
// itself: whole trees for the far forest, tea from above, and the map of what grows where. Each run
// draws the same.
import { readFileSync } from 'node:fs'
import { constants, crc32, deflateSync, inflateSync } from 'node:zlib'
import jpeg from 'jpeg-js'

const clamp = (v, a, b) => Math.max(a, Math.min(b, v))

// A sheet that is drawn three times too large and then made smaller, so its edges are smooth.
class Sheet {
  constructor(w, h, fine = 3) {
    Object.assign(this, { w, h, fine, W: w * fine, H: h * fine })
    this.d = new Float32Array(this.W * this.H * 4)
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
  const known = Uint8Array.from({ length: w * h }, (_, k) => +(d[k * 4 + 3] > 0)),
    around = (k, visit) => {
      const x = k % w
      if (x + 1 < w) visit(k + 1)
      if (x > 0) visit(k - 1)
      if (k + w < w * h) visit(k + w)
      if (k >= w) visit(k - w)
    }
  // The holes grow full from their edge, one dot in each round.
  let edge = []
  const seen = known.slice()
  const ask = (k) => {
    if (seen[k]) return
    seen[k] = 1
    edge.push(k)
  }
  for (let k = 0; k < w * h; k++) if (known[k]) around(k, ask)
  for (let n = 0; n < rounds; n++) {
    const now = edge
    for (const k of now) {
      let [r, g, b, c] = [0, 0, 0, 0]
      around(k, (o) => {
        if (!known[o]) return
        r += d[o * 4]
        g += d[o * 4 + 1]
        b += d[o * 4 + 2]
        c++
      })
      d[k * 4] = r / c
      d[k * 4 + 1] = g / c
      d[k * 4 + 2] = b / c
    }
    edge = []
    for (const k of now) known[k] = 1
    for (const k of now) around(k, ask)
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
// What a PNG may write instead of a value: the value itself, or how far it is from the one before, from
// the one above, or from whichever of three is nearest.
const GUESS = {
  0: () => 0,
  1: (a) => a,
  2: (_, b) => b,
  4: (a, b, c) => {
    const p = a + b - c,
      [da, db, dc] = [Math.abs(p - a), Math.abs(p - b), Math.abs(p - c)]
    return da <= db && da <= dc ? a : db <= dc ? b : c
  },
}
// `tight` tries every way to pack it and takes the shortest. The pixels are the same.
export function png(d, w, h, tight = false) {
  const row = w * 4,
    px = Uint8Array.from(d, (v, k) => clamp(Math.round(k % 4 === 3 ? v * 255 : v), 0, 255)),
    at = (i, j) => (i < 0 || j < 0 ? 0 : px[j * row + i]),
    pack = (kind, more) => {
      const raw = Buffer.alloc((row + 1) * h)
      for (let y = 0; y < h; y++) {
        raw[y * (row + 1)] = kind
        for (let x = 0; x < row; x++)
          raw[y * (row + 1) + 1 + x] =
            (px[y * row + x] - GUESS[kind](at(x - 4, y), at(x, y - 1), at(x - 4, y - 1))) & 255
      }
      return deflateSync(raw, { level: 9, ...more })
    },
    body = tight
      ? [0, 1, 2, 4]
          .flatMap((kind) =>
            [constants.Z_DEFAULT_STRATEGY, constants.Z_FILTERED].map((strategy) =>
              pack(kind, { memLevel: 9, strategy }),
            ),
          )
          .reduce((a, b) => (b.length < a.length ? b : a))
      : pack(4)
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
    chunk('IDAT', body),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

// The sixteen fields of the leaf picture: [u, v] of the upper left corner. FIELD is one side.
export const FIELD = 0.25
export const CELLS = Object.fromEntries(
  [
    ['gürgen', 'kayın', 'kestane', 'fındık'],
    ['ladin', 'ladin yan', 'çay', 'çay yan'],
    ['ot', 'çiçek', 'eğrelti', 'yaban'],
    ['ortanca', 'sarmaşık', 'meyve', 'başak'],
  ].flatMap((row, j) => row.map((name, i) => [name, [i * FIELD, j * FIELD]])),
)
export const photo = (name) => readFileSync('assets/doku/' + name + '.webp')
// The leaf picture as numbers, half as large as the one in the model.
export const foliage = () => pixels(readFileSync('assets/doku/yaprak.png'))
// Any picture with red, green, blue and holes, eight bits each.
export function pixels(file) {
  const w = file.readUInt32BE(16),
    h = file.readUInt32BE(20),
    body = []
  if (file[24] !== 8 || file[25] !== 6 || file[28]) throw new Error('Resim RGBA değil')
  for (let at = 8; at < file.length; at += 12 + file.readUInt32BE(at))
    if (file.toString('latin1', at + 4, at + 8) === 'IDAT')
      body.push(file.subarray(at + 8, at + 8 + file.readUInt32BE(at)))
  const raw = inflateSync(Buffer.concat(body)),
    row = w * 4,
    px = new Uint8Array(row * h)
  for (let y = 0; y < h; y++) {
    const kind = raw[y * (row + 1)]
    for (let x = 0; x < row; x++) {
      const a = x < 4 ? 0 : px[y * row + x - 4],
        b = y ? px[(y - 1) * row + x] : 0,
        c = x < 4 || !y ? 0 : px[(y - 1) * row + x - 4],
        p = a + b - c,
        [da, db, dc] = [Math.abs(p - a), Math.abs(p - b), Math.abs(p - c)],
        guess = [0, a, b, (a + b) >> 1, da <= db && da <= dc ? a : db <= dc ? b : c][kind]
      px[y * row + x] = raw[y * (row + 1) + 1 + x] + guess
    }
  }
  return { d: Float32Array.from(px, (v, k) => (k % 4 === 3 ? v / 255 : v)), w, h }
}

// A map of the land as a picture: `at(x, y)` gives three shares from 0 to 1.
export function map({ x: [x0, x1], y: [y0, y1] }, step, at) {
  const w = Math.round((x1 - x0) / step),
    h = Math.round((y1 - y0) / step),
    d = new Float32Array(w * h * 4)
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const [r, g, b] = at(x0 + (i + 0.5) * step, y0 + (j + 0.5) * step),
        o = (j * w + i) * 4
      // Sixteen steps are enough, the picture packs much better with them.
      d[o] = Math.round(r * 15) * 17
      d[o + 1] = Math.round(g * 15) * 17
      d[o + 2] = Math.round(b * 15) * 17
      d[o + 3] = 1
    }
  return png(d, w, h, true)
}
// How bright a surface without holes is on average, linear. Bark is a photograph of its own.
const PLAIN = {
  'Kuru taş': [0.26, 0.25, 0.2],
  Kabuk: [0.31, 0.27, 0.21],
  Çay: [0.1, 0.16, 0.05],
  Renk: [1, 1, 1],
}
// Fills triangles into a picture `W` × `H` dots wide. `view` turns a point into [x, y, nearness].
function draw(parts, leafSheet, [W, H], view, wrap = false) {
  const depth = new Float32Array(W * H).fill(-1e9),
    dots = new Float32Array(W * H * 4)
  for (const [name, { p, t, c, i }] of parts)
    for (let k = 0; k < i.length; k += 3) {
      const ids = [i[k], i[k + 1], i[k + 2]],
        [[ax, ay, az], [bx, by, bz], [ex, ey, ez]] = ids.map((o) =>
          view([p[o * 3], p[o * 3 + 1], p[o * 3 + 2]]),
        ),
        [a, b, e] = ids,
        whole = (bx - ax) * (ey - ay) - (ex - ax) * (by - ay)
      if (Math.abs(whole) < 1e-6) continue
      const [x0, x1, y0, y1] = [
        Math.floor(Math.min(ax, bx, ex)),
        Math.max(ax, bx, ex),
        Math.floor(Math.min(ay, by, ey)),
        Math.max(ay, by, ey),
      ]
      for (let y = wrap ? y0 : Math.max(0, y0); y <= (wrap ? y1 : Math.min(H - 1, y1)); y++)
        for (let x = wrap ? x0 : Math.max(0, x0); x <= (wrap ? x1 : Math.min(W - 1, x1)); x++) {
          const [px, py] = [x + 0.5, y + 0.5],
            u = ((ex - bx) * (py - by) - (px - bx) * (ey - by)) / whole,
            v = ((ax - ex) * (py - ey) - (px - ex) * (ay - ey)) / whole,
            q = 1 - u - v
          if (u < -1e-6 || v < -1e-6 || q < -1e-6) continue
          const z = u * az + v * bz + q * ez,
            o = (((y % H) + H) % H) * W + (((x % W) + W) % W)
          if (z <= depth[o]) continue
          let m = -1
          if (name === 'Yaprak') {
            const at = (n) => u * t[a * 2 + n] + v * t[b * 2 + n] + q * t[e * 2 + n],
              sx = clamp(Math.floor(at(0) * leafSheet.w), 0, leafSheet.w - 1),
              sy = clamp(Math.floor(at(1) * leafSheet.h), 0, leafSheet.h - 1)
            m = (sy * leafSheet.w + sx) * 4
            if (leafSheet.d[m + 3] < 0.42) continue
          }
          depth[o] = z
          for (let n = 0; n < 3; n++) {
            const tint = (u * c[a * 4 + n] + v * c[b * 4 + n] + q * c[e * 4 + n]) / 255,
              light = m < 0 ? PLAIN[name][n] : (leafSheet.d[m + n] / 255) ** 2.2
            dots[o * 4 + n] = 255 * clamp(tint * light, 0, 1) ** (1 / 2.2)
          }
          dots[o * 4 + 3] = 1
        }
    }
  return dots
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
      dots = draw(parts, leafSheet, [W, H], ([x, y, z]) => [
        ((x / wide + 1) / 2) * W,
        (1 - z / high) * H,
        y,
      ])
    const s = new Sheet(w, h, FINE)
    s.d = dots
    const small = spread(s.small(), w, h, 40)
    for (let y = 0; y < h; y++)
      out.set(small.subarray(y * w * 4, (y + 1) * w * 4), (y * all + n * w) * 4)
    return { wide, high }
  })
  // Fewer steps of colour pack much better, and nobody sees them from 50 m.
  for (let k = 0; k < out.length; k++)
    out[k] = k % 4 === 3 ? Math.round(out[k] * 15) / 15 : Math.min(255, Math.round(out[k] / 8) * 8)
  return { png: png(out, all, h, true), sizes }
}

// An endless picture of a tea garden from above, made of the bushes themselves. `bushes` are
// [shape, x, y, turn, size] in centimetres on a square `side` wide.
export function above(bushes, side, leafSheet, dark) {
  const SIZE = 1024,
    parts = new Map()
  for (const [shape, x, y, turn, size] of bushes)
    for (const [name, { p, t, c, i }] of shape.parts) {
      if (!parts.has(name)) parts.set(name, { p: [], t: [], c: [], i: [] })
      const to = parts.get(name),
        first = to.p.length / 3,
        [q, s] = [Math.cos(turn) * size, Math.sin(turn) * size]
      for (let k = 0; k < p.length; k += 3)
        to.p.push(x + p[k] * q - p[k + 1] * s, y + p[k] * s + p[k + 1] * q, p[k + 2] * size)
      for (const [list, more] of [
        [to.t, t],
        [to.c, c],
      ])
        for (const v of more) list.push(v)
      for (const v of i) to.i.push(first + v)
    }
  const dots = draw(
      parts,
      leafSheet,
      [SIZE, SIZE],
      ([x, y, z]) => [(x / side) * SIZE, (y / side) * SIZE, z],
      true,
    ),
    data = Buffer.alloc(SIZE * SIZE * 4, 255)
  for (let k = 0; k < SIZE * SIZE; k++)
    for (let n = 0; n < 3; n++)
      data[k * 4 + n] = clamp(Math.round(dots[k * 4 + 3] ? dots[k * 4 + n] : dark[n]), 0, 255)
  return Buffer.from(jpeg.encode({ data, width: SIZE, height: SIZE }, 78).data)
}
