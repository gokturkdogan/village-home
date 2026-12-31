// The launch pictures of iPhone and iPad. iOS shows one only when it fits the screen exactly, and
// a white page otherwise. Add a new screen here, then run npm run simge.
// Width, height and safe areas (top, bottom, sides when turned, bottom when turned) in points.
const iphones = [
  [375, 667, 2, 20, 0, 0, 0], // SE, 8
  [375, 812, 3, 47, 34, 47, 21], // X, 11 Pro, 13 mini
  [414, 896, 2, 48, 34, 48, 21], // XR, 11
  [414, 896, 3, 47, 34, 47, 21], // 11 Pro Max
  [390, 844, 3, 47, 34, 47, 21], // 12, 13, 14, 16e
  [428, 926, 3, 47, 34, 47, 21], // 13 Pro Max, 14 Plus
  [393, 852, 3, 59, 34, 59, 21], // 14 Pro, 15, 16
  [430, 932, 3, 59, 34, 59, 21], // 15 Pro Max, 16 Plus
  [402, 874, 3, 62, 34, 62, 20], // 16 Pro, 17, 17 Pro
  [420, 912, 3, 68, 34, 68, 20], // Air
  [440, 956, 3, 62, 34, 62, 20], // 16 Pro Max, 17 Pro Max
]
const ipads = [
  [744, 1133],
  [768, 1024],
  [810, 1080],
  [820, 1180],
  [834, 1112],
  [834, 1194],
  [834, 1210],
  [1024, 1366],
  [1032, 1376],
].map(([w, h]) => [w, h, 2, 24, 20, 0, 20])

export const launches = [...iphones, ...ipads].flatMap(([w, h, ratio, top, bottom, side, low]) => {
  const media = `(device-width: ${w}px) and (device-height: ${h}px) and (-webkit-device-pixel-ratio: ${ratio})`
  const file = (a, b) => `simge/acilis-${a}x${b}-${ratio}.jpg`
  const topTurned = side ? 0 : top === 24 ? 24 : 0
  return [
    {
      size: [w, h],
      ratio,
      safe: [top, 0, bottom, 0],
      file: file(w, h),
      media: media + ' and (orientation: portrait)',
    },
    {
      size: [h, w],
      ratio,
      safe: [topTurned, side, low, side],
      file: file(h, w),
      media: media + ' and (orientation: landscape)',
    },
  ]
})
