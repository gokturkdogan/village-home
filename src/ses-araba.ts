// The sound of a car: its engine, tyres, the wind of driving, doors and bumps. Heard from the seat
// through the glass, or from outside where the car is.
import type { Car } from './araba.ts'
import { slide, type Desk, type Voice } from './ses-masa.ts'
import { smooth, tyres } from './ses-yer.ts'
import { clamp } from './world.ts'
import type { Ride } from './surus.ts'
import islemci from './ses-islemci.ts?worker&url'

export class CarSound {
  desk: Desk
  ride: Ride
  car: Car
  engine?: AudioWorkletNode
  // From outside and from the seat.
  out: GainNode
  cabin: GainNode
  tail: PannerNode
  nose: PannerNode
  air: BiquadFilterNode
  muffle: BiquadFilterNode
  loops: { [name in 'roll' | 'stones' | 'leaves' | 'squeal' | 'wind']?: Voice } = {}
  hum: BiquadFilterNode
  doors: number[]
  goals: boolean[]
  knock = 0
  constructor(desk: Desk, ride: Ride, car: Car) {
    this.desk = desk
    this.ride = ride
    this.car = car
    const { ctx } = desk
    this.out = new GainNode(ctx, { gain: 0 })
    this.cabin = new GainNode(ctx, { gain: 0 })
    this.tail = desk.panner(car, false)
    this.nose = desk.panner(car, false)
    this.air = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 16000, Q: 0.3 })
    this.tail.connect(this.out)
    this.nose.connect(this.out)
    this.out.connect(this.air).connect(desk.master)
    this.out.connect(new GainNode(ctx, { gain: 0.16 })).connect(desk.sends.vadi)
    // The sheet metal around the seats lets the low notes through.
    this.muffle = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 700, Q: 0.5 })
    this.muffle.connect(this.cabin).connect(desk.master)
    this.hum = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 500, Q: 0.5 })
    this.hum.connect(desk.master)
    this.doors = car.doors.map((d) => d.swing)
    this.goals = car.doors.map((d) => !!d.goal)
  }
  // The engines run on the audio thread. Where a browser has none, the cars roll in silence.
  static prepare = (desk: Desk) => desk.ctx.audioWorklet.addModule(islemci)
  start() {
    const { ctx } = this.desk
    const engine = new AudioWorkletNode(ctx, 'motor', {
      numberOfInputs: 0,
      numberOfOutputs: 2,
      outputChannelCount: [1, 1],
      processorOptions: { voice: this.car.kind.voice },
    })
    engine.connect(new GainNode(ctx, { gain: 0.36 }), 0).connect(this.tail)
    engine.connect(new GainNode(ctx, { gain: 0.32 }), 1).connect(this.nose)
    // Inside one hears more of what is before the feet than of the tail.
    engine.connect(new GainNode(ctx, { gain: 0.2 }), 0).connect(this.muffle)
    engine.connect(new GainNode(ctx, { gain: 0.36 }), 1).connect(this.muffle)
    // The turbo and its valve come through the firewall a little brighter.
    engine
      .connect(new BiquadFilterNode(ctx, { type: 'bandpass', frequency: 2600, Q: 0.5 }), 1)
      .connect(new GainNode(ctx, { gain: 0.16 }))
      .connect(this.cabin)
    this.engine = engine
  }
  private knob(name: string, to: number) {
    const knob = this.engine?.parameters.get(name)
    if (knob && knob.value !== to) knob.value = to
  }
  get inside() {
    return this.ride.inside && this.ride.car === this.car
  }
  // How much the closed car keeps out, 0 to 1. Each open door lets a part of it in.
  get shut() {
    const { ride, car, inside } = this
    if (!inside || ride.behind) return 0
    const open = car.doors.reduce((most, d) => Math.max(most, d.swing), 0)
    return 1 - 0.85 * smooth(0, 0.7, open)
  }
  update(gas: number, hand: boolean) {
    const { desk, ride, car, inside } = this,
      { voice } = car.kind,
      { now } = desk,
      { shut } = this,
      on = ride.drives && inside
    if (!car.stands) return
    this.knob('rpm', car.rpm)
    this.knob('gas', on ? gas : 0)
    this.knob('boost', on ? car.boost : 0)
    // Reverse is no gear change one would hear.
    this.knob('gear', car.gear)
    this.knob('on', +on)

    // Where the two ends of the car are, and how far away.
    const ends = [car.at(0, car.kind.ends[1] + 0.1), car.at(0, car.kind.ends[0] - 0.7)],
      z = car.lift.at * 100 + 40
    ;[this.tail, this.nose].forEach((end, k) => {
      const [x, y] = ends[k]
      slide(end.positionX, (x - 470) / 100, now, 0.03)
      slide(end.positionY, z / 100, now, 0.03)
      slide(end.positionZ, (y - 425) / 100, now, 0.03)
    })
    const { walker } = ride,
      far = inside ? 3 : Math.hypot(car.x - walker.x, car.y - walker.y, car.z - walker.z) / 100,
      // Walls of the garage and of the house stand between.
      hidden = !ride.inside && walker.z > 150 ? 0.35 : 1
    slide(this.out.gain, ((1 - 0.94 * shut) * hidden) / (1 + (far / 7) ** 1.5), now, 0.06)
    slide(this.air.frequency, 16000 / (1 + far / 25), now, 0.1)
    slide(this.cabin.gain, shut * voice.cabin, now, 0.06)
    // A door that stands open lets the bright notes in.
    slide(this.muffle.frequency, 760 + 900 * gas * (car.rpm / voice.top) + 5000 * (1 - shut), now, 0.08)

    const ground = car.speed > 0.2 ? car.earth.kind(car.x, car.y) : 'beton',
      t = tyres(car, ground, hand),
      glass = 1 - 0.62 * shut,
      fast = smooth(6, 65, car.speed),
      wish = {
        roll: ['ruzgar', 0.34 * t.roll * (0.55 + 0.45 * glass), this.hum],
        stones: ['cakil', 0.3 * t.stones * glass, desk.master],
        leaves: ['yaprak', 0.5 * t.leaves * glass, desk.master],
        squeal: ['lastik', 0.2 * t.squeal * glass, desk.master],
        wind: ['ruzgar', 0.5 * fast, this.hum],
      } as const
    slide(this.hum.frequency, (ground === 'taş' ? 620 : 420) + 1500 * fast * glass, now, 0.1)
    for (const [name, [sound, gain, to]] of Object.entries(wish) as [
      keyof typeof wish,
      (typeof wish)[keyof typeof wish],
    ][]) {
      const level = car.speed > 0.2 ? gain / (inside ? 1 : 1 + far / 6) : 0
      let voice = this.loops[name]
      if (!voice && level > 0.002) voice = this.loops[name] = desk.forever(sound, to)
      if (voice) slide(voice.gain.gain, level, now, name === 'squeal' ? 0.05 : 0.1)
    }

    // A hit, as hard as it was, and the doors.
    const at = { x: car.x, y: car.y, z: car.z + 70 },
      near = inside ? 1 : 1 / (1 + (far / 4) ** 1.5),
      door = { rate: voice.door, at: inside ? undefined : at }
    if (car.knock > this.knock + 0.5)
      desk.once('çarpma', desk.master, {
        gain: clamp(car.knock / 9, 0.1, 0.8) * (1 - 0.35 * shut),
        rate: 0.9 + Math.random() * 0.2,
        echo: desk.sends.vadi,
        wet: 0.2,
      })
    this.knock = car.knock
    car.doors.forEach(({ swing, goal }, k) => {
      const was = this.doors[k],
        rolls = car.kind.doors[k].way === 'ray'
      // One that slides rolls on its rail both ways.
      if (rolls && !!goal !== this.goals[k])
        desk.once('sürgü', desk.master, { gain: 0.3 * near, at: door.at })
      this.goals[k] = !!goal
      if (!was && swing) desk.once('araba aç', desk.master, { gain: 0.3 * near, ...door })
      if (was && !swing) desk.once('araba kapa', desk.master, { gain: 0.42 * near, ...door })
      this.doors[k] = swing
    })
  }
}
