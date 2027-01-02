// The computer of the study and the chair before it: its switch, its fans and how warm it gets, and
// how one sits down, leans to the screen and gets up again. Nothing here draws. src/bilgisayar-model.ts
// does, src/masaustu.ts is what runs on it, scripts/ev-calisma*.mjs take the places from here. Plan
// centimetres, seconds and radians.
import { Euler, Quaternion, Vector3 } from 'three'
import { DEG, clamp, exp, type Walk } from './world.ts'

export const FLOOR = 612
type Spot = { x: number; y: number; z: number }
// Half a screen of 32 inches, and its frame around it.
export const HALF = [35.6, 20] as const
const FRAME = HALF[0] + 0.8,
  ASIDE = 24, // degrees the outer ones turn to the one who sits
  MIDDLE = { x: 160, y: 175, z: FLOOR + 108, turn: 0 }
// The faces of the three screens from left to right. `turn` is in degrees of the plan.
export const SCREENS = [-1, 0, 1].map((way) => {
  const far = FRAME + 0.7 + FRAME * Math.cos(ASIDE * DEG)
  return way
    ? {
        ...MIDDLE,
        x: MIDDLE.x + way * far,
        y: MIDDLE.y + FRAME * Math.sin(ASIDE * DEG),
        turn: way * ASIDE,
      }
    : MIDDLE
})
// The chair as it stands while nobody sits in it, and where it stands at the desk. It looks along `yaw`.
export const CHAIR = { x: 222, y: 284, z: FLOOR, yaw: -38 * DEG, desk: { x: 160, y: 264 } }
// The case: its lower left corner at the wall, and how wide, deep and high it is.
export const TOWER = { x: 294, y: 156, z: FLOOR + 74, size: [30, 60, 66] as const }
// Its fans, measured from that corner. Those of the card look to the glass at the side. `hue` is the
// first colour of the ring around each.
export const FANS = [
  ...[0, 1, 2].map((k) => ({ at: [14.5, 58, 13.4 + k * 19.4], r: 8.4, side: false, hue: k * 0.3 })),
  { at: [15, 3.6, 47], r: 5.4, side: false, hue: 0.6 },
  ...[10, 22, 34].map((y, k) => ({ at: [8.95, y, 21.8], r: 4.9, side: true, hue: 0.12 + k * 0.28 })),
]
// The blades run from here to this far before the rim.
export const BLADE = { from: 1.6, rim: 1.2, count: 9 }
// The small screen on the cover of the power supply and the round one on the processor: y and z of their
// edges in the case, and how deep they lie in it.
export const PANELS = {
  cover: { y: [22, 50], z: [5.4, 12.8], x: 0.94 },
  block: { y: [14.9, 22.3], z: [40.3, 47.7], x: 21.56 },
} as const
// Its switch on the lid.
export const SWITCH = { x: TOWER.x + 24, y: TOWER.y + 55, z: TOWER.z + TOWER.size[2] }
// Where one stands after getting up, and how high the eyes of somebody who sits are.
export const STAND = { x: 140, y: 292 },
  EYE = 122
const WALL = 338, // the study ends here
  ENTER = 1.5, // seconds from the floor to the desk
  LEAN = 0.5,
  // How much of the picture the screen leaves free around it.
  MARGIN = 1.14,
  DOWNWARD = -0.16

// From the switch to the desktop, and from "Kapat" to the dark.
export const BOOT = 5.2,
  DOWN = 1.7,
  ROOM = 24 // degrees in the study
