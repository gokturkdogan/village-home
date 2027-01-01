// The four doors of the car. The given model is closed: one skin from the headlamps to the boot, with
// thin dark strips on it where the gaps are. Here the skin is cut along those strips, each door takes
// its glass, mirror, handles and lining along, and both sides of the cut get the depth a real door
// has: the folded edge, the inner sheet, the pillars and the sill. Closed, nothing of it shows.
import { Outline, Part, pieces, split, sub } from './araba-kes.mjs'
import { add, box, capped, mirrored, sheet, span, tube } from './araba-sac.mjs'

// Measured on the model: the ends of the window opening, [z, y].
const TIP = [0.766, 0.933],
  TAIL = [
    [-1.3225, 1.0725],
    [-1.3439, 1.068],
    [-1.3517, 1.0813],
    [-1.3517, 1.066],
    [-1.3517, 1.034],
  ],
  BELT = 0.0255, // the height of the trim below the windows
  B = -0.238 // where the window strip is parted
// How far the pillars reach behind the edge of a door.
const LIP = 0.02,
  PILLAR = 0.045,
  THICK = 0.045, // from the skin of a door to its inner sheet
  DEEP = 0.052, // and to the face of the pillar behind it
  INNER = 0.69
export const HINGE = { front: [0.845, 0.775], rear: [0.845, -0.222] } // x, z

