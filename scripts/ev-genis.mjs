// Widens the house by one metre on every side. Doors, windows and furniture keep their size and
// move. Walls, floors, ceilings and the roof grow in between. The garden goes along with the side
// of the house each thing belongs to. Where a place is now stands in src/genis.ts.
// Sizes are plan centimetres of the old house, unless a comment says otherwise.
import { MORE, bend, garage, outdoorX, outdoorY, outdoors, roomAt } from '../src/genis.ts'
import { open, save } from './ev-glb.mjs'
import { Parts, blank, carry, every, pieces, split, stretch, trim } from './ev-parca.mjs'
import { attic } from './ev-cati-ic.mjs'
import { facade } from './ev-cephe.mjs'
import { interior } from './ev-ic.mjs'
import { rearrange } from './ev-merdiven.mjs'
import { cutPane, pane, topPane } from './ev-merdiven-cam.mjs'
import { stairLight } from './ev-merdiven-led.mjs'
import { suite } from './ev-ebeveyn.mjs'
import { common } from './ev-ortak.mjs'
import { upper } from './ev-ust.mjs'
import { surroundings } from './avlu-cevre.mjs'
import { village } from './koy.mjs'

const still = (d) => [[0, d]],
  // Floors and ceilings, with the stairwell at its new place.
  SLAB = {
    X: [
      [0, -100],
      [237, 237],
      [452, 452],
      [1000, 1100],
    ],
    Y: [
      [0, -100],
      [508, 608],
      [850, 950],
    ],
  },
  // Walls behind and in front. The windows keep their size.
  REAR = [
    [345, 245],
    [385, 385],
    [640, 640],
    [657, 757],
  ],
  FRONT = [
    [213, 113],
    [290, 290],
    [642, 642],
    [770, 870],
  ],
  // The outer faces beside the garage and beside the barbecue.
  WEST = [
    [16, -84],
    [46, 146],
  ],
  EAST = [
    [110, 10],
    [480, 580],
  ],
  LONG = [
    [-28, -128],
    [1027, 1127],
  ]

// The roof keeps its slope, so its ridge rises.
const SLOPE = 0.5592,
  RIDGE = 425,
  RISE = SLOPE * MORE,
  under = (y) => 955 - SLOPE * Math.abs(y - RIDGE),
  now = (y) => 955 + RISE - SLOPE * Math.abs(y - RIDGE),
  // Tops of walls follow it. Everything lower keeps its height.
  lift = (v, w) => (v[2] > under(v[1]) - 8 ? v[2] + now(w[1]) - under(v[1]) : v[2])

const within = ({ mid }, [x0, x1, y0, y1, z0 = -1e9, z1 = 1e9]) =>
  mid[0] > x0 && mid[0] < x1 && mid[1] > y0 && mid[1] < y1 && mid[2] > z0 && mid[2] < z1
const wide = ({ low, high }, k) => high[k] - low[k]
const at = (map, v) => bend(map, v) - v

