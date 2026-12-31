// The phone app in a browser: real interface, real services, real git server.
import { writeFileSync, readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test as base, type Page } from '@playwright/test'
import { startGitServer, TOKEN } from '../packages/services/src/git-server.ts'
import { samples } from '../packages/services/src/samples.ts'

type Server = Awaited<ReturnType<typeof startGitServer>>
const test = base.extend<{ server: Server; seed: Record<string, string>; app: Page }>({
  seed: [{}, { option: true }],
  server: async ({}, use) => {
    const server = await startGitServer()
    await use(server)
    server.stop()
  },
  app: async ({ page, server }, use) => {
    const errors: string[] = []
    page.on('pageerror', error => errors.push(error.message))
    const ai = server.clone()
    ai.git('checkout', '-q', '-B', 'main')
    const { mkdirSync } = await import('node:fs')
    for (const folder of ['notes', 'people', 'projects']) mkdirSync(join(ai.cwd, folder))
    writeFileSync(join(ai.cwd, 'projects/Site novo.md'), '# Plano\n\nTexto **forte** e `código`.\n\n## Pessoas\n\n- [[Ana Souza]]: design\n- [ ] ligar\n')
    writeFileSync(join(ai.cwd, 'people/Ana Souza.md'), 'Gosta de tipografia.\n')
    writeFileSync(join(ai.cwd, 'notes/Fontes.md'), 'Perguntar para Ana Souza.\n')
    ai.push()
    await page.goto('/')
    await page.getByLabel('Repositório').fill(server.url)
    await page.getByLabel('Token de acesso').fill(TOKEN)
    await page.getByRole('button', { name: 'Conectar' }).click()
    await expect(page.getByRole('heading', { name: 'Histórico de alterações' })).toBeVisible()
    await use(page)
    expect(errors).toEqual([])
  },
})

const isSmall = (page: Page) => page.viewportSize()!.width <= 768
/** Presses a button of the side ribbon or of the bottom bar, whichever the size shows. */
const press = (page: Page, name: string) =>
  page.getByRole(isSmall(page) ? 'navigation' : 'toolbar', { name: isSmall(page) ? 'Navegação' : 'Ações' }).getByRole('button', { name, exact: true }).click()
async function openNote(page: Page, name: string) {
  await expect(page.locator('main > header')).toBeVisible()
  await page.keyboard.press('Control+o')
  await page.getByRole('combobox').fill(name)
  await page.keyboard.press('Enter')
  await expect(page.getByRole('textbox', { name: 'Título' })).toHaveValue(name)
}
const editor = (page: Page) => page.getByLabel('Texto da nota')
async function sync(page: Page) {
  await press(page, 'Sincronizar')
  await expect(page.locator('.spin')).toHaveCount(0)
}
async function fits(page: Page) {
  const wide = await page.evaluate(() => {
    const out = [...document.querySelectorAll('body *')].filter(e => {
      const box = e.getBoundingClientRect()
      if (!box.width || e.closest('.sr-only, .tabs, .cm-tooltip')) return false
      return box.right > innerWidth + 1 || box.left < -1
    })
    return out.map(e => `${e.tagName}.${e.className}`)
  })
  expect(wide).toEqual([])
}

test('a refused token is explained', async ({ page, server }) => {
  await page.goto('/')
  await page.getByLabel('Repositório').fill(server.url)
  await page.getByLabel('Token de acesso').fill('errado')
  await page.getByRole('button', { name: 'Conectar' }).click()
  await expect(page.locator('.connect [role=alert]')).toContainText('recusou o token')
  await fits(page)
})

test('the token guide opens the forms of GitHub filled in', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('link', { name: 'Criar repositório no GitHub' })).toHaveAttribute('href', /github\.com\/new\?.*visibility=private/)
  await expect(page.getByRole('link', { name: 'Criar token no GitHub' })).toHaveAttribute('href', /personal-access-tokens\/new\?.*contents=write/)
  await expect(page.getByRole('img', { name: /Only select repositories/ })).toBeVisible()
  await fits(page)
})

