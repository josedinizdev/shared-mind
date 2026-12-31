import { renderDiagram } from '@shared-mind/utils'

/** Script that goes into every notes repository, so any AI can draw without the app. Same drawing code as the app's editor. */
export const desenhar = `#!/usr/bin/env node
// Transforma um JSON no formato do archify (architecture ou workflow) em um SVG. Sem dependências.
// Uso: node .tools/desenhar.mjs files/Nome.diagram.json files/Nome.svg
import { readFileSync, writeFileSync } from 'node:fs'

${renderDiagram}

const [input, output = input?.replace(/(\\.diagram)?\\.json$/i, '') + '.svg'] = process.argv.slice(2)
if (!input) {
  console.error('Uso: node .tools/desenhar.mjs diagrama.json [saida.svg]')
  process.exit(1)
}
writeFileSync(output, renderDiagram(JSON.parse(readFileSync(input, 'utf8'))))
console.log(output)
`
