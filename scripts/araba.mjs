// Makes assets/F44.glb, the car one drives, from the model the user gave. npm run araba
// The given file stays as it is. Its points, directions and materials are kept, the doors are cut out
// of the closed body and hang on hinges, and the lightest version of the same car joins for the view
// from afar. src/araba-model.ts draws it, src/araba.ts drives it.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { open, save } from './araba-glb.mjs'
import { HINGE, doors } from './araba-kapi.mjs'

export const SOURCE = {
  'assets/f44/F44-M235i.glb': 'dbac9a7d0a46e5b214db857a9ae9b46f36619dfb2722e85f17dc01b510570e43',
  'assets/f44/F44-M235i-LOD2.glb': '0ad8c24bcbb681bc23883efc1d40c7cd51259c02ad42a87e5ae07e27fcb2e4d1',
}
const TARGET = 'assets/F44.glb',
  sha = (bytes) => createHash('sha256').update(bytes).digest('hex')

export function build([whole, light]) {
  const car = open(whole),
    small = open(light),
    { nodes } = car.json,
    named = (name) => car.json.materials.findIndex((m) => m.name.includes(name)),
    at = (json, name) => json.nodes.findIndex((n) => n.name === name),
    shell = car.meshes[nodes[at(car.json, 'Coachwork')].mesh],
    cut = doors(shell, {
      paint: named('Misano'),
      trim: named('Trim'),
      glass: named('Solar'),
      glow: named('Ambiente'),
    })
  const keep = (k) => {
    const { name, translation, rotation, mesh, children = [] } = nodes[k]
    return {
      name,
      translation,
      rotation,
      parts: name === 'Coachwork' ? cut.body : mesh === undefined ? undefined : car.meshes[mesh],
      children: children.map(keep),
    }
  }
  const root = keep(at(car.json, 'F44'))
  for (const [tag, { side, name, parts }] of Object.entries(cut.doors)) {
    const [x, z] = HINGE[name],
      by = [x * side, 0, z]
    root.children.push({
      name: 'Door_' + tag,
      translation: by,
      parts: [...parts.values()].map((q) => ({ ...q, p: q.p.map((v, k) => v - by[k % 3]) })),
    })
  }
  // The same car from afar, in one piece: every part moved to its place.
  const far = new Map(),
    lay = (k, [dx, dy, dz]) => {
      const { translation: [x, y, z] = [0, 0, 0], rotation, mesh, children = [] } = small.json.nodes[k],
        shift = [dx + x, dy + y, dz + z],
        // Only the steering wheel is turned, around x.
        [s, c] = rotation ? [2 * rotation[0] * rotation[3], 1 - 2 * rotation[0] ** 2] : [0, 1],
        turn = (v) => {
          const q = Array.from(v)
          for (let a = 0; a < q.length; a += 3)
            [q[a + 1], q[a + 2]] = [q[a + 1] * c - q[a + 2] * s, q[a + 1] * s + q[a + 2] * c]
          return q
        }
      if (mesh !== undefined)
        for (const part of small.meshes[mesh]) {
          const material = named(small.json.materials[part.material].name)
          if (!far.has(material))
            far.set(material, { material, p: [], n: [], t: part.t ? [] : undefined, i: [] })
          const to = far.get(material),
            from = to.p.length / 3
          for (const [a, v] of turn(part.p).entries()) to.p.push(v + shift[a % 3])
          for (const v of turn(part.n)) to.n.push(v)
          if (to.t) for (const v of part.t) to.t.push(v)
          for (const v of part.i) to.i.push(v + from)
        }
      children.forEach((n) => lay(n, shift))
    }
  lay(at(small.json, 'F44'), [0, 0, 0])
  return save(car, [root, { name: 'Far', parts: [...far.values()] }])
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const files = Object.entries(SOURCE).map(([file, want]) => {
      const bytes = readFileSync(file)
      assert.equal(sha(bytes), want, file + ' değişti. Özgün dosyayı geri yükle.')
      return bytes
    }),
    out = build(files)
  writeFileSync(process.argv[2] ?? TARGET, out)
  const digest = sha(out)
  console.log(process.argv[2] ?? TARGET, out.length, 'bayt', digest, `araba-${digest.slice(0, 16)}.bin`)
}
