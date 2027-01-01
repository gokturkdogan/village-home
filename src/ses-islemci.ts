// Runs on the audio thread of the browser: the engine of a car. Its two outputs are the exhaust and
// what one hears from under the bonnet.
import type { Voice } from './araclar.ts'
import { Motor } from './motor.ts'

declare const sampleRate: number
declare function registerProcessor(name: string, kind: unknown): void
declare class AudioWorkletProcessor {}

registerProcessor(
  'motor',
  class extends AudioWorkletProcessor {
    static get parameterDescriptors() {
      return ['rpm', 'gas', 'boost', 'gear', 'on'].map((name) => ({
        name,
        defaultValue: name === 'gear' ? 1 : 0,
        automationRate: 'k-rate',
      }))
    }
    motor: Motor
    constructor({ processorOptions }: { processorOptions: { voice: Voice } }) {
      super()
      this.motor = new Motor(sampleRate, processorOptions.voice)
    }
    process(_: unknown, [[pipe], [bay]]: Float32Array[][], ask: Record<string, Float32Array>) {
      this.motor.run(pipe, bay, {
        rpm: ask.rpm[0],
        gas: ask.gas[0],
        boost: ask.boost[0],
        gear: ask.gear[0],
        on: ask.on[0] > 0.5,
      })
      return true
    }
  },
)
