// Sounds made by numbers: wind, leaves, water, steps, doors, tyres and the echo of rooms. Each is a
// list of channels at RATE. Nothing here knows the browser.
import type { Floor } from './ses-yer.ts'

export const RATE = 44100
export type Wave = Float32Array<ArrayBuffer>[]
const TAU = 2 * Math.PI
export function dice(seed: number) {
  let s = seed | 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) | 0
    // The high bits are the good ones.
    return ((s >>> 8) & 0xffffff) / 0x1000000
  }
}
type Dice = () => number
const empty = (seconds: number) => new Float32Array(Math.round(seconds * RATE))

// A filter with a pitch: low, middle and high part of whatever runs through.
function filter(x: Float32Array, hertz: number, q: number, part: 'low' | 'band' | 'high') {
  const w = 2 * Math.sin((Math.PI * Math.min(hertz, RATE / 7)) / RATE)
  let [low, band] = [0, 0]
  for (let n = 0; n < x.length; n++) {
    low += w * band
    const high = x[n] - low - band / q
    band += w * high
    x[n] = part === 'low' ? low : part === 'high' ? high : band
  }
  return x
}
const noise = (seconds: number, r: Dice) => empty(seconds).map(() => 2 * r() - 1)
function add(to: Float32Array, x: Float32Array, at: number, gain = 1) {
  const from = Math.round(at * RATE)
  for (let n = 0; n < x.length && from + n < to.length; n++) to[from + n] += gain * x[n]
  return to
}
// Dies away with the given time, after an attack of `rise` seconds.
function decay(x: Float32Array, time: number, rise = 0.0008) {
  for (let n = 0; n < x.length; n++) {
    const t = n / RATE
    x[n] *= Math.min(1, t / rise) * Math.exp(-t / time)
  }
  return x
}
// A struck thing: some tones, each with its own time.
function ring(tones: [hertz: number, time: number, gain: number][], seconds: number) {
  const out = empty(seconds)
  for (const [f, time, gain] of tones)
    for (let n = 0; n < out.length; n++) {
      const t = n / RATE
      out[n] += gain * Math.exp(-t / time) * Math.sin(TAU * f * t) * Math.min(1, t / 0.0012)
    }
  return out
}
const burst = (r: Dice, hertz: number, q: number, time: number, rise?: number) =>
  decay(filter(noise(time * 6, r), hertz, q, 'band'), time, rise)
function peak(x: Float32Array<ArrayBuffer>, to: number) {
  let most = 1e-9
  for (const v of x) most = Math.max(most, Math.abs(v))
  for (let n = 0; n < x.length; n++) x[n] *= to / most
  return x
}
// Lets the end run over into the beginning.
function round(x: Float32Array, blend: number) {
  const b = Math.round(blend * RATE),
    n = x.length - b,
    out = x.slice(0, n) as Float32Array<ArrayBuffer>
  for (let k = 0; k < b; k++) {
    const t = ((k / b) * Math.PI) / 2
    out[k] = x[k] * Math.sin(t) + x[n + k] * Math.cos(t)
  }
  return out
}
// Many small sounds, `often` a second, one after another by chance.
function grains(seconds: number, often: number, r: Dice, make: (r: Dice) => Float32Array) {
  const out = empty(seconds),
    some = Array.from({ length: 24 }, () => make(r))
  for (let t = 0; t < seconds; t -= Math.log(1 - r()) / often)
    add(out, some[Math.floor(r() * some.length)], t, 0.2 + 0.8 * r() ** 3)
  return out
}
const pair = (make: (r: Dice) => Float32Array<ArrayBuffer>, seed: number): Wave => [
  make(dice(seed)),
  make(dice(seed + 77)),
]