// Furniture upstairs that moves as one: outline, then how far.
const GROUPS = {
  'Üst kat | Yapı': [
    // Pictures and lamps of the stairs.
    [
      [290, 400, 820, 840],
      [0, MORE],
    ],
    [
      [425, 447, 670, 815],
      [0, MORE],
    ],
  ],
  'Üst kat | Koridor ve çamaşır dolabı': [
    [
      [-10, 118, 355, 472, 300, 495],
      [-86, 75],
    ],
    [
      [125, 640, 390, 486, 300, 310],
      [-40, 64],
    ],
    [
      [170, 195, 360, 385],
      [0, 30],
    ],
    [
      [475, 706, 550, 796],
      [0, MORE],
    ],
  ],
  'Ebeveyn odası ve giyinme odası': [
    [
      [740, 796, 60, 140, 306, 440],
      [80, -90],
    ],
    [
      [784, 902, 10, 128, 306, 420],
      [80, -90],
    ],
    [
      [455, 830, 30, 345],
      [0, -40],
    ],
    [
      [880, 1025, -25, 120, 300, 530],
      [70, -100],
    ],
    [
      [940, 990, 44, 282],
      [100, -40],
    ],
    [
      [655, 768, 345, 356],
      [0, 30],
    ],
    [
      [783, 917, 380, 552, 300, 310],
      [50, 30],
    ],
  ],
  'Çocuk odası': [
    [
      [145, 330, 125, 316, 300, 320],
      [-50, -45],
    ],
    [
      [180, 236, 124, 180, 480, 600],
      [-50, -45],
    ],
    [
      [325, 452, 45, 336],
      [0, -100],
    ],
    [
      [8, 360, 10, 325],
      [-100, -100],
    ],
  ],
  'Çatı | Yazılım çalışma odası': [
    [
      [90, 336, 235, 556, 600, 616],
      [-50, 0],
    ],
    [
      [10, 76, 270, 456],
      [-100, 60],
    ],
    [
      [8, 218, 644, 740],
      [-100, 100],
    ],
    [
      [0, 370, 108, 285],
      [-50, -100],
    ],
    [
      [418, 566, 180, 450, 600, 616],
      [0, 10],
    ],
    [
      [430, 556, 110, 206],
      [0, -100],
    ],
  ],
  'Çatı | Sinema': [
    [
      [610, 742, 395, 530],
      [0, 100],
    ],
    [
      [740, 858, 474, 608],
      [50, 100],
    ],
    [
      [856, 972, 395, 530],
      [100, 100],
    ],
    [
      [752, 842, 322, 414, 600, 700],
      [50, 100],
    ],
    [
      [755, 822, 405, 560, 780, 960],
      [50, 100],
    ],
    [
      [936, 990, 246, 490],
      [100, 100],
    ],
    [
      [612, 619, 180, 330],
      [0, 100],
    ],
    [
      [610, 641, 140, 222],
      [0, -100],
    ],
    [
      [956, 986, 120, 175],
      [100, -100],
    ],
    [
      [624, 976, 118, 142],
      [50, -48],
    ],
  ],
}
// Materials whose picture shows one thing. It is stretched, not repeated.
const PICTURES = new Set(['Manzara', 'Orman', 'Perde', 'Poster', 'Kilim', 'Ekran', 'Monitör', 'Renk'])

// The room in front of a face of a wall, floor or ceiling.
function shell(name) {
  const top = name.startsWith('Çatı')
  return (_, { n, at: [x, y, z] }) => {
    const [px, py, pz] = [x + n[0] * 9, y + n[1] * 9, z + n[2] * 9]
    const level = top ? Math.max(480, pz) : name.startsWith('Üst') ? 400 : 100
    if (px < 1 && n[0] < -0.5)
      return top ? { ...faceOf(50, py, level), X: still(-MORE) } : { X: still(-MORE), Y: WEST }
    if (px > 999 && n[0] > 0.5)
      return top ? { ...faceOf(950, py, level), X: still(MORE) } : { X: still(MORE), Y: EAST }
    return faceOf(px, py, level)
  }
}
function faceOf(x, y, z) {
  const room = roomAt(x, y, z)
  if (!room) return SLAB
  // The new ridge stands over the old Y 325.
  return z >= 470 ? { X: room.X, Y: room.Y, cuts: [[], [325]], lift } : { X: room.X, Y: room.Y }
}

