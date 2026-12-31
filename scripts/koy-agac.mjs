// Trees and bushes. Each kind is drawn once, 10 m high with its foot at the origin, and then set
// down many times in another size, turn and tone. Leaves are cards with the picture of a leafy twig
// around dark cores, so a crown is dense from afar and loose from near.
import { cross, mix, paint, random, unit } from './avlu-sekil.mjs'
import { CELLS } from './koy-doku.mjs'
import { clamp, dot, plus, shade, sub } from './koy-sekil.mjs'

const BARK = paint(112, 96, 80),
  PALE = paint(170, 160, 142),
  SUN = unit([-0.45, 0.35, 0.82])
export class Bitki {
  parts = new Map()
  part(name) {
    if (!this.parts.has(name)) this.parts.set(name, { p: [], t: [], c: [], i: [] })
    return this.parts.get(name)
  }
  put(part, at, uv, tint) {
    part.p.push(...at)
    part.t.push(...uv)
    part.c.push(...tint.map((v) => clamp(Math.round(v), 0, 255)), 255)
    return part.p.length / 3 - 1
  }
  // A card from its middle, half a side along `a` and `b`. The picture stands upright along b.
  card(mid, a, b, [cu, cv], tint) {
    const part = this.part('Yaprak'),
      ids = [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([i, j]) => {
        const p = plus(plus(mid, a, i), b, j)
        return this.put(part, p, [cu + 0.25 + i * 0.246, cv + 0.25 - j * 0.246], tint(p))
      })
    part.i.push(ids[0], ids[2], ids[1], ids[0], ids[3], ids[2])
  }
  // `flakes` are lighter and darker places in the bark.
  limb(path, radius, tint, around = 7, flakes = 0) {
    const part = this.part('Renk')
    let side = null
    if (flakes) {
      // More rings, so the flakes have points to sit on.
      const cut = (row) =>
        row.flatMap((v, k) =>
          k < row.length - 1
            ? [0, 1, 2, 3].map((n) =>
                Array.isArray(v)
                  ? v.map((q, i) => q + ((row[k + 1][i] - q) * n) / 4)
                  : v + ((row[k + 1] - v) * n) / 4,
              )
            : [v],
        )
      path = cut(path)
      radius = cut(radius)
    }
    const ids = path.map((at, k) => {
      const way = unit(sub(path[Math.min(k + 1, path.length - 1)], path[Math.max(k - 1, 0)]))
      side = unit(side ? plus(side, way, -dot(side, way)) : cross(way, [0.1, 0.94, 0.2]))
      const other = cross(way, side)
      return Array.from({ length: around }, (_, n) => {
        const q = (n / around) * 2 * Math.PI,
          ray = plus(shade(side, Math.cos(q)), other, Math.sin(q))
        return this.put(
          part,
          plus(at, ray, radius[k]),
          [0, 0],
          shade(
            tint,
            (0.62 + 0.26 * dot(ray, SUN)) *
              (flakes
                ? 1 + flakes * Math.sin(n * 2.3 + k * 1.9) * Math.sin(k * 1.3 + n * 4.1)
                : 0.86 + 0.14 * (n % 2)),
          ),
        )
      })
    })
    for (let k = 1; k < ids.length; k++)
      for (let n = 0; n < around; n++) {
        const m = (n + 1) % around
        part.i.push(ids[k - 1][n], ids[k - 1][m], ids[k][m], ids[k - 1][n], ids[k][m], ids[k][n])
      }
  }
  lump(mid, r, tint, rand, [rows, around] = [4, 6], flat = 0.9) {
    const part = this.part('Renk'),
      ids = Array.from({ length: rows + 1 }, (_, k) =>
        Array.from({ length: around }, (_, n) => {
          const v = (k / rows) * Math.PI,
            q = (n / around) * 2 * Math.PI + k * 0.5,
            own = 0.88 + 0.24 * rand(),
            // Top and bottom are one point.
            size = k % rows ? r * own : r,
            p = [
              mid[0] + size * Math.sin(v) * Math.cos(q),
              mid[1] + size * Math.sin(v) * Math.sin(q),
              mid[2] + size * flat * Math.cos(v),
            ]
          return this.put(part, p, [0, 0], tint(p))
        }),
      )
    for (let k = 1; k <= rows; k++)
      for (let n = 0; n < around; n++) {
        const m = (n + 1) % around
        if (k > 1) part.i.push(ids[k - 1][n], ids[k - 1][m], ids[k][m])
        if (k < rows) part.i.push(ids[k - 1][n], ids[k][m], ids[k][n])
      }
  }
}
// A crown of leafy lumps [x, y, z, radius] on branches that reach into them.
function crown({
  lumps,
  seed,
  dark,
  light,
  trunk,
  girth,
  cards = 15,
  size = 0.92,
  core = 0.6,
  bark = BARK,
  fork = 0.62,
  fruit,
  flakes = 0,
}) {
  const s = new Bitki(),
    rand = random(seed),
    low = Math.min(...lumps.map((l) => l[2] - l[3])),
    high = Math.max(...lumps.map((l) => l[2] + l[3])),
    mid = [0, 1, 2].map((k) => lumps.reduce((sum, l) => sum + l[k], 0) / lumps.length),
    wide = Math.max(...lumps.map((l) => Math.hypot(l[0], l[1]) + l[3]))
  const tone = (p, more = 0) => {
    const d = [(p[0] - mid[0]) / wide, (p[1] - mid[1]) / wide, (p[2] - mid[2]) / ((high - low) / 2)],
      k =
        0.3 +
        0.34 * ((p[2] - low) / (high - low)) +
        0.3 * dot(d, SUN) +
        0.16 * Math.min(1, Math.hypot(...d)) +
        more
    return mix(dark, light, clamp(k, 0.04, 1.12))
  }
  s.limb(
    trunk,
    trunk.map((_, k) => girth * [1.5, 1, 0.86, 0.74, 0.6, 0.5][k]),
    bark,
    flakes ? 16 : 9,
    flakes,
  )
  for (const [x, y, z, r] of lumps) {
    const from = trunk[Math.min(trunk.length - 1, 1 + Math.floor(rand() * (trunk.length - 1)))],
      end = [x * 0.86, y * 0.86, z - r * 0.25],
      knee = [0, 1, 2].map(
        (k) => from[k] + (end[k] - from[k]) * (k === 2 ? fork - 0.12 : fork) + 16 * (rand() - 0.5),
      )
    s.limb([from, knee, end], [girth * 0.5, girth * 0.3, girth * 0.12], bark, 5)
    s.lump([x, y, z], r * core, (p) => shade(tone(p, -0.24), 0.62), rand)
    for (let n = 0; n < cards; n++) {
      const up = 1 - (2 * (n + 0.5)) / cards,
        q = n * 2.39996 + rand(),
        flat = Math.sqrt(1 - up * up),
        d = [flat * Math.cos(q), flat * Math.sin(q), up]
      if (up < -0.72) continue
      const at = plus([x, y, z], d, r * (0.76 + 0.18 * rand())),
        // Cards look outward, a little by chance.
        look = unit(plus(d, [rand() - 0.5, rand() - 0.5, rand() - 0.35], 0.9)),
        a = unit(cross(look, [rand() - 0.5, rand() - 0.5, 0.9])),
        b = cross(look, a),
        half = r * size * (0.62 + 0.24 * rand()),
        own = 0.16 * (rand() - 0.5)
      s.card(at, shade(a, half), shade(b, half), CELLS.yaprak, (p) => tone(p, own))
    }
    if (fruit)
      for (let n = 0; n < 9; n++) {
        const q = rand() * 6.3,
          up = rand() * 1.3 - 0.8,
          flat = Math.sqrt(1 - Math.min(1, up * up)),
          at = [x + r * 1.02 * flat * Math.cos(q), y + r * 1.02 * flat * Math.sin(q), z + r * up]
        s.lump(at, 9, () => fruit, rand, [2, 5], 1)
      }
  }
  return s
}
const ring = (n, far, z, r, rand, turn = 0) =>
  Array.from({ length: n }, (_, k) => {
    const q = turn + ((k + 0.4 * (rand() - 0.5)) / n) * 2 * Math.PI,
      f = far * (0.86 + 0.28 * rand())
    return [f * Math.cos(q), f * Math.sin(q), z * (0.95 + 0.1 * rand()), r * (0.86 + 0.28 * rand())]
  })

