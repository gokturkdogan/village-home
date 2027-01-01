// The village from the air: the pictures of the loading page and the flight behind the first screen,
// that sets out from the last of them. Drawn by npm run simge. Plan centimetres.
type Place = readonly [x: number, y: number, z: number]
// Half of what it shows across, seen from 1 m. An upright screen shows less, so it may aim elsewhere.
type Frame = { aim: Place; half?: number }
export type View = Frame & { eye: Place; tall?: Frame }

// From the slope across the valley, over the tea, to the houses of İnce mevkii on the left and the
// rest of the village down to the mosque and the sea. The eye slides along the slope and back.
const between = (a: Place, b: Place, k: number): Place => [
    a[0] + (b[0] - a[0]) * k,
    a[1] + (b[1] - a[1]) * k,
    a[2] + (b[2] - a[2]) * k,
  ],
  PERIOD = 160 // seconds there and back
export function flight(seconds: number): View {
  const k = (1 - Math.cos((2 * Math.PI * seconds) / PERIOD)) / 2
  return {
    eye: between([-3500, -48700, -800], [-7500, -59500, -800], k),
    aim: [-44000, -40500, -8400],
    half: 0.5,
    tall: { aim: between([-37600, -35200, -9800], [-45500, -42000, -9400], k), half: 0.3 },
  }
}
// Along the road that the loading page climbs, see src/main.ts.
export const views: Record<'cami' | 'soguksu' | 'ince' | 'dag', View> = {
  cami: { eye: [-100400, -84300, -5800], aim: [-107300, -56600, -11800] },
  soguksu: { eye: [-82000, -38000, -7000], aim: [-100000, -56000, -13000] },
  ince: { eye: [-4240, -40550, -600], aim: [-28500, -34500, -8400] },
  dag: flight(0),
}
// Each is taken twice: its dots, and half of what it shows across, seen from 1 m.
export const shapes = {
  yatay: { size: [2048, 1280], half: 0.66 },
  dikey: { size: [1320, 2442], half: 0.3 },
} as const
// What a screen shows of a view: where it aims and half of its height, seen from 1 m. It is cut out
// of the picture like the page cuts it, so the one passes into the other.
export function frame(view: View, aspect: number) {
  const wide = aspect > 1,
    { size, half } = wide ? shapes.yatay : shapes.dikey,
    shown = wide ? view : (view.tall ?? { aim: view.aim })
  return { aim: shown.aim, rise: (shown.half ?? half) / Math.max(aspect, size[0] / size[1]) }
}
