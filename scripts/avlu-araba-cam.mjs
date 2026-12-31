// The windows of the car: the screens, the side windows in their black frame, the glass roof, the
// joint below the windscreen and the wipers. See avlu-araba.mjs.
import { paint } from './avlu-sekil.mjs'
import { rounded } from './avlu-kati.mjs'
import { GLASS, PIANO, SATIN, TINTED, band, join, outline, path, show } from './avlu-araba-sekil.mjs'
import { above, cabin, hull, net, sides } from './avlu-araba-govde.mjs'

const BLACK = [2.5, 2.5, 3],
  LINING = paint(74, 73, 72)
// The black frame around the side windows, seen from the side.
const frame = [
    ...path(
      [
        [141, 94.6],
        [150, 102.4],
        [165, 111.6],
        [184, 121],
        [206, 127.6],
        [230, 130.6],
        [256, 130.8],
        [282, 128.4],
        [306, 123.8],
        [328, 117.4],
        [346, 110.4],
        [356, 105.6],
      ],
      3,
    ),
    ...path(
      [
        [358.6, 103.6],
        [357.4, 101.9],
        [353, 101.4],
      ],
      1,
    ),
    ...path(
      [
        [348, 101.2],
        [300, 99.3],
        [245, 97.2],
        [190, 95.2],
        [146, 93.6],
      ],
      6,
    ),
  ],
  dlo = outline(frame),
  beside = (f) => (p, n) => (p[1] > 40 && p[2] > 88 && n[1] > 0.4 ? f(p[0], p[2]) : 99)
// A pane between two leaning pillars, inside the frame.
const pane = (a, b) => (u, z) =>
  join(
    join(dlo(u, z) + 1.7, a[0] + ((z - 97) * a[1]) / 34 - u, 1.6),
    u - b[0] - ((z - 97) * b[1]) / 34,
    1.6,
  )
const PANES = [
  pane([157, 14], [240.4, 4.6]),
  pane([249.6, 4.6], [318.4, -2]),
  pane([321.2, -2], [400, 0]),
]
// The screens keep a steady distance to the pillars. `d` makes them smaller.
const screen = (d, low) => (p) =>
    p[0] > 225 || p[2] < 90
      ? 99
      : join(
          join(1.1 * sides(...p) + 3.5 + d, 2 * (p[2] - 135.4 + 0.0009 * p[1] ** 2) + d, 7),
          2 * (low - hull(...p)),
          4,
        ),
  window = (d) => (p) =>
    p[0] < 300 || p[2] < 100
      ? 99
      : join(
          join(1.1 * sides(...p) + 7 + d, 322 + d + 0.0016 * p[1] ** 2 - p[0], 9),
          p[0] - 399 + d + 0.0042 * p[1] ** 2,
          16,
        ),
  hatch = outline(
    rounded(
      [
        [209, -60],
        [209, 34],
        [212, 43.4, 7],
        [264, 43.4, 7],
        [270, 34],
        [270, -60],
      ],
      4,
      6,
    ),
  )
export const roofGlass = (p) => (p[2] > 130 ? hatch(p[0], p[1]) : 99)

export function cutWindows(skin) {
  skin.region(beside(dlo), 'cerceve', ['boya'])
  PANES.forEach((f, k) => skin.region(beside(f), 'cam' + k, ['cerceve']))
  skin.region(screen(0, 0.4), 'on-cerceve', ['boya'])
  skin.region(screen(1.8, 2.2), 'on-cam', ['on-cerceve'])
  // The scuttle between the bonnet and the glass.
  skin.region(
    (p) =>
      p[0] > 100 && p[0] < 150 && p[2] > 88
        ? join(2 * cabin(...p) - 2.6, join(p[1] - 71, p[0] - 141, 4), 3)
        : 99,
    'gider',
    ['boya'],
  )
  skin.region(window(0), 'arka-cerceve', ['boya'])
  skin.region(window(2.4), 'arka-cam', ['arka-cerceve'])
  skin.region(roofGlass, 'tavan-cam', ['boya'])
}

