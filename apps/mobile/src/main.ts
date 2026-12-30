import './buffer.ts'
import { SecureStorage } from '@aparajita/capacitor-secure-storage'
import { createBrain } from '@shared-mind/services'
import { fs } from './fs.ts'
import { http } from './http.ts'

window.brain = createBrain({
  fs, http,
  dir: 'brain',
  author: 'Shared Mind Mobile',
  token: {
    get: async () => (await SecureStorage.get('github-token')) as string | null,
    set: token => SecureStorage.set('github-token', token),
  },
  convert: async (...args) => (await import('./convert.ts')).convert(...args),
})

await import('@shared-mind/pages')
