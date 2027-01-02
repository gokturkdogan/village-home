// What the chihuahua wants. It rests beside its house. Whoever comes home after a while it awaits at
// the gate, or runs to where they are, and greets. Then it stays a little to be told something, and
// told nothing it goes back to its place. Told to come along it follows through the house and the
// garden and shows its love as soon as somebody stands still, until they leave. It also sits, lies
// down, gives its paw and comes for a whistle: src/komut.ts asks for that. It opens the doors it may
// open with a paw and they fall shut behind it. At a closed bathroom it waits. Nothing here draws:
// src/kopek.ts does, src/ses-kopek.ts lets it be heard. Plan centimetres and seconds.
import type { Car } from './araba.ts'
import { fromWalls, outside } from './cevre.ts'
import { Gate, type Gates } from './gates.ts'
import { calm, type Wish } from './kopek-beden.ts'
import { Paths, type Route, type Spot } from './kopek-yol.ts'
import { clamp, exp, room, type Walk } from './world.ts'

// Where it lives, beside the dog house, looking to the house and to whoever comes from there.
export const KENNEL = { x: 1796, y: 1562, z: -49, yaw: Math.atan2(-Math.cos(0.6), Math.sin(0.6)) }
const NONE = -2000,
  BODY = 13, // free space it needs around a leaf
  RUN = 480,
  TROT = 230,
  AGAIN = 20, // seconds away before one is greeted like somebody lost
  TIRED = 26, // seconds somebody stands still until it lies down
  ASLEEP = 62,
  WAIT = 20, // seconds it stays with somebody who called it and tells it nothing
  REACH = 700 // centimetres from which it can be told something
// Where it awaits somebody behind the two gates of the garden, clear of their leaves.
const PORCH = [
  { x: 271, y: 1525, z: -47 },
  { x: -496, y: 1440, z: -46 },
]
export type Visitor = Pick<Walk, 'x' | 'y' | 'z' | 'yaw' | 'pitch'>
type Ride = {
  inside: boolean
  cars: Pick<Car, 'x' | 'y' | 'z' | 'speed' | 'stands'>[]
  stops: (x: number, y: number, from: Spot) => boolean
}
export type Call = 'hav' | 'sızlan'
// What it can be told.
export type Order = 'takip' | 'otur' | 'yat' | 'pati' | 'göbek' | 'yuva'
type Mode = 'yuva' | 'kapı' | 'koş' | 'selam' | 'yanında' | 'bekle' | 'dön'
// What it does to show its love, and how long.
const ACTS = {
  otur: 5,
  pati: 4.6,
  kalk: 1.9,
  tur: 1.7,
  eğil: 2.4,
  göbek: 6,
  sürtün: 4.5,
  koştur: 3.8,
  silkin: 0.9,
} as const
// Two of them go around the visitor: along their legs, and in wide happy laps. Centimetres, radians a
// second and centimetres a second.
const LAPS: Partial<Record<keyof typeof ACTS, [r: number, turn: number, speed: number]>> = {
  sürtün: [47, 1.75, 125],
  koştur: [165, 2.1, 360],
}
type Act = keyof typeof ACTS
const GREETING: Act[] = ['kalk', 'tur', 'kalk', 'koştur', 'sürtün', 'eğil', 'pati']
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a)),
  // The way one looks from `a` to `b`.
  toward = (a: { x: number; y: number }, b: { x: number; y: number }) =>
    Math.atan2(b.x - a.x, a.y - b.y)