test('home shows each commit and what it did', async ({ app, server }) => {
  const ai = server.clone()
  writeFileSync(join(ai.cwd, 'notes/Fontes.md'), 'Usar Inter.\n')
  ai.push()
  await sync(app)
  const history = app.getByLabel('Histórico de alterações')
  await expect(history.getByRole('button', { name: /^Prepara o cérebro/ })).toBeVisible()
  await history.getByRole('button', { name: /^IA.* 1 arquivo$/ }).click()
  await history.getByRole('button', { name: 'editado notes/Fontes.md' }).click()
  const diff = app.getByLabel('Mudanças em notes/Fontes.md')
  await expect(diff.locator('.removed')).toHaveText('- Perguntar para Ana Souza.')
  await expect(diff.locator('.added')).toHaveText('+ Usar Inter.')
  await fits(app)
  await history.getByRole('button', { name: 'Abrir', exact: true }).click()
  await expect(app.getByRole('textbox', { name: 'Título' })).toHaveValue('Fontes')
})

test('live preview hides the Markdown, links people to projects and navigates', async ({ app }) => {
  await openNote(app, 'Site novo')
  await expect(editor(app).locator('.cm-h1')).toHaveText('Plano')
  await expect(editor(app)).toContainText('Texto forte e código.')
  await editor(app).getByRole('checkbox').click()
  await expect(editor(app).getByRole('checkbox')).toBeChecked()
  await fits(app)
  await editor(app).getByText('Ana Souza').click()
  await expect(app.getByRole('textbox', { name: 'Título' })).toHaveValue('Ana Souza')
  const links = app.getByLabel('Links da nota')
  if (!(await links.isVisible())) await app.getByRole('banner').or(app.locator('main > header')).getByRole('button', { name: 'Links' }).first().click()
  await expect(links.getByRole('button', { name: 'Site novo' })).toBeVisible()
  await expect(links.getByRole('button', { name: 'Fontes' })).toBeVisible()
  await fits(app)
})

test('a note is written, completed, renamed, synced and survives a reload', async ({ app, server }) => {
  await press(app, 'Novo')
  await app.getByRole('option', { name: 'Nova nota' }).click()
  await expect(app.getByRole('textbox', { name: 'Título' })).toBeFocused()
  await app.keyboard.type('Reunião')
  await app.keyboard.press('Enter')
  await expect(app.getByRole('textbox', { name: 'Título' })).toHaveValue('Reunião')
  await editor(app).click()
  await app.keyboard.type('Falar com [[Ana')
  await app.getByRole('option', { name: 'Ana Souza' }).click()
  await app.keyboard.type(' amanhã')
  await sync(app)
  await expect(editor(app)).toContainText('Ana Souza amanhã')
  const ai = server.clone()
  expect(readFileSync(join(ai.cwd, 'inbox/Reunião.md'), 'utf8')).toBe('Falar com [[Ana Souza]] amanhã')
  expect(readFileSync(join(ai.cwd, 'graph/REPORT.md'), 'utf8')).toContain('Reunião')

  await openNote(app, 'Ana Souza')
  await app.getByRole('textbox', { name: 'Título' }).fill('Ana Lima')
  await app.keyboard.press('Enter')
  await expect(app.getByRole('textbox', { name: 'Título' })).toHaveValue('Ana Lima')
  await app.waitForTimeout(300)
  await app.reload()
  await openNote(app, 'Reunião')
  await expect(editor(app)).toContainText('Ana Lima amanhã')
})

test('fast typing on a slow device loses nothing', async ({ app }) => {
  await openNote(app, 'Fontes')
  const slow = await app.context().newCDPSession(app)
  await slow.send('Emulation.setCPUThrottlingRate', { rate: 6 })
  await editor(app).click()
  await app.keyboard.press('Control+a')
  const text = 'o rato roeu a roupa do rei de roma e a rainha remendou '.repeat(3).trim()
  await app.keyboard.type(text)
  await expect(editor(app)).toHaveText(text)
  await slow.send('Emulation.setCPUThrottlingRate', { rate: 1 })
  await app.waitForTimeout(800)
  await app.reload()
  await openNote(app, 'Fontes')
  await expect(editor(app)).toHaveText(text)
})

