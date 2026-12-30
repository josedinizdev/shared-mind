import './buffer.ts'
import { createBrain, type Platform } from '../index.ts'
import { fs } from './fs.ts'

export { answer, fetchHttp, readBody } from './http.ts'

/** The brain inside a web page: the phone's WebView, with real files, or a browser, with IndexedDB. */
export const createWebviewBrain = (platform: Pick<Platform, 'author' | 'http' | 'token'>) =>
  createBrain({
    ...platform, fs, dir: 'brain',
    // Loaded on first use: the converters weigh more than the rest of the app.
    convert: async (...args) => (await import('./convert.ts')).convert(...args),
  })
