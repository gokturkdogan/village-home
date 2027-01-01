// The buildings of Aktaş köyü. Place, size, direction and the colour of the roof are those of the
// real ones, src/aktas.ts. Nobody measured their walls: windows, balconies and doors are drawn the
// way houses stand on these slopes, plastered, two to four floors, the lowest one open to the valley.
// Each is drawn twice: with all parts for visitors near by, and in a few faces for those far away.
// Sizes are centimetres in the frame of each house: u to the side, v down the slope, w up.
import { mix, paint } from './avlu-sekil.mjs'
import { AGED, CHESTNUT, RUBBLE, four, hole, pot, steps } from './koy-ev.mjs'
import { DARK, GLASS, IRON, LIT, ROOMS, WHITE, clamp, dye, shade } from './koy-sekil.mjs'
import { arched, finial } from './koy-yapi.mjs'

const FLOOR = 285,
  CONCRETE = paint(176, 172, 164),
  STEEL = paint(206, 210, 214),
  // Plaster as it is seen in the villages of Rize.
  PLASTER = [
    [240, 236, 226],
    [244, 240, 232],
    [238, 226, 200],
    [236, 214, 172],
    [214, 226, 216],
    [236, 204, 184],
    [226, 228, 232],
    [242, 232, 206],
    [206, 218, 226],
  ].map((c) => paint(...c)),
  FRAMES = [WHITE, WHITE, WHITE, paint(118, 78, 50), paint(88, 62, 46)]
const ease = (t) => {
  const v = clamp(t, 0, 1)
  return v * v * (3 - 2 * v)
}
// The roof as the satellite saw it, brighter: it was photographed through haze and shade.
const tiles = ([r, g, b]) =>
  paint(clamp(r * 1.28, 96, 214), clamp(g * 1.16, 62, 178), clamp(b * 1.08, 50, 168))

const BRICK = paint(170, 110, 86),
  GUTTER = paint(212, 210, 204),
  CLOTHS = [
    [214, 70, 66],
    [236, 234, 228],
    [70, 104, 160],
    [232, 196, 96],
    [126, 156, 120],
    [206, 150, 168],
  ].map((c) => paint(...c))

// From afar a window is one bright or dark spot.
const spot = (k, side, [s0, s1, w0, w1], lit) =>
  k.face(
    'Renk',
    [
      [s0 - 4, w0 - 4],
      [s1 + 4, w0 - 4],
      [s1 + 4, w1 + 4],
      [s0 - 4, w1 + 4],
    ].map(([s, w]) => side.at(s, w, 5)),
    lit ? LIT[1] : mix(...GLASS, 0.62),
    { out: side.n, glow: true },
  )
