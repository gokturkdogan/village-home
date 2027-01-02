// Getting into a car, sitting in it, driving it and getting out again. src/araba.ts knows how a car
// moves, this file where the eye of the visitor is meanwhile and what the keys do.
import { Euler, Quaternion, Vector3 } from 'three'
import { Car, earth, type Pedals } from './araba.ts'
import { KINDS } from './araclar.ts'
import { WALLS, land, outside } from './cevre.ts'
import { fromHouses } from './koy.ts'
import { spot } from './cagir.ts'
import { Shutter, type Gates } from './gates.ts'
import { clamp, exp, type Walk } from './world.ts'

const ENTER = 1.15, // seconds from the ground to the seat
  WAIT = 0.45 // until the door is open wide enough
const smooth = (v: number) => {
  const t = clamp(v, 0, 1)
  return t * t * (3 - 2 * t)
}
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))
const seen = ([x, y]: readonly [number, number], z: number) =>
  new Vector3((x - 470) / 100, z / 100, (y - 425) / 100)

export class Ride {
  walker: Walk
  gates: Gates
  cars: Car[]
  car: Car // the one they sit in, or the last one
  seat = -1
  // On the way in or out: seconds since it began.
  moving: 'in' | 'out' | '' = ''
  time = 0
  start = { eye: new Vector3(), yaw: 0, pitch: 0 }
  outsideView = false
  // Where one looks, against the car.
  yaw = 0
  pitch = 0
  still = 0 // seconds without a look around
  // The camera behind the car: its direction and how far it can stay away.
  trail = { yaw: 0, away: 5.6, up: 0, slope: 0 }
  shake = 0
  clock = 0
  fresh = 0 // seconds for which a switch in the car still asks for pictures, also at rest
  shutAfter = 0
  shutter: Shutter
  constructor(walker: Walk, gates: Gates) {
    this.walker = walker
    this.gates = gates
    this.shutter = gates.all.find((g) => g instanceof Shutter)!
    const ground = earth(walker, gates)
    this.cars = KINDS.map((kind) => new Car(ground, kind))
    for (const car of this.cars) car.others = this.cars.filter((other) => other !== car)
    this.car = this.cars[0]
  }
  // Whether the model of any car has arrived.
  get here() {
    return this.cars.some((car) => car.here)
  }
  get inside() {
    return this.seat >= 0
  }
  get drives() {
    return this.seat === 0 && !this.moving
  }
  // Seen from behind the car, by its driver only.
  get behind() {
    return this.outsideView && this.drives
  }
  stops(x: number, y: number, from: { x: number; y: number; z: number }) {
    return this.cars.some((car) => car.stands && car.stops(x, y, from))
  }
  // The outlines of all cars, for the gates.
  rims() {
    return this.cars.flatMap((car) => (car.stands ? car.rim() : []))
  }
  // The car and its door that somebody on foot looks at.
  private near(): [car: Car, door: number] | undefined {
    const { x, y, z, yaw } = this.walker
    let best: [Car, number] | undefined,
      most = 0
    for (const car of this.cars) {
      const sight = car.stands ? car.sight(x, y, z, yaw) : undefined
      if (!sight || sight[1] <= most) continue
      most = sight[1]
      best = [car, sight[0]]
    }
    return best
  }

