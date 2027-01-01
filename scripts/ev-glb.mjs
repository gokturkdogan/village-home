// Reads a GLB into plain parts in plan coordinates and writes such parts back. Pictures and
// materials keep their bytes.
const kinds = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array },
  width = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }

// Each part: p (plan centimetres), t (texture), c (four colour bytes per point), i (triangles).
// What shines, the cars of the village, also has n (the direction each point faces).
export function open(glb) {
  const size = glb.readUInt32LE(12),
    json = JSON.parse(glb.toString('utf8', 20, 20 + size)),
    bin = glb.subarray(28 + size)
  const read = (index) => {
    const a = json.accessors[index],
      v = json.bufferViews[a.bufferView],
      Kind = kinds[a.componentType],
      n = width[a.type],
      bytes = Kind.BYTES_PER_ELEMENT,
      step = v.byteStride ?? n * bytes,
      from = (v.byteOffset ?? 0) + (a.byteOffset ?? 0),
      out = new (Kind === Float32Array ? Float64Array : Kind)(a.count * n),
      f =
        'read' + { 1: 'UInt8', 2: 'UInt16LE', 4: Kind === Float32Array ? 'FloatLE' : 'UInt32LE' }[bytes]
    for (let k = 0; k < a.count; k++)
      for (let q = 0; q < n; q++) out[k * n + q] = bin[f](from + k * step + q * bytes)
    return out
  }
  const nodes = []
  for (const node of json.nodes) {
    if (node.mesh === undefined) continue
    // A turning part has its hinge as origin and keeps its points relative to it.
    const origin = node.translation && [
        node.translation[0] * 100 + 470,
        node.translation[2] * 100 + 425,
        node.translation[1] * 100,
      ],
      add = origin ? [0, 0, 0] : [470, 425, 0],
      parts = new Map()
    for (const q of json.meshes[node.mesh].primitives) {
      const at = read(q.attributes.POSITION),
        up = q.attributes.NORMAL !== undefined && read(q.attributes.NORMAL),
        p = new Float64Array(at.length)
      for (let k = 0; k < at.length; k += 3) {
        p[k] = at[k] * 100 + add[0]
        p[k + 1] = at[k + 2] * 100 + add[1]
        p[k + 2] = at[k + 1] * 100 + add[2]
      }
      const { name } = json.materials[q.material],
        piece = {
          p,
          t:
            q.attributes.TEXCOORD_0 === undefined
              ? new Float64Array((at.length / 3) * 2)
              : read(q.attributes.TEXCOORD_0),
          c: read(q.attributes.COLOR_0),
          i: read(q.indices),
          ...(up && { n: up.map((_, k) => up[k - (k % 3) + [0, 2, 1][k % 3]]) }),
        },
        before = parts.get(name)
      // save() writes a large surface in several pieces.
      if (before) {
        const from = before.p.length / 3
        piece.i = Uint32Array.from(piece.i, (v) => v + from)
        for (const k in piece) {
          const all = new (k === 'i' ? Uint32Array : piece[k].constructor)(
            before[k].length + piece[k].length,
          )
          all.set(before[k])
          all.set(piece[k], before[k].length)
          piece[k] = all
        }
      }
      parts.set(name, piece)
    }
    // Things that stand in many places are drawn once: [x, y, z, turn, size, r, g, b] each.
    const many = node.extensions?.EXT_mesh_gpu_instancing?.attributes
    let copies
    if (many) {
      const [t, r, s, c] = ['TRANSLATION', 'ROTATION', 'SCALE', '_COLOR_0'].map((k) => read(many[k]))
      copies = Array.from({ length: t.length / 3 }, (_, k) => [
        t[k * 3] * 100 + 470,
        t[k * 3 + 2] * 100 + 425,
        t[k * 3 + 1] * 100,
        -2 * Math.atan2(r[k * 4 + 1], r[k * 4 + 3]),
        s[k * 3],
        ...c.slice(k * 4, k * 4 + 3),
      ])
      for (const { p } of parts.values())
        for (let k = 0; k < p.length; k++) p[k] -= [470, 425, 0][k % 3]
    }
    nodes.push({ name: node.name, origin, parts, ...(copies && { copies }) })
  }
  return { json, bin, nodes }
}