export type Mode = 'sessiz' | 'dengeli' | 'tam'
export type Glow = { mode: 'gökkuşağı' | 'düz' | 'kapalı'; hue: number }
export type Noise = 'düğme' | 'açılış' | 'tuş' | 'fare' | 'koltuk'
export class Machine {
  power: 'kapalı' | 'açılıyor' | 'açık' | 'kapanıyor' = 'kapalı'
  since = 0 // seconds in this state
  again = false // whether it starts once more after it went off
  mode: Mode = 'dengeli'
  light: Glow = { mode: 'gökkuşağı', hue: 0.1 }
  load = 0 // of the processor, 0 to 1
  heat = ROOM
  rpm = 0 // of the fans in the case
  card = 0 // and of those on the graphics card
  turn = [0, 0] // how far both have turned for the eye
  glow = 0 // the light in the case, 0 to 1
  effort = 0 // what the programs ask for. It wears off
  torture = 0 // seconds left of full load
  clock = 0
  // What could be heard since somebody last listened.
  noises: Noise[] = []
  get on() {
    return this.power !== 'kapalı'
  }
  private go(power: Machine['power']) {
    this.power = power
    this.since = 0
  }
  // The switch on the case.
  press() {
    this.noises.push('düğme')
    if (this.power === 'kapalı') this.go('açılıyor')
    else if (this.power !== 'kapanıyor') this.stop()
  }
  stop(again = false) {
    if (!this.on || this.power === 'kapanıyor') return
    this.again = again
    this.torture = this.effort = 0
    this.go('kapanıyor')
  }
  // A program works for a moment.
  work(much: number) {
    this.effort = Math.min(0.6, this.effort + much)
  }
  // What the fans should do: loud for a moment at the start, later as warm as it is.
  get want() {
    if (!this.on) return 0
    if (this.power === 'açılıyor' && this.since < 1.3) return 1900
    const warm = clamp((this.heat - 40) / 38, 0, 1)
    return this.mode === 'tam' ? 2000 : this.mode === 'sessiz' ? 480 + 620 * warm : 720 + 1150 * warm
  }
  update(dt: number) {
    this.clock += dt
    this.since += dt
    this.effort *= 1 - exp(0.7, dt)
    this.torture = Math.max(0, this.torture - dt)
    if (this.power === 'açılıyor' && this.since > BOOT) {
      this.go('açık')
      this.noises.push('açılış')
    }
    if (this.power === 'kapanıyor' && this.since > DOWN) {
      this.go('kapalı')
      if (this.again) this.go('açılıyor')
      this.again = false
    }
    const { on } = this,
      busy = !on ? 0 : this.torture ? 1 : this.power === 'açılıyor' ? 0.7 : 0.06 + this.effort,
      // It never works quite evenly.
      ripple = on ? 0.035 * (Math.sin(this.clock * 2.3) + Math.sin(this.clock * 5.1 + 1)) : 0
    this.load = clamp(this.load + (busy + ripple - this.load) * exp(1.8, dt), 0, 1)
    // Air carries the warmth away.
    const warm = on ? 40 + 48 * this.load - 9 * clamp((this.rpm - 700) / 1300, 0, 1) : ROOM
    this.heat += (warm - this.heat) * exp(on ? 0.16 : 0.03, dt)
    // They pick up speed fast and run down slowly.
    const spin = (now: number, want: number) => {
      const next = now + (want - now) * exp(want > now ? 2.4 : 0.9, dt)
      return want || next > 12 ? next : 0
    }
    this.rpm = spin(this.rpm, this.want)
    this.card = spin(this.card, this.want * 0.9 + 500 * this.load * +on)
    // The eye could not follow them: shown a fifth as fast one sees them run.
    this.turn[0] += (this.rpm / 60) * 2 * Math.PI * 0.2 * dt
    this.turn[1] += (this.card / 60) * 2 * Math.PI * 0.2 * dt
    const lit = +(on && this.power !== 'kapanıyor')
    this.glow += (lit - this.glow) * exp(lit ? 3.5 : 2.5, dt)
    if (Math.abs(lit - this.glow) < 0.004) this.glow = lit
  }
  // Whether something on the case moves.
  get moves() {
    return this.rpm > 0 || this.card > 0 || (this.glow > 0 && this.glow < 1)
  }
}

