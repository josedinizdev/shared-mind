import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import { join } from 'node:path'
import { createServer } from 'node:http'
import { test, type TestContext } from 'node:test'
import http from 'isomorphic-git/http/node'
import { convert } from './convert.ts'
import { startGitServer, TOKEN } from './git-server.ts'
import { createBrain, type Platform } from './index.ts'
import { mergeText } from './merge.ts'

async function setup(t: TestContext) {
  const server = await startGitServer()
  t.after(server.stop)
  let devices = 0
  const device = (over: Partial<Platform> = {}) => {
    let saved: string | null = null
    const dir = join(server.root, `device${++devices}`)
    return createBrain({ fs, http, dir, author: 'Teste', convert, token: { get: async () => saved, set: async v => { saved = v } }, ...over })
  }
  const connected = async (over?: Partial<Platform>) => {
    const brain = device(over)
    assert.deepEqual(await brain.connect(server.url, TOKEN), { ok: true, conflicts: [] })
    return brain
  }
  return { server, device, connected }
}
const textIn = async (brain: ReturnType<typeof createBrain>, path: string) => (await brain.load()).find(n => n.path === path)?.text
const done = { ok: true, conflicts: [] }

test('an empty repository gets the default files, readable by plain git', async t => {
  const { server, connected } = await setup(t)
  const brain = await connected()
  assert.equal(await brain.repository(), server.url)
  const ai = server.clone()
  for (const file of ['AGENTS.md', 'CLAUDE.md', 'index.md', 'graph/graph.json', 'graph/REPORT.md', 'people/.gitkeep', '.tools/desenhar.mjs', '.tools/INSTRUCOES.md', 'projects/.gitkeep', 'inbox/.gitkeep', 'notes/.gitkeep'])
    assert.ok(fs.existsSync(join(ai.cwd, file)), file)
  assert.deepEqual((await brain.load()).map(n => n.path), ['index.md'])
  ai.git('fsck', '--strict')

  const diagram = join(ai.cwd, 'Fluxo.diagram.json')
  fs.writeFileSync(diagram, JSON.stringify({ meta: { title: 'Fluxo' }, components: [{ id: 'a', label: 'A & B', row: 0, col: 0 }, { id: 'b', label: 'B', row: 0, col: 1 }], connections: [{ from: 'a', to: 'b', label: 'vai' }] }))
  execFileSync('node', [join(ai.cwd, '.tools/desenhar.mjs'), diagram])
  assert.match(fs.readFileSync(join(ai.cwd, 'Fluxo.svg'), 'utf8'), /<svg[\s\S]*A &amp; B[\s\S]*<\/svg>/)
})