function widenHouse(name, part, material) {
  const out = blank(),
    top = name.startsWith('Çatı |'),
    groups = GROUPS[name] ?? [],
    structure = /Yapı$|Bölmeler$|Taşıyıcılar/.test(name),
    picture = !PICTURES.has(material),
    face = shell(name)
  for (const q of pieces(part)) {
    const { low, high, mid, tris } = q
    const group = groups.find(([box]) => within(q, box))
    if (group && !(material === 'Döşemelik' && wide(q, 0) > 300)) {
      // Never pull a long backing along with the things in front of it.
      if (Math.max(wide(q, 0), wide(q, 1)) < 345) {
        carry(part, tris, out, [...group[1], 0])
        continue
      }
    }
    if (name === 'Çatı | Sinema' && high[1] < 120 && wide(q, 0) > 300) {
      // The panel behind the screen reached through the tiles.
      stretch(
        part,
        tris,
        out,
        () => ({ X: LONG, Y: still(-MORE), lift: (v, w) => Math.min(v[2], now(w[1])) }),
        {
          picture,
        },
      )
      continue
    }
    if (top && structure) {
      if (roof(part, q, out, material)) continue
    }
    const flat = wide(q, 0) > 900 && wide(q, 1) > 800
    if (flat && !top) {
      stretch(part, tris, out, () => SLAB)
      continue
    }
    if (structure && !top) {
      if (material === 'Kaba taş') {
        stretch(part, tris, out, (t, { n }) =>
          n[0] < -0.5
            ? { X: still(-MORE), Y: WEST }
            : n[0] > 0.5
              ? { X: still(MORE), Y: EAST }
              : n[1] < -0.5
                ? { X: REAR, Y: still(-MORE) }
                : n[1] > 0.5
                  ? { X: FRONT, Y: still(MORE) }
                  : SLAB,
        )
        continue
      }
      // Everything in the front and rear walls follows the windows.
      if (high[1] < 26) {
        stretch(part, tris, out, () => ({ X: REAR, Y: still(-MORE) }), { picture })
        continue
      }
      if (low[1] > 820) {
        stretch(part, tris, out, () => ({ X: FRONT, Y: still(MORE) }), { picture })
        continue
      }
      if (name.startsWith('Zemin')) {
        // The stairs, their walls and the doorway to the garage.
        if (mid[0] > 224 && mid[0] < 462 && low[1] > 500) carry(part, tris, out, [0, MORE, 0])
        else if (high[0] < 20 && wide(q, 1) < 200)
          // Its frame spans the wall, and each side of it stays on its own face.
          carry(part, tris, out, ([x, y, z]) => [x + (x > 0 ? at(SLAB.X, 13) : -MORE), y + MORE, z])
        else stretch(part, tris, out, face, { picture })
        continue
      }
      if (name.startsWith('Giriş katı')) {
        // The guest WC keeps its walls. Its old spot and the open leaf on its wall go.
        const gone = low[2] > 282 || (material === 'Meşe' && wide(q, 1) > 60 && high[2] < 222)
        if (low[0] > 770 && low[1] > 595 && !gone) carry(part, tris, out, [MORE, MORE, 0])
        // The beams and spots of the big room are set anew in scripts/ev-ic.mjs.
        continue
      }
      if (mid[0] > 224 && mid[0] < 462 && low[1] > 510 && high[1] < 850) {
        carry(part, tris, out, [0, MORE, 0])
        continue
      }
    }
    // Whatever is longer than a door grows with its room. Small things keep their shape.
    const grows =
      structure ||
      flat ||
      wide(q, 0) > 200 ||
      wide(q, 1) > 200 ||
      (material === 'Karo' && wide(q, 0) > 90)
    const small = Math.max(...[0, 1, 2].map((k) => wide(q, k))) < 60
    // Hall and guest WC are furnished anew in scripts/ev-giris.mjs and scripts/ev-wc.mjs.
    if (name.startsWith('Giriş holü')) continue
    if (name.startsWith('Üst kat | K') && low[1] > 820 && wide(q, 0) < 8 && wide(q, 2) > 250) {
      // The narrow tiles of the showers go on side by side where the wall grew.
      const room = roomAt(mid[0], mid[1], 400),
        [a, b] = [bend(room.X, low[0] - 0.15), bend(room.X, high[0] + 0.15)],
        count = Math.max(1, Math.round((b - a) / 7)),
        w = (b - a) / count
      for (let k = 0; k < count; k++)
        carry(part, tris, out, ([x, y, z]) => [
          a + k * w + 0.15 + ((x - low[0]) / wide(q, 0)) * (w - 0.3),
          y + MORE,
          z,
        ])
      continue
    }
    if (grows && !small) stretch(part, tris, out, face, { picture })
    else {
      const room = roomAt(mid[0], mid[1], top ? Math.max(480, mid[2]) : 400)
      const d = room ? [at(room.X, mid[0]), at(room.Y, mid[1])] : outdoorsShift(mid)
      carry(part, tris, out, [...d, 0])
    }
  }
  // Cords and shelves of the attic end below the tiles.
  if (top && !structure)
    for (let k = 0; k < out.p.length; k += 3)
      out.p[k + 2] = Math.min(out.p[k + 2], now(out.p[k + 1]) + 2)
  return out
}
const outdoorsShift = ([x, y]) => outdoors(x, y).map((v, k) => v - [x, y][k])