// A balcony along a wall, with washing on the line and flowers on the rail.
function balcony(k, side, [s0, s1], w, { deep = 135, solid, plaster, far }) {
  const box = (a, b, c, d, o, tint, material = 'Köy sıvası', rest = {}) =>
      k.slat(side, [a, b], [c, d], o, tint, material, { fade: 1, ...rest }),
    slab = dye('Köy sıvası', CONCRETE)
  box(s0, s1, w - 16, w, [0, deep], slab, undefined, { dirt: 0.55 })
  if (far) {
    if (solid) box(s0, s1, w, w + 92, [deep - 10, deep], plaster)
    else box(s0, s1, w + 84, w + 92, [deep - 6, deep], STEEL, 'Renk')
    return
  }
  if (solid) {
    const old = { dirt: (p) => (p[2] > w + 60 ? 0.2 : 0.5) }
    box(s0, s1, w, w + 92, [deep - 10, deep], plaster, undefined, old)
    box(s0, s0 + 10, w, w + 92, [0, deep - 10], plaster, undefined, old)
    box(s1 - 10, s1, w, w + 92, [0, deep - 10], plaster, undefined, old)
    box(s0 - 3, s1 + 3, w + 92, w + 97, [deep - 14, deep + 3], slab)
  } else {
    // An iron rail with upright bars, as the smith of the next town makes them.
    const rail = [IRON, paint(236, 236, 232), paint(96, 62, 44)][Math.floor(k.rand() * 3)],
      run = (p, q) => {
        k.bar(p(w + 94), q(w + 94), [2.6, 2], rail, 'Renk', { fade: 1 })
        k.bar(p(w + 10), q(w + 10), 1.4, rail, 'Renk', { fade: 1 })
        const [a, b] = [p(w), q(w)],
          n = Math.max(3, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 15))
        for (let j = 0; j <= n; j++) {
          const at = a.map((v, i) => v + ((b[i] - v) * j) / n),
            thick = j % 6 ? 0.9 : 2,
            [x, y] = [side.way[0] * thick, side.way[1] * thick]
          // A thin bar is one strip that stands askew, so it shows from every side.
          const [i, m] = [x + y, y - x]
          k.face(
            'Renk',
            [
              [at[0] - i, at[1] - m, w + (j % 6 ? 10 : 0)],
              [at[0] + i, at[1] + m, w + (j % 6 ? 10 : 0)],
              [at[0] + i, at[1] + m, w + 93],
              [at[0] - i, at[1] - m, w + 93],
            ],
            rail,
            { out: [m, -i, 0], fade: 1 },
          )
        }
      }
    run(
      (h) => side.at(s0 + 4, h, deep - 5),
      (h) => side.at(s1 - 4, h, deep - 5),
    )
    for (const s of [s0 + 4, s1 - 4])
      run(
        (h) => side.at(s, h, 3),
        (h) => side.at(s, h, deep - 8),
      )
  }
  const [wash, pots] = [k.rand(), k.rand()]
  if (wash < 0.4) {
    // Washing between two hooks: each piece hangs a little askew.
    const high = w + 192,
      o = deep - 24
    k.bar(side.at(s0 + 6, high, o), side.at(s1 - 6, high, o), 0.5, WHITE, 'Renk')
    for (const s of [s0 + 6, s1 - 6]) k.bar(side.at(s, high, 0), side.at(s, high, o), 1.2, IRON, 'Renk')
    let s = s0 + 24 + 30 * k.rand()
    while (s < s1 - 90) {
      const wide = 34 + 42 * k.rand(),
        long = 46 + 52 * k.rand(),
        tint = CLOTHS[Math.floor(k.rand() * CLOTHS.length)],
        [a, b] = [6 * k.rand(), 7 * (k.rand() - 0.5)]
      k.face(
        'Renk',
        [
          side.at(s, high, o),
          side.at(s + wide, high, o),
          side.at(s + wide + b, high - long - a, o + 5),
          side.at(s + b, high - long, o - 4),
        ],
        (p) => shade(tint, p[2] > high - 5 ? 0.86 : 1),
        { out: side.n, fade: 1 },
      )
      s += wide + 8 + 26 * k.rand()
    }
  }
  if (pots < 0.55)
    for (let s = s0 + 30; s < s1 - 24; s += 58 + 60 * k.rand())
      pot(k, side.at(s, w, deep - 32), undefined, 0.95)
}
// The outer part of an air conditioner on two irons.
function cooler(k, side, s, w) {
  const box = (a, b, c, d, o, tint) => k.slat(side, [a, b], [c, d], o, tint, 'Renk', { fade: 1 }),
    white = paint(226, 226, 220)
  box(s - 40, s + 40, w, w + 55, [7, 37], white)
  for (const q of [-28, 28]) box(s + q - 1.5, s + q + 1.5, w - 3, w, [0, 36], IRON)
  const ring = (r, o) =>
    Array.from({ length: 12 }, (_, n) => {
      const q = (n / 12) * 2 * Math.PI
      return side.at(s - 12 + r * Math.cos(q), w + 28 + r * Math.sin(q), o)
    })
  k.face('Renk', ring(21, 37.6), paint(120, 122, 124), { out: side.n, fade: 1 })
  k.face('Renk', ring(18, 38), paint(44, 46, 50), { out: side.n, fade: 1 })
  k.face('Renk', ring(5, 38.6), white, { out: side.n, fade: 1 })
  for (let q = 0; q < 3; q++) box(s + 17, s + 35, w + 12 + q * 12, w + 15 + q * 12, [37, 37.6], IRON)
  box(s + 43, s + 46, w - 70, w + 12, [0, 3], shade(white, 0.86))
}
// The entrance: a steel or wooden leaf sunk into the wall, a step, a small roof and a lamp.
function entrance(k, side, [s0, s1, w0, w1], tint, lit) {
  const p = (s, w, o) => side.at(s, w, o),
    deep = 16,
    plate = (a, b, c, d, o, colour, rest = {}) =>
      k.face('Renk', [p(a, c, o), p(b, c, o), p(b, d, o), p(a, d, o)], colour, {
        out: side.n,
        fade: 1,
        ...rest,
      })
  for (const [points, out] of [
    [[p(s0, w0, 0), p(s0, w1, 0), p(s0, w1, -deep), p(s0, w0, -deep)], side.way],
    [[p(s1, w0, 0), p(s1, w1, 0), p(s1, w1, -deep), p(s1, w0, -deep)], shade(side.way, -1)],
    [
      [p(s0, w1, 0), p(s1, w1, 0), p(s1, w1, -deep), p(s0, w1, -deep)],
      [0, 0, -1],
    ],
    [
      [p(s0, w0, 0), p(s1, w0, 0), p(s1, w0, -deep), p(s0, w0, -deep)],
      [0, 0, 1],
    ],
  ])
    k.face('Renk', points, shade(WHITE, 0.72), { out, fade: 1 })
  plate(s0, s1, w0, w1, -deep, shade(tint, 0.7))
  const [a, b] = [s0 + 8, s1 - 8]
  plate(a, b, w0 + 2, w1 - 8, -deep + 1.5, tint)
  // Two rows of panels, each with a bright upper and a dark lower edge.
  const mid = (a + b) / 2
  for (const [c, d] of [
    [a + 9, mid - 24],
    [mid + 24, b - 9],
  ])
    for (const [e, f] of [
      [w0 + 14, w0 + 78],
      [w0 + 92, w1 - 24],
    ]) {
      plate(c, d, e, f, -deep + 2, shade(tint, 0.62))
      plate(c + 2, d - 1, e + 1, f - 3, -deep + 2.5, shade(tint, 1.22))
    }
  plate(mid - 17, mid + 17, w0 + 22, w1 - 28, -deep + 2, shade(tint, 0.5))
  k.glass(
    [
      [p(mid - 14, w0 + 26, -deep + 3), 0, 0],
      [p(mid + 14, w0 + 26, -deep + 3), 0.3, 0],
      [p(mid + 14, w1 - 32, -deep + 3), 0.3, 1],
      [p(mid - 14, w1 - 32, -deep + 3), 0, 1],
    ],
    ROOMS.kapı,
    lit,
  )
  k.slat(side, [b - 8, b - 5], [w0 + 88, w0 + 118], [-deep + 3, -deep + 8], STEEL, 'Renk', { fade: 1 })
}

