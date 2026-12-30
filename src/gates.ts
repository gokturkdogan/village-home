import { exp } from './world.ts'
// The two garden gates. Each leaf is its own node in the model, with the hinge as origin.
// Positions are design centimetres. A leaf runs along ±x while its gate is closed.
type Leaf = { node: string; x: number; way: 1 | -1; length: number }
const LINE = 1620, // the front wall
  OPEN = 1.5, // almost square, so the leaf stays clear of its own pillar
  BODY = 17 // free space kept around the middle line of a leaf
type Point = { x: number; y: number }

export class Gate {
  name: string
  leaves: Leaf[]
  reach: number
  pace: number
  from: number
  to: number
  // Radians. Positive swings toward the road, negative into the garden.
  swing = 0
  goal = 0
  constructor(name: string, reach: number, pace: number, leaves: Leaf[]) {
    this.name = name
    this.reach = reach
    this.pace = pace
    this.leaves = leaves
    const ends = leaves.flatMap((l) => [l.x, l.x + l.way * l.length])
    this.from = Math.min(...ends)
    this.to = Math.max(...ends)
  }
  // It always opens away from the visitor, so a leaf never sweeps over them.
  toggle(visitor: Point) {
    this.goal = this.goal ? 0 : visitor.y < LINE ? OPEN : -OPEN
  }
  // Distance from a point to the nearest leaf.
  gap(x: number, y: number, swing = this.swing) {
    let best = Infinity
    for (const leaf of this.leaves) {
      const dx = leaf.way * Math.cos(swing),
        dy = Math.sin(swing),
        along = Math.max(0, Math.min(leaf.length, (x - leaf.x) * dx + (y - LINE) * dy))
      best = Math.min(best, Math.hypot(x - leaf.x - along * dx, y - LINE - along * dy))
    }
    return best
  }
  update(dt: number, visitor: Point) {
    if (this.swing === this.goal) return false
    let next = this.swing + (this.goal - this.swing) * exp(this.pace, dt)
    if (Math.abs(this.goal - next) < 0.004) next = this.goal
    // A leaf waits for someone standing in its way.
    const free = this.gap(visitor.x, visitor.y, next)
    if (free < BODY && free < this.gap(visitor.x, visitor.y)) return false
    this.swing = next
    return true
  }
}
export class Gates {
  all = [
    new Gate('Bahçe kapısı', 190, 4.5, [{ node: 'kapi-bahce', x: 502, way: 1, length: 130 }]),
    new Gate('Araç kapısı', 330, 2.6, [
      { node: 'kapi-arac-sol', x: -613, way: 1, length: 216 },
      { node: 'kapi-arac-sag', x: -179, way: -1, length: 216 },
    ]),
  ]
  // Whether a step meets a leaf. A step away from it is always allowed.
  stops(x: number, y: number, from: Point) {
    return this.all.some((g) => {
      const d = g.gap(x, y)
      return d < BODY && d < g.gap(from.x, from.y)
    })
  }
  update(dt: number, visitor: Point) {
    let moved = false
    for (const g of this.all) moved = g.update(dt, visitor) || moved
    return moved
  }
  // The gate within reach that the visitor looks toward.
  near({ x, y, yaw }: Point & { yaw: number }) {
    return this.all.find((g) => {
      const dx = Math.max(g.from, Math.min(g.to, x)) - x,
        dy = LINE - y,
        d = Math.hypot(dx, dy)
      if (d > g.reach) return false
      const mx = (g.from + g.to) / 2 - x,
        view = (mx * Math.sin(yaw) - dy * Math.cos(yaw)) / Math.max(1, Math.hypot(mx, dy))
      return d < 60 || view > 0.5
    })
  }
}
