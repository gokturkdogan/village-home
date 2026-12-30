// The original model is authored in centimetres. Map Y points toward the road.
export const floors = ['Bahçe', 'Giriş katı', 'Üst kat', 'Çatı katı']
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
  ['Ön bahçe', 0, 566, 1260, 0, 0, 6],
  ['Dağ manzarası', 0, 492, -1365, 0, 0, -4],
  ['Kamelya', 0, 1196, -263, 0, 117, -5],
  ['Ateş çukuru', 0, 1196, -838, 0, 52, -13],
  ['Sıcak havuz', 0, -328, -1148, 0, -44, -14],
  ['Sauna', 0, -380, -1000, 0, -100, -5],
  ['Giriş holü', 1, 618, 646, 0, -17, -7],
  ['Salon', 1, 704, 461, 0, 18, -12],
  ['Mutfak', 1, 419, 327, 0, -65, -9],
  ['Yemek alanı', 1, 478, 318, 0, -34, -10],
  ['Misafir WC', 1, 830, 651, 0, 130, -20],
  ['Garaj ve atölye', 1, -229, 766, 0, -16, -6],
  ['Merdiven', 1, 290, 446, 0, 180, 8],
  ['Üst kat holü', 2, 602, 451, 306, -90, -6],
  ['Çocuk odası', 2, 319, 295, 306, -40, -12],
  ['Ortak banyo', 2, 142, 548, 306, 179, -11],
  ['Ebeveyn odası', 2, 776, 291, 306, -61, -12],
  ['Giyinme odası', 2, 824, 376, 306, 146, -7],
  ['Ebeveyn banyosu', 2, 828, 606, 306, 154, -13],
  ['Çamaşır dolabı', 2, 513, 550, 306, 135, -4],
  ['Çatı sahanlığı', 3, 470, 371, 612, 0, -6],
  ['Çalışma odası', 3, 120, 320, 612, 34, -11],
  ['Sinema odası', 3, 744, 421, 612, 11, -6],
]
// The opening view in the living room. Also the safe place to return to.
export const home = [475, 462, 0, 7, -9] as const
export const DEG = Math.PI / 180
// The walk grid in memory: 4 cm cells from X -1500 and Y -1800. walk.bin is smaller,
// src/nav-patches.ts adds the ground on every side of the old garden.
export const WEST = -1500,
  NORTH = -1800,
  COLUMNS = 845
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
export const exp = (k: number, dt: number) => 1 - Math.exp(-k * dt)
export function room(x: number, y: number, z: number): [number, string] {
  // Use the closest named viewpoint in its immediate vicinity. Some views
  // face an adjacent area from the hall or the open-plan living space.
  let best = 45 * 45,
    landmark: [number, string] | null = null
  for (const [label, level, px, py, pz] of stops) {
    const d2 = (px - x) ** 2 + (py - y) ** 2
    if (d2 < best && Math.abs(pz - z) <= (level === 0 || px < 0 ? 55 : 12)) {
      best = d2
      landmark = [level, label]
    }
  }
  if (landmark) return landmark
  if (x >= 235 && x < 452 && y > 511 && y < 840 && z > -12) return [z < 310 ? 1 : 2, 'Merdiven']
  if (z > 475) return [3, x < 370 ? 'Çalışma odası' : x > 605 ? 'Sinema odası' : 'Çatı sahanlığı']
  if (z > 220) {
    if (y < 356) return [2, x < 445 ? 'Çocuk odası' : 'Ebeveyn odası']
    if (x > 709) return [2, y > 574 ? 'Ebeveyn banyosu' : 'Giyinme odası']
    if (y > 510 && x < 237) return [2, 'Ortak banyo']
    return [2, 'Üst kat holü']
  }
  if (x < 0 && x >= -615 && y > 49 && y < 856) return [1, 'Garaj ve atölye']
  if (x < -1055 && x > -1395 && y > 1150 && y < 1530) return [0, 'Ardiye']
  if (x < (y < 0 ? -720 : -615) && y > -90 && y < 930) return [0, 'Sebze bahçesi']
  if (x >= 0 && x < 1000 && y >= 0 && y <= 854) {
    if (x > 785 && y > 608) return [1, 'Misafir WC']
    if (y >= 506) return [1, 'Giriş holü']
    return [1, x < 310 ? 'Mutfak' : x < 455 && y < 261 ? 'Yemek alanı' : 'Salon']
  }
  if (x > 1220 && y > 500 && y < 1000) return [0, 'Odunluk']
  if (y > 851) return [0, 'Ön bahçe']
  if (y < 80) {
    if (x > -1364 && x < -809 && y > -1590 && y < -830)
      return [0, x < -951 && y > -1245 ? 'Sauna dinlenme odası' : 'Sauna']
    if (x > -1364 && x < -904 && y >= -830 && y < -530) return [0, 'Sauna odunluğu']
    if (x >= -809 && x < -300 && y > -1600 && y < -1130) return [0, 'Sıcak havuz']
    if (x > 1150 && y > -1420 && y < -740) return [0, 'Ateş çukuru']
    if (x > 984 && y > -290) return [0, 'Kamelya']
    return [0, 'Arka bahçe']
  }
  return [0, 'Yan bahçe']
}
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
  stops?: (x: number, y: number, from: { x: number; y: number }) => boolean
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
    let i = Math.round((x - WEST) / 4),
      j = Math.round((y - NORTH) / 4)
    if (i < 0 || j < 0 || i >= COLUMNS || j >= this.rows) return -2000
    let a = -2000,
      m = 22.5
    for (let k = i + j * COLUMNS; k < this.grid.length; k += COLUMNS * this.rows) {
      const h = this.grid[k],
        v = Math.abs(h - z)
      if (v < m) {
        a = h
        m = v
      }
    }
    return a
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
      leveling = this.x > 240 && this.x < 448 && this.y > 492 && this.y < 850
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
