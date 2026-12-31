// The garage: closed walls without windows, fluorescent lines let into the ceiling and the
// roller shutter. The workshop is in avlu-atolye.mjs, the wash corner in avlu-yikama.mjs, the
// car in avlu-araba.mjs. src/gates.ts raises and lowers the shutter.
import { OAK, paint } from './avlu-sekil.mjs'
import { Kit, circle, lerp, rounded } from './avlu-kati.mjs'
import { Light, bake } from './avlu-isik.mjs'
import { car, shell } from './avlu-araba.mjs'
import { COATS } from './avlu-araba-sekil.mjs'
import { workshop } from './avlu-atolye.mjs'
import { washing } from './avlu-yikama.mjs'

export const FLOOR = -44
// Inner faces of the walls, floor and ceiling.
export const ROOM = [
  [-597, 75, FLOOR],
  [-8, 838, 284],
]
// The opening between the oak posts, the line of the shutter and where its box starts.
export const SHUTTER = { from: -560, to: -202, line: 831, top: 203 }
// Origin of the curtain node.
export const HANG = [-381, 831, 0]
export const CAR = { x: -382, front: 711 }
const BEAM = 261.4, // just below the beams, so the runs lie in them
  LINES = [-512, -252, -112],
  RUN = [116, 784]
export const PLASTER = [222, 205, 184]
const FRAME = paint(44, 47, 51),
  SLAT = paint(84, 90, 97),
  BLACK = paint(24, 24, 26),
  ALU = paint(168, 172, 177)

