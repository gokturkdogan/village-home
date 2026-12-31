// The buildings of Aktaş köyü. Place, size, direction and the colour of the roof are those of the
// real ones, src/aktas.ts. Nobody measured their walls: windows, balconies and doors are drawn the
// way houses stand on these slopes, plastered, two to four floors, the lowest one open to the valley.
// Each is drawn twice: with all parts for visitors near by, and in a few faces for those far away.
// Sizes are centimetres in the frame of each house: u to the side, v down the slope, w up.
import { STONE, mix, paint } from './avlu-sekil.mjs'
import { AGED, CHESTNUT, four, hole, steps } from './koy-ev.mjs'
import { DARK, GLASS, IRON, LIT, WHITE, clamp, shade } from './koy-sekil.mjs'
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

// A window in few faces: a frame before the wall, two panes and a sill.
function pane(k, side, [s0, s1, w0, w1], { frame, lit, far, halves = 2, sill = true }) {
  const at = (s, w, o) => side.at(s, w, o),
    [high, low] = lit ? LIT : GLASS,
    plate = (a, b, c, d, o, tint, glow) =>
      k.face('Renk', [at(a, c, o), at(b, c, o), at(b, d, o), at(a, d, o)], tint, { out: side.n, glow }),
    glass = (p) => (p[2] > (w0 + w1) / 2 ? high : low)
  if (far) return plate(s0 - 4, s1 + 4, w0 - 4, w1 + 4, 5, lit ? LIT[1] : mix(...GLASS, 0.45), true)
  plate(s0 - 7, s1 + 7, w0 - 7, w1 + 7, 2, frame)
  const wide = (s1 - s0) / halves
  for (let n = 0; n < halves; n++)
    plate(s0 + n * wide + 3, s0 + (n + 1) * wide - 3, w0, w1, 3, glass, true)
  // A drawn curtain behind one of the panes.
  const cloth = lit ? paint(255, 214, 150) : paint(170, 168, 164)
  if (k.rand() < 0.6)
    plate(s0 + 4, s0 + wide * 0.45, w0 + 1, w1 - 1, 3.6, shade(cloth, lit ? 0.92 : 0.62), true)
  if (sill) k.slat(side, [s0 - 12, s1 + 12], [w0 - 13, w0 - 7], [0, 12], shade(WHITE, 0.84), 'Renk')
}
// A balcony along a wall with a door to it.
function balcony(k, side, [s0, s1], w, { deep = 135, solid, frame, plaster, far }) {
  const box = (a, b, c, d, o, tint, material = 'Sıva') =>
    k.slat(side, [a, b], [c, d], o, tint, material)
  box(s0, s1, w - 16, w, [0, deep], CONCRETE)
  if (solid) {
    box(s0, s1, w, w + 92, [deep - 10, deep], plaster)
    if (!far) {
      box(s0, s0 + 10, w, w + 92, [0, deep - 10], plaster)
      box(s1 - 10, s1, w, w + 92, [0, deep - 10], plaster)
      box(s0 - 3, s1 + 3, w + 92, w + 97, [deep - 14, deep + 3], CONCRETE)
    }
  } else if (far) box(s0, s1, w + 84, w + 92, [deep - 6, deep], STEEL, 'Renk')
  else {
    for (const h of [28, 50, 72, 94])
      for (const [a, b] of [
        [side.at(s0 + 4, w + h, deep - 5), side.at(s1 - 4, w + h, deep - 5)],
        [side.at(s0 + 4, w + h, 2), side.at(s0 + 4, w + h, deep - 5)],
        [side.at(s1 - 4, w + h, 2), side.at(s1 - 4, w + h, deep - 5)],
      ])
        k.bar(a, b, h > 90 ? 3 : 1.4, STEEL, 'Renk')
    const n = Math.max(2, Math.round((s1 - s0) / 190))
    for (let q = 0; q <= n; q++) {
      const s = s0 + 4 + ((s1 - s0 - 8) * q) / n
      box(s - 2, s + 2, w, w + 94, [deep - 7, deep - 3], STEEL, 'Renk')
    }
  }
  const mid = (s0 + s1) / 2
  pane(k, side, [mid - 80, mid + 80, w + 6, w + 212], {
    frame,
    lit: k.rand() < 0.3,
    far,
    halves: 2,
    sill: false,
  })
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
    lower = taste > 0.62 && !old ? shade(plaster, 0.92) : old || taste < 0.3 ? STONE : CONCRETE,
    frame = old ? paint(96, 62, 42) : FRAMES[Math.floor(rare * FRAMES.length)],
    wood = pick < 0.5 ? CHESTNUT : AGED,
    entry = order[house.door],
    front = Object.keys(sides),
    shaded = (side) => (p) => 0.6 + 0.4 * ease((p[2] - ground(p[0], p[1])) / 130)
  for (const name of front) {
    const side = sides[name],
      floorLand = land(side),
      low = lows[name] - 70,
      // The door sits where the land before it is most level.
      wish = name === entry ? 0.3 + 0.4 * k.rand() : 0,
      doorAt = wish
        ? [0, 0.1, -0.1, 0.2, -0.2, 0.3, -0.3]
            .map((t) => clamp(side.long * (wish + t), 130, side.long - 130))
            .map((s) => [Math.max(...[-85, 85].map((q) => Math.abs(floorLand(s + q, 90)))), s])
            .reduce((a, b) => (b[0] < a[0] - 8 ? b : a))[1]
        : -1
    // The wall: what lies below the entrance is stone or bare concrete.
    const wall = (material, w0, w1, tint) => {
      if (w1 - w0 < 4) return
      const n = far ? 1 : Math.max(1, Math.round(side.long / 420)),
        m = far
          ? [w0, w1]
          : [w0, ...[60, 180].map((q) => lows[name] + q).filter((w) => w > w0 + 20 && w < w1 - 20), w1]
      for (let i = 1; i < m.length; i++)
        for (let q = 0; q < n; q++) {
          const [a, b] = [(side.long * q) / n, (side.long * (q + 1)) / n]
          k.face(
            material,
            [side.at(a, m[i - 1]), side.at(b, m[i - 1]), side.at(b, m[i]), side.at(a, m[i])],
            tint,
            {
              out: side.n,
              grain: side.way,
              fade: 1,
              dim: far ? 1 : (p) => shaded(side)(p) * (p[2] > high - 2 ? 0.8 : 1),
            },
          )
        }
    }
    wall(lower === STONE ? 'Kaba taş' : 'Sıva', low, 0, lower)
    if (old && above > 1) {
      wall('Kaba taş', 0, FLOOR, STONE)
      wall(pick < 0.6 ? 'Meşe' : 'Sıva', FLOOR, high, pick < 0.6 ? wood : plaster)
      if (!far)
        for (const w of [FLOOR - 6, high - 24])
          k.slat(side, [-4, side.long + 4], [w, w + 16], [0, 6], shade(wood, 0.8))
    } else wall('Sıva', 0, high, plaster)
    // Slabs show as a pale line between the floors.
    if (!far && !old && rare < 0.5)
      for (let f = 1; f < above; f++)
        k.slat(
          side,
          [-3, side.long + 3],
          [f * FLOOR, f * FLOOR + 14],
          [0, 3],
          shade(WHITE, 0.92),
          'Sıva',
        )
    // Windows and balconies, floor by floor.
    const slots = Math.max(1, Math.round(side.long / (old ? 260 : 330))),
      wide = old ? 86 : 124,
      tall = old ? 128 : 126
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
      if (view)
        balcony(k, side, [b0, b1], w + 2, {
          solid: dice < 0.4,
          frame,
          plaster,
          far,
        })
      for (let q = 0; q < slots; q++) {
        const mid = ((q + 0.5) * side.long) / slots,
          o = hole(mid, name === 'back' ? wide * 0.8 : wide, w + 92, tall)
        if (o[2] < floorLand(mid) + 45) continue
        if (doorAt > 0 && f === 0 && Math.abs(mid - doorAt) < wide / 2 + 85) continue
        if (view && o[1] > b0 - 20 && o[0] < b1 + 20) continue
        if (f < 0 && k.rand() < 0.35) continue
        pane(k, side, o, {
          frame: f < 0 ? shade(frame, 0.8) : frame,
          lit: k.rand() < 0.17,
          far,
          halves: old ? 1 : 2,
        })
      }
    }
    if (doorAt > 0) {
      const o = hole(doorAt, 112, 4, 214),
        tint = old ? shade(wood, 0.9) : rare < 0.5 ? paint(96, 52, 34) : paint(66, 70, 78)
      if (far) k.slat(side, [o[0], o[1]], [o[2], o[3]], [0, 5], tint, 'Renk')
      else {
        k.slat(side, [o[0] - 8, o[1] + 8], [0, o[3] + 8], [0, 4], shade(tint, 0.6), 'Renk')
        k.slat(side, [o[0], o[1]], [o[2], o[3]], [4, 7], tint, 'Renk')
        k.slat(side, [o[0] + 18, o[1] - 18], [o[2] + 120, o[3] - 16], [7, 8], LIT[1], 'Renk', {
          glow: true,
        })
        const before = [-125, -50, 50, 125].flatMap((q) =>
          [30, 90, 150].map((off) => floorLand(doorAt + q, off)),
        )
        if (Math.max(...before) < 40)
          k.slat(side, [o[0] - 40, o[1] + 40], [246, 256], [0, 105], CONCRETE, 'Sıva')
        k.lamp(side, o[1] + 24, 190)
        // A concrete landing before the door, where the land is level enough for one step.
        const land0 = Math.min(ground(...side.at(doorAt, 0, 150).slice(0, 2)), 0)
        if (Math.min(...before) > -50)
          k.slat(
            side,
            [doorAt - 85, doorAt + 85],
            [Math.min(land0, -8) - 40, 2],
            [0, Math.min(150, Math.max(60, house.toRoad))],
            CONCRETE,
            'Beton yol',
          )
      }
    }
  }
  roof(k, house, high, { far, old, dice, rare, wood })
  if (far) return
  // Gutters down two corners.
  for (const s of [-1, 1])
    k.box(
      'Renk',
      [s * hu - 5 + s * 5, s * hu + 5 + s * 5],
      [hv - 26, hv - 16],
      [deep, high],
      shade(STEEL, 0.8),
      { skip: 'ef', fade: 1 },
    )
}

