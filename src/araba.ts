// A car: how it drives, what it bumps into and how its doors move. What makes it a BMW or a pickup
// stands in src/araclar.ts. Nothing here draws, that is src/araba-model.ts. Sizes of the car are
// metres, `side` counts toward the driver's left and `ahead` toward the nose, both from the middle
// between the axles. Places and heights are plan centimetres like everywhere else, see docs/HARITA.md.
import { F44, TRANSIT, type Kind, type Spot } from './araclar.ts'
import { WALLS, land, meadow, outside } from './cevre.ts'
import { paved, piecesNear, tea, transit } from './koy.ts'
import { clamp, exp, type Walk } from './world.ts'
import type { Gates } from './gates.ts'

const G = 9.81
// How each kind of ground holds and how much it slows a rolling wheel. Tea bushes reach up to the
// windows: the faster the car, the harder they hold it back.
export type Surface = 'karo' | 'beton' | 'taş' | 'toprak' | 'çayır' | 'çay'
export const GRIP: Record<Surface, [hold: number, drag: number, thick?: number]> = {
  karo: [1, 0.012],
  beton: [1.02, 0.013],
  taş: [0.92, 0.018],
  toprak: [0.68, 0.032],
  çayır: [0.52, 0.065],
  çay: [0.5, 0.2, 0.05],
}
// What the car meets: whether a place is free, how high the ground is and what it is made of.
export type Earth = {
  free: (x: number, y: number, tall?: number) => boolean
  height: (x: number, y: number) => number | undefined
  kind: (x: number, y: number) => Surface
}
const FLOOR = -46.5 // the yard and the garage, a few centimetres up or down
export function earth(walk: Walk, gates: Gates): Earth {
  const level = (x: number, y: number) => {
    const h = walk.ground(x, y, FLOOR)
    return Math.abs(h - FLOOR) < 8 ? h : undefined
  }
  return {
    // The walk grid ends 20 cm before every wall and thing, as far as the mirrors stand out.
    free: (x, y, tall = F44.height) =>
      (level(x, y) !== undefined || (outside(x, y) && meadow(x, y) > -1e5)) &&
      !gates.all.some(
        (g) => (g.floor ?? FLOOR) < 100 && ('lift' in g ? g.lift < tall + 8 : true) && near(g, x, y),
      ),
    height: (x, y) =>
      level(x, y) ??
      (x < WALLS.x[0] || x > WALLS.x[1] || y < WALLS.y[0] || y > WALLS.y[1] ? land(x, y) : undefined),
    kind(x, y) {
      if (!outside(x, y)) return y < 940 ? 'karo' : 'taş'
      const pieces = piecesNear(x, y, 600)
      if (paved('beton', x, y, pieces) < 0) return 'beton'
      if (paved('taş', x, y, pieces) < 0) return 'taş'
      if (paved('toprak', x, y, pieces) < 0) return 'toprak'
      return tea(x, y) > 0 ? 'çay' : 'çayır'
    },
  }
}
const near = (g: Gates['all'][number], x: number, y: number) =>
  ('away' in g ? g.away(x, y) : g.gap(x, y)) < 6

// How far outside the body a place lies, metres, below 0 within.
const ROUND = 0.18
const beside = ({ side, half, middle }: Kind['box'], s: number, a: number) => {
  const [ds, da] = [Math.abs(s) - side + ROUND, Math.abs(a - middle) - half + ROUND]
  return Math.hypot(Math.max(ds, 0), Math.max(da, 0)) + Math.min(Math.max(ds, da), 0) - ROUND
}

export const WIDE = (64 * Math.PI) / 180 // how far a door opens
// How far a sliding door is out of the side and along it, metres. Its swing counts like that of the
// others, from 0 to WIDE.
export function slid(swing: number): [out: number, back: number] {
  const t = swing / WIDE,
    out = clamp(t / 0.22, 0, 1)
  return [0.17 * out * out * (3 - 2 * out), 1.25 * clamp((t - 0.1) / 0.9, 0, 1)]
}
const BODY = 18, // free space kept around a visitor
  RETREAT = 150 // centimetres per second a visitor steps back from a door

type Visitor = { x: number; y: number; z: number; slide?: (dx: number, dy: number) => void }
export type Pedals = { steer: number; gas: number; brake: number; hand: boolean }
const REST: Pedals = { steer: 0, gas: 0, brake: 0, hand: false }
const STEP = 1 / 240
// Where a car without a place of its own is kept. Nobody gets there.
const NOWHERE: Spot = { x: 0, y: 0, yaw: 0, z: 0 }

