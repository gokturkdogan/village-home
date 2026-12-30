// The sound of the cinema, seven channels around the seats, two for the bass and four overhead:
// towers beside the screen, one speaker below it, two at the sides, two behind and round ones in the
// ceiling. None stands before the screen. Each looks along its own y. Sizes are centimetres.
import { paint } from './avlu-sekil.mjs'
import { circle } from './avlu-kati.mjs'
import { MATT, OUT, UP, plateOf } from './ev-ebeveyn-ortak.mjs'
import { COAL, SILVER, slim } from './ev-calisma-masa.mjs'
import { flat } from './ev-yazi.mjs'
import { driver, loft } from './ev-sinema-sekil.mjs'

const COPPER = paint(204, 116, 62),
  BODY = [70, 38, 19],
  FACE = [8, 8, 9.4],
  LAMP = paint(120, 200, 255)

// The black board in front of a cabinet with its cones: [radius, x, z].
function front(kit, [w, h], y, z, cones, { r = 2, tweeters = [] } = {}) {
  kit.at([0, y, z], OUT, () => {
    kit.prism('Renk', plateOf(w, h, r, 5), [0, 1.8], FACE, {
      gloss: 0.035,
      backs: false,
      holes: [...cones, ...tweeters].map(([q, a, b]) => circle(q, 32, [a, b])),
    })
    for (const [q, a, b, plug] of cones)
      driver(kit, q, [a, b], { cone: COPPER, plug: plug && SILVER, cap: plug ? 0.24 : 0.32 })
    // A silk dome in the mouth of a small horn.
    for (const [q, a, b] of tweeters)
      kit.at([a, b, 0], UP, () => {
        kit.lathe(
          'Renk',
          [
            [q * 1.14, 1.8],
            [q * 1.14, 2.1],
            [q, 2],
            [q * 0.62, 0.7],
            [q * 0.42, 0.3],
          ],
          (n) => (n < 3 ? SILVER : [12, 12, 14]),
          { around: 32, gloss: 0.06 },
        )
        kit.lathe(
          'Renk',
          [
            [q * 0.42, 0.3],
            [q * 0.36, 0.9],
            [q * 0.2, 1.25],
            [0, 1.35],
          ],
          COPPER,
          { around: 20, gloss: 0.1 },
        )
      })
  })
}
const cabinet = (kit, half, z, options) =>
  loft(kit, 'Meşe', half, z, BODY, { r: 2.6, e: 0.7, gloss: 0.012, cell: 14, ...options })

