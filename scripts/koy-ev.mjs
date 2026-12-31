// The houses of the village: the tall timber house of the Black Sea with its stone floor, the
// plastered house with a porch, the cottage and the barn. Their outlines stand in src/koy.ts.
// Sizes are centimetres in the frame of each house: u to the side, v to the front, w up.
import { STONE, mix, paint } from './avlu-sekil.mjs'
import { CELLS } from './koy-doku.mjs'
import { DARK, IRON, LIT, WHITE, plus, shade } from './koy-sekil.mjs'

const CHESTNUT = paint(136, 88, 54),
  AGED = paint(120, 98, 78),
  HONEY = paint(176, 122, 72),
  TILE = paint(196, 96, 62),
  ROSE = paint(255, 170, 190),
  LEAF = paint(150, 176, 96)
// What sets one house apart from the next. Walls, wood, roof, shutters.
const LOOKS = {
  'Batı komşu': { upper: 'göz', wood: CHESTNUT, tile: TILE },
  'Ceviz altı': {
    plaster: paint(240, 226, 196),
    shutters: paint(70, 110, 84),
    tile: paint(186, 88, 58),
  },
  'Doğu komşu': {
    plaster: paint(244, 240, 232),
    shutters: paint(64, 96, 136),
    tile: paint(204, 102, 66),
    hip: false,
  },
  'Kavaklı ev': { upper: 'ahşap', wood: HONEY, tile: paint(178, 84, 56) },
  'Yol sonu': { wall: 'taş', wood: CHESTNUT, tile: paint(190, 94, 62), shutters: paint(130, 58, 46) },
  'Karşı ev': {
    upper: 'sıva',
    plaster: paint(242, 236, 222),
    wood: CHESTNUT,
    tile: paint(192, 90, 58),
  },
  'Pembe ev': { plaster: paint(238, 196, 178), shutters: WHITE, tile: paint(182, 84, 56) },
  'Dönemeç evi': {
    wall: 'sıva',
    plaster: paint(236, 214, 156),
    wood: AGED,
    tile: TILE,
    shutters: paint(86, 116, 78),
  },
  Bakkal: {
    wall: 'sıva',
    plaster: paint(206, 224, 222),
    wood: HONEY,
    tile: paint(188, 92, 62),
    shop: true,
  },
  'Batı bahçe': {
    plaster: paint(212, 224, 206),
    shutters: paint(124, 78, 50),
    tile: paint(198, 98, 64),
    hip: false,
  },
  'Armutlu ev': { wall: 'ahşap', wood: CHESTNUT, tile: paint(176, 82, 56), shutters: WHITE },
  'Çeşme üstü': { upper: 'göz', wood: AGED, tile: paint(200, 100, 64) },
  'Bağ evi': { plaster: paint(246, 232, 206), shutters: paint(150, 64, 50), tile: paint(180, 86, 58) },
  'Yamaç evi': { upper: 'ahşap', wood: CHESTNUT, tile: paint(196, 94, 60) },
  'Ihlamurlu ev': {
    plaster: paint(240, 240, 236),
    shutters: paint(84, 120, 92),
    tile: paint(206, 104, 68),
  },
  'Taş ev': { upper: 'taş', wood: AGED, tile: paint(184, 88, 60) },
  'Fındıklı ev': { wall: 'taş', wood: HONEY, tile: paint(194, 92, 60), shutters: paint(66, 98, 120) },
  'Doğu yamaç': { upper: 'göz', wood: CHESTNUT, tile: paint(188, 88, 56) },
  'Sis evi': { plaster: paint(222, 206, 184), shutters: paint(92, 66, 50), tile: TILE, hip: false },
  'Şafak evi': { wall: 'ahşap', wood: AGED, tile: paint(190, 92, 62), shutters: paint(170, 78, 58) },
  'Tepe evi': { plaster: paint(244, 236, 214), shutters: paint(108, 70, 48), tile: paint(186, 86, 56) },
  'Çiftlik evi': { upper: 'sıva', plaster: paint(232, 220, 196), wood: AGED, tile: paint(180, 86, 60) },
  'Çiftlik ahırı': { wood: AGED, tile: paint(172, 86, 62) },
  'Yukarı ahır': { wood: CHESTNUT, tile: paint(182, 88, 58) },
  'Değirmen ahırı': { wood: paint(142, 116, 90), tile: paint(166, 84, 62) },
}
export const looks = (name) => LOOKS[name] ?? {}

