// Reading the packed model of a car, for its tests.
import { Matrix4, Quaternion, Vector3 } from 'three'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'

await MeshoptDecoder.ready
const LIST = {
    5121: [Uint8Array, 255],
    5122: [Int16Array, 32767],
    5123: [Uint16Array, 65535],
    5125: [Uint32Array, 1],
    5126: [Float32Array, 1],
  },
  ACROSS = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }
// Reads the packed file the way the browser does: unpacks each view, then its points and triangles.
export function read(glb) {
  const long = glb.readUInt32LE(12),
    json = JSON.parse(glb.toString('utf8', 20, 20 + long)),
    data = glb.subarray(28 + long),
    views = json.bufferViews.map(({ byteOffset = 0, byteLength, extensions }) => {
      const pressed = extensions?.EXT_meshopt_compression
      if (!pressed) return data.subarray(byteOffset, byteOffset + byteLength)
      const { byteOffset: from = 0, byteLength: size, count, byteStride, mode, filter } = pressed,
        out = new Uint8Array(count * byteStride)
      MeshoptDecoder.decodeGltfBuffer(
        out,
        count,
        byteStride,
        data.subarray(from, from + size),
        mode,
        filter,
      )
      return out
    }),
    list = (k) => {
      const { bufferView, componentType, type, count, byteOffset = 0, normalized } = json.accessors[k],
        [List, top] = LIST[componentType],
        wide = ACROSS[type],
        bytes = List.BYTES_PER_ELEMENT,
        step = (json.bufferViews[bufferView].byteStride ?? wide * bytes) / bytes,
        raw = new List(Uint8Array.from(views[bufferView]).buffer, byteOffset),
        out = new Float64Array(count * wide)
      for (let v = 0; v < count; v++)
        for (let a = 0; a < wide; a++) out[v * wide + a] = raw[v * step + a] / (normalized ? top : 1)
      return out
    }
  return {
    json,
    meshes: json.meshes.map(({ primitives }) =>
      primitives.map(({ attributes: { POSITION, TEXCOORD_0: picture }, indices, material }) => ({
        material,
        p: list(POSITION),
        t: picture === undefined ? undefined : list(picture),
        i: list(indices),
      })),
    ),
  }
}
// Every part below the named node in its place, doors swung open. It belongs to the last of `names`
// above it.
export function laid({ json, meshes }, from, swing = 0) {
  const found = [],
    lay = (k, above, owner) => {
      const {
          name,
          translation = [0, 0, 0],
          rotation = [0, 0, 0, 1],
          scale = [1, 1, 1],
        } = json.nodes[k],
        own = name.endsWith(' yüzeyi') ? owner : name,
        turn = new Quaternion(...rotation)
      if (name.startsWith('Door_') && own === name)
        turn.setFromAxisAngle(new Vector3(0, 1, 0), (name[6] === 'L' ? -1 : 1) * swing)
      const place = new Matrix4()
        .compose(new Vector3(...translation), turn, new Vector3(...scale))
        .premultiply(above)
      for (const { material, p, t, i } of meshes[json.nodes[k].mesh] ?? []) {
        const points = []
        for (let a = 0; a < p.length; a += 3)
          points.push(new Vector3(p[a], p[a + 1], p[a + 2]).applyMatrix4(place).toArray())
        found.push({ name: own, material: json.materials[material].name, points, t, i })
      }
      for (const n of json.nodes[k].children ?? []) lay(n, place, own)
    }
  lay(
    json.nodes.findIndex((n) => n.name === from),
    new Matrix4(),
    from,
  )
  return found
}
export const size = (parts, k) =>
    parts.reduce(
      (r, { points }) => points.reduce(([a, b], v) => [Math.min(a, v[k]), Math.max(b, v[k])], r),
      [Infinity, -Infinity],
    ),
  count = (parts) => parts.reduce((s, { i }) => s + i.length / 3, 0)
