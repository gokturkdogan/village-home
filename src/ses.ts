// Everything one hears. The browser allows sound only after a press, so it begins with the walk and
// rests in the menu.
import type { Pedals } from './araba.ts'
import type { createWorld } from './scene.ts'
import { CarSound } from './ses-araba.ts'
import { Nature } from './ses-cevre.ts'
import { ComputerSound } from './ses-bilgisayar.ts'
import { DogSound } from './ses-kopek.ts'
import { Desk, fetchAll, prepare, type Store } from './ses-masa.ts'

export function createSound({
  walker,
  gates,
  ride,
  study,
  camera,
  pet,
}: Pick<
  Awaited<ReturnType<typeof createWorld>>,
  'walker' | 'gates' | 'ride' | 'study' | 'camera' | 'pet'
>) {
  const store: Store = new Map()
  let ctx: AudioContext | undefined,
    desk: Desk | undefined,
    nature: Nature | undefined,
    dog: DogSound | undefined,
    computer: ComputerSound | undefined,
    cars: CarSound[] = [],
    ready: Promise<void> | undefined,
    playing = false,
    volume = 0.8,
    sleep = 0
  // Made once the house stands, or at the first step if somebody is faster.
  const load = () => {
    ready ??= prepare(store)
    return ready
  }
  const level = (time: number) => {
    // The ear hears steps, not numbers: half the way is about half as loud.
    if (ctx && desk)
      desk.master.gain.setTargetAtTime(playing ? 1.5 * volume ** 1.7 : 0, ctx.currentTime, time)
  }
  async function build() {
    await load()
    if (!ctx || desk) return
    desk = new Desk(ctx, store)
    nature = new Nature(desk, walker, gates, ride.car.earth.kind)
    dog = new DogSound(desk, walker, gates, ride.car.earth.kind)
    computer = new ComputerSound(desk, walker, gates)
    const made = ride.cars.map((car) => new CarSound(desk!, ride, car))
    cars = made
    level(0.5)
    void fetchAll(store)
    await CarSound.prepare(desk)
    for (const car of made) car.start()
  }
  const wrong = (e: unknown) => console.warn('Ses açılamadı.', e)
  return {
    load,
    // To be called from a press.
    start() {
      playing = true
      clearTimeout(sleep)
      if (!ctx) {
        if (!('AudioContext' in globalThis)) return
        try {
          ctx = new AudioContext({ latencyHint: 'interactive' })
        } catch (e) {
          wrong(e)
          return
        }
        build().catch(wrong)
      }
      ctx.resume().catch(wrong)
      level(0.25)
    },
    rest() {
      playing = false
      level(0.06)
      clearTimeout(sleep)
      // Once it is quiet the audio thread rests too.
      sleep = window.setTimeout(() => {
        if (!playing) ctx?.suspend().catch(wrong)
      }, 400)
    },
    update(dt: number, feet: Pedals) {
      if (!desk || !nature || ctx?.state !== 'running') return
      desk.listen(camera)
      const { reverse } = ride.car
      for (const car of cars) {
        const own = ride.drives && car.inside
        car.update(own ? (reverse ? feet.brake : feet.gas) : 0, feet.hand && own)
      }
      const here = pet()
      if (here) dog?.update(here.mind, here.body.steps.splice(0))
      computer?.update(study)
      nature.update(dt, ride.inside, cars.find((car) => car.inside)?.shut ?? 0)
    },
    // For the dog, from the one who walks.
    whistle() {
      if (ctx?.state === 'running') dog?.whistle()
    },
    get volume() {
      return volume
    },
    set volume(v: number) {
      volume = v
      level(0.05)
    },
  }
}
