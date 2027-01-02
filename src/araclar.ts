// The cars of the house and what makes each of them drive, sound and look like itself: the BMW in the
// garage, the two pickups on the lane outside the garden, the Raptor, the Transit, the Egea and the Hilux
// that only come when called. src/araba.ts moves them, src/motor.ts makes their sound, src/araba-model.ts draws
// them. Sizes are metres, `side` counts toward the driver's left and `ahead` toward the nose, both from
// the middle between the axles. Places and heights are plan centimetres, see docs/HARITA.md.

// A door: the name in “… aç” and “… kapat”, its hinge as in scripts/araba.mjs and
// scripts/kamyonet.mjs, how long it is, and the eye of whoever sits behind it. A door of the boot has no
// seat. `ray` slides back along the side, its hinge is its front edge. `arka` closes the tail: shut, it
// reaches from its hinge to the middle. `wide` is how far it opens where that differs from the others.
export type Door = {
  node: string
  object: string
  side: 1 | -1
  hinge: [side: number, ahead: number]
  long: number
  eye?: [side: number, up: number, ahead: number]
  way?: 'ray' | 'arka'
  wide?: number
}
// What the crankshaft sounds like, see src/motor.ts.
export type Voice = {
  idle: number
  top: number // revs where it is at its loudest
  crank: number // what the starter motor turns
  cranking: number // seconds until it catches
  flare: number // how far it shoots up then
  strong: readonly number[] // no two cylinders are the same
  skew: readonly number[]
  lope: number // how uneven it idles
  pipes: readonly [
    long: number,
    back: number,
    dull: number,
    short: number,
    back2: number,
    dull2: number,
  ]
  open: readonly [still: number, load: number, high: number] // brightness of the silencer, hertz
  drone: number
  rest: number // how loud it is without throttle, and then the exhaust as a whole
  loud: number
  cabin: number // how much of it reaches the seats
  knock: number // the hard blow of a diesel when its fuel catches fire
  ring: readonly number[] // where the block rings from it, hertz
  whine: number // gears of the injection pump
  fan: number // the fan on the crankshaft
  turbo: number
  spin: number // revs where the turbo has all it needs
  whistle: readonly [low: number, more: number]
  valve: number // the sigh when the foot leaves the pedal
  crackle: number
  cut: readonly [seconds: number, gas: number] // no power between two gears, from this throttle on
  door: number // pitch of its doors
}
export type Spot = { x: number; y: number; yaw: number; z: number }
type Half = readonly (readonly [side: number, ahead: number])[]

const door = (
  node: string,
  object: string,
  side: 1 | -1,
  hinge: readonly [number, number],
  long: number,
  eye?: readonly [number, number, number],
  more: Pick<Door, 'way' | 'wide'> = {},
): Door => ({
  node,
  object,
  side,
  hinge: [hinge[0] * side, hinge[1]],
  long,
  ...(eye && { eye: [eye[0] * side, eye[1], eye[2]] }),
  ...more,
})
// The line around a car, every 25 cm or so, from the points of its left half.
const around = (half: Half) => {
  const line: [side: number, ahead: number][] = []
  for (const way of [1, -1])
    for (let k = 1; k < half.length; k++) {
      const [[as, aa], [bs, ba]] = [half[k - 1], half[k]],
        many = Math.ceil(Math.hypot(bs - as, ba - aa) / 0.26)
      // Both halves start with the point the other one ends with.
      for (let m = 0; m < many; m++) {
        const t = way > 0 ? m / many : (m + 1) / many
        line.push([way * (as + (bs - as) * t), aa + (ba - aa) * t])
      }
    }
  return line
}