const smooth = (v: number) => {
    const t = clamp(v, 0, 1)
    return t * t * (3 - 2 * t)
  },
  seen = ({ x, y, z }: Spot) => new Vector3((x - 470) / 100, z / 100, (y - 425) / 100),
  turned = (yaw: number, pitch: number) =>
    new Quaternion().setFromEuler(new Euler(pitch, -yaw, 0, 'YXZ')),
  // The way from one place to another, as one who stands at the first looks.
  toward = (a: { x: number; y: number }, b: { x: number; y: number }) =>
    Math.atan2(b.x - a.x, a.y - b.y)
export class Study {
  walker: Walk
  machine = new Machine()
  // On the way into the chair, in it, or on the way out of it.
  state: '' | 'in' | 'sit' | 'out' = ''
  time = 0
  close = false // whether one leans to the screen
  lean = 0 // and how far, 0 to 1
  // Where one looks, against the desk, and how far the chair followed.
  yaw = 0
  pitch = 0
  swivel = 0
  start = { eye: new Vector3(), yaw: 0, pitch: 0 }
  constructor(walker: Walk) {
    this.walker = walker
  }
  get sitting() {
    return this.state !== ''
  }
  // The keys and the mouse belong to the computer.
  get using() {
    return this.close && this.state === 'sit'
  }
  // How straight somebody on foot looks at a thing of the room, 0 when it is out of reach.
  private faces(at: { x: number; y: number }, reach: number) {
    const { x, y, z, yaw } = this.walker,
      d = Math.hypot(at.x - x, at.y - y)
    if (Math.abs(z - FLOOR) > 60 || x > WALL || d > reach) return 0
    return ((at.x - x) * Math.sin(yaw) - (at.y - y) * Math.cos(yaw)) / Math.max(1, d)
  }
  // What E does here, with its words.
  offer(): { text: string; act: () => void } | undefined {
    const { machine } = this,
      off = machine.power === 'kapalı',
      press = {
        text: 'Bilgisayarı ' + (off ? 'aç' : 'kapat'),
        act: () => machine.press(),
      }
    if (machine.power === 'kapanıyor') return
    if (!this.sitting) return this.faces(SWITCH, 150) > 0.8 ? press : undefined
    if (this.state !== 'sit' || this.close) return
    if (off || Math.abs(this.yaw - toward(CHAIR.desk, SWITCH)) < 0.42) return press
    return { text: 'Ekranı kullan', act: () => this.use() }
  }
  // And what F does.
  invite() {
    if (!this.sitting) return this.faces(CHAIR, 135) > 0.6 ? 'Koltuğa otur' : ''
    return this.state === 'sit' && !this.close ? 'Koltuktan kalk' : ''
  }
  // Returns whether the key meant something here.
  press(code: string) {
    if (code !== 'KeyF' || !this.invite()) return false
    if (this.sitting) this.rise()
    else this.sit()
    return true
  }
  sit() {
    const { walker } = this
    this.start = { eye: seen({ ...walker, z: walker.eye }), yaw: walker.yaw, pitch: walker.pitch }
    this.state = 'in'
    this.time = this.yaw = this.pitch = this.swivel = 0
    this.machine.noises.push('koltuk')
    // The way back is free while one sits.
    Object.assign(walker, { ...STAND, z: FLOOR, lift: FLOOR, eye: FLOOR + 153, vx: 0, vy: 0, bob: 0 })
  }
  rise() {
    if (this.state !== 'sit') return
    this.close = false
    this.state = 'out'
    this.time = 0
    this.machine.noises.push('koltuk')
    Object.assign(this.walker, { yaw: this.yaw, pitch: clamp(this.pitch + DOWNWARD, -0.5, 0.35) })
  }
  // At once, for one who goes elsewhere. The computer stays as it is.
  leave() {
    this.state = ''
    this.close = false
    this.lean = this.time = 0
  }
  use() {
    if (this.state !== 'sit' || !this.machine.on) return
    this.close = true
    this.yaw = this.pitch = 0
  }
  look(x: number, y: number) {
    if (this.close) return
    this.yaw = clamp(this.yaw + x, -2.7, 2.7)
    this.pitch = clamp(this.pitch - y, -1.1, 1.2)
  }
  // One moment. Returns whether the eye or the chair moved.
  update(dt: number) {
    const { machine } = this
    machine.update(dt)
    // A dark screen is no reason to keep one's nose to it.
    if (this.close && machine.power === 'kapalı') this.close = false
    let moved = false
    if (this.state === 'in' || this.state === 'out') {
      moved = true
      this.time += dt
      if (this.time >= ENTER) {
        this.state = this.state === 'in' ? 'sit' : ''
        this.time = 0
      }
    }
    if (this.lean !== +this.close) {
      this.lean = clamp(this.lean + (this.close ? dt : -dt) / LEAN, 0, 1)
      moved = true
    }
    // The chair follows a look over the shoulder.
    const want = this.state === 'sit' ? Math.sign(this.yaw) * Math.max(0, Math.abs(this.yaw) - 0.35) : 0
    if (this.swivel !== want) {
      this.swivel += (want - this.swivel) * exp(6, dt)
      if (Math.abs(want - this.swivel) < 0.002) this.swivel = want
      moved = true
    }
    if (this.state === 'sit') this.walker.yaw = this.yaw
    return moved
  }
  // 0 on foot, 1 in the chair.
  private get seated() {
    const t = this.time / ENTER
    return this.state === 'in' ? t : this.state === 'out' ? 1 - t : +this.sitting
  }
  // The chair rolls to the desk with whoever sat down.
  get chair() {
    const k = smooth((this.seated - 0.4) / 0.6),
      { x, y, yaw, desk } = CHAIR
    return { x: x + (desk.x - x) * k, y: y + (desk.y - y) * k, yaw: yaw * (1 - k) + this.swivel }
  }
  // How far the eye stays from the screen when one leans to it, so that all of it can be seen.
  distance(fov: number, aspect: number) {
    const t = Math.tan((fov * DEG) / 2)
    return MARGIN * Math.max(HALF[1] / t, HALF[0] / (t * aspect))
  }
  // Where the eye is, in metres of the scene, and which way it looks.
  view(fov: number, aspect: number): { position: Vector3; turn: Quaternion } {
    const { chair, walker, state } = this,
      way = chair.yaw,
      seat = seen({
        x: chair.x - 4 * Math.sin(way),
        y: chair.y + 4 * Math.cos(way),
        z: FLOOR + EYE,
      }),
      sit = turned(this.yaw, this.pitch + DOWNWARD)
    if (state === 'sit') {
      const k = smooth(this.lean),
        before = seen({ ...MIDDLE, y: MIDDLE.y + this.distance(fov, aspect) })
      return { position: seat.lerp(before, k), turn: sit.slerp(turned(0, 0), k) }
    }
    const into = state === 'in',
      stand = into ? this.start : { ...walker, eye: seen({ ...walker, z: walker.eye }) },
      k = smooth(this.seated / 0.72)
    return {
      position: stand.eye.clone().lerp(seat, k),
      turn: turned(stand.yaw, stand.pitch).slerp(sit, smooth(this.seated)),
    }
  }
  // The place on the middle screen behind a point of the picture. The point runs from -1 to 1, to the
  // right and up. The place runs from 0 to 1 from the upper left corner, beyond the screen it goes on.
  hit(x: number, y: number, fov: number, aspect: number): [number, number] | undefined {
    const { position, turn } = this.view(fov, aspect),
      t = Math.tan((fov * DEG) / 2),
      way = new Vector3(x * t * aspect, y * t, -1).applyQuaternion(turn),
      face = seen(MIDDLE),
      k = (face.z - position.z) / way.z
    if (!(k > 0) || !Number.isFinite(k)) return
    return [
      0.5 + ((position.x + k * way.x - face.x) * 50) / HALF[0],
      0.5 - ((position.y + k * way.y - face.y) * 50) / HALF[1],
    ]
  }
}
