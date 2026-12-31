// The outside of the house and the garage in one cladding: a base of the same stone as chimney and
// garden wall, above it painted weatherboards that run around all sides without a seam. It takes
// the place of the old plaster, which was put together from many panels. The oak slats around the
// stairs and beside the front door stay. Runs last on the house. Sizes are plan centimetres.
import { OAK, SCALE, STONE } from './avlu-sekil.mjs'
import { Parts, recut } from './ev-parca.mjs'

const FOOT = -54,
  BASE = 66, // top of the stone, 115 cm above the ground
  LEDGE = 70, // and of the slab that covers it
  EAVES = 612, // hidden behind the soffit of the roof
  BOARD = (EAVES - LEDGE) / 31,
  // How far things stand out: a board at its upper and lower edge, corner posts and casings, stone.
  OUT = { top: 0.4, low: 1.8, post: 2.8, stone: 4.4, ledge: 5.4 },
  CREAM = [234, 222, 200],
  CAP = [150, 140, 128]

// Oak slats stand here, over boards of their own: [x0, x1, z0, z1].
const SLATS = [
  [175.5, 341.2, FOOT, 246],
  [260.5, 426.2, 262, EAVES],
  [475.5, 641.2, LEDGE, EAVES],
]
// Each side: the axis it faces along and which way, the plane the boards lie on, how far the old
// openings reach out, and its run. `u` runs along the wall.
const front = {
    axis: 1,
    way: 1,
    plane: 956.4,
    old: 955,
    run: [-107, 1106],
    windows: [
      [-55, 108, 76, 234],
      [901, 1018, 152, 233],
      [20, 109, 477, 546],
      [877, 982, 478, 544],
    ],
    holes: SLATS,
    porch: { x: [102, 436], lamps: [158, 380] },
  },
  rear = {
    axis: 1,
    way: -1,
    plane: -107.6,
    old: -106,
    run: [-107, 1106],
    windows: [
      [20, 210, 76, 234],
      [793, 980, 76, 234],
      [20, 210, 382, 540],
    ],
    // The door and the wall of glass have frames of their own.
    holes: [
      [419, 608, FOOT, 246],
      [271, 1090, 302, 594],
    ],
    porch: { x: [344, 678], lamps: [622, 400] },
  },
  right = { axis: 0, way: 1, plane: 1106, run: [-107.6, 956.4] },
  // The garage stands against the lower half of this one.
  left = { axis: 0, way: -1, plane: -107, run: [-107.6, 956.4], holes: [[153, 960, FOOT, 306]] },
  garageLeft = { axis: 0, way: -1, plane: -715, run: [153, 954], top: 287 },
  garageRear = { axis: 1, way: -1, plane: 153, run: [-715, -107], top: 287 },
  garageFront = { axis: 1, way: 1, plane: 953.6, run: [-289, -126], top: 240, posts: false }
const SIDES = [front, rear, right, left, garageLeft, garageRear, garageFront]

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))
// Daylight on a wall. Eaves and porch roofs keep it off, lamps add their own.
function light({ top = EAVES, porch }, u, z) {
  const soffit = top === EAVES ? 591 : top
  let k = 0.76 - 0.3 * Math.exp(-Math.max(0, soffit - z) / 30)
  const glow = [0, 0, 0]
  if (porch) {
    const [a, b] = porch.x,
      in_ = clamp((u - a + 25) / 50) * clamp((b + 25 - u) / 50)
    k *=
      1 - in_ * (z < 250 ? 0.34 * Math.exp(-(250 - z) / 80) : 0.3 * Math.exp(-Math.max(0, z - 268) / 9))
    for (const x of porch.lamps) {
      const far = Math.hypot(u - x, (z - 164) * 0.72)
      const warm = 0.34 * Math.exp(-((far / 34) ** 2)) + 0.1 * Math.exp(-far / 60)
      glow[0] += warm
      glow[1] += warm * 0.74
      glow[2] += warm * 0.4
    }
  }
  return glow.map((v) => k + v)
}

