// Small helpers all buildings of the village share: the four walls of a box, openings, flower pots,
// steps and the colours of old wood. Sizes are centimetres in the frame of each house.
import { paint } from './avlu-sekil.mjs'
import { CELLS } from './koy-doku.mjs'
import { dye, shade } from './koy-sekil.mjs'

export const CHESTNUT = paint(136, 88, 54),
  AGED = paint(120, 98, 78),
  HONEY = paint(176, 122, 72),
  // Stones from the brook, as walls and steps are laid of them.
  RUBBLE = paint(150, 144, 132)
const ROSE = paint(255, 170, 190)

export const four = (k, [l, r, b, f]) => ({
  front: k.side([l, f], [r, f], [0, 1]),
  back: k.side([r, b], [l, b], [0, -1]),
  left: k.side([l, b], [l, f], [-1, 0]),
  right: k.side([r, f], [r, b], [1, 0]),
})
export const hole = (mid, wide, low, high) => [mid - wide / 2, mid + wide / 2, low, low + high]
export const pot = (k, [u, v, w], tint = ROSE, size = 1) => {
  k.turn(
    'Renk',
    [u, v, w],
    [
      [9 * size, 0],
      [13 * size, 22 * size],
      [14.5 * size, 25 * size],
      [0, 22 * size],
    ],
    paint(168, 92, 62),
    { around: 8 },
  )
  k.tuft([u, v, w + 21 * size], 46 * size, 44 * size, CELLS.çiçek, tint, 3)
}
// Steps from the ground up to a floor, their foot away from the house.
export function steps(k, [u0, u1], foot, top, high) {
  const n = Math.max(1, Math.round(high / 17)),
    run = (top - foot) / n
  for (let s = 0; s < n; s++) {
    const [a, b] = [foot + run * s, top]
    k.box(
      'Kuru taş',
      [u0, u1],
      a < b ? [a, b] : [b, a],
      [(high * s) / n, (high * (s + 1)) / n],
      dye('Kuru taş', RUBBLE),
      { skip: 'e', grain: 'u' },
    )
  }
}
