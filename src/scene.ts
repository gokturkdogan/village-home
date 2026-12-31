import {
  BackSide,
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
import { fromWalls, space } from './cevre.ts'
import { Walk } from './world.ts'
import { patch } from './nav-patches.ts'
import { Gates, Shutter } from './gates.ts'
import { polish } from './parlak.ts'
import { forget, keep, lacks } from './cevrimdisi.ts'

const base = import.meta.env.BASE_URL + 'world/'
type Asset = typeof lock.model
const titles: Record<string, string> = {
  [lock.model.source]: 'Ev modeli',
  [lock.grid.source]: 'Yürüyüş verisi',
  [lock.sky.source]: 'Dağ manzarası',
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
    if (o instanceof Mesh && leafy.includes((o.material as Material).name))
      (o.material as Material).alphaToCoverage = true
  })
}
// What stands inside our house and in its garden sheds. From the far end of the village it is too
// small to see through the windows, so it is not drawn from there.
export const FAR = 6000
export const indoors =
  /^(Mutfak ve|Salon$|Giriş holü|Üst kat \| Koridor|Ortak banyo|Ebeveyn (odası$|giyinme|banyosu)|Çocuk odası|Çatı \| (Sahanlık|Yazılım|Sinema)|(Sauna|Sıcak havuz|Ateş çukuru|Çardak) eşyaları)/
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
// the meadow nothing is that near. A later start there leaves enough depth to keep the finish of the
// house, 2 cm thick, in front of its walls when it is seen from 70 m away.
export const nearest = (x: number, y: number) =>
  fromWalls(x, y) < 300 ? 0.022 : space(x, y) < 300 ? 0.25 : 0.5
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
    gates = new Gates()
  walker.stops = (x, y, from) => gates.stops(x, y, from)
  const house = await new GLTFLoader()
    .parseAsync(model, '')
    .catch(failed('Ev modeli açılamadı. Yeniden dene.'))
  let triangles = 0
  house.scene.traverse((o) => {
    if (o instanceof Mesh)
      triangles += (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3
  })
  if (triangles !== 3134842) throw new Error('Beklenen ev modeli doğrulanamadı.')
  // The GLB animation is retained but the player owns a separate free camera.
  settle(house.scene)
  soften(house.scene)
  scene.add(house.scene)
  const inner = house.scene.children.filter((o) => indoors.test(o.userData.name ?? o.name))
  const leaves = gates.all.flatMap((gate) =>
    gate.nodes.map((node, i) => {
      const mesh = house.scene.getObjectByName(node)
      if (!mesh) throw new Error('Beklenen ev modeli doğrulanamadı.')
      if (gate instanceof Shutter) roll(mesh)
      return () => gate.pose(mesh, i)
    }),
  )
  renderer.localClippingEnabled = true
  const horizon = new Mesh(
    new SphereGeometry(72, 48, 24),
    new ShaderMaterial({
      side: BackSide,
      depthWrite: false,
      uniforms: { uSky: { value: sky } },
      vertexShader: `varying vec3 direction;
   void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
      fragmentShader: `uniform sampler2D uSky;varying vec3 direction;
   void main(){
    vec3 d=normalize(direction);
    float u=1.-abs(fract((atan(d.x,-d.z)*.63661977+.5)*.5)*2.-1.);
    float y=.63-d.y*1.47;
    // A leaf hangs into the left edge of the photo. Start right beside it up there.
    float leaf=.027*(1.-smoothstep(.2,.32,y));
    u=leaf+u*(1.-leaf);
    // Below the photo, mirror it instead of smearing its last row of pixels.
    vec3 c=texture2D(uSky,vec2(u,1.-clamp(y>1.?2.-y:y,0.,1.))).rgb;
    c=mix(c,vec3(.49,.68,.93),clamp(-y,0.,1.));
    c=mix(c,vec3(.22,.34,.19),clamp((y-1.)*2.,0.,1.));
    gl_FragColor=vec4(c,1.);
   }`,
    }),
  )
  horizon.renderOrder = -1000
  scene.add(horizon)
  const mirror = polish(renderer, scene, house.scene)
  function resize() {
    const w = Math.max(1, canvas.clientWidth),
      h = Math.max(1, canvas.clientHeight)
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6, Math.sqrt(1920000 / (w * h))))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.fov = Math.min(87, Math.max(56, (2 * Math.atan(1.06 / camera.aspect) * 180) / Math.PI))
    camera.updateProjectionMatrix()
  }
  function draw() {
    for (const turn of leaves) turn()
    camera.position.set((walker.x - 470) / 100, walker.eye / 100, (walker.y - 425) / 100)
    camera.rotation.set(walker.pitch, -walker.yaw, 0, 'YXZ')
    const near = nearest(walker.x, walker.y)
    if (near !== camera.near) {
      camera.near = near
      camera.updateProjectionMatrix()
    }
    const seen = fromWalls(walker.x, walker.y) < FAR
    for (const o of inner) o.visible = seen
    horizon.position.copy(camera.position)
    renderer.render(scene, camera)
  }
  resize()
  progress(95)
  for (const turn of leaves) turn()
  mirror()
  draw()
  return { walker, gates, resize, draw, renderer, scene, camera }
}
