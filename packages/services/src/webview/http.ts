import type { HttpClient } from 'isomorphic-git'

export async function readBody(body: AsyncIterable<Uint8Array> | undefined) {
  const chunks: Uint8Array[] = []
  if (body) for await (const chunk of body) chunks.push(chunk)
  return Buffer.concat(chunks)
}

export function answer(url: string, statusCode: number, headers: Record<string, string>, bytes: Uint8Array) {
  const lower = Object.fromEntries(Object.entries(headers).map(([name, value]) => [name.toLowerCase(), value]))
  return { url, statusCode, statusMessage: String(statusCode), headers: lower, body: (async function* () { yield bytes })() }
}

/** Git over fetch. `reach` turns the repository address into one the page may call. */
export const fetchHttp = (reach = (url: string) => url): HttpClient => ({
  async request({ url, method = 'GET', headers = {}, body }) {
    // Without "omit" the browser answers a refused token with its own password window.
    const response = await fetch(reach(url), { method, headers, credentials: 'omit', body: body ? await readBody(body) as BodyInit : undefined })
    return answer(url, response.status, Object.fromEntries(response.headers), new Uint8Array(await response.arrayBuffer()))
  },
})
