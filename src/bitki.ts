// All that grows around Aktaş köyü. The model holds one sample of each plant, src/koy.ts says where
// they stand. Trees far away are three upright pictures, those near the visitor are the samples
// themselves. Grass, ferns, flowers and stones appear only around the feet. Tea bushes near by have
// all their leaves, up to 80 m away they are plain bodies, beyond that the ground shows a picture.
import {
  BufferAttribute,
  BufferGeometry,
  DynamicDrawUsage,
  Group,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  InstancedMesh,
  Material,
  Mesh,
  MeshBasicMaterial,
  NoColorSpace,
  Object3D,
  ShaderMaterial,
  Sphere,
  UniformsLib,
  UniformsUtils,
  Vector3,
  Vector4,
} from 'three'
import { AREA, clamp } from './aktas.ts'
import { fromWalls, land, shape } from './cevre.ts'
import {
  GROVE,
  chance,
  dust,
  flank,
  fromHouses,
  fromThings,
  garden,
  housesNear,
  into,
  onMound,
  onRoad,
  ours,
  parched,
  planted,
  pruned,
  rows,
  stands,
  tea,
  wood as woods,
  type Tree,
} from './koy.ts'
import { GARDENS, ROW } from './kubbe.ts'
import { ours as gravelled } from './tepe.ts'

// Trees nearer than this stand there with all their leaves, metres.
const NEAR = 46,
  // Tea with all its leaves, tea as plain bodies, and what grows on the meadow and in the wood.
  FIELD = 26,
  ROWS = 80,
  MEADOW = 23
// The crowns reach a little farther than those of the samples, so the wood closes.
const SPREAD = 1.18
// How far from the edge of the road the first row of tea stands in the gardens of the photos.
const HEDGE = 52
const [EAST, SOUTH] = [470, 425]
// Where the low sun stands, in the axes of the scene.
const GLOW = 'vec3(-.8,.2,.56)'
const nameOf = (o: Object3D): string => o.userData.name ?? o.name
const meshes = (o: Object3D) => {
  const all: Mesh[] = []
  o.traverse((m) => m instanceof Mesh && all.push(m))
  return all
}
// No two trees have the same green. Written down as linear light.
const tint = ({ kind, tone, turn }: Tree) => {
  const k = 1.12 + 0.5 * tone,
    warm = 0.5 + 0.5 * Math.sin(turn * 7)
  // A tree without leaves is grey brown, seen from afar a little violet.
  if (kind === 'çıplak') return [k * (0.58 + 0.08 * warm), k * 0.62, k * (0.78 - 0.06 * warm)] as const
  // Laurels and rhododendrons keep dark leaves.
  if (kind === 'defne' || kind === 'gül')
    return [k * (0.62 + 0.16 * warm), k * 0.66, k * (0.74 - 0.1 * warm)] as const
  return [k * (0.88 + 0.3 * warm), k * (0.97 + 0.06 * warm), k * (1.02 - 0.24 * warm)] as const
}
// Writes a place into a list of matrices: size, turn around the upright axis, position in metres.
function seat(
  out: Float32Array,
  n: number,
  x: number,
  y: number,
  z: number,
  turn: number,
  size: number,
  high = size,
) {
  const [c, s, o] = [Math.cos(turn) * size, Math.sin(turn) * size, n * 16]
  out.fill(0, o, o + 16)
  out[o] = c
  out[o + 2] = -s
  out[o + 5] = high
  out[o + 8] = s
  out[o + 10] = c
  out[o + 12] = (x - EAST) / 100
  out[o + 13] = z / 100
  out[o + 14] = (y - SOUTH) / 100
  out[o + 15] = 1
}

// The way to the door of a house stays free.
const atDoor = (x: number, y: number) =>
  housesNear(x, y).some((h) => {
    const [u, v] = into(h.at, h.a, x, y),
      side = h.door > 1
    return Math.abs(side ? u : v) < 150 && (side ? v : u) * (h.door % 2 ? 1 : -1) > 0
  })