const at = (low, want) => low.every((v, k) => Math.abs(v - want[k]) < 0.004)
export function doors(body, { paint, trim, glass, glow }) {
  const named = [paint, trim, glass, glow].map((m) => {
      const part = body.find((q) => q.material === m)
      return { part, groups: pieces(part) }
    }),
    [SKIN, TRIM, GLASS, GLOW] = named,
    find = (...low) => {
      const found = TRIM.groups.filter((g) => at(g.low, low))
      if (found.length !== 1) throw new Error('Parça bulunamadı: ' + low)
      return found[0]
    },
    strips = {
      front: find(0.818, 0.234, 0.765),
      sill: find(0.859, 0.232, -0.227),
      middle: find(0.816, 0.245, -0.236),
      rear: find(0.82, 0.243, -1.336),
    },
    trimmed = find(0.623, 0.91, -1.35)
  // The middle of a strip, read from its points around a place inside the door.
  const path = ({ faces }, [cz, cy]) => {
    const bins = new Map(),
      { p, i } = TRIM.part
    for (const f of faces)
      for (let q = 0; q < 3; q++) {
        const v = i[f + q] * 3,
          [z, y] = [p[v + 2] - cz, p[v + 1] - cy],
          // No strip passes straight above the place, there the angle may jump.
          turn = Math.atan2(z, -y),
          r = Math.hypot(z, y),
          k = Math.round(turn / 0.022),
          b = bins.get(k)
        if (!b) bins.set(k, { low: r, high: r, turn, turns: turn, n: 1 })
        else {
          b.low = Math.min(b.low, r)
          b.high = Math.max(b.high, r)
          b.turns += turn
          b.n++
        }
      }
    return [...bins.entries()]
      .sort(([a], [b]) => a - b)
      .map(([, { low, high, turns, n }]) => {
        const r = (low + high) / 2
        return [cz + r * Math.sin(turns / n), cy - r * Math.cos(turns / n)]
      })
  }
  // The lower edge of the trim below the windows.
  const belt = []
  {
    const { p, i } = TRIM.part,
      bins = new Map()
    for (const f of trimmed.faces)
      for (let q = 0; q < 3; q++) {
        const v = i[f + q] * 3,
          [y, z] = [p[v + 1], p[v + 2]],
          k = Math.round(z / 0.06),
          up = y + 0.0708 * (z - 0.753),
          old = bins.get(k)
        if (!old || up < old[0]) bins.set(k, [up, z, y])
      }
    for (const [, z, y] of [...bins.values()].sort((a, b) => b[1] - a[1])) belt.push([z, y])
  }
  const sill = (z) => {
      let k = 1
      while (k < belt.length - 1 && belt[k][0] > z) k++
      const [[az, ay], [bz, by]] = [belt[k - 1], belt[k]]
      return ay + ((by - ay) * (z - az)) / (bz - az)
    },
    top = (from, to) => {
      const out = []
      for (let z = from; z > to; z -= 0.03) out.push([z, sill(z) + BELT])
      return out
    },
    // Front to back around each door: `side` names the strip a point lies on.
    FRONT = [0.3, 0.6],
    REAR = [-0.75, 0.8],
    mark = (points, side) => points.map((q) => ({ q, side })),
    line = {}
  // Both strips below the doors and the middle one run on without a gap.
  const ordered = (points, from) =>
    Math.hypot(points[0][0] - from[0], points[0][1] - from[1]) <
    Math.hypot(points.at(-1)[0] - from[0], points.at(-1)[1] - from[1])
      ? points
      : points.slice().reverse()
  const middleDown = ordered(path(strips.middle, FRONT), [B, 1]),
    sillForward = ordered(path(strips.sill, FRONT), middleDown.at(-1)).filter(([z]) => z > B + 0.025),
    frontUp = ordered(path(strips.front, FRONT), sillForward.at(-1)),
    rearDown = ordered(path(strips.rear, REAR), TAIL.at(-1))
  line.front = [
    ...mark(frontUp, 'front'),
    ...mark([TIP], 'front'),
    ...mark([...top(0.74, B), [B, sill(B) + BELT]], 'belt'),
    ...mark(middleDown, 'middle'),
    ...mark(sillForward, 'sill'),
  ]
  line.rear = [
    ...mark(middleDown.slice().reverse(), 'middle'),
    ...mark([[B, sill(B) + BELT], ...top(B - 0.03, -1.3), ...TAIL.slice(0, 3)], 'belt'),
    ...mark([...TAIL.slice(3), ...rearDown], 'rear'),
  ]

  // How far out the skin lies at a place of the side view.
  const STEP = 0.005,
    wide = 490,
    high = 200,
    map = new Float32Array(wide * high)
  {
    const { p, i } = SKIN.part
    for (const f of SKIN.groups.reduce((a, b) => (b.faces.length > a.faces.length ? b : a)).faces) {
      const q = [0, 1, 2].map((k) => [0, 1, 2].map((a) => p[i[f + k] * 3 + a]))
      if (q.some((v) => v[0] < 0.55)) continue
      const g = q.map(([x, y, z]) => [(z + 1.5) / STEP, (y - 0.12) / STEP, x]),
        [a, b, c] = g,
        area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
      if (Math.abs(area) < 1e-9) continue
      const ends = [0, 1].map((k) => [
        Math.max(0, Math.floor(Math.min(...g.map((v) => v[k])))),
        Math.ceil(Math.max(...g.map((v) => v[k]))),
      ])
      for (let y = ends[1][0]; y <= Math.min(high - 1, ends[1][1]); y++)
        for (let z = ends[0][0]; z <= Math.min(wide - 1, ends[0][1]); z++) {
          const s = ((z - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / area,
            t = ((b[0] - a[0]) * (y - a[1]) - (z - a[0]) * (b[1] - a[1])) / area
          if (s < -0.3 || t < -0.3 || s + t > 1.3) continue
          const x = a[2] + s * (b[2] - a[2]) + t * (c[2] - a[2]),
            k = z + y * wide
          map[k] = Math.max(map[k], x)
        }
    }
  }
  const out = (z, y) => {
    const [u, v] = [(z + 1.5) / STEP, (y - 0.12) / STEP]
    for (let r = 0; r < 14; r++) {
      let sum = 0,
        all = 0
      for (let j = -r; j <= r + 1; j++)
        for (let i = -r; i <= r + 1; i++) {
          const [a, b] = [Math.floor(u) + i, Math.floor(v) + j],
            x = map[a + b * wide]
          if (!(x > 0.5) || a < 0 || a >= wide) continue
          const w = 1 / (1e-3 + (a - u) ** 2 + (b - v) ** 2)
          sum += x * w
          all += w
        }
      if (all) return sum / all
    }
    throw new Error('Kabuk yok: ' + [z, y])
  }

  // A place on the palette by the colour that lies there.
  const tone = (group) => {
      const v = TRIM.part.i[group.faces[0]] * 2
      return [TRIM.part.t[v], TRIM.part.t[v + 1]]
    },
    BLACK = tone(strips.front),
    RUBBER = tone(trimmed),
    LINING = tone(find(0.728, 0.345, -0.237)),
    STEEL = tone(find(0.699, 0.466, 0.459)),
    CHROME = tone(find(0.54, 0.752, 0.534))

  const kinds = Object.entries(line).map(([name, marked]) => {
    const points = marked.map(({ q }) => q),
      outline = new Outline(points),
      // Inward from the line at each point.
      inward = points.map((_, k) => {
        const [az, ay] = points[(k - 1 + points.length) % points.length],
          [bz, by] = points[(k + 1) % points.length],
          l = Math.hypot(bz - az, by - ay) || 1,
          n = [-(by - ay) / l, (bz - az) / l],
          [z, y] = points[k]
        return outline.away(z + n[0] * 0.01, y + n[1] * 0.01) > 0 ? n : n.map((v) => -v)
      }),
      lip = marked.map(({ side }) => (side === 'middle' ? PILLAR : side === 'belt' ? 0 : LIP)),
      // No sudden step where the sides meet.
      eased = lip.map((_, k) => {
        let [sum, all] = [0, 0]
        for (let d = -2; d <= 2; d++) {
          const q = (k + d + lip.length) % lip.length
          if (marked[q].side === 'belt') continue
          sum += lip[q]
          all++
        }
        return marked[k].side === 'belt' ? 0 : sum / all
      }),
      shifted = (by) => points.map(([z, y], k) => [z + inward[k][0] * by(k), y + inward[k][1] * by(k)]),
      inner = new Outline(shifted((k) => eased[k]))
    return { name, marked, points, outline, inward, eased, inner }
  })

  const TAG = { front: 'F', rear: 'R' },
    made = {}
  for (const side of [1, -1])
    for (const { name } of kinds)
      made[TAG[name] + (side > 0 ? 'L' : 'R')] = { side, name, parts: new Map() }

  const join = (door, material, { p, n, t, i }) => {
    if (!door.parts.has(material)) door.parts.set(material, new Part(material, !!t))
    add(door.parts.get(material), { p, n, t, i })
  }
  // Skin: the big sheet is cut, the handles on it go along whole.
  const sheetGroup = SKIN.groups.reduce((a, b) => (b.faces.length > a.faces.length ? b : a))
  const edges = {}
  let stay = sheetGroup.faces,
    source = SKIN.part
  const keepWhole = []
  for (const g of SKIN.groups) {
    if (g === sheetGroup) continue
    const mid = g.low.map((v, k) => (v + g.high[k]) / 2),
      side = Math.sign(mid[0]),
      home = Math.abs(mid[0]) > 0.8 && kinds.find((k) => k.outline.away(mid[2], mid[1]) > 0)
    if (!home) keepWhole.push(...g.faces)
    else
      join(made[TAG[home.name] + (side > 0 ? 'L' : 'R')], paint, {
        ...SKIN.part,
        i: g.faces.flatMap((f) => [0, 1, 2].map((q) => SKIN.part.i[f + q])),
      })
  }
  for (const side of [1, -1])
    for (const { name, outline } of kinds) {
      const f = (x, y, z) => (x * side > 0.5 ? outline.away(z, y) : -1),
        cut = split(source, stay, f, 0.007)
      if (side > 0) edges[name] = cut
      join(made[TAG[name] + (side > 0 ? 'L' : 'R')], paint, cut.inside)
      source = cut.outside
      stay = Array.from({ length: source.i.length / 3 }, (_, k) => k * 3)
    }
  const skin = new Part(paint)
  add(skin, source)
  add(skin, { ...SKIN.part, i: keepWhole.flatMap((f) => [0, 1, 2].map((q) => SKIN.part.i[f + q])) })

  const bodyTrim = new Part(trim, true),
    bodyGlass = new Part(glass),
    bodyGlow = new Part(glow)
  const share = ({ part, groups }, home) => {
    for (const g of groups) {
      const indices = () => g.faces.flatMap((f) => [0, 1, 2].map((q) => part.i[f + q])),
        mid = g.low.map((v, k) => (v + g.high[k]) / 2),
        side = Math.sign(mid[0]),
        // The box as on the left side.
        [near, far] = side > 0 ? [g.low[0], g.high[0]] : [-g.high[0], -g.low[0]],
        tag = (name) => made[TAG[name] + (side > 0 ? 'L' : 'R')],
        whole = (name) => join(tag(name), part.material, { ...part, i: indices() }),
        like = (...low) => at([near, g.low[1], g.low[2]], low),
        parted = (name, f, fine) => {
          const cut = split(part, g.faces, f, fine)
          join(tag(name), part.material, cut.inside)
          return cut
        }
      if (near < 0.6 || g.low[2] < -1.42 || g.high[2] > 0.95) {
        add(home, { ...part, i: indices() })
        continue
      }
      if (part === GLASS.part) {
        whole(mid[2] > -0.3 ? 'front' : 'rear')
        continue
      }
      // The mirror with its foot and the black corner behind it.
      if (mid[2] > 0.4 && mid[2] < 0.8 && mid[1] > 0.93 && near > 0.76 && g.low[1] > 0.9) {
        whole('front')
        continue
      }
      // The bar in the rear window, and the middle strip with its end.
      if (like(0.656, 1.029, -0.944) || like(0.816, 0.245, -0.236) || like(0.811, 0.968, -0.238)) {
        whole('rear')
        continue
      }
      // Trim around the windows: what lies below them goes with the doors.
      if (like(0.623, 0.91, -1.35) || like(0.635, 0.915, -1.346)) {
        let now = part,
          faces = g.faces
        for (const { name, outline } of kinds) {
          const cut = split(now, faces, (_, y, z) => outline.away(z, y), 0.02)
          join(tag(name), part.material, cut.inside)
          now = cut.outside
          faces = Array.from({ length: now.i.length / 3 }, (_, k) => k * 3)
        }
        add(home, now)
        continue
      }
      // The long rail inside, below the windows, belongs to both doors.
      const rail = like(0.714, 0.812, -1.35),
        owners = rail
          ? kinds
          : kinds.filter((k) => near > 0.645 && k.outline.away(mid[2], mid[1]) > 0.05)
      if (!owners.length) {
        add(home, { ...part, i: indices() })
        continue
      }
      if (far > 0.84) {
        whole(owners[0].name)
        continue
      }
      let now = part,
        faces = g.faces
      for (const { name, inner } of owners) {
        const uv = part.t && [part.t[part.i[g.faces[0]] * 2], part.t[part.i[g.faces[0]] * 2 + 1]],
          cut = split(now, faces, (_, y, z) => inner.away(z, y), 0.02),
          [one, two] = capped(part, cut, side, uv)
        join(tag(name), part.material, cut.inside)
        join(tag(name), part.material, one)
        add(home, two)
        now = cut.outside
        faces = Array.from({ length: now.i.length / 3 }, (_, k) => k * 3)
      }
      add(home, now)
    }
  }
  share(TRIM, bodyTrim)
  share(GLASS, bodyGlass)
  share(GLOW, bodyGlow)

  // Depth for both sides of the cut, made for the left and mirrored to the right.
  const fresh = { skin: new Part(paint), trim: new Part(trim, true) }
  for (const { name, marked, points, outline, inward, eased } of kinds) {
    const steel = new Part(paint),
      soft = new Part(trim, true),
      mid = [(outline.low[0] + outline.high[0]) / 2, name === 'front' ? 0.56 : 0.62],
      // Evenly along the line, [z, y], inward, the side it lies on and the reach of the pillar.
      steps = []
    points.forEach((q, k) => {
      const r = points[(k + 1) % points.length],
        next = (k + 1) % points.length,
        many = Math.max(1, Math.ceil(Math.hypot(r[0] - q[0], r[1] - q[1]) / 0.01))
      for (let m = 0; m < many; m++) {
        const s = m / many,
          mix = (a, b) => a + (b - a) * s
        steps.push({
          q: [mix(q[0], r[0]), mix(q[1], r[1])],
          n: [mix(inward[k][0], inward[next][0]), mix(inward[k][1], inward[next][1])],
          side: marked[k].side === marked[next].side || !m ? marked[k].side : marked[next].side,
          lip:
            marked[next].side === 'belt'
              ? eased[k]
              : marked[k].side === 'belt'
                ? eased[next]
                : mix(eased[k], eased[next]),
        })
      }
    })
    // Where the skin was cut it ends just there.
    const cuts = edges[name].line.map((ends) =>
      ends.map((v) => [0, 1, 2].map((a) => edges[name].p[v * 3 + a])),
    )
    for (const s of steps) {
      let best = [0.003, out(...s.q)]
      for (const [a, b] of cuts) {
        const [d, t] = span(s.q, [a[2], a[1]], [b[2], b[1]])
        if (d < best[0]) best = [d, a[0] + (b[0] - a[0]) * t]
      }
      s.x = best[1]
    }
    // At a crease of the skin two places lie side by side: the one in the middle of its neighbours counts.
    steps
      .map((_, k) =>
        [-4, -3, -2, -1, 0, 1, 2, 3, 4]
          .map((d) => steps[(k + d + steps.length) % steps.length].x)
          .sort((a, b) => a - b)
          .at(4),
      )
      .forEach((x, k) => (steps[k].x = x))
    // In a corner the moved lines would cross: a point that came too near to the line takes the place
    // of its neighbour.
    const moved = (by) => {
      const way = (s) => (by === undefined ? s.lip : by),
        to = steps.map((s) => [s.q[0] + s.n[0] * way(s), s.q[1] + s.n[1] * way(s)]),
        hard = steps.filter((s) => s.side !== 'belt'),
        good = steps.map(
          (s, k) =>
            s.side !== 'belt' &&
            hard.every((r) => Math.hypot(r.q[0] - to[k][0], r.q[1] - to[k][1]) > way(s) * 0.93),
        )
      return new Map(
        steps.map((s, k) => {
          for (let d = 0; d < steps.length / 2; d++)
            for (const e of [k + d, k - d + steps.length])
              if (good[e % steps.length]) return [s, to[e % steps.length]]
          return [s, to[k]]
        }),
      )
    }
    const place = ({ q, n }, by, x) => [x, q[1] + n[1] * by, q[0] + n[0] * by],
      ledge = moved(),
      groove = moved(0.016),
      put = (line, s, x) => [x, line.get(s)[1], line.get(s)[0]],
      // Without the points that fell together.
      apart = (points) => points.filter((q, k) => !k || Math.hypot(...sub(q, points[k - 1])) > 0.003),
      outward = (q) => [0, q[1] - mid[1], q[2] - mid[0]],
      // Runs of steps without the window line.
      runs = [[]]
    for (const s of steps)
      if (s.side === 'belt') runs.at(-1).length && runs.push([])
      else runs.at(-1).push(s)
    // The line is closed: what comes after the windows goes on at its beginning.
    const [first, ...others] = runs.filter((r) => r.length),
      run = others.length ? [...others.flat(), ...first] : first
    // The folded edge of the door.
    sheet(
      steel,
      run.map((s) => [
        place(s, 0, s.x - 0.0004),
        place(s, 0.0015, s.x - 0.003),
        place(s, 0.0035, s.x - 0.011),
        place(s, 0.0035, s.x - THICK),
      ]),
      outward,
    )
    // Its inner sheet, in rings toward the middle. The lining sits on it.
    const rim = steps.map((s) => place(s, s.side === 'belt' ? 0.03 : 0.0035, s.x - THICK)),
      ring = (t) =>
        rim.map(([x, y, z]) => {
          const [b, c] = [mid[1] + (y - mid[1]) * t, mid[0] + (z - mid[0]) * t]
          return [t === 1 ? x : Math.min(out(c, b) - THICK - 0.004 * (1 - t), 0.84), b, c]
        })
    sheet(steel, [1, 0.97, 0.9, 0.78, 0.6, 0.35, 0.02].map(ring), () => [-1, 0, 0])
    // Rows run the other way there, so each row needs its first point again.
    const seal = run.map((s) => put(groove, s, s.x - THICK - 0.003))
    tube(soft, apart(seal), 0.0045, RUBBER)
    // The opening in the body: edge, groove, lip and lining.
    const jamb = run.map((s) =>
      s.side === 'middle'
        ? [0, 0, 0, 0].map(() => place(s, 0, s.x - DEEP)).concat([put(ledge, s, s.x - DEEP)])
        : [
            place(s, 0, s.x - 0.0004),
            place(s, -0.0015, s.x - 0.003),
            place(s, -0.0035, s.x - 0.011),
            place(s, -0.0035, s.x - DEEP),
            put(ledge, s, s.x - DEEP),
          ],
    )
    sheet(fresh.skin, jamb, (q) => [0.3, mid[1] - q[1], mid[0] - q[2]])
    sheet(
      fresh.trim,
      run.map((s) => [put(ledge, s, s.x - DEEP), put(ledge, s, INNER)]),
      (q) => [0, mid[1] - q[1], mid[0] - q[2]],
      LINING,
    )
    tube(fresh.trim, apart(run.map((s) => put(ledge, s, s.x - DEEP))), 0.0055, RUBBER)
    // Lock and hinges on the edges, a plate on the sill.
    const edge = (side, y) =>
        run
          .filter((s) => s.side === side)
          .reduce((a, b) => (Math.abs(b.q[1] - y) < Math.abs(a.q[1] - y) ? b : a)),
      [hung, shut] = name === 'front' ? ['front', 'middle'] : ['middle', 'rear']
    for (const y of [0.42, 0.74]) {
      const { q, x } = edge(hung, y)
      box(soft, [x - 0.04, x - 0.018], [y - 0.035, y + 0.035], [q[0] - 0.012, q[0] + 0.001], BLACK)
    }
    {
      const { q, x, n } = edge(shut, name === 'front' ? 0.66 : 0.8)
      box(
        soft,
        [x - 0.04, x - 0.016],
        [q[1] - 0.045, q[1] + 0.045],
        [q[0] + 0.002, q[0] + 0.006],
        STEEL,
      )
      box(
        fresh.trim,
        [x - 0.085, x - 0.06],
        [q[1] - 0.02, q[1] + 0.02],
        [q[0] + n[0] * 0.03, q[0] + n[0] * 0.055].sort((a, b) => a - b),
        CHROME,
      )
    }
    const floor = run.filter((s) => (s.side === 'sill' || s.side === 'rear') && s.q[1] < 0.262),
      plate = floor.filter((_, k) => k > 2 && k < floor.length - 3)
    sheet(
      fresh.trim,
      plate.map((s) =>
        [0.722, 0.728, 0.79, 0.796].map((x, k) => place(s, s.lip + (k % 3 ? 0.002 : 0), x)),
      ),
      () => [0, 1, 0],
      STEEL,
    )
    for (const side of [1, -1]) {
      const door = made[TAG[name] + (side > 0 ? 'L' : 'R')]
      join(door, paint, mirrored(steel, side))
      join(door, trim, mirrored(soft, side))
    }
  }
  // The inside of the pillar between the doors, and its foot.
  {
    const [front] = kinds,
      rows = [0.262, 0.35, 0.45, 0.55, 0.65, 0.75, 0.85, 0.95, 0.985].map((y) => {
        const z = front.points
          .filter((_, k) => front.marked[k].side === 'middle')
          .reduce((a, b) => (Math.abs(b[1] - y) < Math.abs(a[1] - y) ? b : a))[0]
        return [
          [INNER, y, z + PILLAR],
          [INNER, y, z - PILLAR],
        ]
      })
    sheet(fresh.trim, rows, () => [-1, 0, 0], LINING)
    // Its head, under the trim between the windows.
    box(fresh.trim, [INNER, 0.768], [0.955, 0.992], [B - PILLAR, B + PILLAR + 0.006], LINING)
  }
  for (const side of [1, -1]) {
    add(skin, mirrored(fresh.skin, side))
    add(bodyTrim, mirrored(fresh.trim, side))
  }
  return {
    body: body.map((part) =>
      part === SKIN.part
        ? skin
        : part === TRIM.part
          ? bodyTrim
          : part === GLASS.part
            ? bodyGlass
            : part === GLOW.part
              ? bodyGlow
              : part,
    ),
    doors: made,
  }
}