// A wall face as a grid, with the plaster at its original scale. `tint` may be a function.
function sheet(kit, axis, at, way, [a0, a1], [z0, z1], tint, glow = 0) {
  const s = 0.00514,
    na = Math.ceil((a1 - a0) / 15),
    nz = Math.ceil((z1 - z0) / 15)
  kit.skin(
    'Sıva',
    Array.from({ length: nz + 1 }, (_, j) =>
      Array.from({ length: na + 1 }, (_, i) => {
        const a = a0 + ((a1 - a0) * i) / na,
          z = z0 + ((z1 - z0) * j) / nz
        return axis === 'x' ? [at, a, z] : [a, at, z]
      }),
    ),
    typeof tint === 'function' ? (_, __, p) => tint(p) : tint,
    {
      out: () => (axis === 'x' ? [way, 0, 0] : [0, way, 0]),
      gloss: glow,
      uv: (p) => [p[axis === 'x' ? 1 : 0] * s, -p[2] * s],
    },
  )
}
// `outside` gives the daylight colour the old wall had around a point.
function walls(kit, outside) {
  const [[x0, y0], [x1]] = ROOM
  sheet(kit, 'x', x0, 1, [y0, 846], [FLOOR, 287], PLASTER)
  sheet(kit, 'y', y0, 1, [-615, 0], [FLOOR, 287], PLASTER)
  sheet(kit, 'y', 844, -1, [-189, -26], [FLOOR, 240], PLASTER)
  sheet(kit, 'x', -615, -1, [53, 846], [FLOOR, 287], outside.left, -1)
  sheet(kit, 'y', 53, -1, [-615, 0], [FLOOR, 287], outside.rear, -1)
  sheet(kit, 'y', 855, 1, [-189, -26], [FLOOR, 240], outside.front, -1)
  // A dark skirting keeps splashes off the plaster.
  const skirt = paint(92, 94, 96)
  kit.box('Renk', [x0, x0 + 1.4], [y0, 838], [FLOOR, FLOOR + 11], skirt, {
    cell: 40,
    shade: false,
    skip: '-x-z',
  })
  kit.box('Renk', [x0, x1], [y0, y0 + 1.4], [FLOOR, FLOOR + 11], skirt, {
    cell: 40,
    shade: false,
    skip: '-y-z',
  })
  kit.box('Renk', [-189, -26], [842.6, 844], [FLOOR, FLOOR + 11], skirt, {
    cell: 40,
    shade: false,
    skip: '+y-z',
  })
}
// Oak runs between the beams carry a slim channel with fluorescent tubes behind a diffuser.
function lamps(kit) {
  for (const x of LINES) {
    const [from, to] = RUN
    for (const w of [-1, 1])
      kit.box('Meşe', w < 0 ? [x - 10, x - 3.6] : [x + 3.6, x + 10], RUN, [BEAM, 284], [215, 118, 52], {
        cell: 26,
        grain: 'y',
        shade: false,
        skip: '+z',
        offset: [x, 0],
      })
    for (const y of [from, to - 1])
      kit.box('Meşe', [x - 3.6, x + 3.6], [y, y + 1], [BEAM, 284], [215, 118, 52], {
        shade: false,
        grain: 'x',
      })
    for (const w of [-1, 1])
      kit.box(
        'Renk',
        w < 0 ? [x - 3.9, x - 2.9] : [x + 2.9, x + 3.9],
        [from + 1, to - 1],
        [BEAM - 0.7, BEAM + 3],
        ALU,
        { cell: 60, shade: false },
      )
    const count = 4,
      pitch = (to - from - 2) / count
    for (let k = 0; k < count; k++) {
      const a = from + 1 + k * pitch
      // The diffuser is brightest along the tube and fades a little toward its ends.
      const rows = [-2.9, -1.2, 0, 1.2, 2.9].map((d) =>
        [1.4, 10, 26, pitch / 2, pitch - 26, pitch - 10, pitch - 1.4].map((v) => [
          x + d,
          a + v,
          BEAM - 0.4 - 0.5 * (1 - (d / 2.9) ** 2),
        ]),
      )
      kit.skin(
        'Renk',
        rows,
        (i, j) =>
          lerp([255, 255, 252], [196, 214, 228], (0.55 * Math.abs(i - 2)) / 2 + (j % 6 ? 0 : 0.35)),
        { out: () => [0, 0, -1], gloss: -1 },
      )
      kit.box('Renk', [x - 2.9, x + 2.9], [a - 1.4, a + 1.4], [BEAM - 0.7, BEAM + 2], BLACK, {
        shade: false,
      })
    }
  }
}
// Rails, the box with the drum and the switches. The curtain itself is a node of its own.
function shutterFrame(kit) {
  const { from, to, line, top } = SHUTTER
  for (const [a, b] of [
    [from - 9, from + 3],
    [to - 3, to + 9],
  ]) {
    kit.box('Renk', [a, b], [line - 5, line - 3], [FLOOR, top], FRAME, { cell: 40, gloss: 0.06 })
    kit.box('Renk', [a, b], [line + 3, 838], [FLOOR, top], FRAME, { cell: 40, gloss: 0.06 })
    kit.box('Renk', a < from ? [a, a + 3] : [b - 3, b], [line - 3, line + 3], [FLOOR, top], FRAME, {
      cell: 40,
    })
  }
  // An eight-sided box, as rolled from one sheet.
  const side = [
    [838, top - 1],
    [838, 250],
    [806, 250],
    [793, 240],
    [793, 212],
    [803, top - 1],
  ]
  kit.at(
    [from - 14, 0, 0],
    [
      [0, 1, 0],
      [0, 0, 1],
      [1, 0, 0],
    ],
    () => {
      kit.prism('Renk', side, [0, 2], FRAME, { gloss: 0.08 })
      kit.prism('Renk', side, [to - from + 26, to - from + 28], FRAME, { gloss: 0.08 })
      for (let k = 0; k < 6; k++)
        kit.prism(
          'Renk',
          side.map(([y, z]) => [821 + (y - 821) * 0.985, 226 + (z - 226) * 0.97]),
          [2 + (k * (to - from + 24)) / 6, 2 + ((k + 1) * (to - from + 24)) / 6 - 0.4],
          SLAT,
          { gloss: 0.08, backs: false },
        )
    },
  )
  kit.solid(
    [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [
      i & 1 ? to + 14 : from - 14,
      i & 2 ? 838 : 793,
      i & 4 ? 250 : 203,
    ]),
    [
      [0, 1, 3],
      [0, 3, 2],
      [4, 5, 7],
      [4, 7, 6],
      [0, 1, 5],
      [0, 5, 4],
      [2, 3, 7],
      [2, 7, 6],
    ],
  )
  // Switch with up, stop and down, inside on the wall and outside on the post.
  const panel = (at, way) =>
    kit.at(
      at,
      [
        [way, 0, 0],
        [0, 0, 1],
        [0, way, 0],
      ],
      () => {
        kit.prism(
          'Renk',
          rounded(
            [
              [-5, -9],
              [5, -9],
              [5, 9],
              [-5, 9],
            ],
            1.2,
            3,
          ),
          [0, 2.4],
          paint(212, 214, 214),
          { gloss: 0.1 },
        )
        for (const [y, tint] of [
          [5, paint(64, 140, 84)],
          [0, paint(186, 44, 36)],
          [-5, paint(64, 140, 84)],
        ])
          kit.prism('Renk', circle(1.7, 14, [0, y]), [2.4, 3.3], tint, { gloss: 0.1 })
        for (const [y, w] of [
          [5, 1],
          [-5, -1],
        ])
          kit.prism(
            'Renk',
            [
              [-0.8, y - 0.5 * w],
              [0.8, y - 0.5 * w],
              [0, y + 0.8 * w],
            ],
            [3.3, 3.4],
            paint(240, 240, 240),
            { backs: false },
          )
      },
    )
  panel([-176, 844, 100], -1)
  kit.rod('Renk', [-176, 843, 109], [-176, 843, 232], 0.8, ALU, { around: 6 })
  kit.rod('Renk', [-176, 843, 232], [-190, 843, 232], 0.8, ALU, { around: 6 })
}
// The curtain, closed. Its slats bulge a little and its lower edge is a rail with a seal.
export function curtain(kit) {
  const { from, to, line } = SHUTTER,
    low = FLOOR + 9,
    pitch = 9.6,
    [x0, x1] = [from - 1.6, to + 1.6]
  // Height in the slat, depth and shade. The joint strips keep one shade each. A steep change
  // on a face seen edge-on would leave bright specks.
  const bands = [
    [
      [0, 0.5, 0.32],
      [0.05, 1.1, 0.32],
    ],
    [
      [0.05, 1.1, 0.66],
      [0.3, 1.75, 0.88],
      [0.62, 1.75, 1],
      [0.9, 1.2, 1.08],
    ],
    [
      [0.9, 1.2, 0.6],
      [1, 0.5, 0.6],
    ],
  ]
  for (let k = 0; k < 26; k++)
    for (const way of [-1, 1])
      for (const band of bands)
        kit.skin(
          'Renk',
          band.map(([h, d]) =>
            [x0, x0 + 40, x1 - 40, x1].map((x) => [x, line + way * d, low + (k + h) * pitch]),
          ),
          // Inside is a little darker than the day.
          (a) => SLAT.map((v) => v * (way > 0 ? 1.5 : 1.15) * band[a][2]),
          { out: () => [0, way, 0], gloss: -1 },
        )
  kit.box(
    'Renk',
    [x0, x1],
    [line - 2.2, line + 2.2],
    [FLOOR + 2.4, low],
    SLAT.map((v) => v * 1.3),
    { gloss: -1, cell: 400 },
  )
  kit.box('Renk', [x0, x1], [line - 1.6, line + 1.6], [FLOOR + 0.3, FLOOR + 2.4], BLACK, {
    gloss: -1,
    cell: 400,
  })
  const mid = (from + to) / 2
  for (const way of [-1, 1]) {
    kit.tube(
      'Renk',
      [
        [mid - 9, line + way * 1.8, low + 6],
        [mid - 8, line + way * 5, low + 6],
        [mid + 8, line + way * 5, low + 6],
        [mid + 9, line + way * 1.8, low + 6],
      ],
      0.9,
      ALU.map((v) => v * 0.8),
      { around: 6, gloss: -1 },
    )
  }
}