// A weight on a spring, for the body above its wheels.
type Spring = { at: number; v: number }
const pull = (s: Spring, to: number, rate: number, damp: number, most: number, h: number) => {
  s.v += (rate * rate * (to - s.at) - 2 * damp * rate * s.v) * h
  s.at += s.v * h
  if (Math.abs(s.at - to) > most) {
    s.at = clamp(s.at, to - most, to + most)
    s.v *= 0.5
  }
}
const lookup = (torque: Kind['torque'], rpm: number) => {
  let k = 1
  while (k < torque.length - 1 && torque[k][0] < rpm) k++
  const [[a, p], [b, q]] = [torque[k - 1], torque[k]]
  return Math.max(0, p + ((q - p) * (rpm - a)) / (b - a))
}

export class Car {
  kind: Kind
  earth: Earth
  here = false // its model has arrived
  out = true // it stands somewhere, as one without a place of its own does only after a call
  // The other cars stand in its way.
  others: readonly Car[] = []
  x: number
  y: number
  z: number
  yaw: number
  // Speed of the centre of gravity, metres per second: ahead and to the right, and the turn.
  ahead = 0
  aside = 0
  turn = 0
  steer = 0 // turn of the front wheels, positive to the right
  gear = 1
  rpm: number
  reverse = false
  parked = true
  slowing = false // brake lights
  lamps = false
  boost = 0 // what the turbo already gives, 0 to 1
  shifting = 0
  // How hard it was driven just now, 0 to 1, and for how long the foot has been off the pedal.
  eager = 0
  rest = 0
  waiting = 0
  asleep = false // parked and quite still
  // Push felt by who sits inside, metres per second squared, and the last hit, metres per second.
  push = { ahead: 0, aside: 0 }
  knock = 0
  spin = [0, 0, 0, 0] // FL, FR, RL, RR
  wheels: number[] // height of the ground below each
  lift: Spring
  pitch: Spring = { at: 0, v: 0 } // nose up
  roll: Spring = { at: 0, v: 0 } // left side up
  doors: { swing: number; goal: number }[]
  constructor(ground: Earth, kind: Kind = F44 as Kind) {
    const { x, y, z, yaw } = kind.home ?? NOWHERE
    this.kind = kind
    this.earth = ground
    this.x = x
    this.y = y
    this.z = z
    this.yaw = yaw
    this.rpm = kind.idle
    this.wheels = [z, z, z, z]
    this.lift = { at: z / 100, v: 0 }
    this.doors = kind.doors.map(() => ({ swing: 0, goal: 0 }))
    this.home()
  }
  // Back to its own place. One that has none is gone until the next call.
  home() {
    const { home } = this.kind,
      { x, y, yaw } = home ?? NOWHERE
    this.place(x, y, yaw)
    this.out = !!home
  }
  // Whether one can meet it, see it and get in.
  get stands() {
    return this.here && this.out
  }
  // Whether a place is free for this car.
  free(x: number, y: number) {
    return (
      this.earth.free(x, y, this.kind.height) && !this.others.some((o) => o.stands && o.covers(x, y))
    )
  }
  covers(x: number, y: number) {
    return Math.hypot(x - this.x, y - this.y) < 360 && beside(this.kind.box, ...this.into(x, y)) < 0.04
  }
  // Puts the car down somewhere, at rest and with closed doors.
  place(x: number, y: number, yaw: number) {
    Object.assign(this, { x, y, yaw, ahead: 0, aside: 0, turn: 0, steer: 0, gear: 1 })
    this.rpm = this.kind.idle
    Object.assign(this, { reverse: false, parked: true, slowing: false, boost: 0, knock: 0 })
    this.eager = this.rest = 0
    this.asleep = false
    this.out = true
    this.push = { ahead: 0, aside: 0 }
    for (const d of this.doors) d.swing = d.goal = 0
    this.wheels.fill(this.earth.height(x, y) ?? (this.kind.home ?? NOWHERE).z)
    this.touch()
    const { z, pitch, roll } = this.plane()
    this.z = z
    this.lift = { at: z / 100, v: 0 }
    this.pitch = { at: pitch, v: 0 }
    this.roll = { at: roll, v: 0 }
  }
  get speed() {
    return Math.hypot(this.ahead, this.aside)
  }
  // From the car to the plan and back.
  at(side: number, ahead: number, { x, y, yaw } = this as { x: number; y: number; yaw: number }) {
    const [s, c] = [Math.sin(yaw) * 100, Math.cos(yaw) * 100]
    return [x - side * c + ahead * s, y - side * s - ahead * c] as [number, number]
  }
  into(x: number, y: number): [side: number, ahead: number] {
    const [dx, dy] = [(x - this.x) / 100, (y - this.y) / 100],
      [s, c] = [Math.sin(this.yaw), Math.cos(this.yaw)]
    return [-dx * c - dy * s, dx * s - dy * c]
  }
  // The outline on the plan, with the height of the car.
  rim() {
    const { outline, height } = this.kind
    return outline.map(([side, ahead]) => [...this.at(side, ahead), height] as [number, number, number])
  }
  private touch() {
    const [a, s] = [this.kind.wheelbase / 2, this.kind.track / 2]
    ;[
      [s, a],
      [-s, a],
      [s, -a],
      [-s, -a],
    ].forEach(([side, ahead], k) => {
      this.wheels[k] = this.earth.height(...this.at(side, ahead)) ?? this.wheels[k]
    })
  }
  // The ground below the car as a plane: height of its middle, nose up, left side up.
  plane() {
    const [fl, fr, rl, rr] = this.wheels,
      { wheelbase, track } = this.kind
    return {
      z: (fl + fr + rl + rr) / 4,
      pitch: Math.atan((fl + fr - rl - rr) / 200 / wheelbase),
      roll: Math.atan((fl + rl - fr - rr) / 200 / track),
    }
  }
  // One moment of driving. Returns whether anything moved.
  drive(dt: number, pedals: Pedals = REST, driver = false) {
    if (this.asleep && !driver) return false
    this.asleep = false
    const before = [
      this.x,
      this.y,
      this.yaw,
      this.lift.at,
      this.pitch.at,
      this.roll.at,
      this.steer,
      this.rpm,
    ]
    this.parked = !driver && this.speed < 0.3
    this.knock *= Math.exp(-6 * dt)
    // The brake of a car at rest becomes the throttle of the reverse gear.
    if (this.reverse ? pedals.gas > 0 && this.ahead > -0.4 : pedals.brake > 0 && this.ahead < 0.4) {
      this.waiting += dt
      if (this.waiting > 0.3) {
        this.reverse = !this.reverse
        this.waiting = 0
      }
    } else this.waiting = 0
    const [gas, brake] = this.reverse ? [pedals.brake, pedals.gas] : [pedals.gas, pedals.brake]
    this.slowing = driver && (brake > 0 || pedals.hand || (this.speed < 0.3 && !gas))
    const many = Math.max(1, Math.round(dt / STEP)),
      h = dt / many
    for (let k = 0; k < many; k++) this.step(h, gas, brake, pedals.steer, pedals.hand)
    for (const s of [this.lift, this.pitch, this.roll])
      if (Math.abs(s.v) < 2e-5 && this.speed === 0) s.v = 0
    const now = [
      this.x,
      this.y,
      this.yaw,
      this.lift.at,
      this.pitch.at,
      this.roll.at,
      this.steer,
      this.rpm,
    ]
    const moved = now.some((v, k) => Math.abs(v - before[k]) > 1e-5)
    if (!driver && !moved && this.speed === 0) {
      // Nothing of the last drive is left when somebody gets in again.
      this.asleep = true
      this.eager = this.rest = this.boost = this.waiting = 0
      this.push = { ahead: 0, aside: 0 }
    }
    return moved
  }
  private step(h: number, gas: number, brake: number, steer: number, hand: boolean) {
    const { kind } = this,
      { wheelbase, mass, radius } = kind,
      front = wheelbase / 2 - kind.cg,
      rear = wheelbase / 2 + kind.cg,
      speed = Math.abs(this.ahead),
      [firm, drag, thick = 0] = GRIP[this.earth.kind(this.x, this.y)],
      hold = firm * kind.hold[firm > 0.9 ? 0 : 1],
      ground = this.plane(),
      slope = Math.hypot(Math.tan(ground.pitch), Math.tan(ground.roll)),
      way = this.reverse ? -1 : 1
    // At speed a full turn of the wheel asks for no more than the tyres can give.
    const most = Math.min(
        kind.lock,
        Math.atan((wheelbase * hold * G) / Math.max(1, speed * speed)) + 0.055 / (1 + speed / 40),
      ),
      goal = steer * most,
      rate =
        (Math.abs(goal) < Math.abs(this.steer) || goal * this.steer < 0 ? 1.9 : 1.05) / (1 + speed / 28)
    this.steer += clamp(goal - this.steer, -rate * h, rate * h)

    // The engine: gear, speed of the crankshaft, thrust at the wheels.
    const ratio = (this.reverse ? kind.back : kind.gears[this.gear - 1]) * kind.final,
      geared = (speed / radius) * 9.549,
      turning = geared * ratio,
      stall = kind.idle + gas * kind.slip,
      wish = Math.max(turning, stall),
      slip = turning < stall ? 1 - turning / stall : 0
    this.rpm += (wish - this.rpm) * exp(this.shifting > 0 ? 14 : 22, h)
    if (!this.reverse) this.shift(h, gas, geared)
    this.boost += (gas - this.boost) * exp(kind.blow[gas > this.boost ? 0 : 1], h)
    let thrust = 0
    if (this.shifting <= 0.08 && turning < kind.redline + 150) {
      const torque = Math.min(
        lookup(kind.torque, this.rpm) * this.boost,
        this.reverse ? kind.backing : (kind.held[this.gear - 1] ?? kind.most),
      )
      thrust = (torque * (1 + kind.converter * slip) * ratio * kind.gain) / radius
    }
    if (speed > (this.reverse ? 9 : kind.top)) thrust = 0
    // The engine slows the car when the foot leaves the pedal.
    const coast = gas ? 0 : Math.min(1, speed / 2) * (18 + turning * 0.006) * ratio * 0.55

    // Weight on each axle, moved by braking and by throttle.
    const weight = mass * G * Math.cos(Math.atan(slope)),
      shift = clamp((mass * this.push.ahead * kind.tall) / wheelbase, -0.32 * weight, 0.32 * weight),
      load = [(weight * rear) / wheelbase - shift, (weight * front) / wheelbase + shift],
      grip = load.map((n) => n * hold),
      moving = Math.sign(this.ahead) || way,
      // Pulled on a straight way, the electric handbrake slows all four wheels. In a turn it leaves
      // the front ones free, so the tail comes round.
      foot = hand ? Math.max(brake, 0.6 * (1 - Math.min(1, Math.abs(this.steer) / 0.1))) : brake,
      stop = foot * kind.brakes * weight + coast / radius,
      // Nothing spins or locks: the car sees to that.
      long = kind.share.map((part, k) => {
        const own = way * thrust * part - moving * stop * (load[k] / weight),
          pulled = k && hand && speed > 0.1 ? -moving * grip[1] * 0.78 : own
        return clamp(pulled, -grip[k] * 1.08, grip[k] * kind.bite)
      })
    // Sideways each axle pushes back against the angle at which it slips.
    const [sin, cos] = [Math.sin(this.steer), Math.cos(this.steer)],
      fore = this.aside + front * this.turn,
      aft = this.aside - rear * this.turn,
      slips = [
        -Math.atan2(
          fore * cos - this.ahead * sin,
          Math.max(0.5, Math.abs(this.ahead * cos + fore * sin)),
        ),
        -Math.atan2(aft, Math.max(0.5, speed)),
      ],
      across = slips.map((a, k) => {
        const left = Math.sqrt(Math.max(0.06, 1 - (long[k] / grip[k] / 1.08) ** 2)),
          locked = k && hand && speed > 0.1 ? 0.42 : 1
        return grip[k] * left * locked * Math.sin(1.5 * Math.atan((k ? 11.5 : 9.5) * a))
      })
    // Everything together. Gravity pulls down the slope.
    const wind =
        kind.wind * this.ahead * speed + weight * (drag + thick * speed) * clamp(this.ahead * 3, -1, 1),
      force = [
        long[0] * cos - across[0] * sin + long[1] - wind - weight * Math.sin(ground.pitch),
        across[0] * cos + long[0] * sin + across[1] + weight * Math.sin(ground.roll),
      ]
    // Stability control: eases the car back when it turns much faster than the wheels ask for.
    const asked = (this.ahead * Math.tan(this.steer)) / (wheelbase * (1 + (speed / 24) ** 2)),
      hard = 5200 + Math.max(0, speed - 25) * 260,
      calm = hand || speed < 5 ? 0 : clamp(-(this.turn - asked) * 1.5 * hard, -hard, hard),
      moment = front * (across[0] * cos + long[0] * sin) - rear * across[1] + calm
    const [was, old] = [this.ahead, this.aside],
      gain = force[0] / mass + this.turn * this.aside
    let ahead = this.ahead + gain * h,
      aside = this.aside + (force[1] / mass - this.turn * this.ahead) * h,
      turn = this.turn + (moment / kind.inertia) * h
    // Brakes end at a standstill, they never push back.
    if (!gas && was * ahead < 0) ahead = 0
    if (!gas && Math.abs(ahead) < 0.3 && Math.hypot(aside, ahead) < 0.5 && slope < hold * 0.9)
      ahead = aside = turn = 0
    // When it hardly rolls the wheels lead and nothing slides.
    const slow = clamp((Math.abs(ahead) - 0.8) / 2.4, 0, 1),
      lead = (ahead * Math.tan(this.steer)) / wheelbase
    turn = lead + (turn - lead) * slow
    aside = lead * rear + (aside - lead * rear) * slow
    this.ahead = ahead
    this.aside = aside
    this.turn = turn
    const ease = exp(16, h)
    this.push.ahead += ((ahead - was) / h - this.turn * old - this.push.ahead) * ease
    this.push.aside += ((aside - old) / h + this.turn * was - this.push.aside) * ease
    if (this.speed || turn) this.move(h)
    this.settle(h, hand)
  }
  // Short gears with the foot down, long ones without hurry. After a hard run the gearbox keeps its
  // gear for a moment when the foot leaves the pedal, then takes the longer ones one by one.
  private shift(h: number, gas: number, geared: number) {
    this.shifting = Math.max(0, this.shifting - h)
    this.rest = gas ? 0 : this.rest + h
    if (gas > this.eager) this.eager += (gas - this.eager) * exp(40, h)
    else if (gas || this.rest > 0.5) this.eager += (gas - this.eager) * exp(0.6, h)
    if (this.shifting) return
    const { gears, final, redline, early } = this.kind,
      up = early + (redline - 250 - early) * this.eager ** 1.4,
      rpm = (gear: number) => geared * gears[gear - 1] * final
    let to = this.gear
    if (rpm(to) > up && to < gears.length) to++
    else while (to > 1 && rpm(to - 1) < Math.min(up * 0.78, redline * 0.86)) to--
    if (to === this.gear) return
    this.gear = to
    this.shifting = this.kind.shift
  }
  // The next place, unless a wall, a tree or a gate is there. Then the car bounces off.
  private move(h: number) {
    const { cg, mass, inertia, outline } = this.kind,
      [s, c] = [Math.sin(this.yaw), Math.cos(this.yaw)],
      aside = this.aside - cg * this.turn,
      next = {
        x: this.x + (this.ahead * s + aside * c) * 100 * h,
        y: this.y + (aside * s - this.ahead * c) * 100 * h,
        yaw: this.yaw + this.turn * h,
      }
    const free = (x: number, y: number) => this.free(x, y),
      hits = outline.filter(
        ([side, ahead]) => !free(...this.at(side, ahead, next)) && free(...this.at(side, ahead)),
      )
    if (!hits.length) {
      Object.assign(this, next)
      return
    }
    // The way out of the wall: toward the free places around the point that met it.
    const [cx, cy] = this.at(0, cg)
    let [vx, vy] = [this.ahead * s + this.aside * c, this.aside * s - this.ahead * c]
    for (const [side, ahead] of hits.slice(0, 4)) {
      const [px, py] = this.at(side, ahead, next)
      let [nx, ny] = [0, 0]
      for (let k = 0; k < 16; k++)
        for (const r of [9, 20]) {
          const [dx, dy] = [Math.cos((k * Math.PI) / 8), Math.sin((k * Math.PI) / 8)]
          if (free(px + dx * r, py + dy * r)) {
            nx += dx
            ny += dy
          }
        }
      let l = Math.hypot(nx, ny)
      if (l < 0.5) {
        ;[nx, ny] = [cx - px, cy - py]
        l = Math.hypot(nx, ny)
      }
      nx /= l
      ny /= l
      const [rx, ry] = [(px - cx) / 100, (py - cy) / 100],
        speed = [vx - this.turn * ry, vy + this.turn * rx],
        into = speed[0] * nx + speed[1] * ny
      if (into >= 0) continue
      const lever = rx * ny - ry * nx,
        hit = (-1.16 * into) / (1 / mass + lever ** 2 / inertia),
        // It scrapes along.
        [tx, ty] = [-ny, nx],
        along = speed[0] * tx + speed[1] * ty,
        arm = rx * ty - ry * tx,
        rub = clamp(-along / (1 / mass + arm ** 2 / inertia), -0.3 * hit, 0.3 * hit)
      vx += (hit * nx + rub * tx) / mass
      vy += (hit * ny + rub * ty) / mass
      this.turn += (lever * hit + arm * rub) / inertia
      this.knock = Math.max(this.knock, -into)
    }
    this.ahead = vx * s - vy * c
    this.aside = vx * c + vy * s
  }
  // Wheels on the ground and the body above them: it leans out of the turn, dives and squats.
  private settle(h: number, hand: boolean) {
    this.touch()
    const { z, pitch, roll } = this.plane(),
      { firm, radius, track, lean: soft } = this.kind,
      lean = {
        pitch: soft[0] * clamp(this.push.ahead, -12, 12),
        roll: -soft[1] * clamp(this.push.aside, -12, 12),
      }
    this.z = z
    pull(this.lift, z / 100, 10.5 * firm, 0.42, 0.055, h)
    pull(this.pitch, pitch + lean.pitch, 11 * firm, 0.45, 0.07, h)
    pull(this.roll, roll + lean.roll, 11.5 * firm, 0.45, 0.09, h)
    for (let k = 0; k < 4; k++) {
      const left = k % 2 ? -1 : 1,
        front = k < 2
      if (!front && hand) continue
      this.spin[k] +=
        ((this.ahead + left * this.turn * (track / 2)) / (front ? Math.cos(this.steer) : 1) / radius) *
        h
    }
  }