// The body is that of a 218i. It drives and sounds like its strong sister, the M235i: two litres with a
// turbo, 450 Nm from 1750 to 4500 rpm, 225 kW from 5000 to 6250.
export const F44 = {
  id: 'f44',
  name: 'BMW 218i',
  about: 'Gran Coupé · otomatik',
  // The words of the news when it comes.
  it: 'BMW',
  // Where it stands at the beginning, nose to the road.
  home: { x: -482, y: 589, yaw: Math.PI, z: -44 } as Spot,
  place: 'Garajda',
  wheelbase: 2.67,
  track: 1.544,
  radius: 0.32,
  height: 142,
  mass: 1645, // with its driver
  inertia: 2750,
  // 58 percent of the weight rests on the front axle: how far before the middle the weight lies.
  cg: 0.16 * (2.67 / 2),
  tall: 0.53, // height of the centre of gravity
  lock: 0.57, // most turn of a front wheel, for a turning circle of 11.4 m
  rim: 14.2, // turns of the steering wheel for one of the front wheels
  torque: [
    [700, 190],
    [1200, 330],
    [1750, 450],
    [4500, 450],
    [5000, 430],
    [6250, 344],
    [6700, 285],
    [7000, 0],
  ] as readonly (readonly [rpm: number, newton: number])[],
  gears: [5.519, 3.184, 2.05, 1.492, 1.235, 1, 0.801, 0.673] as readonly number[],
  back: 4.221,
  final: 3.075,
  gain: 0.865,
  idle: 750,
  redline: 6500,
  top: 250 / 3.6,
  // The gearbox holds the first two gears back, or the belts inside would slip. Then all of them,
  // and the reverse gear.
  held: [345, 430] as readonly number[],
  most: 450,
  backing: 260,
  // How far the engine runs ahead of the wheels at the start, and what a converter adds then.
  slip: 1650,
  converter: 0.7,
  shift: 0.2, // seconds between two gears
  blow: [5.5, 14] as readonly [number, number], // how fast the turbo comes and goes
  early: 1900, // where it shifts up without hurry
  share: [0.54, 0.46] as readonly [front: number, rear: number],
  wind: 0.41,
  brakes: 1.2,
  // How the tyres hold on a road and off it, next to those of the BMW.
  hold: [1, 1] as readonly [hard: number, soft: number],
  bite: 0.84, // the part of it that pushes the car ahead
  lean: [0.0034, 0.0056] as readonly [pitch: number, roll: number],
  firm: 1, // its springs
  // The body as a box with round corners, for whoever walks around it, and how far it reaches.
  box: { side: 0.9, half: 2.24, middle: -0.06 },
  ends: [2.23, -2.31] as readonly [nose: number, tail: number],
  outline: around([
    [0, 2.23],
    [0.35, 2.19],
    [0.6, 2.1],
    [0.78, 1.97],
    [0.88, 1.74],
    [0.9, 1.4],
    [0.9, -1.55],
    [0.85, -1.85],
    [0.72, -2.18],
    [0.5, -2.28],
    [0, -2.31],
  ]),
  doors: [
    door('Door_FL', 'Sürücü kapısını', 1, [0.845, 0.755], 1.08, [0.355, 1.13, -0.2]),
    door('Door_FR', 'Ön yolcu kapısını', -1, [0.845, 0.755], 1.08, [0.355, 1.13, -0.22]),
    door('Door_RL', 'Sol arka kapıyı', 1, [0.845, -0.305], 0.9, [0.34, 1.11, -0.98]),
    door('Door_RR', 'Sağ arka kapıyı', -1, [0.845, -0.305], 0.9, [0.34, 1.11, -0.98]),
  ],
  // The camera behind it: how far away, and what it looks at above the ground.
  chase: [7, 1] as readonly [away: number, up: number],
  tint: '#5fb0ff', // on the map
  voice: {
    idle: 750,
    top: 6500,
    crank: 230,
    cranking: 0.62,
    flare: 1050,
    strong: [1, 0.9, 1.05, 0.93],
    skew: [0, 0.0035, -0.002, 0.0025],
    lope: 0.22,
    pipes: [0.0053, 0.56, 1500, 0.00183, 0.42, 3200],
    open: [420, 2300, 900],
    drone: 92,
    rest: 0.2,
    loud: 1,
    cabin: 1,
    knock: 0,
    ring: [],
    whine: 0,
    fan: 0,
    turbo: 1,
    spin: 3800,
    whistle: [2300, 6400],
    valve: 1,
    crackle: 1,
    cut: [0.115, 0.5],
    door: 1,
  } as Voice,
}
// A car without a `home` stands nowhere until somebody calls it.
export type Kind = Omit<typeof F44, 'id' | 'home' | 'place'> & {
  id: 'f44' | 'isuzu' | 'l200' | 'raptor' | 'transit' | 'egea' | 'hilux'
  home?: Spot
  place?: string
}

