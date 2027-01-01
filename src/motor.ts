// The sound of an engine, made sample by sample from the turn of its crankshaft, so it always fits the
// revs. It has as many cylinders as its voice has strengths. Each cylinder sends one burst of gas into the exhaust every two turns.
// The pipes and the silencer keep their own tone while the revs climb through them, that is what
// tells an engine from an organ. In a diesel the fuel catches fire all at once: each burst also knocks
// on the block and the block rings. The numbers of each car stand in src/araclar.ts. Nothing here
// knows the browser: src/ses-islemci.ts runs it on the audio thread, tests/ses.test.mjs measures it.
import { F44, type Voice } from './araclar.ts'

export type Ask = {
  rpm: number
  gas: number // 0 to 1
  boost: number // 0 to 1, what the turbo gives
  gear: number // a higher one cuts the ignition for a moment, a lower one blips the throttle
  on: boolean
}
const TAU = 2 * Math.PI

// Two poles and a peak, for noise that has a pitch.
class Band {
  a = 0
  b = 0
  run(x: number, w: number, damp: number) {
    this.a += w * (x - this.b - damp * this.a)
    this.b += w * this.a
    return this.a
  }
}
// A pipe: what runs to its open end comes back upside down and duller.
class Pipe {
  line: Float32Array
  at = 0
  low = 0
  back: number
  dull: number
  constructor(rate: number, seconds: number, back: number, dull: number) {
    this.line = new Float32Array(Math.max(2, Math.round(rate * seconds)))
    this.back = back
    this.dull = 1 - Math.exp((-TAU * dull) / rate)
  }
  run(x: number) {
    this.low += (this.line[this.at] - this.low) * this.dull
    const y = x - this.back * this.low
    this.line[this.at] = y
    this.at = (this.at + 1) % this.line.length
    return y
  }
}

