import JSZip from 'jszip'
import { MarkItDown } from 'markitdown-ts'

const markitdown = new MarkItDown()

export async function convert(bytes: Uint8Array, extension: string): Promise<string> {
  if (extension === '.pptx') return slides(bytes)
  const result = await markitdown.convertBuffer(Buffer.from(bytes), { file_extension: extension })
  if (!result) throw new Error('formato não reconhecido')
  return result.markdown
}

// markitdown-ts has no PowerPoint support.
async function slides(bytes: Uint8Array) {
  const zip = await JSZip.loadAsync(bytes)
  const numbers = Object.keys(zip.files)
    .map(name => Number(/^ppt\/slides\/slide(\d+)\.xml$/.exec(name)?.[1]))
    .filter(Boolean)
    .sort((a, b) => a - b)
  if (!numbers.length) throw new Error('nenhum slide encontrado')
  const decode = (text: string) =>
    text.replace(/&(lt|gt|quot|apos|amp);/g, (_, name) => ({ lt: '<', gt: '>', quot: '"', apos: "'", amp: '&' })[name as string]!)
  const parts = await Promise.all(numbers.map(async (number, i) => {
    const xml = await zip.file(`ppt/slides/slide${number}.xml`)!.async('string')
    const lines = xml.split('</a:p>').map(p => decode([...p.matchAll(/<a:t>([^<]*)<\/a:t>/g)].map(m => m[1]).join('')))
    return `## Slide ${i + 1}\n\n${lines.filter(line => line.trim()).join('\n\n')}`
  }))
  return parts.join('\n\n')
}