// The ground: grass, and by the map of the land also tea, the floor of the wood and bare earth.
function carpet(material: MeshBasicMaterial, pictures: Record<string, MeshBasicMaterial>) {
  const map = pictures['Örtü'].map!
  map.colorSpace = NoColorSpace
  map.needsUpdate = true
  const from = new Vector4(
    (AREA.x[0] - EAST) / 100,
    (AREA.y[0] - SOUTH) / 100,
    100 / (AREA.x[1] - AREA.x[0]),
    100 / (AREA.y[1] - AREA.y[0]),
  )
  // The tea hill and the valley below it, in metres.
  const [xs, ys] = [0, 1].map((n) => GARDENS.flat().map((p) => p[n])),
    hill = new Vector4(
      (Math.min(...xs) - EAST) / 100,
      (Math.min(...ys) - SOUTH) / 100,
      (Math.max(...xs) - EAST) / 100,
      (Math.max(...ys) - SOUTH) / 100,
    )
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      uCover: { value: map },
      uTea: { value: pictures['Çay'].map },
      uWood: { value: pictures['Orman tabanı'].map },
      uEarth: { value: pictures['Çakıl'].map },
      uFrom: { value: from },
      uHill: { value: hill },
    })
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vPlace;')
      .replace('#include <project_vertex>', 'vPlace=transformed;\n#include <project_vertex>')
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vPlace;uniform sampler2D uCover,uTea,uWood,uEarth;uniform vec4 uFrom,uHill;
// The same picture twice, turned and in another size, so no pattern shows from the hill.
vec3 twice(sampler2D s,vec2 p,float k){
 return mix(texture2D(s,p).rgb,texture2D(s,mat2(.31,.17,-.17,.31)*p+.37).rgb,k);
}`,
      )
      .replace(
        '#include <map_fragment>',
        `vec2 p=vPlace.xz;
vec3 lie=texture2D(uCover,(p-uFrom.xy)*uFrom.zw).rgb;
float wave=sin(p.x*.031+1.7*sin(p.y*.027))*sin(p.y*.037+1.3*sin(p.x*.019)),
 small=sin(p.x*.53+2.*sin(p.y*.37))*sin(p.y*.61+1.6*sin(p.x*.43)),
 way=distance(vPlace,cameraPosition),far=smoothstep(12.,90.,way);
float steep=1.4*(1.-vColor.a);
vec3 shine=vColor.rgb/vec3(.806,.787,.723),
 c=twice(map,vMapUv,.35+.25*far)*vColor.rgb*(1.+.07*wave);
// Where the grass has withered the colour is that of straw for green leaves. Earth keeps its own.
float dead=smoothstep(1.1,1.5,vColor.b/max(vColor.g,.01));
shine=mix(shine,shine.r*vec3(.84,.82,.8),dead);
c*=1.+.75*dead;
// Tea stands in rows along the slope, a narrow path between them.
float garden=smoothstep(.5,.58,lie.g+.012*small);
float row=abs(fract(vPlace.y*.42+.06*small)-.5)*2.;
vec3 leaves=twice(uTea,p*.1316,.3)*(1.+.2*wave+.08*small)*vec3(1.16,1.16,1.1);
float wide=mix(1.,smoothstep(1.,.8,row)*.5+.5,smoothstep(.06,.25,steep)*(1.-smoothstep(120.,420.,way)));
// On the tea hill they stand close, as in its videos, until they are too narrow to be seen.
float close=vPlace.y*${(100 / ROW).toFixed(3)},
 hill=smoothstep(0.,8.,min(min(p.x-uHill.x,uHill.z-p.x),min(p.y-uHill.y,uHill.w-p.y)));
close=mix(1.,smoothstep(1.,.62,abs(fract(close+.04*small)-.5)*2.)*.55+.45,smoothstep(.1,.28,steep)*(1.-smoothstep(.3,.75,fwidth(close))));
leaves*=mix(vec3(wide),close*vec3(.84,.8,.74),hill);
// Between the bushes around the feet the ground lies in their shade.
leaves*=mix(.3,1.,smoothstep(40.,76.,way));
c=mix(c,leaves*shine,garden);
c=mix(c,twice(uEarth,p*.42,.3)*shine*vec3(.6,.47,.33),max(smoothstep(.45,.85,lie.b+.1*small),smoothstep(.72,1.,steep+.1*small-.45*garden*hill)*.7));
// Below the trees lie leaves and moss. From afar their gaps show only more leaves.
vec3 shade=mix(twice(uWood,p*.36,.35)*vec3(.92,.95,.8),vec3(.022,.05,.014),smoothstep(30.,160.,way)*.8);
c=mix(c,shade*shine,smoothstep(.34,.62,lie.r+.06*small));
diffuseColor.rgb=c;`,
      )
      .replace('#include <color_fragment>', '')
  }
}

// Leaves are pictures with holes. In the smaller copies of a picture the holes eat the leaves, so they
// get their strength back. Seen against the low sun the light shines through them.
export function shine(shader: { vertexShader: string; fragmentShader: string }) {
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vRay;')
    .replace(
      '#include <project_vertex>',
      `#include <project_vertex>