test('creating a note with a taken name opens the existing one', async ({ app }) => {
  await app.keyboard.press('Control+n')
  await expect(app.getByRole('textbox', { name: 'Título' })).toHaveValue('Sem título')
  await editor(app).click()
  await app.keyboard.type('importante')
  await app.waitForTimeout(700)
  await app.keyboard.press('Control+o')
  await app.getByRole('combobox').fill('sem titulo')
  await expect(app.getByRole('option')).toHaveCount(1)
  await app.keyboard.press('Enter')
  await expect(editor(app)).toHaveText('importante')
})

test('a conflict keeps both versions and says so', async ({ app, server }) => {
  await openNote(app, 'Fontes')
  await editor(app).click()
  await app.keyboard.press('Control+a')
  await app.keyboard.type('do app')
  const ai = server.clone()
  writeFileSync(join(ai.cwd, 'notes/Fontes.md'), 'da IA\n')
  ai.push()
  await sync(app)
  await expect(app.locator('.popup')).toContainText('Fontes (conflito')
  await app.getByRole('button', { name: 'OK' }).click()
  await expect(editor(app)).toHaveText('da IA')
  await fits(app)
})

test('explorer, search and graph', async ({ app }) => {
  const files = app.getByLabel('Painel de arquivos')
  if (!(await files.isVisible())) await press(app, 'Arquivos')
  await expect(files.getByRole('button', { name: 'people', exact: true })).toBeVisible()
  await files.getByRole('button', { name: 'Fontes' }).click()
  await expect(app.getByRole('textbox', { name: 'Título' })).toHaveValue('Fontes')
  if (isSmall(app)) await expect(files).toBeHidden()

  await press(app, 'Buscar')
  await app.getByLabel('Buscar nas notas').fill('TIPOGRAFIA')
  await expect(app.getByText('1 resultado')).toBeVisible()
  await fits(app)
  await app.getByLabel('Resultados').getByRole('button').click()
  await expect(app.getByRole('textbox', { name: 'Título' })).toHaveValue('Ana Souza')

  if (!isSmall(app)) await press(app, 'Buscar')
  await press(app, 'Grafo')
  const graph = app.getByLabel('Grafo', { exact: true }).and(app.locator('section'))
  await expect(graph.getByRole('button', { name: 'Ana Souza, 2 ligações' })).toHaveCount(1)
  await app.waitForTimeout(1500)
  const painted = await graph.locator('canvas').last().evaluate((canvas: HTMLCanvasElement) =>
    canvas.width > 0 && canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data.some(v => v))
  expect(painted).toBe(true)
  await fits(app)
  await app.screenshot({ path: `test-results/telas/${test.info().project.name}-grafo.png` })
})

test('documents become .desc.md', async ({ app, server }) => {
  const choose = app.getByLabel('Escolher arquivos')
  for (const extension of ['.pdf', '.docx', '.xlsx', '.pptx']) {
    await choose.setInputFiles({ name: `Doc${extension.slice(1)}${extension}`, mimeType: 'application/octet-stream', buffer: Buffer.from(await samples[extension]()) })
    await app.getByRole('button', { name: 'Ler em Markdown' }).click()
    await expect(editor(app)).toContainText('Reuniao com Ana')
    await expect(editor(app)).not.toContainText('Não foi possível')
  }
  await fits(app)
  await sync(app)
  const ai = server.clone()
  expect(readFileSync(join(ai.cwd, 'files/Docpdf.desc.md'), 'utf8')).toContain('source: Docpdf.pdf')
  expect(existsSync(join(ai.cwd, 'files/Docpdf.pdf'))).toBe(true)
  for (const name of ['docx', 'xlsx', 'pptx']) expect(readFileSync(join(ai.cwd, `files/Doc${name}.desc.md`), 'utf8')).toMatch(/source-hash: \w+\n---\n\n.{0,40}Reuniao com Ana/s)
})