// What never ends. The ends of each list fit together.
export const endless = {
  // Softer toward the high notes, like air.
  ruzgar: () =>
    pair((r) => {
      let [a, b, c] = [0, 0, 0]
      const x = empty(9).map(() => {
        const w = 2 * r() - 1
        a = 0.997 * a + 0.03 * w
        b = 0.965 * b + 0.09 * w
        c = 0.7 * c + 0.2 * w
        return a + b + c
      })
      return peak(round(x, 1.5), 0.8)
    }, 11),
  // Thousands of leaves that touch.
  yaprak: () =>
    pair((r) => {
      const x = grains(7, 420, r, (r) => burst(r, 2600 + 4200 * r(), 1.1, 0.006 + 0.016 * r(), 0.003)),
        air = filter(noise(7, r), 4200, 0.7, 'band')
      return peak(round(add(x, air, 0, 0.1) as Float32Array<ArrayBuffer>, 1), 0.7)
    }, 23),
  // Small stones and earth below a tyre.
  cakil: () =>
    pair(
      (r) =>
        peak(
          round(
            grains(3, 300, r, (r) => burst(r, 700 + 2600 * r() ** 2, 1.4, 0.003 + 0.006 * r())),
            0.4,
          ),
          0.7,
        ),
      31,
    ),
  lastik: () => {
    // Rubber that sticks and slips: a rough note and its neighbours, never quite still.
    const r = dice(5),
      x = empty(2.6)
    let [p, q, a, b] = [0, 0, 0, 0]
    for (let n = 0; n < x.length; n++) {
      a += (2 * r() - 1 - a) * 0.0016
      b += (2 * r() - 1 - b) * 0.004
      p = (p + (845 * (1 + 2.2 * a)) / RATE) % 1
      q = (q + (1130 * (1 + 2.6 * b)) / RATE) % 1
      x[n] = Math.tanh(1.6 * Math.sin(TAU * p) + Math.sin(TAU * q)) * (0.7 + 8 * b) + 0.5 * (r() - 0.5)
    }
    return [peak(round(filter(x, 1100, 0.9, 'band') as Float32Array<ArrayBuffer>, 0.5), 0.7)]
  },
  // Each bubble is a small bell whose note rises while it comes up.
  havuz: () =>
    pair((r) => {
      const x = grains(7, 110, r, (r) => {
        const f = 260 + 1500 * r() ** 2,
          time = 0.012 + 9 / f,
          out = empty(time * 5)
        let turn = 0
        for (let n = 0; n < out.length; n++) {
          const t = n / RATE
          turn += (f * (1 + 2.4 * t)) / RATE
          out[n] = Math.sin(TAU * turn) * Math.exp(-t / time) * Math.min(1, t / 0.002)
        }
        return out
      })
      return peak(
        round(add(x, filter(noise(7, r), 900, 0.6, 'band'), 0, 0.14) as Float32Array<ArrayBuffer>, 1),
        0.7,
      )
    }, 47),
  // The motor of the shutter and its slats, one after another over the edge of the box.
  kepenk: () => {
    const r = dice(61),
      x = empty(2.4)
    for (let n = 0; n < x.length; n++) {
      const t = n / RATE
      x[n] = 0.2 * Math.tanh(2 * Math.sin(TAU * 100 * t)) + 0.1 * Math.sin(TAU * 412.5 * t)
    }
    // 8.3 cm of each slat at 85 cm a second.
    for (let k = 0; k < 24; k++) {
      const at = k / 10
      add(x, burst(r, 1500 + 900 * r(), 2, 0.012), at, 0.9 + 0.4 * r())
      add(
        x,
        ring(
          [
            [310 + 40 * r(), 0.03, 0.4],
            [742, 0.02, 0.25],
          ],
          0.15,
        ),
        at + 0.004,
      )
    }
    return [peak(x, 0.7)]
  },
  // The fans of a computer at 1500 turns a minute: air, and above it the blades, 9 to a turn.
  fan: () =>
    pair((r) => {
      const air = filter(filter(noise(4.6, r), 620, 0.6, 'band'), 2600, 0.7, 'low')
      return peak(
        round(air, 0.6).map((v, n) => {
          const t = (n / RATE) * TAU,
            // Three that never run quite alike, each with whole turns in these 4 s.
            hum = 0.5 * Math.sin(225 * t) + 0.3 * Math.sin(226.25 * t) + 0.16 * Math.sin(450.5 * t)
          return v + 0.028 * hum * (1 + 0.2 * Math.sin(1.25 * t))
        }) as Float32Array<ArrayBuffer>,
        0.6,
      )
    }, 71),
}
export type Endless = keyof typeof endless

