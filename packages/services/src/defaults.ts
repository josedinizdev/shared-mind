import type { Note } from '@shared-mind/model'
import { desenhar } from './desenhar.ts'

const agents = `# Shared Mind: instruções para IA

Este repositório é um cérebro compartilhado entre uma pessoa e suas IAs. Tudo é Markdown, ligado por \`[[links]]\`. A pessoa usa o app Shared Mind; você edita os arquivos direto pelo Git.

## Por onde começar

1. Leia \`index.md\`, o ponto de entrada.
2. Leia \`graph/REPORT.md\` para ver as notas centrais, os grupos, os links quebrados e as ligações sugeridas.
3. Consulte \`graph/graph.json\` para achar as notas ligadas a um assunto. \`EXTRACTED\` é um link escrito; \`INFERRED\` é só uma citação do nome.

## Pastas

| Pasta | Conteúdo |
|---|---|
| \`people/\` | Uma nota por pessoa |
| \`projects/\` | Uma nota por projeto |
| \`notes/\` | O resto, uma ideia por arquivo |
| \`inbox/\` | Capturas rápidas, ainda sem organizar |
| \`files/\` | PDFs, documentos e imagens, cada um com seu \`.desc.md\` |
| \`graph/\` | Gerada pelo app. Não edite. Se divergir, valem as notas |

## Pessoas em projetos

Vincule pessoas na nota do projeto, com o papel de cada uma:

\`\`\`markdown
## Pessoas

- [[Ana Souza]]: design
- [[Beto Lima]]: cliente
\`\`\`

Não repita a lista na nota da pessoa: o app já mostra ali os projetos que a citam.

## Arquivos anexados

\`Contrato.pdf\` tem ao lado \`Contrato.desc.md\`, com o conteúdo em Markdown. Leia o \`.desc.md\` em vez do original e ligue notas a ele com \`[[Contrato.desc]]\`.

- O app cria o \`.desc.md\` de PDF, DOCX, XLSX, PPTX, EPUB, HTML, CSV e IPYNB, e o refaz se o original mudar. Suas anotações devem ir em outra nota.
- Para imagens, áudio e outros formatos, crie você o \`.desc.md\`, descrevendo o conteúdo. Comece com:

\`\`\`
---
source: foto.png
---
\`\`\`

## Ferramentas da IA

Para desenhar diagramas e gerar PDFs, leia \`.tools/INSTRUCOES.md\` antes. O app mantém esse arquivo e o \`.tools/desenhar.mjs\` sempre atualizados: não os edite.

## Regras

- Faça pull antes de editar. Commits pequenos, push ao terminar. Nunca use force push.
- Cada nota tem um nome único em todo o repositório, sem \`\\ / : * ? " < > | # ^ [ ]\`, e não difere de outro só por maiúsculas.
- Ligue notas com \`[[Nome]]\`, \`[[Nome|texto]]\` ou \`[[Nome#Seção]]\`.
- Ao renomear uma nota, atualize todos os links para ela.
- Mantenha \`index.md\` atualizado ao criar, renomear ou apagar notas importantes.
- Ao achar um arquivo com \`(conflito ...)\` no nome, junte o conteúdo na nota original e apague a cópia.
- Nunca grave senhas, tokens ou chaves.
`

