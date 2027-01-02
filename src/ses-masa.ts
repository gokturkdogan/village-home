// The mixing desk: every sound goes through one of its channels to the listener. What is outside gets
// dull behind walls, each place answers with its own echo.
import { Matrix4, Vector3, type PerspectiveCamera } from 'three'
import { RATE, STEPS, echoes, endless, floors, single, step, type Echo, type Wave } from './ses-alet.ts'
import { MARGIN, calls, loops, voices, type Call, type Recorded, type Uttered } from './ses-kayit.ts'
import type { Endless, Single } from './ses-alet.ts'
import type { Floor, Space } from './ses-yer.ts'

// Everything that plays, as it lies in memory.
export type Store = Map<string, AudioBuffer>
const buffer = (wave: Wave, sampleRate = RATE) => {
  const out = new AudioBuffer({
    length: wave[0].length,
    numberOfChannels: wave.length,
    sampleRate,
  })
  wave.forEach((channel, k) => out.copyToChannel(channel, k))
  return out
}
// A breath between two pieces, so the page never stands still for long.
const pause = () => new Promise((done) => setTimeout(done))
export async function prepare(store: Store) {
  for (const [name, make] of Object.entries({ ...endless, ...single })) {
    store.set(name, buffer(make()))
    await pause()
  }
  for (const floor of floors) {
    for (let k = 0; k < STEPS; k++) store.set('adım ' + floor + k, buffer(step(floor, k)))
    await pause()
  }
}
// The recordings are not needed to walk around. Without one the rest still plays.
export const fetchAll = (store: Store) =>
  Promise.all(
    Object.entries({ ...calls, ...voices, ...loops }).map(async ([name, { url }]) => {
      try {
        const answer = await fetch(url)
        if (!answer.ok) throw new Error(url + ' ' + answer.status)
        store.set(
          name,
          await new OfflineAudioContext(1, 1, RATE).decodeAudioData(await answer.arrayBuffer()),
        )
      } catch (e) {
        console.warn('Ses yüklenemedi: ' + name, e)
      }
    }),
  )

// Moves a knob without a click, and only when it really moves.
const last = new WeakMap<AudioParam, number>()
export function slide(knob: AudioParam, to: number, now: number, time = 0.08) {
  const was = last.get(knob)
  if (was !== undefined && Math.abs(to - was) <= Math.max(1e-5, Math.abs(was) * 0.004)) return
  last.set(knob, to)
  knob.setTargetAtTime(to, now, time)
}
export type Place = { x: number; y: number; z: number }
const metres = ({ x, y, z }: Place) => [(x - 470) / 100, z / 100, (y - 425) / 100] as const
// A sound that goes on, with its knobs.
export type Voice = {
  gain: GainNode
  rate: AudioParam
  stop: (time?: number) => void
  move: (place: Place) => void
}

