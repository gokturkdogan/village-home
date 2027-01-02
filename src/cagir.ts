// Where a car comes when somebody calls it: the nearest free place they can walk to, on a road if
// one is near. It never stands where it could not drive away again. Places are plan centimetres, see
// docs/HARITA.md.
import { share } from './aktas.ts'
import { outside } from './cevre.ts'
import { onRoad, piecesNear } from './koy.ts'
import type { Car } from './araba.ts'
import type { Walk } from './world.ts'

export type Spot = { x: number; y: number; yaw: number }
// A parked car slides down a meadow steeper than 0.45.
const STEEP = 0.38,
  // Room between the car and whoever called it, metres.
  ROOM = 1.1,
  // How much farther a road may be than open ground.
  ROAD = 1200
// The yard before the garage is the only part of the garden with a way out for a car.
const YARD = { x: [-482, -300, -680], y: [1190, 1480] } as const
// Between the shutter and the leaves of the gate, which swing inward for whoever comes from the road,
// a long car has room only right in the middle.
const SHUTTER = 940,
  GATE = { x: [-713, -279], y: 1720, leaf: 216 } as const
// It holds one car. The next ones wait on the right half of the lane, clear of the way out of the
// gate, their noses to the village: before the gate, then where it ends, the last three further down.
const LANE = {
  x: [-1000, -1060, 900, 840, 780, 720, 1250, -1750, -2440, -3130],
  y: 2215,
  yaw: -Math.PI / 2,
  // The way out of the gate.
  free: [-730, -300],
} as const

// How far the body of a car stands from a place, metres.
const apart = (car: Car, { x, y, yaw }: Spot, px: number, py: number) => {
  const [dx, dy, s, c] = [(px - x) / 100, (py - y) / 100, Math.sin(yaw), Math.cos(yaw)]
  const { side, half, middle } = car.kind.box
  return Math.hypot(
    Math.max(0, Math.abs(dx * c + dy * s) - side),
    Math.max(0, Math.abs(dx * s - dy * c - middle) - half),
  )
}
// Whether a leaf of the gate would meet the car on its way into the yard.
const swept = (car: Car, spot: Spot) =>
  car.kind.outline.some(([side, ahead]) => {
    const [px, py] = car.at(side, ahead, spot)
    return GATE.x.some((x) => Math.hypot(px - x, py - GATE.y) < GATE.leaf + 12)
  })