// Where light gets into the car.
export const open = (p, n) => Math.min(beside(dlo)(p, n) + 3, screen(2, 2)(p), window(3)(p)) < 0

export function drawWindows(kit, skin) {
  const clear = { material: 'Cam', gloss: GLASS, lift: -0.25 },
    dark = { material: 'Cam', gloss: TINTED, lift: -0.25 },
    TINT = [5, 7, 8]
  show(kit, skin, skin.take('cam0'), TINT, clear)
  show(kit, skin, skin.take('cam1'), TINT, dark)
  show(kit, skin, skin.take('cam2'), TINT, dark)
  show(kit, skin, skin.take('on-cam'), TINT, clear)
  show(kit, skin, skin.take('arka-cam'), TINT, dark)
  show(kit, skin, skin.take('cerceve'), BLACK, { gloss: PIANO })
  show(kit, skin, skin.take('on-cerceve'), BLACK, { gloss: PIANO, lift: -0.2 })
  show(kit, skin, skin.take('arka-cerceve'), BLACK, { gloss: PIANO, lift: -0.2 })
  show(kit, skin, skin.take('tavan-cam'), [3, 3.5, 4], { gloss: PIANO, lift: -0.15 })
  show(kit, skin, skin.take('gider'), [5, 5, 6], { gloss: SATIN, lift: -1.1 })
  // Inside, the roof and the pillars are lined.
  const liner = net(11)
  PANES.forEach((f) => liner.region(beside(f), 'bos'))
  liner.region(screen(1.8, 2.2), 'bos')
  liner.region(window(2.4), 'bos')
  liner.cut((p) => (cabin(...p) > 0.3 ? 9 : 97.5 - p[2]), 'astar', ['boya'])
  show(kit, liner, liner.take('astar'), LINING, { move: (p, n) => p.map((v, k) => v - 2.2 * n[k]) })
  // The thin wires of the rear window heater.
  const heated = window(5)
  for (let u = 334; u < 396; u += 4.4) {
    const row = []
    for (let y = 0; y <= 56; y += 4) {
      const q = above(u, y, -0.45)
      if (heated(q.p) < 0) row.push(q)
    }
    if (row.length > 2)
      band(
        kit,
        [
          ...row
            .slice(1)
            .reverse()
            .map(({ p, n }) => ({ p: [p[0], -p[1], p[2]], n: [n[0], -n[1], n[2]] })),
          ...row,
        ],
        0.16,
        paint(96, 66, 44),
        0,
        0,
      )
  }
  // Wipers lie flat at the foot of the windscreen, both turned the same way.
  for (const [a, b] of [
    [
      [124, 60],
      [125, -4],
    ],
    [
      [119.5, 6],
      [127, -58],
    ],
  ]) {
    const at = (k, lift) => {
      const u = a[0] + (b[0] - a[0]) * k,
        y = a[1] + (b[1] - a[1]) * k,
        { p, n } = above(u, Math.abs(y), lift)
      return [p[0], y, p[2], n]
    }
    const steps = Array.from({ length: 13 }, (_, k) => k / 12)
    kit.tube(
      'Renk',
      steps.map((k) => at(k, 1.1).slice(0, 3)),
      (k) => 0.35 + 0.35 * Math.sin((Math.PI * (k + 1)) / 14),
      BLACK,
      { around: 6, gloss: SATIN, flat: 0.8 },
    )
    kit.tube(
      'Renk',
      [at(0, -0.6), at(0.12, 2), at(0.3, 2.5), at(0.52, 1.6)].map((p) => p.slice(0, 3)),
      (k) => [1.3, 1, 0.75, 0.5][k],
      [5, 5, 6],
      { around: 8, gloss: SATIN, flat: 0.7 },
    )
  }
}