// `ground(u, v)` is the height of the land in the frame of the house, `gap` the way to the road.
export function bina(k, house, ground, far = false) {
  const [hu, hv] = house.half,
    pick = k.rand(),
    [dice, taste, rare] = [k.rand(), k.rand(), k.rand()],
    small = hu * hv < 175000,
    // Brown and grey roofs lie on the old houses: stone below, timber above.
    [r, g] = house.tint,
    old = house.roof === 'kiremit' && r < 132 && taste < 0.5,
    // Many a house waits for its plaster: red brick between columns of concrete, the front first.
    raw = !old && (house.roof === 'teras' || (rare * 7.3) % 1 < 0.2),
    body = [-hu, hu, -hv, hv],
    sides = four(k, body),
    order = ['left', 'right', 'back', 'front'],
    // The land along each side, seen from there.
    land =
      (side) =>
      (s, off = 40) => {
        const [u, v] = side.at(s, 0, off)
        return ground(u, v)
      },
    lows = Object.fromEntries(
      Object.entries(sides).map(([name, side]) => [
        name,
        Math.min(...[0, 0.25, 0.5, 0.75, 1].map((t) => land(side)(side.long * t))),
      ]),
    ),
    deep = Math.min(...Object.values(lows)),
    // Where the slope behind it is high, a house gets one more floor: nobody meets its eaves.
    bank = Math.max(
      ...Object.values(sides).flatMap((s) => [0, 0.5, 1].map((t) => land(s)(s.long * t, 90))),
    ),
    above = Math.max(
      house.roof === 'teras' ? 3 : old ? 2 : small ? (dice < 0.6 ? 2 : 1) : dice < 0.3 ? 3 : 2,
      Math.ceil((bank + 200) / FLOOR),
    ),
    cellar = Math.max(0, Math.min(2, Math.floor((-deep - 70) / FLOOR))),
    high = above * FLOOR + 30,
    plaster = old ? paint(236, 228, 208) : PLASTER[Math.floor(pick * PLASTER.length)],
    painted = dye('Köy sıvası', plaster),
    stony = old || taste < 0.3,
    frame = old ? paint(96, 62, 42) : FRAMES[Math.floor(rare * FRAMES.length)],
    wood = pick < 0.5 ? CHESTNUT : AGED,
    entry = order[house.door],
    front = Object.keys(sides),
    close = (p) => p[2] - ground(p[0], p[1])
  for (const name of front) {
    const side = sides[name],
      floorLand = land(side),
      low = lows[name] - 70,
      bricks = raw && (name !== 'front' || taste > 0.6),
      // The door sits where the land before it is most level.
      wish = name === entry ? 0.3 + 0.4 * k.rand() : 0,
      doorAt = wish
        ? [0, 0.1, -0.1, 0.2, -0.2, 0.3, -0.3]
            .map((t) => clamp(side.long * (wish + t), 130, side.long - 130))
            .map((s) => [Math.max(...[-85, 85].map((q) => Math.abs(floorLand(s + q, 90)))), s])
            .reduce((a, b) => (b[0] < a[0] - 8 ? b : a))[1]
        : -1
    // Windows and balconies, floor by floor.
    const slots = Math.max(1, Math.round(side.long / (old ? 260 : 330))),
      wide = old ? 86 : 124,
      tall = old ? 128 : 126,
      panes = [],
      decks = []
    for (let f = -cellar; f < above; f++) {
      const w = f * FLOOR,
        view =
          name === 'front' &&
          !old &&
          f >= 0 &&
          side.long > 640 &&
          // One walks below it.
          [0.09, 0.3, 0.5, 0.79].every((t) => floorLand(side.long * t, 135) < w - 205),
        [b0, b1] = [side.long * (0.5 - 0.29 - 0.12 * rare), side.long * (0.5 + 0.29)]
      if (view) {
        const mid = (b0 + b1) / 2
        decks.push([[b0, b1], w + 2])
        panes.push([[mid - 80, mid + 80, w + 6, w + 212], { lit: k.rand() < 0.3, sill: false }])
      }
      for (let q = 0; q < slots; q++) {
        const mid = ((q + 0.5) * side.long) / slots,
          o = hole(mid, name === 'back' ? wide * 0.8 : wide, w + 92, tall)
        if (o[2] < floorLand(mid) + 45) continue
        if (doorAt > 0 && f === 0 && Math.abs(mid - doorAt) < wide / 2 + 85) continue
        if (view && o[1] > b0 - 20 && o[0] < b1 + 20) continue
        if (f < 0 && k.rand() < 0.35) continue
        panes.push([
          o,
          { lit: k.rand() < 0.17, halves: old ? 1 : 2, cross: old ? 2 : 0, cellar: f < 0 },
        ])
      }
    }
    const door = doorAt > 0 && hole(doorAt, 112, 2, 214),
      open = far ? [] : [...panes.map(([o]) => o), ...(door ? [door] : [])]
    // The wall: what lies below the entrance is stone or bare concrete. Rain splashes the foot of it
    // and runs down from the roof.
    const wall = (material, w0, w1, tint, wear = 0.3) => {
      if (w1 - w0 < 4) return
      if (far) return k.wall(material, side, [w0, w1], tint, { fade: 1, dirt: wear * 0.8, long: 1e5 })
      k.wall(material, side, [w0, w1], tint, {
        open,
        steps: [40, 110, 210].map((q) => lows[name] + q).concat(high - 70),
        fade: 1,
        dim: (p) => (0.62 + 0.38 * ease(close(p) / 90)) * (p[2] > high - 2 ? 0.7 : 1),
        dirt: (p) =>
          clamp(wear + 0.62 * (1 - ease(close(p) / 190)) + (p[2] > high - 72 ? 0.12 : 0), 0, 1),
      })
    }
    const [base, stone] = old ? ['Kuru taş', RUBBLE] : ['Köy taşı', RUBBLE]
    if (stony) wall(base, low, 0, dye(base, stone), 0.35)
    else
      wall('Köy sıvası', low, 0, dye('Köy sıvası', taste > 0.62 ? shade(plaster, 0.9) : CONCRETE), 0.42)
    if (old && above > 1) {
      const boards = pick < 0.6
      wall('Kuru taş', 0, FLOOR, dye('Kuru taş', RUBBLE), 0.25)
      if (boards) wall('Köy tahtası', FLOOR, high, dye('Köy tahtası', shade(wood, 1.15)), 0.2)
      else wall('Köy sıvası', FLOOR, high, painted, 0.26)
      if (!far) {
        for (const w of [FLOOR - 6, high - 24])
          k.slat(
            side,
            [-4, side.long + 4],
            [w, w + 16],
            [0, 6],
            dye('Köy tahtası', shade(wood, 0.8)),
            'Köy tahtası',
            { fade: 1 },
          )
        for (const s of [-4, side.long - 12])
          k.slat(
            side,
            [s, s + 16],
            [FLOOR + 10, high - 24],
            [0, 5],
            dye('Köy tahtası', shade(wood, 0.8)),
            'Köy tahtası',
            {
              fade: 1,
            },
          )
      }
    } else if (bricks) {
      wall('Köy tuğlası', 0, high, dye('Köy tuğlası', BRICK), 0.12)
      // Columns and slabs of concrete between the bricks.
      const grey = dye('Köy sıvası', shade(CONCRETE, 0.92)),
        plate = (s0, s1, w0, w1) =>
          k.slat(side, [s0, s1], [w0, w1], [0, 2.5], grey, 'Köy sıvası', { fade: 1, dirt: 0.55 })
      for (let f = 0; f <= above; f++) plate(0, side.long, f * FLOOR - 4, f * FLOOR + 26)
      if (!far) for (const s of [0, side.long - 32]) plate(s, s + 32, 26, high)
    } else wall('Köy sıvası', 0, high, painted, 0.06 + 0.17 * rare)
    // Slabs show as a pale line between the floors.
    if (!far && !old && !bricks && rare < 0.5)
      for (let f = 1; f < above; f++)
        k.slat(
          side,
          [-3, side.long + 3],
          [f * FLOOR, f * FLOOR + 14],
          [0, 3],
          dye('Köy sıvası', shade(WHITE, 0.92)),
          'Köy sıvası',
          { fade: 1, dirt: 0.35 },
        )
    for (const [o, { cellar: below, ...rest }] of panes)
      if (far) spot(k, side, o, rest.lit)
      else
        k.window(side, o, {
          frame: below ? shade(frame, 0.8) : frame,
          wall: old ? shade(WHITE, 0.7) : bricks ? CONCRETE : plaster,
          ...rest,
        })
    for (const [span, w] of decks)
      balcony(k, side, span, w, { solid: dice < 0.4, plaster: painted, far })
    // Coolers hang beside the windows of the upper floors, high above everybody's head.
    if (!far && !old && name !== 'front')
      for (const [o, { cellar: below }] of panes) {
        const s = Math.min(o[1] + 62, side.long - 60),
          top = Math.max(...[-50, 0, 50].flatMap((q) => [10, 60].map((off) => floorLand(s + q, off))))
        if (!below && o[2] - 100 > top + 170 && k.rand() < 0.14) cooler(k, side, s, o[2] - 30)
      }
    if (door) {
      const tint = old
        ? shade(wood, 0.9)
        : [paint(96, 52, 34), paint(66, 70, 78), paint(128, 78, 46)][Math.floor(rare * 3)]
      if (far) k.slat(side, [door[0], door[1]], [door[2], door[3]], [0, 5], tint, 'Renk')
      else {
        entrance(k, side, door, tint, dice < 0.5)
        const before = [-125, -50, 50, 125].flatMap((q) =>
          [30, 90, 150].map((off) => floorLand(doorAt + q, off)),
        )
        if (Math.max(...before) < 40)
          k.slat(
            side,
            [door[0] - 40, door[1] + 40],
            [246, 256],
            [0, 105],
            dye('Köy sıvası', CONCRETE),
            'Köy sıvası',
            { fade: 1, dirt: 0.5 },
          )
        k.lamp(side, door[1] + 24, 190)
        // A concrete landing before the door, where the land is level enough for one step.
        const land0 = Math.min(ground(...side.at(doorAt, 0, 150).slice(0, 2)), 0)
        if (Math.min(...before) > -50)
          k.slat(
            side,
            [doorAt - 85, doorAt + 85],
            [Math.min(land0, -8) - 40, 2],
            [0, Math.min(150, Math.max(60, house.toRoad))],
            dye('Köy sıvası', CONCRETE),
            'Köy sıvası',
            { fade: 1 },
          )
      }
    }
  }
  roof(k, house, high, { far, old, dice, rare, wood })
  if (far || house.roof === 'teras') return
  // Pipes bring the rain from the gutters down along two corners.
  for (const s of [-1, 1]) {
    const [u, v] = [s * (hu + 6), hv - 21]
    k.bar([s * (hu + house.eave), v, high - 12], [u, v, high - 62], 4, GUTTER, 'Renk', { fade: 1 })
    k.box('Renk', [u - 4.5, u + 4.5], [v - 4.5, v + 4.5], [deep, high - 58], GUTTER, {
      skip: 'ef',
      fade: 1,
    })
  }
}

