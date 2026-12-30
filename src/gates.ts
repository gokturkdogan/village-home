import { doors } from './doors.ts'
import { exp } from './world.ts'
// The two garden gates, the garage shutter, the doors of the house and of the sauna. Each moving part is
// its own node in the model. Positions are design centimetres. The origin of a gate leaf is its
// hinge and the leaf runs along ±x while its gate is closed. A `turned` gate stands in a wall
// that runs along y: there x and y change places.
type Leaf = { node: string; x: number; way: 1 | -1; length: number }
const LINE = 1720, // the front wall
  OPEN = 1.5, // almost square, so the leaf stays clear of its own pillar
  BODY = 17 // free space kept around the middle line of a leaf
type Point = { x: number; y: number }
type Part = { position: { y: number }; rotation: { y: number } }

export class Gate {
  name: string
  object: string // the name in "… aç" and "… kapat"
  line: number
  turned: boolean
  leaves: Leaf[]
  reach: number
  pace: number
  // Height of the storey a door of the house belongs to.
  floor?: number
  from: number
  to: number
  // Radians. Positive swings toward the road, negative into the garden.
  swing = 0
  goal = 0
  constructor(
    name: string,
    reach: number,
    pace: number,
    leaves: Leaf[],
    { line = LINE, turned = false, floor }: { line?: number; turned?: boolean; floor?: number } = {},
  ) {
    this.name = name
    this.object = name + 'nı'
    this.line = line
    this.turned = turned
    this.floor = floor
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
    part.rotation.y = (this.turned ? 1 : -1) * this.leaves[leaf].way * this.swing
  }
  // It always opens away from the visitor, so a leaf never sweeps over them.
  toggle(visitor: Point) {
    this.goal = this.goal ? 0 : (this.turned ? visitor.x : visitor.y) < this.line ? OPEN : -OPEN
  }
  // Distance from a point to the nearest leaf.
  gap(x: number, y: number, swing = this.swing) {
    let best = Infinity
    const [a, b] = this.turned ? [y, x] : [x, y]
    for (const leaf of this.leaves) {
      const dx = leaf.way * Math.cos(swing),
        dy = Math.sin(swing),
        along = Math.max(0, Math.min(leaf.length, (a - leaf.x) * dx + (b - this.line) * dy))
      best = Math.min(best, Math.hypot(a - leaf.x - along * dx, b - this.line - along * dy))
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
  turned = false
  floor = undefined
  line = 931
  from = -660
  to = -302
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
// A door of the house from its opening: one leaf, or two that meet in the middle.
function door({ name, node, line, span: [a, b], hinge, turned, floor }: (typeof doors)[number]) {
  const half = (b - a) / 2,
    leaves: Leaf[] = hinge
      ? [{ node, x: hinge === 'low' ? a : b, way: hinge === 'low' ? 1 : -1, length: b - a }]
      : [
          { node: node + '-sol', x: a, way: 1, length: half },
          { node: node + '-sag', x: b, way: -1, length: half },
        ]
  return new Gate(name, 170, 5, leaves, { line, turned, floor })
}
const elsewhere = (g: Gate | Shutter, z: number) => g.floor !== undefined && Math.abs(z - g.floor) > 100
export class Gates {
  all: (Gate | Shutter)[] = [
    ...doors.map(door),
    new Gate('Bahçe kapısı', 190, 4.5, [{ node: 'kapi-bahce', x: 502, way: 1, length: 130 }]),
    new Gate('Araç kapısı', 330, 2.6, [
      { node: 'kapi-arac-sol', x: -713, way: 1, length: 216 },
      { node: 'kapi-arac-sag', x: -279, way: -1, length: 216 },
    ]),
    new Shutter(),
    new Gate('Sauna kapısı', 150, 5, [{ node: 'kapi-sauna', x: -1109, way: -1, length: 90 }], {
      line: -1051,
      turned: true,
    }),
    new Gate('Sıcak oda kapısı', 130, 5, [{ node: 'kapi-sicak-oda', x: -1076, way: -1, length: 86 }], {
      line: -1345,
    }),
  ]
  // Whether a step meets a leaf. A step away from it is always allowed. Whoever is on another
  // storey passes above or below a door.
  stops(x: number, y: number, from: Point & { z: number }) {
    return this.all.some((g) => {
      if (elsewhere(g, from.z)) return false
      const d = g.gap(x, y)
      return d < BODY && d < g.gap(from.x, from.y)
    })
  }
  update(dt: number, visitor: Point & { z: number }) {
    let moved = false
    for (const g of this.all)
      moved = g.update(dt, elsewhere(g, visitor.z) ? { x: Infinity, y: Infinity } : visitor) || moved
    return moved
  }
  // The gate within reach that the visitor looks toward, the one straight ahead first. Walls
  // hide the shutter from the house and from the ground beside the garage.
  near({ x, y, z, yaw }: Point & { z: number; yaw: number }) {
    let best: Gate | Shutter | undefined,
      most = 0.5
    for (const g of this.all) {
      const [a, b] = g.turned ? [y, x] : [x, y],
        [ahead, aside] = g.turned ? [Math.sin(yaw), -Math.cos(yaw)] : [-Math.cos(yaw), Math.sin(yaw)],
        dx = Math.max(g.from, Math.min(g.to, a)) - a,
        dy = g.line - b,
        d = Math.hypot(dx, dy)
      if (d > g.reach || (g instanceof Shutter && y < 955 && (x < -697 || x > -108))) continue
      // A door is not in sight from another storey or from beside its own wall.
      if (g.floor !== undefined && (elsewhere(g, z) || Math.abs(dy) < Math.abs(dx) * 0.6)) continue
      // Toward its middle, or toward the part right in front of the visitor.
      const faces = (to: number) => (to * aside + dy * ahead) / Math.max(1, Math.hypot(to, dy)),
        view = Math.max(faces((g.from + g.to) / 2 - a), faces(dx), d < 60 ? 0.51 : 0)
      if (view > most) {
        most = view
        best = g
      }
    }
    return best
  }
}