// The Isuzu TFR with the 4JA1: a diesel without a turbo that blows its fuel straight into the
// cylinders, 172 Nm at 2000 rpm and 59 kW at 4000. Five gears by hand, the rear axle drives.
export const ISUZU: Kind = {
  id: 'isuzu',
  name: 'Isuzu kamyonet',
  about: '2.5 dizel · düz vites',
  it: 'Isuzu',
  // On the lane past our gate, where it ends, nose to the village. Both gates stay clear: this one
  // stands between them, the L200 behind the small one.
  home: { x: -70, y: 2190, yaw: -Math.PI / 2, z: -49 },
  place: 'Evin önünde',
  wheelbase: 3.025,
  track: 1.384,
  radius: 0.324,
  height: 171,
  mass: 1400,
  inertia: 2950,
  cg: 0.02 * (3.025 / 2),
  tall: 0.62,
  lock: 0.63,
  rim: 19,
  torque: [
    [600, 105],
    [1000, 145],
    [1500, 165],
    [2000, 172],
    [2500, 170],
    [3000, 164],
    [3500, 155],
    [4000, 141],
    [4300, 110],
    [4500, 0],
  ],
  gears: [4.122, 2.493, 1.504, 1, 0.855],
  back: 3.72,
  final: 4.1,
  gain: 0.88,
  idle: 760,
  redline: 4200,
  top: 140 / 3.6,
  held: [],
  most: 172,
  backing: 172,
  slip: 850,
  converter: 0,
  shift: 0.5,
  blow: [9, 14],
  early: 1700,
  share: [0, 1],
  wind: 0.74,
  brakes: 1,
  // Only the rear axle pulls, on coarse tyres: with these it climbs every lane of the village.
  hold: [0.86, 1.3],
  bite: 1,
  lean: [0.0052, 0.0082],
  firm: 0.84,
  box: { side: 0.93, half: 2.447, middle: -0.247 },
  ends: [2.21, -2.7],
  outline: around([
    [0, 2.2],
    [0.5, 2.17],
    [0.76, 2.08],
    [0.83, 1.85],
    [0.83, 0],
    [0.93, -0.3],
    [0.93, -2.55],
    [0.8, -2.69],
    [0, -2.69],
  ]),
  doors: [
    door('Door_FL', 'Sürücü kapısını', 1, [0.79, 1.0365], 1.19, [0.374, 1.25, 0.02]),
    door('Door_FR', 'Yolcu kapısını', -1, [0.79, 1.0365], 1.19, [0.374, 1.25, 0.02]),
  ],
  chase: [7.6, 1.2],
  tint: '#d3dbe2',
  voice: {
    idle: 760,
    top: 4200,
    crank: 185,
    cranking: 0.95,
    flare: 320,
    strong: [1, 0.86, 1.08, 0.92],
    skew: [0, 0.004, -0.003, 0.003],
    lope: 0.32,
    pipes: [0.0071, 0.5, 900, 0.0027, 0.36, 1700],
    open: [360, 1000, 500],
    drone: 68,
    rest: 0.36,
    loud: 1,
    cabin: 1.35,
    knock: 1,
    ring: [560, 1180, 1950, 3100],
    whine: 0.5,
    fan: 0.8,
    turbo: 0,
    spin: 3000,
    whistle: [2300, 0],
    valve: 0,
    crackle: 0,
    cut: [0.42, 0.05],
    door: 1.16,
  },
}