function roof(k, house, high, { far, old, dice, rare, wood }) {
  const [hu, hv] = house.half,
    [U, V] = [hu + house.eave, hv + house.eave],
    tint = tiles(house.tint)
  if (house.roof === 'teras') {
    // The next floor is still to come: a flat slab with its rim.
    k.box('Sıva', [-U - 12, U + 12], [-V - 12, V + 12], [high - 6, high + 14], CONCRETE, { fade: 1 })
    if (far) return
    for (const [u, v] of [
      [-U, -V],
      [U, -V],
      [U, V],
      [-U, V],
      [0, -V],
      [0, V],
    ])
      k.box('Sıva', [u - 15, u + 15], [v - 15, v + 15], [high + 14, high + 60], shade(CONCRETE, 0.92), {
        skip: 'e',
        fade: 1,
      })
    tank(k, [U * 0.4, -V * 0.4, high + 14])
    return
  }
  const metal = house.roof === 'sac',
    long = Math.max(U, V),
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
    for (const [points, out] of [
      [
        [low[0], low[1], ridge[1], ridge[0]],
        [0, -1, 1],
      ],
      [
        [low[2], low[3], ridge[0], ridge[1]],
        [0, 1, 1],
      ],
      [
        [low[1], low[2], ridge[1]],
        [1, 0, 1],
      ],
      [
        [low[3], low[0], ridge[0]],
        [-1, 0, 1],
      ],
      [low, [0, 0, -1]],
    ])
      k.face(metal ? 'Renk' : 'Kiremit', points.map(turn), tint, { out: turn(out), fade: 1 })
    return
  }
  const top = k.roof([-U, U], [-V, V], high, metal ? 0.3 : old ? 0.42 : 0.46, {
    tint,
    hip: !metal || square,
    across: V > U,
    wood: old ? shade(wood, 0.8) : shade(WHITE, 0.72),
    tiles: metal ? 'Renk' : 'Kiremit',
    most: 420,
    thick: 18,
  })
  k.chimney(
    [hu * (0.3 - 0.6 * rare), -hv * 0.35],
    [high + 30, top + 45],
    24,
    old ? 'Kaba taş' : 'Sıva',
    old ? STONE : paint(214, 206, 192),
  )
  // Water is warmed on the roof, television comes from the sky.
  if (!old && dice > 0.35) heater(k, [hu * 0.35, hv * 0.42, high + (V - hv * 0.42) * 0.3])
  if (rare > 0.4) k.dish([-hu * 0.5, hv * 0.5, high + (V - hv * 0.5) * 0.4], 2.2)
}
function heater(k, [u, v, w]) {
  k.face(
    'Renk',
    [
      [u - 95, v + 95, w + 6],
      [u + 95, v + 95, w + 6],
      [u + 95, v - 40, w + 116],
      [u - 95, v - 40, w + 116],
    ],
    paint(34, 46, 74),
    { out: [0, 1, 1], glow: true },
  )
  for (const s of [-1, 1])
    k.bar([u + s * 90, v - 40, w], [u + s * 90, v - 40, w + 116], 2, STEEL, 'Renk')
  k.turn(
    'Renk',
    [u - 80, v - 46, w + 132],
    [
      [0, 0],
      [27, 0],
      [27, 160],
      [0, 160],
    ],
    paint(222, 224, 226),
    { axis: [1, 0, 0], around: 8 },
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
    { around: 10 },
  )
}