// Tiles, boards, rafters and the ridge. Returns whether the piece belonged to them.
function roof(part, q, out, material) {
  const { low, high, mid, tris } = q
  const over = (v, w) => v[2] + now(w[1]) - under(v[1])
  if (material === 'Kiremit') {
    stretch(part, tris, out, (_, { at: [, y] }) => ({
      X: LONG,
      Y:
        y < RIDGE
          ? [
              [325, 225],
              [RIDGE, RIDGE],
            ]
          : [
              [RIDGE, RIDGE],
              [525, 625],
            ],
      cuts: [[], [RIDGE]],
      lift: over,
    }))
    // The old picture of the roof carried the shade of the rooms below it. Tiles are one colour.
    const clean = []
    for (const t of tris)
      for (let k = 0; k < 3; k++) {
        const v = part.i[t + k],
          [x, y, z] = part.p.slice(v * 3, v * 3 + 3)
        if (x > 270 && x < 420 && y > 150 && y < 700 && z > under(y) + 12)
          clean.push(part.c[v * 4 + 1] * 1e6 + v)
      }
    const v = clean.sort((a, b) => a - b)[clean.length >> 1] % 1e6
    for (let k = 0; k < out.p.length / 3; k++)
      if (out.p[k * 3 + 2] > now(out.p[k * 3 + 1]) + 12)
        for (let n = 0; n < 3; n++) out.c[k * 4 + n] = part.c[v * 4 + n]
    return true
  }
  if (material !== 'Meşe') return clip(part, q, out)
  if (wide(q, 0) > 900) {
    // One ridge board and beam, and boards along both slopes.
    if (mid[1] > 420 && mid[1] < 430) {
      stretch(part, tris, out, () => ({ X: LONG, Y: still(0), lift: (v) => v[2] + RISE }))
      return true
    }
    const way = mid[1] < RIDGE ? -1 : 1
    stretch(part, tris, out, () => ({ X: LONG, Y: still(way * MORE) }))
    if (Math.abs(mid[1] - RIDGE) < 115)
      stretch(part, tris, out, () => ({ X: LONG, Y: still(0), lift: (v) => v[2] + RISE }))
    return true
  }
  // Rafters: the lower end moves out, the upper one up.
  if (low[2] > 700 && wide(q, 1) > 240 && wide(q, 0) < 20 && high[2] > 940) {
    const way = mid[1] < RIDGE ? -1 : 1,
      x =
        low[0] > 640 && high[0] < 920
          ? [0, 50, 100][Math.round((low[0] - 654) / 121)]
          : bend(LONG, mid[0]) - mid[0]
    if (low[0] > 598 && high[0] < 612) return false
    carry(part, tris, out, ([a, b, c]) =>
      (b - RIDGE) * way > 130 ? [a + x, b + way * MORE, c] : [a + x, b, c + RISE],
    )
    return true
  }
  return false
}
// The two walls beside the stairs stood out above the tiles. They now end below them.
function clip(part, q, out) {
  const { low, high, tris } = q
  if (high[1] < 840 || low[1] < 700 || low[1] > 760 || low[2] < 600) return false
  carry(part, tris, out, ([x, y, z]) => [x, y + MORE, Math.min(z, under(y) + 4)])
  return true
}

