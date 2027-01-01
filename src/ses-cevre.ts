// The sound of the mountain and of the house: wind, leaves, birds of the evening, crickets, fires,
// water, steps and doors.
import { share } from './aktas.ts'
import type { Surface } from './araba.ts'
import { AREA } from './aktas.ts'
import { land, outside } from './cevre.ts'
import { Shutter, type Gates } from './gates.ts'
import { STEPS } from './ses-alet.ts'
import { calls, type Call } from './ses-kayit.ts'
import { slide, type Desk, type Place, type Voice } from './ses-masa.ts'
import { around, gust, loud, spots, underfoot, type Spot } from './ses-yer.ts'
import { clamp, type Walk } from './world.ts'

const between = ([a, b]: readonly [number, number]) => a + Math.random() * (b - a)
// Who sings: how often one is heard, how far away it sits and how high, how many phrases it sings
// before it falls silent and the rest between two of them.
type Singer = {
  often: number
  far: readonly [number, number]
  high: number
  phrases: readonly [number, number]
  rest: readonly [number, number]
  gain: number
  wet: number
}
const singers: Record<Call, Singer> = {
  karatavuk: {
    often: 5,
    far: [1500, 4200],
    high: 750,
    phrases: [5, 11],
    rest: [1.4, 4],
    gain: 0.2,
    wet: 0.35,
  },
  kizilgerdan: {
    often: 4,
    far: [1000, 3000],
    high: 400,
    phrases: [4, 8],
    rest: [1.8, 5],
    gain: 0.1,
    wet: 0.3,
  },
  guguk: {
    often: 1.3,
    far: [14000, 26000],
    high: 1500,
    phrases: [5, 10],
    rest: [-0.1, -0.06],
    gain: 0.075,
    wet: 0.7,
  },
  baykus: {
    often: 1,
    far: [7000, 15000],
    high: 1200,
    phrases: [2, 4],
    rest: [6, 13],
    gain: 0.085,
    wet: 0.8,
  },
}
type Perch = Place & { who: Call; far: number; left: number; next: number; last: number }

