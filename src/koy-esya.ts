// Cars, the tractors, firewood and beehives of Aktaş köyü. The model holds one of each, src/koy.ts says
// where they stand. They lie on the slope with all wheels, and each car has its own paint.
import {
  BufferGeometry,
  Color,
  Group,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  Object3D,
  Vector3,
} from 'three'
import { land } from './cevre.ts'
import { chance, loose, things, turned, type Thing } from './koy.ts'

// Up to here a car has all its parts, from there on only a few faces, metres.
const WHOLE = 110,
  GONE = 900
const PAINTS: Record<string, number[]> = {
  otomobil: [0xe4e3dc, 0xc9bc9a, 0x7f9bb4, 0x35503f, 0x9a9c9e, 0xe4e3dc, 0x6d4a38],
  'otomobil kırmızı': [0x96201c, 0x7c1a20],
  kamyonet: [0xe2e2de, 0x3f6886, 0x8f9498, 0x6f1d1c],
}
const nameOf = (o: Object3D): string => o.userData.name ?? o.name

// Which model stands for a thing, and in which colour.
export const looks = ({ name, at, paint }: Thing): [sample: string, paint: number] => {
  const [p, q] = chance(Math.round(at[0]), Math.round(at[1]), 17),
    paints = PAINTS[name]
  return [
    name.startsWith('otomobil') ? (p < 0.6 ? 'şahin' : 'toros') : name,
    paint ?? (paints ? paints[Math.floor(q * paints.length)] : 0xffffff),
  ]
}
// The place of a thing on the slope: the plane through its four corners. A car leans with it. Rows of
// hives and wood stand upright, only their foot follows the ground.
export function stand({ name, at, a, half }: Thing) {
  const [u, v] = [half[0] * 0.7, half[1] * 0.6],
    high = (i: number, j: number) => land(...turned(at, a, i * u, j * v)),
    [lb, rb, lf, rf] = [high(-1, -1), high(1, -1), high(-1, 1), high(1, 1)],
    q = (a * Math.PI) / 180,
    side = new Vector3(Math.cos(q), (rb + rf - lb - lf) / (4 * u), Math.sin(q)),
    ahead = new Vector3(-Math.sin(q), (lf + rf - lb - rb) / (4 * v), Math.cos(q)),
    place = new Vector3((at[0] - 470) / 100, (lb + rb + lf + rf) / 400, (at[1] - 425) / 100),
    up = new Vector3(0, 1, 0)
  if (/otomobil|kamyonet|panelvan|traktör/.test(name)) {
    up.crossVectors(ahead, side).normalize()
    // The middle of the body stays above its place, not the ground below it.
    const [x, z] = [up.x * -0.55, up.z * -0.55]
    place.add(new Vector3(x, -(up.x * x + up.z * z) / up.y, z))
    ahead.normalize()
    side.crossVectors(up, ahead)
  }
  return new Matrix4().makeBasis(side, up, ahead).setPosition(place)
}

// Takes the samples out of the model and returns what stands around. `follow` picks how much of it
// is drawn.
export function goods(root: Object3D) {
  const samples = new Map<string, Mesh[]>()
  for (const o of root.children.filter((o) => nameOf(o).startsWith('Eşya | '))) {
    root.remove(o)
    const parts: Mesh[] = []
    o.traverse((m) => {
      if (!(m instanceof Mesh)) return // It was drawn at the origin of the plan.
      ;(m.geometry as BufferGeometry).translate(4.7, 0, 4.25)
      parts.push(m)
    })
    samples.set(nameOf(o).slice(7), parts)
  }
  const coats = new Map<string, MeshBasicMaterial>(),
    painted = (material: MeshBasicMaterial, paint: number) => {
      if (material.name !== 'Köy boyası') return material
      const key = material.uuid + paint
      if (!coats.has(key)) {
        const coat = material.clone()
        coat.color = new Color(paint)
        coat.onBeforeCompile = material.onBeforeCompile
        coat.customProgramCacheKey = material.customProgramCacheKey
        coats.set(key, coat)
      }
      return coats.get(key)!
    }
  const all = new Group(),
    places = things
      .filter(({ name }) => loose(name))
      .map((thing) => {
        const [name, paint] = looks(thing),
          matrix = stand(thing),
          put = (parts: Mesh[] | undefined) => {
            const group = new Group()
            for (const part of parts ?? [])
              group.add(new Mesh(part.geometry, painted(part.material as MeshBasicMaterial, paint)))
            group.matrixAutoUpdate = false
            group.matrix.copy(matrix)
            group.visible = false
            all.add(group)
            return group
          }
        if (!samples.has(name)) throw new Error('Beklenen ev modeli doğrulanamadı.')
        return {
          at: new Vector3().setFromMatrixPosition(matrix),
          whole: put(samples.get(name)),
          plain: put(samples.get(name + ' uzaktan')),
        }
      })
  const follow = (eye: Vector3) => {
    for (const { at, whole, plain } of places) {
      const far = at.distanceTo(eye),
        // What has no simple shape stays whole a little longer.
        most = plain.children.length ? WHOLE : 2 * WHOLE
      whole.visible = far < most
      plain.visible = far >= most && far < GONE
    }
  }
  return { all, follow }
}
