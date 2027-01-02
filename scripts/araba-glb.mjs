// Reading and writing of the car model. A part is a list of points with direction and place in the
// picture, and triangles over them. Written coordinates have 16 bits, that is 0.07 mm on this car. A
// picture that repeats over its part, such as the grain of leather, keeps its full places.
const KIND = {
    5120: Int8Array,
    5121: Uint8Array,
    5122: Int16Array,
    5123: Uint16Array,
    5125: Uint32Array,
    5126: Float32Array,
  },
  WIDE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }

export function open(glb) {
  const long = glb.readUInt32LE(12),
    json = JSON.parse(glb.toString('utf8', 20, 20 + long)),
    from = glb.byteOffset + 28 + long,
    read = (k) => {
      const a = json.accessors[k],
        view = json.bufferViews[a.bufferView],
        type = KIND[a.componentType],
        wide = WIDE[a.type],
        count = a.count * wide,
        bytes = type.BYTES_PER_ELEMENT,
        at = from + (view.byteOffset ?? 0) + (a.byteOffset ?? 0),
        step = view.byteStride ?? wide * bytes
      // The views of the file need not lie on the steps of the wider types.
      if (step === wide * bytes) return new type(glb.buffer.slice(at, at + count * bytes))
      // Rows with a gap after each.
      const rows = new type(count)
      for (let k = 0; k < a.count; k++)
        rows.set(new type(glb.buffer.slice(at + k * step, at + k * step + wide * bytes)), k * wide)
      return rows
    },
    meshes = json.meshes.map(({ primitives }) =>
      primitives.map(({ attributes: { POSITION, NORMAL, TEXCOORD_0 }, indices, material }) => ({
        material,
        p: read(POSITION),
        n: read(NORMAL),
        t: TEXCOORD_0 === undefined ? undefined : read(TEXCOORD_0),
        i: Uint32Array.from(read(indices)),
      })),
    ),
    images = (json.images ?? []).map(({ bufferView, mimeType, name }) => {
      const { byteOffset = 0, byteLength } = json.bufferViews[bufferView]
      return { name, mimeType, bytes: Buffer.from(glb.buffer, from + byteOffset, byteLength) }
    })
  return { json, meshes, images }
}

// Points that agree in everything become one, points nobody uses go.
function pack({ p, n, t, i }, mid, half, press) {
  const tiled =
      !!t && i.some((v) => !(t[v * 2] >= 0 && t[v * 2] <= 1 && t[v * 2 + 1] >= 0 && t[v * 2 + 1] <= 1)),
    fine = tiled ? 8192 : 65535
  const known = new Map(),
    words = t ? 8 : 6,
    row = new Int32Array(words),
    points = [],
    at = new Int32Array(p.length / 3).fill(-1),
    index = new Uint32Array(i.length)
  const near = (v) => Math.max(-32767, Math.min(32767, Math.round(v * 32767)))
  for (let k = 0; k < i.length; k++) {
    const v = i[k]
    if (at[v] < 0) {
      const long = Math.hypot(n[v * 3], n[v * 3 + 1], n[v * 3 + 2]) || 1
      for (let a = 0; a < 3; a++) {
        row[a] = near((p[v * 3 + a] - mid[a]) / half)
        row[3 + a] = press ? 16 * Math.round((n[v * 3 + a] / long) * 2047) : near(n[v * 3 + a] / long)
      }
      if (t) for (let a = 0; a < 2; a++) row[6 + a] = Math.round(t[v * 2 + a] * fine)
      const key = row.join()
      let id = known.get(key)
      if (id === undefined) {
        known.set(key, (id = points.length / words))
        for (const w of row) points.push(w)
      }
      at[v] = id
    }
    index[k] = at[v]
  }
  const count = points.length / words
  if (press) {
    // Neighbours in the list are neighbours on the car. That packs better and draws faster.
    const [to] = press.reorderMesh(index, true, true),
      old = points.slice()
    for (let v = 0; v < count; v++)
      for (let a = 0; a < words; a++) points[to[v] * words + a] = old[v * words + a]
  }
  return { points, words, index, count, fine: tiled && fine }
}

