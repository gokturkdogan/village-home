// The attic: takes the old one out of the model and puts in the hip roof with its dormers and the
// rooms below it, each in its own light. Runs after scripts/ev-ust.mjs. Sizes are plan centimetres.
import { Kit } from './avlu-kati.mjs'
import { roof } from './ev-cati.mjs'
import { CINEMA, FLOOR, LANDING, STUDY } from './ev-cati-olcu.mjs'
import * as shell from './ev-cati-kabuk.mjs'
import { furnish as hall } from './ev-cati-sahanlik.mjs'
import { furnish as study } from './ev-calisma.mjs'
import { furnish as cinema } from './ev-sinema.mjs'
import { tint } from './ev-sinema-led.mjs'
import { tone } from './ev-calisma-masa.mjs'
import { relight } from './ev-ic.mjs'
import { Rooms, WARM, bake } from './ev-isik.mjs'
import { Parts, blank, carry, pieces } from './ev-parca.mjs'

const BOARDS = { floor: [118, 71, 33], roof: [0, 0, 0], wall: [0, 0, 0] }
// The old roof held the lamps on the wall beside the stairs. They stay, all else goes.
function clear(nodes) {
  const old = nodes.filter(({ name }) => name.startsWith('Çatı |')),
    lamps = blank(),
    part = old.find(({ name }) => name.startsWith('Çatı | Taşıyıcılar')).parts.get('Renk')
  for (const { tris, high } of pieces(part)) if (high[2] < 600) carry(part, tris, lamps, [0, 0, 0])
  if (old.length !== 3 || !lamps.i.length) throw new Error('Eski çatı bulunamadı')
  for (const node of old) nodes.splice(nodes.indexOf(node), 1)
  const named = (end) => old.find(({ name }) => name.endsWith(end))
  return { lamps, study: named('çalışma odası') }
}
const inside =
  (...boxes) =>
  ([x, y, z], n) =>
    n[2] > 0.9 && z > FLOOR && boxes.some((b) => x > b.x[0] && x < b.x[1] && y > b.y[0] && y < b.y[1])

export function attic(nodes) {
  const { lamps, study: before } = clear(nodes),
    rooms = [
      {
        floor: [LANDING],
        soft: 1,
        draw(kit, lamps) {
          shell.landing(kit, shell.LOOKS.landing)
          shell.cove(kit, lamps, LANDING, { tone: WARM })
          shell.spots(
            kit,
            lamps,
            [
              [410, 330],
              [534, 330],
              [410, 480],
              [534, 480],
            ],
            { power: 1.3 },
          )
          lamps.push({ at: [345, 760, 720], tone: WARM, power: 0.4 })
        },
        furnish: hall,
        name: 'Çatı | Sahanlık',
      },
      {
        // Up to the window of the dormer, where the floor runs on into the low wall.
        floor: [STUDY, STUDY.corner, { x: [-41, 18], y: [330, 520] }],
        soft: 0.5,
        draw(kit, lamps) {
          shell.study(kit, shell.LOOKS.study)
          shell.cove(kit, lamps, STUDY, { tone: WARM, power: 0.07 })
          shell.spots(
            kit,
            lamps,
            [
              [238, 340],
              [292, 470],
            ],
            { power: 0.8 },
          )
        },
        furnish: study,
        name: 'Çatı | Yazılım çalışma odası',
      },
      {
        floor: [CINEMA, { x: [982, 1041], y: [330, 520] }],
        soft: 0.3,
        // Its light runs along lines, so walls, carpet and bean bags are measured closely.
        fine: true,
        draw(kit, lamps) {
          kit.cell = 11
          shell.cinema(kit, shell.LOOKS.cinema)
          shell.cove(kit, lamps, CINEMA, { tone, tint, power: 0.036, step: 20 })
        },
        furnish: cinema,
        name: 'Çatı | Sinema',
      },
    ].map((room) => {
      const kit = new Kit(),
        lamps = []
      room.draw(kit, lamps)
      const goods = [new Kit(), new Kit()],
        made = new Parts(),
        // What moves or can be switched off is a node of its own: { name, origin, kits }.
        own = []
      shell.above(goods, (kits) => room.furnish(...kits, lamps, made, { study: before, own }))
      return { ...room, kit, goods, lamps, made, own }
    }),
    solids = rooms.flatMap(({ kit, goods, own }) =>
      [kit, ...goods, ...own.flatMap(({ kits }) => kits)].flatMap(({ solids }) => solids),
    ),
    upper = nodes.find(({ name }) => name === 'Üst kat | Yapı'),
    body = new Parts()
  body.part('Renk')
  carry(
    lamps,
    Array.from({ length: lamps.i.length / 3 }, (_, k) => k * 3),
    body.part('Renk'),
    [0, 0, 0],
  )
  const edges = [
    [...LANDING.x, ...STUDY.x, ...STUDY.corner.x, ...CINEMA.x],
    [...LANDING.y, ...STUDY.y, STUDY.corner.y[1], ...CINEMA.y, 330, 520],
    [],
  ]
  for (const { name, kit, goods, lamps, made, own, soft, fine, floor } of rooms) {
    const light = new Rooms(solids, lamps, 32, soft)
    body.join(bake(kit, light))
    for (const one of goods) made.join(bake(one, light, { small: !fine || one !== goods[1] }))
    nodes.push({ name, origin: undefined, parts: made.parts })
    for (const { name, origin, kits } of own) {
      const node = new Parts()
      for (const one of kits)
        node.join(
          bake(one, light, { small: true }),
          origin?.map((v) => -v),
        )
      nodes.push({ name, origin, parts: node.parts })
    }
    upper.parts.set(
      'Meşe döşeme',
      relight(upper.parts.get('Meşe döşeme'), light, inside(...floor), BOARDS, edges),
    )
  }
  // The leaf of the cinema stands in the dark on that side.
  const { c, p } = nodes.find(({ name }) => name === 'kapi-sinema').parts.get('Meşe')
  for (let k = 0; k < p.length / 3; k++)
    if (p[k * 3] > 0)
      for (let q = 0; q < 3; q++) c[k * 4 + q] = Math.round(c[k * 4 + q] * [0.5, 0.42, 0.6][q])
  nodes.push(
    { name: 'Çatı | Taşıyıcılar ve lambiri', origin: undefined, parts: body.parts },
    { name: 'Çatı | Kiremit ve güvercinlikler', origin: undefined, parts: roof() },
  )
}
