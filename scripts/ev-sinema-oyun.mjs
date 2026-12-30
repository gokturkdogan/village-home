// The PlayStation 5 on its stand beside the screen, with two controllers in their dock, a headset
// and a row of games. Each is drawn around its own middle and looks along y. Sizes are centimetres.
import { paint } from './avlu-sekil.mjs'
import { circle, smooth } from './avlu-kati.mjs'
import { OUT, UP } from './ev-ebeveyn-ortak.mjs'
import { COAL, GREY, WHITE, glowing, slim, tone } from './ev-calisma-masa.mjs'
import { flat, type } from './ev-yazi.mjs'
import { brick, bulb, join, limb, loft } from './ev-sinema-sekil.mjs'

const SHELL = paint(224, 227, 232),
  GLOSS = [5, 5, 6.2],
  LIGHT = paint(96, 176, 255),
  WALNUT = [58, 32, 17]

// Triangle, circle, cross and square in lines of light, `r` large, in local x and y.
export function sign(kit, kind, [x, y], r, wide, tint) {
  const line = (points) => glowing(kit, points, wide, () => tint, [0, 0, 1], 1),
    ring = (n, from, k = 1) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const a = from + (i / n) * 2 * Math.PI
        return [x + r * k * Math.cos(a), y + r * k * Math.sin(a), 0]
      })
  if (kind === 0) line(ring(3, Math.PI / 2, 1.12))
  else if (kind === 1) line(ring(28, 0))
  else if (kind === 2)
    for (const s of [-1, 1])
      line([
        [x - r * 0.86, y - s * r * 0.86, 0],
        [x + r * 0.86, y + s * r * 0.86, 0],
      ])
  else line(ring(4, Math.PI / 4, 1.2))
}
export const SIGNS = [
  paint(60, 226, 190),
  paint(255, 82, 110),
  paint(100, 150, 255),
  paint(240, 120, 220),
]

