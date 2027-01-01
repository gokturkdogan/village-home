// The hills around Aktaş köyü, up to 15 km away, and the Black Sea behind them. They are seen only
// from afar: one colour per point, no picture. The snowy Kaçkar range beyond them is the photo on the
// horizon, src/scene.ts. Heights stand in scripts/aktas-uzak-veri.mjs.
import { inflateSync } from 'node:zlib'
import { ALTITUDE } from '../src/aktas-veri.ts'
import { AREA, RAISE } from '../src/aktas.ts'
import { land } from '../src/cevre.ts'
import { Shape, mix, paint } from './avlu-sekil.mjs'
import { X, Y, packed } from './aktas-uzak-veri.mjs'

const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
// The earth bends away, light follows it a little.
const BEND = 2 * 6371000 * 1.15
const drop = (x, y) => (((x / 100) ** 2 + (y / 100) ** 2) / BEND) * 100
const plan = (metres, x, y) => (metres - ALTITUDE) * 100 - 49 - RAISE - drop(x, y)
const heights = (() => {
  const raw = inflateSync(Buffer.from(packed, 'base64')),
    step = new Int16Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)),
    out = new Float64Array(step.length),
    W = X.length
  for (let j = 0; j < Y.length; j++)
    for (let i = 0; i < W; i++) {
      const k = j * W + i
      out[k] =
        step[k] +
        (i && j ? out[k - 1] + out[k - W] - out[k - W - 1] : i ? out[k - 1] : j ? out[k - W] : 0)
    }
  return out.map((v) => v / 5)
})()
const wave = (x, y) =>
  0.5 * Math.sin(x / 31000 + 1.7 * Math.sin(y / 27000)) +
  0.3 * Math.sin(y / 14000 + 2.1 * Math.sin(x / 19000)) +
  0.2 * Math.sin((x + 1.4 * y) / 7300)
const WOOD = paint(52, 74, 44),
  TEA = paint(96, 128, 62),
  ALP = paint(118, 128, 84),
  SEA = paint(96, 122, 160)

export function far() {
  const W = X.length,
    quarters = Array.from({ length: 4 }, () => new Shape()),
    inside = (x, y) => x > AREA.x[0] && x < AREA.x[1] && y > AREA.y[0] && y < AREA.y[1],
    // On the edge of the near ground both meet at the same height.
    edge = (x, y) =>
      x >= AREA.x[0] - 1 && x <= AREA.x[1] + 1 && y >= AREA.y[0] - 1 && y <= AREA.y[1] + 1,
    point = (i, j) => {
      const [x, y] = [X[i], Y[j]],
        h = heights[j * W + i]
      return [x, y, edge(x, y) ? land(x, y) : plan(h <= 1 ? -6 : h, x, y)]
    },
    colour = (i, j) => {
      const h = heights[j * W + i],
        [a, b] = [Math.max(0, i - 1), Math.min(W - 1, i + 1)],
        [c, d] = [Math.max(0, j - 1), Math.min(Y.length - 1, j + 1)],
        dx = ((heights[j * W + b] - heights[j * W + a]) / (X[b] - X[a])) * 100,
        dy = ((heights[d * W + i] - heights[c * W + i]) / (Y[d] - Y[c])) * 100,
        v = wave(X[i], Y[j])
      let tint = mix(WOOD, TEA, clamp(0.36 + 0.9 * v - h / 900, 0, 0.85))
      tint = mix(tint, ALP, clamp((h - 1300) / 350, 0, 1))
      const k = clamp(1 + 0.5 * dx - 0.36 * dy, 0.55, 1.4) * (0.94 + 0.12 * v)
      return tint.map((n) => clamp(Math.round(n * k), 0, 255))
    }
  const put = (part, i, j) => {
    part.p.push(...point(i, j))
    part.t.push(0, 0)
    part.c.push(...colour(i, j), 255)
    return part.p.length / 3 - 1
  }
  for (let j = 0; j < Y.length - 1; j++)
    for (let i = 0; i < W - 1; i++) {
      if (inside((X[i] + X[i + 1]) / 2, (Y[j] + Y[j + 1]) / 2)) continue
      // Where all is sea, its own surface follows.
      if ([0, 1, W, W + 1].every((k) => heights[j * W + i + k] <= 1)) continue
      const part = quarters[(X[i] < 0 ? 0 : 1) + (Y[j] < 0 ? 0 : 2)].part('Uzak'),
        [a, b, c, d] = [
          put(part, i, j),
          put(part, i + 1, j),
          put(part, i + 1, j + 1),
          put(part, i, j + 1),
        ]
      part.i.push(a, c, b, a, d, c)
    }
  // A curtain below the common edge hides hairlines between near and far ground.
  const skirt = quarters[0].part('Uzak'),
    [x0, x1, y0, y1] = [...AREA.x, ...AREA.y],
    corners = [
      [x0, y0],
      [x1, y0],
      [x1, y1],
      [x0, y1],
    ]
  corners.forEach(([ax, ay], n) => {
    const [bx, by] = corners[(n + 1) % 4],
      count = Math.round(Math.hypot(bx - ax, by - ay) / 680)
    for (let k = 0; k < count; k++) {
      const first = skirt.p.length / 3
      for (const [t, down] of [
        [k, 0],
        [k + 1, 0],
        [k + 1, 900],
        [k, 900],
      ]) {
        const x = ax + ((bx - ax) * t) / count,
          y = ay + ((by - ay) * t) / count
        skirt.p.push(x, y, land(clamp(x, x0 + 1, x1 - 1), clamp(y, y0 + 1, y1 - 1)) - down - 1)
        skirt.t.push(0, 0)
        skirt.c.push(...WOOD.map(Math.round), 255)
      }
      skirt.i.push(first, first + 1, first + 2, first, first + 2, first + 3)
    }
  })
  // The sea to the horizon, 72 km away: rings that follow the bend of the earth.
  const sea = new Shape(),
    part = sea.part('Uzak'),
    rings = [0, 200000, 500000, 900000, 1500000, 2300000, 3300000, 4600000, 6000000, 7200000],
    around = 48
  rings.forEach((r) => {
    for (let n = 0; n <= around; n++) {
      const q = (n / around) * 2 * Math.PI,
        [x, y] = [Math.cos(q) * r, Math.sin(q) * r]
      part.p.push(x, y, plan(0, x, y))
      part.t.push(0, 0)
      part.c.push(...mix(SEA, paint(134, 152, 190), r / 7200000).map(Math.round), 255)
    }
  })
  for (let k = 1; k < rings.length; k++)
    for (let n = 0; n < around; n++) {
      const a = (k - 1) * (around + 1) + n,
        b = k * (around + 1) + n
      if (k > 1) part.i.push(a, b + 1, a + 1)
      part.i.push(a, b, b + 1)
    }
  return [
    ...quarters.map(({ parts }, k) => ({ name: 'Aktaş | Uzak tepeler ' + (k + 1), parts })),
    { name: 'Aktaş | Karadeniz', parts: sea.parts },
  ]
}
