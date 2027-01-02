import { doors } from './doors.ts'
import { exp } from './world.ts'
// The two garden gates, the garage shutter, the doors of the house and of the sauna, the tall
// cupboards of the laundry. Each moving part is
// its own node in the model. Positions are design centimetres. The origin of a gate leaf is its
// hinge and the leaf runs along ±x while its gate is closed. A `turned` gate stands in a wall
// that runs along y: there x and y change places.
type Leaf = { node: string; x: number; way: 1 | -1; length: number }
const LINE = 1720, // the front wall
  OPEN = 1.5, // almost square, so the leaf stays clear of its own pillar
  BODY = 17, // free space kept around the middle line of a leaf
  RETREAT = 150 // centimetres per second a visitor steps back from a cupboard door
type Point = { x: number; y: number }
// A point of the outline of a car, and how high its roof is.
type Rim = readonly [x: number, y: number, tall: number]
// Whoever walks can step aside. src/world.ts keeps them off walls and furniture.
type Visitor = Point & { slide?: (dx: number, dy: number) => void }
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
  // The one side a cupboard opens to. A gate between two places has none.
  out?: 1 | -1
  // Radians. Positive swings toward the road, negative into the garden.
  swing = 0
  goal = 0
  constructor(
    name: string,
    reach: number,
    pace: number,
    leaves: Leaf[],
    {
      line = LINE,
      turned = false,
      floor,
      out,
    }: { line?: number; turned?: boolean; floor?: number; out?: 1 | -1 } = {},
  ) {
    this.name = name
    this.object = name + 'nı'
    this.line = line
    this.turned = turned
    this.floor = floor
    this.out = out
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
  // It opens away from the visitor, so a leaf never sweeps over them. A cupboard can only open
  // toward them, there they step back.
  toggle(visitor: Point) {
    const side = this.out ?? ((this.turned ? visitor.x : visitor.y) < this.line ? 1 : -1)
    this.goal = this.goal ? 0 : side * OPEN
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
  // Moves a visitor out of the reach of a cupboard door: straight back while it opens, along the
  // leaf to its tip while it closes. False when there is no way.
  private clear(dt: number, visitor: Visitor) {
    if (!this.out || !visitor.slide) return false
    const { x, y } = visitor,
      [leaf] = this.leaves,
      [cos, sin] = [Math.cos(this.swing), Math.sin(this.swing)],
      step = RETREAT * dt,
      // Across the wall and along it.
      [b, a] = this.goal
        ? [this.out, 0]
        : [sin - 0.3 * this.out * cos, leaf.way * (cos + 0.3 * this.out * sin)]
    visitor.slide(...((this.turned ? [b * step, a * step] : [a * step, b * step]) as [number, number]))
    return visitor.x !== x || visitor.y !== y
  }
  update(dt: number, visitor: Visitor, car: readonly Rim[] = []) {
    if (this.swing === this.goal) return false
    let next = this.swing + (this.goal - this.swing) * exp(this.pace, dt)
    if (Math.abs(this.goal - next) < 0.004) next = this.goal
    // A leaf waits for someone standing in its way.
    const free = this.gap(visitor.x, visitor.y, next)
    if (free < BODY && free < this.gap(visitor.x, visitor.y)) return this.clear(dt, visitor)
    if (car.some(([x, y]) => this.gap(x, y, next) < 12 && this.gap(x, y, next) < this.gap(x, y)))
      return false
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
  low = 18 // and above the roof of a car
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
  update(dt: number, visitor: Point, car: readonly Rim[] = []) {
    if (this.lift === this.goal) return false
    const step = this.pace * dt,
      before = this.lift
    if (this.goal > before) this.lift = Math.min(this.goal, before + step)
    else {
      // It comes down to head height and waits there for someone below it, over a roof for a car.
      const below = before >= this.clear && this.away(visitor.x, visitor.y) < BODY,
        roof = car.reduce((most, [x, y, h]) => (this.away(x, y) < BODY ? Math.max(most, h) : most), 0),
        parked = roof > 0 && before >= roof + this.low
      this.lift = Math.max(
        below ? this.clear : 0,
        parked ? roof + this.low : 0,
        this.goal,
        before - step,
      )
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
    new Gate('Bahçe kapısı', 190, 4.5, [{ node: 'kapi-bahce', x: 205.5, way: 1, length: 130 }]),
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
    // The laundry upstairs: a tall cupboard at each end, washer and dryer between them. Each door
    // opens on its own. scripts/ev-camasir.mjs draws them.
    ...(
      [
        ['Sol dolap kapağı', 'kapi-dolap-sol', 604.4, -1, 34],
        ['Çamaşır makinesi kapağı', 'kapi-camasir', 565.4, -1, 63.2],
        ['Kurutma makinesi kapağı', 'kapi-kurutma', 438.6, 1, 63.2],
        ['Sağ dolap kapağı', 'kapi-dolap-sag', 399.6, 1, 34],
      ] as const
    ).map(
      ([name, node, x, way, length]) =>
        new Gate(name, 175, 5, [{ node, x, way, length }], {
          line: -6.4,
          turned: true,
          floor: 306,
          out: 1,
        }),
    ),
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
  // `car` is the outline of every car. What one stands in waits for it too, and for the dog.
  update(
    dt: number,
    visitor: Visitor & { z: number },
    car: readonly Rim[] = [],
    dog?: { z: number; rim: () => readonly Rim[] },
  ) {
    let moved = false
    for (const g of this.all)
      moved =
        g.update(dt, elsewhere(g, visitor.z) ? { x: Infinity, y: Infinity } : visitor, [
          ...(g.floor ? [] : car),
          ...(dog && !elsewhere(g, dog.z) ? dog.rim() : []),
        ]) || moved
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
      // Toward its middle, or toward the part right in front of the visitor. Cupboard doors stand
      // side by side, there the point one looks at decides.
      const faces = (to: number) => (to * aside + dy * ahead) / Math.max(1, Math.hypot(to, dy)),
        sight =
          g instanceof Gate && g.out && dy * ahead > 0
            ? Math.max(g.from - a, Math.min(g.to - a, (dy / ahead) * aside))
            : dx,
        view = Math.max(faces((g.from + g.to) / 2 - a), faces(dx), faces(sight), d < 60 ? 0.51 : 0)
      if (view > most) {
        most = view
        best = g
      }
    }
    return best
  }
}