// The console, upright: a black core between two white wings that open toward the top.
export function console5(kit, lamps) {
  const H = 39,
    R = 3.6,
    foot = 1.4
  kit.lathe(
    'Renk',
    [
      [8.4, 0],
      [8.4, 0.8],
      [7.8, foot],
      [0, foot],
    ],
    [10, 10, 11],
    { around: 36, gloss: 0.07 },
  )
  kit.at([0, 0, foot], UP, () => {
    // The core: glossy, a little hollow in front, with ribs for the air behind the upper edge.
    const rows = 14,
      core = Array.from({ length: rows + 1 }, (_, a) => {
        const v = a / rows,
          z = 0.4 + v * (H - 2.6),
          y1 = 10.6 - 0.8 * Math.sin(v * Math.PI) + 0.7 * v,
          x = 3.2 + 0.35 * v,
          ring = [
            [-x, -12],
            [x, -12],
            [x, y1 - 0.8],
            [x * 0.8, y1],
            [0, y1 - 0.5],
            [-x * 0.8, y1],
            [-x, y1 - 0.8],
            [-x, -12],
          ]
        return ring.map(([p, q]) => [p, q, z])
      })
    kit.skin('Renk', core, GLOSS, { ring: true, gloss: 0.09, out: ([x, y]) => [x, y * 0.3, 0] })
    kit.face('Renk', core.at(-1).slice(1), [0, 0, 1], GLOSS, { gloss: 0.06 })
    for (let k = 0; k < 15; k++)
      kit.box(
        'Renk',
        [-3, 3],
        [-11.6 + k * 1.1, -11.2 + k * 1.1],
        [H - 2.3, H - 1.5],
        [2, 2, 2.6],
        slim,
      )
    kit.solid(
      Array.from({ length: 8 }, (_, i) => [i & 1 ? 4.6 : -4.6, i & 2 ? 11.6 : -12.6, i & 4 ? H : 0]),
      [
        [0, 1, 5],
        [0, 5, 4],
        [2, 3, 7],
        [2, 7, 6],
        [0, 2, 6],
        [0, 6, 4],
        [1, 3, 7],
        [1, 7, 5],
        [4, 5, 7],
        [4, 7, 6],
      ],
    )
    // Wings: outer and inner face and the rim between them.
    const [m, n] = [26, 18]
    for (const s of [-1, 1]) {
      const at = (a, b, thick) => {
          // Close together where the edges are round.
          const v = 0.5 - 0.5 * Math.cos((a / m) * Math.PI),
            z = v * H,
            low = Math.min(z, H - z),
            inset = low < R ? R - Math.sqrt(R * R - (R - low) ** 2) : 0,
            back = -13 + inset + 0.5 * v,
            // The front edge is bowed and reaches out at the top.
            tip = 12.2 + 1.1 * smooth(0.45, 1, v) - 0.7 * Math.sin(v * Math.PI) - inset,
            u = b / n,
            y = back + (tip - back) * u,
            flare =
              1.5 * smooth(0.45, 1, v) * smooth(0.25, 1, u) +
              0.6 * smooth(0.7, 1, v) +
              0.5 * smooth(0.25, 0, v),
            // The drive for the discs swells the right wing low in front.
            drive = s > 0 ? 1.1 * smooth(0.56, 0.44, v) * smooth(0.04, 0.2, u) : 0
          return [s * (3.75 + 0.35 * Math.sin(u * Math.PI) + flare + (thick ? 0.42 + drive : 0)), y, z]
        },
        sheet = (thick) =>
          Array.from({ length: m + 1 }, (_, a) =>
            Array.from({ length: n + 1 }, (_, b) => at(a, b, thick)),
          )
      kit.skin('Renk', sheet(true), SHELL, { gloss: 0.03, out: () => [s, 0, 0] })
      kit.skin(
        'Renk',
        sheet(false),
        SHELL.map((v) => v * 0.8),
        { gloss: 0.02, out: () => [-s, 0, 0] },
      )
      const edge = [
        ...Array.from({ length: n }, (_, b) => [0, b]),
        ...Array.from({ length: m }, (_, a) => [a, n]),
        ...Array.from({ length: n }, (_, b) => [m, n - b]),
        ...Array.from({ length: m }, (_, a) => [m - a, 0]),
      ]
      edge.push(edge[0])
      kit.skin('Renk', [edge.map((e) => at(...e, false)), edge.map((e) => at(...e, true))], SHELL, {
        ring: true,
        gloss: 0.03,
        out: ([, y, z]) => [0, y / 13, (z - H / 2) / (H / 2)],
      })
      // The strip of light between wing and core, along the front and over the top.
      const strip = Array.from({ length: 13 }, (_, k) => {
        const v = 0.42 + (k / 12) * 0.5
        return [s * (3.5 + 0.35 * v), 10.95 - 0.8 * Math.sin(v * Math.PI) + 0.7 * v, v * H]
      })
      glowing(kit, strip, 0.42, () => LIGHT, [0, 1, 0])
      glowing(
        kit,
        [
          [s * 3.7, 9.6, H - 2.1],
          [s * 3.7, -8, H - 2.1],
        ],
        0.4,
        () => LIGHT,
        [0, 0, 1],
        6,
      )
      lamps.push({ at: kit.place([s * 3, 17, 28]), tone: tone(LIGHT), power: 0.012 })
    }
    // Slot for the discs, buttons and sockets.
    kit.box('Renk', [4.5, 4.8], [12, 12.42], [5, 17.4], [0.5, 0.5, 0.6], slim)
    kit.at([0, 9.95, 0], OUT, () => {
      for (const [y, h] of [
        [11.6, 1.1],
        [9.4, 0.7],
      ])
        kit.box('Renk', [-1.9, -1.4], [y, y + h], [0, 0.35], GREY, slim)
      kit.box('Renk', [-0.7, 0.7], [15.4, 16], [0, 0.22], [30, 31, 34], slim)
      kit.box('Renk', [-0.45, 0.45], [13.4, 13.75], [0, 0.22], [30, 31, 34], slim)
    })
  })
}

