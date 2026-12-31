/** Made by browser/build.mjs. Runs in browsers and in Node: it needs no file system. */
export function pdfxml(xml: string, options?: Record<string, unknown>): Promise<Uint8Array>