  // What E would do with a car: open or close the door one looks at, or the own one from the seat.
  door(): [car: Car, door: number] | undefined {
    if (this.moving) return
    if (!this.inside) return this.near()
    return this.car.speed < 0.3 ? [this.car, this.seat] : undefined
  }
  // The gate before the car, or behind it when it goes back.
  gate() {
    if (!this.drives) return
    const { z, yaw, kind } = this.car,
      [nose, tail] = kind.ends,
      ours = (ahead: number, turn: number) => {
        const [px, py] = this.car.at(0, ahead),
          found = this.gates.near({ x: px, y: py, z, yaw: yaw + turn })
        return found instanceof Shutter || found?.name === 'Araç kapısı' ? found : undefined
      }
    return this.car.reverse
      ? (ours(tail, Math.PI) ?? ours(nose, 0))
      : (ours(nose, 0) ?? ours(tail, Math.PI))
  }
  // The words on the button for E, and what it does.
  offer(): { text: string; act: () => void } | undefined {
    const gate = this.gate()
    if (gate)
      return { text: gate.object + (gate.goal ? ' kapat' : ' aç'), act: () => gate.toggle(this.car) }
    const found = this.door()
    if (!found) return
    const [car, k] = found,
      what = car.tight(k) ? ' açacak yer yok' : car.doors[k].goal ? ' kapat' : ' aç'
    return { text: car.kind.doors[k].object + what, act: () => car.open(k) }
  }
  // The car and the seat one would take now. Behind the doors of a boot there is none.
  private seated() {
    const found = this.inside ? undefined : this.near()
    return found && found[0].kind.doors[found[1]].eye ? found : undefined
  }
  free() {
    return this.seated()?.[1]
  }
  board() {
    const found = this.seated()
    if (!found) return
    const [car, k] = found,
      { walker } = this
    this.car = car
    this.seat = k
    this.moving = 'in'
    this.time = car.doors[k].swing > 0.7 ? WAIT : 0
    this.start = { eye: seen([walker.x, walker.y], walker.eye), yaw: walker.yaw, pitch: walker.pitch }
    this.yaw = this.pitch = this.still = 0
    walker.vx = walker.vy = 0
    car.open(k, true)
  }
  // Out through the own door. Where a wall is too near, another side will do.
  leave(at?: 'once') {
    if (!this.inside || (this.moving && at !== 'once') || (this.car.speed > 1.2 && at !== 'once'))
      return
    const { walker, car } = this
    car.ahead = car.aside = car.turn = 0
    if (at === 'once') {
      this.seat = -1
      this.moving = ''
      for (const d of car.doors) d.goal = 0
      return
    }
    const { position, turn } = this.view(),
      look = new Euler().setFromQuaternion(turn, 'YXZ')
    car.open(this.seat, true)
    for (const [x, y] of car.beside(this.seat)) {
      const near = (car.earth.height(x, y) ?? car.z) as number,
        z = walker.ground(x, y, near)
      if (
        z === -2000 ||
        this.gates.stops(x, y, { x: Infinity, y: Infinity, z }) ||
        this.blocked(x, y, z)
      )
        continue
      Object.assign(walker, { x, y, z, lift: z, eye: z + 153, vx: 0, vy: 0, bob: 0 })
      break
    }
    walker.yaw = -look.y
    walker.pitch = clamp(look.x, -0.5, 0.35)
    this.start = { eye: position, yaw: walker.yaw, pitch: look.x }
    this.moving = 'out'
    this.time = 0
  }
  // Puts a visitor beside a car, looking at it, and brings all cars back to their places.
  visit(car = this.car) {
    const { walker } = this
    this.leave('once')
    this.car = car
    for (const [x, y] of car.beside(0)) {
      const z = walker.ground(x, y, car.earth.height(x, y) ?? car.z)
      if (z === -2000 || this.blocked(x, y, z)) continue
      walker.spawn(x, y, z)
      walker.yaw = Math.atan2(car.x - x, y - car.y)
      walker.pitch = -0.3
      return
    }
  }
  fetch() {
    this.leave('once')
    for (const car of this.cars) car.home()
  }
  // Brings a car to a visitor on foot. Returns where it stands now.
  call(car = this.car) {
    const to = car.here && !this.inside ? spot(car, this.walker) : undefined
    if (to) {
      car.place(to.x, to.y, to.yaw)
      this.car = car
    }
    return to
  }
  private blocked(x: number, y: number, z: number) {
    return this.stops(x, y, { x: x + 1e4, y, z })
  }
  // A key that means something only in the car. Returns whether it did.
  press(code: string) {
    if (code === 'KeyF') {
      if (this.inside) this.leave()
      else this.board()
      return true
    }
    if (!this.drives) return false
    if (code === 'KeyV') {
      this.outsideView = !this.outsideView
      this.fresh = 0.12
      this.yaw = this.pitch = 0
      this.trail = { yaw: this.car.yaw, away: 5.6, up: this.car.z / 100, slope: this.car.pitch.at }
      return true
    }
    if (code === 'KeyL') {
      this.car.lamps = !this.car.lamps
      this.fresh = 0.12
      return true
    }
    return false
  }
  look(x: number, y: number) {
    this.yaw = this.behind ? wrap(this.yaw + x) : clamp(this.yaw + x, -2.5, 2.5)
    this.pitch = clamp(this.pitch - y, this.behind ? -0.5 : -1.1, this.behind ? 0.28 : 0.7)
    this.still = 0
  }

