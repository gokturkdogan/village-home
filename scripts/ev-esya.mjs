// Things of the old rooms that are used again, and small new ones that several rooms share.
// Sizes are centimetres.
import { paint, random } from './avlu-sekil.mjs'
import { Parts, pieces } from './ev-parca.mjs'

// Tints for the pictures of the model, as seen in full light.
export const OAK = [150, 82, 32],
  FRONT = [146, 76, 27],
  SLAT = [104, 48, 15],
  WALNUT = [74, 23, 6],
  MARBLE = [168, 134, 96],
  CREAM = [120, 88, 56],
  PLASTER = [154, 124, 91],
  WOOL = [150, 117, 78],
  LINEN = [140, 108, 72],
  CLAY = [70, 28, 10],
  BLACK = [2.2, 2.1, 2.2],
  IRON = [5, 4.8, 4.8],
  STEEL = [96, 84, 70],
  BRASS = [118, 70, 22],
  GLOW = [250, 214, 120],
  LAMP = [255, 246, 222],
  LEAF = [16, 30, 7]
export const BOOKS = [
  [176, 160, 132],
  [120, 62, 44],
  [58, 74, 66],
  [196, 184, 162],
  [44, 58, 84],
  [150, 116, 70],
  [92, 38, 34],
  [210, 202, 186],
  [74, 82, 58],
  [38, 38, 42],
  [168, 96, 54],
].map((v) => paint(...v))

// Draws furniture against a wall: local x runs to the right as one looks at that wall, y comes out
// of it and z goes up. `side` names the wall, `from` is its x or y where local x is 0.
const WALLS = {
  west: (v) => [
    [-81.5, v, 0],
    [0, -1, 0],
    [1, 0, 0],
  ],
  east: (v) => [
    [1083.4, v, 0],
    [0, 1, 0],
    [-1, 0, 0],
  ],
  rear: (v) => [
    [v, -86, 0],
    [1, 0, 0],
    [0, 1, 0],
  ],
  front: (v) => [
    [v, 935, 0],
    [-1, 0, 0],
    [0, -1, 0],
  ],
  // The side of the stairs toward the hall and toward the cloakroom.
  hall: (v) => [
    [674, v, 0],
    [0, -1, 0],
    [1, 0, 0],
  ],
  stairs: (v) => [
    [445, v, 0],
    [0, 1, 0],
    [-1, 0, 0],
  ],
  // The wall between cloakroom and kitchen, from inside the cloakroom and from the kitchen.
  cloakroom: (v) => [
    [v, 628, 0],
    [1, 0, 0],
    [0, 1, 0],
  ],
  kitchen: (v) => [
    [v, 614, 0],
    [-1, 0, 0],
    [0, -1, 0],
  ],
  wc: (v) => [
    [v, 705, 0],
    [-1, 0, 0],
    [0, -1, 0],
  ],
}
export function against(kit, side, from, draw) {
  const [at, a, b] = WALLS[side](from)
  kit.at(at, [a, b, [0, 0, 1]], draw)
}
// Upright slats from x0 to x1 in front of a dark ground.
export function slats(
  kit,
  [x0, x1],
  y,
  [z0, z1],
  { wide = 2.4, gap = 1.5, deep = 1.6, tint = OAK, ground = SLAT } = {},
) {
  kit.box(
    'Meşe',
    [x0, x1],
    [y - 0.8, y],
    [z0, z1],
    ground.map((v) => v * 0.34),
    { cell: 30, skip: '-y', shade: false },
  )
  const count = Math.round((x1 - x0 + gap) / (wide + gap)),
    step = (x1 - x0 + gap) / count
  for (let k = 0; k < count; k++) {
    const x = x0 + k * step,
      tone = 0.9 + 0.2 * (((k * 7) % 11) / 10)
    kit.box(
      'Meşe',
      [x, x + step - gap],
      [y, y + deep],
      [z0, z1],
      tint.map((v) => v * tone),
      {
        cell: 40,
        skip: '-y',
        shade: false,
        offset: [(k * 0.37) % 1, (k * 0.61) % 1],
      },
    )
  }
}
// The front of a cupboard: one board with a shadow gap around it, and a slim black handle.
export function board(
  kit,
  [x0, x1],
  y,
  [z0, z1],
  {
    tint = FRONT,
    material = 'Meşe',
    pull,
    seed = 0,
    grain = 'z',
    thick = 2,
    gloss = 0.012,
    // A door that opens shows its back too.
    skip = '-y',
  } = {},
) {
  // The picture of the oak ends after 139 cm. On taller boards it is drawn out, so no seam shows.
  const tall = grain === 'z' && z1 - z0 > 100,
    scale = tall ? 0.98 / (z1 - z0) : 0.00719
  kit.box(material, [x0 + 0.25, x1 - 0.25], [y, y + thick], [z0 + 0.25, z1 - 0.25], tint, {
    cell: 34,
    soft: 0.25,
    skip,
    grain,
    gloss,
    shade: false,
    scale,
    offset: [tall ? 0.01 - z0 * scale : (seed * 0.37) % 1, (seed * 0.23) % 1],
  })
  if (!pull) return
  const { x, z, long = 18, flat = false } = pull,
    out = y + thick
  if (flat) {
    kit.box('Renk', [x - long / 2, x + long / 2], [out + 2.2, out + 3.2], [z - 0.6, z + 0.6], BLACK, {
      soft: 0.25,
      shade: false,
      gloss: 0.06,
    })
    for (const s of [-1, 1])
      kit.box(
        'Renk',
        [x + s * (long / 2 - 2) - 0.5, x + s * (long / 2 - 2) + 0.5],
        [out, out + 2.3],
        [z - 0.4, z + 0.4],
        BLACK,
        { shade: false },
      )
  } else {
    kit.box('Renk', [x - 0.6, x + 0.6], [out + 2.2, out + 3.2], [z - long / 2, z + long / 2], BLACK, {
      soft: 0.25,
      shade: false,
      gloss: 0.06,
    })
    for (const s of [-1, 1])
      kit.box(
        'Renk',
        [x - 0.4, x + 0.4],
        [out, out + 2.3],
        [z + s * (long / 2 - 2) - 0.5, z + s * (long / 2 - 2) + 0.5],
        BLACK,
        { shade: false },
      )
  }
}
// A hidden strip of light. `lamps` gets a row of soft lights along it.
export function strip(
  kit,
  [x0, x1],
  y,
  z,
  lamps,
  { dir = [0, 0, -1], power = 0.1, step = 40, wide = 1.2, tone = [1, 0.8, 0.45], beam = 1 } = {},
) {
  kit.box('Renk', [x0, x1], [y, y + wide], [z - 0.4, z], GLOW, { gloss: -1, shade: false })
  const count = Math.max(1, Math.round((x1 - x0) / step)),
    way = kit.aim(dir)
  for (let k = 0; k < count; k++) {
    const at = kit.place([x0 + ((k + 0.5) * (x1 - x0)) / count, y + wide / 2, z])
    lamps.push({ at: at.map((v, q) => v + way[q] * 1.5), tone, power, dir: way, beam })
  }
}

