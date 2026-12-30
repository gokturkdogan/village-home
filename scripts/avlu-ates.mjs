// The fire place on the right of the back garden, across from the sauna and in line with its
// path: a round terrace of cut stone laid in rings, the walled fire with its logs and flames, the
// wood beside it. The lounge around it is in avlu-ates-oturma.mjs, the light in
// avlu-sauna-isik.mjs. Sizes are design centimetres. In here x and y count from the middle of the
// fire and z from the paving.
import { GROUND, SCALE, add, paint } from './avlu-sekil.mjs'
import { Kit, clamp, lerp, smooth } from './avlu-kati.mjs'
import { FIRE, Glow, bake } from './avlu-sauna-isik.mjs'
import { BLACK, Site } from './avlu-sauna.mjs'
import { coal, pebble } from './avlu-sauna-ic.mjs'
import { stack } from './avlu-sauna-odun.mjs'
import { lounge } from './avlu-ates-oturma.mjs'

// The middle of the fire in the garden. src/nav-patches.ts closes the ground its things take.
export const PIT = [1490, -1074],
  YARD = 300 // radius of the terrace
const STONE = GROUND + 4,
  TURN = 2 * Math.PI,
  AXES = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ],
  JOINT = [40, 34, 28],
  SLATE = paint(86, 84, 86),
  GRAIN = 0.011 // the linen picture has the fine grain of cut stone
const polar = (r, a, z) => [r * Math.cos(a), r * Math.sin(a), z]

// A site whose lamps and shadows follow the frame of its kit.
export class Place extends Site {
  lamp(at, dir, tone, power) {
    super.lamp(this.kit.place(at), dir && this.kit.aim(dir), tone, power)
  }
  block(x, y, z) {
    this.solid(x, y, z)
  }
}

// One cut stone between two radii and two angles, with broken edges on its upper side.
function slab(t, [r0, r1], [a0, a1], z, tint, { cuts = 3, drop = 1.4, edge = 1.1 } = {}) {
  const middle = (r0 + r1) / 2,
    e = edge / middle,
    rs = [r0, r0 + edge, middle, r1 - edge, r1],
    as = [
      a0,
      a0 + e,
      ...Array.from({ length: cuts - 1 }, (_, k) => a0 + ((a1 - a0) * (k + 1)) / cuts),
      a1 - e,
      a1,
    ],
    [u, v] = [t.rand() * 9, t.rand() * 9]
  t.kit.skin(
    'Keten',
    rs.map((r, i) => as.map((a, j) => polar(r, a, z - (i % 4 && j && j < as.length - 1 ? 0 : drop)))),
    tint,
    { out: () => [0, 0, 1], uv: ([x, y]) => [x * GRAIN + u, y * GRAIN + v] },
  )
}

const WARM = [
  paint(168, 158, 146),
  paint(154, 145, 135),
  paint(181, 169, 153),
  paint(140, 134, 128),
  paint(163, 147, 130),
]
function terrace(t) {
  const { kit, rand } = t
  // Sand in the joints, down to the lawn at the rim.
  const rings = [0, 40, 66, 90, 120, 150, 180, 210, 240, 270, YARD - 1, YARD - 1]
  kit.skin(
    'Keten',
    rings.map((r, k) =>
      Array.from({ length: 73 }, (_, b) =>
        polar(r, (b / 72) * TURN, k === rings.length - 1 ? -8 : -0.9),
      ),
    ),
    JOINT,
    {
      ring: true,
      out: ([x, y], a) => (a === rings.length - 1 ? [x, y, 0] : [0, 0, 1]),
      uv: ([x, y]) => [x * 0.02, y * 0.02],
    },
  )
  let from = 84
  for (const wide of [35, 40, 42, 40, 36]) {
    const [r0, r1] = [from + 0.9, from + wide - 0.9],
      count = Math.round((TURN * (from + wide / 2)) / 52),
      start = rand() * TURN,
      cuts = [0]
    for (let k = 1; k < count; k++) cuts.push((k + (rand() - 0.5) * 0.34) / count)
    cuts.push(1)
    for (let k = 0; k < count; k++) {
      const gap = 0.9 / (from + wide / 2)
      slab(
        t,
        [r0, r1],
        [start + cuts[k] * TURN + gap, start + cuts[k + 1] * TURN - gap],
        -0.1 + rand() * 0.3,
        t.tone(WARM[Math.floor(rand() * WARM.length)], 0.12),
      )
    }
    from += wide
  }
  // A darker border closes it toward the lawn.
  const setts = 76
  for (let k = 0; k < setts; k++)
    slab(
      t,
      [from + 0.6, YARD],
      [((k + 0.035) / setts) * TURN, ((k + 0.965) / setts) * TURN],
      0.4,
      t.tone(SLATE, 0.24),
      { cuts: 1, drop: 1.8 },
    )
  // Round pebbles between the paving and the wall of the fire.
  for (let k = 0; k < 150; k++) {
    const a = k * 2.399963 + rand() * 0.3,
      r = 63.5 + ((k * 0.618) % 1) * 18.5
    pebble(
      kit,
      polar(r, a, -0.3),
      2 + rand() * 1.5,
      rand,
      lerp(paint(112, 106, 100), paint(196, 186, 172), rand()),
    )
  }
}