// One step: the heel, then the ball of the foot.
const feet: Record<Floor, (r: Dice) => Float32Array> = {
  ahşap(r) {
    const x = empty(0.34),
      one = (at: number, k: number) => {
        const f = 1 + 0.12 * (r() - 0.5)
        add(
          x,
          ring(
            [
              [88 * f, 0.034, 1],
              [176 * f, 0.022, 0.5],
              [318 * f, 0.016, 0.3],
              [505 * f, 0.01, 0.16],
            ],
            0.2,
          ),
          at,
          k,
        )
        add(x, burst(r, 1700, 0.9, 0.005), at, 0.5 * k)
      }
    one(0, 1)
    one(0.085 + 0.02 * r(), 0.42)
    return x
  },
  karo(r) {
    const x = empty(0.3)
    add(
      x,
      ring(
        [
          [142, 0.016, 0.8],
          [395, 0.01, 0.3],
        ],
        0.12,
      ),
      0,
    )
    add(x, burst(r, 2700 + 500 * r(), 1.2, 0.007), 0, 1.4)
    add(x, burst(r, 2100, 0.9, 0.012, 0.004), 0.08 + 0.02 * r(), 0.7)
    return x
  },
  beton(r) {
    const x = empty(0.3)
    add(
      x,
      ring(
        [
          [118, 0.02, 0.9],
          [240, 0.012, 0.3],
        ],
        0.14,
      ),
      0,
    )
    add(x, burst(r, 1700 + 400 * r(), 0.9, 0.008), 0, 1)
    add(x, burst(r, 2600, 0.7, 0.024, 0.008), 0.07 + 0.02 * r(), 0.5)
    return x
  },
  taş(r) {
    const x = empty(0.34)
    add(
      x,
      ring(
        [
          [126, 0.018, 0.9],
          [290, 0.01, 0.25],
        ],
        0.12,
      ),
      0,
    )
    add(x, burst(r, 1900, 0.9, 0.009), 0, 0.8)
    for (let k = 0; k < 9; k++)
      add(x, burst(r, 2400 + 2600 * r(), 2, 0.003), 0.01 + 0.13 * r(), 0.5 * r())
    return x
  },
  çim(r) {
    const x = empty(0.4)
    add(x, ring([[72, 0.03, 0.55]], 0.2), 0.01)
    add(x, burst(r, 1500, 0.5, 0.045, 0.02), 0, 0.5)
    for (let k = 0; k < 26; k++)
      add(x, burst(r, 2200 + 3800 * r(), 1.3, 0.004 + 0.006 * r(), 0.002), 0.16 * r(), 0.42 * r())
    return x
  },
  toprak(r) {
    const x = empty(0.36)
    add(x, ring([[84, 0.026, 0.9]], 0.18), 0)
    add(x, burst(r, 900, 0.6, 0.02, 0.006), 0, 0.7)
    for (let k = 0; k < 18; k++) add(x, burst(r, 900 + 2200 * r(), 1.6, 0.003), 0.14 * r(), 0.55 * r())
    return x
  },
  çay(r) {
    const x = empty(0.55)
    add(x, ring([[76, 0.028, 0.5]], 0.2), 0.02)
    for (let k = 0; k < 70; k++)
      add(x, burst(r, 1700 + 4300 * r(), 1.1, 0.006 + 0.012 * r(), 0.003), 0.3 * r(), 0.5 * r())
    return x
  },
}
export const floors = Object.keys(feet) as Floor[]
export const STEPS = 5 // each floor knows five, so no two in a row sound the same
export const step = (floor: Floor, k: number): Wave => [
  peak(feet[floor](dice(100 + k * 31 + floors.indexOf(floor) * 7)) as Float32Array<ArrayBuffer>, 0.7),
]

