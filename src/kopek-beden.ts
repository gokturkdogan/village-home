// The body of the chihuahua: turns what src/kopek-akil.ts wants into the turns of its bones. Paws
// stay where they stand until they step, whatever the body above them does, so nothing slides. All
// lengths here are metres in the axes of the dog: x to its right, y up, z to its tail.
import { Quaternion, Vector3, type Object3D } from 'three'
import { BONES, SIZE, lay } from './kopek-kemik.ts'
import { clamp, exp } from './world.ts'

export type Pose = 'dur' | 'otur' | 'yat' | 'uyu' | 'eğil' | 'kalk' | 'göbek'
// What the dog does in a moment.
export type Wish = {
  pose: Pose
  // Where it looks, against its own way: radians to the right and up, and how far the head leans.
  look: [aside: number, up: number, lean: number]
  wag: number // 0 to 1
  mouth: number // 0 to 1, open
  tongue: number // 0 to 1, out
  ears: number // -1 laid back to 1 pricked
  lids: number // 0 open to 1 shut
  paw: number // 0 to 1, how far the left front paw is lifted
  sniff: number // 0 to 1, nose to the ground
  shake: number // 0 to 1, the whole coat
  hop: number // metres above the ground
}
export const calm = (): Wish => ({
  pose: 'dur',
  look: [0, 0, 0],
  wag: 0,
  mouth: 0,
  tongue: 0,
  ears: 0,
  lids: 0,
  paw: 0,
  sniff: 0,
  shake: 0,
  hop: 0,
})

const U = SIZE / 100,
  RAD = Math.PI / 180,
  X = new Vector3(1, 0, 0),
  Y = new Vector3(0, 1, 0),
  Z = new Vector3(0, 0, 1)
const id = (name: string) => BONES.findIndex((b) => b.name === name),
  REST = BONES.map(({ at }) => new Vector3(...lay(at))),
  UP = BONES.map(({ parent }) => id(parent ?? ''))
// The legs: left and right in front, left and right behind.
const LEGS = (['sol', 'sağ'] as const)
  .map((side) => ({
    front: true,
    side: side === 'sol' ? -1 : 1,
    bones: ['kürek-', 'kol-', 'önkol-', 'ön-pati-'].map((n) => id(n + side)),
  }))
  .concat(
    (['sol', 'sağ'] as const).map((side) => ({
      front: false,
      side: side === 'sol' ? -1 : 1,
      bones: ['but-', 'baldır-', 'tarak-', 'arka-pati-'].map((n) => id(n + side)),
    })),
  )
// The joint that is set on the ground: the wrist in front, the ball of the paw behind.
const FOOT = LEGS.map(({ bones }) => REST[bones[3]])

