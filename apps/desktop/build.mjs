import { cpSync, rmSync } from 'node:fs'
import { build } from 'esbuild'

rmSync('dist', { recursive: true, force: true })
const common = { bundle: true, platform: 'node', logLevel: 'info' }
await build({
  ...common, entryPoints: ['src/main.ts'], outfile: 'dist/main.js', format: 'esm',
  // The converter's libraries load their own data files, so they stay in node_modules.
  external: ['electron', 'markitdown-ts'],
  banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" },
})
// A sandboxed preload cannot be an ES module.
await build({ ...common, entryPoints: ['src/preload.ts'], outfile: 'dist/preload.cjs', format: 'cjs', external: ['electron'] })
cpSync('../pages/dist', 'dist/pages', { recursive: true })