const four = (k, [l, r, b, f]) => ({
  front: k.side([l, f], [r, f], [0, 1]),
  back: k.side([r, b], [l, b], [0, -1]),
  left: k.side([l, b], [l, f], [-1, 0]),
  right: k.side([r, f], [r, b], [1, 0]),
})
const hole = (mid, wide, low, high) => [mid - wide / 2, mid + wide / 2, low, low + high]
const pot = (k, [u, v, w], tint = ROSE, size = 1) => {
  k.turn(
    'Renk',
    [u, v, w],
    [
      [9 * size, 0],
      [13 * size, 22 * size],
      [14.5 * size, 25 * size],
      [11 * size, 25 * size],
      [0, 23 * size],
    ],
    paint(168, 92, 62),
    { around: 10 },
  )
  k.tuft([u, v, w + 21 * size], 46 * size, 44 * size, CELLS.çiçek, tint, 3)
}
// Steps from the ground up to a floor, their foot away from the house.
function steps(k, [u0, u1], foot, top, high, material = 'Kaba taş', tint = STONE) {
  const n = Math.max(1, Math.round(high / 17)),
    run = (top - foot) / n
  for (let s = 0; s < n; s++) {
    const [a, b] = [foot + run * s, top]
    k.box(
      material,
      [u0, u1],
      a < b ? [a, b] : [b, a],
      [(high * s) / n, (high * (s + 1)) / n],
      shade(tint, 1.12),
      { skip: 'e' },
    )
  }
}
// The timber grid with stone between it, the wall these houses are known for.
function grid(k, side, [w0, w1], open, wood) {
  const clear = (s0, s1, a, b) => !open.some((o) => o[0] < s1 && o[1] > s0 && o[2] < b && o[3] > a),
    n = Math.round(side.long / 58),
    rows = Math.round((w1 - w0) / 46),
    put = (s, w) => k.slat(side, s, w, [0, 4], shade(wood, 0.86 + 0.2 * k.rand()))
  for (let c = 0; c <= n; c++) {
    const s = Math.max(4, Math.min(side.long - 4, (side.long * c) / n))
    for (let r = 0; r < rows; r++) {
      const [a, b] = [r, r + 1].map((q) => w0 + ((w1 - w0) * q) / rows)
      if (clear(s - 5, s + 5, a, b)) put([s - 4, s + 4], [a, b])
    }
  }
  for (let r = 0; r <= rows; r++)
    for (let c = 0; c < n; c++) {
      const w = Math.max(w0 + 4, Math.min(w1 - 4, w0 + ((w1 - w0) * r) / rows)),
        [a, b] = [(side.long * c) / n, (side.long * (c + 1)) / n]
      if (clear(a, b, w - 4, w + 4)) put([a, b], [w - 4, w + 4])
    }
  for (const [a, b, c, d] of open) {
    put([a - 9, a], [c - 9, d + 9])
    put([b, b + 9], [c - 9, d + 9])
    put([a, b], [d, d + 9])
    put([a, b], [c - 9, c])
  }
}
const corners = (k, [l, r, b, f], [w0, w1], wood, half = 9) => {
  for (const u of [l + 2, r - 2])
    for (const v of [b + 2, f - 2])
      k.box('Meşe', [u - half, u + half], [v - half, v + half], [w0, w1], wood, { skip: 'ef' })
}