export class Mind {
  walker: Walk
  gates: Gates
  ride: Ride
  paths: Paths
  chance: () => number
  x = KENNEL.x
  y = KENNEL.y
  z = KENNEL.z
  yaw = KENNEL.yaw
  vx = 0
  vy = 0
  turn = 0
  speed = 0
  wish: Wish = calm()
  mode: Mode = 'yuva'
  // Calls since somebody last listened, with how loud each is.
  calls: { what: Call; loud: number }[] = []
  act?: { name: Act; t: number; side: number; from: number }
  acts: Act[] = []
  last?: Act
  dt = 0
  clock = 0
  since = 0 // seconds in this mode
  heard = 0 // seconds since it noticed that somebody came home
  away = Infinity // seconds since somebody was at home
  out = 0 // seconds they are outside of the walls
  stood = 0 // seconds the visitor stands still
  breath = 0 // 0 to 1, out of it after a run
  joy = 0 // 0 to 1
  barks = 0 // still to come
  bark = 0 // seconds until the next one
  open = 0 // seconds its mouth stays open
  whine = 0
  blink = 2
  wait = 0 // seconds it stands before a door
  caught = 0 // seconds it runs against something
  side = 1 // of the visitor it runs on
  home = false // whether the visitor is inside the walls
  follows = false // told to come along
  stays: 'otur' | 'yat' = 'otur' // how it waits where it was told to
  linger = 0 // seconds it still stays with somebody who told it nothing
  called = 0 // seconds until it sets out for a whistle
  heeds = false // somebody is about to tell it something
  watched = false // somebody looks at it
  turns = false // after somebody who went behind it
  was = { x: 0, y: 0, yaw: 0, vx: 0, vy: 0, fresh: true }
  route?: Route
  end?: Spot
  ask?: { search: Generator<undefined, Route>; to: Spot; near: number }
  rest = 0 // seconds until the next search
  tried = '' // how the doors stood at the last one
  pause = 0 // seconds until the next act
  slotted?: Spot // where it runs beside somebody who walks
  hold = 0 // seconds it keeps to that
  stage?: Spot & { yaw: number; pitch: number; px: number; py: number }
  opened = new Set<Gate>()
  constructor(walker: Walk, gates: Gates, ride: Ride, chance = Math.random) {
    this.walker = walker
    this.gates = gates
    this.ride = ride
    this.chance = chance
    this.paths = new Paths((x, y, z) => walker.ground(x, y, z))
  }
  get asleep() {
    return this.wish.pose === 'uyu' && this.since > 2 && this.wish.lids > 0.9
  }
  get place() {
    const [level, name] = room(this.x, this.y, this.z)
    if (name === 'Sinema odası') return 'sinema'
    return (level > 0 && level < 4) || name === 'Sauna' ? 'içeri' : 'dışarı'
  }
  get indoors() {
    return this.place !== 'dışarı'
  }
  // What it was told last and still does.
  get order(): Order | undefined {
    if (this.mode === 'bekle') return this.stays
    if (this.mode === 'yuva' || this.mode === 'dön') return 'yuva'
    return this.follows ? 'takip' : undefined
  }
  // Whether the visitor looks at it, with nothing between them. `slack` is for eyes that are led by a
  // finger.
  aimed(slack = 0) {
    const { walker: w } = this,
      [dx, dy, dz] = [this.x - w.x, this.y - w.y, this.z + 16 - w.eye],
      far = Math.hypot(dx, dy, dz)
    if (!this.home || this.ride.inside || far > REACH) return false
    const along =
        (dx * Math.sin(w.yaw) - dy * Math.cos(w.yaw)) * Math.cos(w.pitch) + dz * Math.sin(w.pitch),
      beside = Math.sqrt(Math.max(0, far * far - along * along))
    if (along < 0 || beside > 24 + (0.05 + slack) * far) return false
    return this.sees(w)
  }
  // Whether nothing but furniture stands between. The ground does not tell a table from a wall, but
  // round a table it is not far, and nobody sees round a wall. So it tries some steps aside, too.
  private sees(w: Spot) {
    const ends = (a: Spot, x: number, y: number, z: number) => {
        const high = this.straight(a, x, y)
        return high !== NONE && Math.abs(high - z) < 60 ? { x, y, z: high } : undefined
      },
      [dx, dy] = [this.x - w.x, this.y - w.y],
      far = Math.hypot(dx, dy)
    if (
      Math.abs(this.z - w.z) < 60 &&
      room(w.x, w.y, w.z).join() === room(this.x, this.y, this.z).join()
    )
      return true
    if (ends(w, this.x, this.y, this.z)) return true
    for (const part of [0.5, 0.25, 0.75])
      for (const aside of [45, -45, 90, -90]) {
        const at = ends(
          w,
          w.x + dx * part - (dy / far) * aside,
          w.y + dy * part + (dx / far) * aside,
          w.z,
        )
        if (at && ends(at, this.x, this.y, this.z)) return true
      }
    return false
  }
  obey(order: Order) {
    this.called = this.away = this.stood = 0
    if (order === 'pati' || order === 'göbek') {
      // It shows that where it was told to stay, else it comes before one's feet first.
      if (this.mode !== 'bekle') this.go('yanında')
      this.linger = WAIT
      this.since = 0
      this.act = undefined
      this.acts = [order]
      return
    }
    this.follows = order === 'takip'
    if (order === 'takip') {
      this.go('yanında')
      this.joy = 1
      this.yap(1)
    } else if (order === 'yuva') this.go('dön')
    else {
      this.go('bekle')
      this.stays = order
      this.since = 0
      this.act = undefined
      this.acts = []
    }
  }
  // A whistle. Returns whether it hears it: only inside of the walls.
  call() {
    if (!this.home) return false
    this.called ||= 0.35 + 0.35 * this.chance()
    return true
  }
  ground = (x: number, y: number) => {
    const h = this.walker.ground(x, y, this.z)
    return h === NONE ? this.z : h
  }
  // Doors it opens with a paw. The garden stays shut, the sauna is too hot, and a bathroom is private.
  private may(g: Gate) {
    return g.out === undefined && !/^(Bahçe|Araç|Sıcak oda)|WC|[Bb]anyo/.test(g.name)
  }
  private hurdle = (x: number, y: number, z: number) => {
    for (const g of this.gates.all) {
      if (g.floor !== undefined && Math.abs(z - g.floor) > 100) continue
      if (g.gap(x, y) >= BODY) continue
      if (g instanceof Gate && !g.goal && this.may(g)) return 70
      return Infinity
    }
    return this.ride.stops(x, y, { x: x + 1e4, y, z }) ? Infinity : 0
  }
  // Whether a door of this storey sweeps over a place, all the way from `from` to `to`.
  private swept(g: Gate, x: number, y: number, from: number, to: number, room = 26) {
    for (let k = 0; k <= 6; k++) if (g.gap(x, y, from + ((to - from) * k) / 6) < room) return true
    return false
  }
  // Where nobody has to wait for it: in no doorway.
  private aside(x: number, y: number, z: number) {
    return !this.gates.all.some(
      (g) =>
        g instanceof Gate &&
        (g.floor === undefined || Math.abs(z - g.floor) < 100) &&
        (this.swept(g, x, y, 0, 1.5) || this.swept(g, x, y, 0, -1.5)),
    )
  }
  // Out of the way of a door somebody moves, as far as there is room.
  private dodge(): Spot | undefined {
    for (const g of this.gates.all) {
      if (!(g instanceof Gate) || g.swing === g.goal) continue
      if (g.floor !== undefined && Math.abs(this.z - g.floor) > 100) continue
      if (!this.swept(g, this.x, this.y, g.swing, g.goal)) continue
      const near = g.gap(this.x, this.y),
        through = (x: number, y: number) => (g.gap(x, y) < Math.min(BODY, near) ? Infinity : 0)
      for (const away of [30, 50, 75, 105, 140])
        for (let k = 0; k < 16; k++) {
          const a = this.yaw + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (Math.PI / 8),
            [x, y] = [this.x + away * Math.sin(a), this.y - away * Math.cos(a)],
            z = this.paths.line(this, x, y, through)
          if (z !== NONE && !this.swept(g, x, y, g.swing, g.goal)) return { x, y, z }
        }
    }
  }
  // Whether it can go straight to a place, and how high that is.
  private straight(a: Spot, x: number, y: number) {
    return this.paths.line(a, x, y, this.hurdle)
  }
  private say(what: Call, loud = 1) {
    this.calls.push({ what, loud })
    if (what === 'hav') this.open = 0.13
  }
  private yap(times: number) {
    if (!this.barks) this.bark = Math.min(this.bark, 0.05)
    this.barks = Math.max(this.barks, times)
  }
  private go(mode: Mode) {
    if (mode === this.mode) return
    this.mode = mode
    this.since = 0
    this.act = undefined
    this.acts = []
    this.stage = this.slotted = undefined
    this.route = this.ask = this.end = undefined
    this.rest = 0
  }