  // One moment. Returns whether anything moved.
  update(dt: number, pedals?: Pedals) {
    const { walker, car } = this
    let moved = this.fresh > 0
    this.fresh -= dt
    for (const other of this.cars)
      if (other !== car && other.stands) {
        moved = other.drive(dt) || moved
        moved = other.swing(dt, this.inside ? undefined : walker) || moved
      }
    if (!car.stands) return moved
    this.clock += dt
    if (this.moving) {
      this.time += dt
      moved = true
      if (this.time > ENTER + WAIT) {
        if (this.moving === 'in') car.open(this.seat, false)
        else {
          // The door falls shut behind whoever got out.
          this.shutAfter = this.seat + 1
          this.seat = -1
        }
        this.moving = ''
      }
    }
    const drives = this.drives,
      from = [car.x, car.y]
    moved = car.drive(dt, drives ? pedals : undefined, drives) || moved
    if (drives && car.speed > 1.5) for (const d of car.doors) d.goal = 0
    if (this.shutAfter && !this.inside) {
      car.open(this.shutAfter - 1, false)
      this.shutAfter = 0
    }
    moved = car.swing(dt, this.inside ? undefined : walker) || moved
    if (!this.inside) return moved
    // Whoever sits in the car goes where it goes: names, gates and plants follow.
    const gone = Math.hypot(car.x - from[0], car.y - from[1])
    if (!this.moving || this.moving === 'in') {
      walker.x = car.x
      walker.y = car.y
      walker.z = walker.lift = car.z
      walker.yaw = car.yaw + this.yaw
      walker.travel += gone
      walker.vx = gone / dt
      walker.vy = 0
    }
    // The head turns back to the road after a while.
    this.still += dt
    if (drives && this.still > 1.6 && car.speed > 2 && (this.yaw || this.pitch)) {
      this.yaw -= this.yaw * exp(3, dt)
      this.pitch -= this.pitch * exp(3, dt)
      if (Math.hypot(this.yaw, this.pitch) < 0.002) this.yaw = this.pitch = 0
      moved = true
    }
    this.shake += (Math.min(1, car.knock / 5) - this.shake) * exp(18, dt)
    if (this.behind) moved = this.chase(dt) || moved
    return moved
  }
  // The camera behind the car swings after it and comes closer before walls.
  private chase(dt: number) {
    const { car, trail } = this,
      was = Object.values(trail),
      back = car.reverse && car.ahead < -1 ? 0.35 : 1
    trail.yaw += wrap(car.yaw - trail.yaw) * exp((2.2 + car.speed * 0.12) * back, dt)
    trail.up += (car.lift.at - trail.up) * exp(9, dt)
    trail.slope += (car.pitch.at - trail.slope) * exp(2.5, dt)
    const yaw = trail.yaw + this.yaw,
      want = car.kind.chase[0] + Math.min(1.5, car.speed * 0.035)
    let room = 1.4
    for (; room < want; room += 0.2) {
      const [x, y] = [car.x - Math.sin(yaw) * room * 100, car.y + Math.cos(yaw) * room * 100]
      if (this.walled(x, y)) break
    }
    room = Math.max(1.6, Math.min(want, room) - 0.35)
    trail.away += (room - trail.away) * exp(room < trail.away ? 14 : 2.5, dt)
    return Object.values(trail).some((v, k) => Math.abs(v - was[k]) > 1e-4)
  }
  private walled(x: number, y: number) {
    const inYard = !outside(x, y),
      edge = Math.min(
        Math.abs(x - WALLS.x[0]),
        Math.abs(x - WALLS.x[1]),
        Math.abs(y - WALLS.y[0]),
        Math.abs(y - WALLS.y[1]),
      )
    if (edge < 40 && (x < -713 || x > -279 || y < 1600)) return inYard || edge < 30
    if (!inYard) return fromHouses(x, y) < 40
    // In the garage and under its door, then the yard before the house.
    if (y > 905 && y < 975 && this.shutter.lift < 200) return true
    if (y < 975) return x < -672 || x > -130 || y < 205 || (y > 905 && (x < -640 || x > -322))
    return false
  }

