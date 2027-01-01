import { meadow, outside } from './cevre.ts'
import { quarter } from './koy.ts'
import { STAIR } from './genis.ts'
// The original model is authored in centimetres. Map Y points toward the road.
export const floors = ['Bahçe', 'Giriş katı', 'Üst kat', 'Çatı katı', 'Aktaş köyü']
export type Stop = [
  name: string,
  floor: number,
  x: number,
  y: number,
  z: number,
  yaw: number,
  pitch: number,
]
export const stops: Stop[] = [
  ['Ön bahçe', 0, 271, 1400, 0, 0, 5],
  ['Dağ manzarası', 0, 492, -1465, 0, 0, -4],
  ['Kamelya', 0, 1112, -380, 0, 130, -4],
  ['Ateş çukuru', 0, 1296, -938, 0, 52, -13],
  ['Sıcak havuz', 0, -428, -1248, 0, -44, -14],
  ['Sauna', 0, -480, -1100, 0, -100, -5],
  ['Vestiyer', 1, 4, 700, 0, 112, -8],
  ['Salon', 1, 560, 540, 0, 62, -9],
  ['Mutfak', 1, 480, 440, 0, -62, -9],
  ['Yemek alanı', 1, 520, 330, 0, -40, -11],
  ['Misafir WC', 1, 930, 751, 0, 130, -20],
  ['Garaj ve atölye', 1, -329, 866, 0, -16, -6],
  ['Merdiven', 1, 505, 546, 0, 180, 8],
  ['Üst kat holü', 2, 602, 481, 306, -90, -6],
  ['Çocuk odası', 2, 200, 345, 306, -50, -12],
  ['Ortak banyo', 2, 146, 660, 306, -160, -12],
  ['Ebeveyn odası', 2, 960, 180, 306, -72, -10],
  ['Giyinme odası', 2, 796, 352, 306, 140, -10],
  ['Ebeveyn banyosu', 2, 792, 700, 306, 138, -13],
  ['Çamaşır dolabı', 2, 160, 502, 306, -90, -9],
  ['Çatı sahanlığı', 3, 470, 471, 612, 0, -6],
  ['Çalışma odası', 3, 112, 384, 612, 22, -10],
  ['Sinema odası', 3, 786, 692, 612, 0, -10],
  ['Çay bahçesi', 4, -20955, -15181, -3963, 126, 1],
  ['İnce mevkii', 4, -23050, -30312, -4778, 320, 0],
  ['Cami avlusu', 4, -107200, -59700, -12296, 230, 4],
  ['Soğuksu mevkii', 4, -107200, -61500, -12680, 180, 4],
  ['Çiçekören mevkii', 4, -145941, 37851, -16617, 200, 0],
]
// The opening view in the living room. Also the safe place to return to.
export const home = [560, 560, 0, 38, -8] as const
export const DEG = Math.PI / 180
// The walk grid in memory: 4 cm cells from X -1600 and Y -1900. walk.bin is smaller,
// src/nav-patches.ts lays it out for the wide house and adds the ground around it. The meadow
// beyond the garden walls is no grid, src/cevre.ts knows its height.
export const WEST = -1600,
  NORTH = -1900,
  COLUMNS = 895
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
export const exp = (k: number, dt: number) => 1 - Math.exp(-k * dt)
export function room(x: number, y: number, z: number): [number, string] {
  // Use the closest named viewpoint in its immediate vicinity. Some views
  // face an adjacent area from the hall or the open-plan living space.
  let best = 45 * 45,
    landmark: [number, string] | null = null
  for (const [label, level, px, py, pz] of stops) {
    const d2 = (px - x) ** 2 + (py - y) ** 2
    if (d2 < best && Math.abs(pz - z) <= (level === 0 || level === 4 || px < 0 ? 55 : 12)) {
      best = d2
      landmark = [level, label]
    }
  }
  if (landmark) return landmark
  if (outside(x, y)) return [4, quarter(x, y)]
  // The stairs to the attic do not stand above the lower ones.
  if (y > 611 && y < 940 && z > -12) {
    if (z < 310 && x >= 450 && x < 667) return [1, 'Merdiven']
    if (z >= 310 && x >= 235 && x < 452) return [2, 'Merdiven']
  }
  if (z > 475) return [3, x < 338 ? 'Çalışma odası' : x > 606 ? 'Sinema odası' : 'Çatı sahanlığı']
  if (z > 220) {
    if (x < 268 && y < 390) return [2, 'Çocuk odası']
    // The bed of the parents stands in a recess beside their dressing room.
    if (y < (x < 709 ? 390 : 306)) return [2, 'Ebeveyn odası']
    if (x > 666) return [2, y > 638 ? 'Ebeveyn banyosu' : 'Giyinme odası']
    if (y > 610 && x < 237) return [2, 'Ortak banyo']
    return [2, 'Üst kat holü']
  }
  if (x < -100 && x >= -715 && y > 149 && y < 956) return [1, 'Garaj ve atölye']
  if (x < -1155 && x > -1495 && y > 1250 && y < 1630) return [0, 'Ardiye']
  if (x < (y < 100 ? -820 : -715) && y > 10 && y < 1030) return [0, 'Sebze bahçesi']
  if (x >= -100 && x < 1100 && y >= -100 && y <= 954) {
    if (x > 885 && y > 705) return [1, 'Misafir WC']
    if (y >= 621 && x < 452) return [1, 'Vestiyer']
    if (y >= 606 && x >= 667) return [1, 'Hol']
    if (x > 250 && x < 500 && y < 330) return [1, 'Yemek alanı']
    return [1, x < 330 ? 'Mutfak' : 'Salon']
  }
  if (x > 1320 && y > 600 && y < 1220) return [0, 'Odunluk']
  if (y > 951) return [0, 'Ön bahçe']
  if (y < (x < 0 ? 150 : -20)) {
    if (x > -1464 && x < -909 && y > -1690 && y < -930)
      return [0, x < -1051 && y > -1345 ? 'Sauna dinlenme odası' : 'Sauna']
    if (x > -1464 && x < -1004 && y >= -930 && y < -630) return [0, 'Sauna odunluğu']
    if (x >= -909 && x < -400 && y > -1700 && y < -1230) return [0, 'Sıcak havuz']
    if (x > 1250 && y > -1520 && y < -840) return [0, 'Ateş çukuru']
    if (x > 1084 && y > -390) return [0, 'Kamelya']
    return [0, 'Arka bahçe']
  }
  return [0, 'Yan bahçe']
}
// What stands before the name.
export const storey = ([level]: [number, string]) => floors[level] + ' · '
// The displayed name. A new one must last 60 cm of travel, so borders and viewpoints
// passed on the way do not flicker. A resting player always gets the exact name.
export class Place {
  walker: Walk
  at: [number, string]
  from = 0
  rest = 0
  constructor(walker: Walk) {
    this.walker = walker
    this.at = this.settle()
  }
  settle() {
    const { x, y, z, travel } = this.walker
    this.from = travel
    this.rest = 0
    return (this.at = room(x, y, z))
  }
  update(dt: number) {
    const { x, y, z, vx, vy, travel } = this.walker
    const [level, label] = room(x, y, z)
    if (level === this.at[0] && label === this.at[1]) {
      this.from = travel
      this.rest = 0
      return
    }
    this.rest = Math.hypot(vx, vy) < 5 ? this.rest + dt : 0
    if (travel - this.from >= 60 || this.rest >= 0.25) this.settle()
  }
}
export class Walk {
  grid: Int16Array
  rows: number
  // Moving obstacles, such as the garden gates.
  stops?: (x: number, y: number, from: { x: number; y: number; z: number }) => boolean
  x = 0
  y = 0
  z = 0
  yaw = 0
  pitch = 0
  eye = 0
  lift = 0
  vx = 0
  vy = 0
  stride = 0
  bob = 0
  travel = 0
  constructor(heights: Int16Array) {
    this.grid = heights
    this.rows = heights.length / 3 / COLUMNS
    if (!Number.isInteger(this.rows) || this.rows < 600) throw new Error('Yürüyüş verisi okunamadı.')
    this.spawn(...home)
  }
  ground(x: number, y: number, z: number) {
    const i = Math.round((x - WEST) / 4),
      j = Math.round((y - NORTH) / 4)
    let a = -2000,
      m = 22.5
    if (i >= 0 && j >= 0 && i < COLUMNS && j < this.rows)
      for (let k = i + j * COLUMNS; k < this.grid.length; k += COLUMNS * this.rows) {
        const h = this.grid[k],
          v = Math.abs(h - z)
        if (v < m) {
          a = h
          m = v
        }
      }
    if (a !== -2000 || !outside(x, y)) return a
    const h = meadow(x, y)
    return Math.abs(h - z) < m ? h : a
  }
  spawn(x: number, y: number, z: number, yaw = 0, pitch = -7) {
    let height = this.ground(x, y, z)
    if (height === -2000 && z === 0) height = this.ground(x, y, -45)
    if (height === -2000) {
      let found = false
      for (let i = 1; i <= 20 && !found; i++)
        for (let j = 0; j < 48; j++) {
          let px = x + i * 4 * Math.sin((j * Math.PI) / 24),
            py = y + i * 4 * Math.cos((j * Math.PI) / 24)
          let h = this.ground(px, py, z)
          if (h !== -2000) {
            x = px
            y = py
            height = h
            found = true
            break
          }
        }
      if (!found) throw new Error('Geçersiz konum ' + [x, y, z])
    }
    Object.assign(this, {
      x,
      y,
      z: height,
      lift: height,
      yaw: yaw * DEG,
      pitch: pitch * DEG,
      eye: height + 153,
      vx: 0,
      vy: 0,
      bob: 0,
      stride: 0,
      travel: 0,
    })
  }
  goto(i: number) {
    const [, , x, y, z, a, b] = stops[i]
    this.spawn(x, y, z, a, b)
  }
  look(dx: number, dy: number) {
    this.yaw += dx
    this.pitch = clamp(this.pitch - dy, -1.484, 1.484)
  }
  tryMove(x: number, y: number) {
    const h = this.ground(x, y, this.z)
    if (h === -2000 || this.stops?.(x, y, this)) return false
    this.x = x
    this.y = y
    this.z = h
    return true
  }
  slide(a: number, b: number) {
    const n = Math.max(1, Math.ceil(Math.hypot(a, b) / 1.7)),
      dx = a / n,
      dy = b / n
    for (let i = 0; i < n; i++) {
      if (this.tryMove(this.x + dx, this.y + dy)) continue
      if (Math.abs(dx) > Math.abs(dy)) {
        if (dx) this.tryMove(this.x + dx, this.y)
        if (dy) this.tryMove(this.x, this.y + dy)
      } else {
        if (dy) this.tryMove(this.x, this.y + dy)
        if (dx) this.tryMove(this.x + dx, this.y)
      }
    }
  }
  update(dt: number, right: number, forward: number, run: boolean, low: boolean, sway = true) {
    const sin = Math.sin(this.yaw),
      cos = Math.cos(this.yaw),
      // Steps slow the walk. The stairs to the first floor stand left of those to the attic.
      left = this.z < 306 || this.x > 448 ? STAIR : 0,
      leveling =
        this.x > 240 + left &&
        this.x < 448 + left &&
        this.y > 592 &&
        this.y < 950 &&
        (left === 0 || this.z < 307)
    const speed =
        (low ? 99 : leveling ? 143 : run ? 341 : 183) / Math.max(1, Math.hypot(right, forward)),
      k = exp(right || forward ? 17 : 26, dt)
    this.vx += (speed * (forward * sin + right * cos) - this.vx) * k
    this.vy += (speed * (right * sin - forward * cos) - this.vy) * k
    if (Math.abs(this.vx) < 0.03) this.vx = 0
    if (Math.abs(this.vy) < 0.03) this.vy = 0
    const px = this.x,
      py = this.y,
      prev = this.eye
    this.slide(this.vx * dt, this.vy * dt)
    const dist = Math.hypot(this.x - px, this.y - py)
    this.travel += dist
    this.stride += (dist / (low ? 57 : run ? 93 : 76)) * Math.PI
    this.bob +=
      ((sway && dist > 0.02 ? Math.min(1, dist / dt / 130) * (run ? 1.28 : 0.74) : 0) - this.bob) *
      exp(13, dt)
    // An invisible rest of the sway would keep a standing phone drawing for seconds.
    if (dist === 0 && this.bob < 0.01) this.bob = 0
    // Ease each stair riser before the eye follows, so its vertical speed never jumps.
    this.lift += (this.z - this.lift) * exp(20, dt)
    if (Math.abs(this.lift - this.z) < 0.01) this.lift = this.z
    const target = this.lift + (low ? 108 : 153) + this.bob * Math.sin(2 * this.stride)
    this.eye += (target - this.eye) * exp(13, dt)
    if (Math.abs(this.eye - target) < 0.018) this.eye = target
    return prev !== this.eye || dist > 0
  }
}
