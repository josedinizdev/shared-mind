import { renderDiagram } from '@shared-mind/utils'

const uso = 'Desenha um diagrama (JSON no formato do archify: architecture ou workflow) como SVG, sem login e sem guardar nada.\n\n' +
  'curl -X POST --data-binary @fluxo.diagram.json "https://ENDERECO/api/desenho" > fluxo.svg\n\n' +
  'Cada nó tem id, label, row e col (em fluxos, lane e col). As ligações usam from, to, label e variant.\n'
const limite = 1024 * 1024
const reply = (body: string, status = 200, type = 'text/plain; charset=utf-8') => new Response(body, { status, headers: { 'Content-Type': type, 'Cache-Control': 'no-store' } })

export const GET = () => reply(uso)

export async function POST(request: Request) {
  const text = await request.text()
  if (text.length > limite) return reply('O JSON passa de 1 MB.\n', 413)
  let diagram
  try {
    diagram = JSON.parse(text)
  } catch {
    return reply(`O corpo precisa ser um JSON válido.\n\n${uso}`, 400)
  }
  try {
    return reply(renderDiagram(diagram), 200, 'image/svg+xml; charset=utf-8')
  } catch (error) {
    return reply(`Não foi possível desenhar: ${(error as Error).message}\n`, 422)
  }
}
