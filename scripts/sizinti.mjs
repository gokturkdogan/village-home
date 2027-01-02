// Everything in public/ is published. A list of allowed names also stops files nobody
// thought to forbid, such as .env.local or a log. Add a new public file here on purpose.
const allowed = [
  /^(index\.html|zirve\.svg|sw\.js|manifest\.webmanifest)$/,
  /^(assets|simge|world|world\/licenses)$/,
  /^simge\/(simge-[\w-]+\.png|acilis-\d+x\d+-\d\.jpg)$/,
  /^assets\/[\w-]+\.(js|css|woff2|jpg|svg|mp3)$/,
  /^world\/((ev|zemin|araba|kopek)-[0-9a-f]{16}\.bin|ufuk-[0-9a-f]{16}\.jpg)$/,
  /^world\/licenses\/[\w-]+\.txt$/,
]
export const stray = (files) =>
  files.filter((f) => !allowed.some((a) => a.test(f.replaceAll('\\', '/'))))