export function konak(k, look) {
  const body = [-480, 480, -380, 380],
    [FLOOR, HIGH] = [265, 548],
    { wood, tile, upper } = look,
    lit = () => k.rand() < 0.42,
    low = four(k, body),
    pale = shade(WHITE, 0.92)
  // The ground floor: stone, small windows, a wide door below the gallery.
  const doors = [hole(480, 130, 0, 205)],
    lower = {
      front: [hole(170, 80, 95, 85), hole(790, 80, 95, 85)],
      back: [hole(300, 70, 110, 60), hole(660, 70, 110, 60)],
      left: [hole(240, 70, 110, 70), hole(540, 70, 110, 70)],
      right: [],
    }
  for (const [name, side] of Object.entries(low)) {
    const open = lower[name]
    k.wall('Kaba taş', side, [-60, FLOOR], STONE, {
      open: name === 'front' ? [...open, ...doors] : open,
      eave: name === 'front' ? 50 : 0,
    })
    for (const o of open) k.window(side, o, { frame: pale, lit: lit(), bars: [1, 0] })
  }
  k.door(low.front, doors[0], shade(wood, 0.9), { leaves: 2 })
  k.lamp(low.front, 388, 190)
  // The floor above stands out a little over the stone.
  const wide = [-492, 492, -392, 380],
    up = four(k, wide),
    windows = {
      front: [
        hole(150, 96, FLOOR + 85, 125),
        hole(320, 96, FLOOR + 85, 125),
        hole(680, 96, FLOOR + 85, 125),
        hole(840, 96, FLOOR + 85, 125),
      ],
      back: [
        hole(200, 86, FLOOR + 90, 115),
        hole(492, 86, FLOOR + 90, 115),
        hole(784, 86, FLOOR + 90, 115),
      ],
      left: [
        hole(180, 86, FLOOR + 90, 115),
        hole(390, 86, FLOOR + 90, 115),
        hole(600, 86, FLOOR + 90, 115),
      ],
      right: [hole(200, 86, FLOOR + 90, 115), hole(560, 86, FLOOR + 90, 115)],
    },
    entry = hole(500, 100, FLOOR + 6, 205)
  k.box('Meşe', [-500, 500], [-400, 388], [FLOOR - 16, FLOOR + 6], shade(wood, 0.8), {
    grain: 'u',
    skip: 'f',
  })
  for (const [name, side] of Object.entries(up)) {
    const open = name === 'front' ? [...windows.front, entry] : windows[name],
      span = [FLOOR + 6, HIGH]
    if (upper === 'ahşap') k.wall('Meşe', side, span, wood, { open, boards: 21 })
    else if (upper === 'göz') {
      k.wall('Kaba taş', side, span, [196, 186, 172], { open, eave: 60 })
      grid(k, side, span, open, wood)
    } else if (upper === 'taş') k.wall('Kaba taş', side, span, [170, 158, 146], { open, eave: 60 })
    else {
      k.wall('Sıva', side, span, look.plaster, { open, eave: 60 })
      k.slat(side, [0, side.long], [FLOOR + 6, FLOOR + 20], [0, 3], wood)
      k.slat(side, [0, side.long], [HIGH - 26, HIGH - 12], [0, 3], wood)
    }
    for (const o of windows[name])
      k.window(side, o, {
        frame: pale,
        lit: lit(),
        bars: [1, 1],
        box: name === 'front' && k.rand() < 0.4 ? ROSE : undefined,
      })
  }
  if (upper !== 'göz') corners(k, wide, [FLOOR + 6, HIGH], shade(wood, 0.85))
  k.door(up.front, entry, shade(wood, 1.1), { glass: true, lit: true })
  k.lamp(up.front, 425, FLOOR + 200)
  // The gallery along the front with its posts and rails.
  for (let u = -470; u < 480; u += 47)
    k.box('Meşe', [u, u + 45], [380, 545], [FLOOR - 8, FLOOR], shade(wood, 0.9 + 0.2 * k.rand()), {
      grain: 'v',
    })
  k.box('Meşe', [-480, 480], [536, 550], [FLOOR - 26, FLOOR - 8], shade(wood, 0.8), { grain: 'u' })
  for (const u of [-455, -155, 155, 455]) {
    k.box('Kaba taş', [u - 15, u + 15], [505, 535], [-30, 16], STONE)
    k.box('Meşe', [u - 9, u + 9], [511, 529], [16, HIGH], wood)
    k.bar([u, 520, FLOOR - 70], [u, 460, FLOOR - 18], 5, wood)
    for (const s of [-1, 1])
      if (Math.abs(u + s * 60) < 480) k.bar([u, 520, HIGH - 62], [u + s * 58, 520, HIGH - 8], 4.5, wood)
  }
  for (const [a, b] of [
    [-446, -164],
    [-146, 146],
    [164, 446],
  ])
    k.railing([a, 520], [b, 520], [FLOOR, FLOOR + 92], wood, { cross: upper === 'göz' })
  k.railing([-455, 512], [-455, 384], [FLOOR, FLOOR + 92], wood, { cross: upper === 'göz' })
  k.box('Meşe', [-490, 490], [508, 532], [HIGH - 8, HIGH + 12], shade(wood, 0.85), { grain: 'u' })
  // Stone stairs beside the house climb to its end.
  const n = 16
  for (let s = 0; s < n; s++) {
    const v = -330 + 45 * s
    k.box('Kaba taş', [482, 606], [v, v + 45], [-50, (FLOOR * (s + 1)) / n], shade(STONE, 1.1), {
      skip: s ? 'ea' : 'e',
    })
  }
  k.box('Meşe', [480, 612], [390, 545], [FLOOR - 14, FLOOR], shade(wood, 0.95), { grain: 'v' })
  k.railing([604, 398], [604, 538], [FLOOR, FLOOR + 92], wood)
  k.railing([606, 538], [470, 538], [FLOOR, FLOOR + 92], wood)
  k.bar([600, -322, 100], [600, 392, FLOOR + 90], [4, 3], wood)
  for (let s = 0; s < n; s += 3)
    k.bar(
      [600, -308 + 45 * s, (FLOOR * (s + 1)) / n],
      [600, -308 + 45 * s, (FLOOR * (s + 1)) / n + 88],
      2.4,
      wood,
    )
  k.box('Meşe', [594, 606], [532, 544], [0, FLOOR - 14], wood, { skip: 'ef' })
  const top = k.roof([-570, 570], [-470, 610], HIGH + 12, 0.5, { tint: tile, wood: shade(wood, 0.7) })
  k.chimney([-210, -60], [HIGH + 60, top + 40], 30)
  k.chimney([250, 200], [HIGH + 60, top + 10], 26)
  if (k.rand() < 0.6) k.dish([430, -300, HIGH + 60], 2.4)
  // Firewood under the gallery and flowers by the door.
  for (let r = 0; r < 5; r++)
    for (let c = 0; c < 11 - (r % 2); c++)
      k.turn(
        'Renk',
        [-440 + c * 14.6 + (r % 2) * 7, 384, 8 + r * 13],
        [
          [0, 34],
          [7, 34],
          [7.2, 0],
        ],
        (a) => (a < 2 ? paint(206, 168, 118) : paint(116, 88, 64)),
        { axis: [0, 1, 0], around: 7 },
      )
}