// How each posture differs from standing. Angles in degrees, lengths in units of the given model.
// `root`: back and up. `pitch` of the trunk with the nose up, `hips` and `chest` against it. `neck`
// and `head` against the ground. `fore` and `hind`: where the paws go, aside, back and up. `heel`:
// how far the foot behind leans back. `free`: how far the paws hang on the body instead of standing.
const poses = {
  dur: {
    root: [0, 0],
    pitch: 0,
    hips: 0,
    chest: 0,
    neck: 0,
    roll: 0,
    fore: [0, 0, 0],
    hind: [0, 0, 0],
    wrist: 0,
    heel: 0,
    tail: 0,
    freeFore: 0,
    freeHind: 0,
  },
  otur: {
    root: [0.1, -0.93],
    pitch: 31,
    hips: 18,
    chest: -4,
    neck: 14,
    roll: 0,
    fore: [0, 0.12, 0],
    hind: [0.2, -0.75, -0.08],
    wrist: 0,
    heel: 58,
    tail: 78,
    freeFore: 0,
    freeHind: 0,
  },
  yat: {
    root: [0, -1.42],
    pitch: 2,
    hips: 4,
    chest: 3,
    neck: 8,
    roll: 0,
    fore: [0.02, -0.95, -0.33],
    hind: [0.3, -0.85, -0.08],
    wrist: 42,
    heel: 58,
    tail: 6,
    freeFore: 0,
    freeHind: 0,
  },
  uyu: {
    root: [0, -1.5],
    pitch: -1,
    hips: 4,
    chest: -5,
    neck: -58,
    roll: 5,
    fore: [0.05, -1, -0.33],
    hind: [0.34, -0.85, -0.08],
    wrist: 42,
    heel: 58,
    tail: -6,
    freeFore: 0,
    freeHind: 0,
  },
  eğil: {
    root: [0.25, -0.5],
    pitch: -19,
    hips: -4,
    chest: -6,
    neck: 22,
    roll: 0,
    fore: [0.1, -0.85, -0.31],
    hind: [0.06, 0.1, 0],
    wrist: 40,
    heel: 0,
    tail: -30,
    freeFore: 0,
    freeHind: 0,
  },
  kalk: {
    root: [0.72, 0.62],
    pitch: 58,
    hips: 4,
    chest: 2,
    neck: 30,
    roll: 0,
    fore: [-0.08, -0.35, 0.72],
    hind: [0.1, -0.35, 0],
    wrist: -55,
    heel: -6,
    tail: 24,
    freeFore: 1,
    freeHind: 0,
  },
  göbek: {
    root: [0, -1.82],
    pitch: 0,
    hips: -12,
    chest: 8,
    neck: 6,
    roll: 180,
    fore: [0.05, -0.1, 0.95],
    hind: [0.42, 0.15, 0.95],
    wrist: -75,
    heel: -30,
    tail: 10,
    freeFore: 1,
    freeHind: 1,
  },
} satisfies Record<Pose, object>
type Shape = (typeof poses)['dur']
const KEYS = Object.keys(poses.dur) as (keyof Shape)[]
const flat = (pose: Shape) => KEYS.flatMap((k) => pose[k] as number | number[])
const TARGET = Object.fromEntries(
  Object.entries(poses).map(([name, p]) => [name, flat(p as Shape)]),
) as Record<Pose, number[]>

// When each paw leaves the ground, as a part of one turn of the legs.
const GAITS = {
  walk: [0.25, 0.75, 0, 0.5],
  trot: [0.5, 0, 0, 0.5],
  run: [0.48, 0.6, 0, 0.12],
}
type Paw = {
  at: Vector3 // in the scene
  from: Vector3
  to: Vector3
  t: number // 0 to 1 on its way, 1 on the ground
  long: number // seconds of a step
  lift: number
  order: number
  shown: Vector3
  ground: number // below it
}
const ease = (t: number) => t * t * (3 - 2 * t),
  v3 = () => new Vector3(),
  turn = (axis: Vector3, angle: number) => new Quaternion().setFromAxisAngle(axis, angle)

// Turns `rest` into `now`, and the side of the limb into `side`.
function aim(rest: Vector3, now: Vector3, side: Vector3, out: Quaternion) {
  const q = out.setFromUnitVectors(rest.clone().normalize(), now.clone().normalize()),
    is = X.clone().applyQuaternion(q),
    d = now.clone().normalize(),
    want = side.clone().addScaledVector(d, -side.dot(d)).normalize()
  is.addScaledVector(d, -is.dot(d)).normalize()
  const angle = Math.atan2(d.dot(is.clone().cross(want)), is.dot(want))
  return q.premultiply(turn(d, angle))
}