  // One moment. `dt` in seconds.
  update(dt: number, visitor: Visitor = this.walker) {
    const { was } = this,
      wish = this.wish
    if (dt <= 0) return
    this.dt = dt
    this.clock += dt
    this.since += dt
    this.rest -= dt
    const jumped = was.fresh || Math.hypot(visitor.x - was.x, visitor.y - was.y) > 60 + 900 * dt
    if (jumped) was.vx = was.vy = 0
    else {
      was.vx += ((visitor.x - was.x) / dt - was.vx) * exp(12, dt)
      was.vy += ((visitor.y - was.y) / dt - was.vy) * exp(12, dt)
    }
    const pace = Math.hypot(was.vx, was.vy)
    this.stood = jumped || pace > 12 ? 0 : this.stood + dt
    Object.assign(was, { x: visitor.x, y: visitor.y, yaw: visitor.yaw, fresh: false })

    // Somebody is at home from the gate on, and gone some steps outside of it.
    const inside = (this.home = !outside(visitor.x, visitor.y))
    this.out = inside ? 0 : this.out + dt
    const here =
        inside ||
        (this.mode !== 'yuva' &&
          this.mode !== 'dön' &&
          this.out < 9 &&
          fromWalls(visitor.x, visitor.y) < 200),
      far = Math.hypot(visitor.x - this.x, visitor.y - this.y),
      level = Math.abs(visitor.z - this.z) < 60
    this.away = here ? this.away : this.away + dt
    const missed = this.away > AGAIN
    if (missed) this.follows = false
    if (this.called > 0 && (this.called -= dt) <= 0 && inside && !this.ride.inside) {
      this.stood = 0
      this.linger = WAIT
      this.yap(1)
      if (this.mode !== 'selam') this.go('koş')
    }
    // Told nothing it goes home, later while they look at it.
    if (this.mode === 'yanında' && !this.follows && !this.heeds && !this.acts.length) {
      this.linger -= dt * (this.watched ? 0.3 : 1)
      if (this.linger < 0 && (!this.act || this.act.name === 'otur')) this.go('dön')
    }

    Object.assign(wish, { pose: 'dur', paw: 0, sniff: 0, shake: 0, hop: 0, ears: 0.2, lids: 0 })
    wish.look = [0, 0, 0]
    wish.wag = 0.25
    let to: Spot | undefined,
      fast = 0,
      near = 20,
      face: number | undefined

    if (this.heeds || this.called > 0) {
      // All ears.
      this.act = undefined
      this.look(visitor, 1)
      wish.ears = 1
      wish.wag = 0.7
      wish.pose = this.mode === 'bekle' ? this.stays : this.mode === 'yuva' ? 'otur' : 'dur'
      if (wish.pose === 'dur') face = toward(this, visitor)
    } else if (this.mode === 'yuva') {
      const gate = missed && this.porch(visitor, 650)
      if (gate || (here && (missed || this.follows))) {
        // It hears them first, then it is off.
        this.look(visitor, 1)
        wish.ears = 1
        wish.wag = 0.8
        if (!this.heard) this.yap(2)
        this.heard += dt
        if (this.heard > 0.5) this.go(gate ? 'kapı' : 'koş')
      } else {
        this.heard = 0
        const passes = !inside && fromWalls(visitor.x, visitor.y) < 700 && far < 1300
        if (passes) {
          // Somebody walks by on the road.
          this.look(visitor, 1)
          wish.ears = 1
          wish.wag = 0.7
          this.since = Math.min(this.since, 3)
          if (this.bark < -3.5 && this.chance() < dt) this.yap(2 + Math.floor(this.chance() * 2))
        } else if (inside && level && far < 420 && this.stood < TIRED) {
          // Somebody comes to see it.
          this.look(visitor, 1)
          wish.pose = 'otur'
          wish.ears = 0.6
          wish.wag = 0.8
          this.since = Math.min(this.since, 3)
        } else if (this.since > 3 + TIRED) this.sleep(this.since - 3 - TIRED)
        else if (this.since > 3) {
          wish.pose = 'yat'
          wish.wag = 0
          wish.look = [0.5 * Math.sin(this.clock * 0.21), 0, 0]
        }
        face = KENNEL.yaw
      }
    } else if (this.mode === 'kapı') {
      // It awaits them behind the gate and can hardly stand still.
      const at = this.porch(visitor, 1000)
      if (inside) this.go('koş')
      else if (!at) this.go('dön')
      else {
        this.look(visitor, 1)
        wish.ears = 0.6
        wish.wag = 1
        if (Math.hypot(at.x - this.x, at.y - this.y) > 30) {
          to = at
          fast = RUN
          near = 16
        } else {
          face = toward(this, visitor)
          if (this.since > TIRED) wish.pose = 'otur'
          else wish.hop = 0.03 * Math.max(0, Math.sin(this.clock * 9) * Math.sin(this.clock * 1.3))
          if (this.bark < -1.4 && this.chance() < dt) this.yap(1 + Math.floor(this.chance() * 2))
        }
      }
    } else if (this.mode === 'dön') {
      if (inside && (missed || this.follows)) this.go('koş')
      else if (Math.hypot(this.x - KENNEL.x, this.y - KENNEL.y) < 14) this.go('yuva')
      else {
        // A last look after them.
        if (!inside && this.since < 2.2 && far < 900) {
          this.look(visitor, 1)
          face = toward(this, visitor)
          wish.ears = 1
          if (this.since < dt * 1.5) this.say('sızlan')
        } else {
          to = KENNEL
          fast = TROT + 60
          near = 8
        }
      }
    } else if (!here) this.go('dön')
    else if (this.mode === 'bekle') face = this.stay(dt, visitor, far, level)
    else if (!inside) {
      // They stand outside of the gate: it looks after them from where it is, and would come along.
      this.act = undefined
      this.look(visitor, 1)
      face = toward(this, visitor)
      wish.ears = 1
      wish.wag = 0.5
      if (this.out > 2.5 && this.out - dt <= 2.5) this.say('sızlan')
    } else if (this.ride.inside) {
      // It keeps away from a car and sits down to watch.
      this.act = undefined
      if (!this.follows && !missed) this.go('dön')
      else if (far > 560 || !level) {
        to = visitor
        fast = RUN * 0.7
        near = 420
      } else {
        wish.pose = 'otur'
        this.look(visitor, 0.6)
        wish.wag = 0.5
        if (this.stood < 0.1 && this.bark < -5 && this.chance() < dt * 0.5) this.yap(1)
      }
    } else if (this.mode === 'koş') {
      const seen = level && far < 210 && this.straight(this, visitor.x, visitor.y) !== NONE
      wish.ears = far > 400 ? -0.6 : 0.6
      wish.wag = 1
      if (seen) {
        this.away = 0
        this.linger = WAIT
        this.go(missed ? 'selam' : 'yanında')
        if (missed) {
          this.acts = GREETING.slice()
          this.joy = 1
          this.yap(3)
        }
      } else {
        // As long as it does not see them there is a door between, however near they are.
        to = visitor
        fast = RUN
        if (this.bark < -1.6 && this.chance() < dt * 0.8) this.yap(1)
      }
    } else {
      const moving = pace > 22 || this.stood < 0.35
      if (
        this.mode === 'selam' &&
        ((moving && this.since > 2.5 && pace > 60) || (!this.acts.length && !this.act))
      ) {
        // Some steps along with whoever walks on, or a moment of waiting.
        this.linger = moving ? 12 : 7
        this.go('yanında')
      }
      if (moving && this.mode !== 'selam') {
        this.act = undefined
        // The place ahead holds for a moment, so it does not run to and fro where the walls are many.
        if (!this.slotted || (this.hold -= dt) <= 0) {
          this.slotted = this.slot(visitor, pace)
          this.hold = 0.22
        }
        let slot = this.slotted
        // Behind them round a corner it runs after their heels, not some other way round.
        if (
          far > 45 &&
          this.straight(this, slot.x, slot.y) === NONE &&
          this.straight(this, visitor.x, visitor.y) !== NONE
        )
          slot = { x: visitor.x, y: visitor.y, z: visitor.z }
        const off = Math.hypot(slot.x - this.x, slot.y - this.y)
        to = slot
        near = 26
        fast = clamp(pace + 2.6 * (off - 30), 60, RUN)
        wish.wag = 0.55 + 0.45 * this.joy
        wish.ears = 0.4
        if (off < 130) this.look(visitor, 0.55)
      } else {
        const stage = this.show(visitor),
          off = Math.hypot(stage.x - this.x, stage.y - this.y)
        wish.wag = 0.5 + 0.5 * this.joy
        this.look(visitor, 1)
        face = toward(this, visitor)
        if (this.act) this.play(dt, visitor, far)
        else if (off > (this.stood > TIRED ? 90 : 32) || !level) {
          to = stage
          near = 16
          fast = clamp(60 + 3 * off, 110, level ? 330 : RUN)
        } else if (Math.abs(wrap(face - this.yaw)) < 0.3 && this.speed < 20) this.choose(dt, far)
        const lap = this.act && LAPS[this.act.name]
        if (lap) {
          const a = this.act!,
            [r, pace, speed] = lap,
            turn = a.from + a.side * a.t * pace,
            spot = { x: visitor.x + r * Math.cos(turn), y: visitor.y + r * Math.sin(turn) }
          face = undefined
          if (this.straight({ ...visitor }, spot.x, spot.y) === NONE) this.act = undefined
          else {
            to = { ...spot, z: this.z }
            near = 4
            fast = speed
            this.look(visitor, 0.4)
          }
        }
      }
    }
    this.behave(dt)
    this.move(dt, to, near, fast, face, visitor)
    this.shut(visitor)
    // Out of breath after a run, and a little whenever it is happy.
    this.breath = clamp(
      this.breath + (this.speed > 260 ? 0.3 : this.speed > 120 ? 0.02 : -0.05) * dt,
      0,
      1,
    )
    this.joy = Math.max(0, this.joy - dt / 45)
    const pants =
      this.breath > 0.22 && wish.pose !== 'uyu' && !(this.mode === 'yuva' && this.breath < 0.3)
    wish.tongue = pants ? 1 : 0
    wish.mouth = this.open > 0 ? 1 : pants ? 0.3 : 0
  }