function roof(k, house, high, { far, old, dice, rare, wood }) {
  const [hu, hv] = house.half,
    [U, V] = [hu + house.eave, hv + house.eave],
    metal = house.roof === 'sac',
    cover = metal ? 'Köy sacı' : 'Köy kiremidi',
    tint = dye(cover, tiles(house.tint)),
    grey = dye('Köy sıvası', CONCRETE)
  if (house.roof === 'teras') {
    // The next floor is still to come: a flat slab with the irons of its columns.
    k.box('Köy sıvası', [-U - 12, U + 12], [-V - 12, V + 12], [high - 6, high + 14], grey, {
      fade: 1,
      dirt: 0.6,
    })
    if (far) return
    for (const [u, v] of [
      [-U, -V],
      [U, -V],
      [U, V],
      [-U, V],
      [0, -V],
      [0, V],
    ]) {
      k.box('Köy sıvası', [u - 15, u + 15], [v - 15, v + 15], [high + 14, high + 60], grey, {
        skip: 'e',
        fade: 1,
        dirt: 0.5,
      })
      for (const [a, b] of [
        [-9, -9],
        [9, -9],
        [9, 9],
        [-9, 9],
      ])
        k.bar(
          [u + a, v + b, high + 58],
          [u + a * 1.2, v + b * 1.2, high + 118 + 14 * k.rand()],
          0.9,
          paint(112, 70, 48),
          'Renk',
        )
    }
    tank(k, [U * 0.4, -V * 0.4, high + 14])
    return
  }
  const long = Math.max(U, V),
    square = long / Math.min(U, V) < 1.12
  if (far) {
    // Four slopes and nothing else.
    const across = V > U,
      half = Math.min(U, V),
      top = high + half * (metal ? 0.3 : 0.46),
      inset = metal && !square ? 0 : half,
      turn = (p) => (across ? [p[1], p[0], p[2]] : p),
      [a, b] = across ? [V, U] : [U, V],
      low = [
        [-a, -b, high],
        [a, -b, high],
        [a, b, high],
        [-a, b, high],
      ],
      ridge = [
        [-a + inset, 0, top],
        [a - inset, 0, top],
      ]
    for (const [points, out, along] of [
      [
        [low[0], low[1], ridge[1], ridge[0]],
        [0, -1, 1],
        [1, 0, 0],
      ],
      [
        [low[2], low[3], ridge[0], ridge[1]],
        [0, 1, 1],
        [1, 0, 0],
      ],
      [
        [low[1], low[2], ridge[1]],
        [1, 0, 1],
        [0, 1, 0],
      ],
      [
        [low[3], low[0], ridge[0]],
        [-1, 0, 1],
        [0, 1, 0],
      ],
    ])
      k.face(cover, points.map(turn), tint, {
        out: turn(out),
        grain: turn(along),
        fade: 1,
        dirt: 0.3,
      })
    k.face('Renk', low.map(turn), shade(WHITE, 0.5), { out: [0, 0, -1], fade: 1 })
    return
  }
  const top = k.roof([-U, U], [-V, V], high, metal ? 0.3 : old ? 0.42 : 0.46, {
    tint,
    hip: !metal || square,
    across: V > U,
    wood: old ? shade(wood, 0.8) : shade(WHITE, 0.72),
    tiles: cover,
    moss: old ? 0.75 : metal ? 0.3 : 0.25 + 0.4 * rare,
    gutter: old ? undefined : GUTTER,
    most: 420,
    thick: 18,
  })
  const [stack, colour] = old
    ? ['Kuru taş', RUBBLE]
    : rare < 0.35
      ? ['Köy tuğlası', BRICK]
      : ['Köy sıvası', paint(214, 206, 192)]
  k.chimney([hu * (0.3 - 0.6 * rare), -hv * 0.35], [high + 30, top + 45], 24, stack, dye(stack, colour))
  // Water is warmed on the roof, television comes from the sky.
  if (!old && dice > 0.35) heater(k, [hu * 0.35, hv * 0.42, high + (V - hv * 0.42) * 0.3])
  if (rare > 0.4) k.dish([-hu * 0.5, hv * 0.5, high + (V - hv * 0.5) * 0.4], 2.2)
}
// Two dark panels under glass and the tank of steel above them.
function heater(k, [u, v, w]) {
  const at = (s, t) => [u + s, v + 95 - t * 135, w + 6 + t * 110]
  for (const s of [-95, 3]) {
    k.face('Renk', [at(s, 0), at(s + 92, 0), at(s + 92, 1), at(s, 1)], paint(158, 162, 166), {
      out: [0, 1, 1],
      fade: 1,
    })
    k.glass(
      [
        [s + 4, 0.03],
        [s + 88, 0.03],
        [s + 88, 0.97],
        [s + 4, 0.97],
      ].map(([a, t]) => [at(a, t).map((n, i) => n + [0, 1, 1][i]), 0.93, 0.05]),
      5,
      false,
      0.5,
    )
  }
  for (const s of [-1, 1]) {
    k.bar([u + s * 90, v - 40, w - 6], [u + s * 90, v - 40, w + 116], 2, STEEL, 'Renk')
    k.bar([u + s * 90, v - 40, w - 2], [u + s * 90, v + 92, w + 4], 1.6, STEEL, 'Renk')
  }
  k.turn(
    'Renk',
    [u - 80, v - 46, w + 132],
    [
      [0, 0],
      [22, 0],
      [27, 6],
      [27, 154],
      [22, 160],
      [0, 160],
    ],
    paint(222, 224, 226),
    { axis: [1, 0, 0], around: 12 },
  )
}
function tank(k, [u, v, w]) {
  k.turn(
    'Renk',
    [u, v, w],
    [
      [58, 0],
      [60, 60],
      [58, 130],
      [20, 150],
      [0, 151],
    ],
    paint(44, 96, 168),
    { around: 14 },
  )
}

