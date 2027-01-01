// What one hears at a place: how open it is to the outside, what lies underfoot and which fires,
// fountains and hives are near. Plain numbers only, src/ses-cevre.ts turns them into sound. Sizes are
// plan centimetres, see docs/HARITA.md.
import { land } from './cevre.ts'
import { things } from './koy.ts'
import { clamp, room } from './world.ts'
import { GRIP, type Car, type Surface } from './araba.ts'
import { Shutter, type Gates } from './gates.ts'

export type Floor = 'ahşap' | 'karo' | 'beton' | 'taş' | 'çim' | 'toprak' | 'çay'
// The echo of a place.
export type Space = 'dışarı' | 'ev' | 'karo' | 'garaj' | 'sauna'
type Box = [west: number, east: number, north: number, south: number]
const within = ([a, b, c, d]: Box, x: number, y: number) => x > a && x < b && y > c && y < d

const SAUNA: Box = [-1464, -1046, -1690, -930]
const WOOD: Box[] = [
  SAUNA,
  [-1046, -909, -1690, -930], // its deck
  [-1495, -1155, 1250, 1630], // the shed
]
const STONE: Box[] = [
  [-909, -434, -1676, -1264], // around the hot tub
  [1370, 1891, -381, -19], // the arbour
  [1100, 1370, -212, -19],
  [456, 566, -1842, -100], // the paths
  [-909, 1300, -1224, -1124],
  [1240, 1350, -230, 1290],
  [211, 1350, 1185, 1290],
  [205, 335, 945, 1760],
  [-713, -279, 938, 1760], // the drive
]
const PIT = { x: 1590, y: -1174, r: 300 }

export function underfoot(
  x: number,
  y: number,
  z: number,
  kind: (x: number, y: number) => Surface,
): Floor {
  const [level, name] = room(x, y, z)
  if (level === 4) {
    const ground = kind(x, y)
    return ground === 'çayır' ? 'çim' : ground
  }
  if (level) return /WC|[Bb]anyo/.test(name) ? 'karo' : name.startsWith('Garaj') ? 'beton' : 'ahşap'
  if (WOOD.some((b) => within(b, x, y))) return 'ahşap'
  if (STONE.some((b) => within(b, x, y)) || Math.hypot(x - PIT.x, y - PIT.y) < PIT.r) return 'taş'
  return 'çim'
}

// How much of the outside comes in, 0 to 1. An open door lets it in, more the nearer it is.
export function around(x: number, y: number, z: number, gates: Gates): { space: Space; open: number } {
  const through = (name: string, reach: number) => {
    const gate = gates.all.find((g) => g.name === name)!,
      wide = gate instanceof Shutter ? gate.lift / gate.top : Math.min(1, Math.abs(gate.swing) / 1.4),
      middle = (gate.from + gate.to) / 2,
      far = gate.turned ? Math.hypot(x - gate.line, y - middle) : Math.hypot(x - middle, y - gate.line)
    return 0.85 * wide * clamp(1.15 - far / reach, 0, 1)
  }
  const [level, name] = room(x, y, z)
  if (level === 0 && within(SAUNA, x, y))
    return { space: 'sauna', open: Math.max(0.14, through('Sauna kapısı', 600)) }
  if (level === 0 || level === 4) return { space: 'dışarı', open: 1 }
  if (name.startsWith('Garaj'))
    return { space: 'garaj', open: Math.max(0.12, through('Garaj kepengi', 1100)) }
  // Upstairs little is left of an open door below. Under the roof one hears the wind.
  const doors = z < 150 ? Math.max(through('Giriş kapısı', 800), through('Teras kapısı', 900)) : 0
  return {
    space: /WC|[Bb]anyo/.test(name) ? 'karo' : 'ev',
    open: Math.max(level === 3 ? 0.18 : 0.12, doors),
  }
}