export class Desk {
  ctx: AudioContext
  store: Store
  master: GainNode
  outside: GainNode
  wall: BiquadFilterNode
  inside: GainNode
  sends: Record<Echo, GainNode>
  constructor(ctx: AudioContext, store: Store) {
    this.ctx = ctx
    this.store = store
    // Nothing gets louder than the speaker can bear.
    const limit = new DynamicsCompressorNode(ctx, {
      threshold: -9,
      knee: 8,
      ratio: 12,
      attack: 0.003,
      release: 0.18,
    })
    this.master = new GainNode(ctx, { gain: 0 })
    this.master.connect(limit).connect(ctx.destination)
    this.wall = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 18000, Q: 0.3 })
    this.outside = new GainNode(ctx)
    this.outside.connect(this.wall).connect(this.master)
    this.inside = new GainNode(ctx)
    this.inside.connect(this.master)
    const send = (name: Echo, gain: number) => {
      const node = new GainNode(ctx),
        // An echo must have the rate of the device. At another one it is a hair shorter, no more.
        room = new ConvolverNode(ctx, {
          buffer: buffer(echoes[name](), ctx.sampleRate),
          disableNormalization: true,
        })
      node
        .connect(room)
        .connect(new GainNode(ctx, { gain }))
        .connect(name === 'vadi' ? this.wall : this.master)
      return node
    }
    this.sends = { oda: send('oda', 0.5), karo: send('karo', 0.6), vadi: send('vadi', 0.5) }
  }
  get now() {
    return this.ctx.currentTime
  }
  // The echo that answers in a place.
  echo(space: Space) {
    return this.sends[
      space === 'dışarı' ? 'vadi' : space === 'ev' || space === 'sauna' ? 'oda' : 'karo'
    ]
  }
  // The ears are where the camera is.
  listen(camera: PerspectiveCamera, axes = [new Vector3(), new Vector3(), new Vector3()]) {
    const ears = this.ctx.listener,
      [side, up, back] = axes,
      { x, y, z } = camera.position
    new Matrix4().makeRotationFromQuaternion(camera.quaternion).extractBasis(side, up, back)
    if (!ears.positionX) {
      // Older Firefox.
      ears.setPosition(x, y, z)
      ears.setOrientation(-back.x, -back.y, -back.z, up.x, up.y, up.z)
      return
    }
    const turn = [
      [ears.positionX, x],
      [ears.positionY, y],
      [ears.positionZ, z],
      [ears.forwardX, -back.x],
      [ears.forwardY, -back.y],
      [ears.forwardZ, -back.z],
      [ears.upX, up.x],
      [ears.upY, up.y],
      [ears.upZ, up.z],
    ] as const
    for (const [knob, to] of turn) knob.value = to
  }
  // Only the direction: how loud a thing is from afar its owner knows best.
  panner(place: Place, real = true) {
    const [positionX, positionY, positionZ] = metres(place)
    return new PannerNode(this.ctx, {
      panningModel: real ? 'HRTF' : 'equalpower',
      rolloffFactor: 0,
      positionX,
      positionY,
      positionZ,
    })
  }
  // Plays something once. `box` picks one call out of a row.
  once(
    name: Single | Call | Uttered | `adım ${Floor}${number}`,
    to: AudioNode,
    {
      gain = 1,
      rate = 1,
      at,
      box,
      echo,
      wet = 0.3,
      after = 0,
    }: {
      gain?: number
      rate?: number
      at?: Place
      box?: [number, number]
      echo?: AudioNode
      wet?: number
      after?: number
    } = {},
  ) {
    const sound = this.store.get(name)
    if (!sound || gain < 0.0005) return
    const source = new AudioBufferSourceNode(this.ctx, { buffer: sound, playbackRate: rate }),
      level = new GainNode(this.ctx, { gain })
    source.connect(level)
    const out = at ? level.connect(this.panner(at)) : level
    out.connect(to)
    if (echo) level.connect(new GainNode(this.ctx, { gain: wet })).connect(echo)
    // A decoder may add a little silence before the first box.
    if (box) source.start(this.now + after, box[0] * box[1], box[1])
    else source.start(this.now + after)
  }
  // Plays something without an end, silent at first. Every second one begins elsewhere.
  forever(name: Endless | Recorded, to: AudioNode, place?: Place): Voice | undefined {
    const sound = this.store.get(name)
    if (!sound) return
    const { ctx } = this,
      long = name in loops ? loops[name as Recorded].loop : sound.duration,
      from = name in loops ? MARGIN / 2 : 0,
      source = new AudioBufferSourceNode(ctx, {
        buffer: sound,
        loop: true,
        loopStart: from,
        loopEnd: Math.min(sound.duration, from + long),
      }),
      gain = new GainNode(ctx, { gain: 0 }),
      panner = place && this.panner(place)
    source.connect(gain)
    if (panner) gain.connect(panner).connect(to)
    else gain.connect(to)
    source.start(0, from + Math.random() * long * 0.98)
    return {
      gain,
      rate: source.playbackRate,
      stop: (time = 0.25) => {
        gain.gain.setTargetAtTime(0, ctx.currentTime, time / 3)
        source.stop(ctx.currentTime + time * 2)
      },
      move: (to) => {
        if (!panner) return
        const [x, y, z] = metres(to)
        slide(panner.positionX, x, ctx.currentTime, 0.03)
        slide(panner.positionY, y, ctx.currentTime, 0.03)
        slide(panner.positionZ, z, ctx.currentTime, 0.03)
      },
    }
  }
}
