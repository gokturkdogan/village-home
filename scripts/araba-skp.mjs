// Reads a SketchUp file (.skp, 2021 and later): a zip behind a short head. In it `model.dat` holds the
// shapes as records of a kind, a length and what belongs to them, which may be records again. Only what
// a car needs is read: points, edges, faces with their paint and place in the picture, and where each
// group stands.
import { unzipSync } from 'fflate'

const INCH = 0.0254,
  // Kinds of records. A name is a number of the file.
  FILE = 0x1f4,
  PAINTS = [0x1f7, 0x30d4, 0x30d5],
  GROUPS = [0x1f9, 0x1770, 0x1771],
  TOP = [0x1f6, 0x1388],
  CONTENT = 0x1388,
  TITLE = 0x157e,
  POINTS = 0x1389,
  EDGES = 0x138a,
  FACES = 0x138b,
  // Groups and pictures that stand in a group.
  PLACED = [0x138d, 0x1390],
  COMMON = 0x7d0,
  NAME = [0x5dc, 0x5de],
  PICTURE = [0x5dc, 0x5dd, 0x36b1, 0x36b2, 0x2710, 0x2711, 0x2713, 0x2715],
  SMOOTH = 8
const cross = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ],
  unit = (a) => {
    const l = Math.hypot(...a) || 1
    return a.map((v) => v / l)
  },
  dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]

