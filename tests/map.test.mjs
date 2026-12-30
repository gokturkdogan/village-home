import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import jpeg from 'jpeg-js'
import { Box3, Raycaster, Vector3, PerspectiveCamera } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { Walk, stops } from '../src/world.ts'
import { patch, patches } from '../src/nav-patches.ts'
import { Gates } from '../src/gates.ts'
import { SOURCE, build } from '../scripts/avlu.mjs'
const input = readFileSync('assets/Dag-Evi-2.glb')
const lock = JSON.parse(readFileSync('world.lock.json', 'utf8'))
test('Ev modeli, yürüyüş ağı ve dağ dokusu kilit kaydıyla aynı', () => {
  for (const rec of Object.values(lock)) {
    const data = readFileSync('assets/' + rec.source)
    assert.equal(data.length, rec.bytes)
    assert.equal(createHash('sha256').update(data).digest('hex'), rec.sha256)
  }
  assert.equal(lock.model.sha256, '852946cb9f2add751a1c242d2370f211aad937f41442abc401aa0b8c3802e451')
  assert.equal(input.toString('ascii', 0, 4), 'glTF')
  assert.equal(input.readUInt32LE(4), 2)
  assert.equal(input.readUInt32LE(8), input.length)
  const json = JSON.parse(input.toString('utf8', 20, 20 + input.readUInt32LE(12)))
  assert.equal(json.meshes.length, 27)
  assert.equal(json.nodes.length, 28)
  assert.equal(json.materials.length, 23)
  assert.equal(json.images.length, 21)
  assert(json.images.every((i) => i.bufferView != null && !i.uri))
  assert(json.buffers.every((b) => !b.uri))
  assert.equal(json.cameras.length, 1)
  assert.equal(json.animations.length, 1)
  assert(json.materials.every((m) => m.extensions.KHR_materials_unlit))
})
test('Model özgün GLB dosyasından üretilir, avlu dışındaki her şey aynı baytlardır', () => {
  // build() also refuses an original whose own SHA-256 differs.
  const source = readFileSync(SOURCE)
  assert(build(source).equals(input), 'npm run model çıktısı kayıtlı modelden farklı')
  const read = (glb) => {
    const size = glb.readUInt32LE(12),
      json = JSON.parse(glb.toString('utf8', 20, 20 + size))
    return (index) => {
      const a = json.accessors[index],
        v = json.bufferViews[a.bufferView],
        from = 28 + size + (v.byteOffset ?? 0)
      return [json, a, glb.subarray(from, from + v.byteLength)]
    }
  }
  const before = read(source),
    after = read(input),
    changed = new Set()
  const [old] = before(0),
    [now] = after(0)
  for (const node of old.nodes) {
    assert.deepEqual(
      now.nodes.find((n) => n.name === node.name),
      node,
    )
    if (node.mesh === undefined) continue
    for (const p of old.meshes[node.mesh].primitives)
      for (const i of [p.indices, ...Object.values(p.attributes)]) {
        const [, a, x] = before(i),
          [, b, y] = after(i)
        if (!x.equals(y) || a.count !== b.count) changed.add(node.name)
      }
  }
  assert.deepEqual([...changed], ['Cephe ve giriş avlusu'])
  assert.deepEqual([now.materials, now.images, now.textures], [old.materials, old.images, old.textures])
})
test('Three.js geometriyi, renkleri ve 21 JPEG dokuyu okuyabiliyor', async (t) => {
  // Node has no DOM. Use a real JPEG decoder only for the ImageBitmap boundary.
  const oldSelf = globalThis.self,
    oldBitmap = globalThis.createImageBitmap
  t.after(() => {
    globalThis.self = oldSelf
    globalThis.createImageBitmap = oldBitmap
  })
  globalThis.self = globalThis
  let count = 0
  globalThis.createImageBitmap = async (blob) => {
    const image = jpeg.decode(new Uint8Array(await blob.arrayBuffer()), {
      useTArray: true,
      tolerantDecoding: false,
    })
    assert(image.width > 64 && image.height > 64)
    count++
    return image
  }
  const gltf = await new GLTFLoader().parseAsync(new Uint8Array(input).buffer, '')
  assert.equal(gltf.animations[0].duration, 195)
  assert.equal(count, 21)
  let primitives = 0,
    triangles = 0,
    mapCount = 0
  gltf.scene.updateMatrixWorld(true)
  gltf.scene.traverse((m) => {
    if (!m.isMesh) return
    assert(m.isMesh)
    primitives++
    assert(m.material.isMeshBasicMaterial)
    assert(m.geometry.attributes.color.normalized)
    assert(m.geometry.attributes.uv)
    if (m.material.map?.image?.width) mapCount++
    triangles += m.geometry.index.count / 3
  })
  assert(mapCount > 20)
  assert.equal(primitives, 140)
  assert.equal(triangles, 1003058)
  const w = new Walk(patch(new Int16Array(readFileSync('assets/walk.bin').buffer)))
  const ray = new Raycaster(),
    cam = new PerspectiveCamera(61, 16 / 9, 0.022, 135)
  for (const [i, stop] of stops.entries()) {
    w.goto(i)
    cam.position.set((w.x - 470) / 100, w.eye / 100, (w.y - 425) / 100)
    cam.rotation.set(w.pitch, -w.yaw, 0, 'YXZ')
    cam.updateMatrixWorld()
    ray.set(cam.position, new Vector3(0, -1, 0))
    const ground = ray.intersectObject(gltf.scene, true)[0]
    assert(
      ground && ground.distance > 0.55 && ground.distance <= 1.62,
      stop[0] + ' zemini ' + ground?.distance,
    )
    ray.set(cam.position, cam.getWorldDirection(new Vector3()))
    const hit = ray.intersectObject(gltf.scene, true)[0]
    assert(!hit || hit.distance > 0.26, stop[0] + ' bakışı bir nesnede ' + hit?.distance)
  }
  // The leaves turn with src/gates.ts and are measured on their own.
  const leaves = new Gates().all.flatMap((g) => g.leaves)
  for (const leaf of leaves) {
    const mesh = gltf.scene.getObjectByName(leaf.node)
    assert.deepEqual(
      [mesh.position.x * 100 + 470, mesh.position.z * 100 + 425].map(Math.round),
      [leaf.x, 1620],
      leaf.node,
    )
    const box = new Box3().setFromObject(mesh),
      far = leaf.way > 0 ? box.max.x : box.min.x
    assert(Math.abs(far * 100 + 470 - leaf.x - leaf.way * leaf.length) < 0.5, leaf.node + ' boyu')
    mesh.removeFromParent()
  }
  // Nothing taller than a split log may stand on walkable ground.
  const solid = new Vector3()
  for (const [name, high = Infinity] of [
    ['Bahçe eşyaları'],
    ['Bahçe duvarı ve yollar'],
    ['Duvar lambaları'],
    // The store room is overhead and leaves may lean over the paths. Stems may not.
    ['Serender', 1.15],
    ['Mısır ve fasulye, ön', -0.2],
    ['Mısır ve fasulye, arka', -0.2],
    ['Salatalık ve domates', -0.2],
    ['Salatalık, biber ve lahana', -0.2],
  ]) {
    const root = gltf.scene.children.find((o) => o.userData.name === name)
    let points = 0
    root.traverse((m) => {
      if (!m.isMesh) return
      const at = m.geometry.attributes.position
      for (let i = 0; i < at.count; i++) {
        solid.fromBufferAttribute(at, i)
        if (solid.y < -0.33 || solid.y > high) continue
        points++
        const [x, y] = [solid.x * 100 + 470, solid.z * 100 + 425]
        assert.equal(w.ground(x, y, -49), -2000, name + ' yürünen yerde ' + [x, y, solid.y * 100])
      }
    })
    assert(points > 500, name)
  }
  // Every opened area needs a real floor at its height and standing headroom.
  for (const { name, x, y, z } of patches)
    for (const px of [x[0], (x[0] + x[1]) / 2, x[1]])
      for (const py of [y[0], (y[0] + y[1]) / 2, y[1]]) {
        // Something added later may stand here. Then the ground is closed again.
        if (w.ground(px, py, z) === -2000) continue
        const from = new Vector3((px - 470) / 100, (z + 100) / 100, (py - 425) / 100)
        ray.set(from, new Vector3(0, -1, 0))
        const floor = ray.intersectObject(gltf.scene, true)[0]
        assert(floor && Math.abs(floor.distance - 1) < 0.03, name + ' zemini ' + [px, py])
        ray.set(from, new Vector3(0, 1, 0))
        const above = ray.intersectObject(gltf.scene, true)[0]
        assert(!above || above.distance > 0.8, name + ' tavanı ' + [px, py, above?.distance])
      }
})
