// The doors of the two pickups. Like the F44 they come as one closed skin with a thin dark strip where
// each gap is. Their doors have a frame around the glass, so the cut runs all the way around: every
// door takes its glass, mirror, handles and lining along, and both sides of the cut get the folded
// edge, the inner sheet, the pillar and the seals of a real door. Closed, nothing of it shows.
import { ShapeUtils, Vector2 } from 'three'
import { Outline, Part, pieces, split, sub } from './araba-kes.mjs'
import { add, box, capped, face, mirrored, sheet, span, tube } from './araba-sac.mjs'

const THICK = 0.045, // from the skin of a door to its inner sheet
  THIN = 0.016, // the same in the frame of the window
  GROOVE = 0.006, // from there to the face of the pillar behind it
  LIP = 0.018, // how far the pillars reach behind the edge of a door
  PILLAR = 0.04 // and the one between two doors
const close = (low, want) => low.every((v, k) => Math.abs(v - want[k]) < 0.003)

// `plan` is written in scripts/kamyonet.mjs. All of its places are those of the left side.
export function doors(body, plan) {
  const groups = body.map((part) => ({ part, groups: pieces(part) })),
    of = (material) => groups.find(({ part }) => part.material === material),
    find = ([material, ...low]) => {
      const { part, groups } = of(material),
        found = groups.filter((g) => close(g.low, low))
      if (found.length !== 1) throw new Error('Parça bulunamadı: ' + [material, low])
      return { part, faces: found[0].faces }
    },
    // The sides of its triangles, each end as [z, y, x].
    threads = ({ part: { p, i }, faces }) =>
      faces.flatMap((f) => {
        const q = [0, 1, 2].map((k) => [2, 1, 0].map((a) => p[i[f + k] * 3 + a]))
        return [0, 1, 2].map((k) => [q[k], q[(k + 1) % 3]])
      })
  // Looks around from a place, one step after the other, and tells how far away a strip begins and
  // ends there, and how far out on the side of the car it lies.
  const STEP = 0.0125,
    MANY = Math.round((2 * Math.PI) / STEP)
  const rays = (sides, [cz, cy], open = false) =>
    Array.from({ length: MANY }, (_, k) => {
      const turn = ((k + 0.5) / MANY) * 2 * Math.PI - Math.PI,
        way = [Math.sin(turn), -Math.cos(turn)],
        found = { low: Infinity, high: 0, x: 0, n: 0 }
      for (const [a, b] of sides) {
        const [az, ay, bz, by] = [a[0] - cz, a[1] - cy, b[0] - cz, b[1] - cy],
          [p, q] = [az * way[1] - ay * way[0], bz * way[1] - by * way[0]]
        if (p * q > 0 || p === q) continue
        const t = p / (p - q),
          r = (az + (bz - az) * t) * way[0] + (ay + (by - ay) * t) * way[1]
        if (r < 0.05) continue
        found.low = Math.min(found.low, r)
        found.high = Math.max(found.high, r)
        found.x += a[2] + (b[2] - a[2]) * t
        found.n++
      }
      if (!found.n && !open) throw new Error('Çizgi açık')
      return found.n ? { way, ...found, x: found.x / found.n } : { way, low: 0, high: 0 }
    })
  const seal = threads(find(plan.seal)),
    ring = rays(threads(find(plan.ring)), plan.centre, plan.around),
    edge = rays(seal, plan.centre, true)
  // The gap runs in the middle of its strip. Where the glass reaches farther, it runs around that.
  const radius = ring.map(({ low, high }, k) =>
      Math.max((low + high) / 2, plan.around ? edge[k].high + 0.0025 : 0),
    ),
    gap = ring.map(({ way, x }, k) => {
      const q = [-1, 0, 1].map((d) => radius[(k + d + MANY) % MANY]),
        r = (q[0] + 2 * q[1] + q[2]) / 4,
        out = [
          Math.min(plan.centre[0] + way[0] * r, plan.front),
          Math.max(plan.centre[1] + way[1] * r, plan.sill),
        ]
      // How far out the strip lies there. The skin does not reach it everywhere.
      out.x = x
      return out
    }),
    // The middle of the seal, where the inner sheet ends.
    inner = (() => {
      const mid = [0, 1].map((a) => {
        const v = seal.map(([q]) => q[a])
        return (Math.min(...v) + Math.max(...v)) / 2
      })
      return rays(seal, mid).map(({ way, low, high }) =>
        mid.map((v, a) => v + way[a] * (low + (high - low) * 0.5)),
      )
    })()
  const mark = (points, side) => points.map((q) => ({ q, side })),
    line = {},
    hole = {}
  let split2
  if (plan.middle) {
    const bins = new Map()
    for (const [[z, y]] of threads(find(plan.middle))) {
      const k = Math.round(y / 0.02),
        b = bins.get(k) ?? [0, 0]
      bins.set(k, [b[0] + z, b[1] + 1])
    }
    const mid = [...bins].sort(([a], [b]) => b - a).map(([k, [sum, n]]) => [sum / n, k * 0.02])
    split2 = (y) => {
      let k = 1
      while (k < mid.length - 1 && mid[k][1] > y) k++
      const [[az, ay], [bz, by]] = [mid[k - 1], mid[k]],
        t = Math.max(0, Math.min(1, (y - ay) / (by - ay)))
      return az + (bz - az) * t
    }
    const half = (way) => {
      const own = gap.filter(([z, y]) => (z - split2(y)) * way > 0.012),
        [top, low] = way > 0 ? [own.at(-1)[1], own[0][1]] : [own[0][1], own.at(-1)[1]],
        down = mid.map(([, y]) => y).filter((y) => y < top - 0.008 && y > low + 0.008),
        pillar = [top, ...down, low].map((y) => [split2(y), y])
      return [...mark(own, 'ring'), ...mark(way > 0 ? pillar : pillar.reverse(), 'middle')]
    }
    line.front = half(1)
    line.rear = half(-1)
    hole.front = inner.filter(([z]) => z > plan.post[1])
    hole.rear = inner.filter(([z]) => z < plan.post[0])
  } else {
    line.front = mark(gap, 'ring')
    hole.front = inner
  }

  const kinds = Object.entries(line).map(([name, marked]) => {
      const points = marked.map(({ q }) => q),
        outline = new Outline(points),
        inward = points.map((_, k) => {
          const [az, ay] = points[(k - 1 + points.length) % points.length],
            [bz, by] = points[(k + 1) % points.length],
            l = Math.hypot(bz - az, by - ay) || 1,
            n = [-(by - ay) / l, (bz - az) / l],
            [z, y] = points[k]
          return outline.away(z + n[0] * 0.01, y + n[1] * 0.01) > 0 ? n : n.map((v) => -v)
        })
      return { name, marked, points, outline, inward }
    }),
    TAG = { front: 'F', rear: 'R' },
    made = {}
  for (const side of [1, -1])
    for (const { name } of kinds)
      made[TAG[name] + (side > 0 ? 'L' : 'R')] = { side, name, parts: new Map() }
  const mine = (name, side) => made[TAG[name] + (side > 0 ? 'L' : 'R')],
    join = (door, part, piece) => {
      if (!door.parts.has(part.material))
        door.parts.set(part.material, new Part(part.material, !!part.t))
      add(door.parts.get(part.material), piece)
    },
    all = (cut) => Array.from({ length: cut.i.length / 3 }, (_, k) => k * 3)

  const log = { whole: 0, cut: [] },
    edges = {},
    left = groups.map(({ part, groups }) => {
      const home = new Part(part.material, !!part.t),
        sheetGroup =
          part.material === plan.paint &&
          groups.reduce((a, b) => (b.faces.length > a.faces.length ? b : a))
      for (const g of groups) {
        const indices = () => g.faces.flatMap((f) => [0, 1, 2].map((q) => part.i[f + q]))
        if (g === sheetGroup) {
          // The skin of the car. Inside of the line, far enough to the side, it is door.
          let now = part,
            faces = g.faces
          for (const side of [1, -1])
            for (const { name, outline } of kinds) {
              const cut = split(
                now,
                faces,
                (x, y, z) => (x * side > 0.5 ? outline.away(z, y) : -1),
                0.007,
              )
              if (side > 0) edges[name] = cut
              join(mine(name, side), part, cut.inside)
              now = cut.outside
              faces = all(now)
            }
          add(home, now)
          continue
        }
        const side = Math.sign(g.low[0] + g.high[0]),
          [near, far] = side > 0 ? [g.low[0], g.high[0]] : [-g.high[0], -g.low[0]],
          is = (list) =>
            list.find(([m, ...low]) => m === part.material && close([near, g.low[1], g.low[2]], low))
        const told = is(plan.extra ?? [])
        if (!told && (near < plan.near || is(plan.stay))) {
          add(home, { ...part, i: indices() })
          continue
        }
        // How much of it lies in each door.
        const ids = [...new Set(indices())],
          shares = kinds.map(
            ({ outline }) =>
              ids.filter((v) => outline.away(part.p[v * 3 + 2], part.p[v * 3 + 1]) > -0.002).length /
              ids.length,
          ),
          most = shares.indexOf(Math.max(...shares))
        if (shares[most] > 0.97 || told) {
          join(mine(kinds[most].name, side), part, { ...part, i: indices() })
          log.whole++
        } else if (shares.reduce((a, b) => a + b) < 0.03) add(home, { ...part, i: indices() })
        else {
          log.cut.push(
            [
              part.material,
              near.toFixed(3),
              far.toFixed(3),
              ...g.low.slice(1).map((v) => v.toFixed(3)),
              ...g.high.slice(1).map((v) => v.toFixed(3)),
              shares.map((v) => v.toFixed(2)),
            ].join(' '),
          )
          let now = part,
            faces = g.faces
          for (const { name, outline } of kinds) {
            const uv = part.t && [part.t[part.i[g.faces[0]] * 2], part.t[part.i[g.faces[0]] * 2 + 1]],
              cut = split(now, faces, (_, y, z) => outline.away(z, y), 0.02),
              [one, two] = capped(part, cut, side, uv)
            join(mine(name, side), part, cut.inside)
            join(mine(name, side), part, one)
            add(home, two)
            now = cut.outside
            faces = all(now)
          }
          add(home, now)
        }
      }
      return home
    })

  // Depth for both sides of the cut, made for the left and mirrored to the right.
  const skinHome = left.find((p) => p.material === plan.paint),
    trimHome = left.find((p) => p.material === plan.trim),
    tone = plan.tones,
    flat = [0.5, 0.5],
    fresh = { skin: new Part(plan.paint, true), trim: new Part(plan.trim, true) }
  const thick = (y) => {
    const t = Math.max(0, Math.min(1, (y - plan.belt + 0.12) / 0.14))
    return THICK + (THIN - THICK) * t * t * (3 - 2 * t)
  }
  for (const { name, marked, points, outline, inward } of kinds) {
    const steel = new Part(plan.paint, true),
      soft = new Part(plan.trim, true),
      mid = [(outline.low[0] + outline.high[0]) / 2, (outline.low[1] + outline.high[1]) / 2],
      steps = []
    points.forEach((q, k) => {
      const next = (k + 1) % points.length,
        r = points[next],
        many = Math.max(1, Math.ceil(Math.hypot(r[0] - q[0], r[1] - q[1]) / 0.01))
      for (let m = 0; m < many; m++) {
        const s = m / many,
          mix = (a, b) => a + (b - a) * s
        steps.push({
          q: [mix(q[0], r[0]), mix(q[1], r[1])],
          n: [mix(inward[k][0], inward[next][0]), mix(inward[k][1], inward[next][1])],
          strip: q.x !== undefined && r.x !== undefined ? mix(q.x, r.x) : (q.x ?? r.x),
          side: marked[k].side === 'middle' && marked[next].side === 'middle' ? 'middle' : 'ring',
        })
      }
    })
    // Where the skin was cut it ends just there.
    const cuts = edges[name].line.map((ends) =>
      ends.map((v) => [0, 1, 2].map((a) => edges[name].p[v * 3 + a])),
    )
    for (const s of steps) {
      let best = [0.006, s.strip]
      for (const [a, b] of cuts) {
        const [d, t] = span(s.q, [a[2], a[1]], [b[2], b[1]])
        if (d < best[0]) best = [d, a[0] + (b[0] - a[0]) * t]
      }
      // At the pillar of the windscreen the skin turns away just before the line.
      s.x = s.strip === undefined ? best[1] : Math.max(best[1], s.strip - 0.008)
    }
    // Behind the glass between two doors there is no skin. The places beside it know better.
    steps.forEach((s, k) => {
      for (let d = 1; s.x === undefined && d < steps.length; d++)
        s.x = steps[(k + d) % steps.length].x ?? steps[(k - d + steps.length) % steps.length].x
    })
    steps
      .map((_, k) =>
        [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5]
          .map((d) => steps[(k + d + steps.length) % steps.length].x)
          .sort((a, b) => a - b)
          .at(5),
      )
      .forEach((x, k) => {
        const s = steps[k]
        s.x = x
        s.back = x - thick(s.q[1])
        s.deep = s.back - GROOVE
      })
    // In a corner the moved lines would cross: a point that came too near to the line takes the place
    // of its neighbour.
    const moved = (by) => {
      const way = (s) => (by === undefined ? (s.side === 'middle' ? PILLAR : LIP) : by),
        to = steps.map((s) => [s.q[0] + s.n[0] * way(s), s.q[1] + s.n[1] * way(s)]),
        good = steps.map((s, k) =>
          steps.every(
            (r) => Math.hypot(r.q[0] - to[k][0], r.q[1] - to[k][1]) > Math.min(way(s), way(r)) * 0.93,
          ),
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
      apart = (points) => points.filter((q, k) => !k || Math.hypot(...sub(q, points[k - 1])) > 0.003),
      outward = (q) => [0, q[1] - mid[1], q[2] - mid[0]],
      within = (q) => [0, mid[1] - q[1], mid[0] - q[2]],
      round = [...steps, steps[0]]
    // The folded edge of the door.
    sheet(
      steel,
      round.map((s) => [
        place(s, 0, s.x - 0.0004),
        place(s, 0.0015, s.x - 0.003),
        place(s, 0.0035, s.x - 0.009),
        place(s, 0.0035, s.back),
      ]),
      outward,
      flat,
    )
    // Its inner sheet, with the window left open. The lining of the door sits on it.
    {
      const rim = steps.map((s) => place(s, 0.0035, s.back)),
        // Around the window it follows the skin.
        skin = edges[name].inside,
        near = [...new Set(skin.i)].map((v) => skin.p.slice(v * 3, v * 3 + 3)).filter(([x]) => x > 0.5),
        deep = ([z, y]) =>
          near.reduce(
            (best, [x, b, c]) => {
              const d = Math.hypot(b - y, c - z)
              return d < best[0] ? [d, x] : best
            },
            [Infinity, 0],
          )[1] - thick(y),
        open = hole[name].map(([z, y]) => [deep([z, y]), y, z]),
        ids = [...rim, ...open].map((q) => steel.point(q, [-1, 0, 0], flat))
      for (const corners of ShapeUtils.triangulateShape(
        rim.map(([, y, z]) => new Vector2(z, y)),
        [open.map(([, y, z]) => new Vector2(z, y))],
      ))
        face(steel, ...corners.map((k) => ids[k]))
    }
    tube(soft, apart(round.map((s) => put(groove, s, s.back - 0.003))), 0.0045, tone.rubber)
    // The opening in the body: edge, groove, lip and lining.
    const jamb = round.map((s) =>
      s.side === 'middle'
        ? [0, 0, 0, 0].map(() => place(s, 0, s.deep)).concat([put(ledge, s, s.deep)])
        : [
            place(s, 0, s.x - 0.0004),
            place(s, -0.0015, s.x - 0.003),
            place(s, -0.0035, s.x - 0.009),
            place(s, -0.0035, s.deep),
            put(ledge, s, s.deep),
          ],
    )
    sheet(fresh.skin, jamb, (q) => [0.3, mid[1] - q[1], mid[0] - q[2]], flat)
    sheet(
      fresh.trim,
      round.map((s) => [
        put(ledge, s, s.deep),
        put(ledge, s, s.q[1] < plan.belt ? Math.min(plan.inside, s.deep - 0.01) : s.deep - 0.02),
      ]),
      within,
      tone.lining,
    )
    tube(fresh.trim, apart(round.map((s) => put(ledge, s, s.deep))), 0.0055, tone.rubber)
    // Lock and hinges on the edges, a plate on the sill.
    const edge = (way, y) =>
      steps
        .filter((s) => s.n[0] * way < -0.8)
        .reduce((a, b) => (Math.abs(b.q[1] - y) < Math.abs(a.q[1] - y) ? b : a))
    for (const y of plan.hung[name]) {
      const { q, x } = edge(1, y)
      box(soft, [x - 0.04, x - 0.018], [y - 0.04, y + 0.04], [q[0] - 0.012, q[0] + 0.001], tone.black)
    }
    {
      const { q, x, n } = edge(-1, plan.lock[name])
      box(
        soft,
        [x - 0.04, x - 0.016],
        [q[1] - 0.045, q[1] + 0.045],
        [q[0] + 0.002, q[0] + 0.006],
        tone.steel,
      )
      box(
        fresh.trim,
        [x - 0.085, x - 0.06],
        [q[1] - 0.02, q[1] + 0.02],
        [q[0] + n[0] * 0.02, q[0] + n[0] * 0.045].sort((a, b) => a - b),
        tone.steel,
      )
    }
    for (const side of [1, -1]) {
      join(mine(name, side), { material: plan.paint, t: [] }, mirrored(steel, side))
      join(mine(name, side), { material: plan.trim, t: [] }, mirrored(soft, side))
    }
  }
  for (const side of [1, -1]) {
    add(skinHome, mirrored(fresh.skin, side))
    add(trimHome, mirrored(fresh.trim, side))
  }
  return { body: left.filter((p) => p.i.length), doors: made, log, line }
}
