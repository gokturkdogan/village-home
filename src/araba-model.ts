// The looks of the cars. Their models are the ones the user gave, made ready by scripts/araba.mjs,
// scripts/kamyonet.mjs, scripts/l200.mjs, scripts/raptor.mjs, scripts/transit.mjs, scripts/egea.mjs and
// scripts/hilux.mjs.
// Unlike the house nothing is baked into them, for they drive about in the evening sun: they mirror the
// room of the garage and the sky outside. Their dials show what they really do.
import {
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  Camera,
  CanvasTexture,
  DataTexture,
  DirectionalLight,
  DoubleSide,
  BackSide,
  Group,
  LinearFilter,
  Material,
  MathUtils,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  Object3D,
  PMREMGenerator,
  PlaneGeometry,
  Quaternion,
  Scene,
  ShaderChunk,
  ShaderMaterial,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  Texture,
  Vector3,
  WebGLRenderer,
} from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { parked, slid, type Car } from './araba.ts'
import type { Kind } from './araclar.ts'
import { screens } from './araba-ekran.ts'
import { dials } from './kamyonet-ekran.ts'
import { signs } from './l200-yazi.ts'
import { transit } from './koy.ts'
import { SKY } from './koy-isik.ts'
import type { Ride } from './surus.ts'

// Metres in the scene. Inner faces of the garage, the three light lines in its ceiling, and the
// ends and the height of these.
export const ROOM = [
    [-11.67, -0.44, -2.5],
    [-5.78, 2.84, 5.13],
  ] as const,
  LINES = [-10.82, -8.22, -6.82] as const,
  RUN = [-2.09, 4.59] as const,
  BEAM = 2.61
// From here on a far simpler car stands in, metres. A pickup shows every screw only to somebody beside
// it, a few steps away its lighter self looks the same.
const CLEAR = 34,
  BESIDE = 7
