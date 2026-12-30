import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import jpeg from 'jpeg-js'
import { Box3, Raycaster, Vector3, PerspectiveCamera } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { Walk, stops } from '../src/world.ts'
import { patch, patches, stairs } from '../src/nav-patches.ts'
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
  assert.equal(lock.model.sha256, 'd64b98fb78ef701c3f790b644501e6d68bddc8ec711eeace17ea048f6bdbc3af')
  assert.equal(input.toString('ascii', 0, 4), 'glTF')
  assert.equal(input.readUInt32LE(4), 2)
  assert.equal(input.readUInt32LE(8), input.length)
  const json = JSON.parse(input.toString('utf8', 20, 20 + input.readUInt32LE(12)))
  assert.equal(json.meshes.length, 44)
  assert.equal(json.nodes.length, 45)
  assert.equal(json.materials.length, 23)
  assert.equal(json.images.length, 21)
  assert(json.images.every((i) => i.bufferView != null && !i.uri))
  assert(json.buffers.every((b) => !b.uri))
  assert.equal(json.cameras.length, 1)
  assert.equal(json.animations.length, 1)
  assert(json.materials.every((m) => m.extensions.KHR_materials_unlit))
})
test('Model özgün GLB dosyasından üretilir, bahçe ve garaj dışındaki her şey aynı baytlardır', () => {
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
  assert.deepEqual([...changed].sort(), [
    'Arka bahçe',
    'Cephe ve giriş avlusu',
    'Garaj ve atölye',
    'Zemin | Yapı',
  ])
  // The house itself only gets the new light on the wall it shares with the garage and on the
  // corner where the old fireplace stood.
  const house = old.nodes.find((n) => n.name === 'Zemin | Yapı'),
    corners = ([json, a, bytes], size) => {
      const step = json.bufferViews[a.bufferView].byteStride ?? size
      return Array.from({ length: a.count }, (_, k) => {
        const from = (a.byteOffset ?? 0) + k * step
        return bytes.toString('hex', from, from + size)
      }).join()
    }
  for (const { indices, attributes } of old.meshes[house.mesh].primitives) {
    assert(before(indices)[2].equals(after(indices)[2]), 'ev üçgenleri')
    for (const [i, size] of [
      [attributes.POSITION, 12],
      [attributes.TEXCOORD_0, 8],
    ])
      assert(corners(before(i), size) === corners(after(i), size), 'ev geometrisi')
  }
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
  assert.equal(primitives, 187)
  assert.equal(triangles, 1434287)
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
  const [garden, drive, shutter, sauna, hot] = new Gates().all
  for (const leaf of [...garden.leaves, ...drive.leaves]) {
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
  for (const { line, turned, leaves } of [sauna, hot]) {
    const [leaf] = leaves,
      mesh = gltf.scene.getObjectByName(leaf.node),
      at = [mesh.position.x * 100 + 470, mesh.position.z * 100 + 425].map(Math.round)
    assert.deepEqual(turned ? at.reverse() : at, [leaf.x, line], leaf.node)
    const { min, max } = new Box3().setFromObject(mesh),
      far = turned
        ? (leaf.way > 0 ? max.z : min.z) * 100 + 425
        : (leaf.way > 0 ? max.x : min.x) * 100 + 470
    // A hand's gap to the frame is part of the length.
    assert(Math.abs(far - leaf.x - leaf.way * leaf.length) < 1.5, leaf.node + ' boyu')
    // Neither the sill nor the floor is touched while the door turns.
    assert(min.y > -0.33 && max.y > 1.5, leaf.node + ' yüksekliği ' + [min.y, max.y])
    mesh.removeFromParent()
  }
  // The shutter closes the whole opening, and fully up it leaves room to walk below.
  const curtain = gltf.scene.getObjectByName(shutter.nodes[0]),
    hung = new Box3().setFromObject(curtain)
  assert.deepEqual(
    [hung.min.x, hung.max.x, hung.min.y].map((v, k) => Math.round(v * 100 + (k < 2 ? 470 : 0))),
    [shutter.from - 2, shutter.to + 2, -44],
  )
  assert(hung.max.y > 2.06, 'kepenk kutuya ulaşmıyor')
  assert.equal(Math.round(curtain.position.z * 100 + 425), shutter.line)
  assert(hung.min.y * 100 + shutter.clear > -44 + 180, 'kepenk altı boyu')
  curtain.removeFromParent()
  // No window is left in the garage. Every look outward ends on a wall.
  for (const [x, y] of [
    [-540, 250],
    [-540, 380],
    [-540, 530],
    [-240, 200],
    [-240, 700],
    [-130, 780],
  ])
    for (const [dx, dy] of [[-1, 0], [0, -1], ...(x > -190 ? [[0, 1]] : [])])
      for (const z of [30, 110, 190]) {
        ray.set(
          new Vector3((x - 470) / 100, z / 100, (y - 425) / 100),
          new Vector3(dx, 0, dy).normalize(),
        )
        const wall = ray.intersectObject(gltf.scene, true)[0]
        assert(wall, 'garaj duvarı ' + [x, y, dx, dy, z])
        const [wx, wy] = [wall.point.x * 100 + 470, wall.point.z * 100 + 425]
        assert(wx > -616 && wy > 52 && wy < 856, 'garajda açıklık ' + [x, y, dx, dy, z])
      }
  // Nothing taller than a split log may stand on walkable ground.
  const solid = new Vector3()
  for (const [name, high = Infinity, low = -0.33] of [
    ['Bahçe eşyaları'],
    ['Bahçe duvarı ve yollar'],
    ['Duvar lambaları'],
    // The store room is overhead and leaves may lean over the paths. Stems may not.
    ['Serender', 1.15],
    ['Mısır ve fasulye, ön', -0.2],
    ['Mısır ve fasulye, arka', -0.2],
    ['Salatalık ve domates', -0.2],
    ['Salatalık, biber ve lahana', -0.2],
    ['Garaj düzeni', 1.3],
    ['BMW 218i Gran Coupe', 1.3],
    // The floor of the sauna lies at -0.33.
    ['Sauna', 1.3, -0.28],
    ['Sauna eşyaları', 1.3, -0.28],
    ['Odun kırma yeri'],
    // Its steps are meant to be walked on and are measured below.
    ['Sıcak havuz', 1.5],
    ['Sıcak havuz eşyaları', 1.5],
    ['Ateş çukuru'],
    ['Ateş çukuru eşyaları'],
    // The floor of the pavilion lies at -0.31.
    ['Çardak', 1.5, -0.26],
    ['Çardak eşyaları', 1.5, -0.26],
  ]) {
    const root = gltf.scene.children.find((o) => o.userData.name === name)
    let points = 0
    root.traverse((m) => {
      if (!m.isMesh) return
      const at = m.geometry.attributes.position
      for (let i = 0; i < at.count; i++) {
        solid.fromBufferAttribute(at, i)
        if (solid.y < low || solid.y > high) continue
        points++
        const [x, y] = [solid.x * 100 + 470, solid.z * 100 + 425]
        if (y > stairs.at[1] && Math.hypot(x - stairs.at[0], y - stairs.at[1]) < 214) continue
        assert.equal(w.ground(x, y, -49), -2000, name + ' yürünen yerde ' + [x, y, solid.y * 100])
      }
    })
    assert(points > 500, name)
  }
  // The steps of the hot tub: the treads of the model and those of the walk grid, up to its rim.
  stairs.z.forEach((z, k) => {
    for (const a of [-0.38, 0, 0.38])
      for (const r of [stairs.r[k] + 5, stairs.r[k + 1] - 5]) {
        const [x, y] = [stairs.at[0] + r * Math.sin(a), stairs.at[1] + r * Math.cos(a)]
        ray.set(new Vector3((x - 470) / 100, 1.5, (y - 425) / 100), new Vector3(0, -1, 0))
        const tread = 150 - ray.intersectObject(gltf.scene, true)[0].distance * 100
        assert(Math.abs(tread - z) < 1.5, 'basamak ' + [k, a, r, tread])
        assert.equal(w.ground(x, y, z), z, 'basamak zemini ' + [k, a, r])
      }
  })
  // Between the sauna and the garden wall behind it there is room for one person.
  for (const y of [-1560, -1400, -1200, -1000, -860]) {
    const gap = [-1, 1].reduce((sum, way) => {
      ray.set(new Vector3((-1407 - 470) / 100, 0, (y - 425) / 100), new Vector3(way, 0, 0))
      return sum + ray.intersectObject(gltf.scene, true)[0].distance * 100
    }, 0)
    assert(gap > 75 && gap < 95, 'sauna arkası ' + [y, gap])
  }
  // Every opened area needs a real floor at its height and standing headroom.
  for (const { name, x, y, z } of patches)
    for (const px of [x[0], (x[0] + x[1]) / 2, x[1]])
      for (const py of [y[0], (y[0] + y[1]) / 2, y[1]]) {
        // Something added later may stand here. Then the ground is closed again.
        const level = w.ground(px, py, z)
        if (level === -2000) continue
        const from = new Vector3((px - 470) / 100, (level + 100) / 100, (py - 425) / 100)
        ray.set(from, new Vector3(0, -1, 0))
        const floor = ray.intersectObject(gltf.scene, true)[0]
        const height = level + 100 - floor?.distance * 100
        assert(
          [z, level].some((h) => Math.abs(h - height) < 3),
          name + ' zemini ' + [px, py, height],
        )
        ray.set(from, new Vector3(0, 1, 0))
        const above = ray.intersectObject(gltf.scene, true)[0]
        assert(!above || above.distance > 0.8, name + ' tavanı ' + [px, py, above?.distance])
      }
})
