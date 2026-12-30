import { Capacitor, CapacitorHttp } from '@capacitor/core'
import type { HttpClient } from 'isomorphic-git'

/** Git over the system's HTTP: GitHub does not allow git requests from a web page. */
export const http: HttpClient = {
  async request({ url, method = 'GET', headers = {}, body }) {
    const chunks: Uint8Array[] = []
    if (body) for await (const chunk of body) chunks.push(chunk)
    const sent = Buffer.concat(chunks)

    if (!Capacitor.isNativePlatform()) {
      const response = await fetch(url, { method, headers, body: body ? sent : undefined })
      return answer(response.url, response.status, Object.fromEntries(response.headers), new Uint8Array(await response.arrayBuffer()))
    }
    const response = await CapacitorHttp.request({
      url, method, headers, responseType: 'arraybuffer',
      // "file" is how the plugin takes base64 and sends the bytes.
      ...(body && { data: sent.toString('base64'), dataType: 'file' as const }),
    })
    const received = typeof response.data === 'string' ? new Uint8Array(Buffer.from(response.data, 'base64')) : new Uint8Array()
    return answer(response.url || url, response.status, response.headers, received)
  },
}

function answer(url: string, statusCode: number, headers: Record<string, string>, bytes: Uint8Array) {
  const lower = Object.fromEntries(Object.entries(headers).map(([name, value]) => [name.toLowerCase(), value]))
  return { url, statusCode, statusMessage: String(statusCode), headers: lower, body: (async function* () { yield bytes })() }
}