// Pieces of an old node whose middle lies in `box`, with `at` as their new origin.
export function take(node, [x0, x1, y0, y1, z0 = -10, z1 = 300], at, skip = () => false) {
  const out = new Parts()
  for (const [material, part] of node.parts) {
    if (!part.found) Object.defineProperty(part, 'found', { value: pieces(part) })
    for (const q of part.found) {
      const [x, y, z] = q.mid
      if (x < x0 || x > x1 || y < y0 || y > y1 || z < z0 || z > z1 || skip(material, q)) continue
      const o = out.part(material),
        map = new Map()
      for (const t of q.tris)
        for (let k = 0; k < 3; k++) {
          const v = part.i[t + k]
          if (!map.has(v)) {
            map.set(v, o.p.length / 3)
            for (let n = 0; n < 3; n++) o.p.push(part.p[v * 3 + n] - at[n])
            o.t.push(part.t[v * 2], part.t[v * 2 + 1])
            for (let n = 0; n < 4; n++) o.c.push(part.c[v * 4 + n])
          }
          o.i.push(map.get(v))
        }
    }
  }
  if (!out.parts.size) throw new Error('Eşya bulunamadı ' + [x0, x1, y0, y1])
  return out
}
// Puts such a thing down: turned by degrees, scaled, its light multiplied by `bright`.
export function put(out, { parts }, [x, y, z], { turn = 0, size = 1, bright = 1 } = {}) {
  const [cos, sin] = [Math.cos((turn * Math.PI) / 180), Math.sin((turn * Math.PI) / 180)],
    [w, d, h] = Array.isArray(size) ? size : [size, size, size]
  for (const [name, { p, t, c, i }] of parts) {
    const o = out.part(name),
      from = o.p.length / 3
    for (let k = 0; k < p.length; k += 3) {
      const [a, b] = [p[k] * w, p[k + 1] * d]
      o.p.push(x + a * cos - b * sin, y + a * sin + b * cos, z + p[k + 2] * h)
    }
    for (const v of t) o.t.push(v)
    for (let k = 0; k < c.length; k++)
      o.c.push(k % 4 === 3 ? c[k] : Math.min(255, Math.round(c[k] * bright)))
    for (const v of i) o.i.push(v + from)
  }
}

