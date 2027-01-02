import {
  BackSide,
  Box3,
  FogExp2,
  Group,
  Material,
  Mesh,
  Object3D,
  PerspectiveCamera,
  Plane,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  TextureLoader,
  Vector3,
  WebGLRenderer,
  SRGBColorSpace,
} from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { Gunzip } from 'fflate'
import lock from '../world.lock.json'
import { plants, shine } from './bitki.ts'
import { WALLS, fromWalls, space } from './cevre.ts'
import { goods } from './koy-esya.ts'
import { SKY, gleam } from './koy-isik.ts'
import { Walk } from './world.ts'
import { patch } from './nav-patches.ts'
import { Gates, Shutter } from './gates.ts'
import { Ride } from './surus.ts'
import { createCars } from './araba-model.ts'
import { createDog } from './kopek.ts'
import { Mind } from './kopek-akil.ts'
import { Study } from './bilgisayar.ts'
import { createComputer } from './bilgisayar-model.ts'
import { frame, type View } from './ucus.ts'
import { forget, keep, lacks } from './cevrimdisi.ts'

const base = import.meta.env.BASE_URL + 'world/'
type Asset = typeof lock.model
const titles: Record<string, string> = {
  [lock.model.source]: 'Ev modeli',
  [lock.grid.source]: 'Yürüyüş verisi',
  [lock.sky.source]: 'Dağ manzarası',
  [lock.f44.source]: 'BMW modeli',
  [lock.isuzu.source]: 'Isuzu modeli',
  [lock.l200.source]: 'L200 modeli',
  [lock.raptor.source]: 'Raptor modeli',
  [lock.transit.source]: 'Transit modeli',
  [lock.egea.source]: 'Egea modeli',
  [lock.hilux.source]: 'Hilux modeli',
  [lock.dog.source]: 'Köpek modeli',
}
const failed = (message: string) => (cause: unknown) => {
  throw new Error(message, { cause })
}
// Browsers without the native stream, such as Safari 16.3, unpack each piece with fflate.
function gunzip(): ReadableWritablePair<Uint8Array, BufferSource> {
  if (globalThis.DecompressionStream) return new DecompressionStream('gzip')
  let zip: Gunzip
  return new TransformStream<Uint8Array<ArrayBuffer>, Uint8Array>({
    start: (out) => void (zip = new Gunzip((part) => out.enqueue(part))),
    transform: (part) => zip.push(part),
    flush: () => zip.push(new Uint8Array(0), true),
  })
}
// Unpacks while the file arrives, into one buffer of the known size. Unpacking it all
// at the end froze the page for about a second on a slow processor.
export async function unpack(file: Asset, progress?: (v: number) => void) {
  const title = titles[file.source]
  const offline = failed(title + ' indirilemedi. Bağlantını kontrol edip yeniden dene.')
  const url = base + file.packed,
    copy = await lacks(url)
  const damaged = (what: string, cause?: unknown) => {
    void forget(url)
    return new Error(title + what + '. Yeniden dene.', { cause })
  }
  const res = await fetch(url).catch(offline)
  if (!res.ok) throw new Error(title + ' yüklenemedi (HTTP ' + res.status + '). Yeniden dene.')
  if (copy) keep(url, res.clone())
  const rd = res.body!.getReader(),
    bytes = new Uint8Array(file.bytes)
  let n = 0,
    shown = -1,
    lost: unknown
  const next = () =>
    rd.read().catch((e) => {
      lost = e
      throw e
    })
  try {
    const first = await next()
    const packed = new ReadableStream<Uint8Array<ArrayBuffer>>({
      start(c) {
        if (first.value) c.enqueue(first.value)
      },
      async pull(c) {
        const part = await next()
        if (part.done) c.close()
        else c.enqueue(part.value)
      },
      cancel: (e) => rd.cancel(e),
    })
    // A host may decode the archive in transit. No source file starts with the gzip mark.
    const plain = (first.value?.[0] === 31 ? packed.pipeThrough(gunzip()) : packed).getReader()
    for (let part; !(part = await plain.read()).done; ) {
      if (n + part.value.length <= bytes.length) bytes.set(part.value, n)
      n += part.value.length
      // Measured on the unpacked bytes. Vercel compresses in transit and hides the file size.
      const percent = Math.min(84, Math.round((n / bytes.length) * 84))
      if (percent > shown) progress?.((shown = percent))
    }
  } catch (e) {
    if (lost) offline(lost)
    throw damaged(' bozuk indi', e)
  }
  if (n !== file.bytes) throw damaged(' eksik indi')
  const buf = bytes.buffer
  if (globalThis.crypto?.subtle) {
    const sha = await crypto.subtle.digest('SHA-256', buf)
    const value = Array.from(new Uint8Array(sha), (n) => n.toString(16).padStart(2, '0')).join('')
    if (value !== file.sha256) throw damaged(' doğrulanamadı')
  }
  return buf
}