// Barns, sheds and garages: one low room under a sheet of metal.
export function ek(k, house, ground, far = false) {
  const [hu, hv] = house.half,
    dice = k.rand(),
    sides = four(k, [-hu, hu, -hv, hv]),
    high = 235 + 40 * dice,
    wooden = dice < 0.6,
    [cover, tint] = wooden
      ? ['Köy tahtası', dice < 0.3 ? shade(AGED, 1.2) : CHESTNUT]
      : dice < 0.8
        ? ['Köy tuğlası', BRICK]
        : ['Köy sıvası', CONCRETE],
    order = ['left', 'right', 'back', 'front']
  for (const [name, side] of Object.entries(sides)) {
    const low =
        Math.min(...[0, 0.5, 1].map((t) => ground(...side.at(side.long * t, 0, 30).slice(0, 2)))) - 50,
      door = name === order[house.door],
      small = !far && !door && side.long > 380 && hole(side.long / 2, 70, 120, 60),
      wear = {
        fade: 1,
        steps: [70],
        dirt: (p) => (p[2] < 20 ? 0.9 : p[2] < 80 ? 0.5 : 0.28),
        long: far ? 1e5 : 420,
      }
    k.wall('Kuru taş', side, [low, 12], dye('Kuru taş', RUBBLE), { fade: 1, dim: 0.85, dirt: 0.5 })
    k.wall(cover, side, [12, high], dye(cover, tint), { open: small ? [small] : [], ...wear })
    if (small)
      k.window(side, small, { frame: shade(AGED, 0.8), halves: 1, wall: tint, room: ROOMS.ahır })
    if (!far && wooden)
      for (const s of [-3, side.long - 9])
        k.slat(
          side,
          [s, s + 12],
          [8, high],
          [0, 4],
          dye('Köy tahtası', shade(tint, 0.7)),
          'Köy tahtası',
          { fade: 1 },
        )
    if (!door) continue
    // Two leaves of boards with irons across them, or a door of ribbed metal.
    const [a, b] = [side.long / 2 - 70, side.long / 2 + 70],
      [leaf, colour] = wooden
        ? ['Köy tahtası', dye('Köy tahtası', shade(tint, 0.72))]
        : ['Köy sacı', dye('Köy sacı', paint(92, 118, 128))]
    k.face(leaf, [side.at(a, 6, 4), side.at(b, 6, 4), side.at(b, 205, 4), side.at(a, 205, 4)], colour, {
      out: side.n,
      grain: wooden ? [0, 0, 1] : side.way,
      fade: 1,
      dirt: 0.4,
    })
    if (far) continue
    const wood = dye('Köy tahtası', shade(wooden ? tint : AGED, 0.6))
    k.slat(side, [a - 9, a], [6, 214], [0, 7], wood, 'Köy tahtası', { fade: 1 })
    k.slat(side, [b, b + 9], [6, 214], [0, 7], wood, 'Köy tahtası', { fade: 1 })
    k.slat(side, [a, b], [205, 214], [0, 7], wood, 'Köy tahtası', { fade: 1 })
    k.slat(side, [side.long / 2 - 1, side.long / 2 + 1], [6, 205], [4, 4.6], DARK, 'Renk', { fade: 1 })
    for (const w of [46, 160])
      k.slat(side, [a + 4, b - 4], [w, w + 6], [4, 5.4], IRON, 'Renk', { fade: 1 })
    k.slat(side, [side.long / 2 + 5, side.long / 2 + 9], [98, 116], [4, 8], IRON, 'Renk', { fade: 1 })
  }
  const kind = { ...house, roof: house.roof === 'teras' ? 'sac' : house.roof }
  if (far) return roof(k, kind, high, { far: true })
  const [U, V] = [hu + house.eave, hv + house.eave],
    metal = kind.roof === 'sac',
    tile = metal ? 'Köy sacı' : 'Köy kiremidi'
  k.roof([-U, U], [-V, V], high, metal ? 0.3 : 0.46, {
    tint: dye(tile, tiles(house.tint)),
    hip: !metal || Math.max(U, V) / Math.min(U, V) < 1.12,
    across: V > U,
    wood: shade(AGED, 0.8),
    tiles: tile,
    moss: 0.7,
    most: 420,
    thick: 12,
  })
}