// The Mitsubishi L200 in the body of 2019, with the strong 2.5 DI-D of the one before: 350 Nm from 1800
// to 3500 rpm, 131 kW at 3750. An automatic with five gears, all four wheels drive.
export const L200: Kind = {
  id: 'l200',
  name: 'Mitsubishi L200',
  about: '4×4 dizel · 178 beygir',
  it: 'L200',
  // A little toward the meadow, so that it gets out past the Isuzu in one go.
  home: { x: 600, y: 2220, yaw: -Math.PI / 2, z: -49 },
  place: 'Evin önünde',
  wheelbase: 3.0137,
  track: 1.52,
  radius: 0.3852,
  height: 183, // of its roof, the thin aerial reaches a little higher
  mass: 1990,
  inertia: 4200,
  cg: 0.11 * (3.0137 / 2),
  tall: 0.68,
  lock: 0.607,
  rim: 17,
  torque: [
    [700, 130],
    [1200, 230],
    [1800, 350],
    [3500, 350],
    [3750, 334],
    [4000, 313],
    [4300, 240],
    [4500, 0],
  ],
  gears: [3.52, 2.042, 1.4, 1, 0.716],
  back: 3.224,
  final: 3.917,
  gain: 0.85,
  idle: 750,
  redline: 4200,
  top: 176 / 3.6,
  held: [],
  most: 350,
  backing: 300,
  slip: 1350,
  converter: 0.9,
  shift: 0.3,
  blow: [3.2, 11],
  early: 1750,
  share: [0.4, 0.6],
  wind: 0.72,
  brakes: 1.15,
  hold: [0.88, 1.22],
  bite: 0.84,
  lean: [0.0046, 0.0076],
  firm: 0.86,
  box: { side: 0.913, half: 2.673, middle: -0.278 },
  ends: [2.395, -2.951],
  outline: around([
    [0, 2.395],
    [0.46, 2.38],
    [0.67, 2.3],
    [0.8, 2.2],
    [0.89, 2.08],
    [0.913, 1.8],
    [0.913, -1.8],
    [0.88, -2.3],
    [0.866, -2.82],
    [0.82, -2.94],
    [0, -2.951],
  ]),
  doors: [
    door('Door_FL', 'Sürücü kapısını', 1, [0.84, 0.975], 1.155, [0.338, 1.43, 0.075]),
    door('Door_FR', 'Ön yolcu kapısını', -1, [0.84, 0.975], 1.155, [0.38, 1.43, 0.06]),
    door('Door_RL', 'Sol arka kapıyı', 1, [0.84, -0.165], 0.93, [0.378, 1.42, -0.74]),
    door('Door_RR', 'Sağ arka kapıyı', -1, [0.84, -0.165], 0.93, [0.378, 1.42, -0.74]),
  ],
  chase: [7.8, 1.3],
  tint: '#f0a35c',
  voice: {
    idle: 750,
    top: 4200,
    crank: 215,
    cranking: 0.7,
    flare: 480,
    strong: [1, 0.94, 1.03, 0.96],
    skew: [0, 0.002, -0.0015, 0.002],
    lope: 0.14,
    pipes: [0.0061, 0.54, 1100, 0.0022, 0.4, 2300],
    open: [380, 1500, 600],
    drone: 78,
    rest: 0.28,
    loud: 0.95,
    cabin: 0.95,
    knock: 0.45,
    ring: [640, 1400, 2300, 3600],
    whine: 0.15,
    fan: 0.45,
    turbo: 2,
    spin: 2100,
    whistle: [3100, 7200],
    valve: 0.5,
    crackle: 0,
    cut: [0.09, 0.3],
    door: 0.93,
  },
}

// The Ford F-150 Raptor of 2018, its V6 with two turbos: 691 Nm at 3500 rpm, 336 kW at 5000. Ten gears,
// all four wheels drive, and no faster than 172 km/h. It has no place of its own.
export const RAPTOR: Kind = {
  id: 'raptor',
  name: 'Ford F-150 Raptor',
  about: '4×4 V6 · 450 beygir',
  it: 'Raptor',
  wheelbase: 3.75,
  track: 1.804,
  radius: 0.477,
  height: 220, // of the bar behind the cabin, the thin aerial reaches a little higher
  mass: 2700,
  inertia: 7600,
  cg: 0.14 * (3.75 / 2),
  tall: 0.8,
  lock: 0.61, // 14.6 m from kerb to kerb
  rim: 17,
  torque: [
    [650, 230],
    [1200, 420],
    [2000, 610],
    [2500, 660],
    [3500, 691],
    [4500, 668],
    [5000, 642],
    [5500, 575],
    [6000, 470],
    [6300, 0],
  ],
  gears: [4.696, 2.985, 2.146, 1.769, 1.52, 1.275, 1, 0.854, 0.689, 0.636],
  back: 4.866,
  final: 4.1,
  gain: 0.84,
  idle: 650,
  redline: 5900,
  top: 172 / 3.6,
  held: [480, 600],
  most: 691,
  backing: 380,
  slip: 1500,
  converter: 0.8,
  shift: 0.18,
  blow: [4, 12],
  early: 1700,
  share: [0.42, 0.58],
  wind: 0.9,
  brakes: 1.1,
  // Coarse tyres: less hold on a road than the BMW, far more off it.
  hold: [0.88, 1.34],
  bite: 0.84,
  lean: [0.005, 0.0078],
  firm: 0.8,
  box: { side: 1.09, half: 3.055, middle: -0.19 },
  ends: [2.87, -3.245],
  outline: around([
    [0, 2.87],
    [0.5, 2.85],
    [0.78, 2.7],
    [0.95, 2.56],
    [1.06, 2.36],
    [1.09, 2],
    [1.09, 1.3],
    [1.065, 1],
    [1.065, -1.2],
    [1.078, -1.8],
    [1.07, -2.35],
    [0.99, -2.75],
    [0.93, -3.12],
    [0.6, -3.2],
    [0, -3.245],
  ]),
  doors: [
    door('Door_FL', 'Sürücü kapısını', 1, [1, 1.19], 1.23, [0.45, 1.71, 0.26]),
    door('Door_FR', 'Ön yolcu kapısını', -1, [1, 1.19], 1.23, [0.45, 1.71, 0.24]),
    door('Door_RL', 'Sol arka kapıyı', 1, [1.01, -0.03], 1.01, [0.42, 1.68, -0.66]),
    door('Door_RR', 'Sağ arka kapıyı', -1, [1.01, -0.03], 1.01, [0.42, 1.68, -0.66]),
  ],
  chase: [9, 1.5],
  tint: '#f2766b',
  voice: {
    idle: 650,
    top: 5900,
    crank: 210,
    cranking: 0.68,
    flare: 850,
    // Six cylinders, and its exhaust is hardly silenced.
    strong: [1, 0.9, 1.06, 0.94, 1.03, 0.91],
    skew: [0, 0.0025, -0.002, 0.003, -0.0015, 0.002],
    lope: 0.2,
    pipes: [0.0066, 0.58, 1250, 0.0024, 0.44, 2600],
    open: [400, 1900, 800],
    drone: 74,
    rest: 0.22,
    loud: 1,
    cabin: 1,
    knock: 0,
    ring: [],
    whine: 0,
    fan: 0,
    turbo: 1.3,
    spin: 3000,
    whistle: [2700, 6600],
    valve: 0.8,
    crackle: 1,
    cut: [0.09, 0.4],
    door: 0.86,
  },
}