// A latch: two clicks of metal close together.
const latch = (x: Float32Array, r: Dice, at: number, k: number, f = 2300) => {
  add(
    x,
    ring(
      [
        [f, 0.006, 0.6],
        [f * 1.73, 0.004, 0.4],
        [f * 0.41, 0.012, 0.4],
      ],
      0.08,
    ),
    at,
    k,
  )
  add(x, burst(r, 3000, 1, 0.003), at, 0.8 * k)
}
export const single = {
  'kapı aç': () => {
    const r = dice(201),
      x = empty(0.6)
    latch(x, r, 0, 0.7)
    latch(x, r, 0.06, 0.4, 1900)
    add(x, burst(r, 420, 0.6, 0.12, 0.08), 0.08, 0.3)
    return [peak(x, 0.5)]
  },
  'kapı kapa': () => {
    const r = dice(202),
      x = empty(0.7)
    add(
      x,
      ring(
        [
          [82, 0.06, 1],
          [131, 0.045, 0.6],
          [214, 0.03, 0.35],
          [371, 0.016, 0.2],
        ],
        0.5,
      ),
      0,
    )
    add(x, burst(r, 700, 0.6, 0.02), 0, 0.7)
    latch(x, r, 0.014, 0.35)
    return [peak(x, 0.7)]
  },
  // The gates of the garden: heavier, with an iron bolt.
  'bahçe aç': () => {
    const r = dice(203),
      x = empty(0.8)
    latch(x, r, 0, 1, 1250)
    latch(x, r, 0.11, 0.7, 980)
    add(
      x,
      ring(
        [
          [640, 0.09, 0.14],
          [1012, 0.06, 0.1],
        ],
        0.5,
      ),
      0.11,
    )
    return [peak(x, 0.55)]
  },
  'bahçe kapa': () => {
    const r = dice(204),
      x = empty(1)
    add(
      x,
      ring(
        [
          [68, 0.07, 1],
          [147, 0.05, 0.6],
          [655, 0.12, 0.16],
          [1040, 0.08, 0.12],
        ],
        0.8,
      ),
      0,
    )
    add(x, burst(r, 900, 0.6, 0.024), 0, 0.8)
    latch(x, r, 0.03, 0.8, 1180)
    return [peak(x, 0.75)]
  },
  dolap: () => {
    const r = dice(205),
      x = empty(0.25)
    add(
      x,
      ring(
        [
          [190, 0.018, 0.8],
          [420, 0.01, 0.4],
        ],
        0.15,
      ),
      0,
    )
    add(x, burst(r, 1500, 0.9, 0.006), 0, 0.5)
    return [peak(x, 0.4)]
  },
  'kepenk dur': () => {
    const r = dice(206),
      x = empty(0.9)
    add(
      x,
      ring(
        [
          [74, 0.08, 1],
          [233, 0.05, 0.4],
          [517, 0.07, 0.2],
          [893, 0.05, 0.12],
        ],
        0.7,
      ),
      0,
    )
    for (let k = 0; k < 6; k++)
      add(x, burst(r, 1300 + 900 * r(), 1.5, 0.01), 0.02 + 0.16 * r(), 0.7 * r())
    return [peak(x, 0.75)]
  },
  'araba aç': () => {
    const r = dice(207),
      x = empty(0.4)
    add(
      x,
      ring(
        [
          [165, 0.02, 0.7],
          [330, 0.012, 0.3],
        ],
        0.15,
      ),
      0,
    )
    latch(x, r, 0, 0.8, 1500)
    latch(x, r, 0.035, 0.5, 1150)
    return [peak(x, 0.55)]
  },
  // Solid, low and short, as a good door falls shut.
  'araba kapa': () => {
    const r = dice(208),
      x = empty(0.6)
    add(
      x,
      ring(
        [
          [58, 0.055, 1],
          [97, 0.04, 0.8],
          [168, 0.022, 0.4],
        ],
        0.45,
      ),
      0,
    )
    add(x, burst(r, 480, 0.6, 0.016), 0, 0.9)
    latch(x, r, 0.012, 0.28, 1350)
    return [peak(x, 0.85)]
  },
  // The sliding door of a van: rollers in their rail, slower toward its end.
  sürgü: () => {
    const r = dice(210),
      x = empty(1)
    add(x, burst(r, 300, 0.7, 0.19, 0.12), 0.02, 1)
    add(x, burst(r, 1150, 1.1, 0.17, 0.1), 0.03, 0.5)
    for (let k = 0; k < 9; k++) add(x, burst(r, 800 + 500 * r(), 2, 0.006), 0.05 + 0.09 * k, 0.3 * r())
    return [peak(x, 0.5)]
  },
  // Two notes through the lips to call a dog, the second one up. Hardly more than one tone each, with
  // the air that misses it.
  ıslık: () => {
    const r = dice(211),
      x = empty(1)
    for (const [at, long, a, b, c] of [
      [0.01, 0.27, 1500, 2350, 1650],
      [0.36, 0.44, 1450, 1900, 2900],
    ]) {
      const tone = empty(long),
        air = filter(noise(long, r), (a + b + c) / 3, 2.5, 'band')
      let turn = 0
      for (let n = 0; n < tone.length; n++) {
        const t = n / tone.length,
          f = (1 - t) ** 2 * a + 2 * t * (1 - t) * b + t * t * c
        turn += (f * (1 + 0.006 * Math.sin((TAU * 7 * n) / RATE))) / RATE
        tone[n] =
          Math.min(1, n / RATE / 0.03, (1 - t) * (long / 0.07)) *
          (Math.sin(TAU * turn) + 0.05 * Math.sin(2 * TAU * turn) + 0.1 * air[n])
      }
      add(x, tone, at)
    }
    return [peak(x, 0.5)]
  },
  // Sheet metal and plastic.
  çarpma: () => {
    const r = dice(209),
      x = empty(1)
    add(
      x,
      ring(
        [
          [52, 0.09, 1],
          [118, 0.06, 0.8],
          [287, 0.05, 0.35],
          [611, 0.05, 0.2],
        ],
        0.8,
      ),
      0,
    )
    add(x, burst(r, 650, 0.5, 0.05), 0, 1.2)
    for (let k = 0; k < 16; k++)
      add(x, burst(r, 1400 + 2600 * r(), 2, 0.008), 0.01 + 0.22 * r() ** 2, 0.6 * r())
    return [peak(x, 0.9)]
  },
  // The computer upstairs: the switch on its case, in and out again.
  düğme: () => {
    const r = dice(211),
      x = empty(0.3)
    latch(x, r, 0, 0.8, 1500)
    latch(x, r, 0.085, 0.45, 1950)
    return [peak(x, 0.5)]
  },
  // A key that reaches its bed.
  tuş: () => {
    const r = dice(212),
      x = empty(0.12)
    add(
      x,
      ring(
        [
          [310, 0.012, 0.7],
          [880, 0.006, 0.5],
          [2350, 0.003, 0.3],
        ],
        0.1,
      ),
      0.002,
    )
    add(x, burst(r, 3600, 1.1, 0.0035), 0, 0.9)
    return [peak(x, 0.5)]
  },
  fare: () => {
    const r = dice(213),
      x = empty(0.12)
    add(x, burst(r, 4200, 1.6, 0.002), 0, 1)
    add(x, burst(r, 3100, 1.6, 0.002), 0.055, 0.5)
    return [peak(x, 0.4)]
  },
  // Three notes, each like a small bell, once the desktop is there.
  açılış: () => {
    const x = empty(2.6)
    ;[392, 587.33, 783.99].forEach((f, k) =>
      add(
        x,
        ring(
          [
            [f, 0.55, 1],
            [2 * f, 0.28, 0.35],
            [3.01 * f, 0.12, 0.12],
            [f / 2, 0.5, 0.3],
          ],
          2,
        ),
        0.14 * k,
        0.7 + 0.15 * k,
      ),
    )
    // Out softly, also where the last note is cut.
    return [peak(x, 0.5).map((v, n) => v * Math.min(1, (x.length - n) / (0.4 * RATE)))]
  },
}
export type Single = keyof typeof single

// The echo of a place: noise that dies away, the high notes first.
function echo(seconds: number, dull: number, early: number, seed: number): Wave {
  return pair((r) => {
    const x = empty(seconds * 1.3)
    let low = 0
    for (let n = 0; n < x.length; n++) {
      const t = n / RATE,
        open = Math.exp(-dull * t)
      low += (2 * r() - 1 - low) * (0.08 + 0.8 * open)
      x[n] = low * Math.exp((-6.9 * t) / seconds) * Math.min(1, t / early)
    }
    // A few walls answer on their own before that.
    for (let k = 1; k < 7; k++)
      x[Math.round(RATE * early * k * (0.8 + 0.5 * r()))] += (0.9 - 0.1 * k) * (r() < 0.5 ? -1 : 1)
    let sum = 0
    for (const v of x) sum += v * v
    return x.map((v) => v / Math.sqrt(sum)) as Float32Array<ArrayBuffer>
  }, seed)
}
export const echoes = {
  oda: () => echo(0.38, 9, 0.004, 301),
  karo: () => echo(0.95, 3.5, 0.006, 302),
  // Across the valley and back.
  vadi: () => echo(2.3, 3, 0.07, 303),
}
export type Echo = keyof typeof echoes