// The source GLB contains exactly coplanar faces, such as the thin terrace slab on
// its base block and timber trim on plaster. Nudge only the backing materials away
// in depth so the finish always wins. Geometry, colours and textures stay as loaded.
export const backing = ['Sıva', 'Avlu yolu']
export function settle(root: Object3D) {
  root.traverse((o) => {
    if (!(o instanceof Mesh)) return
    const material = o.material as Material
    if (!backing.includes(material.name)) return
    material.polygonOffset = true
    material.polygonOffsetFactor = 0
    material.polygonOffsetUnits = 4
  })
}
// Leaves are pictures with holes. Their edges are smoothed like those of everything else.
export const leafy = ['Yaprak', 'Ağaç']
function soften(root: Object3D) {
  root.traverse((o) => {
    if (!(o instanceof Mesh) || !leafy.includes((o.material as Material).name)) return
    const material = o.material as Material
    material.alphaToCoverage = true
    if (material.name === 'Yaprak') material.onBeforeCompile = shine
  })
}
// What stands inside our house and in its garden sheds. From 60 m away it is too small to see
// through the windows, so it is not drawn from there. From 180 m, out in the village, the small
// things in the garden go too.
export const FAR = 6000,
  FARTHER = 18000
export const indoors =
  /^(Mutfak ve|Salon$|Giriş holü|Üst kat \| Koridor|Ortak banyo|Ebeveyn (odası$|giyinme|banyosu)|Çocuk odası|Çatı \| (Sahanlık|Yazılım|Sinema)|bilgisayar-|(Sauna|Sıcak havuz|Ateş çukuru|Çardak) eşyaları)/
export const little =
  /^(Garaj düzeni|Bahçe eşyaları|Bahçe odunları|Mısır|Salatalık|Sıcak havuz$|Ateş çukuru$|Odun kırma|Duvar lambaları|Çatı \| Taşıyıcılar|Üst kat \| Bölmeler|Giriş katı \| Bölmeler|kapi-(wc|garaj|vestiyer|cocuk|ebeveyn|giyinme|ebeveyn-banyo|ortak-banyo|calisma|sinema|dolap|camasir|kurutma|sicak-oda))/
// The shutter winds up in the box over the garage door. What rises past the lower edge of the
// box, 2.06 m above the ground floor, is not drawn.
function roll(root: Object3D) {
  root.traverse((o) => {
    if (!(o instanceof Mesh)) return
    o.material = (o.material as Material).clone()
    o.material.clippingPlanes = [new Plane(new Vector3(0, -1, 0), 2.06)]
  })
}

// How near the camera starts to draw, in metres. Indoors one stands with the nose at a wall. Out on
// the slope nothing is that near.
export const nearest = (x: number, y: number) =>
  fromWalls(x, y) < 300 || space(x, y) < 100 ? 0.022 : 0.25