function spruce(seed) {
  const s = new Bitki(),
    rand = random(seed),
    [dark, light] = [paint(36, 60, 44), paint(138, 172, 116)],
    whorls = 17,
    reach = (t) => 205 * (1 - t) ** 0.82
  s.limb(
    [
      [0, 0, -40],
      [0, 0, 300],
      [0, 0, 980],
    ],
    [19, 14, 2],
    shade(BARK, 0.8),
    7,
  )
  const part = s.part('Renk'),
    cone = [0, 0.35, 0.7, 1].map((t) =>
      Array.from({ length: 8 }, (_, n) => {
        const q = (n / 8) * 2 * Math.PI,
          r = reach(t) * (n % 2 ? 0.26 : 0.38) + 2
        return s.put(
          part,
          [r * Math.cos(q), r * Math.sin(q), 110 + 850 * t],
          [0, 0],
          mix(shade(dark, 0.5), dark, 0.3 + 0.6 * t),
        )
      }),
    )
  for (let k = 1; k < 4; k++)
    for (let n = 0; n < 8; n++) {
      const m = (n + 1) % 8
      part.i.push(cone[k - 1][n], cone[k - 1][m], cone[k][m], cone[k - 1][n], cone[k][m], cone[k][n])
    }
  const leaf = s.part('Yaprak'),
    [cu, cv] = CELLS.ladin
  for (let w = 0; w < whorls; w++) {
    const t = w / (whorls - 1),
      z = 96 + 868 * t ** 0.94,
      count = Math.round(9 - 4 * t),
      turn = rand() * 6.3
    for (let n = 0; n < count; n++) {
      const q = turn + ((n + 0.4 * (rand() - 0.5)) / count) * 2 * Math.PI,
        l = (reach(t) + 24) * (0.86 + 0.26 * rand()),
        half = l * (0.4 + 0.08 * rand()) + 8,
        [c, d] = [Math.cos(q), Math.sin(q)],
        // Low branches hang and lift their tips, the top ones reach up.
        drop = 0.5 - 0.85 * t,
        own = 0.84 + 0.3 * rand(),
        sun = 0.1 * (c * SUN[0] + d * SUN[1]),
        roll = 0.5 * (rand() - 0.5),
        ids = [0, 0.55, 1].map((u) =>
          [-1, 0, 1].map((v) => {
            const out = u * l,
              // Twigs hang down on both sides of a branch, so it is wide from every side.
              sink =
                drop * l * (u < 0.6 ? u * 1.05 : 0.58 + (u - 0.55) * 0.5) +
                (Math.abs(v) * 0.62 + v * roll) * half
            return s.put(
              leaf,
              [c * out - d * v * half * 0.84, d * out + c * v * half * 0.84, z - sink],
              [cu + 0.006 + 0.488 * u, cv + 0.25 + v * 0.21],
              shade(
                mix(dark, light, clamp(0.1 + 0.52 * u + 0.24 * t + sun + (v ? 0 : 0.12), 0, 1)),
                own,
              ),
            )
          }),
        )
      for (let k = 1; k < 3; k++)
        for (const v of [0, 1])
          leaf.i.push(
            ids[k - 1][v],
            ids[k][v],
            ids[k][v + 1],
            ids[k - 1][v],
            ids[k][v + 1],
            ids[k - 1][v + 1],
          )
    }
  }
  return s
}