export class Motor {
  rate: number
  voice: Voice
  turn = 0 // 0 to 1 over two turns of the crankshaft
  speed = 0 // revs per minute right now
  life = 0 // seconds since the key was turned, 0 while off
  load = 0
  heat = 0 // how hard it just worked: a hot exhaust crackles when the throttle shuts
  spool = 0
  gear = 1
  cut = 0
  blip = 0
  bangs = 0
  puff = 0
  was = 0 // throttle a moment ago
  burst: number[] // strength of the burst each cylinder sends now
  rasp = 0
  tick = 0
  seed = 20270101
  long: Pipe
  short: Pipe
  box = [0, 0, 0]
  drone = new Band()
  breath = new Band()
  hiss = new Band()
  blow = new Band()
  clack = new Band()
  rub = 0
  whistle = 0
  starter = 0
  // The blow on the block of a diesel, the parts of it that ring, its pump and its fan.
  tap = 0
  block: Band[]
  pump = 0
  blades = new Band()
  constructor(rate: number, voice = F44.voice) {
    const [long, back, dull, short, back2, dull2] = voice.pipes
    this.rate = rate
    this.voice = voice
    this.long = new Pipe(rate, long, back, dull)
    this.short = new Pipe(rate, short, back2, dull2)
    this.block = voice.ring.map(() => new Band())
    this.burst = voice.strong.map(() => 0)
  }
  private chance() {
    this.seed = (Math.imul(this.seed, 1664525) + 1013904223) | 0
    return this.seed / 4294967296 + 0.5
  }
  private fire(k: number, gas: number) {
    const { speed, voice } = this,
      calm = Math.max(0, 1 - speed / 2200)
    // At idle every burst is a little different, that is the lope of a cold morning.
    let strength = voice.strong[k] * (1 + (this.chance() - 0.5) * (0.07 + voice.lope * calm))
    if (this.bangs > 0) {
      this.bangs--
      strength *= 2
      this.rasp = 1
    } else if (
      // Not between two gears, there the ignition is off.
      voice.crackle &&
      this.cut <= 0 &&
      gas < 0.05 &&
      speed > 1900 &&
      this.chance() < 0.24 * this.heat * Math.min(1, speed / 3500)
    ) {
      // Left over fuel burns in the pipe.
      strength *= 2.5 + 5 * this.chance() * this.heat
      this.rasp = 0.5 + 0.5 * this.chance()
    }
    this.burst[k] = strength
    this.tick = 1
    if (!voice.knock) return
    // Hardest when slow. Rolling along without throttle it gets no fuel at all.
    const fuel = gas > 0.02 ? 1 : Math.min(1, Math.max(0, 3 - speed / (0.65 * voice.idle)))
    this.tap =
      voice.knock *
      strength *
      fuel *
      (0.5 + 0.6 * calm + 0.35 * this.load) *
      (0.7 + 0.6 * this.chance())
  }
  // Fills two lists: what leaves the exhaust and what one hears from under the bonnet.
  run(pipe: Float32Array, bay: Float32Array, ask: Ask) {
    const { rate, voice } = this,
      [still, loaded, higher] = voice.open,
      many = voice.strong.length,
      h = 1 / rate
    if (!ask.on && this.speed < 25) {
      this.speed = this.life = this.load = this.spool = this.heat = 0
      // What still rings in the pipes dies away.
      if (Math.abs(this.long.low) + Math.abs(this.box[2]) < 1e-5) {
        pipe.fill(0)
        bay.fill(0)
        this.gear = ask.gear
        return
      }
    }
    if (ask.gear !== this.gear) {
      const [seconds, from] = voice.cut
      if (ask.on && ask.gear > this.gear && ask.gas > from && this.speed > 0.4 * voice.top)
        this.cut = seconds
      if (ask.on && ask.gear < this.gear && this.speed > 1500) this.blip = 0.16
      this.gear = ask.gear
    }
    // The valve of the turbo lets go when the foot leaves the pedal, or between two gears.
    if (this.was > 0.5 && ask.gas < 0.3 && this.spool > 0.35) this.puff = this.spool
    this.was = ask.gas
    const fade = (seconds: number) => 1 - Math.exp(-h / seconds),
      quick = fade(0.014),
      slow = fade(ask.on ? 0.03 : 0.22),
      warm = fade(0.9),
      spooling = fade(ask.boost > this.spool ? 0.22 : 0.4),
      puffing = Math.exp(-h / 0.13),
      rasping = Math.exp(-h / 0.011),
      ticking = Math.exp(-h / 0.0009),
      tapping = Math.exp(-h / 0.0016),
      rubbing = 1 - Math.exp((-TAU * 26) / rate)
    for (let n = 0; n < pipe.length; n++) {
      // The revs: pulled by the starter, caught, then as the gearbox says.
      let goal = 0
      if (ask.on) {
        this.life += h
        const since = this.life - voice.cranking
        goal =
          since < 0 ? voice.crank : Math.max(ask.rpm, voice.idle + voice.flare * Math.exp(-since / 0.3))
      } else this.life = 0
      this.speed += (goal - this.speed) * (ask.on && this.life > voice.cranking ? quick : slow)
      const { speed } = this,
        runs = ask.on && this.life > voice.cranking,
        high = Math.min(1, speed / voice.top)
      if (this.cut > 0) {
        this.cut -= h
        if (this.cut <= 0) {
          if (voice.crackle) this.bangs = 3
          this.puff = Math.max(this.puff, this.spool * 0.35)
        }
      }
      if (this.blip > 0) this.blip -= h
      const gas = !runs ? 0 : this.cut > 0 ? 0.02 : this.blip > 0 ? Math.max(0.5, ask.gas) : ask.gas
      this.load += (gas * (0.45 + 0.55 * ask.boost) - this.load) * quick * 0.6
      this.heat += (Math.min(1, this.load * high * 1.5) - this.heat) * warm
      this.spool += (ask.boost * Math.min(1, speed / voice.spin) - this.spool) * spooling

      // The crankshaft turns. A cylinder that comes round sends its burst.
      const before = this.turn
      this.turn += (speed * h) / 120
      const noise = this.chance() * 2 - 1,
        wide = 0.02 + 0.03 * high
      let flow = 0
      for (let k = 0; k < many; k++) {
        const from = before + 1 + k / many + voice.skew[k],
          to = this.turn + 1 + k / many + voice.skew[k]
        if (Math.floor(from) !== Math.floor(to)) this.fire(k, runs ? gas : 1)
        const t = to - Math.floor(to)
        if (t < 0.27) {
          // First the pressure lets go, then the piston pushes out the rest.
          const u = t / wide
          flow += this.burst[k] * (u * Math.exp(1 - u) + 0.3 * Math.sin((Math.PI * t) / 0.27))
        }
      }
      if (this.turn >= 1) this.turn -= 1
      this.rasp *= rasping
      this.tick *= ticking
      const power = runs ? voice.rest + (1 - voice.rest) * this.load : speed > 60 ? 0.07 : 0,
        rough = noise * flow * (0.1 + 0.16 * this.load + 1.1 * this.rasp)

      // Through the pipes and the silencer. More throttle opens its flap and the tone gets brighter.
      const gone = this.long.run((flow - 0.105 * many + rough) * power),
        rings = 0.62 * gone + 0.6 * this.short.run(gone),
        { box } = this,
        open =
          1 - Math.exp((-TAU * (still + loaded * this.load + higher * high + 2600 * this.rasp)) / rate)
      box[0] += (rings - box[0]) * open
      box[1] += (box[0] - box[1]) * open
      this.rub += (box[1] - this.rub) * rubbing
      box[2] = box[1] - this.rub
      const boom = this.drone.run(box[2], (TAU * voice.drone) / rate, 0.5)
      // The block of a diesel rings at a few notes of its own.
      let ring = 0
      if (voice.knock) {
        const blow = this.tap * (0.15 + 0.85 * noise)
        for (let k = 0; k < this.block.length; k++)
          ring += this.block[k].run(blow, (TAU * voice.ring[k]) / rate, 0.1 + 0.03 * k) * (1 - 0.2 * k)
        this.tap *= tapping
      }
      pipe[n] = Math.tanh(1.5 * box[2] + 0.5 * boom + 0.22 * ring) * 0.72 * voice.loud

      // Under the bonnet: air drawn in, the click of the injectors, the turbo and its valve.
      const air =
          this.breath.run(
            noise * (0.25 + flow) * (0.05 + 0.5 * this.load),
            (TAU * (260 + 520 * high)) / rate,
            0.7,
          ) *
          (0.25 + 0.75 * high),
        click = this.clack.run(noise * this.tick, (TAU * 3400) / rate, 0.5) * (runs ? 0.2 : 0),
        spin = this.spool
      this.whistle = (this.whistle + (voice.whistle[0] + voice.whistle[1] * spin) * h) % 1
      const sing = Math.sin(TAU * this.whistle) * spin * spin * 0.016 * voice.turbo,
        rush =
          this.hiss.run(noise, (TAU * (1900 + 2600 * spin)) / rate, 0.9) *
          spin *
          spin *
          0.05 *
          voice.turbo
      this.puff *= puffing
      const sigh =
        this.blow.run(noise, (TAU * (900 + 2300 * this.puff)) / rate, 0.6) *
        this.puff *
        0.26 *
        voice.valve *
        (1 + 0.45 * Math.sin(TAU * 27 * this.life))
      // The starter: a small toothed wheel on a large one, slower on every compression.
      let crank = 0
      if (ask.on && !runs) {
        const press = 0.5 + 0.5 * Math.sin(TAU * many * this.turn)
        this.starter = (this.starter + ((speed * (1.06 - 0.12 * press)) / 60) * 132 * h) % 1
        crank = (this.starter * 2 - 1 + 0.5 * noise) * (0.07 + 0.07 * press) * Math.min(1, speed / 150)
      }
      let works = 0.55 * ring
      if (voice.whine) {
        // The gears before the injection pump, 27 teeth, and the fan behind the radiator.
        this.pump = (this.pump + (speed / 60) * 27 * h) % 1
        works +=
          voice.whine * (this.pump * 2 - 1) * 0.035 * (0.3 + 0.7 * high) * (runs ? 1 : 0) +
          voice.fan *
            this.blades.run(noise, (TAU * (300 + 700 * high)) / rate, 0.8) *
            high *
            high *
            0.16
      }
      bay[n] = Math.tanh(1.2 * (air + click + sing + rush + sigh + crank + 0.16 * gone + works))
    }
  }
}
