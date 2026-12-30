import { exp } from './world.ts'
// The two garden gates and the garage shutter. Each moving part is its own node in the model.
// Positions are design centimetres. The origin of a gate leaf is its hinge and the leaf runs
// along ±x while its gate is closed.
type Leaf = { node: string; x: number; way: 1 | -1; length: number }
const LINE = 1620, // the front wall
  OPEN = 1.5, // almost square, so the leaf stays clear of its own pillar
  BODY = 17 // free space kept around the middle line of a leaf
type Point = { x: number; y: number }
type Part = { position: { y: number }; rotation: { y: number } }

export class Gate {
  name: string
  object: string // the name in "… aç" and "… kapat"
  line = LINE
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
    this.object = name + 'nı'
    this.reach = reach
    this.pace = pace
    this.leaves = leaves
    const ends = leaves.flatMap((l) => [l.x, l.x + l.way * l.length])
    this.from = Math.min(...ends)
    this.to = Math.max(...ends)
  }
  get nodes() {
    return this.leaves.map((l) => l.node)
  }
  pose(part: Part, leaf: number) {
    part.rotation.y = -this.leaves[leaf].way * this.swing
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
// The roller shutter hangs between the garage posts and rises into the box above them.
export class Shutter {
  name = 'Garaj kepengi'
  object = 'Garaj kepengini'
  nodes = ['garaj-kepenk']
  line = 831
  from = -560
  to = -202
  reach = 300
  top = 238 // fully up, with the lower edge still in sight
  clear = 188 // room for the visitor below it
  pace = 85 // centimetres per second
  lift = 0
  goal = 0
  pose(part: Part) {
    part.position.y = this.lift / 100
  }
  toggle() {
    this.goal = this.goal ? 0 : this.top
  }
  away(x: number, y: number) {
    return Math.hypot(Math.max(this.from - x, 0, x - this.to), y - this.line)
  }
  gap(x: number, y: number) {
    return this.lift < this.clear ? this.away(x, y) : Infinity
  }
  update(dt: number, visitor: Point) {
    if (this.lift === this.goal) return false
    const step = this.pace * dt,
      before = this.lift
    if (this.goal > before) this.lift = Math.min(this.goal, before + step)
    else {
      // It comes down to head height and waits there for someone below it.
      const below = before >= this.clear && this.away(visitor.x, visitor.y) < BODY
      this.lift = Math.max(below ? this.clear : this.goal, before - step)
    }
    return this.lift !== before
  }
}
export class Gates {
  all: (Gate | Shutter)[] = [
    new Gate('Bahçe kapısı', 190, 4.5, [{ node: 'kapi-bahce', x: 502, way: 1, length: 130 }]),
    new Gate('Araç kapısı', 330, 2.6, [
      { node: 'kapi-arac-sol', x: -613, way: 1, length: 216 },
      { node: 'kapi-arac-sag', x: -179, way: -1, length: 216 },
    ]),
    new Shutter(),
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
  // The gate within reach that the visitor looks toward. Walls hide the shutter from the house
  // and from the ground beside the garage.
  near({ x, y, yaw }: Point & { yaw: number }) {
    return this.all.find((g) => {
      const dx = Math.max(g.from, Math.min(g.to, x)) - x,
        dy = g.line - y,
        d = Math.hypot(dx, dy)
      if (d > g.reach || (g instanceof Shutter && y < 855 && (x < -597 || x > -8))) return false
      // Toward its middle, or toward the part right in front of the visitor.
      const faces = (to: number) =>
        (to * Math.sin(yaw) - dy * Math.cos(yaw)) / Math.max(1, Math.hypot(to, dy)) > 0.5
      return d < 60 || faces((g.from + g.to) / 2 - x) || faces(dx)
    })
  }
}