const lines = (list, [a, b], step) => {
  const all = [...new Set([a, b, ...list.filter((v) => v > a && v < b)])].sort((p, q) => p - q)
  return all.flatMap((v, k) => {
    if (!k) return [v]
    const n = Math.ceil((v - all[k - 1]) / step - 1e-6)
    return Array.from({ length: n }, (_, i) => all[k - 1] + ((v - all[k - 1]) * (i + 1)) / n)
  })
}
class Wall {
  constructor(out, side) {
    Object.assign(this, {
      out,
      side,
      top: side.top ?? EAVES,
      open: [...(side.windows ?? []), ...(side.holes ?? [])],
    })
  }
  // A flat patch. Corners are [along the wall, height, distance from it], `k` its shade.
  face(material, corners, tint, k, uv) {
    const { axis, way, plane } = this.side,
      part = this.out.part(material),
      first = part.p.length / 3
    corners.forEach(([u, z, d], n) => {
      const away = plane + way * d,
        lit = light(this.side, u, z),
        shade = typeof k === 'number' ? k : k[n]
      part.p.push(...(axis ? [u, away, z] : [away, u, z]))
      part.t.push(...uv(u, z, d))
      part.c.push(...tint.map((v, q) => clamp(Math.round(v * lit[q] * shade), 0, 255)), 255)
    })
    // The plan mirrors the model. Corners run to the right and up as seen for x and +y.
    const turn = axis ? way > 0 : way < 0
    part.i.push(...(turn ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]).map((n) => first + n))
  }
  free(u, z) {
    return !this.open.some(([a, b, c, d]) => u > a && u < b && z > c && z < d)
  }
  // All patches of one height share their upright lines, so no hairline opens between them.
  columns(step) {
    const { run, porch } = this.side,
      near = porch ? lines([], [porch.x[0] - 60, porch.x[1] + 60], 14) : []
    return lines([...this.open.flatMap(([a, b]) => [a, b]), ...near], run, step)
  }
  boards() {
    const us = this.columns(75)
    for (let row = 0; ; row++) {
      const z0 = LEDGE + row * BOARD,
        z1 = z0 + BOARD
      if (z0 > this.top - 1) break
      const slope = (z) => OUT.low + ((OUT.top - OUT.low) * (z - z0)) / BOARD,
        // Bright where it leans to the sky, dark just below the next board.
        shade = (z) => {
          const t = (z - z0) / BOARD
          return t < 0.8 ? 1 - 0.06 * t : 0.952 - 1.25 * (t - 0.8)
        },
        wood = (u, z) => [u * 0.00719 + row * 0.373, (z - z0) * 0.00719 + row * 0.217],
        zs = lines(
          [z0 + BOARD * 0.8, ...this.open.flatMap(([, , c, d]) => [c, d])],
          [z0, Math.min(z1, this.top)],
          99,
        )
      for (let i = 1; i < us.length; i++) {
        const [a, b] = [us[i - 1], us[i]],
          mid = (a + b) / 2
        for (let j = 1; j < zs.length; j++) {
          const [c, d] = [zs[j - 1], zs[j]]
          if (!this.free(mid, (c + d) / 2)) continue
          this.face(
            'Renk',
            [
              [a, c, slope(c)],
              [b, c, slope(c)],
              [b, d, slope(d)],
              [a, d, slope(d)],
            ],
            CREAM,
            [shade(c), shade(c), shade(d), shade(d)],
            wood,
          )
        }
        if (row && this.free(mid, z0 + 0.1))
          this.face(
            'Renk',
            [
              [a, z0, OUT.top - 0.2],
              [b, z0, OUT.top - 0.2],
              [b, z0, OUT.low],
              [a, z0, OUT.low],
            ],
            CREAM,
            0.34,
            (u, z, d) => [u * 0.00719, d * 0.00719],
          )
      }
    }
  }
  // A bar on the wall with its three or four visible sides.
  bar(material, [a, b], [c, d], out, tint, { from = 0, k = 1, scale = 0.00719, step = 90 } = {}) {
    const us = lines([], [a, b], step),
      zs = lines([], [c, d], step),
      long = b - a > d - c,
      uv = (u, z, q) => (long ? [u * scale, (z + q) * scale] : [z * scale, (u + q) * scale])
    for (let i = 1; i < us.length; i++)
      for (let j = 1; j < zs.length; j++) {
        const [p, q, r, s] = [us[i - 1], us[i], zs[j - 1], zs[j]]
        this.face(
          material,
          [
            [p, r, out],
            [q, r, out],
            [q, s, out],
            [p, s, out],
          ],
          tint,
          k,
          uv,
        )
      }
    for (let i = 1; i < us.length; i++) {
      const [p, q] = [us[i - 1], us[i]]
      this.face(
        material,
        [
          [p, d, out],
          [q, d, out],
          [q, d, from],
          [p, d, from],
        ],
        tint,
        k * 1.12,
        uv,
      )
      this.face(
        material,
        [
          [p, c, from],
          [q, c, from],
          [q, c, out],
          [p, c, out],
        ],
        tint,
        k * 0.4,
        uv,
      )
    }
    for (let j = 1; j < zs.length; j++) {
      const [r, s] = [zs[j - 1], zs[j]]
      this.face(
        material,
        [
          [a, r, from],
          [a, r, out],
          [a, s, out],
          [a, s, from],
        ],
        tint,
        k * 0.72,
        uv,
      )
      this.face(
        material,
        [
          [b, r, out],
          [b, r, from],
          [b, s, from],
          [b, s, out],
        ],
        tint,
        k * 0.72,
        uv,
      )
    }
  }
  stone() {
    const us = this.columns(60),
      zs = [FOOT, -44, -30, -5, 30, BASE],
      s = 0.00532
    for (let i = 1; i < us.length; i++) {
      const [a, b] = [us[i - 1], us[i]]
      if (!this.free((a + b) / 2, BASE - 1)) continue
      for (let j = 1; j < zs.length; j++) {
        const [c, d] = [zs[j - 1], zs[j]],
          low = (z) => 1.1 * (0.6 + 0.4 * clamp((z + 49) / 70) ** 0.7)
        this.face(
          'Kaba taş',
          [
            [a, c, OUT.stone],
            [b, c, OUT.stone],
            [b, d, OUT.stone],
            [a, d, OUT.stone],
          ],
          STONE,
          [low(c), low(c), low(d), low(d)],
          (u, z) => [u * s, -(z - FOOT) * s],
        )
      }
    }
    // The slab on top, from one opening to the next. It also closes the ends of the stone.
    const stops = [
      this.side.run[0],
      ...this.open.filter(([, , c]) => c < BASE).flatMap(([a, b]) => [a, b]),
      this.side.run[1],
    ]
    for (let k = 0; k < stops.length; k += 2) {
      const [a, b] = [stops[k], stops[k + 1]]
      if (b - a < 2) continue
      this.bar(
        'Sıva',
        [a - (k ? 0 : OUT.ledge), b + (k + 2 < stops.length ? 0 : OUT.ledge)],
        [BASE, LEDGE],
        OUT.ledge,
        CAP,
        { scale: 0.004 },
      )
      for (const [u, way] of [
        [a, -1],
        [b, 1],
      ])
        this.face(
          'Kaba taş',
          [
            [u, FOOT, way < 0 ? 0 : OUT.stone],
            [u, FOOT, way < 0 ? OUT.stone : 0],
            [u, BASE, way < 0 ? OUT.stone : 0],
            [u, BASE, way < 0 ? 0 : OUT.stone],
          ],
          STONE,
          0.7,
          (_, z, d) => [d * s, -(z - FOOT) * s],
        )
    }
  }
  casings() {
    const { windows = [], old, plane, way } = this.side,
      deep = (old - plane) * way
    for (const [a, b, c, d] of windows) {
      const w = 7.5,
        trim = { from: 0, k: 1.03 }
      // The oak sill of the window closes the lower side.
      this.bar('Renk', [a - w, a], [c - 3, d + w], OUT.post, CREAM, trim)
      this.bar('Renk', [b, b + w], [c - 3, d + w], OUT.post, CREAM, trim)
      this.bar('Renk', [a, b], [d, d + w], OUT.post, CREAM, trim)
      // The sides of the opening, back to the old wall.
      const uv = (u, z, q) => [(u + z) * 0.00719, q * 0.00719]
      for (const u of [a, b])
        this.face(
          'Renk',
          [
            [u, c, deep],
            [u, c, OUT.post],
            [u, d, OUT.post],
            [u, d, deep],
          ],
          CREAM,
          0.62,
          uv,
        )
      this.face(
        'Renk',
        [
          [a, d, deep],
          [b, d, deep],
          [b, d, OUT.post],
          [a, d, OUT.post],
        ],
        CREAM,
        0.42,
        uv,
      )
      this.face(
        'Renk',
        [
          [a, c, deep],
          [b, c, deep],
          [b, c, OUT.post],
          [a, c, OUT.post],
        ],
        CREAM,
        0.8,
        uv,
      )
    }
  }
}
// Upright posts close the boards at the corners. Two walls share each of them.
function corners(out) {
  const wide = 11
  for (const side of [front, rear, right, left, garageLeft, garageRear]) {
    const wall = new Wall(out, side),
      [a, b] = side.run,
      span = (from, to, low) =>
        wall.bar('Renk', [from, to], [low, wall.top], OUT.post, CREAM, { k: 1.03, step: 60 })
    // The garage meets the house at one end only.
    if (side !== garageRear) span(b - wide, b + OUT.post, side === left ? 306 : LEDGE)
    if (side !== garageLeft) span(a - OUT.post, a + wide, LEDGE)
    else span(a - OUT.post, a + wide, LEDGE)
  }
}