// The wall of the fire: three courses of dressed stone with staggered joints, a thick cap.
const R = 60,
  COURSE = 11.6,
  TOP = 3 * COURSE,
  CAP = TOP + 5.6,
  MOUTH = 43
function wall(t) {
  const { kit, rand } = t
  kit.lathe(
    'Renk',
    [
      [R - 1.6, -4],
      [R - 1.6, TOP],
    ],
    JOINT.map((v) => v * 0.6),
    { around: 48 },
  )
  for (let n = 0; n < 3; n++) {
    const count = 15,
      shift = (n % 2) / 2 + n * 0.13,
      cuts = Array.from({ length: count + 1 }, (_, k) => k + (k % count ? (rand() - 0.5) * 0.4 : 0))
    for (let k = 0; k < count; k++) {
      const [a0, a1] = [cuts[k] + 0.03, cuts[k + 1] - 0.03].map((q) => ((q + shift) / count) * TURN),
        [z0, z1] = [n * COURSE + 0.45, (n + 1) * COURSE - 0.45],
        zs = [z0, z0 + 1.1, z0 + 3.6, (z0 + z1) / 2, z1 - 3.6, z1 - 1.1, z1],
        across = [0, 0.055, 0.28, 0.5, 0.72, 0.945, 1],
        [u, v, wild] = [rand() * 9, rand() * 9, rand() * 6],
        // They stand in the shade of the cap, so the stone itself is paler.
        tint = t.tone(WARM[Math.floor(rand() * WARM.length)], 0.2).map((v) => v * 1.45)
      kit.skin(
        'Keten',
        zs.map((z, i) =>
          across.map((q, j) => {
            const rim = i === 0 || j === 0 || i === zs.length - 1 || j === across.length - 1,
              rough = rim ? -1.5 : 0.7 * Math.sin(wild + i * 2.3) * Math.cos(wild * 2 + j * 1.9)
            return polar(R + rough, a0 + (a1 - a0) * q, z)
          }),
        ),
        tint,
        { out: ([x, y]) => [x, y, 0], uv: (p, a, b) => [u + b * 3.6 * GRAIN, v + p[2] * GRAIN] },
      )
    }
  }
  // Twelve cap stones with rounded edges reach over the wall.
  const caps = 12,
    soft = 1.3
  for (let k = 0; k < caps; k++) {
    const [u, v] = [rand() * 9, rand() * 9],
      [a0, a1] = [((k + 0.012) / caps) * TURN, ((k + 0.988) / caps) * TURN],
      profile = [
        [R - 2, TOP],
        [R + 7 - soft, TOP],
        [R + 7, TOP + soft],
        [R + 7, CAP - soft],
        [R + 6.6, CAP - 0.4],
        [R + 7 - soft, CAP],
        [58, CAP],
        [50, CAP],
        [MOUTH + soft, CAP],
        [MOUTH + 0.4, CAP - 0.4],
        [MOUTH, CAP - soft],
        [MOUTH, TOP - 1],
      ]
    kit.lathe('Keten', profile, t.tone(paint(120, 115, 112), 0.16), {
      around: 6,
      from: a0,
      to: a1,
      uv: ([x, y, z]) => [x * GRAIN + u, (y + z) * GRAIN + v],
    })
  }
  kit.lathe(
    'Renk',
    [
      [R + 5, TOP + 0.4],
      [R + 5, CAP - 0.8],
      [MOUTH + 1, CAP - 0.8],
    ],
    JOINT.map((v) => v * 0.5),
    { around: 36 },
  )
  // Shadows of the whole wall.
  for (let k = 0; k < 12; k++) {
    const [p, q] = [k, k + 1].map((n) => (n / 12) * TURN),
      corner = (i) => polar(i & 1 ? R + 4 : MOUTH + 2, i & 2 ? q : p, i & 4 ? CAP - 0.6 : 0)
    kit.solid(
      Array.from({ length: 8 }, (_, i) => corner(i)),
      [
        [4, 5, 7],
        [4, 7, 6],
        [2, 3, 7],
        [2, 7, 6],
        [1, 3, 7],
        [1, 7, 5],
        [0, 2, 6],
        [0, 6, 4],
      ],
    )
  }
}