// Things that sound by themselves. `home` is the room of one that stands indoors.
export type Spot = {
  sound: 'ates' | 'cesme' | 'ari' | 'havuz'
  x: number
  y: number
  z: number
  reach: number
  gain: number
  home?: Space
}
const thing = (name: string, sound: Spot['sound'], up: number, reach: number, gain: number): Spot[] =>
  things
    .filter((t) => t.name === name)
    .map(({ at: [x, y] }) => ({ sound, x, y, z: land(x, y) + up, reach, gain }))
export const spots: Spot[] = [
  { sound: 'ates', x: PIT.x, y: PIT.y, z: -10, reach: 1700, gain: 0.62 },
  { sound: 'ates', x: 1026, y: 24, z: 70, reach: 1000, gain: 0.42, home: 'ev' },
  { sound: 'ates', x: -1104, y: -1030, z: 20, reach: 800, gain: 0.5, home: 'sauna' },
  { sound: 'ates', x: -512, y: -1518, z: 0, reach: 700, gain: 0.35 },
  { sound: 'havuz', x: -670, y: -1518, z: 45, reach: 1100, gain: 0.5 },
  ...thing('çeşme', 'cesme', 70, 3200, 0.6),
  // The brook at both ends of the channel below the road.
  ...thing('menfez', 'cesme', 20, 2600, 0.5),
  ...thing('kovanlar', 'ari', 50, 1500, 0.5),
]
// How loud one of them is from here, 0 beyond its reach.
export function loud(spot: Spot, x: number, y: number, z: number, space: Space) {
  const far = Math.hypot(spot.x - x, spot.y - y, spot.z - z - 100)
  if (far >= spot.reach) return 0
  // Nothing of a stove passes the next storey, little of it a wall.
  const storey = Math.abs(z + 100 - spot.z) > 200,
    wall = !spot.home ? 1 : storey ? 0.04 : spot.home === space ? 1 : 0.1
  return (spot.gain * wall * (1 - far / spot.reach) ** 2) / (1 + far / 400)
}
// The wind comes and goes, 0 to 1. Waves of different length never fall together for long.
export const gust = (t: number) => {
  const a = Math.sin(t * 0.23 + 2.1 * Math.sin(t * 0.071)),
    b = Math.sin(t * 0.61 + 1.3 * Math.sin(t * 0.19) + 2)
  return clamp(0.42 + 0.36 * a + 0.22 * b, 0, 1)
}

export const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}
// What the tyres do, each 0 to 1: roll on something hard, throw up earth and stones, brush through
// leaves, squeal.
export function tyres(
  car: Pick<Car, 'speed' | 'push' | 'ahead' | 'aside'>,
  ground: Surface,
  hand: boolean,
) {
  const { speed } = car,
    hard = ground === 'karo' || ground === 'beton' || ground === 'taş',
    going = smooth(0.3, 30, speed),
    // How near the tyres are to their limit, and how far they already slide sideways.
    // The brakes stop short of locking a wheel, so a straight stop hardly squeals.
    used = Math.hypot(0.78 * car.push.ahead, car.push.aside) / (GRIP[ground][0] * 9.81),
    slip = Math.abs(Math.atan2(car.aside, Math.max(3, Math.abs(car.ahead)))),
    squeal = Math.max(smooth(0.86, 1.08, used), smooth(0.1, 0.3, slip), hand ? 0.55 : 0)
  return {
    roll: hard ? going * (ground === 'taş' ? 1.25 : 1) : going * 0.45,
    stones: ground === 'toprak' ? Math.sqrt(going) : ground === 'taş' ? 0.3 * Math.sqrt(going) : 0,
    leaves: ground === 'çay' ? Math.sqrt(going) : ground === 'çayır' ? 0.4 * Math.sqrt(going) : 0,
    squeal:
      hard && ground !== 'karo'
        ? squeal * smooth(3, 7, speed)
        : hard
          ? squeal * smooth(1.5, 5, speed) * 0.6
          : 0,
  }
}