// Takes the old outer faces away, except behind the slats.
function strip(part) {
  const inSlats = (q) => {
    const [x, z] = [0, 2].map((k) => q.reduce((sum, v) => sum + v[k], 0) / q.length)
    return SLATS.some(([a, b, c, d]) => x > a && x < b && z > c && z < d)
  }
  const inGarage = (q) => {
    const [y, z] = [1, 2].map((k) => q.reduce((sum, v) => sum + v[k], 0) / q.length)
    return y > 153 && z < 306
  }
  const beyond = (q, n, axis, way, face, thin) =>
    (Math.abs(n[axis]) > 0.9 && q.every((v) => (v[axis] - face) * way > -0.1)) ||
    q.every((v) => (v[axis] - thin) * way > -0.1)
  const slatCuts = SLATS.flatMap(([a, b, c, d]) => [
      [0, a],
      [0, b],
      [2, c],
      [2, d],
    ]),
    clean = (rule, cuts, stays) => {
      part = recut(
        part,
        (q, n) => rule(q, n) && cuts,
        (q) => (stays(q) ? q : null),
      )
    }
  clean((q, n) => beyond(q, n, 1, 1, 950, 955), slatCuts, inSlats)
  clean(
    (q, n) => beyond(q, n, 1, -1, -100, -106),
    [],
    () => false,
  )
  clean(
    (q, n) => beyond(q, n, 0, 1, 1100, 1106),
    [],
    () => false,
  )
  clean(
    (q, n) => beyond(q, n, 0, -1, -100, -107),
    [
      [1, 153],
      [2, 306],
    ],
    inGarage,
  )
  return part
}