// A tongue of fire. It starts as a drop, leans and curls, and cools from yellow to dark red.
export function tongue(kit, [x, y, z], r, high, seed, heat) {
  const steps = 13,
    around = 9,
    tones = [
      [255, 190, 62],
      [255, 138, 18],
      [255, 88, 7],
      [247, 52, 3],
      [205, 25, 1],
      [120, 9, 1],
    ]
  kit.skin(
    'Renk',
    Array.from({ length: steps + 1 }, (_, i) => {
      const h = i / steps,
        slim = r * Math.sin(Math.PI * Math.min(1, 0.2 + 0.8 * h ** 0.72)) ** 0.9 * (1 - h) ** 0.35,
        lean = h ** 1.4,
        cx = x * (1 - 0.62 * h) + 0.11 * high * lean * Math.sin(seed + h * 4.4),
        cy = y * (1 - 0.62 * h) + 0.11 * high * lean * Math.cos(seed * 1.7 + h * 3.9)
      return Array.from({ length: around + 1 }, (_, b) => {
        const a = (b / around) * TURN + h * 1.6,
          q = slim * (1 + 0.24 * Math.sin(2 * a + seed) + 0.12 * Math.sin(3 * a + seed * 2 + h * 6))
        return [cx + q * Math.cos(a), cy + q * Math.sin(a), z + high * h]
      })
    }),
    (i, b) => {
      const h = clamp((i / steps) * 1.04 - heat + 0.1 * Math.sin(b * 2.8 + seed + i * 0.7), 0, 1),
        n = Math.min(tones.length - 2, Math.floor(h * (tones.length - 1)))
      return lerp(tones[n], tones[n + 1], h * (tones.length - 1) - n)
    },
    { ring: true, out: ([p, q]) => [p - x, q - y, 0.1], gloss: -1 },
  )
}