  // Ends of an open door: on the car and on the plan.
  private edge(k: number, swing: number): [[side: number, ahead: number], [number, number]] {
    const { side, hinge, long, way } = this.kind.doors[k],
      [s, a] = hinge,
      [far, near] = [long * Math.sin(swing), long * Math.cos(swing)]
    if (way === 'ray') {
      const [out, back] = slid(swing)
      return [
        [s + side * out, a - back],
        [s + side * out, a - back - long],
      ]
    }
    return [hinge, way === 'arka' ? [s - side * near, a - far] : [s + side * far, a - near]]
  }
  leaf(k: number, swing = this.doors[k].swing): [[number, number], [number, number]] {
    const [from, to] = this.edge(k, swing)
    return [this.at(...from), this.at(...to)]
  }
  private gap(k: number, x: number, y: number, swing?: number) {
    const [[ax, ay], [bx, by]] = this.leaf(k, swing),
      [dx, dy] = [bx - ax, by - ay],
      t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0, 1)
    return Math.hypot(x - ax - t * dx, y - ay - t * dy)
  }
  // Whether a step of a visitor meets the car or one of its doors. Away from it is always free.
  stops(x: number, y: number, from: { x: number; y: number; z: number }) {
    if (Math.abs(from.z - this.z) > 130 || Math.hypot(x - this.x, y - this.y) > 460) return false
    const { box } = this.kind,
      d = beside(box, ...this.into(x, y)) * 100
    if (d < BODY + 2 && d < beside(box, ...this.into(from.x, from.y)) * 100) return true
    return this.doors.some(({ swing }, k) => {
      if (swing < 0.06) return false
      const own = this.gap(k, x, y)
      return own < BODY && own < this.gap(k, from.x, from.y)
    })
  }
  // A wall or a bench ends the way of a door.
  private room(k: number, wide = this.kind.doors[k].wide ?? WIDE) {
    const { way } = this.kind.doors[k]
    for (let swing = 0.1; swing < wide; swing += 0.05) {
      const [[s, a], [u, b]] = this.edge(k, swing)
      for (const part of way === 'ray' ? [0.1, 0.5, 0.9] : [0.55, 0.86])
        if (!this.free(...this.at(s + (u - s) * part, a + (b - a) * part)))
          return Math.max(0, swing - 0.05)
    }
    return wide
  }
  // Whether something stands so close behind a closed door of the boot that it would hardly open.
  tight(k: number) {
    return this.kind.doors[k].way === 'arka' && !this.doors[k].goal && this.room(k, 0.8) < 0.8
  }
  open(k: number, open = !this.doors[k].goal) {
    this.doors[k].goal = open ? this.room(k) : 0
  }
  // Moves the doors. Whoever stands in the way of one steps back, or the door waits.
  swing(dt: number, visitor?: Visitor) {
    let moved = false
    this.doors.forEach((d, k) => {
      if (d.swing === d.goal) return
      const { side, way } = this.kind.doors[k]
      let next = d.swing + (d.goal - d.swing) * exp(way === 'ray' ? 3.4 : d.goal ? 5.5 : 6.5, dt)
      if (Math.abs(d.goal - next) < 0.006) next = d.goal
      if (visitor && Math.abs(visitor.z - this.z) < 130) {
        const { x, y } = visitor,
          free = this.gap(k, x, y, next)
        if (free < BODY && free < this.gap(k, x, y)) {
          // Out to the side and toward the tail, past the end of the door. Straight away from one
          // that slides, and from the doors of the boot.
          const [ax, ay] = this.at(0, 0),
            [bx, by] = this.at(
              way === 'arka' ? 0 : side,
              way === 'ray' ? 0 : way === 'arka' ? -1 : d.goal ? -0.35 : -0.8,
            ),
            l = Math.hypot(bx - ax, by - ay),
            step = (RETREAT * dt) / l
          visitor.slide?.((bx - ax) * step, (by - ay) * step)
          moved ||= visitor.x !== x || visitor.y !== y
          return
        }
      }
      d.swing = next
      moved = true
    })
    return moved
  }
  // The door within reach that a visitor looks at, and how straight.
  near({ x, y, z, yaw }: { x: number; y: number; z: number; yaw: number }) {
    return this.sight(x, y, z, yaw)?.[0]
  }
  sight(x: number, y: number, z: number, yaw: number): [door: number, view: number] | undefined {
    if (Math.abs(z - this.z) > 130) return
    let best: number | undefined,
      most = 0.55
    this.kind.doors.forEach(({ side, hinge, long, way }, k) => {
      // Those of the boot are opened from behind, not through the side of the car.
      if (way === 'arka' && this.into(x, y)[1] > hinge[1]) return
      const [[ax, ay], [bx, by]] = this.leaf(k),
        // Its handle is near the end, on one that slides near the front. Through an open door one also
        // sees the seat.
        grip = way === 'ray' ? 0.35 : 0.7,
        goals = [[ax + (bx - ax) * grip, ay + (by - ay) * grip]]
      if (this.doors[k].swing > 0.5)
        goals.push(this.at(side * 0.5, hinge[1] + (way === 'arka' ? 0.2 : -long * 0.55)))
      for (const [px, py] of goals) {
        const [dx, dy] = [px - x, py - y],
          d = Math.hypot(dx, dy)
        if (d > 165) continue
        const view = (dx * Math.sin(yaw) - dy * Math.cos(yaw)) / Math.max(1, d) - d / 900
        if (view > most) {
          most = view
          best = k
        }
      }
    })
    return best === undefined ? undefined : [best, most]
  }
  // Places beside the car where one can stand, the one at the given door first.
  *beside(k: number): Generator<[number, number]> {
    const { doors, box } = this.kind,
      { side, hinge } = doors[k],
      wide = box.side - 0.9,
      [nose, tail] = [box.middle + box.half - 2.18, box.middle - box.half + 2.3]
    for (const s of [side, -side])
      for (const a of [hinge[1] - 0.62, hinge[1] - 1.3, hinge[1] + 0.3, -1.9, 1.6])
        for (const w of [1.34, 1.55, 1.2]) yield this.at(s * (w + wide), a)
    for (const a of [tail - 2.8, nose + 2.7, tail - 3.3, nose + 3.2]) yield this.at(0, a)
  }
}

// The white Transit on the drive to the brick house. It belongs to the village, not to the cars of the
// house: nobody calls it, gets in or opens it, and it never leaves. The box of src/koy.ts keeps its
// place shut, its middle is the middle of the body.
export function parked() {
  const { at, a } = transit,
    car = new Car({ free: () => true, height: land, kind: () => 'beton' }, TRANSIT),
    yaw = ((a + 180) * Math.PI) / 180,
    [x, y] = car.at(0, -TRANSIT.box.middle, { x: at[0], y: at[1], yaw })
  car.place(x, y, yaw)
  car.asleep = true
  return car
}
