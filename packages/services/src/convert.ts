import JSZip from 'jszip'
import { MarkItDown } from 'markitdown-ts'

const markitdown = new MarkItDown()

export async function convert(bytes: Uint8Array, extension: string): Promise<string> {
  if (extension === '.pptx') return slides(bytes)
  if (extension === '.epub') return book(bytes)
  const source = /^\.(csv|html?)$/.test(extension) ? Buffer.from(decode(bytes)) : Buffer.from(bytes)
  const result = await markitdown.convertBuffer(source, { file_extension: extension })
  if (!result) throw new Error('formato não reconhecido')
  // The PDF library marks every page, which would make a scan look like it had text.
  return extension === '.pdf' ? result.markdown.replace(/^-- \d+ of \d+ --$/gm, '').replace(/\n{3,}/g, '\n\n') : result.markdown
}

/** Excel in Brazil still saves CSV as Windows-1252, which is never valid UTF-8 once it has an accent. */
function decode(bytes: Uint8Array) {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch {
    return new TextDecoder('windows-1252').decode(bytes)
  }
}

// markitdown-ts has no EPUB support. A book is a zip of XHTML chapters, in the order the OPF spine lists them.
async function book(bytes: Uint8Array) {
  const zip = await JSZip.loadAsync(bytes)
  const read = (name: string) => zip.file(name)?.async('string')
  const opfPath = /full-path="([^"]+)"/.exec((await read('META-INF/container.xml')) ?? '')?.[1]
  const opf = opfPath && (await read(opfPath))
  if (!opfPath || !opf) throw new Error('livro EPUB sem conteúdo')
  const attr = (tag: string, name: string) => new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1] ?? ''
  const items = new Map([...opf.matchAll(/<item\s[^>]*>/g)].map(([tag]) => [attr(tag, 'id'), attr(tag, 'href')]))
  const parts = await Promise.all([...opf.matchAll(/<itemref\s[^>]*>/g)].map(async ([tag]) => {
    const href = items.get(attr(tag, 'idref'))
    // Hrefs are relative to the OPF and percent-encoded.
    const file = href && decodeURIComponent(new URL(href, `http://x/${opfPath}`).pathname.slice(1))
    const html = file && (await read(file))
    return html ? ((await markitdown.convertBuffer(Buffer.from(html), { file_extension: '.html' }))?.markdown ?? '').trim() : ''
  }))
  const title = /<dc:title[^>]*>([^<]+)</.exec(opf)?.[1]?.trim()
  const text = parts.filter(Boolean).join('\n\n')
  if (!text) throw new Error('nenhum capítulo encontrado')
  return title ? `# ${title}\n\n${text}` : text
}

// markitdown-ts has no PowerPoint support.
async function slides(bytes: Uint8Array) {
  const zip = await JSZip.loadAsync(bytes)
  const numbers = Object.keys(zip.files)
    .map(name => Number(/^ppt\/slides\/slide(\d+)\.xml$/.exec(name)?.[1]))
    .filter(Boolean)
    .sort((a, b) => a - b)
  if (!numbers.length) throw new Error('nenhum slide encontrado')
  const unescape = (text: string) =>
    text.replace(/&(lt|gt|quot|apos|amp);/g, (_, name) => ({ lt: '<', gt: '>', quot: '"', apos: "'", amp: '&' })[name as string]!)
  const parts = await Promise.all(numbers.map(async (number, i) => {
    const xml = await zip.file(`ppt/slides/slide${number}.xml`)!.async('string')
    const lines = xml.split('</a:p>').map(p => unescape([...p.matchAll(/<a:t>([^<]*)<\/a:t>/g)].map(m => m[1]).join('')))
    return `## Slide ${i + 1}\n\n${lines.filter(line => line.trim()).join('\n\n')}`
  }))
  return parts.join('\n\n')
}