  // The place behind the garden gate somebody stands before.
  private porch(visitor: Visitor, reach: number) {
    if (this.home || this.ride.inside) return
    const far = PORCH.map(({ x }) => Math.hypot(visitor.x - x, visitor.y - 1720)),
      least = Math.min(...far)
    return least < reach ? PORCH[far.indexOf(least)] : undefined
  }
  // It stays where it was told to, and turns only after somebody who goes behind it. Told nothing else
  // for long it lies down and sleeps. Returns where it turns to.
  private stay(dt: number, visitor: Visitor, far: number, level: boolean) {
    const { wish } = this,
      face = toward(this, visitor),
      off = Math.abs(wrap(face - this.yaw))
    if (this.act) {
      this.look(visitor, 1)
      this.play(dt, visitor, far)
      this.since = 0
      return face
    }
    if (this.since > 3 * TIRED) return void this.sleep(this.since - 3 * TIRED)
    wish.pose = this.since > 2 * TIRED ? 'yat' : this.stays
    wish.wag = 0.3
    const sees = level && far < 900
    if (sees) this.look(visitor, 1)
    else wish.look = [0.5 * Math.sin(this.clock * 0.21), 0, 0]
    if (this.acts.length && off < 0.35) this.start(this.acts.shift()!)
    this.turns =
      this.acts.length > 0 || (sees && wish.pose === 'otur' && off > (this.turns ? 0.25 : 1.35))
    if (!this.turns) return
    wish.pose = 'dur'
    return face
  }
  // `long`: seconds since it closed its eyes.
  private sleep(long: number) {
    Object.assign(this.wish, {
      pose: 'uyu',
      look: [0, 0, 0],
      lids: long > 1.5 ? 1 : 0.5,
      wag: 0,
      ears: 0,
    })
  }