// What differs between the cars. Places are metres from the middle between the axles: `aside`, `up`
// and `ahead`.
type Glow = [colour: number, size: number, ahead: number, up: number, aside: number]
type Lamp = [material: string, colour: readonly number[], most: number]
type Look = {
  root: string
  dials: string
  glass: string[]
  // The cabin, where roof and doors keep the light out: half its width, floor, front and back, then
  // its roof, highest at `mid`, flat as far as `flat` and bent down from there.
  cabin: [half: number, floor: number, front: number, back: number]
  roof: [top: number, mid: number, flat: number, bend: number]
  // Heights between which it gets lighter, and where its sides begin to lean in.
  rise: [dark: number, light: number, belt: number, lean: number]
  under: [low: number, high: number, inner: number, outer: number]
  brake: Lamp
  third?: Lamp // a brake lamp of its own, high on the tail
  backing?: Lamp
  low: Lamp[]
  tail: Lamp[]
  beams: Glow
  stops: Glow
  back: Glow
  // Where the gear lever leans, ahead and aside in radians, and how far the lever of the parking brake
  // is turned while it holds and while it does not.
  gate?: (car: Car) => readonly [ahead: number, aside: number]
  pull?: readonly [held: number, free: number]
  // Needles that are parts of the model: how far they turn at the end of their dial, and where they stand.
  sweep?: number
  needles?: Record<string, (car: Car) => number>
}
const RED = [1, 0.004, 0.009],
  // The gate of the L200, and that of the Hilux from the reverse gear at its left to the sixth.
  GATE = { P: [0.199, 0.015], R: [0.07, 0.035], D: [-0.17, -0.025] } as const,
  HAND = [
    [0.11, -0.17],
    [0.11, -0.085],
    [-0.11, -0.085],
    [0.11, 0],
    [-0.11, 0],
    [0.11, 0.085],
    [-0.11, 0.085],
  ] as const,
  LOOKS: Record<Kind['id'], Look> = {
    f44: {
      root: 'F44',
      dials: 'Cockpit',
      glass: ['Glass'],
      cabin: [0.77, 0.2, 1.3, -1.75],
      roof: [1.335, -0.32, 0.45, 0.34],
      rise: [0.3, 1.05, 1, 0],
      under: [0.12, 0.3, 0.72, 0.95],
      // One lamp for both. Its reverse light has no glass of its own, only its glow shows it.
      brake: ['Tail lamp', [1, 0.0021, 0.0048], 6.5],
      low: [
        ['Low beam', [1, 0.96, 0.9], 9],
        ['Daylight', [0.72, 0.85, 1], 3],
      ],
      tail: [['Tail lamp', RED, 1]],
      beams: [0xfff1da, 0.44, 1.99, 0.7, 0.66],
      stops: [0xff1408, 0.6, -2.15, 0.875, 0.62],
      back: [0xe8f0ff, 0.3, -2.25, 0.84, 0.46],
    },
    isuzu: {
      root: 'Full',
      dials: '58 •',
      glass: ['Solar glazing', 'Windscreen'],
      cabin: [0.765, 0.33, 1.05, -0.21],
      roof: [1.535, 0.05, 0.3, 1.07],
      rise: [0.42, 1.15, 0.95, 0.34],
      under: [0.3, 0.6, 0.62, 0.85],
      brake: ['37 •', [1, 0.0021, 0.0048], 6],
      // The same lamps stand in its front bumper too, so only their glow shows it going back.
      low: [['51 •', [1, 0.83, 0.56], 6]],
      tail: [['37 •', RED, 1]],
      beams: [0xffdfae, 0.5, 2.13, 0.745, 0.6],
      stops: [0xff1408, 0.5, -2.69, 0.615, 0.77],
      back: [0xffe9c8, 0.34, -2.69, 0.615, 0.57],
    },
    l200: {
      root: 'Full',
      dials: 'Gauges',
      glass: ['Glass', 'Windscreen'],
      cabin: [0.8, 0.58, 1.15, -1.17],
      roof: [1.765, -0.3, 0.5, 0.57],
      rise: [0.62, 1.3, 1.2, 0.316],
      under: [0.3, 0.55, 0.68, 0.9],
      brake: ['Brake lamp', [1, 0.0021, 0.0048], 3.5],
      backing: ['Reverse lamp', [0.91, 0.958, 1], 5],
      low: [
        ['Head lamp', [1, 0.96, 0.9], 9],
        ['Day lamp', [0.86, 0.93, 1], 4],
      ],
      tail: [['Tail lamp', RED, 2.4]],
      beams: [0xfff1da, 0.46, 2.08, 1.06, 0.72],
      stops: [0xff1408, 0.6, -2.84, 1.17, 0.77],
      back: [0xe8f0ff, 0.3, -2.84, 1.005, 0.8],
      gate: ({ parked, reverse }) => GATE[parked ? 'P' : reverse ? 'R' : 'D'],
      pull: [-0.3, 0],
    },
    raptor: {
      root: 'Full',
      dials: 'Gauges',
      glass: ['Glass', 'Windscreen'],
      cabin: [0.82, 0.62, 1.4, -1.15],
      roof: [1.985, -0.35, 0.9, 0.8],
      rise: [0.75, 1.6, 1.4, 0.25],
      under: [0.4, 0.7, 0.8, 1.05],
      brake: ['Brake lamp', [1, 0.0021, 0.0048], 3.5],
      backing: ['Reverse lamp', [0.91, 0.958, 1], 9],
      low: [
        ['Head lamp', [1, 0.96, 0.9], 7],
        ['Front lamp', [1, 0.96, 0.9], 0.9],
      ],
      tail: [['Tail lamp', RED, 1.1]],
      beams: [0xfff1da, 0.56, 2.56, 1.09, 0.76],
      stops: [0xff1408, 0.66, -3.06, 1.12, 0.88],
      back: [0xe8f0ff, 0.3, -3.08, 1.05, 0.86],
    },
    transit: {
      root: 'Full',
      dials: 'Gauges',
      glass: ['Glass', 'Windscreen'],
      cabin: [0.9, 0.55, 1.95, -2.62],
      roof: [2.44, -0.9, 1.15, 0.27],
      rise: [0.65, 1.7, 1.45, 0.11],
      under: [0.32, 0.6, 0.76, 0.98],
      // One lens for the tail and the brake lamps, as on the real one.
      brake: ['Tail lamp', [1, 0.0021, 0.0048], 5],
      third: ['Stop lamp', [1, 0.0021, 0.0048], 6],
      backing: ['Reverse lamp', [0.91, 0.958, 1], 7],
      low: [
        ['Head lamp', [1, 0.96, 0.9], 9],
        ['Day lamp', [0.86, 0.93, 1], 2.6],
        ['Fog lamp', [1, 0.96, 0.9], 6],
      ],
      tail: [['Tail lamp', RED, 1.2]],
      beams: [0xfff1da, 0.5, 2.42, 1.07, 0.745],
      stops: [0xff1408, 0.62, -2.72, 1.22, 0.93],
      back: [0xe8f0ff, 0.28, -2.7, 1, 0.88],
    },
    egea: {
      root: 'Full',
      dials: 'Gauges',
      glass: ['Glass', 'Windscreen'],
      cabin: [0.8, 0.2, 0.95, -1.9],
      roof: [1.43, -0.45, 0.62, 0.62],
      rise: [0.3, 1.05, 0.98, 0.42],
      under: [0.14, 0.3, 0.72, 0.93],
      brake: ['Tail lamp', [1, 0.0021, 0.0048], 2.2],
      third: ['Stop lamp', [1, 0.0021, 0.0048], 6],
      backing: ['Reverse lamp', [0.91, 0.958, 1], 5],
      low: [
        ['Head lamp', [1, 0.96, 0.9], 9],
        ['Day lamp', [0.86, 0.93, 1], 3],
        ['Fog lamp', [1, 0.96, 0.9], 5],
      ],
      tail: [['Tail lamp', RED, 1.1]],
      beams: [0xfff1da, 0.46, 2.02, 0.69, 0.68],
      stops: [0xff1408, 0.6, -2.2, 0.86, 0.72],
      back: [0xe8f0ff, 0.28, -2.2, 0.89, 0.62],
    },
    hilux: {
      root: 'Full',
      dials: 'Gauges',
      glass: ['Glass', 'Windscreen'],
      cabin: [0.8, 0.56, 1.15, -1.04],
      roof: [1.765, -0.3, 0.55, 0.69],
      rise: [0.6, 1.3, 1.18, 0.37],
      under: [0.3, 0.55, 0.68, 0.9],
      // The red bows of its tail lamps shine brighter when it brakes.
      brake: ['Tail lamp', [1, 0.0021, 0.0048], 4],
      third: ['Stop lamp', [1, 0.0021, 0.0048], 7],
      backing: ['Reverse lamp', [0.91, 0.958, 1], 5],
      low: [
        ['Head lamp', [1, 0.96, 0.9], 9],
        ['Day lamp', [0.86, 0.93, 1], 4],
        ['Fog lamp', [1, 0.96, 0.9], 5],
      ],
      tail: [['Tail lamp', RED, 1.3]],
      beams: [0xfff1da, 0.46, 2.3, 1.045, 0.63],
      stops: [0xff1408, 0.6, -2.74, 1, 0.8],
      back: [0xe8f0ff, 0.3, -2.74, 1.13, 0.74],
      // Through the middle from one gear to the next, and there while nobody drives.
      gate: ({ parked, reverse, gear, shifting, kind }) =>
        parked || shifting > kind.shift * 0.5 ? [0, 0] : HAND[reverse ? 0 : gear],
      // The file shows it pulled.
      pull: [0, 0.26],
      // From nothing at the lower left over the top to the right: 6000 revs, 200 km/h.
      sweep: (211 * Math.PI) / 180,
      needles: {
        Needle_Rpm: ({ parked, rpm }) => (parked ? 0 : rpm / 6000),
        Needle_Speed: ({ speed }) => (speed * 3.6) / 200,
      },
    },
  }
