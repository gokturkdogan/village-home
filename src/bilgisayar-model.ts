// Draws the computer of the study: light and blades in its case, both small screens there and the
// three on the desk. src/bilgisayar.ts knows where they are and what the machine does, src/masaustu.ts
// and src/masaustu-yan.ts paint the sheets.
import {
  Box3,
  BufferGeometry,
  CanvasTexture,
  CircleGeometry,
  Color,
  Float32BufferAttribute,
  Frustum,
  Group,
  LinearMipmapLinearFilter,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  RingGeometry,
  SRGBColorSpace,
  ShaderMaterial,
  Vector3,
  type Object3D,
  type PerspectiveCamera,
} from 'three'
import photo from './acilis-dag-yatay.jpg'
import emblem from './logo.svg?raw'
import { BLADE, FANS, FLOOR, HALF, PANELS, SCREENS, TOWER, type Study } from './bilgisayar.ts'
import { Gate, type Gates } from './gates.ts'
import { Pen } from './masaustu-cizim.ts'
import { Disk } from './masaustu-dosya.ts'
import { ROUND, SIDE, STRIP, gauges, round, strip, wall } from './masaustu-yan.ts'
import { Desktop, type Door } from './masaustu.ts'
import { DEG } from './world.ts'

const metres = (x: number, y: number, z: number) =>
  new Vector3((x - 470) / 100, z / 100, (y - 425) / 100)
// The light of the case: every colour turned on by a part of the circle, all in one, or out.
const HUES = `uniform float uGlow,uShift,uHue;uniform bool uPlain;
vec3 rainbow(float h){return clamp(abs(fract(h+vec3(0.,.6667,.3333))*6.-3.)-1.,0.,1.);}
vec3 shine(vec3 c){
 float most=max(c.r,max(c.g,c.b)),least=min(c.r,min(c.g,c.b)),d=most-least;
 if(d>.1*most){
  float h=most==c.r?(c.g-c.b)/d:most==c.g?2.+(c.b-c.r)/d:4.+(c.r-c.g)/d;
  c=least+d*rainbow(uPlain?uHue:h/6.+uShift);
 }
 // Without light the strips are milky plastic.
 return mix(vec3(.02)+.03*c,c,uGlow);
}`
type Uniforms = { [name: string]: { value: unknown } }