export function köşk(k, look) {
  const body = [-450, 450, -390, 390],
    [PLINTH, FLOOR, HIGH] = [34, 306, 580],
    { plaster, shutters, tile, hip = true } = look,
    wood = shade(CHESTNUT, 0.9),
    lit = () => k.rand() < 0.42,
    sides = four(k, body),
    row = (low, tall) => ({
      front: [hole(150, 104, low, tall), hole(750, 104, low, tall)],
      back: [hole(190, 90, low, tall), hole(450, 90, low, tall), hole(710, 90, low, tall)],
      left: [hole(210, 96, low, tall), hole(570, 96, low, tall)],
      right: [hole(210, 96, low, tall), hole(570, 96, low, tall)],
    }),
    [down, up] = [row(PLINTH + 88, 128), row(FLOOR + 88, 124)],
    entry = hole(450, 108, PLINTH, 212),
    balcony = hole(450, 124, FLOOR + 4, 208)
  for (const [name, side] of Object.entries(sides)) {
    k.wall('Kaba taş', side, [-70, PLINTH], shade(STONE, 1.04))
    k.slat(side, [-6, side.long + 6], [PLINTH - 6, PLINTH], [0, 6], paint(196, 190, 180), 'Sıva')
    const front = name === 'front'
    k.wall('Sıva', side, [PLINTH, FLOOR], plaster, {
      open: front ? [...down.front, entry] : down[name],
    })
    // Below a gable roof the front and the back reach up between the rafters.
    const high = HIGH + (!hip && (front || name === 'back') ? 34 : 0)
    k.wall('Sıva', side, [FLOOR, high], plaster, {
      open: front ? [...up.front, balcony] : up[name],
      eave: 66,
    })
    k.slat(side, [-4, side.long + 4], [FLOOR - 8, FLOOR + 6], [0, 4], WHITE, 'Sıva')
    for (const o of down[name])
      k.window(side, o, { lit: lit(), shutters, box: front ? ROSE : undefined })
    for (const o of up[name]) k.window(side, o, { lit: lit(), shutters })
  }
  k.door(sides.front, entry, shade(shutters === WHITE ? CHESTNUT : shutters, 1.05), {
    glass: true,
    lit: true,
    frame: shade(WHITE, 0.9),
  })
  k.door(sides.front, balcony, WHITE, { glass: true, lit: lit(), leaves: 2, frame: shade(WHITE, 0.86) })
  k.lamp(sides.front, 372, 205)
  // The porch with the balcony on top.
  k.box('Kaba taş', [-190, 190], [390, 540], [-60, PLINTH], shade(STONE, 1.12), { skip: 'e' })
  steps(k, [-95, 95], 610, 540, PLINTH, 'Kaba taş', STONE)
  for (const u of [-190, 95])
    k.box('Kaba taş', [u, u + 95], [540, 608], [-60, 26], shade(STONE, 1.04), { skip: 'e' })
  for (const u of [-172, 172])
    k.box('Sıva', [u - 14, u + 14], [508, 536], [PLINTH, FLOOR - 14], WHITE, { skip: 'ef' })
  k.box('Sıva', [-196, 196], [390, 548], [FLOOR - 14, FLOOR + 2], WHITE)
  k.railing([-188, 540], [188, 540], [FLOOR, FLOOR + 92], shutters === WHITE ? WHITE : IRON, {
    material: 'Renk',
    half: 1.3,
    gap: 13,
  })
  for (const u of [-188, 188])
    k.railing([u, 536], [u, 394], [FLOOR, FLOOR + 92], shutters === WHITE ? WHITE : IRON, {
      material: 'Renk',
      half: 1.3,
      gap: 13,
    })
  pot(k, [-150, 574, 26])
  pot(k, [150, 574, 26], paint(255, 250, 240))
  pot(k, [-160, 510, FLOOR + 2], ROSE, 0.8)
  const top = k.roof([-530, 530], hip ? [-470, 470] : [-480, 480], HIGH, hip ? 0.52 : 0.6, {
    tint: tile,
    hip,
    wood,
  })
  if (!hip)
    for (const u of [-450, 450]) {
      // The gable walls with a small window each.
      const out = [Math.sign(u), 0],
        gable = k.side([u, -390], [u, 390], out),
        peak = HIGH + 480 * 0.6 - 16
      k.face(
        'Sıva',
        [
          [u, -390, HIGH],
          [u, 390, HIGH],
          [u, 390, HIGH + 38],
          [u, 0, peak],
          [u, -390, HIGH + 38],
        ],
        plaster,
        { out: [...out, 0], dim: (p) => (p[2] > HIGH + 60 ? 0.72 : 0.9) },
      )
      k.slat(gable, [350, 430], [HIGH + 60, HIGH + 140], [1, 4], shade(WHITE, 0.9), 'Renk')
      k.slat(
        gable,
        [357, 423],
        [HIGH + 67, HIGH + 133],
        [4, 5],
        k.rand() < 0.4 ? LIT[1] : paint(66, 80, 100),
        'Renk',
        { glow: true },
      )
    }
  k.chimney([220, -120], [HIGH + 60, top + 45], 28, 'Sıva', paint(224, 214, 198))
  if (k.rand() < 0.7) k.dish([-330, -280, HIGH + 80], 2.7)
}