// İndra Village: three cabins under steep pyramids and a stone house beside them.
export function indra(k, house, ground, far = false) {
  const [hu, hv] = house.half
  if (hu * hv > 160000) return bina(k, { ...house, tint: [100, 90, 80] }, ground, far)
  const low = Math.min(...[-1, 1].flatMap((a) => [-1, 1].map((b) => ground(a * hu, b * hv)))),
    [U, V] = [hu + 90, hv + 90],
    glass = 70
  k.box('Köy tahtası', [-U - 60, U + 60], [-V - 60, V + 200], [20, 34], dye('Köy tahtası', CHESTNUT), {
    grain: 'u',
    fade: 1,
    dirt: 0.3,
  })
  for (const a of [-1, 1])
    for (const b of [-1, 1])
      k.box(
        'Kuru taş',
        [a * U - 18, a * U + 18],
        [b * V - 18, b * V + 18],
        [low - 60, 20],
        dye('Kuru taş', RUBBLE),
        {
          grain: 'u',
          skip: 'ef',
          fade: 1,
        },
      )
  k.box('Köy tahtası', [-hu, hu], [-hv, hv], [34, 250], dye('Köy tahtası', CHESTNUT), {
    skip: 'ef',
    grain: 'u',
    fade: 1,
    dirt: 0.2,
  })
  const top = 640,
    foot = 120,
    corner = [
      [-U, -V, foot],
      [U, -V, foot],
      [U, V, foot],
      [-U, V, foot],
    ]
  corner.forEach((p, n) => {
    const q = corner[(n + 1) % 4],
      out = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 120]
    k.face('Köy sacı', [p, q, [0, 0, top]], dye('Köy sacı', paint(74, 78, 86)), {
      out,
      grain: [q[0] - p[0], q[1] - p[1], 0],
      fade: 1,
      dirt: 0.25,
    })
  })
  // The glass front looks down the valley from a gable that stands out of the roof.
  const o = V + 10,
    side = glass + 16
  k.box('Köy tahtası', [-side, side], [hv, o - 2], [34, 262], dye('Köy tahtası', CHESTNUT), {
    skip: 'cef',
    grain: 'u',
    fade: 1,
    dirt: 0.2,
  })
  k.face(
    'Köy tahtası',
    [
      [-side, o - 2, 262],
      [side, o - 2, 262],
      [0, o - 2, 330],
    ],
    dye('Köy tahtası', CHESTNUT),
    { out: [0, 1, 0], grain: [1, 0, 0], fade: 1 },
  )
  for (const s of [-1, 1])
    k.face(
      'Köy sacı',
      [
        [s * (side + 14), hv - 40, 250],
        [s * (side + 14), o + 16, 250],
        [0, o + 16, 334],
        [0, hv - 40, 334],
      ],
      dye('Köy sacı', paint(74, 78, 86)),
      { out: [s, 0, 1], grain: [0, 1, 0], fade: 1, dirt: 0.25 },
    )
  k.glass(
    [
      [[-glass, o, 40], 0, 0],
      [[glass, o, 40], 1, 0],
      [[glass, o, 245], 1, 1],
      [[-glass, o, 245], 0, 1],
    ],
    2,
    true,
  )
  if (far) return
  for (const u of [-glass - 6, 0, glass + 6])
    k.box('Renk', [u - 4, u + 4], [o - 2, o + 4], [36, 250], IRON, { fade: 1 })
  k.railing([-U - 50, V + 192], [U + 50, V + 192], [34, 126], AGED, { gap: 60 })
  steps(k, [-60, 60], V + 290, V + 200, 26)
}

