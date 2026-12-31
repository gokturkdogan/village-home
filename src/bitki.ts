// All that grows around Aktaş köyü. The model holds one sample of each plant, src/koy.ts says where
// they stand. Trees far away are three upright pictures, those near the visitor are the samples
// themselves. Tea bushes, grass and flowers appear only around the feet, farther away the picture on
// the ground shows them.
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
import { AREA, clamp, share } from './aktas.ts'
import { fromWalls, land, shape } from './cevre.ts'
import {
  GROVE,
  chance,
  fromHouses,
  housesNear,
  into,
  onRoad,
  planted,
  stands,
  tea,
  type Tree,
} from './koy.ts'

// Trees nearer than this stand there with all their leaves, metres.
const NEAR = 46,
  // Tea, and grass with its flowers.
  FIELD = 27,
  MEADOW = 20
// The crowns reach a little farther than those of the samples, so the wood closes.
const SPREAD = 1.18
const [EAST, SOUTH] = [470, 425]
// The pictures of the small plants are paler than what grows here.
const GREEN: Record<string, number[]> = { çay: [0.8, 0.86, 0.68], ot: [0.5, 0.78, 0.32] }
const nameOf = (o: Object3D): string => o.userData.name ?? o.name
const meshes = (o: Object3D) => {
  const all: Mesh[] = []
  o.traverse((m) => m instanceof Mesh && all.push(m))
  return all
}
// No two trees have the same green. Written down as linear light.
const tint = ({ tone, turn }: { tone: number; turn: number }) => {
  const k = 0.74 + 0.36 * tone,
    warm = 0.5 + 0.5 * Math.sin(turn * 7)
  return [k * (0.9 + 0.22 * warm), k * (0.96 + 0.05 * warm), k * (0.98 - 0.2 * warm)] as const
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
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      uCover: { value: map },
      uTea: { value: pictures['Çay'].map },
      uWood: { value: pictures['Orman tabanı'].map },
      uEarth: { value: pictures['Çakıl'].map },
      uFrom: { value: from },
    })
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vPlace;')
      .replace('#include <project_vertex>', 'vPlace=transformed;\n#include <project_vertex>')
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vPlace;uniform sampler2D uCover,uTea,uWood,uEarth;uniform vec4 uFrom;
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
// Tea stands in rows along the slope, a narrow path between them.
float garden=smoothstep(.5,.58,lie.g+.012*small);
float row=abs(fract(vPlace.y*.42+.06*small)-.5)*2.;
vec3 leaves=twice(uTea,p*.21,.3)*(1.+.2*wave+.08*small)*vec3(.5,.56,.38);
leaves*=mix(1.,smoothstep(1.,.8,row)*.5+.5,smoothstep(.06,.25,steep)*(1.-smoothstep(120.,420.,way)));
// Between the bushes around the feet the ground lies in their shade.
leaves*=mix(.3,1.,smoothstep(14.,26.,way));
c=mix(c,leaves*shine,garden);
c=mix(c,twice(uEarth,p*.32,.3)*shine*vec3(.62,.5,.36),max(smoothstep(.45,.85,lie.b+.1*small),smoothstep(.72,1.,steep+.1*small)*.7));
// Below the trees lie leaves and moss. From afar their gaps show only more leaves.
vec3 shade=mix(twice(uWood,p*.24,.35)*vec3(.5,.64,.48),vec3(.022,.05,.014),smoothstep(30.,160.,way)*.8);
c=mix(c,shade*shine,smoothstep(.34,.62,lie.r+.06*small));
diffuseColor.rgb=c;`,
      )
      .replace('#include <color_fragment>', '')
  }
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
 vColor=tint*1.25*mix(vec3(.3,.33,.35),vec3(1.),uv.y);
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
        tint(tree).map((v) => clamp((v / 1.25) * 255, 0, 255)),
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
  const copies = (mesh: Mesh, count: number, shrink = 0) => {
    let material = mesh.material as MeshBasicMaterial
    if (shrink) {
      material = material.clone()
      // Small plants grow out of the ground while one walks toward them.
      material.onBeforeCompile = (shader) => {
        shader.uniforms.uEye = eye
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', '#include <common>\nuniform vec3 uEye;')
          .replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
transformed*=1.-smoothstep(${(shrink * 0.62).toFixed(1)},${shrink.toFixed(1)},distance(instanceMatrix[3].xz,uEye.xz));`,
          )
      }
      material.customProgramCacheKey = () => 'küçük' + shrink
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
  const small = {
    çay: { reach: FIELD, most: 4200, all: [] as InstancedMesh[] },
    ot: { reach: MEADOW, most: 2600, all: [] as InstancedMesh[] },
    çiçek: { reach: MEADOW, most: 500, all: [] as InstancedMesh[] },
    'ortanca pembe': { reach: FIELD, most: 150, all: [] as InstancedMesh[] },
    'ortanca mavi': { reach: FIELD, most: 150, all: [] as InstancedMesh[] },
  }
  for (const [name, set] of Object.entries(small))
    set.all = sample(name).map((m) => copies(m, set.most, set.reach))
  // Small plants by squares of 8 m, worked out when somebody first comes by.
  const PATCH = 800,
    patches = new Map<string, Record<string, { seats: Float32Array; tints: Float32Array; n: number }>>()
  const patch = (i: number, j: number) => {
    const key = i + ' ' + j,
      old = patches.get(key)
    if (old) return old
    const lists: Record<string, number[][]> = Object.fromEntries(Object.keys(small).map((n) => [n, []]))
    // Bushes stand 1 m apart, tufts somewhat wider.
    for (let a = 0; a < 8; a++)
      for (let b = 0; b < 8; b++) {
        const [p, q, s, t] = chance(i * 8 + a, j * 8 + b, 11),
          x = i * PATCH + (a + 0.5 + (p - 0.5) * 0.3) * 100,
          y = j * PATCH + (b + 0.5 + (q - 0.5) * 0.3) * 100,
          off = fromWalls(x, y)
        if (off < 40) continue
        const leaf = tea(x, y)
        if (leaf > 0) {
          const z = land(x, y),
            path = Math.abs((((((z / 100) * 0.42) % 1) + 1) % 1) - 0.5) * 2
          // The narrow paths between the rows, the same as on the ground.
          if (path > 0.9) continue
          const steep = Math.hypot(land(x + 60, y) - z, land(x, y + 60) - z) / 60
          // No bush holds on to a bank beside the road.
          if (steep > 0.8) continue
          const size = 1.16 + 0.2 * s
          lists.çay.push([
            x,
            y,
            z - 8 - 34 * steep,
            t * 6.3,
            size,
            0.64 + 0.2 * p + 0.22 * steep,
            0.82 + 0.26 * q,
          ])
          continue
        }
        const wood = share(1, x, y),
          road = onRoad(x, y, 400),
          wall = fromHouses(x, y)
        if (road < 25 || wall < 40) continue
        // Hydrangeas grow along the walls of the houses.
        if (wall < 120 && road > 90) {
          if (s < 0.3 && !atDoor(x, y))
            lists[p < 0.5 ? 'ortanca pembe' : 'ortanca mavi'].push([
              x,
              y,
              land(x, y) - 6,
              t * 6.3,
              0.75 + q * 0.4,
              0.75 + q * 0.35,
              0.95,
            ])
          continue
        }
        // Short by the garden walls and the houses, high out on the slope.
        const wild = clamp((off - 60) / 900, 0.15, 1),
          size = (0.22 + 0.34 * s) * (0.5 + 0.5 * wild) * (wood > 0.5 ? 1.15 : 1)
        if (t < 0.35 + 0.4 * wild)
          lists.ot.push([
            x,
            y,
            land(x, y) - 2,
            t * 40,
            size,
            size * (0.8 + 0.5 * p),
            wood > 0.5 ? 0.6 : 0.85 + 0.2 * q,
          ])
        else if (t > 0.94 && wood < 0.5) lists.çiçek.push([x, y, land(x, y) - 2, t * 90, size, size, 1])
      }
    const made = Object.fromEntries(
      Object.entries(lists).map(([name, list]) => {
        const seats = new Float32Array(list.length * 16),
          tints = new Float32Array(list.length * 3)
        const green = GREEN[name] ?? [1, 1, 1]
        list.forEach(([x, y, z, turn, wide, high, light], n) => {
          seat(seats, n, x, y, z, turn, wide, high)
          tints.set(
            green.map((v) => v * light),
            n * 3,
          )
        })
        return [name, { seats, tints, n: list.length }]
      }),
    )
    if (patches.size > 900) patches.clear()
    patches.set(key, made)
    return made
  }

  const last = { tree: [Infinity, 0], small: [Infinity, 0] },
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
  const floor = (x: number, y: number) => {
    for (const [name, { reach, most, all }] of Object.entries(small)) {
      let n = 0
      const wide = reach * 100 + 150
      for (let i = Math.floor((x - wide) / PATCH); i <= Math.floor((x + wide) / PATCH); i++)
        for (let j = Math.floor((y - wide) / PATCH); j <= Math.floor((y + wide) / PATCH); j++) {
          if (Math.hypot((i + 0.5) * PATCH - x, (j + 0.5) * PATCH - y) > wide + PATCH * 0.71) continue
          const { seats, tints, n: more } = patch(i, j)[name]
          if (n + more > most) continue
          for (const mesh of all) {
            mesh.instanceMatrix.array.set(seats, n * 16)
            mesh.instanceColor!.array.set(tints, n * 3)
          }
          n += more
        }
      for (const mesh of all) {
        mesh.count = n
        mesh.instanceMatrix.needsUpdate = mesh.instanceColor!.needsUpdate = true
      }
    }
  }
  const follow = (x: number, y: number) => {
    eye.value.set((x - EAST) / 100, 0, (y - SOUTH) / 100)
    if (Math.hypot(x - last.tree[0], y - last.tree[1]) > 300) {
      last.tree = [x, y]
      forest(x, y)
    }
    if (Math.hypot(x - last.small[0], y - last.small[1]) > 150) {
      last.small = [x, y]
      floor(x, y)
    }
  }
  return { far, near, follow }
}