export function kulübe(k, look) {
  const body = [-420, 420, -300, 300],
    [FLOOR, HIGH] = [44, 296],
    { wall, wood, tile, shutters, plaster, shop } = look,
    lit = () => k.rand() < 0.5,
    sides = four(k, body),
    open = {
      front: shop
        ? [hole(190, 190, FLOOR + 62, 140)]
        : [hole(170, 100, FLOOR + 82, 118), hole(660, 100, FLOOR + 82, 118)],
      back: [hole(240, 84, FLOOR + 90, 105), hole(600, 84, FLOOR + 90, 105)],
      left: [hole(300, 96, FLOOR + 84, 114)],
      right: [hole(300, 96, FLOOR + 84, 114)],
    },
    entry = shop ? hole(500, 170, FLOOR, 208) : hole(420, 104, FLOOR, 208)
  for (const [name, side] of Object.entries(sides)) {
    k.wall('Kaba taş', side, [-80, FLOOR], STONE)
    const holes = name === 'front' ? [...open.front, entry] : open[name],
      span = [FLOOR, HIGH]
    if (wall === 'ahşap') k.wall('Meşe', side, span, wood, { open: holes, boards: 20 })
    else if (wall === 'taş') k.wall('Kaba taş', side, span, [172, 160, 146], { open: holes, eave: 50 })
    else k.wall('Sıva', side, span, plaster, { open: holes, eave: 50 })
    for (const o of open[name])
      k.window(side, o, {
        frame: shade(WHITE, 0.94),
        lit: shop || lit(),
        shutters: shop ? undefined : shutters,
        bars: shop && name === 'front' ? [2, 0] : [1, 1],
        box: name === 'front' && !shop ? ROSE : undefined,
      })
  }
  if (wall !== 'taş') corners(k, body, [FLOOR, HIGH], shade(wood, 0.85), 7)
  k.door(sides.front, entry, shade(wood, 1.05), { glass: true, lit: true, leaves: shop ? 2 : 1 })
  k.lamp(sides.front, entry[1] + 32, FLOOR + 192)
  // The veranda in front, with a roof of its own slope.
  k.box('Kaba taş', [-420, 420], [300, 470], [-80, FLOOR - 6], shade(STONE, 1.02), { skip: 'e' })
  for (let u = -424; u < 420; u += 53)
    k.box('Meşe', [u, u + 51.5], [300, 476], [FLOOR - 6, FLOOR], shade(wood, 0.95 + 0.2 * k.rand()), {
      grain: 'v',
      skip: 'e',
    })
  const gate = entry[0] + (entry[1] - entry[0]) / 2 - 420
  steps(k, [gate - 62, gate + 62], 520, 476, FLOOR)
  const posts = [-408, gate - 78, gate + 78, 408]
  for (const u of posts) k.box('Meşe', [u - 7, u + 7], [456, 470], [FLOOR, 262], wood, { skip: 'ef' })
  for (const [a, b] of [
    [posts[0], posts[1]],
    [posts[2], posts[3]],
  ])
    if (Math.abs(b - a) > 60) k.railing([a + 8, 463], [b - 8, 463], [FLOOR, FLOOR + 86], wood)
  for (const u of [-408, 408]) k.railing([u, 456], [u, 304], [FLOOR, FLOOR + 86], wood)
  k.box('Meşe', [-420, 420], [455, 471], [258, 272], shade(wood, 0.8), { grain: 'u' })
  k.box(
    'Meşe',
    [posts[2] + 40, posts[2] + 170],
    [312, 348],
    [FLOOR + 38, FLOOR + 44],
    shade(wood, 1.15),
    { grain: 'u' },
  )
  for (const u of [posts[2] + 48, posts[2] + 156])
    k.box('Meşe', [u, u + 6], [314, 346], [FLOOR, FLOOR + 38], shade(wood, 0.9), { skip: 'ef' })
  pot(k, [posts[1] - 24, 440, FLOOR])
  pot(k, [posts[0] + 26, 436, FLOOR], paint(255, 244, 214))
  const pitch = 0.62,
    colour = (p) => shade(tile, 1 + 0.12 * Math.sin(p[0] / 90 + p[1] / 60)),
    line = HIGH + 14
  const top = k.roof([-480, 480], [-360, 330], line, pitch, {
    tint: tile,
    hip: false,
    wood: shade(wood, 0.72),
  })
  k.patches(
    'Kiremit',
    [
      [-480, 322, line + 6],
      [480, 322, line + 6],
      [480, 520, 274],
      [-480, 520, 274],
    ],
    colour,
    { out: [0, 0.2, 1], grain: [1, 0, 0] },
  )
  k.face(
    'Meşe',
    [
      [-480, 300, line - 6],
      [480, 300, line - 6],
      [480, 520, 262],
      [-480, 520, 262],
    ],
    shade(wood, 0.72),
    { out: [0, 0, -1], dim: 3, grain: [1, 0, 0] },
  )
  k.box('Meşe', [-480, 480], [517, 523], [258, 275], shade(wood, 0.72), { grain: 'u' })
  for (const s of [-1, 1]) {
    k.face(
      'Meşe',
      [
        [s * 480, 322, line + 6],
        [s * 480, 520, 274],
        [s * 480, 520, 260],
        [s * 480, 322, line - 9],
      ],
      shade(wood, 0.72),
      { out: [s, 0, 0] },
    )
    // Boards close the gable, with a vent in the middle.
    const [b, f, peak] = [-300, 300, top - 18 + 0],
      n = 20,
      at = (v) => line - 14 + (345 - Math.abs(v + 15)) * pitch
    for (let q = 0; q < n; q++) {
      const [x, y] = [b + ((f - b) * q) / n, b + ((f - b) * (q + 1)) / n]
      k.face(
        'Meşe',
        [
          [s * 420, x + 0.5, HIGH - 4],
          [s * 420, y - 0.5, HIGH - 4],
          [s * 420, y - 0.5, Math.min(peak, at(y))],
          [s * 420, x + 0.5, Math.min(peak, at(x))],
        ],
        shade(wood, 0.9 + 0.2 * k.rand()),
        { out: [s, 0, 0], grain: [0, 0, 1], dim: 0.86 },
      )
    }
    const gable = k.side([s * 420, -300], [s * 420, 300], [s, 0])
    k.slat(gable, [252, 318], [HIGH + 60, HIGH + 130], [1, 5], shade(WHITE, 0.85), 'Renk')
    k.slat(
      gable,
      [258, 312],
      [HIGH + 66, HIGH + 124],
      [5, 6],
      k.rand() < 0.4 ? LIT[1] : paint(60, 72, 92),
      'Renk',
      { glow: true },
    )
  }
  k.chimney([-240, -90], [line + 80, top + 50], 27)
  if (shop) {
    // Crates with fruit before the window.
    for (let c = 0; c < 4; c++) {
      const u = -395 + c * 62,
        fruit = [paint(214, 60, 44), paint(238, 150, 46), paint(120, 166, 60), paint(232, 196, 70)][c]
      k.box('Meşe', [u, u + 54], [392, 436], [FLOOR + 34, FLOOR + 58], paint(196, 156, 108), {
        grain: 'u',
      })
      k.box('Meşe', [u + 4, u + 50], [396, 432], [FLOOR, FLOOR + 34], paint(140, 104, 72), {
        grain: 'u',
        skip: 'ef',
      })
      for (let q = 0; q < 12; q++)
        k.turn(
          'Renk',
          [u + 9 + (q % 4) * 12, 399 + Math.floor(q / 4) * 14, FLOOR + 58],
          [
            [5.6, -2],
            [5.4, 3],
            [0, 7],
          ],
          shade(fruit, 0.85 + 0.3 * k.rand()),
          { around: 7 },
        )
    }
  }
}

