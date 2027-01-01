import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import { launches } from './scripts/acilis.mjs'
const { version } = JSON.parse(readFileSync('package.json', 'utf8'))
// The version number on the first pages and the launch pictures of iOS.
const launch = {
  name: 'acilis',
  transformIndexHtml: (html) => ({
    html: html.replaceAll('%SURUM%', version),
    tags: launches.map(({ file, media }) => ({
      tag: 'link',
      attrs: { rel: 'apple-touch-startup-image', media, href: '/' + file },
      injectTo: 'head',
    })),
  }),
}
export default defineConfig({
  plugins: [launch],
  server: { host: '127.0.0.1' },
  preview: { host: '127.0.0.1' },
  build: {
    target: 'es2022',
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/three/build/three.core.js')) return 'three-core'
          if (id.includes('/three/build/')) return 'three-webgl'
        },
      },
    },
  },
})