// A controller lying on its back: x to the right, y away from the hands, z up.
const field = (p) => {
  let d = brick(p, [0, 1.2, 0], [5.6, 3.4, 1.9], 1.7)
  for (const s of [-1, 1])
    d = join(d, limb(p, [s * 5.2, 0.7, -0.1], [s * 6.4, -5.3, -1.5], 2.35, 1.6), 1.5)
  return d
}
export function pad(kit) {
  bulb(kit, 'Renk', field, {
    from: [0, 0.4, 0],
    rows: 30,
    cols: 64,
    far: 14,
    deep: 0.5,
    gloss: 0.035,
    // White hands around a black middle that runs down between them.
    tint: ([x, y, z]) => {
      const a = Math.abs(x),
        inner = smooth(0.34, -0.34, a - (y > 0.9 ? 0 : 3.9 + 0.32 * Math.max(0, 0.6 - y))),
        rear = smooth(3.9, 4.2, y)
      return SHELL.map((v, k) => v + (COAL[k] - v) * Math.max(inner, rear * (z < 0.9 ? 1 : 0)))
    },
  })
  // The touch pad with light on both sides, two sticks, cross and buttons.
  kit.at([0, 2.45, 1.72], UP, () => {
    kit.prism(
      'Renk',
      [
        [-3.1, 1.6],
        [-2.7, -1.5],
        [2.7, -1.5],
        [3.1, 1.6],
      ],
      [0, 0.34],
      SHELL,
      { gloss: 0.04, backs: false },
    )
    for (const s of [-1, 1])
      glowing(
        kit,
        [
          [s * 3.3, 1.6, 0.3],
          [s * 2.88, -1.5, 0.3],
        ],
        0.2,
        () => LIGHT,
      )
  })
  for (const s of [-1, 1]) {
    kit.at([s * 2.55, -0.75, 1.55], UP, () =>
      kit.lathe(
        'Renk',
        [
          [1.35, 0],
          [1.3, 0.3],
          [0.6, 0.35],
          [0.55, 0.9],
          [0.98, 1.15],
          [1.02, 1.4],
          [0.86, 1.5],
          [0.55, 1.3],
          [0, 1.28],
        ],
        (a) => (a < 2 ? GREY : a > 4 && a < 7 ? [22, 22, 25] : [7, 7, 8]),
        { around: 22, gloss: 0.05 },
      ),
    )
    // Shoulder buttons and triggers.
    kit.box('Renk', [s * 5.1 - 1.4, s * 5.1 + 1.4], [4.3, 5.3], [-0.2, 1], COAL, {
      ...slim,
      soft: 0.35,
    })
    kit.box('Renk', [s * 5.1 - 1.4, s * 5.1 + 1.4], [4, 5.9], [-1.9, -0.4], COAL, {
      ...slim,
      soft: 0.5,
    })
  }
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2,
      [x, y] = [Math.cos(a), Math.sin(a)]
    kit.at([5.2 + x * 0.98, 2.4 + y * 0.98, 1.76], UP, () => {
      kit.prism('Renk', circle(0.5, 14), [0, 0.32], WHITE, { gloss: 0.06, backs: false })
      kit.at([0, 0, 0.34], UP, () => sign(kit, [1, 0, 3, 2][k], [0, 0], 0.24, 0.07, GREY))
    })
    kit.box(
      'Renk',
      [-5.2 + x * 0.78 - 0.4, -5.2 + x * 0.78 + 0.4],
      [2.4 + y * 0.78 - 0.4, 2.4 + y * 0.78 + 0.4],
      [1.6, 2.06],
      WHITE,
      { ...slim, soft: 0.12 },
    )
  }
}
// Two of them upright in a dock that charges them.
function dock(kit) {
  loft(kit, 'Renk', [16, 5.2], [0, 2.2], SHELL, { r: 2.4, e: 0.5 })
  loft(kit, 'Renk', [15, 4.2], [2.2, 3], GLOSS, { r: 2, e: 0.3, gloss: 0.08, solid: false })
  kit.box('Renk', [-15, 15], [-3.8, -2.6], [3, 8], GLOSS, { ...slim, soft: 0.4 })
  const a = 0.24
  for (const s of [-1, 1])
    kit.at(
      [s * 7.9, -0.2, 9.8],
      [
        [1, 0, 0],
        [0, -Math.sin(a), Math.cos(a)],
        [0, Math.cos(a), Math.sin(a)],
      ],
      () => pad(kit),
    )
  kit.at([0, 5.25, 1.1], OUT, () => {
    for (const s of [-1, 1]) flat(kit, [s * 7.9 - 1.6, s * 7.9 + 1.6], [-0.16, 0.16], LIGHT)
  })
}
// A headset that hangs over a bar; the bar runs along y at 0.
function headset(kit) {
  const arch = Array.from({ length: 21 }, (_, k) => {
    const a = -0.42 + (k / 20) * (Math.PI + 0.84)
    return [7.4 * Math.cos(a) * (1 + 0.06 * Math.sin(a)), 0, -8.4 + 8.9 * Math.sin(a)]
  })
  kit.tube('Renk', arch, 1.3, SHELL, { around: 9, flat: 0.34, gloss: 0.04 })
  kit.tube(
    'Yün',
    arch.slice(5, 16).map(([x, y, z]) => [x * 0.93, y, z - 0.9]),
    1.4,
    [9, 9, 10],
    { around: 8, flat: 0.4 },
  )
  for (const s of [-1, 1])
    kit.at(
      [s * 6.6, 0, -13.4],
      [
        [0, s, 0],
        [0, 0, 1],
        [s, 0, 0],
      ],
      () => {
        kit.lathe(
          'Renk',
          [
            [0, -1.5],
            [3.1, -1.6],
            [4.2, -1.1],
            [4.4, -0.2],
            [4.1, 0.5],
            [4.1, 0.5],
            [4.2, 1.2],
            [3.6, 2.1],
            [2.2, 2.5],
            [0, 2.6],
          ],
          (a) => (a < 5 ? [9, 9, 10] : SHELL),
          { around: 26, gloss: 0.04 },
        )
        glowing(
          kit,
          circle(2.6, 24)
            .concat([[2.6, 0]])
            .map(([x, y]) => [x, y, 2.52]),
          0.22,
          () => LIGHT,
        )
      },
    )
}
// Games in their blue boxes, `x` from 0 on.
const TITLES = ['GECE', 'YARIS', 'DAG', 'UZAY', 'RALLI', 'ZIRVE', 'KAR', 'ORMAN', 'DERIN', 'ROTA'],
  BACKS = [
    paint(30, 60, 130),
    paint(180, 40, 50),
    paint(20, 24, 34),
    paint(210, 150, 40),
    paint(40, 120, 110),
    paint(120, 60, 160),
  ]
