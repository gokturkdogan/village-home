// The landing at the head of the attic stairs: a clear floor between the two doors, a seat from
// wall to wall below the slope, a slim shelf on the wall. Picture and plants come from the old one.
// Sizes are plan centimetres, z counts from the floor.
import { FLOOR, LANDING } from './ev-cati-olcu.mjs'
import { rug, seat, wash, wood } from './ev-cati-esya.mjs'
import { MATT, SHINE, UP, facingWall, print } from './ev-ebeveyn-ortak.mjs'
import { books, candle, pile, put, reeds, slats, take, vase } from './ev-esya.mjs'
import { WARM } from './ev-isik.mjs'
import { block } from './ev-wc.mjs'

const [X0, X1] = LANDING.x,
  OAK = [142, 88, 46],
  WALNUT = [92, 52, 27],
  warm = () => SHINE,
  slim = { shade: false, gloss: 0.05 }

// A black cylinder on the wall that shines up and down, as beside the stairs.
function sconce(kit, lamps, side, at) {
  facingWall(kit, side, at, () => {
    kit.box('Renk', [-2.6, 2.6], [0, 3], [160, 168], MATT, slim)
    kit.rod('Renk', [0, 7, 154], [0, 7, 176], 4, MATT, { around: 24, gloss: 0.06 })
    for (const [z, way] of [
      [153.9, -1],
      [176.1, 1],
    ]) {
      kit.at([0, 7, z], UP, () =>
        kit.lathe(
          'Renk',
          [
            [3.2, 0],
            [0, 0],
          ],
          [255, 240, 208],
          { around: 20, gloss: -1 },
        ),
      )
      lamps.push({
        at: kit.place([0, 7, z + way * 3]),
        tone: WARM,
        power: 0.22,
        dir: [0, 0, way],
        beam: 2,
      })
    }
  })
}
// A shelf that hangs on the wall beside the study, with light below it and three prints above.
function shelf(kit, lamps) {
  facingWall(kit, 'west', [X0, 392], () => {
    const [w, d] = [176, 27]
    wood(kit, [0, w], [0, d], [84, 87], WALNUT)
    kit.box('Renk', [1, w - 1], [0, d - 2], [66, 84], MATT, { cell: 30, shade: false })
    block(kit, [0, w], [0, d], [66, 87])
    for (let k = 0; k < 3; k++) {
      const x = [1.4 + k * 58, 58.8 + k * 58]
      wood(kit, x, [d - 2, d - 0.4], [66.4, 83.6], WALNUT, { offset: [k * 0.3, k * 0.17] })
    }
    kit.box('Renk', [4, w - 4], [8, 9.4], [65.4, 66], SHINE, { shade: false, gloss: -1 })
    wash(kit, lamps, [0, 9, 62], [w, 9, 62], 5, 0.055, warm)
    for (const [k, x] of [46, 92, 138].entries())
      print(kit, [x, 142], [18, 25], ({ flat, arc }) => {
        const tones = [
          [
            [96, 44, 26],
            [38, 50, 44],
          ],
          [
            [150, 108, 60],
            [42, 58, 76],
          ],
          [
            [60, 74, 52],
            [112, 66, 36],
          ],
        ][k]
        flat(arc(8, 0, 2 * Math.PI, [k * 3 - 3, 8]).slice(0, -1), tones[0])
        for (const [n, rise] of [
          [0, 10],
          [1, 5],
        ])
          flat(
            [
              [-16.6, -23.4],
              ...Array.from({ length: 13 }, (_, q) => [
                -16.6 + (q * 33.2) / 12,
                -15 + rise - n * 4 + rise * Math.sin(q * 0.55 + k * 1.4 + n * 2),
              ]),
              [16.6, -23.4],
            ],
            tones[1].map((v) => v * (n ? 1 : 1.7)),
          )
      })
    kit.at([20, 13, 87], UP, () => {
      vase(kit, 7.4, 25, [148, 130, 106])
      reeds(kit, 9, 62, [120, 86, 46], 6)
    })
    kit.at([70, 13, 87], UP, () => {
      const z = pile(kit, 3, 8)
      kit.at([0, 0, z], UP, () => candle(kit))
    })
    lamps.push({ at: kit.place([70, 13, 112]), tone: [1, 0.62, 0.26], power: 0.03 })
    kit.at(
      [118, 22, 87],
      [
        [1, 0, 0],
        [0, -1, 0],
        [0, 0, 1],
      ],
      () => books(kit, 40, 24, 17, 31),
    )
    // A small lamp with a linen shade.
    kit.at([164, 13, 87], UP, () => {
      vase(kit, 5.4, 13, [60, 66, 60])
      kit.rod('Renk', [0, 0, 11], [0, 0, 22], 0.5, MATT)
      kit.lathe(
        'Renk',
        [
          [9.6, 17],
          [7, 33],
        ],
        (a) =>
          [
            [255, 226, 170],
            [250, 206, 140],
          ][a],
        { around: 28, gloss: -1 },
      )
    })
    lamps.push({ at: kit.place([164, 14, 112]), tone: WARM, power: 0.2 })
  })
}
export function furnish(kit, cloth, lamps, made, old) {
  const long = X1 - X0,
    back = [X0, LANDING.y[0]]
  facingWall(cloth, 'rear', back, () =>
    facingWall(kit, 'rear', back, () => {
      seat(kit, cloth, lamps, {
        long,
        deep: 72,
        front: OAK,
        body: [104, 62, 32],
        cover: [150, 136, 114],
        pillows: [
          [28, [74, 88, 66], 14, 5],
          [64, [168, 152, 128], 15, -6],
          [192, [150, 132, 106], 17, 6],
          [227, [136, 70, 40], 16, -6],
        ],
        glow: warm,
        book: [130, -14],
      })
      // A line of light behind the pillows, right below the slope.
      kit.box('Renk', [1, long - 1], [0.3, 1.6], [104.6, 106], SHINE, { shade: false, gloss: -1 })
      wash(kit, lamps, [0, 9, 98], [long, 9, 98], 6, 0.07, warm)
    }),
  )
  shelf(kit, lamps)
  // Opposite the shelf the old picture of the mountains, on slats with light at both ends.
  facingWall(kit, 'east', [X1, 196], () => {
    slats(kit, [0, 180], 0.9, [5, 215], { tint: OAK })
    for (const x of [-1.4, 181.4]) {
      kit.box('Renk', [x - 0.6, x + 0.6], [0.2, 1.2], [5, 215], SHINE, { shade: false, gloss: -1 })
      wash(kit, lamps, [x, 6, 10], [x, 6, 210], 4, 0.05, warm)
    }
  })
  const { study } = old,
    picture = take(study, [430, 545, 10, 24, 640, 860], [488, 14.5, 750], (m) => m === 'Sıva')
  put(made, picture, [X1 - 2.6, 286, FLOOR + 140], { turn: 90, size: 1.15 })
  put(
    made,
    take(
      study,
      [440, 580, 10, 110, 600, 850],
      [510, 60, FLOOR],
      (m, { mid, low }) => m === 'Sıva' || (mid[1] < 24 && low[2] > 640),
    ),
    [566, 580, FLOOR],
    // Its leaves stay clear of the way into the cinema.
    { turn: 200, size: 0.86 },
  )
  for (const [side, y] of [
    ['west', 574],
    ['east', 566],
  ])
    sconce(kit, lamps, side, [side === 'west' ? X0 : X1, side === 'west' ? y : y - 12])
  rug(cloth, [412, 532], [150, 410], [146, 130, 106], [70, 82, 62], 5)
}