export class Nature {
  desk: Desk
  walker: Walk
  gates: Gates
  kind: (x: number, y: number) => Surface
  wind?: Voice
  leaves?: Voice
  birds?: Voice
  crickets?: Voice
  rustle: BiquadFilterNode
  near = new Map<Spot, Voice>()
  perches: Perch[] = []
  quiet = 2.5 // seconds until somebody begins to sing
  clock = Math.random() * 100
  foot = 0
  lastStep = -1
  wood = 0 // how much forest lies around
  look = 0
  doors: { goal: number; open: number }[]
  shutter?: Voice
  constructor(desk: Desk, walker: Walk, gates: Gates, kind: Nature['kind']) {
    Object.assign(this, { desk, walker, gates, kind })
    this.desk = desk
    this.walker = walker
    this.gates = gates
    this.kind = kind
    this.rustle = new BiquadFilterNode(desk.ctx, { type: 'lowpass', frequency: 500, Q: 0.4 })
    this.rustle.connect(desk.outside)
    this.doors = gates.all.map((g) => ({ goal: g.goal, open: 'lift' in g ? g.lift : g.swing }))
    this.foot = this.count()
  }
  // The background starts as soon as its recording is there.
  private background() {
    const { desk } = this
    this.wind ??= desk.forever('ruzgar', this.rustle)
    this.leaves ??= desk.forever('yaprak', desk.outside)
    this.birds ??= desk.forever('kuslar', desk.outside)
    this.crickets ??= desk.forever('circir', desk.outside)
  }
  // `shut` is how much a closed car keeps out, 0 to 1. `speed` the wind of driving, metres a second.
  update(dt: number, seated: boolean, shut: number) {
    const { desk, walker } = this,
      { now } = desk,
      { x, y, z } = walker
    this.background()
    this.clock += dt
    const here = around(x, y, z, this.gates),
      open = here.open * (1 - 0.8 * shut)
    slide(desk.wall.frequency, 420 * (17000 / 420) ** open, now, 0.12)
    slide(desk.outside.gain, 0.3 + 0.7 * open, now, 0.12)
    slide(desk.inside.gain, 1 - 0.75 * shut, now, 0.12)
    this.look -= dt
    if (this.look < 0) {
      this.look = 0.5
      const [ax, ay] = [clamp(x, ...AREA.x), clamp(y, ...AREA.y)]
      this.wood = share(1, ax, ay)
    }
    const blow = gust(this.clock),
      { wood } = this
    slide(this.rustle.frequency, 260 + 520 * blow, now, 0.5)
    if (this.wind) slide(this.wind.gain.gain, 0.05 + 0.13 * blow, now, 0.5)
    if (this.leaves)
      slide(this.leaves.gain.gain, (0.012 + 0.1 * wood) * (0.25 + 0.95 * blow ** 1.5), now, 0.5)
    if (this.birds) slide(this.birds.gain.gain, 0.11 + 0.15 * wood, now, 0.8)
    if (this.crickets) slide(this.crickets.gain.gain, 0.07 * (1 - 0.6 * wood), now, 0.8)
    this.sing(dt)
    for (const spot of spots) {
      const level = loud(spot, x, y, z, here.space),
        voice = this.near.get(spot)
      if (level > 0.001) {
        if (voice) slide(voice.gain.gain, level, now, 0.1)
        else {
          const begun = desk.forever(spot.sound, spot.home ? desk.inside : desk.outside, spot)
          if (begun) this.near.set(spot, begun)
        }
      } else if (voice) {
        voice.stop()
        this.near.delete(spot)
      }
    }
    this.move(dt)
    if (!seated) this.walk()
    else this.foot = this.count()
  }
  // Two birds at most sing near by, each from its own tree.
  private sing(dt: number) {
    const { desk, walker } = this
    this.quiet -= dt
    if (this.quiet < 0 && this.perches.length < 2) {
      this.quiet = between([3, 9])
      const free = (Object.keys(singers) as Call[]).filter(
        (who) => desk.store.has(who) && !this.perches.some((p) => p.who === who),
      )
      let pick = Math.random() * free.reduce((sum, who) => sum + singers[who].often, 0)
      const who = free.find((w) => (pick -= singers[w].often) < 0)
      if (who) {
        const s = singers[who],
          turn = Math.random() * 2 * Math.PI,
          far = between(s.far),
          x = walker.x + Math.cos(turn) * far,
          y = walker.y + Math.sin(turn) * far,
          ground = outside(x, y) ? land(clamp(x, ...AREA.x), clamp(y, ...AREA.y)) : -45
        this.perches.push({
          who,
          x,
          y,
          z: (Number.isFinite(ground) ? ground : walker.z) + s.high,
          far,
          left: Math.round(between(s.phrases)),
          next: 0,
          last: -1,
        })
      }
    }
    for (const p of this.perches) {
      p.next -= dt
      if (p.next > 0) continue
      const s = singers[p.who],
        { box, many } = calls[p.who],
        away = Math.hypot(p.x - walker.x, p.y - walker.y)
      // Never the same phrase twice in a row.
      let k = Math.floor(Math.random() * many)
      if (k === p.last) k = (k + 1) % many
      p.last = k
      desk.once(p.who, desk.outside, {
        gain: s.gain * Math.min(1.5, (1.25 * p.far) / Math.max(away, 300)) * between([0.75, 1.1]),
        rate: p.who === 'guguk' ? 1 : between([0.97, 1.03]),
        at: p,
        box: [k, box],
        echo: desk.sends.vadi,
        wet: s.wet,
      })
      p.next = box + between(s.rest)
      if (--p.left <= 0 || away > p.far * 3) p.left = 0
    }
    this.perches = this.perches.filter((p) => p.left > 0)
  }
  // The lowest point of the sway, see Walk.update: there the foot comes down.
  private count() {
    return Math.floor(this.walker.stride / Math.PI - 0.25)
  }
  private walk() {
    const { desk, walker } = this,
      count = this.count()
    if (count === this.foot) return
    const jumped = Math.abs(count - this.foot) > 2
    this.foot = count
    const speed = Math.hypot(walker.vx, walker.vy)
    if (jumped || speed < 20) return
    const floor = underfoot(walker.x, walker.y, walker.z, this.kind),
      { space } = around(walker.x, walker.y, walker.z, this.gates)
    let k = Math.floor(Math.random() * STEPS)
    if (k === this.lastStep) k = (k + 1) % STEPS
    this.lastStep = k
    // Low and slow is soft, a run is loud. The left foot is left.
    const side = count % 2 ? 13 : -13,
      { yaw } = walker
    desk.once(`adım ${floor}${k}`, desk.master, {
      gain: clamp(0.05 + speed / 1500, 0.07, 0.27) * between([0.8, 1.1]) * (floor === 'çim' ? 0.75 : 1),
      rate: between([0.93, 1.07]) * (speed > 250 ? 1.05 : 1),
      at: { x: walker.x + side * Math.cos(yaw), y: walker.y + side * Math.sin(yaw), z: walker.z },
      echo: desk.echo(space),
      wet: space === 'dışarı' ? 0.04 : 0.3,
    })
  }
  // Doors, gates, cupboards and the shutter, from what src/gates.ts has moved.
  private move(_dt: number) {
    const { desk, walker } = this
    this.gates.all.forEach((gate, k) => {
      const was = this.doors[k],
        rolls = gate instanceof Shutter,
        now = rolls ? gate.lift : gate.swing,
        { goal } = gate
      if (now === was.open && goal === was.goal) {
        if (rolls && this.shutter) this.still()
        return
      }
      const middle = (gate.from + gate.to) / 2,
        at: Place = {
          x: gate.turned ? gate.line : middle,
          y: gate.turned ? middle : gate.line,
          z: (gate.floor ?? -45) + 110,
        },
        far = Math.hypot(at.x - walker.x, at.y - walker.y, at.z - walker.z - 130),
        near = 1 / (1 + (far / 350) ** 1.5),
        { space } = around(walker.x, walker.y, walker.z, this.gates),
        say = (name: Parameters<Desk['once']>[0], gain: number) =>
          desk.once(name, desk.master, {
            gain: gain * near,
            rate: between([0.96, 1.04]),
            at,
            echo: desk.echo(space),
            wet: space === 'dışarı' ? 0.12 : 0.35,
          })
      if (rolls) {
        if (now !== was.open) {
          this.shutter ??= desk.forever('kepenk', desk.master, at)
          if (this.shutter) slide(this.shutter.gain.gain, 0.22 * near, desk.now, 0.05)
          if (now === goal) {
            say('kepenk dur', goal ? 0.25 : 0.5)
            this.still()
          }
        } else if (this.shutter) this.still()
      } else {
        const small = gate.out !== undefined,
          garden = gate.floor === undefined && /^(Bahçe|Araç)/.test(gate.name)
        if (goal !== was.goal && goal) say(small ? 'dolap' : garden ? 'bahçe aç' : 'kapı aç', 0.34)
        if (now === 0 && was.open !== 0) say(small ? 'dolap' : garden ? 'bahçe kapa' : 'kapı kapa', 0.4)
      }
      this.doors[k] = { goal, open: now }
    })
  }
  private still() {
    this.shutter?.stop(0.12)
    this.shutter = undefined
  }
}