// A row of books standing along local x from 0 to `long`, spines toward -y.
export function books(kit, long, high, deep, seed) {
  const r = random(seed)
  let x = 0
  while (x < long - 2) {
    const w = 1.6 + 2.6 * r(),
      h = high * (0.74 + 0.26 * r()),
      d = deep * (0.78 + 0.2 * r()),
      tint = BOOKS[Math.floor(r() * BOOKS.length)]
    if (x + w > long) break
    kit.box('Renk', [x, x + w - 0.15], [0, d], [0, h], tint, { cell: 40, shade: false, skip: '-z' })
    if (r() > 0.45)
      kit.box('Renk', [x + 0.25, x + w - 0.4], [-0.08, 0.1], [h * 0.68, h * 0.76], BOOKS[3], {
        shade: false,
        skip: '-z+y',
      })
    x += w
  }
}
// Books lying on each other.
export function pile(kit, count, seed) {
  const r = random(seed)
  let z = 0
  for (let k = 0; k < count; k++) {
    const h = 2 + 1.6 * r(),
      [w, d] = [20 + 5 * r(), 14 + 4 * r()]
    kit.turn([0, 0, z], (r() - 0.5) * 24, () => {
      const tint = BOOKS[Math.floor(r() * BOOKS.length)]
      kit.box('Renk', [-w / 2, w / 2], [-d / 2, d / 2], [0, h], tint, { shade: false, cell: 40 })
      kit.box(
        'Renk',
        [-w / 2 + 0.6, w / 2 + 0.05],
        [-d / 2 - 0.05, d / 2 + 0.05],
        [0.4, h - 0.4],
        BOOKS[7],
        {
          shade: false,
          cell: 40,
          skip: '-z+z-x',
        },
      )
    })
    z += h
  }
  return z
}
// A thrown pot with a soft belly.
export function vase(kit, r, h, tint, { gloss = 0.05, neck = 0.55, material = 'Renk' } = {}) {
  kit.lathe(
    material,
    [
      [0, 0],
      [r * 0.62, 0],
      [r * 0.82, h * 0.12],
      [r, h * 0.36],
      [r * 0.92, h * 0.62],
      [r * neck, h * 0.88],
      [r * neck * 1.12, h],
      [r * neck * 0.9, h],
      [r * neck * 0.8, h * 0.9],
      [0, h * 0.86],
    ],
    tint,
    { around: 18, gloss, uv: (p) => [p[0] * 0.01, p[2] * 0.01] },
  )
}
// Dry stems with soft heads, for vases.
export function reeds(kit, count, h, tint, seed) {
  const r = random(seed)
  for (let k = 0; k < count; k++) {
    const a = r() * 6.28,
      s = 0.1 + 0.26 * r(),
      top = h * (0.75 + 0.3 * r()),
      at = (q) => [Math.cos(a) * s * top * q * q, Math.sin(a) * s * top * q * q, top * q]
    kit.tube('Renk', [at(0.1), at(0.45), at(0.75), at(1)], 0.22, tint, { around: 4 })
    kit.tube(
      'Renk',
      [at(0.72), at(0.8), at(0.92), at(1.04)],
      (q) => [0.4, 1.5, 1.3, 0.2][q],
      tint.map((v) => v * 1.3),
      {
        around: 6,
      },
    )
  }
}
// A candle in a clay cup.
export function candle(kit, r = 4.2, h = 8) {
  kit.lathe(
    'Renk',
    [
      [0, 0],
      [r * 0.9, 0],
      [r, h * 0.2],
      [r, h],
      [r * 0.88, h],
      [r * 0.85, h * 0.72],
      [0, h * 0.72],
    ],
    CLAY,
    { around: 16 },
  )
  kit.lathe(
    'Renk',
    [
      [r * 0.8, h * 0.74],
      [0, h * 0.76],
    ],
    [255, 190, 96],
    { around: 14, gloss: -1 },
  )
  kit.tube(
    'Renk',
    [
      [0, 0, h * 0.8],
      [0, 0, h * 0.98],
      [0.15, 0, h * 1.22],
    ],
    (q) => [0.5, 0.62, 0.06][q],
    [255, 214, 120],
    { around: 6, gloss: -1 },
  )
}