const PROBE = [(ROOM[0][0] + ROOM[1][0]) / 2, 0.9, (ROOM[0][2] + ROOM[1][2]) / 2] as const
const vec = (v: readonly number[]) => `vec3(${v.map((n) => n.toFixed(3)).join()})`

// What every material of the car learns: how much of a point is still in the garage, and whether it
// lies in the cabin, where roof and doors keep the light out.
const VERTEX = `varying vec3 vPlace;`,
  FRAGMENT = `varying vec3 vPlace;
uniform sampler2D uRoom;uniform mat4 uInto;uniform vec4 uCabin,uRoof,uRise,uUnder;
float inRoom,dim,sunlit;
void places(){
 inRoom=smoothstep(-12.,-11.8,vPlace.x)*(1.-smoothstep(-5.6,-5.4,vPlace.x))*smoothstep(-2.9,-2.6,vPlace.z)*(1.-smoothstep(4.3,6.1,vPlace.z));
 vec3 p=(uInto*vec4(vPlace,1.)).xyz;
 float back=max(0.,abs(p.z-uRoof.y)-uRoof.z),roof=uRoof.x-uRoof.w*back*back;
 float wide=uCabin.x-uRise.w*max(0.,p.y-uRise.z)-abs(p.x);
 float cabin=smoothstep(-.01,.1,min(min(wide,roof-p.y),min(p.y-uCabin.y,min(uCabin.z-p.z,p.z-uCabin.w))));
 float below=(1.-smoothstep(uUnder.x,uUnder.y,p.y))*(1.-smoothstep(uUnder.z,uUnder.w,abs(p.x)));
 dim=mix(1.,mix(.2,.5,smoothstep(uRise.x,uRise.y,p.y)),cabin)*mix(1.,.3,below);
 sunlit=(1.-inRoom)*mix(1.,.05,cabin)*(1.-below);
}`,
  BOTH = `vec4 both(sampler2D outside,vec3 way,float rough){
 vec3 d=normalize(way);
 // In the room every ray ends on the wall it really meets.
 vec3 far=max((${vec(ROOM[0])}-vPlace)/d,(${vec(ROOM[1])}-vPlace)/d);
 vec3 hit=vPlace+d*max(0.,min(far.x,min(far.y,far.z)))-${vec(PROBE)};
 vec4 c=inRoom<1.?textureCubeUV(outside,d,rough):vec4(0.);
 if(inRoom>0.)c=mix(c,textureCubeUV(uRoom,hit,rough)*1.55,inRoom);
 return vec4(c.rgb*dim,1.);
}
`,
  // Bright spots keep their colour and fade softly into white, the rest stays as it is.
  SOFT = `{
 vec3 c=gl_FragColor.rgb;float peak=max(c.r,max(c.g,c.b));
 if(peak>.72){float d=.28,now=1.-d*d/(peak+d-.72);c*=now/peak;c=mix(c,vec3(now),1.-1./(.15*(peak-now)+1.));}
 gl_FragColor.rgb=c;
}`
type Shared = { uRoom: { value: Texture }; uInto: { value: Matrix4 } } & {
  [name in 'uCabin' | 'uRoof' | 'uRise' | 'uUnder']: { value: number[] }
}
const lit = (shared: Shared) => (shader: Parameters<MeshPhysicalMaterial['onBeforeCompile']>[0]) => {
  Object.assign(shader.uniforms, shared)
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\n' + VERTEX)
    .replace(
      '#include <project_vertex>',
      '#include <project_vertex>\nvPlace=(modelMatrix*vec4(transformed,1.)).xyz;',
    )
  const swap = (chunk: string, from: string, to: string) => {
    if (!chunk.includes(from)) throw new Error('Arabanın gölgelendiricisi kurulamadı.')
    return chunk.replaceAll(from, to)
  }
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', '#include <common>\n' + FRAGMENT)
    .replace(
      '#include <envmap_physical_pars_fragment>',
      BOTH + swap(ShaderChunk.envmap_physical_pars_fragment, 'textureCubeUV( envMap,', 'both( envMap,'),
    )
    .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nplaces();')
    .replace(
      '#include <lights_fragment_begin>',
      swap(
        ShaderChunk.lights_fragment_begin,
        'getDirectionalLightInfo( directionalLight, directLight );',
        'getDirectionalLightInfo( directionalLight, directLight );directLight.color*=sunlit;',
      ),
    )
    .replace('#include <tonemapping_fragment>', SOFT)
}

