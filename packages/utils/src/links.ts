import { byText, titleOf } from './paths.ts'

export interface Link {
  target: string
  label: string
  start: number
  end: number
}

/** Blanks code out, keeping every offset. */
export const maskCode = (text: string) =>
  text.replace(/^ {0,3}(`{3,}(?=[^`\n]*$)|~{3,})[^\n]*\n[\s\S]*?(?:^ {0,3}\1[`~]*[ \t]*$|$(?![\s\S]))|(?<!`)(`+)(?!`)[^\n]*?[^`\n]\2(?!`)/gm, code =>
    code.replace(/[^\n]/g, ' '))

export function parseLinks(text: string): Link[] {
  return [...maskCode(text).matchAll(/\[\[([^\[\]|#\n]+)(#[^\[\]|\n]*)?(?:\|([^\[\]\n]*))?\]\]/g)].map(m => ({
    target: m[1].trim(),
    label: m[3]?.trim() || m[1].trim() + (m[2] ?? ''),
    start: m.index,
    end: m.index + m[0].length,
  }))
}

const key = (name: string) => name.normalize('NFC').toLowerCase().replace(/\.md$/, '')

/** Finds the note a link target names, by file name or by full path. */
export function linkResolver(paths: string[]) {
  const found = new Map<string, string>()
  const add = (name: string, path: string) => found.has(name) || found.set(name, path)
  const sorted = [...paths].sort(byText)
  for (const path of sorted) add(key(path), path)
  for (const path of sorted) add(key(titleOf(path)), path)
  return (target: string) => found.get(key(target))
}

/** Points the links to `from` at `to`, keeping section and label. */
export function renameLinks(text: string, from: string, to: string, paths: string[]) {
  const before = linkResolver(paths)
  const after = linkResolver(paths.map(path => (path === from ? to : path)))
  const name = after(titleOf(to)) === to ? titleOf(to) : to.replace(/\.md$/i, '')
  let out = ''
  let last = 0
  for (const link of parseLinks(text)) {
    if (before(link.target) !== from) continue
    const raw = text.slice(link.start, link.end)
    out += text.slice(last, link.start) + raw.replace(/^\[\[[^\]|#]+/, () => '[[' + name)
    last = link.end
  }
  return out + text.slice(last)
}
