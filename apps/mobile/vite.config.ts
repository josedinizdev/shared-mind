import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const at = (path: string) => fileURLToPath(new URL(path, import.meta.url))
const webview = '../../packages/services/src/webview'
const shims = at(`${webview}/node-shims.ts`)

export default defineConfig({
  base: './',
  plugins: [react()],
  resolve: {
    alias: [
      { find: /^(node:)?(fs|fs\/promises|path|url|util|os|stream|child_process)$/, replacement: shims },
      { find: /^(jsdom|ai|unzipper)$/, replacement: shims },
      { find: /^mammoth$/, replacement: at(`${webview}/mammoth.ts`) },
      { find: /^buffer$/, replacement: at('../../node_modules/buffer/index.js') },
    ],
  },
  build: { target: 'es2022', chunkSizeWarningLimit: 3000 },
})