vec4 stand=vec4(transformed,1.);
#ifdef USE_INSTANCING
stand=instanceMatrix*stand;
#endif
vRay=(modelMatrix*stand).xyz-cameraPosition;`,
    )
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vRay;')
    .replace(
      '#include <map_fragment>',
      `#include <map_fragment>
vec2 dots=vMapUv*2048.;
diffuseColor.a*=1.+.3*max(0.,.5*log2(max(dot(dFdx(dots),dFdx(dots)),dot(dFdy(dots),dFdy(dots)))));
// A card seen from its edge shows only smeared leaves, others stand in its place.
#ifndef SOLID
vec3 across=normalize(cross(dFdx(vRay),dFdy(vRay)));
diffuseColor.a*=smoothstep(.1,.34,abs(dot(across,normalize(vRay))));
#endif
float through=max(0.,dot(normalize(vRay),normalize(${GLOW})));
diffuseColor.rgb*=1.+vec3(.75,.66,.2)*through*through*through;`,
    )
}

const vertexShader = `attribute vec4 seat;attribute vec3 look;attribute vec3 tint;
uniform vec3 uSwap;uniform float uNear,uCount;
varying vec2 vMapUv;varying vec3 vColor;
#include <common>
#include <fog_pars_vertex>
void main(){
 vec2 way=vec2(cos(seat.w),sin(seat.w));
 vec3 p=position*look.xyx;
 p.xz=mat2(way.x,-way.y,way.y,way.x)*p.xz;
 // A tree close by stands there as a whole, its picture folds away.
 p*=step(uNear,distance(seat.xz,uSwap.xz));
 vMapUv=vec2((look.z+.5+uv.x*.494)/uCount,.996-uv.y*.992);
 vColor=tint*2.*mix(vec3(.55,.58,.6),vec3(1.),smoothstep(0.,.5,uv.y));
 vec4 mvPosition=viewMatrix*vec4(p+seat.xyz,1.);
 gl_Position=projectionMatrix*mvPosition;
 #include <fog_vertex>
}`
const fragmentShader = `uniform sampler2D map;
varying vec2 vMapUv;varying vec3 vColor;
#include <common>
#include <alphatest_pars_fragment>
#include <fog_pars_fragment>
void main(){
 vec4 diffuseColor=texture2D(map,vMapUv);
 #include <alphatest_fragment>
 gl_FragColor=vec4(diffuseColor.rgb*vColor,diffuseColor.a);
 #include <colorspace_fragment>
 #include <fog_fragment>
}`

// Takes the samples out of the model and returns what grows. `follow` sets it around the visitor.
export function plants(root: Object3D) {
  const samples = new Map(
    root.children
      .filter((o) => nameOf(o).startsWith('Örnek | '))
      .map((o) => [nameOf(o).slice(8), o] as const),
  )
  for (const o of samples.values()) root.remove(o)
  const sample = (name: string) => {
    const found = samples.get(name)
    if (!found) throw new Error('Beklenen ev modeli doğrulanamadı.')
    return meshes(found)
  }
  const pictures: Record<string, MeshBasicMaterial> = {}
  for (const m of sample('zemin'))
    pictures[(m.material as Material).name] = m.material as MeshBasicMaterial
  let grass: MeshBasicMaterial | undefined
  root.traverse((o) => {
    if (o instanceof Mesh && (o.material as Material).name === 'Çayır') grass = o.material
  })
  if (!grass) throw new Error('Beklenen ev modeli doğrulanamadı.')
  carpet(grass, pictures)

  // A sample stands at the origin of the plan, 10 m high.
  const own = (m: Mesh) => (m.geometry as BufferGeometry).clone().translate(EAST / 100, 0, SOUTH / 100)
  const kinds = [...samples.keys()].filter((name) => samples.has(name + ' uzaktan')),
    screens = kinds.map((name) => {
      const [m] = sample(name + ' uzaktan'),
        at = own(m).attributes.position
      let [wide, high] = [0, 0]
      for (let k = 0; k < at.count; k++) {
        wide = Math.max(wide, Math.hypot(at.getX(k), at.getZ(k)))
        high = Math.max(high, at.getY(k))
      }
      return { wide, high, map: (m.material as MeshBasicMaterial).map! }
    }),
    // Which sample a tree is, and which picture.
    which = (tree: Tree) => {
      const all = kinds.flatMap((name, k) => (name.startsWith(tree.kind) ? [k] : []))
      return all[Math.floor(tree.turn * 10) % all.length]
    }

  // Far trees, in squares of 48 trees each way. One picture is 1 m wide and high before it grows.
  const far = new Group(),
    corner: number[] = [],
    flat: number[] = [],
    index: number[] = []
  for (let k = 0; k < 3; k++) {
    const q = 0.3 + (k * Math.PI) / 3,
      n = corner.length / 3
    for (const [i, j] of [
      [-1, 0],
      [1, 0],
      [1, 1],
      [-1, 1],
    ]) {
      corner.push(i * Math.cos(q), j, i * Math.sin(q))
      flat.push(i, j)
    }
    index.push(n, n + 2, n + 1, n, n + 3, n + 2)
  }
  const position = new BufferAttribute(new Float32Array(corner), 3),
    uv = new BufferAttribute(new Float32Array(flat), 2)
  const uniforms = UniformsUtils.merge([
      UniformsLib.fog,
      {
        map: { value: null },
        uSwap: { value: new Vector3(1e6, 0, 0) },
        uNear: { value: NEAR },
        uCount: { value: kinds.length },
        alphaTest: { value: 0.42 },
      },
    ]),
    wood = new ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      side: 2,
      alphaTest: 0.42,
      alphaToCoverage: true,
      fog: true,
    })
  uniforms.map.value = screens[0].map
  const SQUARE = 48,
    squares = new Map<string, Tree[]>(),
    grove = new Map<string, Tree[]>(),
    put = (tree: Tree) => {
      const [i, j] = tree.at.map((v) => Math.floor(v / GROVE)),
        key = Math.floor(i / SQUARE) + ' ' + Math.floor(j / SQUARE),
        // For the search around the visitor, squares of 27 m.
        close = Math.floor(i / 4) + ' ' + Math.floor(j / 4)
      if (!squares.has(key)) squares.set(key, [])
      squares.get(key)!.push(tree)
      if (!grove.has(close)) grove.set(close, [])
      grove.get(close)!.push(tree)
    }
  for (let i = Math.floor(AREA.x[0] / GROVE); i <= AREA.x[1] / GROVE; i++)
    for (let j = Math.floor(AREA.y[0] / GROVE); j <= AREA.y[1] / GROVE; j++) {
      const tree = stands(i, j)
      if (tree) put(tree)
    }
  planted.forEach(put)
  for (const trees of squares.values()) {
    const seats = new Float32Array(trees.length * 4),
      looks = new Float32Array(trees.length * 3),
      tints = new Uint8Array(trees.length * 3),
      low = new Vector3(Infinity, Infinity, Infinity),
      high = new Vector3(-Infinity, -Infinity, -Infinity),
      at = new Vector3()
    trees.forEach((tree, n) => {
      const kind = which(tree),
        size = tree.h / 1000
      at.set((tree.at[0] - EAST) / 100, shape(...tree.at) / 100 - 0.2, (tree.at[1] - SOUTH) / 100)
      seats.set([at.x, at.y, at.z, tree.turn], n * 4)
      looks.set([screens[kind].wide * size * SPREAD, screens[kind].high * size, kind], n * 3)
      tints.set(
        tint(tree).map((v) => clamp((v / 2) * 255, 0, 255)),
        n * 3,
      )
      low.min(at)
      high.max(at)
    })
    const g = new InstancedBufferGeometry()
    g.instanceCount = trees.length
    g.setIndex(index)
    g.setAttribute('position', position)
    g.setAttribute('uv', uv)
    g.setAttribute('seat', new InstancedBufferAttribute(seats, 4))
    g.setAttribute('look', new InstancedBufferAttribute(looks, 3))
    g.setAttribute('tint', new InstancedBufferAttribute(tints, 3, true))
    g.boundingSphere = new Sphere(
      low.clone().add(high).multiplyScalar(0.5),
      low.distanceTo(high) / 2 + 18,
    )
    far.add(new Mesh(g, wood))
  }

  // What stands around the visitor.
  const near = new Group(),
    eye = { value: new Vector3() }
  const copies = (mesh: Mesh, count: number, reach = 0, from = 0) => {
    let material = mesh.material as MeshBasicMaterial
    if (reach) {
      const leaf = material.onBeforeCompile
      material = material.clone()
      Object.assign(material, { defines: { SOLID: '' } })
      // Small plants grow out of the ground while one walks toward them.
      material.onBeforeCompile = (shader, renderer) => {
        leaf(shader, renderer)
        shader.uniforms.uEye = eye
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', '#include <common>\nuniform vec3 uEye;')
          .replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
float off=distance(instanceMatrix[3].xz,uEye.xz);
transformed*=(1.-smoothstep(${(reach * 0.78).toFixed(1)},${reach.toFixed(1)},off))${
              from ? `*smoothstep(${from.toFixed(1)},${(from + 4).toFixed(1)},off)` : ''
            };`,
          )
      }
      material.customProgramCacheKey = () =>
        ['küçük', from, reach, (mesh.material as Material).name].join()
    }
    const all = new InstancedMesh(own(mesh), material, count)
    all.instanceMatrix.setUsage(DynamicDrawUsage)
    all.instanceColor = new InstancedBufferAttribute(new Float32Array(count * 3).fill(1), 3)
    all.instanceColor.setUsage(DynamicDrawUsage)
    all.count = 0
    all.frustumCulled = false
    near.add(all)
    return all
  }
  const MOST = 220,
    whole = kinds.map((name) => sample(name).map((m) => copies(m, MOST)))
  // `step` is how far one walks before the plants are set anew, plan centimetres.
  type Set = { reach: number; from?: number; most: number; step?: number; all?: InstancedMesh[] }
  const fields: Record<string, Set> = {
      'çay 1': { reach: FIELD, most: 1500 },
      'çay 2': { reach: FIELD, most: 1500 },
      'uzak çay': { reach: ROWS, from: FIELD - 6, most: 16000, step: 600 },
      'ortanca pembe': { reach: 34, most: 150 },
      'ortanca mavi': { reach: 34, most: 150 },
      'kaya 1': { reach: 48, most: 220, step: 300 },
      'kaya 2': { reach: 48, most: 220, step: 300 },
      kütük: { reach: 48, most: 80, step: 300 },
    },
    meadow: Record<string, Set> = {
      ot: { reach: MEADOW, most: 6400 },
      başak: { reach: MEADOW, most: 1200 },
      çiçek: { reach: MEADOW, most: 700 },
      yaban: { reach: MEADOW, most: 1200 },
      eğrelti: { reach: MEADOW, most: 1100 },
    }
  for (const [name, set] of [...Object.entries(fields), ...Object.entries(meadow)])
    set.all = sample(name).map((m) => copies(m, set.most, set.reach, set.from))
  // Small plants by squares of 8 m, worked out when somebody first comes by.
  const PATCH = 800
  type Tone = [number, number, number]
  type Row = [
    x: number,
    y: number,
    z: number,
    turn: number,
    wide: number,
    high: number,
    light: number,
    warm: number,
    // Cut back to brown wood, or withered: how much of red, green and blue is left of the leaf.
    bare?: boolean | Tone,
  ]
  type Grown = Record<string, { seats: Float32Array; tints: Float32Array; n: number }>
  const patchwork = (
    names: string[],
    grow: (i: number, j: number, put: (name: string, row: Row) => void) => void,
  ) => {
    const known = new Map<string, Grown>()
    return (i: number, j: number) => {
      const key = i + ' ' + j,
        old = known.get(key)
      if (old) return old
      const lists: Record<string, Row[]> = Object.fromEntries(names.map((n) => [n, []]))
      grow(i, j, (name, row) => lists[name].push(row))
      const made: Grown = Object.fromEntries(
        names.map((name) => {
          const list = lists[name],
            seats = new Float32Array(list.length * 16),
            tints = new Float32Array(list.length * 3)
          list.forEach(([x, y, z, turn, wide, high, light, warm, bare], n) => {
            seat(seats, n, x, y, z, turn, wide, high)
            tints.set(
              Array.isArray(bare)
                ? bare.map((v) => v * light)
                : bare
                  ? [light * 1.5, light * 0.78, light * 1.7]
                  : [light * (0.88 + 0.3 * warm), light, light * (1.04 - 0.3 * warm)],
              n * 3,
            )
          })
          return [name, { seats, tints, n: list.length }]
        }),
      )
      if (known.size > 1400) known.clear()
      known.set(key, made)
      return made
    }
  }
  // How the land falls at a place, and how bright it lies in the evening light, as the ground does.
  const fall = (x: number, y: number, z: number) => {
    const [dx, dy] = [(land(x + 60, y) - z) / 60, (land(x, y + 60) - z) / 60]
    return [Math.hypot(dx, dy), clamp(1 + 0.42 * dx - 0.3 * dy, 0.62, 1.34)]
  }
  // Tea bushes 1 m apart, hydrangeas along the walls, boulders and fallen trunks in the wood.
  const plot = patchwork(Object.keys(fields), (i, j, put) => {
    for (let a = 0; a < 8; a++)
      for (let b = 0; b < 8; b++) {
        const [p, q, s, t] = chance(i * 8 + a, j * 8 + b, 11)
        let x = i * PATCH + (a + 0.5 + (p - 0.5) * 0.3) * 100,
          y = j * PATCH + (b + 0.5 + (q - 0.5) * 0.3) * 100
        const off = fromWalls(x, y)
        if (off < 40) continue
        // Through İnce the first row stands shoulder to shoulder at the edge of the concrete.
        const mine = garden(x, y),
          edge = mine ? onRoad(x, y, 400) : 400,
          hedge = edge > 8 && edge < 135
        if (hedge) {
          const [dx, dy] = [onRoad(x + 20, y, 400) - edge, onRoad(x, y + 20, 400) - edge],
            far = (HEDGE - edge) / (Math.hypot(dx, dy) || 1)
          x += dx * far
          y += dy * far
        }
        const close = rows(x, y)
        if (close && !hedge) {
          // Each one moves up or down to the nearest row.
          const z = land(x, y),
            [dx, dy] = [(land(x + 60, y) - z) / 60, (land(x, y + 60) - z) / 60],
            on = (Math.floor(z / ROW) + 0.5) * ROW - z,
            by = clamp(on / Math.max(0.2, Math.hypot(dx, dy)), -70, 70) / (Math.hypot(dx, dy) || 1)
          x += dx * by
          y += dy * by
        }
        if (tea(x, y) > 0) {
          const z = land(x, y),
            path = Math.abs((((((z / 100) * 0.42) % 1) + 1) % 1) - 0.5) * 2
          // The narrow paths between the rows, the same as on the ground.
          if (path > 0.9 && !hedge && !close) continue
          const [steep, sun] = fall(x, y, z)
          // No bush holds on to a bank beside the road. The photos show tea on steeper slopes.
          if (steep > (mine && gravelled(x, y) ? 2.3 : hedge ? 1.7 : mine ? 1.25 : 0.8)) continue
          const short = pruned(x, y),
            row: Row = [
              x,
              y,
              z - 6 - 34 * Math.min(steep, 1.7),
              t * 6.3,
              (short ? 0.86 : 1.04) + 0.16 * s,
              (short ? 0.5 : hedge ? 1.16 : 0.92) + 0.2 * p + 0.22 * Math.min(steep, 1.7),
              // The leaves of the photos are dark and a little brown.
              // Those of the mound go on into the bright fields behind it.
              sun * (1.05 + 0.26 * q) * (mine && !short && !onMound(x, y) ? 0.6 : 1),
              0.3 + 0.5 * s + (mine ? 0.3 : 0),
              short,
            ]
          put(p < 0.5 ? 'çay 1' : 'çay 2', row)
          put('uzak çay', row)
          continue
        }
        const wall = fromHouses(x, y),
          road = onRoad(x, y, 400)
        if (wall < 40 || road < 60 || fromThings(x, y) < 60) continue
        // Hydrangeas grow along the walls of the houses.
        if (wall < 120) {
          if (road > 90 && s < 0.3 && !atDoor(x, y) && !ours(x, y))
            put(p < 0.5 ? 'ortanca pembe' : 'ortanca mavi', [
              x,
              y,
              land(x, y) - 6,
              t * 6.3,
              0.85 + q * 0.4,
              0.85 + q * 0.35,
              1.12,
              0.4,
            ])
          continue
        }
        if (s > 0.09) continue
        const z = land(x, y),
          [steep, sun] = fall(x, y, z),
          wood = woods(x, y) > 0.45
        // No stone holds on to the banks of red earth below our house, nor to the sides of the mound.
        if ((steep > 1.5 && gravelled(x, y)) || flank(x, y) || parched(x, y)) continue
        // Stones come to light in the wood and on steep banks.
        if (wood || steep > 0.55) {
          if (s < 0.013 && wood && steep < 0.6)
            put('kütük', [x, y, z - 4, t * 6.3, 0.9 + 0.6 * p, 0.9 + 0.6 * q, sun * 1.1, 0.5])
          else if (s < 0.05)
            put(p < 0.5 ? 'kaya 1' : 'kaya 2', [
              x,
              y,
              z - 6,
              t * 6.3,
              0.35 + 1.1 * q * q,
              0.35 + 1.0 * q * q,
              sun * 1.15,
              0.5,
            ])
        } else if (s < 0.006 && off > 1500)
          put('kaya 1', [x, y, z - 8, t * 6.3, 0.4 + 0.6 * q, 0.35 + 0.5 * q, sun * 1.2, 0.5])
      }
  })
  // Grass, herbs and ferns, half a metre apart.
  const turf = patchwork(Object.keys(meadow), (i, j, put) => {
    for (let a = 0; a < 16; a++)
      for (let b = 0; b < 16; b++) {
        const [p, q, s, t] = chance(i * 16 + a, j * 16 + b, 13),
          x = i * PATCH + (a + p) * 50,
          y = j * PATCH + (b + q) * 50,
          off = fromWalls(x, y)
        if (off < 40 || tea(x, y) > 0) continue
        const road = onRoad(x, y, 400),
          wall = fromHouses(x, y)
        if (road < 14 || wall < 34 || fromThings(x, y) < 0) continue
        // Only a tuft here and there holds on to the earth of the mound.
        if (s > 0.1 && (flank(x, y) || dust(x, y))) continue
        const z = land(x, y),
          [steep, sun] = fall(x, y, z),
          wood = woods(x, y) > 0.45,
          // Short by the garden walls and the houses, high out on the slope.
          wild = clamp((Math.min(off, wall * 1.6, road * 4 + 160) - 60) / 900, 0.12, 1),
          put2 = (name: string, wide: number, high: number, light: number, warm: number, dead?: Tone) =>
            // On a bank the lower edge of a tuft must not hang in the air.
            put(name, [x, y, z - 2 - 26 * steep * wide, t * 40, wide, high, sun * light, warm, dead]),
          size = 0.6 + 0.8 * s,
          // Beside the gravel to our house the grass is dry, and no flowers stand in it.
          dry = off > 700 && road < 400 && gravelled(x, y) ? 1 - road / 560 : 0
        if (parched(x, y)) {
          // Bracken and grass of last summer lie over each other.
          const tone = 0.62 + 0.6 * p
          if (t < 0.1)
            put2('başak', (0.44 + 0.3 * q) * size, (0.26 + 0.26 * q) * size, tone, 0, [3.3, 1.5, 2])
          else if (t < 0.84)
            put2('ot', (0.9 + 0.5 * q) * size, (0.24 + 0.1 * q) * size, tone, 0, [
              4.2,
              1.4 + 0.3 * q,
              3.1,
            ])
          else if (t < 0.95) put2('eğrelti', 1.05 * size, 0.36 * size, tone, 0, [4.2, 1.4, 3.4])
          else if (t < 0.965) put2('yaban', 0.4 * size, 0.34 * size, 0.8, 0.5)
        } else if (dry && p < 1.3 * dry) {
          if (t < 0.1) put2('başak', (0.34 + 0.2 * q) * size, (0.28 + 0.24 * q) * size, 0.75, 1.2)
          else if (t < 0.44) put2('ot', 0.42 * size, 0.24 * size, 0.85, 1.4)
          else if (t < 0.58) put2('eğrelti', 0.8 * size, 0.5 * size, 0.8, q < 0.7 ? 1.7 : 0.35)
          else if (t < 0.63) put2('yaban', 0.5 * size, 0.4 * size, 0.8, 0.3)
        } else if (wood) {
          if (t < 0.07) put2('eğrelti', 0.85 * size, 0.72 * size, 1.15, 0.35)
          else if (t < 0.12) put2('yaban', 0.5 * size, 0.48 * size, 1.0, 0.3)
          else if (t < 0.34) put2('ot', 0.42 * size, 0.34 * size, 0.92, 0.4)
        } else if (t < 0.7)
          put2('ot', (0.3 + 0.26 * wild) * size, (0.13 + 0.36 * wild) * size, 1.42, 0.45 + 0.4 * p)
        else if (t < 0.7 + 0.09 * wild)
          put2('başak', (0.4 + 0.3 * wild) * size, (0.4 + 0.4 * wild) * size, 1.4, 0.6)
        else if (t < 0.82)
          put2('çiçek', (0.3 + 0.2 * wild) * size, (0.24 + 0.24 * wild) * size, 1.5, 0.45)
        else if (t < 0.845) put2('yaban', 0.42 * size, 0.38 * size, 1.25, 0.4)
        else if (t < 0.855 && road < 500 && off > 900)
          put2('eğrelti', 0.8 * size, 0.66 * size, 1.25, 0.4)
      }
  })

  const last = { tree: [Infinity, 0] },
    one = new Float32Array(16)
  const forest = (x: number, y: number) => {
    const counts = kinds.map(() => 0),
      size = GROVE * 4,
      reach = NEAR * 100
    for (let i = Math.floor((x - reach) / size); i <= Math.floor((x + reach) / size); i++)
      for (let j = Math.floor((y - reach) / size); j <= Math.floor((y + reach) / size); j++)
        for (const tree of grove.get(i + ' ' + j) ?? []) {
          const [tx, ty] = tree.at
          if (Math.hypot(tx - x, ty - y) >= reach) continue
          const k = which(tree)
          if (counts[k] >= MOST) continue
          seat(one, 0, tx, ty, land(tx, ty) - 6, tree.turn, (tree.h / 1000) * SPREAD, tree.h / 1000)
          for (const all of whole[k]) {
            all.instanceMatrix.array.set(one, counts[k] * 16)
            all.instanceColor!.array.set(tint(tree), counts[k] * 3)
          }
          counts[k]++
        }
    whole.forEach((parts, k) =>
      parts.forEach((all) => {
        all.count = counts[k]
        all.instanceMatrix.needsUpdate = all.instanceColor!.needsUpdate = true
      }),
    )
    uniforms.uSwap.value.set((x - EAST) / 100, 0, (y - SOUTH) / 100)
  }
  const sown = new Map<string, number[]>()
  const floor = (x: number, y: number) => {
    for (const [sets, grown] of [
      [fields, plot],
      [meadow, turf],
    ] as const)
      for (const [name, { reach, most, step = 150, all }] of Object.entries(sets)) {
        const old = sown.get(name)
        if (old && Math.hypot(x - old[0], y - old[1]) <= step) continue
        sown.set(name, [x, y])
        let n = 0
        const wide = reach * 100 + step
        for (let i = Math.floor((x - wide) / PATCH); i <= Math.floor((x + wide) / PATCH); i++)
          for (let j = Math.floor((y - wide) / PATCH); j <= Math.floor((y + wide) / PATCH); j++) {
            if (Math.hypot((i + 0.5) * PATCH - x, (j + 0.5) * PATCH - y) > wide + PATCH * 0.71) continue
            const { seats, tints, n: more } = grown(i, j)[name]
            if (!more || n + more > most) continue
            for (const mesh of all!) {
              mesh.instanceMatrix.array.set(seats, n * 16)
              mesh.instanceColor!.array.set(tints, n * 3)
            }
            n += more
          }
        for (const mesh of all!) {
          mesh.count = n
          for (const list of [mesh.instanceMatrix, mesh.instanceColor!]) {
            // Only what is in use travels to the graphics card.
            list.clearUpdateRanges()
            list.addUpdateRange(0, Math.max(1, n) * list.itemSize)
            list.needsUpdate = true
          }
        }
      }
  }
  const follow = (x: number, y: number) => {
    eye.value.set((x - EAST) / 100, 0, (y - SOUTH) / 100)
    if (Math.hypot(x - last.tree[0], y - last.tree[1]) > 300) {
      last.tree = [x, y]
      forest(x, y)
    }
    floor(x, y)
  }
  return { far, near, follow }
}