const instructions = `# Ferramentas da IA

Este arquivo é mantido pelo app e refeito a cada sincronização. Não o edite: suas regras vão no \`AGENTS.md\`.

## Serviços do app, sem login e sem instalar nada

O app publica rotas que qualquer IA pode chamar com \`curl\`. Troque \`https://seu-app\` pelo endereço do app. Nada é guardado no servidor. Aceitam até 1 MB; o conversor, 4 MB.

| Rota | O que faz |
|---|---|
| \`POST /api/converter?nome=Arquivo.pdf\` | Converte PDF, DOCX, XLSX, PPTX, EPUB, HTML, CSV ou IPYNB em Markdown |
| \`POST /api/desenho\` | Transforma um JSON de diagrama (formato do archify) em SVG |
| \`POST /api/pdfxml?formato=A4\` | Transforma XML pdfxml em PDF |
| \`GET /pdfxml\` | Página para gerar e ver o PDF no navegador. Uma IA com navegador chama \`await window.gerarPdfxml(xml, { Format: 'A4' })\` |
| \`GET /pdfxml/LLM_GUIDE.md\`, \`/pdfxml/TAGS.md\`, \`/pdfxml/USAGE.md\` | Guias do pdfxml |

Um \`GET\` em cada \`/api/...\` mostra o modo de uso. Os erros voltam com o motivo: 400 corpo vazio ou inválido, 413 grande demais, 415 formato não aceito, 422 não foi possível converter, desenhar ou gerar.

\`\`\`
curl -X POST --data-binary @Contrato.pdf "https://seu-app/api/converter?nome=Contrato.pdf" > Contrato.md
curl -X POST --data-binary @Fluxo.diagram.json "https://seu-app/api/desenho" > Fluxo.svg
curl -X POST --data-binary @Contrato.pdfxml "https://seu-app/api/pdfxml?formato=A4" > Contrato.pdf
\`\`\`

Se o app estiver fora do ar, há alternativas locais: \`node .tools/desenhar.mjs\` desenha, e \`npx pdfxml\` gera PDF.

## Desenhos

Para desenhar um fluxo ou uma arquitetura, escreva um JSON no formato do [archify](https://github.com/tt-a1i/archify) e gere o SVG com a rota \`/api/desenho\` ou, sem internet, com o script do repositório:

\`\`\`
node .tools/desenhar.mjs files/Pagamento.diagram.json files/Pagamento.svg
\`\`\`

Guarde o JSON e o SVG em \`files/\` e crie \`Pagamento.desc.md\` com \`source: Pagamento.svg\`, descrevendo o desenho. Para mudar o desenho, edite o JSON e gere de novo.

\`\`\`json
{
  "diagram_type": "architecture",
  "meta": { "title": "Pagamento" },
  "components": [
    { "id": "app", "type": "frontend", "label": "App", "sublabel": "Checkout", "row": 0, "col": 0 },
    { "id": "api", "type": "backend", "label": "API", "row": 0, "col": 1 },
    { "id": "db", "type": "database", "label": "Pedidos", "row": 0, "col": 2 }
  ],
  "connections": [
    { "from": "app", "to": "api", "label": "Envia pedido", "variant": "emphasis" },
    { "from": "api", "to": "db", "label": "Grava", "variant": "dashed" }
  ]
}
\`\`\`

- Cada nó tem \`id\`, \`label\`, \`row\` e \`col\` (inteiros, a partir de 0). \`sublabel\` e \`type\` são opcionais. \`type\`: \`frontend\`, \`backend\`, \`database\`, \`external\`, \`messagebus\` ou \`security\`.
- Fluxos usam \`"diagram_type": "workflow"\`, \`lanes\` (\`[{ "id": "ui", "label": "Tela" }]\`), \`nodes\` com \`lane\` no lugar de \`row\`, e \`edges\` no lugar de \`connections\`.
- \`variant\` da ligação: \`emphasis\` (grossa) ou \`dashed\` (tracejada).
- As ligações são retas. Ponha nós que se ligam em células vizinhas, para a linha não passar por cima de outro nó.

## PDFs

Sempre que precisar gerar um PDF, use o **pdfxml**, nunca outra biblioteca. O XML é a fonte do PDF e fica guardado para manutenção:

- Guarde o XML em \`files/Contrato.pdfxml\`, ao lado de \`files/Contrato.pdf\`. Para mudar o PDF, edite o XML e gere de novo com o mesmo nome. Nunca edite o PDF.
- Antes de escrever, leia o \`LLM_GUIDE.md\` e o \`TAGS.md\` em \`/pdfxml/\` no endereço do app (por exemplo \`https://seu-app/pdfxml/LLM_GUIDE.md\`). Só use as tags e atributos de lá.
- Para gerar, use \`POST /api/pdfxml\` (tabela acima). Para testar vendo o resultado, abra \`/pdfxml\` no app, sem login. A rota não busca imagens por link nem por arquivo: use \`data:\` URI.
- O app cria o \`Contrato.desc.md\` a partir do PDF. Suas anotações vão em outra nota.
`

const index = `# Índice

Mapa do cérebro. Ligue aqui as notas mais importantes.

## Projetos

## Pessoas

## Notas
`

/** Files that let an AI work in the repository without the app. */
export const defaultFiles: Note[] = [
  { path: 'AGENTS.md', text: agents },
  { path: 'CLAUDE.md', text: '@AGENTS.md\n' },
  { path: 'index.md', text: index },
  ...['inbox', 'people', 'projects', 'notes', 'files'].map(folder => ({ path: `${folder}/.gitkeep`, text: '' })),
]

/** Files the app keeps current on every sync, in existing repositories too. AGENTS.md is not here because the person edits it. */
export const managedFiles: Note[] = [
  { path: '.tools/INSTRUCOES.md', text: instructions },
  { path: '.tools/desenhar.mjs', text: desenhar },
]