  // Where the eye is, in metres of the scene, and which way it looks.
  view(): { position: Vector3; turn: Quaternion } {
    const { car } = this,
      tremble = this.shake * 0.05 * Math.sin(this.clock * 61)
    if (this.behind) {
      const yaw = this.trail.yaw + this.yaw,
        far = this.trail.away,
        // It follows the slope of the road. With a wall close behind, it rises to see over the roof.
        pitch = this.pitch - 0.19 + this.trail.slope * 0.8 - clamp((4.6 - far) / 3, 0, 1) * 0.5,
        middle = seen(car.at(0, 0.15), (this.trail.up + car.kind.chase[1]) * 100),
        position = middle.clone()
      position.x -= Math.sin(yaw) * Math.cos(pitch) * far
      position.z += Math.cos(yaw) * Math.cos(pitch) * far
      position.y -= Math.sin(pitch) * far
      // Never below the ground, nor through the ceiling of the garage.
      const [px, py] = [position.x * 100 + 470, position.z * 100 + 425],
        floor = outside(px, py) ? land(px, py) / 100 : -0.46
      position.y = Math.max(position.y, floor + 0.45) + tremble
      if (px > -700 && px < -100 && py > 170 && py < 1000) position.y = Math.min(position.y, 1.9)
      // It looks a little over the roof, where the road is.
      const down = Math.atan2(
        middle.y - position.y,
        Math.hypot(middle.x - position.x, middle.z - position.z),
      )
      return { position, turn: new Quaternion().setFromEuler(new Euler(down + 0.01, -yaw, 0, 'YXZ')) }
    }
    const { eye = [0, 0, 0], side } = car.kind.doors[Math.max(0, this.seat)],
      body = new Quaternion().setFromEuler(
        new Euler(-car.pitch.at, Math.PI - car.yaw, car.roll.at, 'YXZ'),
      ),
      seat = seen([car.x, car.y], car.lift.at * 100).add(
        // The head gives way a little when the car pushes.
        new Vector3(
          eye[0] + clamp(car.push.aside, -9, 9) * 0.004 * (this.drives ? 1 : 0.6),
          eye[1] + tremble,
          eye[2] - clamp(car.push.ahead, -9, 9) * 0.005,
        ).applyQuaternion(body),
      ),
      sit = body
        .clone()
        // The model looks along +z, the camera along −z.
        .multiply(new Quaternion().setFromEuler(new Euler(0, Math.PI - this.yaw, 0)))
        .multiply(new Quaternion().setFromEuler(new Euler(this.pitch - 0.1, 0, 0)))
    if (!this.moving) return { position: seat, turn: sit }
    const into = this.moving === 'in',
      // First the door opens, then one goes down and in.
      t = clamp((this.time - WAIT) / ENTER, 0, 1),
      k = into ? t : 1 - t,
      { walker } = this,
      ground = into ? this.start.eye : seen([walker.x, walker.y], walker.eye),
      stand = new Quaternion().setFromEuler(
        new Euler(
          into ? this.start.pitch : walker.pitch,
          -(into ? this.start.yaw : walker.yaw),
          0,
          'YXZ',
        ),
      ),
      // Beside the opening, before one leans in.
      gate = seen(
        car.at(side * (car.kind.box.side + 0.12), eye[2] + 0.28),
        car.lift.at * 100 + eye[1] * 100 + 9,
      ),
      q = smooth(k),
      position = ground
        .clone()
        .multiplyScalar((1 - q) ** 2)
        .addScaledVector(gate, 2 * q * (1 - q))
        .addScaledVector(seat, q * q)
    return { position, turn: stand.slerp(sit, smooth(k * 1.1)) }
  }
}
