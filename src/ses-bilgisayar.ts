// What one hears of the computer upstairs: its fans, whose note and strength go with their speed, the
// switch, the keys, and its greeting.
import { SCREENS, TOWER, type Noise, type Study } from './bilgisayar.ts'
import type { Gates } from './gates.ts'
import { slide, type Desk, type Voice } from './ses-masa.ts'
import { around } from './ses-yer.ts'
import type { Walk } from './world.ts'

const LOUD: Record<Noise, number> = { düğme: 0.3, açılış: 0.22, tuş: 0.09, fare: 0.08 },
  CASE = { x: TOWER.x + 15, y: TOWER.y + 30, z: TOWER.z + 33 },
  // Keys and mouse lie before the middle screen.
  HANDS = { x: SCREENS[1].x, y: SCREENS[1].y + 40, z: TOWER.z + 3 }
export class ComputerSound {
  desk: Desk
  walker: Walk
  gates: Gates
  fans?: Voice
  constructor(desk: Desk, walker: Walk, gates: Gates) {
    this.desk = desk
    this.walker = walker
    this.gates = gates
  }
  // How much of it reaches the visitor: less with the way, little through floors and walls.
  near() {
    const { x, y, z } = this.walker,
      far = Math.hypot(x - CASE.x, y - CASE.y, z + 130 - CASE.z),
      room = Math.abs(z - 612) < 60 && x < 338
    return (room ? 1 : 0.25) / (1 + (far / 260) ** 1.6)
  }
  update({ machine, close }: Study) {
    const { desk, walker } = this,
      near = this.near(),
      echo = desk.echo(around(walker.x, walker.y, walker.z, this.gates).space)
    for (const name of machine.noises.splice(0)) {
      const keys = name === 'tuş' || name === 'fare'
      desk.once(name, desk.inside, {
        gain: LOUD[name] * (keys ? 1 : near),
        rate: keys ? 0.94 + 0.12 * Math.random() : 1,
        at: name === 'düğme' ? CASE : HANDS,
        echo,
        wet: 0.2,
      })
    }
    // Who works at the screen has the case a little behind the desk.
    const turns = machine.rpm / 1500,
      gain = 0.16 * Math.min(1.4, turns) ** 1.8 * near * (close ? 0.8 : 1)
    if (gain > 0.0008) this.fans ??= desk.forever('fan', desk.inside, CASE)
    if (!this.fans) return
    slide(this.fans.gain.gain, gain, desk.now, 0.1)
    slide(this.fans.rate, Math.max(0.3, turns), desk.now, 0.1)
    if (gain > 0.0004) return
    this.fans.stop()
    this.fans = undefined
  }
}
