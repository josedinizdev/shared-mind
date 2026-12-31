import { pdfxml } from '../../../../../vendor/pdfxml/pdfxml.browser.js'

export const runtime = 'nodejs'

const uso = 'Gera um PDF a partir de XML pdfxml, sem login e sem guardar nada.\n\n' +
  'curl -X POST --data-binary @Contrato.pdfxml "https://ENDERECO/api/pdfxml?formato=A4" > Contrato.pdf\n\n' +
  'formato (opcional): A0 a A6, LETTER ou LEGAL. Imagens só podem ser data: URI: o servidor não busca links nem arquivos.\n' +
  'Tags e atributos: https://ENDERECO/pdfxml/LLM_GUIDE.md e /pdfxml/TAGS.md\n'
const limite = 1024 * 1024
const reply = (body: BodyInit, status = 200, type = 'text/plain; charset=utf-8') => new Response(body, { status, headers: { 'Content-Type': type, 'Cache-Control': 'no-store' } })

export const GET = () => reply(uso)

export async function POST(request: Request) {
  const xml = await request.text()
  if (xml.length > limite) return reply('O XML passa de 1 MB.\n', 413)
  if (!xml.trim()) return reply(`Envie o XML no corpo da requisição.\n\n${uso}`, 400)
  const format = new URL(request.url).searchParams.get('formato')
  try {
    // A public server must not fetch URLs or read files on behalf of whoever sends the XML.
    const pdf = await pdfxml(xml, { ...(format && { Format: format.toUpperCase() }), Resources: { AllowLocalFiles: false, AllowRemote: false } })
    return reply(pdf as BodyInit, 200, 'application/pdf')
  } catch (error) {
    return reply(`Não foi possível gerar o PDF: ${(error as Error).message}\n`, 422)
  }
}