// The blades of all fans in one piece. What turns is only the picture on a ring.
function blades(uniforms: Uniforms) {
  const place: number[] = [],
    spot: number[] = [],
    kind: number[] = []
  for (const { at, r, side, hue } of FANS) {
    const edge = r - BLADE.rim,
      ring = new RingGeometry(BLADE.from, edge, 40, 1).toNonIndexed().getAttribute('position')
    for (let k = 0; k < ring.count; k++) {
      const [u, v] = [ring.getX(k), ring.getY(k)],
        [x, y, z] = side ? [at[0] - 0.42, at[1] + u, at[2] + v] : [at[0] + u, at[1] + 0.42, at[2] + v]
      place.push(...metres(TOWER.x + x, TOWER.y + y, TOWER.z + z).toArray())
      spot.push(u, v)
      kind.push(edge, hue, +side)
    }
  }
  const shape = new BufferGeometry()
  shape.setAttribute('position', new Float32BufferAttribute(place, 3))
  shape.setAttribute('spot', new Float32BufferAttribute(spot, 2))
  shape.setAttribute('kind', new Float32BufferAttribute(kind, 3))
  return new Mesh(
    shape,
    new ShaderMaterial({
      uniforms,
      vertexShader: `attribute vec2 spot;attribute vec3 kind;varying vec2 vSpot;varying vec3 vKind;
void main(){vSpot=spot;vKind=kind;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `${HUES}
uniform vec2 uTurn,uBlur;varying vec2 vSpot;varying vec3 vKind;
void main(){
 float k=clamp((length(vSpot)-${BLADE.from.toFixed(2)})/(vKind.x-${BLADE.from.toFixed(2)}),0.,1.),
  around=atan(vSpot.y,vSpot.x),
  turn=vKind.z>.5?uTurn.y:uTurn.x,
  soft=.03+.34*(vKind.z>.5?uBlur.y:uBlur.x),
  // Swept blades, each fills most of its share of the circle.
  w=fract((around+turn+.9*k)*${BLADE.count.toFixed(1)}/6.28318531),
  blade=smoothstep(0.,soft,w)*(1.-smoothstep(.8-soft,.8,w));
 vec3 ring=shine(rainbow(around/6.28318531+vKind.y)),
  steel=vec3(.016,.017,.021)*(.35+1.2*uGlow)+ring*uGlow*(.05+.5*k*k*k);
 gl_FragColor=vec4(mix(vec3(.0015),steel*(.45+.75*w),blade),1.);
 #include <colorspace_fragment>
}`,
    }),
  )
}

// A sheet and the face it lies on.
class Sheet {
  pen?: Pen
  mesh: Mesh<BufferGeometry, MeshBasicMaterial>
  size: readonly [number, number]
  scale: number
  stale = true
  constructor(shape: BufferGeometry, size: readonly [number, number], scale = 1) {
    this.mesh = new Mesh(shape, new MeshBasicMaterial({ fog: false, toneMapped: false }))
    this.size = size
    this.scale = scale
  }
  // The canvas is made when it is needed for the first time.
  paint(draw: (pen: Pen) => void) {
    const { material } = this.mesh
    if (!this.pen) {
      const canvas = document.createElement('canvas')
      canvas.width = this.size[0] * this.scale
      canvas.height = this.size[1] * this.scale
      const g = canvas.getContext('2d', { alpha: false })
      if (!g) return
      this.pen = new Pen(g)
      const map = new CanvasTexture(canvas)
      map.colorSpace = SRGBColorSpace
      map.minFilter = LinearMipmapLinearFilter
      map.generateMipmaps = true
      map.anisotropy = 4
      material.map = map
      material.needsUpdate = true
    }
    const { g } = this.pen
    g.setTransform(this.scale, 0, 0, this.scale, 0, 0)
    draw(this.pen)
    material.map!.needsUpdate = true
    this.stale = false
  }
}

const SHELF = 'dag-evi-bilgisayar'
// A private window may keep nothing. Then the files last as long as the page.
const shelf = {
  load: () => localStorage.getItem(SHELF),
  save: (all: string) => localStorage.setItem(SHELF, all),
}
// From elsewhere in the house or the garden nobody looks at the screens.
const NEAR = 900
export function createComputer(
  house: Object3D,
  study: Study,
  gates: Gates,
  camera: PerspectiveCamera,
  touch: boolean,
) {
  const { machine, walker } = study,
    all = new Group(),
    uniforms: Uniforms = {
      uGlow: { value: 0 },
      uShift: { value: 0 },
      uHue: { value: 0 },
      uPlain: { value: false },
      uTurn: { value: [0, 0] },
      uBlur: { value: [0, 0] },
    },
    // What stands in the case is dark without its light.
    steel = new Color()
  const own = (name: string, set: (m: MeshBasicMaterial) => void) => {
    const node = house.getObjectByName(name)
    if (!node) throw new Error('Beklenen ev modeli doğrulanamadı.')
    node.traverse((o) => {
      if (!(o instanceof Mesh)) return
      o.material = (o.material as MeshBasicMaterial).clone()
      set(o.material)
    })
  }
  own('bilgisayar-ic', (m) => (m.color = steel))
  own('bilgisayar-isik', (m) => {
    m.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms)
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\n' + HUES)
        .replace(
          '#include <color_fragment>',
          '#include <color_fragment>\n diffuseColor.rgb=shine(diffuseColor.rgb);',
        )
    }
    m.customProgramCacheKey = () => 'bilgisayar'
  })

  const ground = new Image(),
    logo = new Image(),
    ready = (picture: HTMLImageElement) => () =>
      picture.complete && picture.naturalWidth ? picture : undefined,
    doors = gates.all.flatMap((gate): Door[] =>
      // Cupboards are no doors.
      gate instanceof Gate && gate.out
        ? []
        : [{ name: gate.name, open: () => !!gate.goal, toggle: () => gate.toggle(walker) }],
    ),
    desktop = new Desktop(
      {
        machine,
        disk: new Disk(shelf),
        doors,
        now: () => new Date(),
        ground: ready(ground),
        logo: ready(logo),
      },
      touch ? [800, 450] : [1280, 720],
      touch,
    )
  const [left, middle, right] = SCREENS.map((at, k) => {
      const sheet = new Sheet(
          new PlaneGeometry((2 * HALF[0]) / 100, (2 * HALF[1]) / 100),
          k === 1 ? [desktop.wide, desktop.high] : SIDE,
          k === 1 ? (touch ? 1.6 : 1.5) : 1,
        ),
        { mesh } = sheet,
        turn = at.turn * DEG
      // A hair before the glass.
      mesh.position.copy(metres(at.x - 0.06 * Math.sin(turn), at.y + 0.06 * Math.cos(turn), at.z))
      mesh.rotation.y = -turn
      return sheet
    }),
    small = ([a, b]: readonly [number, number], [c, d]: readonly [number, number], x: number) => {
      const place = metres(TOWER.x + x - 0.05, TOWER.y + (a + b) / 2, TOWER.z + (c + d) / 2)
      return { place, wide: (b - a) / 100, high: (d - c) / 100 }
    },
    { cover, block } = PANELS,
    plate = small(cover.y, cover.z, cover.x),
    cap = small(block.y, block.z, block.x),
    label = new Sheet(new PlaneGeometry(plate.wide, plate.high), STRIP),
    face = new Sheet(new CircleGeometry(cap.wide / 2, 40), ROUND),
    screens = [left, middle, right],
    panels = [label, face]
  for (const [sheet, { place }] of [
    [label, plate],
    [face, cap],
  ] as const) {
    sheet.mesh.position.copy(place)
    sheet.mesh.rotation.y = -Math.PI / 2
  }
  all.add(blades(uniforms), ...[...screens, ...panels].map(({ mesh }) => mesh))
  all.name = all.userData.name = 'bilgisayar-ekran'
  house.add(all)

  const box = (...points: [number, number, number][]) =>
      new Box3().setFromPoints(points.map((p) => metres(...p))),
    [w, d, h] = TOWER.size,
    tower = box([TOWER.x, TOWER.y, TOWER.z], [TOWER.x + w, TOWER.y + d, TOWER.z + h]),
    desk = box([54, 170, FLOOR + 86], [266, 210, FLOOR + 130]),
    sight = new Frustum(),
    turned = new Matrix4()
  let power = machine.power,
    wait = [0, 0],
    // What of it the last picture showed.
    watched = { desk: false, tower: false }
  return {
    desktop,
    // One moment. Returns whether the picture shows something new of it.
    update(dt: number) {
      let fresh = study.update(dt)
      if (power !== machine.power) {
        // The pictures are fetched the first time it runs.
        if (!ground.src) {
          ground.src = photo
          ground.onload = logo.onload = () => {
            desktop.dirty = true
            right.stale = true
          }
          // Firefox draws no emblem that does not say how large it is.
          logo.src =
            'data:image/svg+xml,' +
            encodeURIComponent(emblem.replace('<svg ', '<svg width="480" height="492" '))
        }
        power = machine.power
        fresh = true
        for (const sheet of [...screens, ...panels]) sheet.stale = true
      }
      desktop.tick(dt)
      sight.setFromProjectionMatrix(
        turned.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
      )
      const near = Math.abs(walker.z - FLOOR) < 100 && Math.hypot(walker.x - 160, walker.y - 260) < NEAR
      watched = { desk: near && sight.intersectsBox(desk), tower: near && sight.intersectsBox(tower) }
      if (machine.moves && watched.tower) fresh = true
      wait = wait.map((t) => t - dt)
      if (!near || !machine.on) return fresh
      if (wait[0] <= 0) {
        wait[0] = 0.5
        left.stale = right.stale = label.stale = face.stale = true
      }
      // Who leans to the screen sees each step at once, from the chair a few in a second do.
      if (desktop.dirty && (study.close || wait[1] <= 0)) {
        wait[1] = 0.1
        middle.stale = true
      }
      const old = (sheets: Sheet[]) => sheets.some((s) => s.stale)
      return fresh || (watched.desk && old(screens)) || (watched.tower && old(panels))
    },
    // Right before the picture is drawn.
    pose() {
      const { light, clock, on, glow, rpm, card } = machine,
        lit = light.mode === 'kapalı' ? 0 : glow
      uniforms.uGlow.value = lit
      uniforms.uShift.value = (-clock * 0.06) % 1
      uniforms.uHue.value = light.hue
      uniforms.uPlain.value = light.mode === 'düz'
      uniforms.uTurn.value = machine.turn
      uniforms.uBlur.value = [rpm, card].map((v) => Math.min(1, v / 1900))
      steel.setScalar(0.3 + 0.7 * lit)
      for (const { mesh } of [...screens, ...panels]) mesh.visible = on
      if (!on) return
      const show = machine.power === 'açık',
        paint = (seen: boolean, sheet: Sheet, draw: (pen: Pen) => void) => {
          if (seen && sheet.stale) sheet.paint(draw)
        }
      paint(watched.desk, middle, ({ g }) => desktop.draw(g))
      // The others wake up with the desktop.
      left.mesh.visible = right.mesh.visible = show
      paint(watched.desk && show, left, (pen) => gauges(pen, desktop))
      paint(watched.desk && show, right, (pen) => wall(pen, desktop))
      paint(watched.tower, label, (pen) => strip(pen, machine))
      paint(watched.tower, face, (pen) => round(pen, machine))
      for (const { mesh } of panels) mesh.material.color.setScalar(glow)
    },
  }
}