export function ahır(k, look) {
  const body = [-560, 560, -360, 360],
    { wood, tile } = look,
    [LOW, HIGH] = [130, 350],
    sides = four(k, body),
    gate = hole(620, 280, 0, 270)
  for (const [name, side] of Object.entries(sides)) {
    const front = name === 'front',
      small = front
        ? [hole(970, 80, 170, 60)]
        : name === 'back'
          ? [hole(300, 80, 170, 60), hole(800, 80, 170, 60)]
          : [hole(360, 80, 170, 60)]
    k.wall('Kaba taş', side, [-90, LOW], STONE, { open: front ? [gate] : [] })
    k.wall('Meşe', side, [LOW, HIGH], wood, { open: front ? [...small, gate] : small, boards: 22 })
    k.slat(side, [0, side.long], [LOW - 8, LOW + 6], [0, 5], shade(wood, 0.75))
    for (const o of small) k.window(side, o, { frame: shade(wood, 0.8), bars: [1, 0], sill: false })
  }
  corners(k, body, [LOW, HIGH], shade(wood, 0.8))
  k.door(sides.front, gate, shade(wood, 0.9), { leaves: 2, deep: 10 })
  for (const s of [482, 622])
    for (const [a, b, c, d] of [
      [6, 30, 132, 240],
      [6, 240, 132, 30],
    ])
      k.bar(sides.front.at(s + a, b, -7), sides.front.at(s + c, d, -7), [2, 5], shade(wood, 0.72))
  k.roof([-625, 625], [-430, 430], HIGH + 4, 0.68, { tint: tile, hip: false, wood: shade(wood, 0.65) })
  for (const s of [-1, 1]) {
    const n = 26,
      at = (v) => HIGH - 12 + (430 - Math.abs(v)) * 0.68
    for (let q = 0; q < n; q++) {
      const [x, y] = [-360 + (720 * q) / n, -360 + (720 * (q + 1)) / n]
      k.face(
        'Meşe',
        [
          [s * 560, x + 0.6, HIGH - 4],
          [s * 560, y - 0.6, HIGH - 4],
          [s * 560, y - 0.6, at(y)],
          [s * 560, x + 0.6, at(x)],
        ],
        shade(wood, 0.82 + 0.3 * k.rand()),
        { out: [s, 0, 0], grain: [0, 0, 1], dim: 0.86 },
      )
    }
    // The hatch of the hay loft stands open and shows the hay.
    const gable = k.side([s * 560, -360], [s * 560, 360], [s, 0])
    k.slat(gable, [305, 415], [HIGH + 40, HIGH + 150], [1, 4], paint(214, 178, 96), 'Renk')
    k.slat(gable, [297, 305], [HIGH + 34, HIGH + 156], [0, 8], shade(wood, 0.7))
    k.slat(gable, [415, 423], [HIGH + 34, HIGH + 156], [0, 8], shade(wood, 0.7))
    k.slat(gable, [297, 423], [HIGH + 150, HIGH + 158], [0, 9], shade(wood, 0.7))
    k.slat(gable, [297, 423], [HIGH + 32, HIGH + 40], [0, 9], shade(wood, 0.7))
  }
  // A lean-to with firewood beside the gate.
  for (const u of [-552, -308])
    k.box('Meşe', [u - 6, u + 6], [462, 474], [0, 196], wood, { skip: 'ef' })
  k.patches(
    'Kiremit',
    [
      [-575, 362, 262],
      [-285, 362, 262],
      [-285, 500, 200],
      [-575, 500, 200],
    ],
    shade(tile, 0.94),
    { out: [0, 0.3, 1], grain: [1, 0, 0] },
  )
  k.face(
    'Meşe',
    [
      [-575, 362, 250],
      [-285, 362, 250],
      [-285, 500, 190],
      [-575, 500, 190],
    ],
    shade(wood, 0.6),
    { out: [0, 0, -1], dim: 3 },
  )
  k.box('Meşe', [-575, -285], [496, 502], [186, 202], shade(wood, 0.7), { grain: 'u' })
  for (let r = 0; r < 9; r++)
    for (let c = 0; c < 14 - (r % 2); c++)
      k.turn(
        'Renk',
        [-536 + c * 16.4 + (r % 2) * 8, 372, 9 + r * 14.5],
        [
          [0, 82],
          [7.8, 82],
          [8, 0],
        ],
        (a) =>
          shade(
            a < 2 ? paint(212, 172, 120) : paint(116, 88, 64),
            0.8 + (0.4 * ((c * 7 + r * 5) % 10)) / 10,
          ),
        { axis: [0, 1, 0], around: 7 },
      )
}
export { four, hole, pot, steps, corners, CHESTNUT, AGED, HONEY, TILE, ROSE, LEAF, plus, mix, DARK }
