import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const at = (path: string) => fileURLToPath(new URL(path, import.meta.url))
const shims = at('src/node-shims.ts')

export default defineConfig({
  base: './',
  plugins: [react()],
  resolve: {
    alias: [
      { find: /^(node:)?(fs|fs\/promises|path|url|util|os|stream|child_process)$/, replacement: shims },
      { find: /^(jsdom|ai)$/, replacement: shims },
      { find: /^mammoth$/, replacement: at('src/mammoth.ts') },
      { find: /^pdf-worker/, replacement: at('../../node_modules/pdf-parse/dist/pdf-parse/web/pdf.worker.mjs') },
      { find: /^buffer$/, replacement: at('../../node_modules/buffer/index.js') },
    ],
  },
  build: { target: 'es2022', chunkSizeWarningLimit: 3000,
    // The converter also has file-path code, never called here, that uses Node functions the shim lacks.
    rolldownOptions: { checks: { importIsUndefined: false } } },
})