export class Body {
  bones: Object3D[]
  // Two steps of the same smoothing, so a movement begins as softly as it ends.
  first = TARGET.dur.slice()
  now = TARGET.dur.slice()
  paws: Paw[]
  phase = 0
  gait = GAITS.walk.slice()
  moving = 0 // 0 stands, 1 goes
  bound = 0 // how much it gallops
  clock = 0
  head = [0, 0, 0]
  soft = { wag: 0, mouth: 0, tongue: 0, ears: 0, lids: 0, paw: 0, sniff: 0, shake: 0 }
  lift = 0 // height of the ground below it
  slope = 0
  lean = 0
  // Paws that came down since somebody last asked.
  steps: number[] = []
  q = BONES.map(() => new Quaternion())
  p = BONES.map(() => v3())
  constructor(bones: Object3D[]) {
    this.bones = bones
    this.paws = FOOT.map((at) => ({
      at: at.clone(),
      from: at.clone(),
      to: at.clone(),
      t: 1,
      long: 0.16,
      lift: 0.02,
      order: 0,
      shown: at.clone(),
      ground: 0,
    }))
  }
  // Puts it somewhere at once, all paws on the ground.
  place(x: number, up: number, z: number, yaw: number) {
    this.lift = up
    this.slope = this.lean = 0
    const q = turn(Y, -yaw)
    this.paws.forEach((paw, k) => {
      paw.at
        .copy(FOOT[k])
        .setY(0)
        .applyQuaternion(q)
        .add(new Vector3(x, up, z))
      paw.from.copy(paw.at)
      paw.to.copy(paw.at)
      paw.t = 1
      paw.ground = up
    })
  }
  // One moment at a place of the scene: metres, the way it looks and how fast it goes. `floor` tells
  // the height of the ground somewhere near.
  update(
    dt: number,
    at: { x: number; z: number; yaw: number; vx: number; vz: number; turn: number },
    wish: Wish,
    floor: (x: number, z: number) => number,
  ) {
    const { soft, paws, q, p } = this,
      speed = Math.hypot(at.vx, at.vz),
      way = turn(Y, -at.yaw),
      back = way.clone().invert()
    this.clock += dt
    // The posture.
    const want = TARGET[wish.pose],
      quick = exp(wish.pose === 'dur' && speed > 0.5 ? 22 : 13, dt)
    for (let k = 0; k < want.length; k++) {
      this.first[k] += (want[k] - this.first[k]) * quick
      this.now[k] += (this.first[k] - this.now[k]) * quick
    }
    let n = 0
    const s = Object.fromEntries(
      KEYS.map((k) => {
        const v = poses.dur[k]
        if (typeof v === 'number') return [k, this.now[n++]]
        return [k, v.map(() => this.now[n++])]
      }),
    ) as Shape
    const chase = (k: keyof typeof soft, rate: number) =>
      (soft[k] += (wish[k] - soft[k]) * exp(rate, dt))
    chase('wag', 5)
    chase('mouth', 38)
    chase('tongue', 9)
    chase('ears', 10)
    chase('lids', 30)
    chase('paw', 9)
    chase('sniff', 7)
    chase('shake', 14)
    for (let k = 0; k < 3; k++) this.head[k] += (wish.look[k] - this.head[k]) * exp(9, dt)

    // How the legs go: a walk of four beats, a trot on crossed pairs, a gallop.
    const goes = speed > 0.08
    this.moving += ((goes ? 1 : 0) - this.moving) * exp(12, dt)
    this.bound += (clamp((speed - 2.1) / 0.7, 0, 1) - this.bound) * exp(8, dt)
    const kind = speed > 2.45 ? 'run' : speed > 0.75 ? 'trot' : 'walk',
      period =
        kind === 'walk'
          ? clamp(0.62 - 0.28 * speed, 0.4, 0.62)
          : kind === 'trot'
            ? clamp(0.37 - 0.045 * speed, 0.26, 0.36)
            : clamp(0.33 - 0.02 * speed, 0.22, 0.28),
      duty = kind === 'walk' ? 0.62 : kind === 'trot' ? 0.46 : clamp(0.36 - 0.03 * speed, 0.2, 0.3)
    for (let k = 0; k < 4; k++) {
      let d = GAITS[kind][k] - this.gait[k]
      d -= Math.round(d)
      this.gait[k] += d * exp(7, dt)
    }
    const before = this.phase
    if (goes) this.phase += dt / period

    // The ground below: its height and how it rises toward the nose.
    const reach = 0.14,
      [fx, fz] = [Math.sin(at.yaw) * reach, -Math.cos(at.yaw) * reach],
      [fore, rear] = [floor(at.x + fx, at.z + fz), floor(at.x - fx, at.z - fz)],
      here = (fore + rear) / 2
    if (Math.abs(here - this.lift) > 0.6) this.place(at.x, here, at.z, at.yaw)
    this.lift += (here - this.lift) * exp(16, dt)
    this.slope += (Math.atan2(fore - rear, 2 * reach) - this.slope) * exp(13, dt)
    this.lean += (clamp(at.turn * speed * 0.035, -0.22, 0.22) - this.lean) * exp(9, dt)

    // The paws step.
    const middle = new Vector3(at.x, 0, at.z)
    paws.forEach((paw, k) => {
      const { front, side } = LEGS[k],
        off = front ? s.fore : s.hind,
        rest = FOOT[k].clone()
      rest.x += side * off[0] * U
      rest.z += off[1] * U
      rest.y = 0
      if (front && goes) rest.x *= 1 - 0.35 * this.bound
      const spot = (ahead: number) => {
        const q = turn(Y, -at.yaw - at.turn * ahead),
          r = rest.clone().applyQuaternion(q).add(middle)
        r.x += at.vx * ahead
        r.z += at.vz * ahead
        r.y = floor(r.x, r.z)
        return r
      }
      if (goes) {
        const phase = (v: number) => (((v + this.gait[k]) % 1) + 1) % 1,
          [was, is] = [phase(before), phase(this.phase)]
        // In the air for the last part of each turn.
        if (is >= duty && (was < duty || was > is) && paw.t >= 1) {
          paw.from.copy(paw.at)
          paw.t = 0
          paw.long = (1 - duty) * period
          paw.lift = kind === 'walk' ? 0.016 : kind === 'trot' ? 0.028 : 0.045
        }
        if (paw.t < 1) paw.to.copy(spot((1 - paw.t) * paw.long + (duty * period) / 2))
        // Left behind, for example by a jump over steps: it comes along at once.
        else if (paw.at.distanceTo(spot(0)) > 0.26) {
          paw.from.copy(paw.at)
          paw.t = 0
          paw.long = 0.09
          paw.lift = 0.03
        }
      } else {
        const goal = spot(0),
          free = front ? s.freeFore : s.freeHind
        if (paw.t >= 1 && free < 0.5 && Math.hypot(goal.x - paw.at.x, goal.z - paw.at.z) > 0.012) {
          // One after the other, crossed pairs together.
          const pair = [3, 2, 1, 0][k]
          if (paws.every((o, j) => j === k || j === pair || o.t >= 0.75)) {
            paw.from.copy(paw.at)
            paw.t = 0
            paw.long = 0.15
            paw.lift = 0.016
          }
        }
        if (paw.t < 1) paw.to.copy(goal)
      }
      paw.ground = (paw.t < 1 ? paw.to : paw.at).y
      if (paw.t < 1) {
        paw.t = Math.min(1, paw.t + dt / paw.long)
        const t = paw.t,
          e = ease(t)
        paw.at.lerpVectors(paw.from, paw.to, e)
        // Over the edge of a step before it goes forward.
        const climb = Math.max(0, paw.to.y - paw.from.y)
        paw.at.y =
          paw.from.y +
          (paw.to.y - paw.from.y) * ease(clamp(climb ? t * 1.7 : t * 1.4 - 0.4, 0, 1)) +
          paw.lift * Math.sin(Math.PI * t)
        if (t >= 1) {
          paw.at.copy(paw.to)
          if (front && this.steps.length < 4) this.steps.push(k)
        }
      }
      paw.shown
        .copy(paw.at)
        .sub(new Vector3(at.x, this.lift, at.z))
        .applyQuaternion(back)
    })

    // The trunk.
    const beat = this.phase * 2 * Math.PI,
      { moving, bound } = this,
      trot = moving * (1 - bound) * clamp(speed / 1.2, 0, 1),
      gallop = moving * bound,
      breath = Math.sin(this.clock * (soft.tongue > 0.3 ? 17 : wish.pose === 'uyu' ? 1.7 : 3.2)),
      wagging = soft.wag * Math.sin(this.clock * (26 + 8 * soft.wag)),
      shaken = soft.shake * Math.sin(this.clock * 52),
      wriggle = (s.roll / 180) * Math.sin(this.clock * 7.5),
      // The hind legs push while the back is stretched, then it curls up to bring them forward.
      curl = gallop * Math.cos(beat - 0.6)
    const pitch = s.pitch * RAD + this.slope * (1 - s.freeFore) + gallop * 0.1 * Math.sin(beat - 0.3),
      roll = s.roll * RAD + this.lean + 0.2 * shaken + 0.16 * wriggle,
      yaw = 0.05 * wagging * (1 - moving * 0.6) + 0.1 * wriggle
    const root = new Vector3(
      0,
      REST[0].y +
        s.root[1] * U +
        wish.hop +
        0.0012 * breath +
        0.007 * trot * Math.cos(2 * beat + 0.9) +
        0.016 * gallop * Math.sin(beat + 0.7) -
        // Lower the faster it is, so the legs reach out.
        0.011 * trot -
        0.02 * gallop,
      REST[0].z + s.root[0] * U,
    )
    const trunk = turn(Y, yaw).multiply(turn(X, pitch)).multiply(turn(Z, -roll))
    const set = (k: number, turned: Quaternion) => {
      q[k].copy(turned)
      if (UP[k] >= 0) p[k].copy(REST[k]).sub(REST[UP[k]]).applyQuaternion(q[UP[k]]).add(p[UP[k]])
    }
    p[0].copy(root)
    q[0].copy(trunk)
    const of = (name: string) => id(name)
    // The neck holds the head still over a moving back.
    set(
      of('kalça'),
      trunk
        .clone()
        .multiply(turn(Y, 0.09 * wagging - 0.05 * trot * Math.sin(beat)))
        .multiply(turn(X, s.hips * RAD + 0.3 * curl)),
    )
    set(
      of('göğüs'),
      trunk
        .clone()
        .multiply(turn(Y, 0.04 * trot * Math.sin(beat) - 0.12 * this.head[0] * (1 - moving)))
        .multiply(turn(X, s.chest * RAD - 0.24 * curl + 0.008 * breath)),
    )
    const [aside, up, tilt] = this.head,
      over = s.roll / 180,
      low = soft.sniff * 62 * RAD,
      neck = (s.neck * RAD + 0.55 * this.slope - low) * (1 - over) - 0.3 * over,
      gaze = (part: number, lift: number) =>
        turn(Z, -roll * (part < 1 ? 0.9 : 0.8) * over - 0.1 * shaken * part)
          .multiply(turn(Y, -aside * part * (1 - 1.5 * over)))
          .multiply(turn(X, lift))
          .multiply(turn(Z, -tilt * part - 0.3 * shaken * part))
    set(of('boyun'), gaze(0.3, neck + 0.25 * up + 0.05 * trot * Math.sin(2 * beat)))
    set(of('ense'), gaze(0.6, neck * 0.85 + 0.55 * up))
    const nod = 0.035 * trot * Math.sin(2 * beat + 0.6) - 0.05 * gallop * Math.sin(beat - 0.3),
      bark = 0.16 * soft.mouth * (1 - soft.tongue)
    set(
      of('baş'),
      gaze(
        1,
        // Asleep the chin lies flat on the paws.
        up + nod + bark - low * 0.55 + (wish.pose === 'uyu' ? -0.12 : 0) - 0.5 * over,
      ),
    )
    const head = q[of('baş')],
      on = (name: string, turned: Quaternion, base = head) =>
        set(of(name), base.clone().multiply(turned)),
      pant = soft.tongue * (0.5 + 0.5 * breath)
    on('çene', turn(X, -(0.34 * soft.mouth + 0.2 * soft.tongue + 0.08 * pant)))
    on('dil', turn(X, -0.1 - 0.35 * soft.tongue), q[of('çene')])
    p[of('dil')].add(
      new Vector3(0, 0.0015 * soft.tongue, -0.029 * soft.tongue - 0.003 * pant).applyQuaternion(
        q[of('çene')],
      ),
    )
    for (const s of [-1, 1]) {
      const name = s < 0 ? 'sol' : 'sağ',
        // Now and then one of them twitches.
        twitch = Math.max(0, Math.sin(this.clock * 0.9 + s * 1.7) - 0.985) * 40,
        flap = 0.05 * trot * Math.sin(2 * beat) + 0.16 * gallop * Math.sin(beat + 1)
      on(
        'kulak-' + name,
        turn(Y, -s * (0.2 * soft.ears - 0.25 * twitch + 0.5 * Math.max(0, -soft.ears)))
          .multiply(turn(X, -0.12 * soft.ears - 0.62 * Math.min(0, soft.ears) - flap))
          .multiply(turn(Z, -s * (0.45 * Math.max(0, -soft.ears) - 0.06 * soft.ears) + 0.35 * shaken)),
      )
      on('kapak-' + name, turn(X, -98 * RAD * clamp(soft.lids, 0, 1)))
    }
    // The tail, each part a little later than the one before it. Happy it stands up, and it lies on
    // the ground behind a dog that sits.
    const hips = q[of('kalça')]
    let last = hips
    for (const k of [1, 2, 3]) {
      const swing = soft.wag * Math.sin(this.clock * (26 + 8 * soft.wag) - 0.7 * (k - 1)),
        raise =
          -(s.tail / 3) * RAD +
          (wish.pose === 'dur' || wish.pose === 'eğil' ? 1 : 0.15) *
            (-0.5 * soft.wag - 0.3 * moving) *
            (k === 1 ? 0.9 : 0.75) -
          0.12 * gallop * Math.sin(beat - k)
      on('kuyruk-' + k, turn(Y, (k === 1 ? 0.55 : 0.3) * swing).multiply(turn(X, raise)), last)
      last = q[of('kuyruk-' + k)]
    }

    // The legs, from where they hang to where the paws are.
    LEGS.forEach(({ front, side, bones }, k) => {
      const [a, b, c, d] = bones,
        paw = paws[k],
        off = front ? s.fore : s.hind,
        lifted = front && side < 0 ? soft.paw : 0,
        free = clamp((front ? s.freeFore : s.freeHind) + lifted, 0, 1),
        base = q[front ? of('göğüs') : of('kalça')],
        joint = FOOT[k],
        // On the ground: as high as the joint is above it.
        stand = paw.shown.clone().setY(paw.shown.y + joint.y + off[2] * U + wish.hop)
      const swing = paw.t < 1 ? Math.sin(Math.PI * paw.t) : 0
      if (free > 0) {
        // Hanging on the body, treading the air a little.
        const tread = Math.sin(this.clock * (over > 0.5 ? 6.5 : 15) + k * 2.1),
          hang = joint
            .clone()
            .add(new Vector3(side * off[0] * U, off[2] * U, off[1] * U))
            .add(new Vector3(0, 0.008 * tread, 0.008 * tread))
            .sub(REST[front ? of('göğüs') : of('kalça')])
            .applyQuaternion(base)
            .add(p[front ? of('göğüs') : of('kalça')])
        if (lifted > 0.01 && !s.freeFore)
          hang.copy(joint).add(new Vector3(0.006, 0.062 + 0.012 * Math.sin(this.clock * 5), -0.085))
        stand.lerp(hang, free)
      }
      const lateral = X.clone().applyQuaternion(base)
      if (front) {
        // The shoulder blade swings with the leg.
        const aheadBy = clamp((joint.z - stand.z) / 0.14, -1, 1.4) * (1 - 0.5 * free)
        set(a, base.clone().multiply(turn(X, 0.42 * aheadBy)))
        set(b, q[a])
        // Both bones between the shoulder and the wrist, the elbow to the back.
        this.bend(b, c, d, stand, lateral, Z.clone().applyQuaternion(base), 1)
        // The paw lies on the ground, and hangs from the wrist as soon as it leaves it.
        const flex = -1.25 * swing * (0.5 + 0.5 * moving) - 0.9 * lifted,
          on = turn(X, flex + Math.max(0, s.wrist) * RAD),
          off = q[c].clone().multiply(turn(X, flex + Math.min(0, s.wrist) * RAD))
        set(d, on.slerp(off, Math.max(free, 0.55 * swing)))
      } else {
        // The foot behind leans back when it is ahead, and its heel comes up when it is left behind.
        const back = clamp((stand.z - joint.z) / 0.14, -1, 1.2),
          heel = (s.heel - 26 * back * (1 - free) - 34 * swing) * RAD,
          foot = turn(X, heel).slerp(base.clone().multiply(turn(X, s.heel * RAD)), free),
          ankle = REST[c].clone().sub(REST[d]).applyQuaternion(foot).add(stand)
        set(a, base)
        this.bend(a, b, c, ankle, lateral, Z.clone().negate().applyQuaternion(base), -1)
        q[c].copy(foot)
        p[d].copy(REST[d]).sub(REST[c]).applyQuaternion(foot).add(p[c])
        q[d].copy(turn(X, -0.9 * swing).slerp(foot, free))
      }
    })
    // From the axes of the dog to those of each parent.
    BONES.forEach((_, k) => {
      const bone = this.bones[k],
        up = UP[k]
      if (up < 0) bone.quaternion.copy(q[k])
      else bone.quaternion.copy(q[up]).invert().multiply(q[k])
      if (up < 0) bone.position.copy(p[k])
    })
    this.bones[id('dil')].position
      .copy(p[id('dil')])
      .sub(p[id('çene')])
      .applyQuaternion(q[id('çene')].clone().invert())
  }
  // Where a paw really is, in the axes of the dog, and how high it hangs.
  hand(k: number) {
    const joint = LEGS[k].bones[3],
      { x, y, z } = this.p[joint]
    return { x, z: z - 0.014, high: Math.max(0, y - FOOT[k].y) }
  }
  // Turns the bones `a` and `b` so that the joint after them comes to `to`. They bend toward `pole`.
  private bend(a: number, b: number, c: number, to: Vector3, side: Vector3, pole: Vector3, _s: number) {
    const { p, q } = this,
      one = REST[b].clone().sub(REST[a]),
      two = REST[c].clone().sub(REST[b]),
      [l, m] = [one.length(), two.length()],
      way = to.clone().sub(p[a]),
      far = clamp(way.length(), Math.abs(l - m) + 0.002, (l + m) * 0.997),
      d = way.normalize(),
      // Across the way, toward the pole.
      out = pole.clone().addScaledVector(d, -pole.dot(d)).normalize(),
      along = (l * l - m * m + far * far) / (2 * far),
      high = Math.sqrt(Math.max(0, l * l - along * along)),
      knee = p[a].clone().addScaledVector(d, along).addScaledVector(out, high),
      end = p[a].clone().addScaledVector(d, far),
      normal = d.clone().cross(out).normalize()
    if (normal.dot(side) < 0) normal.negate()
    aim(one, knee.clone().sub(p[a]), normal, q[a])
    p[b].copy(knee)
    aim(two, end.clone().sub(knee), normal, q[b])
    p[c].copy(end)
  }
}
