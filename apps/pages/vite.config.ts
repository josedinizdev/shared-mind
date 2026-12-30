import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Relative paths, because Electron opens the build from a file.
export default defineConfig({ base: './', plugins: [react()], build: { chunkSizeWarningLimit: 1500 } })