// `nodes`: a tree of { name, translation, rotation, parts, children }. With `press`, the encoder of
// meshoptimizer, points and triangles are written in a smaller form that Three.js unpacks. Nothing is
// lost by it. Directions then have 12 bits, which is 0.03 degrees.
export function save({ json: source, images }, nodes, { generator = 'scripts/araba.mjs', press } = {}) {
  const packed = press ? ['EXT_meshopt_compression'] : [],
    chunks = [],
    json = {
      asset: { version: '2.0', generator },
      scene: 0,
      scenes: [{ nodes: [] }],
      extensionsUsed: [...source.extensionsUsed, 'KHR_mesh_quantization', ...packed],
      extensionsRequired: ['KHR_mesh_quantization', ...packed],
      nodes: [],
      meshes: [],
      materials: source.materials,
      textures: source.textures,
      samplers: source.samplers,
      images: [],
      accessors: [],
      bufferViews: [],
      buffers: [{ byteLength: 0 }],
    }
  let total = 0
  const view = (bytes, more = {}) => {
      json.bufferViews.push({ buffer: 0, byteOffset: total, byteLength: bytes.length, ...more })
      chunks.push(bytes, Buffer.alloc(-bytes.length & 3))
      total += (bytes.length + 3) & ~3
      return json.bufferViews.length - 1
    },
    bytesOf = (a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength),
    // Numbers of `step` bytes each.
    dense = (bytes, step, mode, more) => {
      if (!press) return view(bytes, more)
      const count = bytes.length / step,
        small = Buffer.from(press.encodeGltfBuffer(bytes, count, step, mode)),
        { buffer, byteOffset, byteLength } = json.bufferViews[view(small)]
      // The plain form is only named, so its place is a buffer that never comes.
      json.bufferViews[json.bufferViews.length - 1] = {
        buffer: 1,
        byteOffset: plain,
        byteLength: bytes.length,
        ...more,
        extensions: {
          EXT_meshopt_compression: { buffer, byteOffset, byteLength, byteStride: step, mode, count },
        },
      }
      plain += (bytes.length + 3) & ~3
      return json.bufferViews.length - 1
    }
  let plain = 0
  for (const { name, mimeType, bytes } of images)
    json.images.push({ name, mimeType, bufferView: view(bytes) })
  const mesh = (name, parts) => {
    const low = [9, 9, 9],
      high = [-9, -9, -9]
    for (const { p, i } of parts)
      for (const v of i)
        for (let a = 0; a < 3; a++) {
          low[a] = Math.min(low[a], p[v * 3 + a])
          high[a] = Math.max(high[a], p[v * 3 + a])
        }
    const mid = low.map((v, a) => (v + high[a]) / 2),
      half = Math.max(...low.map((v, a) => (high[a] - v) / 2)),
      primitives = parts.map((part) => {
        const { points, words, index, count, fine } = pack(part, mid, half, press),
          stride = fine ? 24 : words === 8 ? 20 : 16,
          data = Buffer.alloc(count * stride),
          ends = [
            [1e9, 1e9, 1e9],
            [-1e9, -1e9, -1e9],
          ]
        for (let v = 0; v < count; v++) {
          for (let a = 0; a < 3; a++) {
            const w = points[v * words + a]
            ends[0][a] = Math.min(ends[0][a], w)
            ends[1][a] = Math.max(ends[1][a], w)
            data.writeInt16LE(w, v * stride + a * 2)
            data.writeInt16LE(points[v * words + 3 + a], v * stride + 8 + a * 2)
          }
          if (words === 8)
            for (let a = 0; a < 2; a++)
              if (fine) data.writeFloatLE(points[v * words + 6 + a] / fine, v * stride + 16 + a * 4)
              else data.writeUInt16LE(points[v * words + 6 + a], v * stride + 16 + a * 2)
        }
        const points1 = dense(data, stride, 'ATTRIBUTES', { byteStride: stride, target: 34962 }),
          small = count < 65536,
          faces = dense(bytesOf(small ? Uint16Array.from(index) : index), small ? 2 : 4, 'TRIANGLES', {
            target: 34963,
          }),
          add = (a) => json.accessors.push(a) - 1,
          spot = (byteOffset, type, componentType, more) =>
            add({
              bufferView: points1,
              byteOffset,
              componentType,
              ...(componentType !== 5126 && { normalized: true }),
              count,
              type,
              ...more,
            })
        return {
          attributes: {
            POSITION: spot(0, 'VEC3', 5122, { min: ends[0], max: ends[1] }),
            NORMAL: spot(8, 'VEC3', 5122),
            ...(words === 8 && { TEXCOORD_0: spot(16, 'VEC2', fine ? 5126 : 5123) }),
          },
          indices: add({
            bufferView: faces,
            componentType: small ? 5123 : 5125,
            count: index.length,
            type: 'SCALAR',
          }),
          material: part.material,
        }
      })
    json.meshes.push({ name, primitives })
    json.nodes.push({
      name: name + ' yüzeyi',
      mesh: json.meshes.length - 1,
      translation: mid,
      scale: [half, half, half],
    })
    return json.nodes.length - 1
  }
  const grow = ({ name, translation, rotation, parts, children = [] }) => {
    const kids = children.map(grow)
    if (parts) kids.unshift(mesh(name, parts))
    json.nodes.push({
      name,
      ...(translation && { translation }),
      ...(rotation && { rotation }),
      ...(kids.length && { children: kids }),
    })
    return json.nodes.length - 1
  }
  json.scenes[0].nodes = nodes.map(grow)
  json.buffers[0].byteLength = total
  if (press)
    json.buffers.push({
      byteLength: plain,
      extensions: { EXT_meshopt_compression: { fallback: true } },
    })
  let text = Buffer.from(JSON.stringify(json))
  text = Buffer.concat([text, Buffer.alloc(-text.length & 3, 32)])
  const head = Buffer.alloc(20),
    mid = Buffer.alloc(8)
  head.write('glTF')
  head.writeUInt32LE(2, 4)
  head.writeUInt32LE(28 + text.length + total, 8)
  head.writeUInt32LE(text.length, 12)
  head.write('JSON', 16)
  mid.writeUInt32LE(total, 0)
  mid.write('BIN\0', 4)
  return Buffer.concat([head, text, mid, ...chunks])
}
