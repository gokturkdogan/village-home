// Ways for the dog over the walk grid of src/world.ts, inside the walls of the garden. A search goes
// on a little in every frame, so a long way never holds up a picture. Plan centimetres.
import { WALLS, outside } from './cevre.ts'

export type Spot = { x: number; y: number; z: number }
export type Route = { points: Spot[]; whole: boolean }
// What stands in the way at a place: 0 nothing, Infinity a wall, and between them what it costs to
// open a door.
export type Hurdle = (x: number, y: number, z: number) => number
type Ground = (x: number, y: number, z: number) => number

const NONE = -2000,
  STEP = 12,
  FINE = 4,
  [WEST, NORTH] = [WALLS.x[0], WALLS.y[0]],
  WIDE = Math.ceil((WALLS.x[1] - WEST) / STEP) + 2,
  LONG = Math.ceil((WALLS.y[1] - NORTH) / STEP) + 2,
  FLOORS = 8,
  SIZE = WIDE * LONG * FLOORS,
  // To the four sides first, then across.
  WAYS = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ] as const

export class Paths {
  ground: Ground
  cost = new Float32Array(SIZE)
  high = new Int16Array(SIZE)
  from = new Int32Array(SIZE)
  // Which search has been at a node last: twice its number, one more once it is settled.
  mark = new Uint32Array(SIZE)
  turn = 0
  constructor(ground: Ground) {
    this.ground = ground
  }
  // The height at the other end of a straight line, or none when something is in the way.
  line(a: Spot, bx: number, by: number, hurdle?: Hurdle) {
    const n = Math.max(1, Math.ceil(Math.hypot(bx - a.x, by - a.y) / FINE))
    let { z } = a
    for (let k = 1; k <= n; k++) {
      const x = a.x + ((bx - a.x) * k) / n,
        y = a.y + ((by - a.y) * k) / n
      z = this.ground(x, y, z)
      if (z === NONE || outside(x, y) || (hurdle && (k % 2 === 0 || k === n) && hurdle(x, y, z) > 0))
        return NONE
    }
    return z
  }
  // Looks for a way that ends nearer than `near` to a place. Without one it leads as near as it gets.
  *search(a: Spot, to: Spot, near: number, hurdle: Hurdle): Generator<undefined, Route> {
    const turn = (this.turn += 2),
      { cost, high, from, mark } = this,
      // The net is laid so that it begins under the dog.
      [ox, oy] = [
        WEST + ((((a.x - WEST) % STEP) + STEP) % STEP),
        NORTH + ((((a.y - NORTH) % STEP) + STEP) % STEP),
      ],
      node = (x: number, y: number, z: number) =>
        Math.round((x - ox) / STEP) +
        WIDE *
          (Math.round((y - oy) / STEP) +
            LONG * Math.min(FLOORS - 1, Math.max(0, Math.round((z + 49) / 102)))),
      left = (x: number, y: number, z: number) =>
        Math.hypot(x - to.x, y - to.y) + 1.6 * Math.abs(z - to.z),
      // A heap of nodes, the most promising on top.
      heap: number[] = [],
      value: number[] = []
    const push = (k: number, v: number) => {
      let i = heap.length
      heap.push(k)
      value.push(v)
      while (i) {
        const up = (i - 1) >> 1
        if (value[up] <= v) break
        heap[i] = heap[up]
        value[i] = value[up]
        i = up
      }
      heap[i] = k
      value[i] = v
    }
    const pop = () => {
      const top = heap[0],
        k = heap.pop()!,
        v = value.pop()!,
        n = heap.length
      if (n) {
        let i = 0
        for (;;) {
          let c = 2 * i + 1
          if (c >= n) break
          if (c + 1 < n && value[c + 1] < value[c]) c++
          if (value[c] >= v) break
          heap[i] = heap[c]
          value[i] = value[c]
          i = c
        }
        heap[i] = k
        value[i] = v
      }
      return top
    }
    const at = (k: number): Spot => ({
      x: ox + (k % WIDE) * STEP,
      y: oy + (Math.floor(k / WIDE) % LONG) * STEP,
      z: high[k],
    })
    const first = node(a.x, a.y, a.z)
    cost[first] = 0
    high[first] = a.z
    from[first] = -1
    mark[first] = turn
    push(first, 0)
    let best = first,
      least = left(a.x, a.y, a.z),
      goal = -1
    for (let n = 1; heap.length; n++) {
      if (n % 1500 === 0) yield
      const k = pop()
      if (mark[k] === turn + 1) continue
      mark[k] = turn + 1
      const here = at(k),
        rest = left(here.x, here.y, here.z)
      if (rest < least) {
        least = rest
        best = k
      }
      if (Math.hypot(here.x - to.x, here.y - to.y) < near && Math.abs(here.z - to.z) < 30) {
        goal = k
        break
      }
      for (const [dx, dy] of WAYS) {
        const x = here.x + dx * STEP,
          y = here.y + dy * STEP
        if (outside(x, y)) continue
        const z = this.line(here, x, y)
        if (z === NONE) continue
        const next = node(x, y, z)
        if (mark[next] === turn + 1) continue
        const price = hurdle(x, y, z) || hurdle(here.x + dx * 6, here.y + dy * 6, z)
        if (price === Infinity) continue
        // Rather through the middle of a passage than along its wall.
        let tight = 0
        for (const [sx, sy] of [
          [dy, -dx],
          [-dy, dx],
        ])
          if (this.ground(x + sx * 10, y + sy * 10, z) === NONE) tight += 5
        const sum = cost[k] + (dx && dy ? 1.4142 : 1) * STEP + tight + price
        if (mark[next] === turn && cost[next] <= sum) continue
        mark[next] = turn
        cost[next] = sum
        high[next] = z
        from[next] = k
        push(next, sum + 1.15 * left(x, y, z))
      }
    }
    const points: Spot[] = []
    for (let k = goal < 0 ? best : goal; k >= 0; k = from[k]) points.push(at(k))
    return { points: this.pull(points.reverse(), hurdle), whole: goal >= 0 }
  }
  // Leaves out every point that can be passed in a straight line.
  private pull(points: Spot[], hurdle: Hurdle) {
    const out = [points[0]]
    for (let k = 0; k < points.length - 1; ) {
      let far = k + 1
      for (let n = Math.min(points.length - 1, k + 40); n > k + 1; n--) {
        const { x, y, z } = points[n]
        if (Math.abs(this.line(points[k], x, y, hurdle) - z) < 2) {
          far = n
          break
        }
      }
      out.push(points[(k = far)])
    }
    return out
  }
}