test('existing files and other branches names are respected', async t => {
  const { server, connected } = await setup(t)
  const ai = server.clone()
  fs.writeFileSync(join(ai.cwd, 'AGENTS.md'), 'minhas regras')
  fs.mkdirSync(join(ai.cwd, 'people'))
  fs.writeFileSync(join(ai.cwd, 'people/Ana.md'), 'oi')
  fs.writeFileSync(join(ai.cwd, 'foto.png'), Buffer.from([0, 255, 1]))
  fs.mkdirSync(join(ai.cwd, '.tools'))
  fs.writeFileSync(join(ai.cwd, '.tools/desenhar.mjs'), 'versão velha')
  ai.push()
  await connected()
  ai.git('pull', '-q', 'origin', 'main')
  assert.equal(fs.readFileSync(join(ai.cwd, 'AGENTS.md'), 'utf8'), 'minhas regras')
  // What the app owns is brought up to date, even where the repository already had it.
  assert.match(fs.readFileSync(join(ai.cwd, '.tools/desenhar.mjs'), 'utf8'), /renderDiagram/)
  assert.match(fs.readFileSync(join(ai.cwd, '.tools/INSTRUCOES.md'), 'utf8'), /## Desenhos[\s\S]*## PDFs/)
  assert.equal(fs.existsSync(join(ai.cwd, 'people/.gitkeep')), false)
  assert.deepEqual([...fs.readFileSync(join(ai.cwd, 'foto.png'))], [0, 255, 1])
})

test('edits travel between the app and the AI, with the map', async t => {
  const { server, connected } = await setup(t)
  const brain = await connected()
  await brain.write('projects/Site.md', '## Pessoas\n- [[Ana]]\n')
  await brain.write('people/Ana.md', '')
  assert.deepEqual(await brain.sync(), done)
  const ai = server.clone()
  const map = JSON.parse(fs.readFileSync(join(ai.cwd, 'graph/graph.json'), 'utf8'))
  assert.deepEqual(map.edges, [{ from: 'projects/Site.md', to: 'people/Ana.md', type: 'EXTRACTED' }])
  fs.writeFileSync(join(ai.cwd, 'people/Ana.md'), 'da IA')
  ai.push()
  assert.deepEqual(await brain.pull(), done)
  assert.equal(await textIn(brain, 'people/Ana.md'), 'da IA')
})

test('syncing with nothing new makes no commit', async t => {
  const { server, connected } = await setup(t)
  const brain = await connected()
  const before = server.clone().git('rev-parse', 'HEAD')
  await brain.sync()
  await brain.sync()
  assert.equal(server.clone().git('rev-parse', 'HEAD'), before)
})

test('changes to different lines merge; the same line keeps both versions', async t => {
  const { connected } = await setup(t)
  const a = await connected()
  await a.write('notes/N.md', 'um\ndois\ntrês\nquatro\n')
  await a.sync()
  const b = await connected()
  await a.write('notes/N.md', 'UM\ndois\ntrês\nquatro\n')
  await b.write('notes/N.md', 'um\ndois\ntrês\nQUATRO\n')
  await a.sync()
  assert.deepEqual(await b.sync(), done)
  assert.equal(await textIn(b, 'notes/N.md'), 'UM\ndois\ntrês\nQUATRO\n')

  await a.sync()
  await a.write('notes/N.md', 'de A\n')
  await b.write('notes/N.md', 'de B\n')
  await a.sync()
  const result = await b.sync()
  assert.ok(result.ok && result.conflicts.length === 1)
  assert.match(result.conflicts[0], /^notes\/N \(conflito \d{4}-\d\d-\d\d \d{6}\)\.md$/)
  assert.equal(await textIn(b, 'notes/N.md'), 'de A\n')
  await a.sync()
  assert.equal(await textIn(a, result.conflicts[0]), 'de B\n')
})

test('an edit wins over a deletion, whichever side deleted', async t => {
  const { connected } = await setup(t)
  const a = await connected()
  for (const n of ['x', 'y', 'z']) await a.write(`notes/${n}.md`, 'antes\n')
  await a.sync()
  const b = await connected()
  await a.remove('notes/x.md')
  await a.write('notes/y.md', 'editada\n')
  await a.remove('notes/z.md')
  await b.write('notes/x.md', 'editada\n')
  await b.remove('notes/y.md')
  await a.sync()
  assert.deepEqual(await b.sync(), done)
  assert.deepEqual((await b.load()).map(n => [n.path, n.text]).slice(1), [['notes/x.md', 'editada\n'], ['notes/y.md', 'editada\n']])
})

test('a push that loses the race is retried with the other work merged in', async t => {
  const { server, connected } = await setup(t)
  let raced = false
  let armed = false
  let push = () => {}
  const brain = await connected({
    http: {
      request: async request => {
        if (armed && !raced && request.url.endsWith('/git-receive-pack')) {
          raced = true
          push()
        }
        return http.request(request)
      },
    },
  })
  const ai = server.clone()
  push = () => {
    fs.writeFileSync(join(ai.cwd, 'notes/ia.md'), 'da IA')
    ai.push()
  }
  armed = true
  await brain.write('notes/app.md', 'do app')
  assert.deepEqual(await brain.sync(), done)
  assert.equal(raced, true)
  assert.deepEqual((await brain.load()).map(n => n.path), ['index.md', 'notes/app.md', 'notes/ia.md'])
  assert.ok(fs.existsSync(join(server.clone().cwd, 'notes/app.md')))
})

test('offline and bad-token failures keep the edits for the next sync', async t => {
  const { server, device, connected } = await setup(t)
  let online = true
  const brain = await connected({ http: { request: r => (online ? http.request(r) : Promise.reject(new Error('sem rede'))) } })
  online = false
  await brain.write('notes/n.md', 'guardada')
  const failed = await brain.sync()
  assert.equal(!failed.ok && failed.error, 'offline')
  assert.equal(await textIn(brain, 'notes/n.md'), 'guardada')
  online = true
  const denied = await brain.connect(server.url, 'errado')
  assert.equal(!denied.ok && denied.error, 'auth')
  assert.deepEqual(await brain.connect(server.url, TOKEN), done)
  assert.ok(fs.existsSync(join(server.clone().cwd, 'notes/n.md')))

  const other = await brain.connect('https://github.com/a/b', TOKEN)
  assert.equal(!other.ok && other.error, 'other-repo')
  const fresh = device()
  assert.equal((await fresh.connect(server.url, 'errado')).ok, false)
  assert.equal(await fresh.repository(), null)
  const plain = await fresh.connect('http://github.com/a/b', TOKEN)
  assert.equal(!plain.ok && plain.error, 'not-found')
})

test('the token never reaches the disk', async t => {
  const { server, connected } = await setup(t)
  const brain = await connected()
  await brain.sync()
  const files = fs.readdirSync(server.root, { recursive: true, withFileTypes: true }).filter(f => f.isFile())
  for (const file of files) assert.equal(fs.readFileSync(join(file.parentPath, file.name)).includes(TOKEN), false, file.name)
})

test('rename moves the links, and names that would escape or collide are refused', async t => {
  const { connected } = await setup(t)
  const brain = await connected()
  await brain.write('people/Ana.md', '')
  await brain.write('projects/Site.md', '[[Ana]]')
  await brain.rename('people/Ana.md', 'people/Ana Souza.md')
  assert.equal(await textIn(brain, 'projects/Site.md'), '[[Ana Souza]]')
  await brain.rename('people/Ana Souza.md', 'people/ana souza.md')
  assert.equal(await textIn(brain, 'people/ana souza.md'), '')
  for (const bad of ['../x.md', '.git/x.md', 'x.txt', 'AGENTS.md', 'graph/x.md', 'a:b.md', 'projects/site.md'])
    await assert.rejects(brain.write(bad, ''), Error, bad)
  await assert.rejects(brain.rename('projects/Site.md', 'people/ANA SOUZA.md'))
})

test('history tells what each commit did, by the app and by the AI', async t => {
  const { server, connected } = await setup(t)
  const brain = await connected()
  await brain.write('notes/a.md', 'um\n')
  await brain.sync()
  const ai = server.clone()
  fs.writeFileSync(join(ai.cwd, 'notes/a.md'), 'dois\n')
  fs.writeFileSync(join(ai.cwd, 'notes/b.md'), 'b')
  ai.push()
  await brain.pull()
  const log = await brain.history()
  assert.deepEqual(log.map(c => [c.author, c.message]), [['IA', 'IA'], ['Teste', 'Atualiza a'], ['Teste', 'Prepara o cérebro']])
  assert.deepEqual(log[0].changes, [{ path: 'notes/a.md', kind: 'edited' }, { path: 'notes/b.md', kind: 'added' }])
  assert.deepEqual(log[1].changes, [{ path: 'notes/a.md', kind: 'added' }])
  assert.deepEqual(await brain.versions(log[0].id, 'notes/a.md'), { before: 'um\n', after: 'dois\n' })
  assert.deepEqual(await brain.versions(log[2].id, 'index.md').then(v => v.before), '')
  assert.deepEqual((await brain.history(log[0].id)).map(c => c.id), [log[1].id, log[2].id])

  // A new device sees everything that happened before it.
  const seen = (await (await connected()).history()).map(c => c.message)
  assert.deepEqual(seen, ['Atualiza o mapa', 'IA', 'Atualiza a', 'Prepara o cérebro'])
})

test('a link to a convertible file is downloaded and described, any other is refused', async t => {
  const { connected } = await setup(t)
  const brain = await connected()
  const site = createServer((req, res) => res.writeHead(req.url === '/gone.csv' ? 404 : 200).end('nome,papel\nAna,design\n'))
  await new Promise<void>(ok => site.listen(0, '127.0.0.1', ok))
  t.after(() => { site.close() })
  const base = `http://127.0.0.1:${(site.address() as { port: number }).port}`
  assert.equal(await brain.attachLink(`${base}/Equipe%20nova.csv`), 'files/Equipe nova.csv')
  assert.match((await textIn(brain, 'files/Equipe nova.desc.md'))!, /Ana/)
  await assert.rejects(brain.attachLink(`${base}/foto.png`), /precisa apontar/)
  await assert.rejects(brain.attachLink(`${base}/gone.csv`), /404/)
  await assert.rejects(brain.attachLink('ftp://x/a.pdf'), /http/)
})

test('status lists what is not on GitHub, and commit keeps it local until a push', async t => {
  const { connected } = await setup(t)
  const brain = await connected()
  assert.deepEqual(await brain.status(), { uncommitted: [], ahead: [], behind: 0 })
  await brain.write('notes/Nova.md', 'oi')
  assert.deepEqual((await brain.status()).uncommitted, [{ path: 'notes/Nova.md', kind: 'added' }])
  await brain.commit('Minha mensagem')
  const after = await brain.status()
  assert.deepEqual([after.uncommitted, after.ahead.map(c => c.message), after.ahead[0].changes], [[], ['Minha mensagem'], [{ path: 'notes/Nova.md', kind: 'added' }]])
  assert.deepEqual(await brain.sync(), done)
  assert.deepEqual(await brain.status(), { uncommitted: [], ahead: [], behind: 0 })
  await brain.write('notes/Nova.md', 'oi de novo')
  await brain.remove('index.md')
  assert.deepEqual((await brain.status()).uncommitted, [{ path: 'index.md', kind: 'removed' }, { path: 'notes/Nova.md', kind: 'edited' }])
})

test('reset throws away local work, takes GitHub in and puts the default instructions back', async t => {
  const { server, connected } = await setup(t)
  const brain = await connected()
  const ai = server.clone()
  fs.writeFileSync(join(ai.cwd, 'AGENTS.md'), 'minhas regras')
  fs.writeFileSync(join(ai.cwd, 'notes/Da IA.md'), 'veio do GitHub')
  ai.push()
  await brain.write('notes/Commitada.md', 'so aqui')
  await brain.commit('local')
  await brain.write('notes/Rascunho.md', 'tambem so aqui')
  await brain.attach('foto.png', new Uint8Array([1, 2, 3]))

  assert.deepEqual(await brain.reset(), done)
  assert.deepEqual((await brain.load()).map(n => n.path).filter(path => path.startsWith('notes/')), ['notes/Da IA.md'])
  assert.deepEqual(await brain.files(), [])
  assert.deepEqual(await brain.status(), { uncommitted: [], ahead: [], behind: 0 })
  const after = server.clone()
  assert.match(fs.readFileSync(join(after.cwd, 'AGENTS.md'), 'utf8'), /Shared Mind: instruções para IA/)
  assert.ok(fs.existsSync(join(after.cwd, 'notes/Da IA.md')))
  assert.equal(fs.existsSync(join(after.cwd, 'notes/Commitada.md')), false)
  assert.equal(fs.existsSync(join(after.cwd, 'files/foto.png')), false)
})

test('reset keeps the local work when GitHub cannot be reached', async t => {
  const { connected } = await setup(t)
  let online = true
  const brain = await connected({ http: { request: r => (online ? http.request(r) : Promise.reject(new Error('sem rede'))) } })
  await brain.write('notes/Local.md', 'importante')
  online = false
  const result = await brain.reset()
  assert.equal(!result.ok && result.error, 'offline')
  assert.deepEqual((await brain.status()).uncommitted, [{ path: 'notes/Local.md', kind: 'added' }])
})

test('scanRepository lists the PDFs and EPUBs of a public repository, and they can be added from the links it gives', async t => {
  const calls: string[] = []
  const pdf = new TextEncoder().encode('%PDF-1.0 fake')
  const fake = {
    request: async ({ url }: { url: string }) => {
      calls.push(url)
      const reply = (status: number, body: string | Uint8Array) => ({ url, statusCode: status, statusMessage: '', headers: {}, body: (async function* () { yield typeof body === 'string' ? new TextEncoder().encode(body) : body })() })
      if (url === 'https://api.github.com/repos/dono/livros') return reply(200, JSON.stringify({ default_branch: 'principal' }))
      if (url.startsWith('https://api.github.com/repos/dono/livros/git/trees/principal')) {
        return reply(200, JSON.stringify({ truncated: true, tree: [
          { type: 'blob', path: 'README.md', size: 5 }, { type: 'tree', path: 'a' },
          { type: 'blob', path: 'a/Um livro.epub', size: 30 }, { type: 'blob', path: 'Tese final.PDF', size: 13 }, { type: 'blob', path: 'dados.csv', size: 2 },
        ] }))
      }
      if (url.startsWith('https://raw.githubusercontent.com/')) return reply(200, pdf)
      return reply(404, '{}')
    },
  }
  const { connected } = await setup(t)
  // Only the GitHub web addresses are faked; the notes repository still talks to the real test server.
  const brain = await connected({ http: { request: r => (/^https:\/\/(api|raw)\.github/.test(r.url) ? fake.request(r) : http.request(r)) } })
  for (const address of ['https://github.com/dono/livros', 'github.com/dono/livros.git', 'https://github.com/dono/livros/tree/principal/a']) {
    const scan = await brain.scanRepository(address)
    assert.deepEqual([scan.repo, scan.branch, scan.truncated, scan.files.map(f => f.path)], ['livros', 'principal', true, ['a/Um livro.epub', 'Tese final.PDF']])
  }
  const [epub] = (await brain.scanRepository('https://github.com/dono/livros')).files
  assert.equal(epub.url, 'https://raw.githubusercontent.com/dono/livros/principal/a/Um%20livro.epub')
  assert.equal(await brain.attachLink(epub.url, 'files/livros/a'), 'files/livros/a/Um livro.epub')
  await assert.rejects(brain.scanRepository('https://exemplo.com/x'), /repositório do GitHub/)
  await assert.rejects(brain.scanRepository('https://github.com/dono/inexistente'), /não encontrado/)
})

test('mergeText', () => {
  assert.equal(mergeText('a\nb\nc\nX', 'a\nb\nc\nd', 'A\nb\nc\nd'), 'A\nb\nc\nX')
  assert.equal(mergeText('x', 'a', 'y'), undefined)
})

test('attachments get a .desc.md, whether added in the app or pushed by the AI', async t => {
  const { server, connected } = await setup(t)
  const brain = await connected()
  const csv = new TextEncoder().encode('nome,papel\nAna,design\n')
  assert.equal(await brain.attach('Equipe.csv', csv), 'files/Equipe.csv')
  assert.match((await textIn(brain, 'files/Equipe.desc.md'))!, /^---\nsource: Equipe\.csv\n[\s\S]*Ana/)
  assert.equal(await brain.attach('Equipe.csv', csv), 'files/Equipe 2.csv')
  await brain.attach('Equipe.html', new TextEncoder().encode('<h1>Oi</h1>'))
  assert.match((await textIn(brain, 'files/Equipe.html.desc.md'))!, /# Oi/)
  await brain.attach('foto.png', new Uint8Array([0, 255, 7]))
  assert.equal(await brain.attach('Equipe.csv', csv, 'projects/Site'), 'projects/Site/Equipe.csv')
  assert.match((await textIn(brain, 'projects/Site/Equipe.desc.md'))!, /Ana/)
  for (const folder of ['../fora', 'graph', '.git', 'a//b']) await assert.rejects(brain.attach('x.csv', csv, folder), /inválido/)
  await brain.save('files/Equipe.csv', new TextEncoder().encode('nome\nBia\n'))
  assert.equal(new TextDecoder().decode(await brain.readFile('files/Equipe.csv')), 'nome\nBia\n')
  await assert.rejects(brain.save('../fora.txt', csv), /inválido/)
  assert.deepEqual(await brain.sync(), done)
  assert.deepEqual([...(await brain.readFile('files/foto.png'))], [0, 255, 7])

  const ai = server.clone()
  assert.deepEqual([...fs.readFileSync(join(ai.cwd, 'files/foto.png'))], [0, 255, 7])
  fs.writeFileSync(join(ai.cwd, 'notes/Dados.csv'), 'a,b\n1,2\n')
  fs.writeFileSync(join(ai.cwd, 'notes/Ruim.docx'), 'isto não é um docx')
  ai.push()
  assert.deepEqual(await brain.sync(), done)
  assert.match((await textIn(brain, 'notes/Dados.desc.md'))!, /source: Dados\.csv/)
  assert.match((await textIn(brain, 'notes/Ruim.desc.md'))!, /Não foi possível converter/)
  const before = server.clone().git('rev-parse', 'HEAD')
  await brain.sync()
  assert.equal(server.clone().git('rev-parse', 'HEAD'), before)

  await brain.remove('files/Equipe.csv')
  assert.equal((await brain.files()).includes('files/Equipe.csv'), false)
  assert.equal(await textIn(brain, 'files/Equipe.desc.md'), undefined)
})

test('a first connection that fails does not hold the device to that repository', async t => {
  const { server, device } = await setup(t)
  let writable = false
  const brain = device({
    http: { request: async r => (!writable && r.url.includes('receive-pack') ? { url: r.url, statusCode: 403, statusMessage: '', headers: {} } : http.request(r)) },
  })
  assert.equal((await brain.connect(server.url, TOKEN)).ok, false)
  assert.equal(await brain.repository(), null)
  const other = await brain.connect('http://127.0.0.1:1/x', TOKEN)
  assert.equal(!other.ok && other.error, 'offline')
  writable = true
  assert.deepEqual(await brain.connect(server.url, TOKEN), done)
})

test('a refused token does not replace the one that works', async t => {
  const { server, connected } = await setup(t)
  const brain = await connected()
  assert.equal((await brain.connect(server.url, 'errado')).ok, false)
  assert.deepEqual(await brain.sync(), done)
})

test('damaged drafts are set aside and the synced notes still open', async t => {
  const { server, connected } = await setup(t)
  const dir = join(server.root, 'damaged')
  const brain = await connected({ dir })
  await brain.write('notes/a.md', 'salva')
  await brain.sync()
  fs.writeFileSync(join(dir, 'drafts.json'), '')
  assert.equal(await textIn(brain, 'notes/a.md'), 'salva')
  assert.ok(fs.readdirSync(dir).some(name => name.startsWith('drafts.json.damaged-')))
})

test('note names are unique in the whole brain', async t => {
  const { connected } = await setup(t)
  const brain = await connected()
  await brain.write('people/Ana.md', '')
  await assert.rejects(brain.write('inbox/ana.md', ''), /Já existe/)
})

test('a conflict is reported even when the push after it fails', async t => {
  const { server, connected } = await setup(t)
  let online = true
  const brain = await connected({ http: { request: r => (online || !r.url.includes('receive-pack') ? http.request(r) : Promise.reject(new Error('caiu'))) } })
  await brain.write('notes/n.md', 'base\n')
  await brain.sync()
  const ai = server.clone()
  fs.writeFileSync(join(ai.cwd, 'notes/n.md'), 'IA\n')
  ai.push()
  await brain.write('notes/n.md', 'app\n')
  online = false
  assert.equal((await brain.sync()).ok, false)
  online = true
  const result = await brain.sync()
  assert.ok(result.ok && result.conflicts.length === 1)
})

test('a description written by hand is recognized and never replaced', async t => {
  const { server, connected } = await setup(t)
  const brain = await connected()
  const ai = server.clone()
  fs.writeFileSync(join(ai.cwd, 'files/foto.png'), 'x')
  fs.writeFileSync(join(ai.cwd, 'files/foto.desc.md'), 'um gato')
  fs.writeFileSync(join(ai.cwd, 'files/dados.csv'), 'a,b')
  fs.writeFileSync(join(ai.cwd, 'files/dados.desc.md'), 'resumo da IA')
  ai.push()
  await brain.sync()
  assert.equal(await textIn(brain, 'files/dados.desc.md'), 'resumo da IA')
  await brain.remove('files/foto.png')
  assert.equal(await textIn(brain, 'files/foto.desc.md'), undefined)
})