// All kinds. Trees of one kind come in two shapes, so neighbours differ.
export function kinds() {
  const walnut = [paint(34, 54, 30), paint(126, 152, 80)],
    beech = [paint(38, 60, 34), paint(138, 162, 84)],
    round = (seed) => {
      const r = random(seed)
      return crown({
        seed,
        dark: walnut[0],
        light: walnut[1],
        girth: 26,
        trunk: [
          [0, 0, -40],
          [4, 2, 120],
          [12, -6, 270],
          [4, 6, 420],
          [0, 0, 560],
        ],
        lumps: [
          ...ring(6, 245, 520, 158, r),
          ...ring(5, 160, 690, 158, r, 0.6),
          ...ring(2, 60, 840, 140, r),
          [0, 0, 590, 190],
        ],
      })
    },
    tall = (seed) => {
      const r = random(seed)
      return crown({
        seed,
        dark: beech[0],
        light: beech[1],
        girth: 20,
        bark: PALE,
        trunk: [
          [0, 0, -40],
          [-3, 4, 150],
          [6, 2, 330],
          [0, -6, 520],
          [2, 0, 700],
        ],
        lumps: [
          ...ring(5, 150, 440, 128, r),
          ...ring(5, 165, 610, 132, r, 0.5),
          ...ring(3, 100, 770, 122, r, 1),
          [0, 0, 880, 112],
          [0, 0, 560, 150],
        ],
      })
    },
    fruit = (seed, colour) => {
      const r = random(seed)
      return crown({
        seed,
        dark: paint(44, 66, 36),
        light: paint(136, 162, 90),
        girth: 28,
        // The leaves begin above the head of a visitor.
        trunk: [
          [0, 0, -60],
          [6, 0, 180],
          [-6, 8, 350],
          [0, 0, 520],
        ],
        lumps: [...ring(5, 175, 670, 170, r), ...ring(3, 100, 860, 165, r, 0.4), [0, 0, 720, 190]],
        cards: 13,
        fruit: colour,
      })
    }
  const r = random(91)
  return {
    ceviz: [round(3), round(14)],
    gürgen: [tall(5), tall(23)],
    meyve: [fruit(7, paint(206, 52, 40)), fruit(9, paint(232, 190, 70))],
    ladin: [spruce(4), spruce(17)],
    kavak: [
      crown({
        seed: 31,
        dark: paint(48, 70, 38),
        light: paint(150, 170, 94),
        girth: 13,
        bark: PALE,
        fork: 0.5,
        cards: 14,
        size: 0.98,
        trunk: [
          [0, 0, -40],
          [0, 0, 200],
          [2, 2, 450],
          [0, 0, 700],
          [0, 0, 880],
        ],
        lumps: Array.from({ length: 11 }, (_, k) => {
          const t = k / 10
          return [
            22 * (r() - 0.5),
            22 * (r() - 0.5),
            200 + 710 * t,
            78 * Math.sin(0.55 + 2.25 * t) + 12,
          ]
        }),
      }),
    ],
    çınar: [
      crown({
        seed: 47,
        dark: walnut[0],
        light: paint(134, 156, 80),
        girth: 44,
        bark: paint(156, 146, 122),
        flakes: 0.3,
        cards: 24,
        size: 0.86,
        core: 0.44,
        trunk: [
          [0, 0, -40],
          [4, 0, 110],
          [-8, 6, 240],
          [6, -4, 380],
          [0, 0, 520],
        ],
        lumps: [
          ...ring(8, 370, 500, 142, r),
          ...ring(7, 290, 640, 148, r, 0.4),
          ...ring(5, 170, 770, 146, r),
          [0, 0, 870, 124],
          ...ring(3, 130, 560, 160, r),
        ],
      }),
    ],
  }
}
// Hydrangeas, 1 m high, and a plain bush.
export function bushes() {
  const flower = (seed, tints) => {
    const s = new Bitki(),
      rand = random(seed),
      [dark, light] = [paint(38, 62, 34), paint(132, 172, 88)],
      tone = (p) => mix(dark, light, clamp(0.15 + p[2] / 110, 0, 1))
    s.lump([0, 0, 40], 46, (p) => shade(tone(p), 0.5), rand, [4, 7], 0.95)
    for (let n = 0; n < 15; n++) {
      const up = 1 - n / 15,
        q = n * 2.4 + rand(),
        flat = Math.sqrt(1 - up * up),
        d = [flat * Math.cos(q), flat * Math.sin(q), up],
        look = unit(plus(d, [rand() - 0.5, rand() - 0.5, rand() * 0.4], 0.7)),
        a = unit(cross(look, [rand() - 0.5, 0.3, 0.9])),
        at = plus([0, 0, 40], [d[0] * 42, d[1] * 42, d[2] * 38])
      s.card(at, shade(a, 33), shade(cross(look, a), 33), CELLS.yaprak, tone)
    }
    if (tints)
      for (let n = 0; n < 13; n++) {
        const up = 0.95 - 0.066 * n,
          q = n * 2.4 + 0.5,
          flat = Math.sqrt(1 - up * up),
          tint = tints[n % tints.length]
        s.lump(
          [flat * Math.cos(q) * 56, flat * Math.sin(q) * 56, 42 + up * 50],
          11.5,
          (p) => shade(tint, 0.66 + 0.34 * clamp((p[2] - 30) / 60, 0, 1)),
          rand,
          [3, 6],
          0.8,
        )
      }
    return s
  }
  return [
    flower(3, [paint(206, 132, 176), paint(226, 164, 196)]),
    flower(5, [paint(118, 142, 214), paint(150, 170, 226)]),
    flower(8),
  ]
}
// Tufts of grass and flowers as two crossed cards, 1 m wide and high.
export function tufts() {
  const make = (cell, tint) => {
    const s = new Bitki()
    for (const q of [0.3, 1.87])
      s.card([0, 0, 50], [50 * Math.cos(q), 50 * Math.sin(q), 0], [0, 0, 50], cell, (p) =>
        shade(tint, p[2] < 50 ? 0.5 : 1),
      )
    return s
  }
  return { ot: make(CELLS.ot, [255, 255, 255]), çiçek: make(CELLS.çiçek, [255, 255, 255]) }
}