// Garden things. Leaves, stones and boards are many small pieces, so a place decides.
function yardShift([x, y, z], { low, high }) {
  // Bushes along the house stand right and left of the porches.
  if ((y > 880 && y < 1030) || (y > -135 && y < 5))
    if (
      z < 26 &&
      low[2] > -46 &&
      high[2] < 34 &&
      (x < 300 || x > (y > 400 ? 716 : 680)) &&
      x < 1010 &&
      x > -15
    )
      return [x < 300 ? -MORE : MORE, y > 400 ? MORE : -MORE]
  if (y > 400 && x > 390 && x < 740) return [0, MORE]
  if (y < 400 && x > 330 && x < 690) return [0, -MORE]
  return outdoorsShift([x, y])
}
const inGarage = ({ low, high }) => high[0] < 30 && low[0] > -660 && low[1] > 0 && high[1] < 912

function widenYard(name, part, material) {
  const out = blank()
  if (material === 'Çim') {
    if (/^(Cephe|Bahçe çimi)/.test(name)) lawn(part, out)
    else for (const q of pieces(part)) carry(part, q.tris, out, [...outdoorsShift(q.mid), 0])
    // Grass everywhere shares one picture, laid out from the same corner.
    for (let k = 0; k < out.p.length / 3; k++) {
      out.t[k * 2] = out.p[k * 3] / 298
      out.t[k * 2 + 1] = out.p[k * 3 + 1] / 298
    }
    return out
  }
  for (const q of pieces(part)) {
    if (name.startsWith('Cephe') && inGarage(q) && q.high[2] > 300) {
      // The roof of the garage ends at the wall of the house and no longer inside it.
      const cut = trim(part, q.tris, 0, -7.5)
      carry(cut, every(cut), out, [...garage, 0])
      continue
    }
    const d = yardShift(q.mid, q)
    carry(part, q.tris, out, [...d, 0])
    // The wall is longer now. One more bush fills the gap on each side of the porches.
    if (name.startsWith('Cephe') && material === 'Renk' && q.mid[2] < 26 && Math.abs(d[0]) === MORE) {
      const [x, y] = q.mid
      if ((y > 880 && y < 1030) || (y > -135 && y < 5)) {
        if (x > 130 && x < 300) carry(part, q.tris, out, [y > 400 ? 40 : 34, d[1], 0])
        if (x > (y > 400 ? 716 : 680) && x < (y > 400 ? 800 : 800))
          carry(part, q.tris, out, [y > 400 ? 26 : 12, d[1], 0])
      }
    }
  }
  return out
}
function lawn(part, out) {
  const xs = [-640, -560, -480, -400, -320, -240, -160, -80, 0, 300, 340, 690, 730, 738, 760, 1000],
    ys = [-500, -400, -300, -200, -100, 60, 110, 425, 455, 480],
    ids = new Map()
  const put = (v, side) => {
    // On the line beside the house the two halves of the garden meet.
    const x = Math.min(side[1], Math.max(side[0], v[0])),
      y = v[1],
      to = [
        outdoorX(x, side[2]),
        outdoorY(side[0] >= 1000 ? Math.max(1000, x) : Math.min(999.9, x), y),
        v[2],
      ],
      key = to.map((n) => Math.round(n * 50)).join() + v.slice(5, 8).map(Math.round).join()
    if (!ids.has(key)) {
      ids.set(key, out.p.length / 3)
      out.p.push(...to)
      out.t.push(0, 0)
      out.c.push(...v.slice(5).map(Math.round))
    }
    return ids.get(key)
  }
  for (const t of every(part)) {
    let polys = [
      [0, 1, 2].map((k) => {
        const v = part.i[t + k]
        return [
          part.p[v * 3],
          part.p[v * 3 + 1],
          part.p[v * 3 + 2],
          0,
          0,
          part.c[v * 4],
          part.c[v * 4 + 1],
          part.c[v * 4 + 2],
          part.c[v * 4 + 3],
        ]
      }),
    ]
    for (const [axis, lines] of [
      [0, xs],
      [1, ys],
    ])
      for (const line of lines) polys = polys.flatMap((q) => split(q, axis, line).filter(Boolean))
    for (const q of polys) {
      const mx = q.reduce((s, v) => s + v[0], 0) / q.length,
        my = q.reduce((s, v) => s + v[1], 0) / q.length,
        side = [mx >= 1000 ? 1000 : -1e5, mx >= 1000 ? 1e5 : 1000, my],
        row = q.map((v) => put(v, side))
      for (let k = 2; k < row.length; k++) out.i.push(row[0], row[k - 1], row[k])
    }
  }
}

