import assert from 'node:assert/strict'
import { test } from 'node:test'
import JSZip from 'jszip'
import { convert } from './convert.ts'
import { samples } from './samples.ts'

for (const [extension, make] of Object.entries(samples)) {
  test(`convert ${extension}`, async () => {
    const text = await convert(await make(), extension)
    assert.match(text, /Reuniao com Ana/)
  })
}

test('slides come in order, with entities decoded', async () => {
  const zip = new JSZip()
  const slide = (text: string) => `<p:sld><a:p><a:r><a:t>${text}</a:t></a:r></a:p></p:sld>`
  zip.file('ppt/slides/slide10.xml', slide('dez')).file('ppt/slides/slide2.xml', slide('A &amp;lt; B'))
  assert.equal(await convert(await zip.generateAsync({ type: 'uint8array' }), '.pptx'), '## Slide 1\n\nA &lt; B\n\n## Slide 2\n\ndez')
})

test('a CSV from Excel in Windows-1252 keeps its accents', async () => {
  const bytes = Uint8Array.from('José,direção', c => c.charCodeAt(0))
  assert.match(await convert(bytes, '.csv'), /José,direção/)
})

test('a scanned PDF counts as empty', async () => {
  const pdf = new TextDecoder().decode(await samples['.pdf']()).replace('Reuniao com Ana', '               ')
  assert.equal((await convert(new TextEncoder().encode(pdf), '.pdf')).trim(), '')
})