test('touch targets and screens on this size', async ({ app }) => {
  await app.screenshot({ path: `test-results/telas/${test.info().project.name}-inicio.png` })
  await openNote(app, 'Site novo')
  await app.screenshot({ path: `test-results/telas/${test.info().project.name}-nota.png` })
  if (!isSmall(app)) return
  for (const button of await app.locator('.bottom button, main > header button').all()) {
    const box = await button.boundingBox()
    if (box) expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44)
  }
  await press(app, 'Arquivos')
  await fits(app)
  await app.screenshot({ path: `test-results/telas/${test.info().project.name}-arquivos.png` })
})

test('a title with a slash is refused, and one left by a shortcut is kept', async ({ app }) => {
  const title = app.getByRole('textbox', { name: 'Título' })
  await openNote(app, 'Fontes')
  await title.fill('Reunião 12/05')
  await title.press('Enter')
  await expect(app.locator('.popup')).toContainText('não pode ter')
  await app.getByRole('button', { name: 'OK' }).click()
  await expect(title).toHaveValue('Fontes')
  await title.fill('Tipos')
  await app.keyboard.press('Control+g')
  await openNote(app, 'Tipos')
})

test('a dropped file is attached and not pasted into the note', async ({ app }) => {
  await openNote(app, 'Fontes')
  const files = await app.evaluateHandle(() => {
    const data = new DataTransfer()
    data.items.add(new File(['nome,papel'], 'Equipe.csv'))
    data.items.add(new File(['x'], 'ruim #1.csv'))
    return data
  })
  await editor(app).dispatchEvent('drop', { dataTransfer: files })
  await expect(app.locator('.popup')).toContainText('ruim #1.csv')
  await app.getByRole('button', { name: 'OK' }).click()
  await expect(app.getByRole('button', { name: 'Ler em Markdown' })).toBeVisible()
  await openNote(app, 'Fontes')
  await expect(editor(app)).toHaveText('Perguntar para Ana Souza.')
})

test('bulk add lists the PDFs and EPUBs of a public repository, lets some be unchecked, and adds the rest in the folder', async ({ app, server }) => {
  const pdf = Buffer.from(await samples['.pdf']())
  const cors = { 'access-control-allow-origin': '*' }
  await app.route('https://api.github.com/**', route => {
    const { pathname } = new URL(route.request().url())
    const body = pathname.endsWith('/livros')
      ? { default_branch: 'main' }
      : { truncated: false, tree: [
        { type: 'blob', path: 'README.md', size: 4 },
        { type: 'blob', path: 'teses/Um.pdf', size: pdf.length }, { type: 'blob', path: 'teses/Dois.pdf', size: pdf.length },
        { type: 'blob', path: 'Solto.PDF', size: pdf.length }, { type: 'blob', path: 'romances/Conto.epub', size: 10 },
      ] }
    return route.fulfill({ json: body, headers: cors })
  })
  await app.route('https://raw.githubusercontent.com/**', route => route.fulfill({ body: pdf, headers: cors, contentType: 'application/pdf' }))

  await press(app, 'Novo')
  await app.getByRole('option', { name: /Adicionar em massa/ }).click()
  const dialog = app.getByRole('dialog', { name: 'Adicionar em massa' })
  await dialog.getByLabel('Endereço do repositório').fill('https://github.com/dono/livros')
  await dialog.getByRole('button', { name: 'Procurar' }).click()
  await expect(dialog).toContainText('Achei 3 PDF e 1 EPUB')
  const boxes = dialog.getByRole('checkbox')
  await expect(boxes).toHaveCount(6) // 2 folders + 4 files
  await dialog.getByRole('button', { name: 'Desmarcar todos' }).click()
  await expect(dialog.getByRole('button', { name: 'Adicionar 0' })).toBeDisabled()
  await dialog.getByRole('button', { name: 'Marcar todos', exact: true }).click()
  await dialog.getByRole('checkbox', { name: 'teses/' }).uncheck() // a whole folder at once
  await expect(dialog.getByRole('button', { name: 'Adicionar 2' })).toBeVisible()
  await dialog.getByRole('button', { name: 'Adicionar 2' }).click()
  await expect(dialog).toContainText('2 arquivo(s) adicionado(s) em inbox/livros e enviado(s) ao GitHub, um commit por arquivo', { timeout: 60000 })
  await dialog.getByRole('button', { name: 'OK' }).click()
  // No manual Push: each download already went to GitHub in its own commit.
  const ai = server.clone()
  expect(existsSync(join(ai.cwd, 'inbox/livros/romances/Conto.epub'))).toBe(true)
  expect(existsSync(join(ai.cwd, 'inbox/livros/Solto.PDF'))).toBe(true)
  expect(existsSync(join(ai.cwd, 'inbox/livros/teses/Um.pdf'))).toBe(false)
  const subjects = ai.git('log', '--format=%s').split('\n').filter(subject => subject.startsWith('Adiciona inbox/livros/'))
  expect(subjects).toEqual([
    'Adiciona inbox/livros/romances/Conto.epub',
    'Adiciona inbox/livros/Solto.PDF',
  ])
  const newest = ai.git('show', '--name-only', '--format=', 'HEAD')
  expect(newest).toContain('inbox/livros/romances/Conto.epub')
  expect(newest).not.toContain('Solto.PDF')
})