function fire(t) {
  const { kit, rand } = t,
    bed = TOP - 14
  // The steel liner glows toward the bed of ash.
  kit.lathe(
    'Renk',
    [
      [MOUTH - 0.4, CAP - 1.6],
      [MOUTH - 0.6, TOP - 4],
      [MOUTH - 1.4, bed + 4],
      [MOUTH - 2, bed],
    ],
    (a) =>
      [
        [44, 12, 4],
        [92, 24, 5],
        [186, 52, 8],
        [226, 74, 10],
      ][a],
    { around: 40, gloss: -1 },
  )
  kit.lathe(
    'Renk',
    [
      [0, bed + 5],
      [12, bed + 4],
      [24, bed + 1.6],
      [34, bed],
      [MOUTH, bed],
    ],
    (a) =>
      [
        [255, 130, 20],
        [250, 92, 12],
        [180, 44, 6],
        [84, 18, 4],
        [30, 9, 4],
      ][a],
    { around: 32, gloss: -1 },
  )
  // Coals: bright in the middle, crusted toward the rim.
  for (let k = 0; k < 74; k++) {
    const r = MOUTH * 0.92 * Math.sqrt((k + 0.5) / 74),
      a = k * 2.399963
    coal(
      kit,
      kit.place(polar(r, a, bed + 6 - r * 0.1)),
      2 + rand() * 1.9,
      rand,
      r < 25
        ? [
            [150, 22, 3],
            [255, 140, 24],
          ]
        : [
            [22, 5, 3],
            [206, 52, 7],
          ],
    )
  }
  // Seven logs lean together. Their lower halves glow, bark is left at the top.
  const count = 7
  for (let k = 0; k < count; k++) {
    const a = (k / count) * TURN + 0.3 + rand() * 0.3,
      foot = polar(29 + rand() * 4, a, bed + 4),
      top = polar(-6 - rand() * 4, a + 0.25, bed + 33 + rand() * 6),
      r = 4 + rand() * 1.2,
      path = Array.from({ length: 7 }, (_, i) =>
        add(lerp(foot, top, i / 6), [0, 0, 1.2 * Math.sin(i + k)]),
      )
    kit.tube(
      'Renk',
      path,
      (i) => r * (1 - 0.05 * i) * (1 + 0.06 * Math.sin(i * 2.6 + k)),
      (i, b) => {
        const crack = (b * 3 + i * 5 + k) % 7 < 2,
          warm = 1 - smooth(1, 5.4, i)
        return crack
          ? lerp([120, 26, 4], [255, 112, 16], warm)
          : lerp([26, 13, 8], [58, 15, 5], warm).map((v) => v * (b % 2 ? 1 : 0.72))
      },
      { around: 9, gloss: -1 },
    )
  }
  // A crown of small flames around the tall ones.
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * TURN + 0.5
    tongue(
      kit,
      polar(8 + rand() * 4, a, bed + 5),
      8.4 + rand() * 1.8,
      60 + ((k * 37) % 5) * 7,
      k * 2.1 + 1,
      0.1,
    )
  }
  for (let k = 0; k < 9; k++) {
    const a = (k / 9) * TURN + rand() * 0.4
    tongue(
      kit,
      polar(19 + rand() * 5, a, bed + 3),
      5.6 + rand() * 1.8,
      28 + rand() * 17,
      k * 1.3 + 4,
      0.02,
    )
  }
  for (let k = 0; k < 13; k++) {
    const a = (k / 13) * TURN + rand() * 0.5
    tongue(
      kit,
      polar(31 + rand() * 5, a, bed + 1),
      3 + rand() * 1.4,
      11 + rand() * 9,
      k * 0.9 + 7,
      -0.05,
    )
  }
  // Sparks above.
  for (let k = 0; k < 26; k++) {
    const h = rand(),
      p = polar(5 + rand() * 20 * (0.4 + h), rand() * TURN, bed + 52 + h * 92),
      r = 0.22 + rand() * 0.26
    kit.at(p, AXES, () =>
      kit.lathe(
        'Renk',
        [
          [0, -r],
          [r, 0],
          [0, r * 1.8],
        ],
        [255, 128 - h * 70, 20],
        { around: 4, gloss: -1 },
      ),
    )
  }
  for (const [x, y, z, power] of [
    [0, 0, CAP + 12, 3000],
    [9, -6, CAP + 34, 4200],
    [-8, 7, CAP + 58, 4200],
  ])
    t.lamp([x, y, z], null, FIRE, power)
}