function games(kit, count) {
  for (let k = 0; k < count; k++) {
    const x = k * 1.56,
      tint = BACKS[(k * 5) % BACKS.length]
    kit.box('Renk', [x, x + 1.46], [-13.4, 0], [0, 17], paint(34, 84, 190), slim)
    kit.at(
      [x + 0.73, 0.02, 8.5],
      [
        [0, 0, -1],
        [1, 0, 0],
        [0, 1, 0],
      ],
      () => {
        flat(kit, [-6.2, 7.6], [-0.62, 0.62], tint, 0.02)
        type(kit, TITLES[k % TITLES.length], [-3.4, 0.46], 0.13, WHITE, 0.05)
        flat(kit, [-8, -6.6], [-0.62, 0.62], WHITE, 0.02)
      },
    )
  }
}

// The stand: three shelves of walnut in a black frame, with the four signs in light at its back.
export const STAND = { half: [20, 16], top: 61 }
export function stand(kit, lamps, [x, y], turn) {
  const [w, d] = STAND.half,
    { top } = STAND
  kit.turn([x, y, 0], turn, () => {
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        kit.box(
          'Renk',
          [a * (w - 0.8) - 0.8, a * (w - 0.8) + 0.8],
          [b * (d - 0.8) - 0.8, b * (d - 0.8) + 0.8],
          [0, b < 0 ? 98 : top - 2],
          [6, 6, 7],
          { ...slim, soft: 0.2, cell: 24 },
        )
    kit.box('Renk', [-w + 1.6, w - 1.6], [-d, -d + 1.6], [96.4, 98], [6, 6, 7], slim)
    for (const z of [9, 36, top]) {
      loft(kit, 'Meşe', [w + 0.4, d + 0.4], [z - 2.4, z], WALNUT, { r: 1.2, e: 0.3, gloss: 0.012 })
      // A line of light under the front edge.
      glowing(
        kit,
        [
          [-w + 2, d - 1.2, z - 2.45],
          [w - 2, d - 1.2, z - 2.45],
        ],
        0.8,
        () => LIGHT,
        [0, 0, -1],
        4,
      )
      lamps.push({ at: kit.place([0, d - 3, z - 5]), tone: tone(LIGHT), power: 0.035 })
    }
    // The board behind the console: dark glass and the signs.
    kit.box('Renk', [-w + 1.6, w - 1.6], [-d + 0.3, -d + 1.1], [top, 96.4], [4, 4, 5.4], {
      cell: 12,
      gloss: 0.03,
      shade: false,
    })
    kit.at([0, -d + 1.2, 0], OUT, () => {
      for (let k = 0; k < 4; k++)
        sign(kit, k, [k < 2 ? -13 : 13, k % 2 ? top + 11 : top + 25], 3, 0.6, SIGNS[k])
    })
    for (let k = 0; k < 4; k++)
      lamps.push({
        at: kit.place([k < 2 ? -13 : 13, -d + 5, k % 2 ? top + 11 : top + 25]),
        tone: tone(SIGNS[k]),
        power: 0.01,
      })
    // Turned a little, so its white wings are seen from the seats.
    kit.turn([0, 0.6, top], 32, () => console5(kit, lamps))
    kit.at([0, 2, 36], UP, () => dock(kit))
    kit.at([-17, 11, 9], UP, () => games(kit, 10))
    // The headset hangs from a hook beside the games.
    kit.rod('Renk', [9.6, -6, 33.4], [9.6, 8, 33.4], 0.7, COAL, { around: 8, gloss: 0.06 })
    kit.at([9.6, 2, 33], UP, () => headset(kit))
  })
}
