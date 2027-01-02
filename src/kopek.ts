// The chihuahua as it is drawn: its skin on the bones of src/kopek-beden.ts, the light of the place it
// is in, and its shadow. Where it goes and why src/kopek-akil.ts knows, the model is made by
// scripts/kopek.mjs.
import {
  CircleGeometry,
  Color,
  Float32BufferAttribute,
  Frustum,
  Group,
  Matrix4,
  Mesh,
  SkinnedMesh,
  Sphere,
  Vector3,
  type Camera,
  type Material,
  type Object3D,
} from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { Body } from './kopek-beden.ts'
import type { Mind } from './kopek-akil.ts'
import { BONES } from './kopek-kemik.ts'
import { exp } from './world.ts'

// Up to here it has all its triangles, and from there on it is too small to see, metres.
const WHOLE = 7,
  GONE = 120
// The light of a place: from above, from the ground and from the low sun of the whole scene.
const LIGHT = {
  dışarı: { sky: [0.95, 0.98, 1.04], ground: [0.44, 0.44, 0.38], sun: [0.34, 0.29, 0.22] },
  içeri: { sky: [0.92, 0.82, 0.69], ground: [0.5, 0.42, 0.33], sun: [0.1, 0.08, 0.05] },
  // The cinema is dark but for its violet lamps.
  sinema: { sky: [0.4, 0.31, 0.5], ground: [0.26, 0.18, 0.38], sun: [0.02, 0.01, 0.03] },
} as const
// What src/kopek-akil.ts tells of the dog. Plan centimetres.
type Dog = Pick<Mind, 'x' | 'y' | 'z' | 'yaw' | 'vx' | 'vy' | 'turn' | 'wish' | 'place' | 'ground'>

const VERTEX = `varying vec3 vFacing;
varying float vHigh;
#include <common>`
const FRAGMENT = `varying vec3 vFacing;
varying float vHigh;
uniform vec3 uSky;
uniform vec3 uGround;
uniform vec3 uSun;
#include <common>`
// The fourth colour of a point is how much it sees past the body. Near the ground it sees less.
const LIT = `#include <color_fragment>
{
 vec3 n=normalize(vFacing);
 float open=vColor.a*mix(.62+.38*clamp(n.y+.4,0.,1.),1.,smoothstep(0.,.07,vHigh));
 vec3 light=mix(uGround,uSky,.5+.5*n.y)*open+.15*(1.-open);
 light+=uSun*max(0.,(dot(n,vec3(-.8,.24,.56))+.2)/1.2)*smoothstep(.3,.85,vColor.a);
 diffuseColor=vec4(diffuseColor.rgb*light,1.);
}`

export async function createDog(bytes: ArrayBuffer) {
  const { scene } = await new GLTFLoader().parseAsync(bytes, ''),
    part = (name: string) => {
      const o = scene.children.find((o) => o.userData.name === name || o.name === name)
      if (!(o instanceof Mesh)) throw new Error('Köpek modeli doğrulanamadı.')
      return o
    },
    near = part('Köpek'),
    far = part('Köpek uzaktan'),
    shadow = part('Köpek gölgesi'),
    bones: Object3D[] = (near as SkinnedMesh).skeleton?.bones ?? []
  if (bones.length !== BONES.length || !(far instanceof SkinnedMesh))
    throw new Error('Köpek modeli doğrulanamadı.')
  const all = new Group(),
    body = new Body(bones),
    uniforms = {
      uSky: { value: new Color(...LIGHT.dışarı.sky) },
      uGround: { value: new Color(...LIGHT.dışarı.ground) },
      uSun: { value: new Color(...LIGHT.dışarı.sun) },
      uFloor: { value: 0 },
    },
    dark = shadow.material as Material
  all.add(...scene.children)
  all.rotation.order = 'YXZ'
  shadow.geometry.computeBoundingSphere()
  // The ground shows through its shadow.
  dark.depthWrite = false
  dark.transparent = true
  dark.polygonOffset = true
  dark.polygonOffsetFactor = dark.polygonOffsetUnits = -2
  const coat = near.material as Material
  coat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', VERTEX + '\nuniform float uFloor;')
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
 vFacing=mat3(modelMatrix)*objectNormal;
 vHigh=(modelMatrix*vec4(transformed,1.)).y-uFloor;`,
      )
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', FRAGMENT)
      .replace('#include <color_fragment>', LIT)
  }
  far.material = coat
  coat.transparent = false
  // Each paw has a small shadow of its own, which is lost as soon as it leaves the ground.
  const spot = new CircleGeometry(0.03, 14).rotateX(-Math.PI / 2)
  spot.setAttribute(
    'color',
    new Float32BufferAttribute(
      Array.from({ length: spot.attributes.position.count }, (_, k) => [0, 0, 0, k ? 0 : 0.5]).flat(),
      4,
    ),
  )
  const spots = body.paws.map(() => new Mesh(spot, dark))
  all.add(...spots)
  // Around the dog in every posture. Three.js would measure the skin of the first one.
  const round = new Sphere(new Vector3(0, 0.18, 0), 0.5)
  for (const mesh of [near, far]) (mesh as SkinnedMesh).boundingSphere = round
  const frustum = new Frustum(),
    view = new Matrix4(),
    ball = new Sphere(new Vector3(), 0.5)

  function follow(eye: Vector3) {
    const away = eye.distanceTo(all.position)
    all.visible = away < GONE
    far.visible = !(near.visible = away < WHOLE)
  }
  // Whether the dog is in the picture, so a hidden one asks for none.
  function seen(camera: Camera) {
    ball.center.copy(all.position)
    return (
      camera.position.distanceTo(all.position) < 45 &&
      frustum
        .setFromProjectionMatrix(
          view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
        )
        .intersectsSphere(ball)
    )
  }
  function pose(dt: number, dog: Dog) {
    const x = (dog.x - 470) / 100,
      z = (dog.y - 425) / 100
    // Nobody has seen it for a while, or it has just come.
    if (!dt || Math.hypot(x - all.position.x, z - all.position.z) > 1)
      body.place(x, dog.z / 100, z, dog.yaw)
    body.update(
      dt,
      { x, z, yaw: dog.yaw, vx: dog.vx / 100, vz: dog.vy / 100, turn: dog.turn },
      dog.wish,
      (a, b) => dog.ground(a * 100 + 470, b * 100 + 425) / 100,
    )
    all.position.set(x, body.lift, z)
    all.rotation.y = -dog.yaw
    uniforms.uFloor.value = body.lift
    const light = LIGHT[dog.place],
      k = dt ? exp(3, dt) : 1
    uniforms.uSky.value.lerp(new Color(...light.sky), k)
    uniforms.uGround.value.lerp(new Color(...light.ground), k)
    uniforms.uSun.value.lerp(new Color(...light.sun), k)
    // Wider and darker the lower it lies, gone when it jumps.
    const high = Math.max(0, dog.wish.hop),
      low = Math.min(1, Math.max(0, -(body.bones[0].position.y - 0.19) / 0.11))
    shadow.rotation.set(body.slope, 0, 0)
    shadow.scale.setScalar(0.46 * (1 - 0.12 * low + high))
    dark.opacity = Math.max(0, 1 + 0.5 * low - 4 * high)
    spots.forEach((spot, k) => {
      const { x, z, high } = body.hand(k)
      spot.position.set(x, body.paws[k].ground - body.lift + 0.003, z)
      spot.scale.setScalar(Math.max(0.01, 1 - high / 0.06))
    })
  }
  return { all, body, follow, seen, pose }
}