export function save({ json: old, bin }, nodes) {
  const json = structuredClone(old),
    chunks = [],
    views = [],
    moved = new Map()
  let total = 0
  const add = (bytes, extra = {}) => {
    const pad = Buffer.alloc((4 - (bytes.length % 4)) % 4)
    views.push({ buffer: 0, byteOffset: total, byteLength: bytes.length, ...extra })
    chunks.push(bytes, pad)
    total += bytes.length + pad.length
    return views.length - 1
  }
  // A view of the original file that is still in use.
  const keep = (index) => {
    if (!moved.has(index)) {
      const { byteOffset = 0, byteLength, buffer, ...rest } = old.bufferViews[index]
      moved.set(index, add(bin.subarray(byteOffset, byteOffset + byteLength), rest))
    }
    return moved.get(index)
  }
  // New pictures bring their own bytes.
  for (const image of json.images) {
    image.bufferView = image.bytes ? add(Buffer.from(image.bytes)) : keep(image.bufferView)
    delete image.bytes
  }
  const accessors = [],
    accessor = (index) =>
      accessors.push({ ...old.accessors[index], bufferView: keep(old.accessors[index].bufferView) }) - 1
  for (const { samplers } of json.animations)
    for (const s of samplers) {
      s.input = accessor(s.input)
      s.output = accessor(s.output)
    }
  const data = (array, type, target, extra = {}) =>
    accessors.push({
      bufferView: add(Buffer.from(array.buffer, array.byteOffset, array.byteLength), { target }),
      componentType: +Object.keys(kinds).find((k) => kinds[k] === array.constructor),
      count: array.length / width[type],
      type,
      ...extra,
    }) - 1
  json.meshes = []
  const rest = json.nodes.filter((n) => n.mesh === undefined)
  json.nodes = []
  for (const { name, origin, parts, copies } of nodes) {
    const add3 = origin || copies ? [0, 0, 0] : [470, 425, 0],
      primitives = []
    for (const [material, part] of parts) {
      if (!part.i.length) continue
      const id = json.materials.findIndex((m) => m.name === material)
      if (id < 0) throw new Error('Malzeme yok: ' + material)
      // A surface of plain colour needs no place in a picture. Only what shines keeps its two numbers
      // there, see src/koy-isik.ts. Without them many points are equal and the file is much smaller.
      const flat =
          !json.materials[id].pbrMetallicRoughness?.baseColorTexture &&
          !(part.n && part.t.some(Boolean)),
        whole = weld(flat ? { ...part, t: new Float32Array(part.t.length) } : part)
      for (const { p, t, c, i, n } of short(whole)) {
        const position = new Float32Array(p.length)
        for (let k = 0; k < p.length; k += 3) {
          position[k] = (p[k] - add3[0]) / 100
          position[k + 1] = (p[k + 2] - add3[2]) / 100
          position[k + 2] = (p[k + 1] - add3[1]) / 100
        }
        const min = [Infinity, Infinity, Infinity],
          max = [-Infinity, -Infinity, -Infinity]
        for (let k = 0; k < position.length; k++) {
          if (position[k] < min[k % 3]) min[k % 3] = position[k]
          if (position[k] > max[k % 3]) max[k % 3] = position[k]
        }
        primitives.push({
          attributes: {
            POSITION: data(position, 'VEC3', 34962, { min, max }),
            ...(!flat && { TEXCOORD_0: data(Float32Array.from(t), 'VEC2', 34962) }),
            COLOR_0: data(Uint8Array.from(c), 'VEC4', 34962, { normalized: true }),
            ...(n && {
              NORMAL: data(
                Float32Array.from(n, (_, k) => n[k - (k % 3) + [0, 2, 1][k % 3]]),
                'VEC3',
                34962,
              ),
            }),
          },
          indices: data(Uint16Array.from(i), 'SCALAR', 34963),
          material: id,
          mode: 4,
        })
      }
    }
    if (!primitives.length) continue
    json.meshes.push({ name, primitives })
    json.nodes.push({
      name,
      mesh: json.meshes.length - 1,
      ...(origin && {
        translation: [(origin[0] - 470) / 100, origin[2] / 100, (origin[1] - 425) / 100],
      }),
      ...(copies && {
        extensions: {
          EXT_mesh_gpu_instancing: {
            attributes: {
              TRANSLATION: data(
                Float32Array.from(
                  copies.flatMap(([x, y, z]) => [(x - 470) / 100, z / 100, (y - 425) / 100]),
                ),
                'VEC3',
              ),
              // The plan mirrors the model, a turn runs the other way.
              ROTATION: data(
                Float32Array.from(
                  copies.flatMap(([, , , a]) => [0, Math.sin(-a / 2), 0, Math.cos(a / 2)]),
                ),
                'VEC4',
              ),
              SCALE: data(Float32Array.from(copies.flatMap(([, , , , s]) => [s, s, s])), 'VEC3'),
              _COLOR_0: data(
                Uint8Array.from(
                  copies.flatMap(([, , , , , r, g, b]) => [r, g, b, 255].map(Math.round)),
                ),
                'VEC4',
                undefined,
                { normalized: true },
              ),
            },
          },
        },
      }),
    })
  }
  // The tour camera of the original file stays, with its animation.
  const camera = json.nodes.push(...rest) - 1
  for (const { channels } of json.animations) for (const c of channels) c.target.node = camera
  json.scenes[0].nodes = json.nodes.map((_, k) => k)
  Object.assign(json, { bufferViews: views, accessors })
  if (nodes.some((n) => n.copies))
    json.extensionsUsed = [...new Set([...json.extensionsUsed, 'EXT_mesh_gpu_instancing'])]
  if (json.textures.some((t) => t.extensions?.EXT_texture_webp))
    json.extensionsUsed = [...new Set([...json.extensionsUsed, 'EXT_texture_webp'])]
  json.buffers = [{ byteLength: total }]
  let text = Buffer.from(JSON.stringify(json))
  text = Buffer.concat([text, Buffer.alloc((4 - (text.length % 4)) % 4, 32)])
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

// A number for a point takes two bytes as long as there are no more than 65535 of them, and four above.
// A larger surface is written in several pieces.
function short(part) {
  if (part.p.length / 3 <= 65535) return [part]
  const pieces = []
  let now, known
  for (let k = 0; k < part.i.length; k += 3) {
    if (!now || now.p.length / 3 > 65532) {
      pieces.push((now = { p: [], t: [], c: [], i: [], ...(part.n && { n: [] }) }))
      known = new Map()
    }
    for (const v of part.i.slice(k, k + 3)) {
      if (!known.has(v)) {
        known.set(v, now.p.length / 3)
        for (let q = 0; q < 3; q++) now.p.push(part.p[v * 3 + q])
        now.t.push(part.t[v * 2], part.t[v * 2 + 1])
        for (let q = 0; q < 4; q++) now.c.push(part.c[v * 4 + q])
        if (now.n) for (let q = 0; q < 3; q++) now.n.push(part.n[v * 3 + q])
      }
      now.i.push(known.get(v))
    }
  }
  return pieces
}

// Drops points that no triangle uses and joins equal ones. The points stand in a table by a number
// made of all their values, equal ones are found there without writing keys.
function weld({ p, t, c, i, n }) {
  const known = new Int32Array(p.length / 3).fill(-1),
    out = { p: [], t: [], c: [], i: new Array(i.length), ...(n && { n: [] }) },
    words = n ? 9 : 6,
    f = new Float32Array(words),
    now = new Uint32Array(f.buffer),
    size = 2 ** Math.ceil(Math.log2(Math.max(16, (p.length / 3) * 2))),
    table = new Int32Array(size).fill(-1),
    seen = new Uint32Array((p.length / 3) * words)
  let count = 0
  for (let k = 0; k < i.length; k++) {
    const v = i[k]
    if (known[v] >= 0) {
      out.i[k] = known[v]
      continue
    }
    f[0] = p[v * 3]
    f[1] = p[v * 3 + 1]
    f[2] = p[v * 3 + 2]
    f[3] = t[v * 2]
    f[4] = t[v * 2 + 1]
    for (let q = 0; n && q < 3; q++) f[5 + q] = n[v * 3 + q]
    now[words - 1] = c[v * 4] | (c[v * 4 + 1] << 8) | (c[v * 4 + 2] << 16) | (c[v * 4 + 3] << 24)
    let h = 2166136261
    for (let q = 0; q < words; q++) {
      h = Math.imul(h ^ now[q], 16777619)
      h ^= h >>> 15
    }
    let at = h & (size - 1),
      id
    for (; (id = table[at]) >= 0; at = (at + 1) & (size - 1)) {
      let same = 0
      while (same < words && seen[id * words + same] === now[same]) same++
      if (same === words) break
    }
    if (id < 0) {
      id = table[at] = count++
      seen.set(now, id * words)
      out.p.push(p[v * 3], p[v * 3 + 1], p[v * 3 + 2])
      out.t.push(t[v * 2], t[v * 2 + 1])
      out.c.push(c[v * 4], c[v * 4 + 1], c[v * 4 + 2], c[v * 4 + 3])
      if (n) out.n.push(n[v * 3], n[v * 3 + 1], n[v * 3 + 2])
    }
    out.i[k] = known[v] = id
  }
  return out
}
