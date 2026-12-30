// The cinema right of the stairs. Screen, projector, bean bags, posters and lamps are the old ones,
// a little smaller and closer together below the new slopes. New are the tall speakers, the carpet
// and the light behind the screen. Sizes are plan centimetres.
import { paint } from './avlu-sekil.mjs'
import { CINEMA, FLOOR } from './ev-cati-olcu.mjs'
import { wash } from './ev-cati-esya.mjs'
import { tall } from './ev-calisma.mjs'
import { PINK, VIOLET, tone } from './ev-calisma-masa.mjs'
import { facingWall } from './ev-ebeveyn-ortak.mjs'
import { put, take } from './ev-esya.mjs'

const BLUE = paint(60, 160, 255),
  [X0, X1] = CINEMA.x,
  [Y0, Y1] = CINEMA.y,
  // The middle of the screen. Right of it the roof comes down.
  MID = 768,
  SIZE = 0.8

export function furnish(kit, cloth, lamps, made, { cinema: old }) {
  // What stays behind: a tall board beside the posters that had covered a seam of the old wall,
  // and the old lines of light, which did not close around the screen.
  const gone = (_, { low, high }) =>
      (high[0] < 640 && high[2] - low[2] > 160) ||
      (high[1] < 92 && high[2] - low[2] < 34 && low[0] < 690 && high[2] > 616),
    at = (box, from, to, options) => put(made, take(old, box, from, gone), to, options)
  // The screen with its frame and the picture on it, light all around: pink left, blue right.
  at([676, 1020, 74, 90, 612, 805], [848, 76, 612], [MID, Y0 + 0.6, FLOOR + 14], {
    size: [SIZE, 1, SIZE],
  })
  facingWall(kit, 'rear', [0, Y0], () => {
    const [w, z0, z1] = [138, 15, 168]
    for (const [way, tint] of [
      [-1, PINK],
      [1, BLUE],
    ]) {
      const x = (a, b) => [MID + way * a, MID + way * b].sort((p, q) => p - q),
        line = { gloss: -1, shade: false, cell: 400 }
      for (const z of [z0, z1]) kit.box('Renk', x(0, w), [2, 3.6], [z - 0.8, z + 0.8], tint, line)
      kit.box('Renk', x(w - 1.6, w), [2, 3.6], [z0, z1], tint, line)
      for (const [a, y, z, power] of [
        [w + 6, 12, 60, 0.16],
        [w + 6, 12, 120, 0.12],
        [40, 14, 176, 0.1],
        [100, 14, 176, 0.1],
        [100, 24, 8, 0.12],
        [50, 24, 8, 0.12],
        [95, 90, 40, 0.3],
        [80, 200, 70, 0.3],
      ])
        lamps.push({ at: kit.place([MID + way * a, y, z]), tone: tone(tint), power })
    }
  })
  for (const x of [X0 + 16, MID + 158]) tall(kit, [x, Y0 + 20], lamps)
  // Bean bags in two rows, the table with popcorn between them.
  for (const [mid, to, turn] of [
    [[679, 562], [672, 594], -8],
    [[848, 640], [782, 652], 0],
    [[1014, 562], [888, 566], 6],
  ])
    at(
      [mid[0] - 40, mid[0] + 40, mid[1] - 40, mid[1] + 40, 610, 700],
      [...mid, FLOOR],
      [...to, FLOOR],
      { turn, size: 0.88 },
    )
  at([800, 895, 420, 515, 611, 720], [847, 468, FLOOR], [782, 470, FLOOR], { size: 0.94 })
  // The projector hangs from the flat ceiling.
  at([808, 872, 548, 602, 830, 925], [840, 575, 920], [MID, 512, 926])
  at([611, 621, 280, 350, 680, 790], [612, 315, 612], [X0, 250, FLOOR], { bright: 1.1 })
  at([611, 621, 360, 428, 680, 790], [612, 394, 612], [X0, 332, FLOOR], { bright: 1.9 })
  for (const [from, y] of [
    [103, 382],
    [382, 572],
  ]) {
    at([612, 630, from - 12, from + 12, 770, 830], [612, from, 612], [X0, y, FLOOR])
    lamps.push({ at: [X0 + 12, y, FLOOR + 183], tone: [1, 0.74, 0.5], power: 0.1 })
  }
  // The sideboard stands in the dormer now, below its window.
  at([1036, 1090, 345, 586, 611, 710], [1086, 465.5, 612], [1040.4, 425, FLOOR], {
    size: [0.96, 0.78, 0.94],
  })
  wash(kit, lamps, [1000, 340, 8], [1000, 510, 8], 3, 0.05, () => VIOLET)
  cloth.box('Döşemelik', [X0 + 14, 936], [246, Y1 - 6], [0.05, 1.3], paint(74, 58, 92), {
    cell: 26,
    shade: false,
    skip: '-z',
    scale: 0.03,
  })
  cloth.box('Döşemelik', [X0 + 18, 932], [250, Y1 - 10], [1.3, 1.36], paint(88, 70, 108), {
    cell: 26,
    shade: false,
    skip: '-z',
    scale: 0.03,
  })
  // Light along the foot of both side walls.
  for (const [x, tint] of [
    [X0 + 1.6, PINK],
    [X1 - 1.6, VIOLET],
  ])
    for (const [a, b] of x < 700
      ? [
          [246, 424],
          [536, Y1 - 4],
        ]
      : [
          [Y0 + 50, 328],
          [522, Y1 - 4],
        ]) {
      kit.box('Renk', [x - 0.5, x + 0.5], [a, b], [5.2, 6.2], tint, {
        gloss: -1,
        shade: false,
        cell: 200,
      })
      const off = x < 700 ? 6 : -6
      wash(kit, lamps, [x + off, a, 9], [x + off, b, 9], Math.round((b - a) / 60), 0.045, () => tint)
    }
}
