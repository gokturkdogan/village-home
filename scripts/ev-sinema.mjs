// The cinema right of the stairs: where everything stands. The screen hangs on the garden side, two
// bean bags look at it, the sound comes from all around and the snack bar fills the dormer below its
// window. What stands here is drawn in the files beside this one, scripts/ev-sinema-*.mjs. Walls and
// ceiling are in scripts/ev-cati-kabuk.mjs. Sizes are plan centimetres.
import { paint } from './avlu-sekil.mjs'
import { CINEMA, FLAT, FLOOR } from './ev-cati-olcu.mjs'
import { facingWall, UP } from './ev-ebeveyn-ortak.mjs'
import { buffet } from './ev-sinema-bufe.mjs'
import { glow, sconce, skirting, stars } from './ev-sinema-led.mjs'
import { stand } from './ev-sinema-oyun.mjs'
import { AWAY, RISE, beam, projector, rack, screen } from './ev-sinema-perde.mjs'
import { beanBag, table } from './ev-sinema-puf.mjs'
import { bass, hung, overhead, stood, tower } from './ev-sinema-ses.mjs'

const [X0, X1] = CINEMA.x,
  [Y0, Y1] = CINEMA.y,
  HIGH = FLAT - FLOOR,
  // The middle of the screen. Right of it the roof comes down.
  MID = 774,
  // The projector and the round speakers in the flat part of the ceiling.
  BEAMER = [MID, 486, 246],
  ABOVE = [
    [648, 322],
    [764, 322],
    [648, 536],
    [764, 548],
  ]

export function furnish(kit, cloth, lamps) {
  facingWall(kit, 'rear', [MID, Y0], () => {
    screen(kit, lamps, glow)
    rack(kit, lamps, glow)
  })
  // Towers beside the screen, clear of the picture from every seat. The others go around the room.
  tower(kit, [MID - 144, Y0 + 18])
  tower(kit, [MID + 144, Y0 + 18])
  bass(kit, [X1 - 24, 288], 92)
  bass(kit, [X0 + 28, Y1 - 28], -142)
  facingWall(kit, 'west', [X0, 606], () => hung(kit, 104))
  stood(kit, [950, 582], 96, 84)
  for (const [x, turn] of [
    [664, 14],
    [886, -14],
  ])
    facingWall(kit, 'front', [x, Y1], () => hung(kit, 108, turn))
  for (const at of ABOVE) overhead(kit, at, HIGH)
  stand(kit, lamps, [956, 201], 10)

  // `y` of the projector points at the screen, like that of the bags.
  kit.turn(BEAMER, 180, () => {
    projector(kit, lamps, HIGH - BEAMER[2])
    beam(kit, [0, BEAMER[1] - Y0 - AWAY - 2, RISE - BEAMER[2]])
  })
  beanBag(cloth, [726, 552], 176, 1)
  beanBag(cloth, [854, 552], 187, 2.6)
  table(kit, [96, 56, 28], [790, 520])
  cloth.box('Döşemelik', [X0 + 14, 936], [246, Y1 - 6], [0.05, 1.3], paint(74, 58, 92), {
    cell: 9,
    shade: false,
    skip: '-z',
    scale: 0.03,
  })
  cloth.box('Döşemelik', [X0 + 18, 932], [250, Y1 - 10], [1.3, 1.36], paint(88, 70, 108), {
    cell: 9,
    shade: false,
    skip: '-z',
    scale: 0.03,
  })
  facingWall(kit, 'east', [1041, 331], () => buffet(kit, lamps))

  for (const y of [382, 562]) sconce(kit, lamps, y, 183)
  skirting(kit, lamps, [
    ['west', 276, 424],
    ['west', 536, Y1 - 1],
    ['front', X0 + 1, X1 - 1],
    ['east', 228, 328],
    ['east', 522, Y1 - 1],
  ])
  kit.at([0, 0, 0], UP, () =>
    stars(kit, [X0 + 6, 796], [289, 561], HIGH - 0.12, [
      ...ABOVE.map(([x, y]) => [x, y, 13]),
      [BEAMER[0], BEAMER[1], 14],
    ]),
  )
}
