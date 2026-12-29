// Everything in public/ is published. A list of allowed names also stops files nobody
// thought to forbid, such as .env.local or a log. Add a new public file here on purpose.
const allowed = [
  /^(index\.html|zirve\.svg)$/,
  /^(assets|world|world\/licenses)$/,
  /^assets\/[\w-]+\.(js|css|woff2)$/,
  /^world\/((ev|zemin)-[0-9a-f]{16}\.bin|ufuk-[0-9a-f]{16}\.jpg)$/,
  /^world\/licenses\/[\w-]+\.txt$/,
]
export const stray = (files) =>
  files.filter((f) => !allowed.some((a) => a.test(f.replaceAll('\\', '/'))))
