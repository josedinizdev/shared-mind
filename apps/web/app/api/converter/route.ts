import { convert } from '@shared-mind/services/convert'
import { isConvertible } from '@shared-mind/utils'

export const runtime = 'nodejs'

const uso = 'Converte um arquivo em Markdown, sem login e sem guardar nada.\n\n' +
  'curl -X POST --data-binary @Contrato.pdf "https://ENDERECO/api/converter?nome=Contrato.pdf"\n\n' +
  'Formatos: PDF, DOCX, XLSX, PPTX, EPUB, HTML, CSV e IPYNB. Máximo de 4 MB.\n'
// Vercel refuses request bodies above 4.5 MB.
const limite = 4 * 1024 * 1024
const text = (body: string, status = 200) => new Response(body, { status, headers: { 'Content-Type': 'text/markdown; charset=utf-8', 'Cache-Control': 'no-store' } })

export const GET = () => text(uso)

export async function POST(request: Request) {
  const nome = new URL(request.url).searchParams.get('nome') ?? ''
  if (!isConvertible(nome)) return text(`Informe ?nome= com a extensão do arquivo.\n\n${uso}`, 415)
  if (Number(request.headers.get('content-length')) > limite) return text('O arquivo passa de 4 MB.\n', 413)
  const bytes = new Uint8Array(await request.arrayBuffer())
  if (!bytes.length) return text(`Envie o arquivo no corpo da requisição.\n\n${uso}`, 400)
  if (bytes.length > limite) return text('O arquivo passa de 4 MB.\n', 413)
  try {
    return text(await convert(bytes, nome.slice(nome.lastIndexOf('.')).toLowerCase()))
  } catch (error) {
    return text(`Não foi possível converter: ${(error as Error).message}\n`, 422)
  }
}
