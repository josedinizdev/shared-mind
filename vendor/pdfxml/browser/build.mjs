// Bundles ../dist for browsers, the way the pdfxml site does. Needs pdfkit, bwip-js, qrcode, fast-xml-parser,
// svg-to-pdfkit, buffer and esbuild installed next to ../package.json (not part of this project's dependencies).
// Usage: node browser/build.mjs <output.js> (the project keeps it at vendor/pdfxml/pdfxml.browser.js)
import { build } from 'esbuild'
import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '..')
const require = createRequire(resolve(root, 'package.json'))
const out = process.argv[2]
if (!out) throw new Error('Usage: node browser/build.mjs <output.js> (the project keeps it at vendor/pdfxml/pdfxml.browser.js)')

await build({
  stdin: { contents: "export { default as pdfxml } from './dist/index.js';", resolveDir: root, loader: 'js' },
  bundle: true,
  format: 'esm',
  platform: 'browser',
  inject: [resolve(here, 'inject-buffer.js')],
  minify: true,
  target: 'es2022',
  outfile: resolve(out),
  alias: {
    pdfkit: require.resolve('pdfkit/js/pdfkit.standalone.js'),
    stream: resolve(here, 'shim-empty.js'),
    'node:async_hooks': resolve(here, 'shim-async-hooks.js'),
    'node:fs/promises': resolve(here, 'shim-empty.js'),
    'node:crypto': resolve(here, 'shim-empty.js'),
    fs: resolve(here, 'shim-empty.js'),
    'fs/promises': resolve(here, 'shim-empty.js'),
    path: resolve(here, 'shim-empty.js'),
    http: resolve(here, 'shim-empty.js'),
  },
  define: { global: 'globalThis', 'process.env.NODE_ENV': '"production"' },
  logLevel: 'warning',
})