// Barns, sheds and garages: one low room under a sheet of metal.
export function ek(k, house, ground, far = false) {
  const [hu, hv] = house.half,
    dice = k.rand(),
    sides = four(k, [-hu, hu, -hv, hv]),
    high = 235 + 40 * dice,
    wooden = dice < 0.6,
    tint = wooden ? (dice < 0.3 ? AGED : CHESTNUT) : CONCRETE,
    order = ['left', 'right', 'back', 'front']
  for (const [name, side] of Object.entries(sides)) {
    const low =
      Math.min(...[0, 0.5, 1].map((t) => ground(...side.at(side.long * t, 0, 30).slice(0, 2)))) - 50
    k.face(
      'Kaba taş',
      [side.at(0, low), side.at(side.long, low), side.at(side.long, 12), side.at(0, 12)],
      STONE,
      { out: side.n, grain: side.way, fade: 1, dim: 0.8 },
    )
    if (wooden && !far) k.wall('Meşe', side, [12, high], tint, { boards: 24, fade: 1 })
    else
      k.face(
        wooden ? 'Meşe' : 'Sıva',
        [side.at(0, 12), side.at(side.long, 12), side.at(side.long, high), side.at(0, high)],
        tint,
        { out: side.n, grain: side.way, fade: 1 },
      )
    if (name === order[house.door])
      k.slat(
        side,
        [side.long / 2 - 70, side.long / 2 + 70],
        [6, 205],
        [0, 5],
        shade(wooden ? DARK : paint(92, 102, 112), 1.4),
        wooden ? 'Meşe' : 'Renk',
      )
    else if (!far && side.long > 380)
      pane(k, side, hole(side.long / 2, 70, 120, 60), {
        frame: shade(AGED, 0.8),
        lit: false,
        far,
        halves: 1,
      })
  }
  roof(k, { ...house, roof: house.roof === 'teras' ? 'sac' : house.roof }, high, { far: true })
}