// Nodes that scripts/avlu.mjs already drew for the wide plot.
const READY = new Set([
  'Bahçe duvarı ve yollar',
  'Duvar lambaları',
  'kapi-bahce',
  'kapi-arac-sol',
  'kapi-arac-sag',
])
// Whole nodes that move as one.
const MOVES = [
  [/^(Sauna|Odun kırma|Sıcak havuz|kapi-sauna|kapi-sicak-oda)/, [-MORE, -MORE]],
  [/^(Ateş çukuru|Çardak)/, [MORE, -MORE]],
  [/^(Mısır|Salatalık|Serender|Garaj|BMW|garaj-kepenk)/, garage],
]
export function widen(input) {
  const glb = open(input),
    nodes = []
  for (const { name, origin, parts } of glb.nodes) {
    if (READY.has(name)) {
      nodes.push({ name, origin, parts })
      continue
    }
    const move = MOVES.find(([re]) => re.test(name))?.[1],
      out = new Parts()
    if (move && origin) {
      nodes.push({ name, origin: [origin[0] + move[0], origin[1] + move[1], origin[2]], parts })
      continue
    }
    for (const [material, part] of parts) {
      let made
      if (move && part.n) made = { ...part, p: part.p.map((v, k) => v + (move[k % 3] ?? 0)) }
      else if (move) {
        made = blank()
        carry(part, every(part), made, [...move, 0])
        if (material === 'Çim')
          for (let k = 0; k < made.p.length / 3; k++) {
            made.t[k * 2] = made.p[k * 3] / 298
            made.t[k * 2 + 1] = made.p[k * 3 + 1] / 298
          }
      } else if (/^(Cephe|Arka bahçe|Bahçe)/.test(name)) made = widenYard(name, part, material)
      else if (name === 'Mutfak ve yemek alanı' || name === 'Salon') continue
      else made = widenHouse(name, part, material)
      if (made.i.length) out.parts.set(material, made)
    }
    if (name === 'Bahçe çimi') nodes.find((n) => n.name.startsWith('Cephe')).extra = out
    else nodes.push({ name, origin, parts: out.parts })
  }
  const front = nodes.find((n) => n.name.startsWith('Cephe'))
  front.parts = new Parts().join(front).join(front.extra).parts
  delete front.extra
  rearrange(nodes)
  cutPane(nodes)
  interior(nodes, glb.nodes)
  upper(nodes, common(nodes, suite(nodes)))
  attic(nodes)
  pane(nodes)
  topPane(nodes)
  stairLight(nodes)
  facade(nodes)
  surroundings(nodes)
  village(glb, nodes)
  return save(glb, nodes)
}