// Whether the whole car has room, stands firm and lets its driver in. `behind` is free space past its
// tail, metres.
function fits(car: Car, walker: Walk, spot: Spot, behind = 0.2) {
  const { earth, kind } = car,
    { wheelbase, track, box, ends, doors } = kind,
    wide = box.side + 0.15
  if (!car.free(spot.x, spot.y)) return false
  for (const side of [-wide, wide, -0.5, 0.5, 0])
    for (let ahead = ends[1] - behind; ahead < ends[0] + 0.25; ahead += 0.35)
      if (!car.free(...car.at(side, ahead, spot))) return false
  const [fl, fr, rl, rr] = [
    [1, 1],
    [-1, 1],
    [1, -1],
    [-1, -1],
  ].map(([s, a]) => earth.height(...car.at((s * track) / 2, (a * wheelbase) / 2, spot)) ?? NaN)
  const climb = (fl + fr - rl - rr) / 200 / wheelbase,
    lean = (fl + rl - fr - rr) / 200 / track
  return (
    Math.hypot(climb, lean) < STEEP &&
    // All four wheels touch the ground.
    Math.abs(fl + rr - fr - rl) < 25 &&
    // Beside the seat, or a little before it where another car stands close.
    [0.62, 0.3].some((back) => {
      const [x, y] = car.at(box.side + 0.44, doors[0].hinge[1] - back, spot)
      return (
        walker.ground(x, y, earth.height(x, y) ?? 0) !== -2000 &&
        !car.others.some((other) => other.stands && apart(other, other, x, y) < 0.2)
      )
    }) &&
    // Nor does it stand before the seat of another.
    !car.others.some((other) => {
      const { box, doors } = other.kind
      return (
        other.stands && apart(car, spot, ...other.at(box.side + 0.44, doors[0].hinge[1] - 0.5)) < 0.3
      )
    })
  )
}
export function spot(car: Car, walker: Walk): Spot | undefined {
  const { x, y, yaw } = walker,
    found: [cost: number, spot: Spot, behind?: number][] = []
  const add = (to: Spot, more = 0, behind?: number, room = ROOM) => {
    if (apart(car, to, x, y) < room) return
    const [dx, dy] = [to.x - x, to.y - y],
      d = Math.hypot(dx, dy),
      // Before the eyes rather than behind the back.
      ahead = (dx * Math.sin(yaw) - dy * Math.cos(yaw)) / (d || 1)
    found.push([d + 250 * (1 - ahead) + more, to, behind])
  }
  const best = () =>
    found.sort((a, b) => a[0] - b[0]).find(([, to, behind]) => fits(car, walker, to, behind))?.[1]
  if (!outside(x, y)) {
    const tail = car.kind.ends[1] * 100,
      // Where the gate would stop at the car only if nothing else is free.
      yard = (px: number, py: number, behind?: number, room?: number) => {
        const to = { x: px, y: py, yaw: Math.PI }
        add(to, 2 * Math.abs(px - YARD.x[0]) + (swept(car, to) ? 2000 : 0), behind, room)
      }
    for (const px of YARD.x)
      for (let py: number = YARD.y[0]; py <= YARD.y[1]; py += 24)
        // The tail stays clear of the shutter of the garage.
        if (py + tail > SHUTTER) yard(px, py)
    const middle = (GATE.x[0] + GATE.x[1]) / 2
    if (swept(car, { x: YARD.x[0], y: SHUTTER - tail + 24, yaw: Math.PI }))
      yard(middle, SHUTTER - tail + 4, 0, 0.6)
    const to = best(),
      { home } = car.kind
    if (to) return to
    if (home && outside(home.x, home.y) && fits(car, walker, home)) return home
    for (const px of LANE.x) {
      const to = { x: px, y: LANE.y, yaw: LANE.yaw },
        [nose, end] = car.kind.ends.map((ahead) => px - ahead * 100)
      if ((end < LANE.free[0] || nose > LANE.free[1]) && fits(car, walker, to)) return to
    }
    return
  }
  // On the right half of each road, the way the visitor looks.
  const along = (from: number, to: number) => {
    for (const { a, b, kind, half } of piecesNear(x, y, to)) {
      const [ux, uy] = [b[0] - a[0], b[1] - a[1]],
        long = Math.hypot(ux, uy)
      if (kind === 'taş' || !long) continue
      let way = Math.atan2(ux, -uy)
      if (Math.cos(way - yaw) < 0) way += Math.PI
      const off = Math.max(0, half - 125)
      for (let at = 0; at < long; at += 120) {
        const [px, py] = [a[0] + (ux * at) / long, a[1] + (uy * at) / long],
          d = Math.hypot(px - x, py - y)
        if (d >= from && d < to)
          add({ x: px + off * Math.cos(way), y: py + off * Math.sin(way), yaw: way })
      }
    }
  }
  along(0, 3000)
  // On the open green around them. Between the trees of the forest it would be caught.
  for (let far = 350; far < 1600; far += 125)
    for (let k = 0; k < 24; k++) {
      const turn = yaw + (k * Math.PI) / 12,
        [px, py] = [x + far * Math.sin(turn), y - far * Math.cos(turn)]
      if (!outside(px, py) || share(1, px, py) > 0.3) continue
      for (const way of [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4])
        add({ x: px, y: py, yaw: yaw + way }, ROAD + 100 * Math.abs(way))
    }
  for (let from = 3000; ; from *= 2) {
    const to = best()
    if (to || from > 2e5) return to
    found.length = 0
    along(from, 2 * from)
  }
}
// Where a car stands, seen from somebody on foot. For the menu that calls it.
export function where({ x, y, kind, out }: Car, walker: { x: number; y: number }) {
  if (!out) return 'Çağırınca gelir'
  const metres = Math.round(Math.hypot(x - walker.x, y - walker.y) / 100),
    far = metres < 1000 ? metres + ' m' : (metres / 1000).toFixed(1).replace('.', ',') + ' km'
  if (kind.home && Math.hypot(x - kind.home.x, y - kind.home.y) < 60) return kind.place + ' · ' + far
  return metres < 7 ? 'Yanında' : far + ' uzakta'
}
// What to tell them about the way to it. `it` is the short name of the car.
export function news(it: string, to: Spot, { x, y }: { x: number; y: number }) {
  const metres = Math.round(Math.hypot(to.x - x, to.y - y) / 100)
  if (outside(x, y) && metres < 12) return it + ' yanında.'
  const where = !outside(x, y)
    ? outside(to.x, to.y)
      ? ' evin önündeki yolda'
      : ' garajın önünde'
    : onRoad(to.x, to.y) < 0
      ? ' en yakın yolda'
      : ' geldi'
  return it + where + ' · ' + metres + ' m'
}
