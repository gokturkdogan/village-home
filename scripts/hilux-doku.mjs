// The pictures of the given Hilux, smaller. Its file carries 15 MB of them for a film. In the cabin and on
// the tyres far fewer points look the same.
import { inflateSync } from 'node:zlib'
import jpeg from 'jpeg-js'

// A PNG with eight bits a colour, or with a list of its colours.
function plain(file) {
  const w = file.readUInt32BE(16),
    h = file.readUInt32BE(20),
    many = { 2: 3, 3: 1, 6: 4 }[file[25]],
    body = []
  let list
  if (file[24] !== 8 || !many || file[28]) throw new Error('Resim okunamadı')
  for (let at = 8; at < file.length; at += 12 + file.readUInt32BE(at)) {
    const kind = file.toString('latin1', at + 4, at + 8),
      held = file.subarray(at + 8, at + 8 + file.readUInt32BE(at))
    if (kind === 'IDAT') body.push(held)
    if (kind === 'PLTE') list = held
  }
  const raw = inflateSync(Buffer.concat(body)),
    row = w * many,
    px = new Uint8Array(row * h)
  for (let y = 0; y < h; y++) {
    const kind = raw[y * (row + 1)]
    for (let x = 0; x < row; x++) {
      const a = x < many ? 0 : px[y * row + x - many],
        b = y ? px[(y - 1) * row + x] : 0,
        c = x < many || !y ? 0 : px[(y - 1) * row + x - many],
        p = a + b - c,
        [da, db, dc] = [Math.abs(p - a), Math.abs(p - b), Math.abs(p - c)]
      px[y * row + x] =
        raw[y * (row + 1) + 1 + x] +
        [0, a, b, (a + b) >> 1, da <= db && da <= dc ? a : db <= dc ? b : c][kind]
    }
  }
  return {
    w,
    h,
    at: list ? (x, y, c) => list[px[y * w + x] * 3 + c] : (x, y, c) => px[(y * w + x) * many + c],
  }
}

// Every side divided by `by`, as a JPEG. Each point is the mean of those it stands for.
export function small({ name, bytes }, by, quality = 88) {
  const { w, h, at } = plain(bytes),
    [width, height] = [w / by, h / by],
    data = Buffer.alloc(width * height * 4, 255)
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++)
      for (let c = 0; c < 3; c++) {
        let sum = 0
        for (let j = 0; j < by; j++)
          for (let i = 0; i < by; i++) sum += at(x * by + i, y * by + j, c)
        data[(y * width + x) * 4 + c] = Math.round(sum / (by * by))
      }
  return { name, mimeType: 'image/jpeg', bytes: jpeg.encode({ data, width, height }, quality).data }
}