  // Where it runs when somebody walks: ahead of them, so they see it. A little aside where there is
  // room, else on the way they are about to take, and beside them when that leads nowhere.
  private slot(visitor: Visitor, pace: number): Spot {
    const { was } = this,
      way = pace > 22 ? Math.atan2(was.vx, -was.vy) : visitor.yaw,
      s = this.side,
      beside = (away: number, turn: number) => {
        const x = visitor.x + away * Math.sin(way + turn),
          y = visitor.y - away * Math.cos(way + turn),
          z = this.paths.line(visitor, x, y, this.hurdle)
        return z === NONE ? undefined : { x, y, z }
      },
      wide = beside(275, 0.31 * s) ?? beside(275, -0.31 * s)
    if (wide) return wide
    const on = this.ahead(visitor, way)
    if (Math.hypot(on.x - visitor.x, on.y - visitor.y) > 90 || Math.abs(on.z - visitor.z) > 60)
      return on
    for (const [away, turn] of [
      [150, 0.7],
      [85, 1.35],
      [70, 2.4],
    ]) {
      const at = beside(away, turn * s)
      if (at) return at
      const other = beside(away, -turn * s)
      if (!other) continue
      this.side = -s
      return other
    }
    return { x: visitor.x, y: visitor.y, z: visitor.z }
  }
  // Feels its way along from somebody's feet, bending where there is a wall: down a hall, through a
  // door, round the landing of the stairs.
  private ahead(visitor: Visitor, way: number): Spot {
    let { x, y, z } = visitor,
      side = this.side,
      bent = 0
    steps: for (let left = 250; left > 0; left -= 10) {
      for (const turn of [0, 0.25, 0.5, 0.8, 1.15, 1.6])
        for (const s of turn ? [side, -side] : [side]) {
          const to = way + bent + turn * s,
            [a, b] = [x + 10 * Math.sin(to), y - 10 * Math.cos(to)],
            high = this.walker.ground(a, b, z)
          if (
            Math.abs(bent + turn * s) > 3.4 ||
            high === NONE ||
            outside(a, b) ||
            this.hurdle(a, b, high)
          )
            continue
          bent += turn * s
          side = s
          ;[x, y, z] = [a, b, high]
          continue steps
        }
      break
    }
    return { x, y, z }
  }
  // Where it sits in front of somebody who stands: in the lower half of what they see. So it comes
  // the nearer the more they look down.
  private show(visitor: Visitor) {
    const old = this.stage
    if (
      old &&
      Math.hypot(old.px - visitor.x, old.py - visitor.y) < 30 &&
      ((Math.abs(wrap(old.yaw - visitor.yaw)) < 0.6 && Math.abs(old.pitch - visitor.pitch) < 0.2) ||
        this.act ||
        this.stood < 0.8)
    )
      return old
    const away = clamp(140 / Math.tan(clamp(0.33 - visitor.pitch, 0.2, 1.4)), 92, 290),
      z = this.walker.ground(visitor.x, visitor.y, visitor.z)
    let spot: Spot = { x: this.x, y: this.y, z: this.z }
    out: for (const [part, turns] of [
      [1, [0.1, -0.1, 0.32, -0.32, 0.55, -0.55]],
      [0.82, [0.1, -0.1, 0.32, -0.32, 0.55, -0.55]],
      [0.66, [0.1, -0.1, 0.35, -0.35, 0.7, -0.7]],
      [0.45, [0.2, -0.2, 0.6, -0.6, 1.1, -1.1, 1.8, -1.8, 2.6, -2.6]],
    ] as const)
      for (const turn of turns) {
        const a = visitor.yaw + turn,
          p = { x: visitor.x + away * part * Math.sin(a), y: visitor.y - away * part * Math.cos(a) },
          high = this.paths.line({ ...visitor, z }, p.x, p.y, this.hurdle)
        // Not on the stairs and in no doorway.
        if (high === NONE || Math.abs(high - z) > 12 || !this.aside(p.x, p.y, high)) continue
        spot = { ...p, z: high }
        break out
      }
    const { x, y, yaw, pitch } = visitor
    return (this.stage = { ...spot, yaw, pitch, px: x, py: y })
  }
  private look(at: Visitor, much: number) {
    const aside = clamp(wrap(toward(this, at) - this.yaw), -1.25, 1.25),
      far = Math.hypot(at.x - this.x, at.y - this.y),
      up = clamp(Math.atan2(at.z + 140 - this.z - 27, Math.max(40, far)), -0.6, 0.95)
    // Now and then the head leans, as if it did not quite understand.
    const lean = this.stood > 1 ? 0.3 * clamp(4 * Math.sin(this.clock * 0.55) - 2.6, 0, 1) : 0
    this.wish.look = [aside * much, up * much * 0.85, lean * (Math.sin(this.clock * 0.13) > 0 ? 1 : -1)]
  }
  // What comes next for somebody who stands still.
  private choose(dt: number, far: number) {
    const { wish } = this
    if (this.acts.length) return this.start(this.acts.shift()!)
    if (this.stood > ASLEEP) return this.sleep(this.stood - ASLEEP)
    if (this.stood > TIRED) {
      wish.pose = 'yat'
      wish.wag = 0.3
      return
    }
    // Before somebody who told it nothing it sits down and waits for a word.
    if (!this.follows) return this.start('otur')
    if ((this.pause -= dt) > 0) return
    this.pause = 0.3 + 1.2 * this.chance()
    // Bent over it somebody gets the belly and the paw, and it rubs along their legs.
    const close = this.walker.pitch < -0.55 && far < 190,
      pick = (
        [
          ['otur', 3],
          ['pati', close ? 4 : 2],
          ['kalk', 2],
          ['tur', 1],
          ['eğil', 2],
          ['göbek', close ? 4 : 1.5],
          ['sürtün', close ? 2.5 : 0.7],
          ['koştur', this.indoors ? 0.5 : 1.6],
          ['silkin', 0.6],
        ] as [Act, number][]
      ).filter(([name]) => name !== this.last)
    let left = this.chance() * pick.reduce((sum, [, n]) => sum + n, 0)
    this.start(pick.find(([, n]) => (left -= n) < 0)?.[0] ?? 'otur')
  }
  private start(name: Act) {
    this.last = name
    this.act = {
      name,
      t: 0,
      side: this.chance() < 0.5 ? 1 : -1,
      from: Math.atan2(this.y - this.walker.y, this.x - this.walker.x),
    }
    if (name === 'kalk') this.yap(1 + Math.floor(this.chance() * 2))
    if (name === 'eğil') this.yap(2)
    if (name === 'pati' && this.chance() < 0.6) this.say('sızlan', 0.8)
  }
  private play(dt: number, visitor: Visitor, far: number) {
    const act = this.act!,
      { wish } = this,
      long = ACTS[act.name]
    act.t += dt
    const { t, name } = act
    if (name === 'otur') wish.pose = 'otur'
    if (name === 'pati') {
      wish.pose = 'otur'
      wish.paw = t > 1 && t < long - 0.5 ? 1 : 0
    }
    if (name === 'kalk') {
      wish.pose = t < long - 0.35 ? 'kalk' : 'dur'
      // Small jumps on its hind legs.
      if (t > 0.45 && t < long - 0.35) wish.hop = 0.035 * Math.abs(Math.sin((t - 0.45) * 8.5))
      wish.wag = 1
    }
    if (name === 'eğil') {
      wish.pose = t < long - 0.3 ? 'eğil' : 'dur'
      wish.wag = 1
    }
    if (name === 'göbek') {
      // Down on its belly first, then over.
      wish.pose = t < 0.55 || t > long - 0.5 ? 'yat' : 'göbek'
      wish.wag = 0.7
      wish.ears = -0.5
      wish.lids = wish.pose === 'göbek' ? 0.45 : 0
    }
    if (name === 'silkin') wish.shake = t < long - 0.15 ? 1 : 0
    if (name === 'sürtün') wish.ears = -0.7
    if (name === 'koştur') {
      wish.ears = -0.8
      wish.wag = 1
    }
    if (t > long || (far > 420 && this.mode !== 'bekle') || Math.abs(visitor.z - this.z) > 60)
      this.act = undefined
  }
  // Barks, whines and blinks.
  private behave(dt: number) {
    const { wish } = this
    this.open -= dt
    this.bark -= dt
    if (this.barks && this.bark <= 0) {
      this.barks--
      this.bark = 0.3 + 0.28 * this.chance()
      this.say('hav', 0.75 + 0.25 * this.chance())
    }
    // A bark throws it up a little.
    if (this.open > 0 && wish.pose === 'dur' && this.speed < 120) wish.hop += 0.012
    this.blink -= dt
    if (this.blink < 0.13 && wish.lids < 0.5) wish.lids = 1
    if (this.blink < 0) this.blink = 1.5 + 4 * this.chance()
  }