// Beside the screen: three woofers, one for the voices and the dome on top, on spikes.
export function tower(kit, [x, y], turn = 0) {
  kit.turn([x, y, 0], turn, () => {
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        kit.rod('Renk', [a * 11.4, b * 14.4, 2.6], [a * 11.4, b * 14.4, 0], 0.9, SILVER, {
          around: 10,
          gloss: 0.12,
          end: 0.15,
        })
        kit.rod('Renk', [a * 11.4, b * 14.4, 4.2], [a * 11.4, b * 14.4, 5.2], 1.1, SILVER, {
          around: 12,
          gloss: 0.12,
        })
      }
    loft(kit, 'Renk', [13, 16.2], [2.4, 4.4], [6, 6, 6.8], { r: 3, e: 0.4, gloss: 0.06 })
    cabinet(kit, [10.6, 14], [4.4, 108], { foot: 0 })
    front(
      kit,
      [9.8, 50.4],
      14,
      56,
      [
        [7.9, 0, -38],
        [7.9, 0, -19.6],
        [7.9, 0, -1.2],
        [6.1, 0, 21, true],
      ],
      { tweeters: [[4.4, 0, 38]] },
    )
    // Its name plate.
    kit.at([0, 15.8, 9.6], OUT, () => flat(kit, [-2, 2], [-0.35, 0.35], SILVER, 0.05))
  })
}
// Below the screen, for the voices.
export function centre(kit) {
  for (const s of [-1, 1])
    kit.box('Renk', [s * 20 - 3, s * 20 + 3], [-9, 9], [0, 1.2], MATT, { shade: false })
  cabinet(kit, [28.6, 11.5], [1.2, 17.6], { r: 2 })
  front(
    kit,
    [27.8, 7.6],
    11.5,
    9.4,
    [
      [6.4, -20.4, 0],
      [6.4, 20.4, 0],
      [4.6, -7.4, 0, true],
    ],
    { r: 1.6, tweeters: [[3.4, 6, 0]] },
  )
}
// A small one for sides and back.
function small(kit, z) {
  cabinet(kit, [8.6, 7.4], [z, z + 27], { r: 2.2 })
  front(kit, [7.9, 12.8], 7.4, z + 13.5, [[5.9, 0, -5.4]], { r: 1.8, tweeters: [[3.3, 0, 7.2]] })
}
// On a wall, with its arm. `y` 0 is the wall.
export function hung(kit, z, turn = 0) {
  kit.box('Renk', [-3.4, 3.4], [0, 0.8], [z + 7, z + 20], MATT, slim)
  kit.rod('Renk', [0, 0.8, z + 13.5], [0, 3, z + 13.5], 1.3, COAL, { around: 10, gloss: 0.06 })
  kit.turn([0, 9.6, 0], turn, () => small(kit, z))
}
// On a slim stand with its cable down the post.
export function stood(kit, [x, y], turn, z = 84) {
  kit.turn([x, y, 0], turn, () => {
    loft(kit, 'Renk', [12, 11], [0, 1.6], [6, 6, 6.8], { r: 3, e: 0.4, gloss: 0.06 })
    kit.rod('Renk', [0, -2, 1.6], [0, -2, z - 0.8], 1.7, [9, 9, 10], { around: 14, gloss: 0.07 })
    kit.tube(
      'Renk',
      [
        [0, -4, z + 4],
        [0.3, -5, z - 8],
        [0, -4, z * 0.6],
        [0.2, -4, 6],
        [1.6, -8, 0.7],
        [5, -17, 0.4],
      ],
      0.3,
      [4, 4, 4.4],
      { around: 5 },
    )
    loft(kit, 'Renk', [7, 6.4], [z - 0.8, z], [6, 6, 6.8], { r: 1, e: 0.2, solid: false })
    small(kit, z)
  })
}
// The bass: a cube with one large cone.
export function bass(kit, [x, y], turn) {
  kit.turn([x, y, 0], turn, () => {
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        kit.rod('Renk', [a * 15, b * 14, 2.4], [a * 15, b * 14, 0], 2, [5, 5, 6], {
          around: 14,
          gloss: 0.05,
        })
    cabinet(kit, [19.6, 18.4], [2.4, 43], { r: 3, e: 1.2 })
    front(kit, [18.6, 19], 18.4, 22.7, [[15.4, 0, 0]], { r: 3 })
    kit.at([0, 20.25, 5.6], OUT, () => flat(kit, [-0.4, 0.4], [-0.25, 0.25], LAMP))
  })
}
// A round grille in the ceiling at height z, seen from below.
export function overhead(kit, [x, y], z) {
  kit.at(
    [x, y, z],
    [
      [1, 0, 0],
      [0, -1, 0],
      [0, 0, -1],
    ],
    () => {
      kit.lathe(
        'Renk',
        [
          [11.4, 0],
          [11.2, 0.5],
          [10.4, 0.6],
          [10.2, 0.3],
          [10.2, 0.3],
          [5, 0.3],
          [0, 0.3],
        ],
        (a) => (a < 4 ? paint(74, 72, 84) : paint(30, 29, 36)),
        { around: 40, gloss: 0.05 },
      )
      // The holes of its sheet, in rings.
      for (let a = 1; a < 9; a++)
        for (let b = 0; b < a * 6; b++) {
          const q = (b / (a * 6)) * 2 * Math.PI
          kit.face(
            'Renk',
            circle(0.32, 4, [a * 1.16 * Math.cos(q), a * 1.16 * Math.sin(q)]).map((p) => [...p, 0.36]),
            [0, 0, 1],
            [1.2, 1.2, 1.6],
          )
        }
    },
  )
}