// Split wood under its own small roof, open toward the fire.
function rack(t, small) {
  const wide = 82,
    deep = 34,
    high = 78,
    wood = (x, y, z, grain, tint = [150, 86, 38]) =>
      t.board(x, y, z, tint, grain, { cell: 18, soft: 0.6, shade: false, spread: 0.24 })
  const both = (draw) => t.kit.turn([190, 190, 0], 135, () => small.kit.turn([190, 190, 0], 135, draw))
  both(() => {
    const [a, b] = [wide / 2, deep / 2]
    for (const x of [-1, 1])
      for (const y of [-1, 1])
        wood([x * a - 2.6, x * a + 2.6], [y * (b - 2.6) - 2.6, y * (b - 2.6) + 2.6], [0, high], 'z')
    for (let k = 0; k < 6; k++) {
      const z = [9 + k * 11.4, 18.6 + k * 11.4]
      wood([-a, a], [-b - 1.6, -b + 0.4], z, 'x')
      for (const x of [-1, 1]) wood([x * a - 0.8, x * a + 0.8], [-b + 5, b - 5], z, 'y')
    }
    for (const y of [-b + 5, b - 7]) wood([-a, a], [y, y + 3], [4, 8], 'x')
    for (let k = 0; k < 4; k++)
      wood([-a - 5, a + 5], [-b - 5 + k * 11, -b + 5.6 + k * 11], [high, high + 3], 'x', [168, 98, 44])
    t.kit.box('Renk', [-a + 1, a - 1], [-b + 0.6, -b + 1], [8, 76], [20, 11, 6], { shade: false })
    small.kit.at([-a + 3, -b + 1.4, 8.4], AXES, () => stack(small, wide - 6, deep - 3, 62, 1))
    t.block([-a, a], [-b, b - 2], [6, 70])
    t.block([-a - 5, a + 5], [-b - 5, b + 5], [high, high + 3])
    // Poker and tongs hang on its side.
    const k = small.kit
    for (const [y, tongs] of [
      [-6, false],
      [5, true],
    ]) {
      const x = -a - 4.4
      k.rod('Renk', [-a - 2, y, 68], [x - 1, y, 69], 0.7, BLACK, { around: 6 })
      for (const d of tongs ? [-1.3, 1.3] : [0])
        k.tube(
          'Renk',
          [
            [x, y, 66],
            [x, y + d, 58],
            [x, y + d, 20],
            [x, y + d * 0.4 + (tongs ? 0 : 1), 13],
            [x, y + (tongs ? 0 : 4), 11],
          ],
          0.62,
          [26, 26, 28],
          { around: 6, gloss: 0.08 },
        )
      k.tube(
        'Renk',
        Array.from({ length: 12 }, (_, n) => [
          x,
          y + 2.3 * Math.cos((n / 12) * TURN),
          68 + 2.3 * Math.sin((n / 12) * TURN),
        ]),
        0.55,
        [26, 26, 28],
        { around: 6, closed: true },
      )
    }
  })
}

// The lawn around the terrace with the shade of its things and the glow of the fire. It fades
// into the old lawn on the open sides and runs up to the wall on the right.
function grass(light, lawnAt) {
  const kit = new Kit(),
    x = [PIT[0] - 520, 1832],
    y = [PIT[1] - 520, PIT[1] + 520],
    [nx, ny] = [x, y].map(([a, b]) => Math.round((b - a) / 20)),
    up = [0, 0, 1],
    rows = Array.from({ length: ny + 1 }, (_, j) =>
      Array.from({ length: nx + 1 }, (_, i) => [
        x[0] + ((x[1] - x[0]) * i) / nx,
        y[0] + ((y[1] - y[0]) * j) / ny,
        GROUND + 0.35,
      ]),
    ),
    tints = rows.map((row) =>
      row.map((at) => {
        const old = lawnAt(at[0], at[1]),
          far = Math.hypot(at[0] - PIT[0], at[1] - PIT[1])
        if (far < YARD - 40) return old.map((v) => v * 0.3)
        const keep = 1 - smooth(0, 130, Math.min(at[0] - x[0], at[1] - y[0], y[1] - at[1])),
          point = add(at, up, 0.8),
          [free] = light.sky(point, up, 200),
          lamps = light.lamps(point, up),
          // A thin line of shade at the foot of the stones.
          foot = 1 - 0.3 * (1 - smooth(YARD, YARD + 26, far))
        return old.map((v, k) => v * (keep + (1 - keep) * ((0.3 + 0.7 * free) * foot + lamps[k])))
      }),
    )
  kit.skin('Çim', rows, (a, b) => tints[a][b], {
    out: () => up,
    gloss: -1,
    uv: (p) => [p[0] * SCALE.Çim, p[1] * SCALE.Çim],
  })
  return kit
}

export function firePlace(lawnAt) {
  const t = new Place(53),
    small = new Place(59)
  small.spots = t.spots
  small.kit.solids = t.kit.solids
  const origin = [...PIT, STONE]
  t.kit.at(origin, AXES, () =>
    small.kit.at(origin, AXES, () => {
      terrace(t)
      wall(t)
      fire(t)
      rack(t, small)
      lounge(t, small)
    }),
  )
  const light = new Glow({
    solids: t.kit.solids,
    spots: t.spots,
    // Nothing here is indoors.
    room: [
      [0, 0, 0],
      [-9, -9, -9],
    ],
  })
  return {
    place: bake(t.kit, light),
    goods: bake(small.kit, light, { small: true }),
    lawn: bake(grass(light, lawnAt), light),
  }
}
