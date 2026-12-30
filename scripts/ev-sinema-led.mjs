// The light of the cinema: pink on the left and blue on the right of the screen, violet in between
// and toward the seats, as one run along ceiling and floor. Stars in the flat ceiling, two lamps
// beside the door. Sizes are plan centimetres, z counts from the floor.
import { paint, random } from './avlu-sekil.mjs'
import { clamp, smooth } from './avlu-kati.mjs'
import { UP, facingWall } from './ev-ebeveyn-ortak.mjs'
import { COAL, PINK, VIOLET, glowing, tone } from './ev-calisma-masa.mjs'
import { CINEMA } from './ev-cati-olcu.mjs'
import { wash } from './ev-cati-esya.mjs'

const BLUE = paint(60, 160, 255),
  [X0, X1] = CINEMA.x,
  [Y0, Y1] = CINEMA.y,
  mix = (a, b, k) => a.map((v, n) => v + (b[n] - v) * k)
// Along the screen, -1 at its left and 1 at its right end.
export const glow = (k) =>
  k < 0 ? mix(VIOLET, PINK, smooth(0, 0.8, -k)) : mix(VIOLET, BLUE, smooth(0, 0.8, k))
// Anywhere in the room: the colours of the screen lose themselves toward the seats.
export const tint = ([x, y], middle = 774) =>
  mix(glow(clamp((x - middle) / 150, -1, 1)), VIOLET, smooth(Y0 + 60, Y1 - 120, y))

// A line of light over the skirting along a wall, from a to b.
export function skirting(kit, lamps, runs) {
  for (const [side, from, to] of runs) {
    const start = { west: [X0, to], east: [X1, from], front: [to, Y1] }[side]
    facingWall(kit, side, start, () => {
      const long = to - from,
        colour = (k) => tint(kit.place([k * long, 0, 0]))
      kit.box('Renk', [0, long], [0, 1.3], [5, 5.5], COAL, { shade: false })
      glowing(
        kit,
        [
          [0, 1.05, 5.9],
          [long, 1.05, 5.9],
        ],
        0.9,
        colour,
        [0, 1, 0],
        Math.ceil(long / 16),
      )
      wash(kit, lamps, [0, 6, 9.5], [long, 6, 9.5], Math.round(long / 17), 0.017, colour)
    })
  }
}
// Points of light in the ceiling at height z, some near each other as in the milky way.
export function stars(kit, [x0, x1], [y0, y1], z, free) {
  const r = random(77),
    white = [paint(255, 255, 255), paint(196, 214, 255), paint(255, 228, 200), paint(214, 190, 255)]
  for (let k = 0; k < 430; k++) {
    let [x, y] = [x0 + (x1 - x0) * r(), y0 + (y1 - y0) * r()]
    if (k % 3 === 0) {
      // A band from corner to corner.
      const q = r()
      x = x0 + (x1 - x0) * q + (r() + r() - 1) * 26
      y = y0 + (y1 - y0) * (1 - q) + (r() + r() - 1) * 26
    }
    if (x < x0 || x > x1 || y < y0 || y > y1 || free.some(([a, b, q]) => Math.hypot(x - a, y - b) < q))
      continue
    const big = r() ** 7,
      s = 0.16 + 0.42 * big,
      colour = white[Math.floor(r() * 4)].map((v) => v * (0.3 + 0.7 * Math.max(big, r() ** 2))),
      star = (w, h) =>
        kit.face(
          'Renk',
          [
            [x - w, y, z],
            [x, y - h, z],
            [x + w, y, z],
            [x, y + h, z],
          ],
          [0, 0, -1],
          colour,
          { gloss: -1 },
        )
    star(s, s)
    // The brightest ones have rays.
    if (big > 0.45) {
      star(s * 3.4, s * 0.24)
      star(s * 0.24, s * 3.4)
    }
  }
}
// A lamp on the left wall that shines up and down along it.
export function sconce(kit, lamps, y, z) {
  facingWall(kit, 'west', [X0, y], () => {
    kit.box('Renk', [-2.6, 2.6], [0, 1], [z - 6, z + 6], COAL, { shade: false, gloss: 0.05 })
    kit.box('Renk', [-1, 1], [0.8, 4], [z - 1, z + 1], COAL, { shade: false })
    kit.at([0, 8, z], UP, () => {
      for (const s of [-1, 1])
        kit.lathe(
          'Renk',
          [
            [4.4, s * 11],
            [4, s * 11],
            [3.8, s * 9.6],
            [0, s * 9.6],
          ],
          (a) => (a < 2 ? [120, 82, 46] : [255, 214, 150]),
          { around: 24, gloss: -1 },
        )
      kit.lathe(
        'Renk',
        [
          [4.4, -11],
          [4.4, 0],
          [4.4, 11],
        ],
        [9, 9, 10],
        { around: 28, gloss: 0.07 },
      )
    })
    for (const s of [-1, 1])
      lamps.push({
        at: kit.place([0, 8, z + s * 9]),
        tone: [1, 0.68, 0.42],
        power: 0.11,
        dir: kit.aim([0, 0, s]),
        beam: 1.4,
      })
  })
}