// Every face of the model in its place, in metres with z up, as `{ group, paint, points, turns, spots }`:
// three or more corners, the direction at each of them, and its place in the picture, from the upper
// left corner.
export function openSkp(file) {
  const zip = unzipSync(file.subarray(file.indexOf('PK\x03\x04', 0, 'latin1'))),
    data = Buffer.from(zip['model.dat']),
    kids = ([, from, long]) => {
      const out = []
      for (let at = from; at < from + long; ) {
        const size = data.readUInt32LE(at + 2)
        out.push([data.readUInt16LE(at), at + 6, size])
        at += 6 + size
      }
      return out
    },
    get = (record, ...path) => {
      for (const kind of path) record = record && kids(record).find((k) => k[0] === kind)
      return record
    },
    all = (record, ...path) => {
      const found = get(record, ...path)
      return found ? kids(found) : []
    },
    whole = (record) => record && data.readUIntLE(record[1], record[2]),
    text = ([, from, long]) => data.toString('utf8', from, from + long),
    reals = ([, from, long]) =>
      Array.from({ length: long / 8 }, (_, k) => data.readDoubleLE(from + k * 8)),
    root = get([0, 0, data.length], FILE),
    paints = new Map(all(root, ...PAINTS).map((p) => [whole(get(p, ...NAME)), text(get(p, 0x32cc))]))

  // The paints: colour, how clear, and the picture with its size.
  const colours = new Map()
  for (const [path, bytes] of Object.entries(zip)) {
    if (!/^materials\/.*\/material\.xml$/.test(path)) continue
    const xml = Buffer.from(bytes).toString('utf8'),
      [head] = xml.match(/<mat:material [^>]*>/),
      value = (key, from = head) => from.match(new RegExp(` ${key}="([^"]*)"`))?.[1],
      own = xml.match(/<mat:texture [^>]*>/)?.[0],
      name = own && value('textureFilename', own).split('\\').pop()
    colours.set(value('name'), {
      colour: ['Red', 'Green', 'Blue'].map((k) => Number(value('color' + k)) / 255),
      clear: value('useTrans') === '1' ? Number(value('trans')) : 1,
      picture: name,
      size: own && [Number(value('xScale', own)), Number(value('yScale', own))],
    })
  }
  const pictures = new Map(
    Object.entries(zip)
      .filter(([path]) => /^materials\/.*\.(png|jpg)$/.test(path))
      .map(([path, bytes]) => [path.split('/').pop(), Buffer.from(bytes)]),
  )

  const placed = (record) => {
      // A picture hangs one step deeper than a group.
      if (get(record, 0x1966)) return record
      for (const k of record[2] >= 6 ? kids(record) : []) {
        const found = k[0] !== COMMON && placed(k)
        if (found) return found
      }
    },
    groups = new Map()
  const read = (title, content) => {
    const points = new Map(
        all(content, POINTS).map((v) => [whole(get(v, ...NAME)), reals(get(v, 0x9c5))]),
      ),
      edges = new Map(
        all(content, EDGES).map((e) => [
          whole(get(e, COMMON, ...NAME)),
          {
            ends: [whole(get(e, 0xbb9)), whole(get(e, 0xbba))],
            smooth: (whole(get(e, COMMON, 0x7d3)) & SMOOTH) > 0,
            faces: [],
          },
        ]),
      ),
      faces = all(content, FACES).map((f) => {
        const way = reals(get(f, 0xdad)).slice(0, 3),
          paint = paints.get(whole(get(f, COMMON, 0x7d1))),
          around = all(f, 0xdae)
        if (around.length !== 1) throw new Error('Delikli yüzey okunmaz: ' + title)
        const uses = all(around[0], 0x1195).map((u) => ({
            edge: edges.get(whole(get(u, 0xfa1))),
            back: whole(get(u, 0xfa2)) ? 1 : 0,
          })),
          corners = uses.map(({ edge, back }) => edge.ends[back]),
          face = { title, way, paint, corners, uses },
          picture = get(f, COMMON, ...PICTURE)
        for (const { edge } of uses) edge.faces.push(face)
        if (colours.get(paint).picture) {
          // The picture lies flat on the plane of its face, the matrix tells where, and without
          // one it was never moved. Its axes are those
          // every face has: the first one level, the second one up the slope.
          const upright = Math.abs(way[0]) < 1 / 64 && Math.abs(way[1]) < 1 / 64,
            x = unit(cross(upright ? [0, 1, 0] : [0, 0, 1], way)),
            y = unit(cross(way, x)),
            [a, b, , c, d, , e, g, w] = picture ? reals(picture) : [1, 0, 0, 0, 1, 0, 0, 0, 1],
            whole = a * d - b * c,
            { size } = colours.get(paint)
          face.spots = corners.map((v) => {
            const [p, q] = [dot(points.get(v), x) * w - e, dot(points.get(v), y) * w - g],
              [s, t] = [(p * d - q * c) / whole, (q * a - p * b) / whole]
            return [s / size[0], -t / size[1]]
          })
        }
        return face
      })
    // Directions: around a point all faces count that hang together over soft edges, by their angle.
    for (const face of faces) {
      const many = face.corners.length
      face.turns = face.corners.map((v, k) => {
        const seen = new Set([face]),
          list = [face],
          sum = [0, 0, 0]
        for (const own of list) {
          const at = own.corners.indexOf(v),
            n = own.corners.length,
            p = points.get(v),
            one = unit(minus(points.get(own.corners[(at + 1) % n]), p)),
            two = unit(minus(points.get(own.corners[(at + n - 1) % n]), p)),
            angle = Math.acos(Math.max(-1, Math.min(1, dot(one, two))))
          for (let a = 0; a < 3; a++) sum[a] += own.way[a] * angle
          for (const { edge } of [own.uses[at], own.uses[(at + n - 1) % n]])
            if (edge.smooth)
              for (const next of edge.faces)
                if (!seen.has(next) && next.corners.includes(v)) {
                  seen.add(next)
                  list.push(next)
                }
        }
        return many && Math.hypot(...sum) > 1e-6 ? unit(sum) : face.way
      })
    }
    return {
      title,
      points,
      faces,
      places: PLACED.flatMap((kind) => all(content, kind))
        .map(placed)
        .filter(Boolean)
        .map((p) => ({ of: whole(get(p, 0x1967)), by: reals(get(p, 0x1966)) })),
    }
  }
  for (const d of all(root, ...GROUPS)) {
    const content = get(d, CONTENT)
    if (content) groups.set(whole(get(content, COMMON, ...NAME)), read(text(get(d, TITLE)), content))
  }
  const out = [],
    lay = ({ title, points, faces, places }, move, turn) => {
      for (const { paint, corners, turns, spots } of faces)
        out.push({
          group: title,
          paint,
          points: corners.map((v) => move(points.get(v)).map((c) => c * INCH)),
          turns: turns.map((n) => unit(turn(n))),
          spots,
        })
      for (const { of, by } of places) {
        // Three rows of a turn with its size, then the way, then what all is divided by.
        const turned = (p) =>
          [0, 3, 6].map((r) => (by[r] * p[0] + by[r + 1] * p[1] + by[r + 2] * p[2]) / by[12])
        lay(
          groups.get(of),
          (p) => move(turned(p).map((c, a) => c + by[9 + a] / by[12])),
          (n) => turn(turned(n)),
        )
      }
    }
  const same = (p) => p
  lay(read('', get(root, ...TOP)), same, same)
  return { faces: out, colours, pictures }
}