// One picture cannot tell a coat of plaster from the wall behind it and also show hills 15 km away.
// So the land is drawn first, and then once more all that stands nearer than this. Our house is never
// cut in two: it belongs to the near picture until one stands 60 m from the garden.
const SPLIT = 60
export function depths(x: number, y: number) {
  const off = fromWalls(x, y) / 100,
    [w, h] = [WALLS.x, WALLS.y].map(([a, b], k) => Math.max([x, y][k] - a, b - [x, y][k]) / 100)
  return { ours: off < SPLIT, split: off < SPLIT ? Math.max(SPLIT, Math.hypot(w, h) + 6) : SPLIT }
}
// The village seen from here: beyond this many metres a square of houses shows only walls and roofs.
const CLEAR = 150,
  // From the air one looks at it, and nothing else is drawn whole.
  ALOFT = 700
const TRIANGLES = 3770188
export async function createWorld(canvas: HTMLCanvasElement, progress: (percent: number) => void) {
  if (!canvas.getContext('webgl2', { alpha: false, antialias: true }))
    throw new Error('WebGL 2 açılamadı. Donanım hızlandırmasını ve tarayıcı desteğini kontrol et.')
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false })
  renderer.outputColorSpace = SRGBColorSpace
  const camera = new PerspectiveCamera(61, 1, 0.022, 420)
  camera.rotation.order = 'YXZ'
  const scene = new Scene()
  const [model, grid, sky] = await Promise.all([
    unpack(lock.model, progress),
    unpack(lock.grid),
    new TextureLoader()
      .loadAsync(base + lock.sky.packed)
      .catch(failed(titles[lock.sky.source] + ' yüklenemedi. Bağlantını kontrol edip yeniden dene.')),
  ])
  progress(88)
  const walker = new Walk(patch(new Int16Array(grid))),
    gates = new Gates(),
    ride = new Ride(walker, gates),
    study = new Study(walker)
  walker.stops = (x, y, from) => gates.stops(x, y, from) || ride.stops(x, y, from)
  const house = await new GLTFLoader()
    .parseAsync(model, '')
    .catch(failed('Ev modeli açılamadı. Yeniden dene.'))
  let triangles = 0
  house.scene.traverse((o) => {
    if (o instanceof Mesh)
      triangles += (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3
  })
  if (triangles !== TRIANGLES) throw new Error('Beklenen ev modeli doğrulanamadı.')
  // The GLB animation is retained but the player owns a separate free camera.
  settle(house.scene)
  soften(house.scene)
  gleam(house.scene, sky, Math.min(4, renderer.capabilities.getMaxAnisotropy()))
  scene.add(house.scene)
  const computer = createComputer(
    house.scene,
    study,
    gates,
    camera,
    matchMedia('(pointer:coarse)').matches,
  )
  const inner = house.scene.children.filter((o) => indoors.test(o.userData.name ?? o.name)),
    small = house.scene.children.filter((o) => little.test(o.userData.name ?? o.name))
  // The land and the village leave the house, each is drawn on its own.
  const land = new Group(),
    green = plants(house.scene)
  for (const o of house.scene.children.filter((o) => /^Aktaş \| /.test(o.userData.name ?? o.name)))
    land.add(o)
  const yards = goods(house.scene)
  land.add(green.far, yards.all)
  scene.add(land, green.near)
  const quarters = land.children.flatMap((plain) => {
    const name: string = plain.userData.name ?? ''
    if (!name.endsWith(' uzaktan')) return []
    const whole = land.children.find((o) => o.userData.name === name.slice(0, -8))!
    return [{ plain, whole, box: new Box3().setFromObject(plain) }]
  })
  // The evening haze. Our house is too near for it.
  scene.fog = new FogExp2(0x8a9cc8, 0.00016)
  land.traverse((o) => {
    if (!(o instanceof Mesh) || (o.material as Material).name !== 'Uzak') return
    ;(o.material as Material).onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vPlace;')
        .replace('#include <project_vertex>', 'vPlace=transformed;\n#include <project_vertex>')
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
varying vec3 vPlace;
float grain(vec2 c){return fract(sin(dot(c,vec2(12.9898,78.233)))*43758.5453);}
// Round lit tops with dark gaps between them, from 0 to 1.
float tree(vec2 q){
 vec2 c=floor(q),f=q-c;float near=9.;
 for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){
  vec2 n=vec2(i,j),d=n+vec2(grain(c+n),grain(c+n+41.))-f;
  near=min(near,dot(d,d));
 }
 return 1.-clamp(near*1.5,0.,1.);
}`,
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
 // Woods and clearings, too small for the points of the net.
 vec2 p=vPlace.xz;
 float wood=sin(p.x*.011+2.1*sin(p.y*.0083))*sin(p.y*.0127+1.7*sin(p.x*.0071))+.6*sin(p.x*.041+2.*sin(p.y*.033))*sin(p.y*.037+1.6*sin(p.x*.029));
 float open=smoothstep(.1,.75,wood);
 // Crowns of trees 9 m and 24 m wide, as long as a dot of the screen is smaller than they are.
 float dot1=length(fwidth(p)),
  crowns=(tree(p*.11)-.5)*(1.-smoothstep(2.,9.,dot1))+.8*(tree(p*.041+7.)-.5)*(1.-smoothstep(6.,24.,dot1));
 diffuseColor.rgb*=mix(vec3(.62,.66,.6)*(1.+1.5*crowns),vec3(1.25,1.3,1.)*(1.+.35*crowns),open);`,
        )
        .replace(
          '#include <fog_fragment>',
          `vec3 way=normalize(vPlace-cameraPosition);
 // Blue like the foot of the range on the photo, paler above the sea.
 float a=atan(way.x,-way.z);
 vec3 air=mix(vec3(.34,.5,.77),vec3(.68,.68,.87),smoothstep(.42,.86,-a)*(1.-smoothstep(2.3,2.7,-a)));
 gl_FragColor.rgb=mix(gl_FragColor.rgb,air,1.-exp(-pow(vFogDepth/8500.,1.3)));`,
        )
    }
  })
  const leaves = gates.all.flatMap((gate) =>
    gate.nodes.map((node, i) => {
      const mesh = house.scene.getObjectByName(node)
      if (!mesh) throw new Error('Beklenen ev modeli doğrulanamadı.')
      if (gate instanceof Shutter) roll(mesh)
      return () => gate.pose(mesh, i)
    }),
  )
  renderer.localClippingEnabled = true
  renderer.autoClear = renderer.info.autoReset = false
  const horizon = new Mesh(
    new SphereGeometry(50000, 48, 24),
    new ShaderMaterial({
      side: BackSide,
      depthWrite: false,
      uniforms: { uSky: { value: sky } },
      vertexShader: `varying vec3 direction;
   void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
      fragmentShader: `${SKY}
   varying vec3 direction;
   void main(){gl_FragColor=vec4(sky(normalize(direction)),1.);}`,
    }),
  )
  horizon.renderOrder = -1000
  scene.add(horizon)
  const cars = createCars(renderer, scene, camera, sky, ride),
    mind = new Mind(walker, gates, ride)
  let dog: Awaited<ReturnType<typeof createDog>> | undefined,
    nap = 0,
    shown = false
  // One moment of the dog. Returns whether the picture shows something new of it.
  function roam(dt: number) {
    if (!dog) return false
    mind.update(dt)
    // Asleep it only breathes, and for that a few pictures a second are enough.
    nap += dt
    if (mind.asleep && nap < 0.12) return false
    if (Math.hypot(walker.x - mind.x, walker.y - mind.y) < 4500) dog.pose(nap, mind)
    nap = 0
    const before = shown
    shown = dog.seen(camera)
    return shown || before
  }
  // The place on the desktop of the computer below a point of the canvas, both in their own pixels.
  function touch(x: number, y: number): [number, number] | undefined {
    const { left, top, width, height } = canvas.getBoundingClientRect(),
      { wide, high } = computer.desktop,
      at = study.hit((2 * (x - left)) / width - 1, 1 - (2 * (y - top)) / height, fov, camera.aspect)
    return at && [at[0] * wide, at[1] * high]
  }
  let fov = 61
  function resize() {
    const w = Math.max(1, canvas.clientWidth),
      h = Math.max(1, canvas.clientHeight)
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6, Math.sqrt(1920000 / (w * h))))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    // On a phone held sideways the way out stands beside the screen of the computer.
    study.aside = computer.desktop.touch && w > h ? 128 / w : 0
    fov = Math.min(87, Math.max(56, (2 * Math.atan(1.06 / camera.aspect) * 180) / Math.PI))
  }
  // The village from the air.
  function hover(view: View) {
    const at = ([x, y, z]: View['eye']) => [(x - 470) / 100, z / 100, (y - 425) / 100] as const,
      { aim, rise } = frame(view, camera.aspect)
    camera.position.set(...at(view.eye))
    camera.lookAt(...at(aim))
    camera.fov = (2 * Math.atan(rise) * 180) / Math.PI
    camera.near = 4
    camera.far = 90000
    camera.updateProjectionMatrix()
    house.scene.visible = horizon.visible = true
    green.near.visible = false
    for (const o of [...inner, ...small]) o.visible = false
    for (const { plain, whole, box } of quarters)
      whole.visible = !(plain.visible = box.distanceToPoint(camera.position) > ALOFT)
    yards.follow(camera.position)
    cars.follow(camera.position)
    dog?.follow(camera.position)
    horizon.position.copy(camera.position)
    renderer.info.reset()
    renderer.clear()
    renderer.render(scene, camera)
  }
  function draw() {
    for (const turn of leaves) turn()
    computer.pose()
    camera.fov = fov
    if (ride.inside || study.sitting) {
      const { position, turn } = ride.inside ? ride.view() : study.view(fov, camera.aspect)
      camera.position.copy(position)
      camera.quaternion.copy(turn)
    } else {
      camera.position.set((walker.x - 470) / 100, walker.eye / 100, (walker.y - 425) / 100)
      camera.rotation.set(walker.pitch, -walker.yaw, 0, 'YXZ')
    }
    const near = ride.inside ? (ride.behind ? 0.2 : 0.05) : nearest(walker.x, walker.y),
      { ours, split } = depths(walker.x, walker.y),
      off = fromWalls(walker.x, walker.y),
      show = (from: number, to: number, close: boolean) => {
        camera.near = from
        camera.far = to
        camera.updateProjectionMatrix()
        house.scene.visible = ours === close
        green.near.visible = close
        horizon.visible = !close
        renderer.render(scene, camera)
      }
    for (const o of inner) o.visible = off < FAR
    for (const o of small) o.visible = off < FARTHER
    for (const { plain, whole, box } of quarters)
      whole.visible = !(plain.visible = box.distanceToPoint(camera.position) > CLEAR)
    green.follow(walker.x, walker.y)
    yards.follow(camera.position)
    cars.follow(camera.position)
    dog?.follow(camera.position)
    horizon.position.copy(camera.position)
    renderer.info.reset()
    renderer.clear()
    show(split - 0.4, 90000, false)
    renderer.clearDepth()
    show(near, split, true)
  }
  resize()
  progress(95)
  for (const turn of leaves) turn()
  draw()
  // The dog and the cars come after the house and one by one, so nobody waits for them at the door.
  // `came` is told of each.
  const arrive = async (came: () => void) => {
    const lost: unknown[] = []
    // Without the dog everything else goes on, so this is no reason to tell anybody.
    try {
      const made = await createDog(await unpack(lock.dog))
      made.pose(0, mind)
      scene.add(made.all)
      dog = made
      came()
    } catch (e) {
      console.warn(e)
    }
    for (const car of ride.cars)
      try {
        await cars.add(car, await unpack(lock[car.kind.id]))
        came()
      } catch (e) {
        // The others may still come.
        lost.push(e)
      }
    if (lost.length) throw lost[0]
  }
  return {
    walker,
    gates,
    ride,
    // The computer upstairs: who sits at it, what runs on it, and where a finger meets its screen.
    study,
    computer,
    touch,
    resize,
    draw,
    hover,
    pose: cars.pose,
    // The dog, once it has come.
    roam,
    pet: () => dog && { mind, body: dog.body },
    arrive,
    renderer,
    scene,
    camera,
  }
}