// The Ford Transit of 2018 as a Kombi, windows all around and nine seats: its two litres with a turbo
// give 390 Nm from 1750 to 2500 rpm and 125 kW at 3500, all four wheels drive. A gearbox with six gears
// and a clutch, the fifth goes straight through, the others are about right.
export const TRANSIT: Kind = {
  id: 'transit',
  name: 'Ford Transit',
  about: 'Camlı van · 9 koltuk',
  it: 'Transit',
  wheelbase: 3.319,
  track: 1.695,
  radius: 0.3655,
  height: 254, // of its roof, the thin aerial reaches higher
  mass: 2420,
  inertia: 6900,
  cg: 0.08 * (3.319 / 2),
  tall: 0.82,
  lock: 0.66, // 11.9 m from kerb to kerb
  rim: 16,
  torque: [
    [700, 140],
    [1200, 260],
    [1750, 390],
    [2500, 390],
    [3000, 372],
    [3500, 341],
    [4000, 270],
    [4300, 150],
    [4500, 0],
  ],
  gears: [5.44, 2.84, 1.72, 1.22, 1, 0.74],
  back: 4.94,
  final: 3.31,
  gain: 0.86,
  idle: 780,
  redline: 4100,
  top: 165 / 3.6,
  held: [300],
  most: 390,
  backing: 280,
  slip: 1150,
  converter: 0.35,
  shift: 0.36,
  blow: [3.6, 11],
  early: 1750,
  share: [0.45, 0.55],
  // A wall against the wind.
  wind: 0.96,
  brakes: 1.1,
  hold: [0.87, 1.16],
  bite: 0.84,
  lean: [0.0046, 0.0074],
  firm: 0.84,
  box: { side: 1.005, half: 2.77, middle: -0.065 },
  ends: [2.706, -2.835],
  outline: around([
    [0, 2.706],
    [0.54, 2.7],
    [0.77, 2.61],
    [0.84, 2.51],
    [0.94, 2.41],
    [0.985, 2.21],
    [1.005, 2],
    [1.005, -2],
    [0.995, -2.5],
    [0.95, -2.74],
    [0.84, -2.82],
    [0, -2.835],
  ]),
  doors: [
    door('Door_FL', 'Sürücü kapısını', 1, [0.983, 1.5445], 1.18, [0.462, 1.73, 0.6]),
    door('Door_FR', 'Ön yolcu kapısını', -1, [0.983, 1.5445], 1.18, [0.462, 1.73, 0.58]),
    door('Door_RR', 'Sürgülü kapıyı', -1, [0.96, 0.3865], 1.13, [0.455, 1.75, -0.34], { way: 'ray' }),
    door('Door_TL', 'Bagajın sol kapısını', 1, [0.891, -2.6235], 0.89, undefined, {
      way: 'arka',
      wide: 1.75,
    }),
    door('Door_TR', 'Bagajın sağ kapısını', -1, [0.891, -2.6235], 0.89, undefined, {
      way: 'arka',
      wide: 1.75,
    }),
  ],
  chase: [9, 1.75],
  tint: '#c9a2ff',
  voice: {
    idle: 780,
    top: 4100,
    crank: 225,
    cranking: 0.6,
    flare: 420,
    strong: [1, 0.96, 1.03, 0.97],
    skew: [0, 0.0015, -0.001, 0.0015],
    lope: 0.1,
    pipes: [0.0068, 0.52, 950, 0.0025, 0.4, 2100],
    open: [340, 1350, 560],
    drone: 72,
    rest: 0.27,
    loud: 0.9,
    cabin: 1,
    knock: 0.34,
    ring: [710, 1520, 2450, 3800],
    whine: 0.1,
    fan: 0.3,
    turbo: 1.6,
    spin: 2000,
    whistle: [3400, 7600],
    valve: 0.35,
    crackle: 0,
    cut: [0.34, 0.08],
    door: 0.84,
  },
}
// The Fiat Egea of 2020, the saloon with the 1.6 Multijet II: 320 Nm from 1500 to 2500 rpm, 96 kW at 3750.
// The front wheels drive, six gears and a clutch, the ratios are about right. It has no place of its own.
export const EGEA: Kind = {
  id: 'egea',
  name: 'Fiat Egea',
  about: '1.6 Multijet · 130 beygir',
  it: 'Egea',
  wheelbase: 2.638,
  track: 1.53,
  radius: 0.316,
  height: 148, // of its roof, the thin aerial reaches higher
  mass: 1420,
  inertia: 2450,
  cg: 0.22 * (2.638 / 2),
  tall: 0.54,
  lock: 0.58, // 10.9 m from kerb to kerb
  rim: 14.6,
  torque: [
    [700, 120],
    [1100, 210],
    [1500, 320],
    [2500, 320],
    [3000, 298],
    [3750, 244],
    [4200, 190],
    [4600, 110],
    [4800, 0],
  ],
  gears: [4.154, 2.118, 1.361, 0.978, 0.756, 0.622],
  back: 4,
  final: 3.35,
  gain: 0.84,
  idle: 800,
  redline: 4200,
  top: 212 / 3.6,
  held: [],
  most: 320,
  backing: 250,
  slip: 950,
  converter: 0.15,
  shift: 0.36,
  blow: [4, 11],
  early: 1800,
  share: [1, 0],
  wind: 0.325,
  brakes: 1.15,
  hold: [0.97, 1.3],
  bite: 1,
  lean: [0.0038, 0.0062],
  firm: 0.94,
  box: { side: 0.895, half: 2.28, middle: -0.064 },
  ends: [2.216, -2.343],
  outline: around([
    [0, 2.216],
    [0.5, 2.195],
    [0.646, 2.1],
    [0.766, 2],
    [0.825, 1.9],
    [0.88, 1.7],
    [0.894, 1.3],
    [0.894, -1.5],
    [0.853, -1.8],
    [0.794, -2.1],
    [0.7, -2.25],
    [0.5, -2.33],
    [0, -2.343],
  ]),
  doors: [
    door('Door_FL', 'Sürücü kapısını', 1, [0.828, 0.852], 1.18, [0.4, 1.14, 0]),
    door('Door_FR', 'Ön yolcu kapısını', -1, [0.828, 0.852], 1.18, [0.4, 1.14, -0.02]),
    door('Door_RL', 'Sol arka kapıyı', 1, [0.828, -0.212], 1.11, [0.38, 1.12, -0.88]),
    door('Door_RR', 'Sağ arka kapıyı', -1, [0.828, -0.212], 1.11, [0.38, 1.12, -0.88]),
  ],
  chase: [7, 1],
  tint: '#63d6b4',
  voice: {
    idle: 800,
    top: 4600,
    crank: 235,
    cranking: 0.55,
    flare: 420,
    strong: [1, 0.97, 1.02, 0.98],
    skew: [0, 0.001, -0.001, 0.0012],
    lope: 0.08,
    pipes: [0.0058, 0.52, 1000, 0.0022, 0.4, 2200],
    open: [350, 1400, 560],
    drone: 84,
    rest: 0.24,
    loud: 0.82,
    cabin: 0.85,
    knock: 0.3,
    ring: [820, 1700, 2700, 4100],
    whine: 0.05,
    fan: 0.1,
    turbo: 1.5,
    spin: 1900,
    whistle: [3600, 8000],
    valve: 0.4,
    crackle: 0,
    cut: [0.32, 0.08],
    door: 1.04,
  },
}
// The Toyota Hilux of 2021 with the 2.4 D-4D: 400 Nm from 1600 to 2000 rpm, 110 kW at 3400. Six gears by
// hand, all four wheels drive. It has no place of its own.
export const HILUX: Kind = {
  id: 'hilux',
  name: 'Toyota Hilux',
  about: '4×4 2.4 D-4D · 150 beygir',
  it: 'Hilux',
  wheelbase: 3.085,
  track: 1.58,
  radius: 0.383,
  height: 179, // of its roof, the thin aerial reaches a little higher
  mass: 2095,
  inertia: 4700,
  cg: 0.12 * (3.085 / 2),
  tall: 0.7,
  lock: 0.575, // 12.6 m from kerb to kerb
  rim: 17,
  torque: [
    [700, 140],
    [1200, 280],
    [1600, 400],
    [2000, 400],
    [2500, 378],
    [3000, 342],
    [3400, 309],
    [3800, 255],
    [4200, 170],
    [4500, 0],
  ],
  gears: [4.784, 2.423, 1.443, 1, 0.777, 0.643],
  back: 4.066,
  final: 3.583,
  gain: 0.84,
  idle: 750,
  redline: 4100,
  top: 170 / 3.6,
  held: [],
  most: 400,
  backing: 300,
  slip: 1050,
  converter: 0.2,
  shift: 0.38,
  blow: [3.4, 11],
  early: 1750,
  share: [0.42, 0.58],
  wind: 0.78,
  brakes: 1.12,
  hold: [0.87, 1.26],
  bite: 0.86,
  lean: [0.0048, 0.0078],
  firm: 0.85,
  box: { side: 0.929, half: 2.668, middle: -0.131 },
  ends: [2.537, -2.8],
  outline: around([
    [0, 2.537],
    [0.5, 2.5],
    [0.7, 2.36],
    [0.82, 2.24],
    [0.89, 2.1],
    [0.929, 1.8],
    [0.929, 1.25],
    [0.909, 1],
    [0.909, -1],
    [0.929, -1.3],
    [0.929, -1.9],
    [0.89, -2.35],
    [0.885, -2.68],
    [0.8, -2.79],
    [0, -2.8],
  ]),
  doors: [
    door('Door_FL', 'Sürücü kapısını', 1, [0.86, 1.02], 1.096, [0.375, 1.46, 0.05]),
    door('Door_FR', 'Ön yolcu kapısını', -1, [0.86, 1.02], 1.096, [0.38, 1.46, 0.04]),
    door('Door_RL', 'Sol arka kapıyı', 1, [0.865, -0.035], 0.916, [0.4, 1.45, -0.7]),
    door('Door_RR', 'Sağ arka kapıyı', -1, [0.865, -0.035], 0.916, [0.4, 1.45, -0.7]),
  ],
  chase: [7.9, 1.3],
  tint: '#e6d36a',
  voice: {
    idle: 750,
    top: 4200,
    crank: 210,
    cranking: 0.74,
    flare: 440,
    strong: [1, 0.93, 1.04, 0.95],
    skew: [0, 0.0022, -0.0016, 0.0021],
    lope: 0.15,
    pipes: [0.0064, 0.53, 1020, 0.0024, 0.4, 2200],
    open: [370, 1420, 580],
    drone: 75,
    rest: 0.29,
    loud: 0.95,
    cabin: 0.95,
    knock: 0.5,
    ring: [610, 1330, 2180, 3450],
    whine: 0.14,
    fan: 0.5,
    turbo: 1.8,
    spin: 1950,
    whistle: [3000, 7000],
    valve: 0.42,
    crackle: 0,
    cut: [0.36, 0.08],
    door: 0.9,
  },
}
// In the order of the menu that calls them.
export const KINDS: readonly Kind[] = [F44 as Kind, ISUZU, L200, RAPTOR, TRANSIT, EGEA, HILUX]