// The slats came from three places, each with a shade and a grain of its own. They all get the same
// oak with an upright grain, and the same dark ground behind them. The lower ones end on the stone.
function slats(parts) {
  const paint = (part, belongs, colour) =>
    recut(
      part,
      (q) => belongs(q) && [],
      (q, n) =>
        q.map(([x, y, z, u, v, , , , alpha]) => {
          const high = x > SLATS[2][0] ? Math.max(z, LEDGE) : z,
            { tint, uv = [u, v] } = colour(x, high, n),
            lit = light(front, x, high)
          return [x, y, high, ...uv, ...tint.map((c, k) => clamp(c * lit[k], 0, 255)), alpha]
        }),
    )
  const within = (q, y) =>
    q.every((v) => v[1] > y && SLATS.some(([a, b]) => v[0] > a - 0.6 && v[0] < b + 0.6))
  parts.set(
    'Meşe',
    paint(
      parts.get('Meşe'),
      (q) => within(q, 956.9) && q.every((v) => v[1] < 958.6),
      (x, z, n) => {
        // Neighbours differ a little, as cut from different planks.
        const k = Math.floor((x + 0.4) / 5),
          plank = 0.95 + (0.1 * ((k * 7) % 5)) / 4,
          side = Math.abs(n[1]) > 0.9 ? 1.18 : 0.5
        return {
          tint: OAK.map((c) => c * plank * side),
          uv: [z * SCALE.Meşe + k * 0.31, x * SCALE.Meşe + k * 0.17],
        }
      },
    ),
  )
  parts.set(
    'Sıva',
    paint(
      parts.get('Sıva'),
      (q) => within(q, 949.9),
      () => ({ tint: [26, 17, 9] }),
    ),
  )
}

export function facade(nodes) {
  const named = (name) => nodes.find((n) => n.name === name).parts,
    ground = named('Zemin | Yapı')
  for (const parts of [ground, named('Üst kat | Yapı')]) parts.set('Sıva', strip(parts.get('Sıva')))
  for (const parts of [ground, named('Üst kat | Yapı')]) slats(parts)
  // The outer plaster of the garage.
  const shop = named('Garaj düzeni')
  shop.set(
    'Sıva',
    recut(
      shop.get('Sıva'),
      (q, n) =>
        [
          [0, -715],
          [1, 153],
          [1, 955],
        ].some(
          ([axis, at]) => Math.abs(n[axis]) > 0.9 && q.every((v) => Math.abs(v[axis] - at) < 0.1),
        ) && [],
      () => null,
    ),
  )
  const out = new Parts()
  for (const side of SIDES) {
    const wall = new Wall(out, side)
    wall.boards()
    wall.stone()
    wall.casings()
  }
  corners(out)
  nodes.push({ name: 'Dış cephe kaplaması', origin: undefined, parts: out.parts })
}