  // Goes toward a place: straight where it can, else by a way that is looked for meanwhile.
  private move(
    dt: number,
    to: Spot | undefined,
    near: number,
    fast: number,
    face: number | undefined,
    visitor: Visitor,
  ) {
    const from = { x: this.x, y: this.y }
    let aim: Spot | undefined
    if (
      to &&
      Math.hypot(to.x - this.x, to.y - this.y) + (Math.abs(to.z - this.z) > 60 ? 1e3 : 0) > near
    )
      aim = this.toward(to, near)
    const clear = this.dodge()
    if (clear) {
      aim = clear
      fast = 300
      this.act = undefined
    }
    // Out of the way of a car, whatever it was about to do.
    for (const car of this.ride.cars) {
      const [dx, dy] = [this.x - car.x, this.y - car.y],
        d = Math.hypot(dx, dy)
      if (!car.stands || car.speed < 0.6 || d > 380 || Math.abs(car.z - this.z) > 130) continue
      aim = { x: this.x + (dx / d) * 120, y: this.y + (dy / d) * 120, z: this.z }
      fast = RUN
    }
    let speed = 0
    if (aim) {
      face = toward(this, aim)
      const left = Math.hypot(aim.x - this.x, aim.y - this.y),
        last = !this.route || aim === to
      speed = last ? Math.min(fast, 45 + 5 * Math.max(0, left - near * 0.5)) : fast
      // Slower up and down the stairs.
      const ahead = this.walker.ground(
        this.x + 14 * Math.sin(this.yaw),
        this.y - 14 * Math.cos(this.yaw),
        this.z,
      )
      if (ahead !== NONE && Math.abs(ahead - this.z) > 5) speed = Math.min(speed, 340)
      if (this.indoors) speed = Math.min(speed, 430)
    }
    const off = face === undefined ? 0 : wrap(face - this.yaw),
      act = this.act?.name
    if (act === 'tur') {
      // Round and round after its tail.
      this.turn += (this.act!.side * 8.4 - this.turn) * exp(14, dt)
      speed = 55
    } else if (act && !LAPS[act] && act !== 'kalk') this.turn *= 1 - exp(20, dt)
    else {
      const most = this.speed > 250 ? 7 : 9.5,
        want = Math.abs(off) < 0.03 ? 0 : clamp(off * 9, -most, most)
      this.turn += (want - this.turn) * exp(22, dt)
    }
    this.yaw = wrap(this.yaw + this.turn * dt)
    if (aim && act !== 'tur') speed *= clamp(1.25 * Math.cos(off), 0.06, 1)
    const change = speed - this.speed
    this.speed += clamp(change, -2400 * dt, 1500 * dt)
    if (this.speed > 0.5)
      this.step(this.speed * Math.sin(this.yaw) * dt, -this.speed * Math.cos(this.yaw) * dt)
    else this.speed = 0
    // Nobody steps on it.
    const [dx, dy] = [this.x - visitor.x, this.y - visitor.y],
      d = Math.hypot(dx, dy),
      // It slips by close to the feet of somebody who walks, else it never got past them on the stairs.
      room = this.stood ? 40 : 20
    if (d < room && Math.abs(this.z - visitor.z) < 60 && !this.ride.inside) {
      const push = Math.min(room - d, 210 * dt),
        a = d > 1 ? Math.atan2(dy, dx) : this.yaw
      this.step(push * Math.cos(a), push * Math.sin(a))
      if (this.act && !LAPS[this.act.name]) this.act = undefined
    }
    const k = exp(25, dt)
    this.vx += ((this.x - from.x) / dt - this.vx) * k
    this.vy += ((this.y - from.y) / dt - this.vy) * k
    const gone = Math.hypot(this.x - from.x, this.y - from.y) / dt
    // Against a wall it does not run on the spot.
    if (gone < this.speed * 0.4) {
      this.speed = Math.max(gone, this.speed * (1 - exp(12, dt)))
      // Caught at a corner it looks for another way from where it is.
      if (this.route && (this.caught += dt) > 0.2) {
        this.route = undefined
        this.rest = this.caught = 0
      }
    } else this.caught = 0
    if (aim || this.speed > 5) {
      const { wish } = this
      if (wish.pose !== 'dur') wish.pose = 'dur'
    }
  }
  private step(a: number, b: number) {
    const n = Math.max(1, Math.ceil(Math.hypot(a, b) / 2)),
      go = (x: number, y: number) => {
        const z = this.walker.ground(x, y, this.z)
        if (z === NONE || outside(x, y)) return false
        for (const g of this.gates.all) {
          if (g.floor !== undefined && Math.abs(z - g.floor) > 100) continue
          const gap = g.gap(x, y)
          if (gap < BODY - 1 && gap < g.gap(this.x, this.y)) return false
        }
        if (this.ride.stops(x, y, this)) return false
        Object.assign(this, { x, y, z })
        return true
      }
    for (let k = 0; k < n; k++)
      if (!go(this.x + a / n, this.y + b / n) && !go(this.x + a / n, this.y)) go(this.x, this.y + b / n)
  }
  // The next place on the way to somewhere.
  private toward(to: Spot, near: number): Spot | undefined {
    const free = this.straight(this, to.x, to.y)
    if (free !== NONE && Math.abs(free - to.z) < 30) {
      this.route = this.ask = undefined
      this.wait = 0
      return to
    }
    // A new way when the old one leads elsewhere, and again and again while there is none.
    const stale =
      !this.route ||
      !this.end ||
      Math.hypot(this.end.x - to.x, this.end.y - to.y) + Math.abs(this.end.z - to.z) > 70
    // To find that there is no way takes the longest. So it looks again as soon as a door has moved or
    // they went elsewhere, else only now and then.
    const pause = this.route?.whole !== false ? 0 : stale || this.doors() !== this.tried ? 1.2 : 8
    if (!this.ask && this.rest <= -pause && (stale || this.route!.points.length === 0)) {
      this.ask = {
        search: this.paths.search(
          { x: this.x, y: this.y, z: this.z },
          { ...to },
          Math.max(20, Math.min(near, 60)),
          this.hurdle,
        ),
        to: { x: to.x, y: to.y, z: to.z },
        near,
      }
    }
    if (this.ask) {
      const found = this.ask.search.next()
      if (found.done) {
        this.route = found.value
        this.route.points.shift()
        this.end = this.ask.to
        this.ask = undefined
        this.rest = 0.3
        this.tried = this.doors()
      }
    }
    const points = this.route?.points
    if (!points?.length) {
      // As near as it gets, for example before a closed bathroom: it asks to be let in.
      if (this.route) {
        this.wish.pose = 'otur'
        this.whine -= this.dt
        if (this.whine < 0) {
          this.whine = 4 + 5 * this.chance()
          this.say('sızlan', 0.9)
        }
      }
      return
    }
    // The farthest point it can see, so it does not run from corner to corner.
    while (points.length > 1) {
      const left = Math.hypot(points[0].x - this.x, points[0].y - this.y)
      // A corner is not cut where the wall would be in the way.
      if (left > 16 || (left > 8 && this.paths.line(this, points[1].x, points[1].y) === NONE)) break
      points.shift()
    }
    if (points.length === 1 && Math.hypot(points[0].x - this.x, points[0].y - this.y) < 10) {
      points.shift()
      return
    }
    if (points.length > 1) {
      const { x, y, z } = points[1],
        high = this.straight(this, x, y)
      if (high !== NONE && Math.abs(high - z) < 12) points.shift()
    }
    const next = points[0],
      door = this.door(next)
    if (door) {
      const gap = door.gap(this.x, this.y)
      if (!door.goal) {
        if (gap < 62) {
          // Up with the paw, and it swings away.
          this.wish.paw = 1
          this.wait += this.dt
          if (this.wait > 0.22) {
            door.toggle(this)
            // Not into somebody who stands behind it. Then it opens this way, and the dog steps back.
            if (this.swept(door, this.walker.x, this.walker.y, 0, door.goal, 36)) door.goal *= -1
            this.opened.add(door)
            this.wait = 0
          }
          return
        }
      } else if (door.swing !== door.goal && gap < 62) {
        // The leaf waits for whoever is too near to it, so it steps back.
        if (gap < 46) {
          const back =
            Math.min(46 - gap, 120 * this.dt) * Math.sign((door.turned ? this.x : this.y) - door.line)
          this.step(door.turned ? back : 0, door.turned ? 0 : back)
        }
        return
      }
    }
    return next
  }
  private doors() {
    return this.gates.all.map((g) => g.goal).join()
  }
  // The door between here and the next place, when there is one.
  private door(to: Spot) {
    return this.gates.all.find((g): g is Gate => {
      if (!(g instanceof Gate) || !this.may(g)) return false
      if (g.floor !== undefined && Math.abs(this.z - g.floor) > 100) return false
      const [a, b, c, d] = g.turned ? [this.y, this.x, to.y, to.x] : [this.x, this.y, to.x, to.y]
      if (b < g.line === d < g.line) return false
      const at = a + ((c - a) * (g.line - b)) / (d - b)
      return at > g.from - 4 && at < g.to + 4
    })
  }
  // Doors it has opened fall shut behind it, but not in front of somebody.
  private shut(visitor: Visitor) {
    for (const g of this.opened) {
      if (!g.goal) this.opened.delete(g)
      else {
        const middle = (g.from + g.to) / 2,
          [x, y] = g.turned ? [g.line, middle] : [middle, g.line],
          away = (p: { x: number; y: number }) => Math.hypot(p.x - x, p.y - y)
        if (g.swing !== g.goal || away(this) < 125 || away(visitor) < 190) continue
        if (this.route?.points.length && this.door(this.route.points[0]) === g) continue
        g.goal = 0
        this.opened.delete(g)
      }
    }
  }
  // Its outline for the doors, which wait for it as they do for a car.
  rim(): [x: number, y: number, tall: number][] {
    const [a, b] = [15 * Math.sin(this.yaw), -15 * Math.cos(this.yaw)]
    return [
      [this.x, this.y, 33],
      [this.x + a, this.y + b, 33],
      [this.x - a, this.y - b, 33],
    ]
  }
}
