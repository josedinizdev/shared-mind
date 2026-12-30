// What markitdown-ts imports from Node, for the webview. Only the in-memory calls really run:
// the rest exists because the library mentions it when it loads.
export const existsSync = () => false
export const exec = () => {}
export const promisify = (f: unknown) => f
export const extname = (path: string) => /(?<=[^/])\.[^./]*$/.exec(path)?.[0] ?? ''
export const basename = (path: string) => path.slice(path.lastIndexOf('/') + 1)
export const generateText = () => Promise.reject(new Error('indisponível'))
export class PassThrough {}
export const URL = globalThis.URL
export class JSDOM {
  readonly window: { document: Document }
  constructor(html: string) {
    this.window = { document: new DOMParser().parseFromString(html, 'text/html') }
  }
}
export default { existsSync, extname, basename }