// Two pictures of the surroundings: the garage as it is, with lamps far brighter than a wall, and the
// evening sky above dark land.
function surroundings(renderer: WebGLRenderer, scene: Scene, sky: Texture) {
  const maker = new PMREMGenerator(renderer),
    lamp = new MeshBasicMaterial({ toneMapped: false, fog: false })
  lamp.color.setRGB(13, 12.9, 12.4)
  const lamps = LINES.map((x) => {
    const tube = new Mesh(new BoxGeometry(0.06, 0.01, RUN[1] - RUN[0]), lamp)
    tube.position.set(x, BEAM - 0.01, (RUN[0] + RUN[1]) / 2)
    scene.add(tube)
    return tube
  })
  const fog = scene.fog
  scene.fog = null
  const room = maker.fromScene(scene, 0, 0.05, 40, { size: 256, position: new Vector3(...PROBE) })
  scene.fog = fog
  for (const tube of lamps) {
    scene.remove(tube)
    tube.geometry.dispose()
  }
  const open = new Scene()
  open.add(
    new Mesh(
      new SphereGeometry(20, 48, 32),
      new ShaderMaterial({
        side: BackSide,
        uniforms: { uSky: { value: sky } },
        vertexShader:
          'varying vec3 way;void main(){way=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: `${SKY}
varying vec3 way;
void main(){
 vec3 d=normalize(way);
 vec3 c=pow(sky(d),vec3(2.2));
 // A camera set to this light shows the sky paler than the photo does.
 c=mix(vec3(dot(c,vec3(.3,.5,.2))),c,.42)*1.5*smoothstep(-.09,.05,d.y)+vec3(.1,.1,.075)*smoothstep(.05,-.09,d.y);
 // The low sun behind thin haze.
 c+=vec3(1.,.72,.42)*(6.*pow(max(0.,dot(d,normalize(vec3(-.8,.24,.56)))),220.)+.35*pow(max(0.,dot(d,normalize(vec3(-.8,.24,.56)))),12.));
 gl_FragColor=vec4(c,1.);
}`,
      }),
    ),
  )
  const outside = maker.fromScene(open, 0, 0.1, 100, { size: 256 })
  maker.dispose()
  return [room.texture, outside.texture]
}

// The dark patch below a car, laid on the ground. It reaches farther than the body on all sides.
const ACROSS = 6,
  ALONG = 12
function shade({ side, half }: Kind['box']) {
  const [w, h] = [48, 96],
    data = new Uint8Array(w * h * 4)
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const [x, z] = [
          (((i + 0.5) / w) * 2 - 1) * (side + 0.65),
          (((j + 0.5) / h) * 2 - 1) * (half + 0.71),
        ],
        out = Math.hypot(
          Math.max(Math.abs(x) - side + 0.28, 0),
          Math.max(Math.abs(z) - half + 0.29, 0),
        ),
        k = Math.max(0, 1 - out / 0.85)
      data[(i + j * w) * 4 + 3] = 205 * k * k * (3 - 2 * k)
    }
  const map = new DataTexture(data, w, h)
  map.magFilter = map.minFilter = LinearFilter
  map.needsUpdate = true
  const mesh = new Mesh(
    new PlaneGeometry(1, 1, ACROSS, ALONG),
    new MeshBasicMaterial({
      map,
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -8,
    }),
  )
  mesh.frustumCulled = false
  mesh.renderOrder = -1
  return mesh
}

// A soft glow before the lamps that are lit.
function halo() {
  const map = new DataTexture(
    Uint8Array.from({ length: 64 * 64 * 4 }, (_, n) => {
      const k = Math.floor(n / 4),
        r = Math.hypot((k % 64) - 31.5, Math.floor(k / 64) - 31.5) / 32
      return n % 4 === 3 ? 255 * Math.max(0, 1 - r) ** 2.4 : 255
    }),
    64,
    64,
  )
  map.magFilter = map.minFilter = LinearFilter
  map.needsUpdate = true
  return map
}

const at = (x: number, y: number) => [(x - 470) / 100, (y - 425) / 100]
type Light = { room: Texture; outside: Texture; halo: Texture }
// The same car once more. Both share their shapes, each has its own paint, lamps and glass.
function again(model: Group) {
  const own = new Map<Material, Material>(),
    copy = model.clone()
  copy.traverse((o) => {
    if (!(o instanceof Mesh)) return
    if (!own.has(o.material)) own.set(o.material, o.material.clone())
    o.material = own.get(o.material)
  })
  return copy
}
// The leather at the foot of a lever: below `low` it stays, above `high` it goes with the lever. Heights are
// metres from where the lever turns.
function skirt(model: Object3D, name: string, lever: Object3D, [low, high]: readonly [number, number]) {
  const node = model.getObjectByName(name),
    skins: { rest: Vector3[]; back: Matrix4; at: BufferAttribute }[] = [],
    last = new Quaternion(),
    v = new Vector3()
  node?.traverse((o) => {
    if (!(o instanceof Mesh)) return
    const into = new Matrix4()
    for (let up: Object3D = o; up !== node; up = up.parent!) {
      up.updateMatrix()
      into.premultiply(up.matrix)
    }
    const given = o.geometry.attributes.position,
      rest = Array.from({ length: given.count }, (_, k) =>
        new Vector3().fromBufferAttribute(given, k).applyMatrix4(into),
      ),
      at = new BufferAttribute(new Float32Array(given.count * 3), 3)
    // The file keeps its points in small numbers, too coarse to move them a little.
    for (let k = 0; k < given.count; k++) at.setXYZ(k, given.getX(k), given.getY(k), given.getZ(k))
    o.geometry.setAttribute('position', at)
    skins.push({ rest, back: into.invert(), at })
  })
  return () => {
    if (last.angleTo(lever.quaternion) < 1e-4) return
    last.copy(lever.quaternion)
    for (const { rest, back, at } of skins) {
      rest.forEach((p, k) => {
        const t = MathUtils.smoothstep(p.y, low, high)
        v.copy(p)
          .applyQuaternion(last)
          .lerp(p, 1 - t)
          .applyMatrix4(back)
        at.setXYZ(k, v.x, v.y, v.z)
      })
      at.needsUpdate = true
    }
  }
}
// One with a `paint` of its own stands in the village. Nobody gets in, so its dials stay dark.
function createCar(car: Car, model: Group, light: Light, paint?: number) {
  const { kind } = car,
    look = LOOKS[kind.id],
    find = (name: string) => {
      const o = model.getObjectByName(name)
      if (!o) throw new Error(kind.name + ' modeli doğrulanamadı.')
      return o
    },
    root = find(look.root) as Group,
    far = find('Far'),
    mid = model.getObjectByName('Mid'),
    body = new Group(),
    doors = kind.doors.map(({ node }) => find(node)),
    rim = find('Steering_Wheel'),
    tilt = rim.quaternion.clone(),
    steered = [find('Steer_FL'), find('Steer_FR')],
    wheels = ['FL', 'FR', 'RL', 'RR'].map((k) => find('Wheel_' + k)),
    calipers = root.children.filter((o) => /^(Caliper|Brake)_R/.test(o.name)),
    // The lighter cars hang a little behind the middle between the axles.
    plain = [far, ...(mid ? [mid] : [])].map((o) => [o, o.position.z] as const)
  // Everything above the wheels shares their rest height.
  body.add(...root.children.filter((o) => !/^(Steer|Wheel|Caliper|Brake)_/.test(o.name)))
  root.add(body)
  const shared: Shared = {
      uRoom: { value: light.room },
      uInto: { value: new Matrix4() },
      uCabin: { value: look.cabin },
      uRoof: { value: look.roof },
      uRise: { value: look.rise },
      uUnder: { value: look.under },
    },
    materials = new Map<string, MeshPhysicalMaterial>()
  model.traverse((o) => {
    if (!(o instanceof Mesh)) return
    const m = o.material as MeshPhysicalMaterial
    if (materials.has(m.name)) return
    materials.set(m.name, m)
    m.envMap = light.outside
    m.onBeforeCompile = lit(shared)
    m.customProgramCacheKey = () => 'araba'
    m.forceSinglePass = true
  })
  const named = (part: string) => {
      const m = [...materials.values()].find((m) => m.name.includes(part))
      if (!m) throw new Error(kind.name + ' modeli doğrulanamadı.')
      return m
    },
    glass = look.glass.map(named),
    clear = glass.map((m) => m.opacity)
  // Lamps. What they show at rest is kept to come back to. Some share one lens: the last one wins.
  const lamp = ([part, colour, most]: Lamp) => {
      const m = named(part),
        rest = [m.emissive.clone(), m.emissiveIntensity] as const
      return (on: boolean) => {
        if (on) m.emissive.setRGB(colour[0], colour[1], colour[2])
        else m.emissive.copy(rest[0])
        m.emissiveIntensity = on ? most : rest[1]
      }
    },
    lamps = [...look.low, ...look.tail].map(lamp),
    brake = lamp(look.brake),
    both = look.tail.some(([part]) => part === look.brake[0]),
    third = look.third && lamp(look.third),
    backing = look.backing && lamp(look.backing)
  const cockpit = named(look.dials),
    // The L200, the Transit, the Egea and the Hilux came without a picture of their dials.
    picture = cockpit.map?.image as CanvasImageSource,
    show =
      paint !== undefined ? undefined : kind.id === 'f44' ? screens(picture) : dials[kind.id](picture)
  let drawn: CanvasTexture | undefined
  function refresh() {
    if (!show) return
    show.draw(car)
    if (!drawn) {
      drawn = new CanvasTexture(show.canvas)
      drawn.colorSpace = SRGBColorSpace
      drawn.flipY = false
      drawn.generateMipmaps = false
      drawn.minFilter = LinearFilter
      drawn.anisotropy = 4
      cockpit.map = cockpit.emissiveMap = drawn
    }
    drawn.needsUpdate = true
  }
  // Its shader has to know from the start that there will be one.
  if (!cockpit.map) refresh()
  if (paint !== undefined) {
    cockpit.emissiveIntensity = 0
    const coat = named('Paint')
    coat.color.set(paint)
    coat.metalness = 0
    coat.roughness = 0.3
  }
  // The signs on the keys never change, so they are drawn once and may be seen smaller than they are.
  const keys = materials.get('Labels')
  if (keys) {
    const sheet = new CanvasTexture(signs())
    sheet.colorSpace = SRGBColorSpace
    sheet.flipY = false
    sheet.anisotropy = 8
    keys.map = keys.emissiveMap = sheet
  }
  const lever = model.getObjectByName('Shifter'),
    handbrake = model.getObjectByName('Handbrake'),
    boots = [
      ...(lever ? [skirt(model, 'Shifter_Boot', lever, [0.02, 0.14])] : []),
      ...(handbrake ? [skirt(model, 'Handbrake_Boot', handbrake, [-0.05, 0.02])] : []),
    ],
    needles = Object.entries(look.needles ?? {}).map(([name, value]) => {
      const o = find(name)
      return { o, tilt: o.quaternion.clone(), value }
    }),
    // Lamps among the dials that are there or not.
    [held, lights] = ['Sign_Park', 'Sign_Lights'].map((name) => model.getObjectByName(name))
  const shadow = shade(kind.box),
    // That of the BMW lies right in the middle.
    { side: wide, half, middle } = kind.id === 'f44' ? { ...kind.box, middle: 0 } : kind.box
  root.rotation.order = body.rotation.order = 'YXZ'
  const all = new Group()
  // The road below the far car needs no patch, it is smaller than a few dots there.
  all.add(root, far, shadow)
  if (mid) all.add(mid)
  const glow = ([colour, size, ahead, up, aside]: Glow) =>
      [aside, -aside].map((side) => {
        const light = new Sprite(
          new SpriteMaterial({
            map: soft,
            color: colour,
            blending: AdditiveBlending,
            transparent: true,
            depthWrite: false,
            fog: false,
          }),
        )
        light.scale.setScalar(size)
        light.position.set(side, up, ahead)
        body.add(light)
        return light
      }),
    soft = light.halo,
    beams = glow(look.beams),
    stops = glow(look.stops),
    back = glow(look.back)
  const turn = new Quaternion(),
    axis = new Vector3(0, 0, 1)
  let since = 1,
    posed = ''
  function pose(dt: number, seated: boolean) {
    // Most of the time most cars stand still.
    const still =
      car.asleep && !seated
        ? [car.x, car.y, car.yaw, car.lamps, car.slowing, ...car.doors.map((d) => d.swing)].join()
        : ''
    if (still && still === posed) return
    posed = still
    const { wheelbase, track, radius } = kind,
      { z, pitch, roll } = car.plane(),
      [x, y] = at(car.x, car.y)
    root.position.set(x, z / 100, y)
    root.rotation.set(-pitch, Math.PI - car.yaw, roll)
    body.position.y = car.lift.at - z / 100
    body.rotation.set(-(car.pitch.at - pitch), 0, car.roll.at - roll)
    car.wheels.forEach((h, k) => {
      const [side, ahead] = [k % 2 ? -track / 2 : track / 2, k < 2 ? wheelbase / 2 : -wheelbase / 2],
        // Its own ground, a little above or below the plane through all four.
        up = radius + (h - z) / 100 - Math.tan(pitch) * ahead - Math.tan(roll) * side
      wheels[k].rotation.x = car.spin[k]
      if (k < 2) {
        steered[k].position.y = up
        steered[k].rotation.y = -car.steer
      } else wheels[k].position.y = calipers[k - 2].position.y = up
    })
    rim.quaternion.copy(tilt).multiply(turn.setFromAxisAngle(axis, car.steer * kind.rim))
    if (lever && handbrake && look.gate && look.pull) {
      const k = seated ? 1 - Math.exp(-9 * dt) : 1,
        [ahead, aside] = look.gate(car)
      lever.rotation.x += (ahead - lever.rotation.x) * k
      lever.rotation.z += (aside - lever.rotation.z) * k
      handbrake.rotation.x += (look.pull[car.parked ? 0 : 1] - handbrake.rotation.x) * k
      for (const bend of boots) bend()
    }
    for (const { o, tilt, value } of needles)
      o.quaternion
        .copy(tilt)
        .multiply(turn.setFromAxisAngle(axis, look.sweep! * MathUtils.clamp(value(car), 0, 1)))
    if (held) held.visible = car.parked
    if (lights) lights.visible = car.lamps
    kind.doors.forEach(({ side, hinge, way }, k) => {
      const { swing } = car.doors[k]
      if (way !== 'ray') {
        doors[k].rotation.y = -side * swing
        return
      }
      const [out, back] = slid(swing)
      doors[k].position.x = hinge[0] + side * out
      doors[k].position.z = hinge[1] - back
    })
    for (const [o, ahead] of plain) {
      o.rotation.copy(root.rotation)
      o.position.set(0, 0, ahead).applyEuler(root.rotation).add(root.position)
    }
    for (const turnOn of lamps) turnOn(car.lamps)
    if (car.slowing || !both) brake(car.slowing)
    third?.(car.slowing)
    backing?.(car.reverse && !car.parked)
    for (const o of beams) o.visible = car.lamps
    for (const o of stops) {
      o.visible = car.lamps || car.slowing
      o.material.opacity = car.slowing ? 1 : 0.4
    }
    for (const o of back) o.visible = car.reverse && !car.parked
    glass.forEach((m, k) => (m.opacity = seated ? 0.1 : clear[k]))
    // The patch of shade follows the ground.
    const spots = shadow.geometry.attributes.position as BufferAttribute
    for (let j = 0; j <= ALONG; j++)
      for (let i = 0; i <= ACROSS; i++) {
        const [side, ahead] = [
            ((i / ACROSS) * 2 - 1) * (wide + 0.65),
            (1 - (j / ALONG) * 2) * (half + 0.71) + middle,
          ],
          [px, py] = car.at(side, ahead),
          plane = z / 100 + Math.tan(pitch) * ahead + Math.tan(roll) * side,
          own = (car.earth.height(px, py) ?? NaN) / 100,
          [sx, sy] = at(px, py)
        spots.setXYZ(i + j * (ACROSS + 1), sx, (Math.abs(own - plane) < 0.5 ? own : plane) + 0.012, sy)
      }
    spots.needsUpdate = true
    // The dials, a few times a second while somebody sits in the car.
    since += dt
    if (seated && since > 0.08) {
      since = 0
      refresh()
    }
  }
  // What is drawn from where the eye is now. `whole` asks for every screw.
  function follow(eye: Vector3, whole: boolean) {
    const close = eye.distanceTo(root.position) < CLEAR
    shadow.visible = close
    root.visible = close && (whole || !mid)
    if (mid) mid.visible = close && !whole
    far.visible = !close
    body.updateWorldMatrix(true, false)
    shared.uInto.value.copy(body.matrixWorld).invert()
    // A lamp glows towards whoever stands before it, not past the corner of the car.
    const from = new Vector3()
    for (const light of [...beams, ...stops, ...back]) {
      from.copy(eye).applyMatrix4(shared.uInto.value).sub(light.position).normalize()
      const { x, z } = light.position,
        faces = from.x * Math.sign(x) * 0.42 + from.z * Math.sign(z) * 0.9
      light.material.opacity = MathUtils.smoothstep(faces, 0.3, 0.8)
    }
  }
  return { car, all, root, body, mid, far, pose, follow }
}

// All cars that have arrived, and the one that stands in the village. They share one sun and the pictures
// of their surroundings.
export function createCars(
  renderer: WebGLRenderer,
  scene: Scene,
  camera: Camera,
  sky: Texture,
  ride: Ride,
) {
  const models: ReturnType<typeof createCar>[] = [],
    guest = parked()
  let light: Light | undefined
  async function add(car: Car, bytes: ArrayBuffer) {
    if (!light) {
      const [room, outside] = surroundings(renderer, scene, sky)
      light = { room, outside, halo: halo() }
      const sun = new DirectionalLight(0xffc88e, 3.1)
      sun.position.set(-8, 2.4, 5.6)
      scene.add(sun)
    }
    const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bytes, ''),
      twin = car.kind === guest.kind ? again(gltf.scene) : undefined
    await join(createCar(car, gltf.scene, light))
    car.here = true
    if (twin) await join(createCar(guest, twin, light, transit.paint))
  }
  async function join(model: (typeof models)[number]) {
    // Shaders are built before the car joins the scene, so nothing stutters then.
    await renderer.compileAsync(model.all, camera, scene).catch(() => {})
    model.pose(0, false)
    scene.add(model.all)
    models.push(model)
  }
  const pose = (dt: number) => {
    for (const model of models) model.pose(dt, ride.inside && !ride.behind && ride.car === model.car)
  }
  function follow(eye: Vector3) {
    // Only the nearest pickup shows all it has, and any whose door stands open.
    let nearest: unknown,
      least = BESIDE
    for (const { car, mid, root } of models) {
      const d = eye.distanceTo(root.position)
      if (!mid || !car.out || d > least) continue
      least = d
      nearest = root
    }
    for (const { car, all, root, follow } of models) {
      // One that nobody has called yet is nowhere to be seen.
      all.visible = car.out
      if (!car.out) continue
      follow(
        eye,
        root === nearest || (ride.inside && ride.car === car) || car.doors.some((d) => d.swing > 0),
      )
    }
  }
  return { models, add, pose, follow }
}
export const isPart = (o: Object3D, all: Object3D): boolean =>
  o === all || (!!o.parent && isPart(o.parent, all))
