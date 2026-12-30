// Test helper: the smallest valid file of each format, all with the same sentence.
import JSZip from 'jszip'

const SAY = 'Reuniao com Ana'
const zip = (files: Record<string, string>) => {
  const archive = new JSZip()
  for (const [name, text] of Object.entries(files)) archive.file(name, text)
  return archive.generateAsync({ type: 'uint8array' })
}
const types = (part: string, type: string) =>
  `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/${part}" ContentType="application/vnd.openxmlformats-officedocument.${type}+xml"/></Types>`
const rels = (type: string, target: string) =>
  `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/${type}" Target="${target}"/></Relationships>`

function pdf() {
  const stream = `BT /F1 24 Tf 72 700 Td (${SAY}) Tj ET`
  const objects = [
    '<</Type/Catalog/Pages 2 0 R>>', '<</Type/Pages/Kids[3 0 R]/Count 1>>',
    '<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>',
    `<</Length ${stream.length}>>stream\n${stream}\nendstream`, '<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>',
  ]
  let out = '%PDF-1.4\n'
  const offsets = objects.map((body, i) => {
    const at = out.length
    out += `${i + 1} 0 obj${body}endobj\n`
    return String(at).padStart(10, '0') + ' 00000 n \n'
  })
  const start = out.length
  return new TextEncoder().encode(`${out}xref\n0 6\n0000000000 65535 f \n${offsets.join('')}trailer<</Size 6/Root 1 0 R>>\nstartxref\n${start}\n%%EOF`)
}

export const samples: Record<string, () => Uint8Array | Promise<Uint8Array>> = {
  '.pdf': pdf,
  '.docx': () => zip({
    '[Content_Types].xml': types('word/document.xml', 'wordprocessingml.document.main'),
    '_rels/.rels': rels('officeDocument', 'word/document.xml'),
    'word/document.xml': `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>${SAY}</w:t></w:r></w:p></w:body></w:document>`,
  }),
  '.xlsx': () => zip({
    '[Content_Types].xml': types('xl/workbook.xml', 'spreadsheetml.sheet.main'),
    '_rels/.rels': rels('officeDocument', 'xl/workbook.xml'),
    'xl/workbook.xml': '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Plan" sheetId="1" r:id="rId1"/></sheets></workbook>',
    'xl/_rels/workbook.xml.rels': rels('worksheet', 'worksheets/sheet1.xml'),
    'xl/worksheets/sheet1.xml': `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>${SAY}</t></is></c></row></sheetData></worksheet>`,
  }),
  '.pptx': () => zip({ 'ppt/slides/slide1.xml': `<p:sld><a:p><a:r><a:t>${SAY}</a:t></a:r></a:p></p:sld>` }),
  '.html': () => new TextEncoder().encode(`<h1>${SAY}</h1>`),
  '.csv': () => new TextEncoder().encode(`${SAY},1\n`),
}