// Everything new in the garage. `outside` samples the old outer wall colours.
export function garage(outside) {
  const room = new Kit(),
    goods = new Kit(),
    auto = new Kit(),
    hull = new Kit(),
    shut = new Kit()
  walls(room, outside)
  lamps(room)
  shutterFrame(room)
  workshop(goods)
  washing(goods)
  auto.frame = hull.frame = [
    [0, -1, 0],
    [1, 0, 0],
    [0, 0, 1],
    [CAR.x, CAR.front, FLOOR],
  ]
  shell(hull)
  car(auto)
  shut.frame = [[1, 0, 0], [0, 1, 0], [0, 0, 1], HANG.map((v) => -v)]
  curtain(shut)
  const light = new Light({
    room: ROOM,
    lines: LINES.map((x) => [x, ...RUN, BEAM]),
    // Four boxes stand in for the wheels.
    solids: [...room.solids, ...goods.solids, ...hull.solids],
  })
  return {
    light,
    room: bake(room, light),
    goods: bake(goods, light),
    car: bake(auto, light, { coats: COATS }),
    shutter: bake(shut, light),
  }
}
// New light for surfaces of the original model that stay. Glow from the lines falls off over the
// boards beside them.
export function relight(light, p, n, tint) {
  return light.colour(tint, light.measure(p, n)).map((v) => Math.min(255, Math.round(v)))
}
export const KEPT = {
  ceiling: [232, 124, 52],
  beam: [176, 74, 26],
  post: OAK.map((v) => v * 1.25),
  floor: [150, 140, 128],
  stone: [112, 92, 74],
}