// The mosque of Soğuksu: a plain hall under a red hipped roof with a slender white minaret beside it.
export function cami(k, house, ground, far = false) {
  const [hu, hv] = house.half,
    sides = four(k, [-hu, hu, -hv, hv]),
    high = 610,
    white = paint(242, 238, 228),
    band = dye('Köy sıvası', paint(206, 198, 184))
  for (const [name, side] of Object.entries(sides)) {
    const low =
      Math.min(...[0, 0.5, 1].map((t) => ground(...side.at(side.long * t, 0, 40).slice(0, 2)))) - 60
    k.wall('Köy taşı', side, [low, 70], dye('Köy taşı', paint(188, 180, 164)), { fade: 1, dirt: 0.4 })
    k.wall('Köy sıvası', side, [70, high], dye('Köy sıvası', white), {
      fade: 1,
      steps: [160],
      dirt: (p) => (p[2] < 80 ? 0.55 : p[2] > high - 5 ? 0.3 : 0.12),
    })
    const n = Math.max(2, Math.round(side.long / 300))
    for (let q = 0; q < n; q++) {
      const mid = ((q + 0.5) * side.long) / n
      if (name === 'front' && Math.abs(mid - side.long / 2) < 160) continue
      if (far) spot(k, side, hole(mid, 100, 190, 230), true)
      else arched(k, side, mid, 190, 100, 240, true)
    }
    if (far) continue
    k.slat(side, [-6, side.long + 6], [64, 76], [0, 7], band, 'Köy sıvası')
    k.slat(side, [-6, side.long + 6], [high - 26, high - 6], [0, 9], band, 'Köy sıvası')
  }
  const { long } = sides.front,
    door = hole(long / 2, 170, 0, 250)
  if (far) k.slat(sides.front, door.slice(0, 2), door.slice(2), [0, 5], CHESTNUT, 'Renk')
  else {
    k.slat(sides.front, [door[0] - 14, door[1] + 14], [0, 268], [0, 6], band, 'Köy sıvası')
    for (const s of [0, 1])
      k.slat(sides.front, [door[0] + s * 86, door[0] + s * 86 + 84], [4, 250], [6, 10], CHESTNUT)
    k.box('Köy sıvası', [-260, 260], [hv, hv + 260], [302, 318], dye('Köy sıvası', white), {
      fade: 1,
      dirt: 0.35,
    })
    for (const u of [-240, 240])
      k.box(
        'Köy sıvası',
        [u - 14, u + 14],
        [hv + 226, hv + 254],
        [-60, 302],
        dye('Köy sıvası', white),
        {
          skip: 'ef',
          fade: 1,
          dirt: 0.25,
        },
      )
    k.box('Köy sıvası', [-300, 300], [hv, hv + 280], [-90, 4], dye('Köy sıvası', CONCRETE), {
      skip: 'e',
      fade: 1,
    })
    k.lamp(sides.front, door[0] - 34, 220)
    k.lamp(sides.front, door[1] + 34, 220)
  }
  const [U, V] = [hu + house.eave, hv + house.eave],
    tint = dye('Köy kiremidi', tiles(house.tint))
  if (far) roof(k, house, high, { far: true })
  else {
    const top = k.roof([-U, U], [-V, V], high, 0.46, {
      tint,
      across: V > U,
      wood: shade(WHITE, 0.72),
      gutter: GUTTER,
      moss: 0.2,
      most: 420,
    })
    finial(k, 0, 0, top - 4, 1.3)
  }
}
// It stands at the corner of the hall where the yard begins.
export function minare(k, far = false) {
  const shaft = dye('Köy sıvası', paint(236, 232, 220)),
    band = dye('Köy sıvası', paint(208, 202, 190)),
    lead = paint(112, 122, 134),
    part = (rings, tint = shaft, material = 'Köy sıvası') =>
      k.turn(material, [0, 0, 0], rings, tint, {
        around: far ? 8 : 20,
        fade: 1,
        dirt: material === 'Renk' ? 0 : 0.22,
      })
  k.box('Köy taşı', [-120, 120], [-120, 120], [-160, 300], dye('Köy taşı', paint(188, 180, 164)), {
    skip: 'e',
    grain: 'u',
    fade: 1,
    dirt: 0.3,
  })
  part([
    [112, 300],
    [82, 420],
    [76, 440],
    [72, 900],
    [70, 1500],
  ])
  part(
    [
      [70, 1500],
      [92, 1540],
      [108, 1566],
      [108, 1578],
      [0, 1579],
    ],
    band,
  )
  part([
    [108, 1578],
    [108, 1660],
    [99, 1660],
    [99, 1578],
  ])
  part([
    [56, 1578],
    [54, 1880],
  ])
  part(
    [
      [66, 1880],
      [34, 2070],
      [0, 2260],
    ],
    lead,
    'Renk',
  )
  if (far) return
  k.box('Renk', [-20, 20], [50, 58], [1580, 1740], DARK, { fade: 1 })
  finial(k, 0, 0, 2250, 1.1)
}