test('a link being edited can be clicked to be fixed', async ({ app }) => {
  await openNote(app, 'Fontes')
  await editor(app).click()
  await app.keyboard.press('Control+a')
  await app.keyboard.type('ver [[Ana Suza]] ')
  await editor(app).getByText('Ana Suza').click()
  await expect(app.getByRole('textbox', { name: 'Título' })).toHaveValue('Fontes')
})

test('the version control tab shows what is not on GitHub, and commits before it pushes', async ({ app, server }) => {
  await press(app, 'Novo')
  await app.getByRole('option', { name: 'Nova nota' }).click()
  await expect(app.getByRole('textbox', { name: 'Título' })).toBeFocused()
  await app.keyboard.type('Rascunho')
  await app.keyboard.press('Enter')
  await expect(app.getByRole('textbox', { name: 'Título' })).toHaveValue('Rascunho')
  await press(app, 'Controle de versão')
  const panel = app.getByRole('complementary', { name: 'Painel de controle de versão' })
  await expect(panel.getByRole('heading', { name: 'Alterações sem commit (1)' })).toBeVisible()
  await panel.getByLabel('Mensagem do commit').fill('Minha ideia')
  await panel.getByRole('button', { name: 'Commit' }).click()
  await expect(panel.getByRole('heading', { name: 'Commits sem push (1)' })).toBeVisible()
  await expect(panel.getByText('Minha ideia')).toBeVisible()
  expect(existsSync(join(server.clone().cwd, 'inbox/Rascunho.md'))).toBe(false)
  await panel.getByRole('button', { name: 'Push' }).click()
  await expect(app.locator('.spin')).toHaveCount(0)
  await expect(panel.getByRole('heading', { name: 'Commits sem push (0)' })).toBeVisible()
  expect(existsSync(join(server.clone().cwd, 'inbox/Rascunho.md'))).toBe(true)

  await press(app, 'Novo')
  await app.getByRole('option', { name: 'Nova nota' }).click()
  await expect(app.getByRole('textbox', { name: 'Título' })).toBeFocused()
  await app.keyboard.type('Perdida')
  await app.keyboard.press('Enter')
  await expect(panel.getByRole('heading', { name: 'Alterações sem commit (1)' })).toBeVisible()
  await panel.getByRole('button', { name: 'Reset hard…' }).click()
  const ask = app.getByRole('alertdialog', { name: 'Reset hard' })
  await expect(ask).toContainText('1 alteração sem commit')
  await ask.getByRole('button', { name: 'Cancelar' }).click()
  await expect(panel.getByRole('heading', { name: 'Alterações sem commit (1)' })).toBeVisible()
  await panel.getByRole('button', { name: 'Reset hard…' }).click()
  await ask.getByRole('button', { name: 'Apagar e trazer do GitHub' }).click()
  await expect(app.locator('.spin')).toHaveCount(0)
  await expect(panel.getByRole('heading', { name: 'Alterações sem commit (0)' })).toBeVisible()
  expect(existsSync(join(server.clone().cwd, 'inbox/Perdida.md'))).toBe(false)
})
