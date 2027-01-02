// What one hears of the dog: its barks and whines, how it pants after a run, its claws on the floor,
// and the whistle that calls it. Walls and storeys between lie over it.
import type { Surface } from './araba.ts'
import type { Gates } from './gates.ts'
import type { Mind } from './kopek-akil.ts'
import { STEPS } from './ses-alet.ts'
import { voices, type Uttered } from './ses-kayit.ts'
import { slide, type Desk, type Voice } from './ses-masa.ts'
import { around, underfoot } from './ses-yer.ts'
import type { Walk } from './world.ts'

const between = (a: number, b: number) => a + Math.random() * (b - a)
export class DogSound {
  desk: Desk
  walker: Walk
  gates: Gates
  kind: (x: number, y: number) => Surface
  pant?: Voice
  last: Record<Uttered, number> = { havlama: -1, sizlanma: -1 }
  constructor(desk: Desk, walker: Walk, gates: Gates, kind: DogSound['kind']) {
    this.desk = desk
    this.walker = walker
    this.gates = gates
    this.kind = kind
  }
  // What calls it. It sounds in one's own head and comes back from the walls or the valley.
  whistle() {
    const { desk, walker } = this,
      { space } = around(walker.x, walker.y, walker.z, this.gates)
    desk.once('ıslık', desk.inside, {
      gain: 0.3,
      rate: between(0.97, 1.03),
      echo: desk.echo(space),
      wet: space === 'dışarı' ? 0.25 : 0.4,
    })
  }
  update(mind: Mind, steps: number[]) {
    const { desk, walker } = this,
      at = { x: mind.x, y: mind.y, z: mind.z + 22 },
      far = Math.hypot(at.x - walker.x, at.y - walker.y, at.z - walker.z - 130),
      ours = around(walker.x, walker.y, walker.z, this.gates),
      its = around(mind.x, mind.y, mind.z, this.gates),
      // From the garden into the house it comes through the walls, src/ses-masa.ts knows how dull.
      out = its.space === 'dışarı' ? desk.outside : desk.inside,
      storey = Math.abs(walker.z - mind.z) > 150 ? 0.35 : 1,
      wall = its.space === ours.space || its.space === 'dışarı' ? 1 : 0.5,
      near = (storey * wall) / (1 + (far / 420) ** 1.5),
      echo = desk.echo(ours.space),
      wet = ours.space === 'dışarı' ? 0.14 : 0.35
    for (const { what, loud } of mind.calls.splice(0)) {
      if (far > 9000) continue
      const name = what === 'hav' ? 'havlama' : 'sizlanma',
        { box, many } = voices[name]
      // Never the same one twice in a row.
      let k = Math.floor(Math.random() * many)
      if (k === this.last[name]) k = (k + 1) % many
      this.last[name] = k
      desk.once(name, out, {
        gain: (what === 'hav' ? 0.5 : 0.24) * loud * near,
        rate: between(0.97, 1.06),
        at,
        box: [k, box],
        echo,
        wet,
      })
    }
    for (const paw of steps) {
      if (far > 900) continue
      const floor = underfoot(mind.x, mind.y, mind.z, this.kind)
      desk.once(`adım ${floor}${Math.floor(Math.random() * STEPS)}`, out, {
        gain: (floor === 'çim' ? 0.02 : 0.034) * between(0.7, 1.1) * near,
        // Light paws with claws.
        rate: between(1.75, 2.05) + 0.05 * paw,
        at,
        echo,
        wet: wet * 0.6,
      })
    }
    const pants = mind.wish.tongue && far < 1200 ? 0.13 * near * (0.35 + 0.65 * mind.breath) : 0
    if (pants > 0.002) this.pant ??= desk.forever('soluma', desk.inside, at)
    if (!this.pant) return
    slide(this.pant.gain.gain, pants, desk.now, 0.25)
    this.pant.move(at)
    if (!pants && far > 1500) {
      this.pant.stop()
      this.pant = undefined
    }
  }
}
