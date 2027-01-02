// What covers the steep banks beside the road from Soğuksu to İnce and around the valley: ivy, ferns and the stiff leaves of
// laurel, as the photos show them. Cards of leaves lie on the slope like shingles, a few stand off.
// Where they grow is written in src/yamac.ts, src/vadi.ts, src/inis.ts, src/tepe.ts and src/briket.ts.
import { brook, land } from '../src/cevre.ts'
import { onRoad } from '../src/koy.ts'
import { COVER as LANE } from '../src/briket.ts'
import { COVER as DOWN } from '../src/inis.ts'
import { COVER as HILL } from '../src/tepe.ts'
import { COVER as VALLEY } from '../src/vadi.ts'
import { COVER } from '../src/yamac.ts'
import { cross, random, unit } from './avlu-sekil.mjs'
import { CELLS, FIELD } from './koy-doku.mjs'

// Size of a card, distance between two, how far it stands off, and the colours it takes.
const KINDS = {
  sarmaşık: {
    size: 122,
    every: 60,
    off: 13,
    tilt: 0.42,
    cells: ['sarmaşık'],
    tints: [
      [104, 124, 72],
      [122, 138, 80],
      [88, 108, 66],
      [148, 128, 78],
    ],
  },
  eğrelti: {
    size: 112,
    every: 70,
    off: 20,
    tilt: 0.75,
    cells: ['eğrelti', 'sarmaşık', 'eğrelti'],
    tints: [
      [120, 142, 78],
      [104, 128, 72],
      [150, 122, 74],
    ],
  },
  // Bracken and vines that died in autumn.
  kuru: {
    size: 128,
    every: 80,
    off: 18,
    tilt: 0.7,
    cells: ['sarmaşık', 'sarmaşık', 'yaban'],
    tints: [
      [232, 150, 98],
      [204, 130, 88],
      [250, 178, 122],
      [176, 124, 88],
    ],
  },
  // Long grass of last summer that hangs over the edge of a bank.
  'kuru ot': {
    size: 118,
    every: 52,
    off: 15,
    tilt: 0.75,
    cells: ['ot', 'başak', 'ot', 'eğrelti'],
    tints: [
      [255, 142, 190],
      [255, 122, 170],
      [226, 108, 160],
      [190, 100, 140],
    ],
  },
  defne: {
    size: 132,
    every: 68,
    off: 34,
    tilt: 0.8,
    cells: ['çay', 'çay', 'sarmaşık'],
    tints: [
      [88, 106, 66],
      [104, 120, 74],
      [76, 96, 60],
    ],
  },
}
export function cover(shape) {
  const part = shape.part('Yaprak'),
    rand = random(71),
    // Squares of 30 cm that already carry a card, so two strips do not cover each other twice.
    taken = new Set()
  for (const { line, up, what } of [...COVER, ...VALLEY, ...DOWN, ...HILL, ...LANE]) {
    const { size, every, off, tilt, cells, tints } = KINDS[what]
    for (let n = 1; n < line.length; n++) {
      const [p, q] = [line[n - 1], line[n]],
        long = Math.hypot(q[0] - p[0], q[1] - p[1]),
        m = Math.max(1, Math.round(long / every))
      for (let j = 0; j < m; j++)
        for (let h = every * 0.3; h < up; h += every) {
          const t = (j + rand()) / m,
            base = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t],
            slope = (x, y) => [
              (land(x + 60, y) - land(x - 60, y)) / 120,
              (land(x, y + 60) - land(x, y - 60)) / 120,
            ],
            [gx, gy] = slope(...base),
            steep = Math.hypot(gx, gy) || 1,
            far = h + every * (rand() - 0.5),
            x = base[0] + (gx / steep) * far,
            y = base[1] + (gy / steep) * far
          if (onRoad(x, y, 400) < 46 || (h > up - every * 1.5 && rand() < 0.4)) continue
          if ((brook(x, y)?.[0] ?? 1e3) < 95) continue
          const key = Math.round(x / 46) + ' ' + Math.round(y / 46)
          if (taken.has(key)) continue
          taken.add(key)
          const [dx, dy] = slope(x, y),
            normal = unit([-dx, -dy, 1]),
            turn = (rand() - 0.5) * 1.5,
            rise = unit(cross(normal, cross([gx / steep, gy / steep, 0.001], normal))),
            side = cross(rise, normal),
            [c, s] = [Math.cos(turn), Math.sin(turn)],
            a = [0, 1, 2].map((i) => side[i] * c + rise[i] * s),
            lean = tilt * rand(),
            b = [0, 1, 2].map(
              (i) => (rise[i] * c - side[i] * s) * Math.cos(lean) + normal[i] * Math.sin(lean),
            ),
            r = (size * (0.8 + 0.5 * rand())) / 2,
            z = land(x, y),
            mid = [x, y, z].map(
              (v, i) => v + normal[i] * off * (0.5 + rand()) + b[i] * r * Math.sin(lean) * 0.6,
            ),
            sun = Math.max(0.62, Math.min(1.3, 1 + 0.42 * dx - 0.3 * dy)),
            tint = tints[Math.floor(rand() ** 1.4 * tints.length)].map(
              (v) => v * sun * (0.82 + 0.34 * rand()),
            ),
            cell = CELLS[cells[Math.floor(rand() * cells.length)]],
            first = part.p.length / 3
          for (const [i, k] of [
            [-1, -1],
            [1, -1],
            [1, 1],
            [-1, 1],
          ]) {
            part.p.push(...mid.map((v, n2) => v + a[n2] * r * i + b[n2] * r * k))
            part.t.push(
              cell[0] + 0.003 + ((i + 1) / 2) * (FIELD - 0.006),
              cell[1] + 0.003 + ((1 - k) / 2) * (FIELD - 0.006),
            )
            part.c.push(...tint.map((v) => Math.round(Math.min(255, v * (k > 0 ? 1.08 : 0.74)))), 255)
          }
          part.i.push(first, first + 2, first + 1, first, first + 3, first + 2)
        }
    }
  }
}