// İndra Village: three cabins under steep pyramids and a stone house beside them.
export function indra(k, house, ground, far = false) {
  const [hu, hv] = house.half
  if (hu * hv > 160000) return bina(k, { ...house, tint: [100, 90, 80] }, ground, far)
  const low = Math.min(...[-1, 1].flatMap((a) => [-1, 1].map((b) => ground(a * hu, b * hv)))),
    [U, V] = [hu + 90, hv + 90],
    glass = 70
  k.box('Meşe', [-U - 60, U + 60], [-V - 60, V + 200], [20, 34], CHESTNUT, { grain: 'u', fade: 1 })
  for (const a of [-1, 1])
    for (const b of [-1, 1])
      k.box('Kaba taş', [a * U - 18, a * U + 18], [b * V - 18, b * V + 18], [low - 60, 20], STONE, {
        skip: 'ef',
        fade: 1,
      })
  k.box('Meşe', [-hu, hu], [-hv, hv], [34, 250], CHESTNUT, { skip: 'ef', fade: 1 })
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
    k.face('Renk', [p, q, [0, 0, top]], paint(74, 78, 86), { out, fade: 1 })
  })
  // The glass front looks down the valley.
  const o = hv + 34
  k.face(
    'Renk',
    [
      [-glass, o, 40],
      [glass, o, 40],
      [glass, o, 245],
      [-glass, o, 245],
    ],
    (p) => (p[2] > 150 ? LIT[0] : LIT[1]),
    { out: [0, 1, 0], glow: true },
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
    band = paint(206, 198, 184)
  for (const [name, side] of Object.entries(sides)) {
    const low =
      Math.min(...[0, 0.5, 1].map((t) => ground(...side.at(side.long * t, 0, 40).slice(0, 2)))) - 60
    k.face(
      'Kaba taş',
      [side.at(0, low), side.at(side.long, low), side.at(side.long, 70), side.at(0, 70)],
      [168, 156, 144],
      { out: side.n, grain: side.way, fade: 1 },
    )
    k.wall('Sıva', side, [70, high], white, { fade: 1 })
    const n = Math.max(2, Math.round(side.long / 300))
    for (let q = 0; q < n; q++) {
      const mid = ((q + 0.5) * side.long) / n
      if (name === 'front' && Math.abs(mid - side.long / 2) < 160) continue
      if (far) pane(k, side, hole(mid, 100, 190, 230), { lit: true, far })
      else arched(k, side, mid, 190, 100, 240, true)
    }
    if (far) continue
    k.slat(side, [-6, side.long + 6], [64, 76], [0, 7], band, 'Sıva')
    k.slat(side, [-6, side.long + 6], [high - 26, high - 6], [0, 9], band, 'Sıva')
  }
  const { long } = sides.front,
    door = hole(long / 2, 170, 0, 250)
  if (far) k.slat(sides.front, door.slice(0, 2), door.slice(2), [0, 5], CHESTNUT, 'Renk')
  else {
    k.slat(sides.front, [door[0] - 14, door[1] + 14], [0, 268], [0, 6], band, 'Sıva')
    for (const s of [0, 1])
      k.slat(sides.front, [door[0] + s * 86, door[0] + s * 86 + 84], [4, 250], [6, 10], CHESTNUT)
    k.box('Sıva', [-260, 260], [hv, hv + 260], [302, 318], white, { fade: 1 })
    for (const u of [-240, 240])
      k.box('Sıva', [u - 14, u + 14], [hv + 226, hv + 254], [-60, 302], white, { skip: 'ef', fade: 1 })
    k.box('Beton yol', [-300, 300], [hv, hv + 280], [-90, 4], CONCRETE, { skip: 'e', fade: 1 })
    k.lamp(sides.front, door[0] - 34, 220)
    k.lamp(sides.front, door[1] + 34, 220)
  }
  const [U, V] = [hu + house.eave, hv + house.eave],
    tint = tiles(house.tint)
  if (far) roof(k, house, high, { far: true })
  else {
    const top = k.roof([-U, U], [-V, V], high, 0.46, {
      tint,
      across: V > U,
      wood: shade(WHITE, 0.72),
      most: 420,
    })
    finial(k, 0, 0, top - 4, 1.3)
  }
}
// It stands at the corner of the hall where the yard begins.
export function minare(k, far = false) {
  const shaft = paint(236, 232, 220),
    band = paint(208, 202, 190),
    lead = paint(112, 122, 134),
    part = (rings, tint = shaft, material = 'Sıva') =>
      k.turn(material, [0, 0, 0], rings, tint, { around: far ? 6 : 12, fade: 1 })
  k.box('Kaba taş', [-120, 120], [-120, 120], [-160, 300], [172, 160, 148], { skip: 'e', fade: 1 })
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
