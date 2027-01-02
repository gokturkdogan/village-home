// The chihuahua beside the dog house. Coat, daylight and the shadow on the lawn are in the colours of
// the model already, and it stands where it belongs: scripts/kopek.mjs made it so.
import { Mesh, Object3D, Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

// Up to here it has all its triangles, and from there on it is too small to see, metres.
const WHOLE = 7,
  GONE = 120

export async function createDog(bytes: ArrayBuffer) {
  const { scene: all } = await new GLTFLoader().parseAsync(bytes, ''),
    part = (name: string) => {
      const o = all.children.find((o) => o.userData.name === name || o.name === name)
      if (!(o instanceof Mesh)) throw new Error('Köpek modeli doğrulanamadı.')
      return o
    },
    near = part('Köpek'),
    far = part('Köpek uzaktan')
  // The lawn shows through its shadow.
  part('Köpek gölgesi').material.depthWrite = false
  function follow(eye: Vector3) {
    const away = eye.distanceTo(near.position)
    all.visible = away < GONE
    far.visible = !(near.visible = away < WHOLE)
  }
  return { all: all as Object3D, follow }
}
