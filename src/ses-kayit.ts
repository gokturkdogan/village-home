// The recorded sounds of nature, made once by scripts/ses-kayit.py, and of the dog, made by
// scripts/ses-kopek.py. Whose they are stands in
// docs/KAYNAKLAR.md and in the settings of the page.
// Calls lie in a row, each in a box `box` seconds long. A loop of `loop` seconds has a piece of
// itself before and behind it, so it plays without a seam although decoders add some silence.
export type Calls = { url: string; box: number; many: number }
export type Loop = { url: string; loop: number }
export const MARGIN = 0.25
// Vite looks for these words as they stand, so every address is written out.
export const calls = {
  karatavuk: { url: new URL('../assets/ses/karatavuk.mp3', import.meta.url).href, box: 3, many: 10 },
  kizilgerdan: { url: new URL('../assets/ses/kizilgerdan.mp3', import.meta.url).href, box: 3, many: 6 },
  guguk: { url: new URL('../assets/ses/guguk.mp3', import.meta.url).href, box: 1.5, many: 3 },
  baykus: { url: new URL('../assets/ses/baykus.mp3', import.meta.url).href, box: 3, many: 3 },
} satisfies Record<string, Calls>
// Of the dog.
export const voices = {
  havlama: { url: new URL('../assets/ses/havlama.mp3', import.meta.url).href, box: 0.45, many: 10 },
  sizlanma: { url: new URL('../assets/ses/sizlanma.mp3', import.meta.url).href, box: 1.2, many: 5 },
} satisfies Record<string, Calls>
export const loops = {
  soluma: { url: new URL('../assets/ses/soluma.mp3', import.meta.url).href, loop: 4 },
  kuslar: { url: new URL('../assets/ses/kuslar.mp3', import.meta.url).href, loop: 42 },
  circir: { url: new URL('../assets/ses/circir.mp3', import.meta.url).href, loop: 14 },
  ates: { url: new URL('../assets/ses/ates.mp3', import.meta.url).href, loop: 24 },
  cesme: { url: new URL('../assets/ses/cesme.mp3', import.meta.url).href, loop: 14 },
  ari: { url: new URL('../assets/ses/ari.mp3', import.meta.url).href, loop: 10 },
} satisfies Record<string, Loop>
export type Call = keyof typeof calls
export type Uttered = keyof typeof voices
export type Recorded = keyof typeof loops
