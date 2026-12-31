import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Command, FilePlus, Files, GitBranch, GitFork, House, Menu, PanelLeft, PanelRight, Link2, Paperclip, RefreshCw, Search, Trash2, X } from 'lucide-react'
import type { Note, SyncResult } from '@shared-mind/model'
import { buildMap, descriptionOf, folderOf, isNote, isValidName, linkResolver, maskCode, titleOf } from '@shared-mind/utils'
import { Attachment } from './Attachment.tsx'
import { Connect, explain } from './Connect.tsx'
import { Editor } from './Editor.tsx'
import { Explorer } from './Explorer.tsx'
import { GraphView } from './GraphView.tsx'
import { Home } from './Home.tsx'
import { Palette, type Choice } from './Palette.tsx'
import { BulkAdd } from './BulkAdd.tsx'
import { Popup, messageOf } from './Popup.tsx'
import { SourceControl } from './SourceControl.tsx'

const GRAPH = 'graph:'
const small = () => matchMedia('(max-width: 768px)').matches
/** A typed name becomes one file: a slash in it would silently make a folder. */
function pathOf(folder: string, name: string) {
  if (!isValidName(name)) throw new Error(`O nome "${name}" não pode ter \\ / : * ? " < > | # ^ [ ] nem começar ou terminar com ponto`)
  return `${folder && `${folder}/`}${name}.md`
}
const drawingTemplate = JSON.stringify({
  diagram_type: 'architecture',
  components: [{ id: 'a', type: 'frontend', label: 'Início', row: 0, col: 0 }, { id: 'b', type: 'backend', label: 'Fim', row: 0, col: 1 }],
  connections: [{ from: 'a', to: 'b', label: 'liga' }],
}, null, 2)
const pdfTemplate = '<Column Padding="2cm" Gap="8">\n  <Text TextType="title">Título</Text>\n  <Text>Texto do documento.</Text>\n</Column>\n'

export function App() {
  const [url, setUrl] = useState<string | null>()
  const [asking, setAsking] = useState(false)
  const [notes, setNotes] = useState<Note[]>([])
  const [files, setFiles] = useState<string[]>([])
  const [tabs, setTabs] = useState<string[]>([])
  const [active, setActive] = useState<string>()
  const [left, setLeft] = useState<'files' | 'search' | 'git' | null>(small() ? null : 'files')
  const [right, setRight] = useState(() => matchMedia('(min-width: 1100px)').matches)
  const [bulk, setBulk] = useState<string>()
  const [palette, setPalette] = useState<'notes' | 'commands'>()
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')
  const [notice, setNotice] = useState('')
  const [query, setQuery] = useState('')
  const [version, setVersion] = useState(0)
  const [revision, setRevision] = useState(0)
  const [fresh, setFresh] = useState<string>()
  const pending = useRef(new Map<string, string>())
  const timer = useRef(0)
  const picker = useRef<HTMLInputElement>(null)
  // Where the next picked files go: the folder whose + was clicked.
  const target = useRef('files')
  const [menu, setMenu] = useState<string>()

  const paths = useMemo(() => [...notes.map(n => n.path), ...files], [notes, files])
  const resolve = useMemo(() => linkResolver(paths), [paths])
  // The map reads every note, too slow for each key on a phone. It follows the saves instead.
  const [mapped, setMapped] = useState<Note[]>([])
  const shown = useRef(notes)
  shown.current = notes
  const map = useMemo(() => buildMap(mapped, files), [mapped, files])
  const note = notes.find(n => n.path === active)

  async function reload() {
    const [nextNotes, nextFiles] = [await window.brain.load(), await window.brain.files()]
    const known = new Set([...nextNotes.map(n => n.path), ...nextFiles, GRAPH])
    // What is being typed is newer than the disk.
    const current = nextNotes.map(note => ({ ...note, text: pending.current.get(note.path) ?? note.text }))
    setNotes(current)
    setMapped(current)
    setFiles(nextFiles)
    setVersion(version => version + 1)
    setTabs(tabs => tabs.filter(tab => known.has(tab)))
    setActive(active => (active && known.has(active) ? active : undefined))
  }

  /** Writes what was typed. An edit stays pending until the write succeeds. */
  async function flush() {
    clearTimeout(timer.current)
    if (pending.current.size) setMapped(shown.current)
    // All at once, not one after the other: the app may be closing.
    await Promise.all([...pending.current].map(async ([path, text]) => {
      await window.brain.write(path, text)
      if (pending.current.get(path) === text) pending.current.delete(path)
    }))
  }

  const attempt = async (action: () => Promise<unknown>) => {
    try {
      await flush()
      await action()
    } catch (error) {
      setNotice(messageOf(error))
    }
  }

  function edit(path: string, text: string) {
    pending.current.set(path, text)
    setNotes(notes => notes.map(n => (n.path === path ? { path, text } : n)))
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => attempt(async () => {}), 500)
  }

  function finished(result: SyncResult) {
    if (result.ok) {
      setStatus(`Sincronizado às ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`)
      if (result.conflicts.length) setNotice(`Houve conflito. Sua versão foi guardada em: ${result.conflicts.map(titleOf).join(', ')}`)
    } else {
      setStatus(result.error === 'offline' ? 'Sem conexão' : 'Não sincronizado')
      if (result.error === 'auth') setAsking(true)
      setNotice(explain(result))
    }
  }

  /** Git reset --hard: only after the person confirmed, and only once GitHub answered. */
  async function reset() {
    if (busy) return
    setBusy(true)
    setStatus('Restaurando…')
    await attempt(async () => {
      finished(await window.brain.reset())
      await reload()
      setRevision(revision => revision + 1)
    })
    setBusy(false)
  }

  async function sync(how: 'pull' | 'sync' = 'sync') {
    if (busy) return
    // Locked before the first wait, so nothing is typed over a version about to change.
    setBusy(true)
    setStatus('Sincronizando…')
    await attempt(async () => {
      finished(await window.brain[how]())
      await reload()
      setRevision(revision => revision + 1)
    })
    setBusy(false)
  }

  function show(tab?: string) {
    if (tab) setTabs(tabs => (tabs.includes(tab) ? tabs : [...tabs, tab]))
    setActive(tab)
    if (small()) {
      setLeft(null)
      setRight(false)
    }
  }

  const create = (path: string) => attempt(async () => {
    // Asks the disk, not the screen: writing over a note that is not on screen yet would erase it.
    const existing = linkResolver((await window.brain.load()).map(n => n.path))(titleOf(path))
    if (!existing) await window.brain.write(path, '')
    await reload()
    show(existing ?? path)
  })

  function createIn(folder: string) {
    let path = `${folder}/Sem título.md`
    for (let i = 2; resolve(titleOf(path)); i++) path = `${folder}/Sem título ${i}.md`
    setFresh(path)
    create(path)
  }

  function open(target: string) {
    const path = paths.includes(target) ? target : resolve(target)
    if (path) show(path)
    else create(`${target.includes('/') ? '' : 'notes/'}${target}.md`)
  }

  function close(tab: string) {
    const rest = tabs.filter(t => t !== tab)
    setTabs(rest)
    if (active === tab) setActive(rest[Math.min(tabs.indexOf(tab), rest.length - 1)])
  }

  const rename = (from: string, name: string) => attempt(async () => {
    const to = pathOf(folderOf(from), name)
    // Locked, or a letter typed meanwhile would be saved under the old name.
    setBusy(true)
    try {
      await window.brain.rename(from, to)
      setTabs(tabs => tabs.map(t => (t === from ? to : t)))
      setActive(active => (active === from ? to : active))
      await reload()
    } finally {
      setBusy(false)
    }
  })

  const remove = (path: string) => confirm(`Apagar "${titleOf(path)}"?`) && attempt(async () => {
    close(path)
    await window.brain.remove(path)
    await reload()
  })

  const attach = (list: Iterable<File>, folder = 'files') => attempt(async () => {
    const chosen = [...list]
    if (!chosen.length) return
    setBusy(true)
    setStatus('Convertendo…')
    try {
      let added = ''
      const refused: string[] = []
      for (const file of chosen) {
        try {
          if (isNote(file.name)) {
            const taken = linkResolver((await window.brain.load()).map(n => n.path))
            const notes = folder === 'files' ? 'inbox' : folder
            let path = `${notes}/${file.name}`
            for (let i = 2; taken(titleOf(path)); i++) path = `${notes}/${titleOf(file.name)} ${i}.md`
            await window.brain.write(path, await file.text())
            added = path
          } else added = await window.brain.attach(file.name, new Uint8Array(await file.arrayBuffer()), folder)
        } catch (error) {
          refused.push(messageOf(error))
        }
      }
      await reload()
      if (added) show(added)
      if (refused.length) setNotice(refused.join('. '))
    } finally {
      setStatus('')
      setBusy(false)
    }
  })

  /** A file born in the app, with a name asked now. attach picks another name if it is taken. */
  const makeFile = (folder: string, label: string, extension: string, content: string) => {
    const name = prompt(`Nome do ${label}`)?.trim()
    if (!name) return
    if (!isValidName(name)) return setNotice('Esse nome não pode ser usado: evite \\ / : * ? " < > | # ^ [ ]')
    attempt(async () => {
      const path = await window.brain.attach(name + extension, new TextEncoder().encode(content), folder)
      await reload()
      show(path)
    })
  }

  const makeFolder = (folder: string) => {
    const name = prompt(`Nome da nova pasta em ${folder}`)?.trim()
    if (!name) return
    if (!isValidName(name)) return setNotice('Esse nome não pode ser usado: evite \\ / : * ? " < > | # ^ [ ]')
    // A folder only exists while it holds something, so it is born with its first note.
    createIn(`${folder}/${name}`)
  }

  const newIn = (folder: string): Choice[] => [
    { label: 'Nova nota', run: () => createIn(folder) },
    { label: 'Novo arquivo do aparelho', run: () => { target.current = folder; picker.current!.click() } },
    { label: 'Novo link para baixar', run: () => attachLink(folder) },
    { label: 'Adicionar em massa (PDF e EPUB de um repositório do GitHub)', run: () => setBulk(folder) },
    { label: 'Nova pasta', run: () => makeFolder(folder) },
    { label: 'Novo desenho', run: () => makeFile(folder, 'desenho', '.diagram.json', drawingTemplate) },
    { label: 'Novo PDF (XML)', run: () => makeFile(folder, 'PDF', '.pdfxml', pdfTemplate) },
  ]

  const attachLink = (folder = 'files') => {
    const link = prompt('Link de um PDF, DOCX, XLSX, PPTX, EPUB, HTML, CSV ou IPYNB')?.trim()
    if (!link) return
    attempt(async () => {
      setBusy(true)
      setStatus('Baixando…')
      try {
        const added = await window.brain.attachLink(link, folder)
        await reload()
        show(added)
      } finally {
        setStatus('')
        setBusy(false)
      }
    })
  }

  // Failures from the editors and other screens arrive here, to show in the same popup.
  useEffect(() => {
    const show = (event: Event) => setNotice((event as CustomEvent<string>).detail)
    addEventListener('brain-error', show)
    return () => removeEventListener('brain-error', show)
  }, [])

  useEffect(() => {
    window.brain.repository().then(async url => {
      if (url) await reload()
      setUrl(url)
      if (url) sync('pull')
    }).catch(error => setNotice(messageOf(error)))
    const leave = () => { attempt(async () => {}) }
    document.addEventListener('visibilitychange', leave)
    addEventListener('pagehide', leave)
    return () => {
      document.removeEventListener('visibilitychange', leave)
      removeEventListener('pagehide', leave)
    }
  }, [])

  const commands: (Choice & { key?: string })[] = [
    { label: 'Início', run: () => show() },
    { label: 'Nova nota', key: 'n', run: () => createIn('inbox') },
    { label: 'Abrir nota', key: 'o', run: () => setPalette('notes') },
    { label: 'Abrir grafo', key: 'g', run: () => show(GRAPH) },
    { label: 'Buscar em todas as notas', key: 'shift+f', run: () => setLeft('search') },
    { label: 'Controle de versão (commit, push e merge)', run: () => setLeft('git') },
    { label: 'Sincronizar', key: 'shift+s', run: () => sync() },
    { label: 'Adicionar arquivo', run: () => picker.current!.click() },
    { label: 'Adicionar link', run: () => attachLink() },
    { label: 'Adicionar em massa (GitHub)', run: () => setBulk('files') },
    { label: 'Mostrar ou ocultar arquivos', run: () => setLeft(left ? null : 'files') },
    { label: 'Mostrar ou ocultar links', run: () => setRight(!right) },
    { label: 'Fechar aba', key: 'w', run: () => active && close(active) },
    ...(active && active !== GRAPH ? [{ label: 'Apagar arquivo atual', run: () => { remove(active) } }] : []),
    { label: 'Trocar token do GitHub', run: () => { setNotice(''); setAsking(true) } },
  ]
  const latest = useRef(commands)
  latest.current = commands
  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.altKey || document.querySelector('dialog[open], .connect')) return
      const key = (event.shiftKey ? 'shift+' : '') + event.key.toLowerCase()
      const command = key === 'p' ? { run: () => setPalette('commands') } : latest.current.find(c => c.key === key)
      if (!command) return
      event.preventDefault()
      // React drops the blur of a field it removes, and with it a title typed and not confirmed.
      if (document.activeElement?.matches('input.title')) (document.activeElement as HTMLElement).blur()
      command.run()
    }
    addEventListener('keydown', press)
    return () => removeEventListener('keydown', press)
  }, [])

  const toast = notice && <Popup key={notice} message={notice} onClose={() => setNotice('')} />
  if (url === undefined) return <>{toast}</>
  if (!url || asking) {
    return (
      <Connect
        url={url ?? undefined}
        reason={notice}
        onCancel={asking ? () => { setAsking(false); setNotice('') } : undefined}
        onDone={async result => {
          // Notes first: on an empty screen, opening a note by name would create a duplicate.
          await reload()
          setUrl(await window.brain.repository())
          setAsking(false)
          setNotice('')
          finished(result)
        }}
      />
    )
  }

  const outgoing = map.edges.filter(e => e.from === active && e.type === 'EXTRACTED')
  const backlinks = map.edges.filter(e => e.to === active && e.type === 'EXTRACTED')
  const suggested = map.edges.filter(e => (e.from === active || e.to === active) && e.type === 'INFERRED')
  const words = note ? (maskCode(note.text).match(/[\p{L}\p{N}]+/gu)?.length ?? 0) : 0
  const links = (title: string, items: string[]) => (
    <section>
      <h2>{title} <span className="count">{items.length}</span></h2>
      <ul>{items.map(path => <li key={path}><button className="row" title={path} onClick={() => open(path)}>{titleOf(path)}</button></li>)}</ul>
    </section>
  )
  const nameOf = (tab: string) => (tab === GRAPH ? 'Grafo' : titleOf(tab))
  const icon = (label: string, picture: ReactNode, run: () => void, pressed?: boolean) => (
    <button className="icon" aria-label={label} title={label} aria-pressed={pressed} onClick={run}>{picture}</button>
  )
  // New things start in the folder of what is open, so "Novo" lands where the person already is.
  const here = active && active !== GRAPH && folderOf(active) ? folderOf(active) : 'inbox'
  const syncIcon = <RefreshCw className={busy ? 'spin' : ''} />

  return (
    <div className="app" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); attach(e.dataTransfer.files) }}>
      <input ref={picker} type="file" multiple hidden accept=".md,.pdf,.docx,.xlsx,.pptx,.epub,.html,.htm,.csv,.ipynb" aria-label="Escolher arquivos" onChange={e => { attach(e.target.files!, target.current).then(() => { target.current = 'files'; if (picker.current) picker.current.value = '' }) }} />

      <div className="ribbon" role="toolbar" aria-label="Ações">
        {icon('Início', <House />, () => show(), !active)}
        {icon('Arquivos', <PanelLeft />, () => setLeft(left === 'files' ? null : 'files'), left === 'files')}
        {icon('Buscar', <Search />, () => setLeft(left === 'search' ? null : 'search'), left === 'search')}
        {icon('Controle de versão', <GitBranch />, () => setLeft(left === 'git' ? null : 'git'), left === 'git')}
        {icon('Novo', <FilePlus />, () => setMenu(here))}
        {icon('Grafo', <GitFork />, () => show(GRAPH), active === GRAPH)}
        {icon('Adicionar arquivo', <Paperclip />, () => picker.current!.click())}
        {icon('Adicionar link', <Link2 />, () => attachLink())}
        {icon('Comandos', <Command />, () => setPalette('commands'))}
        {icon('Sincronizar', syncIcon, () => sync())}
      </div>

      {(left || (right && note)) && <div className="shade" onClick={() => { setLeft(null); setRight(false) }} />}

      {left && (
        <aside className="left" aria-label={left === 'files' ? 'Painel de arquivos' : left === 'git' ? 'Painel de controle de versão' : 'Painel de busca'}>
          {left === 'files' ? <Explorer paths={paths} current={active} onOpen={show} onCreate={setMenu} /> : left === 'git' ? (
            <SourceControl notes={notes} files={files} busy={busy} onOpen={show} onCommit={message => attempt(() => window.brain.commit(message))} onPush={() => sync()} onMerge={() => sync('pull')} onReset={reset} />
          ) : (
            <SearchPanel notes={notes} query={query} onQuery={setQuery} onOpen={show} />
          )}
        </aside>
      )}

      <main>
        <div className="tabs" role="tablist" aria-label="Abas">
          {tabs.map(tab => (
            <div key={tab} className="tab" data-active={tab === active || undefined} onAuxClick={e => e.button === 1 && close(tab)}>
              <button role="tab" aria-selected={tab === active} onClick={() => setActive(tab)}>{nameOf(tab)}</button>
              <button className="icon" aria-label={`Fechar ${nameOf(tab)}`} onClick={() => close(tab)}><X /></button>
            </div>
          ))}
        </div>
        <header>
          <span className="menu">{icon('Menu', <Menu />, () => setLeft('files'))}</span>
          <span className="where">{active === GRAPH ? 'Grafo' : !active ? 'Início' : active.replace(/\.md$/, '').split('/').join(' / ')}</span>
          {active && active !== GRAPH && icon('Apagar', <Trash2 />, () => remove(active))}
          <span className="menu">{icon('Comandos', <Command />, () => setPalette('commands'))}</span>
          {note && icon('Links', <PanelRight />, () => setRight(!right), right)}
        </header>

        {active === GRAPH && <GraphView map={map} onOpen={open} current={tabs.findLast(t => t !== GRAPH)} />}
        {note && (
          <article key={note.path}>
            <Title value={titleOf(note.path)} fresh={note.path === fresh} disabled={busy} onRename={name => rename(note.path, name)} />
            <Editor text={note.text} revision={revision} readOnly={busy} titles={notes.map(n => titleOf(n.path))} exists={target => !!resolve(target)} onOpen={open} onChange={text => edit(note.path, text)} />
          </article>
        )}
        {active && files.includes(active) && (
          <article key={active}>
            <h1 className="title">{titleOf(active)}</h1>
            <Attachment path={active} onOpen={show} onSaved={() => { attempt(reload) }}
              description={notes.find(n => n.path === descriptionOf(active, at => notes.find(n => n.path === at)?.text))?.path} />
          </article>
        )}
        {!active && (
          <article className="home">
            <div className="actions">
              <button onClick={() => createIn('inbox')}>Criar nota <kbd>Ctrl N</kbd></button>
              <button onClick={() => setPalette('notes')}>Abrir nota <kbd>Ctrl O</kbd></button>
              <button onClick={() => show(GRAPH)}>Ver o grafo <kbd>Ctrl G</kbd></button>
            </div>
            <Home version={version} exists={path => paths.includes(path)} onOpen={show} />
          </article>
        )}
      </main>

      {right && note && (
        <aside className="right" aria-label="Links da nota">
          {links('Citada por', backlinks.map(e => e.from))}
          {links('Links', outgoing.map(e => e.to))}
          {links('Ligações sugeridas', suggested.map(e => (e.from === active ? e.to : e.from)))}
        </aside>
      )}

      <footer>
        <span role="status">{status}</span>
        {note && <span>{backlinks.length} citações</span>}
        {note && <span>{words} palavras</span>}
      </footer>

      <nav className="bottom" aria-label="Navegação">
        {icon('Início', <House />, () => show(), !active)}
        {icon('Arquivos', <Files />, () => setLeft('files'))}
        {icon('Buscar', <Search />, () => setLeft('search'))}
        {icon('Controle de versão', <GitBranch />, () => setLeft('git'))}
        {icon('Novo', <FilePlus />, () => setMenu(here))}
        {icon('Grafo', <GitFork />, () => show(GRAPH))}
        {icon('Sincronizar', syncIcon, () => sync())}
      </nav>

      {palette === 'notes' && (
        <Palette hint="Abrir ou criar nota" onClose={() => setPalette(undefined)} onCreate={name => attempt(async () => create(pathOf('inbox', name)))}
          choices={paths.map(path => ({ label: titleOf(path), detail: folderOf(path), run: () => show(path) }))} />
      )}
      {bulk !== undefined && <BulkAdd folder={bulk} onClose={() => setBulk(undefined)} onDone={() => attempt(reload)} />}
      {menu && <Palette hint={`Novo em ${menu}`} onClose={() => setMenu(undefined)} choices={newIn(menu)} />}
      {palette === 'commands' && <Palette hint="Escolha um comando" onClose={() => setPalette(undefined)} choices={commands} />}
      {toast}
    </div>
  )
}

function Title({ value, fresh, disabled, onRename }: { value: string; fresh: boolean; disabled: boolean; onRename(name: string): void }) {
  const [text, setText] = useState(value)
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => { if (fresh) input.current!.select() }, [])
  const done = () => {
    const name = text.trim()
    if (name && name !== value) onRename(name)
    // Shows the current name until the rename lands, or for good if it is refused.
    setText(value)
  }
  return (
    <input ref={input} className="title" aria-label="Título" value={text} disabled={disabled} onChange={e => setText(e.target.value)} onBlur={done}
      onKeyDown={e => {
        if (e.key === 'Enter') e.currentTarget.blur()
        if (e.key === 'Escape') setText(value)
      }} />
  )
}

function SearchPanel({ notes, query, onQuery, onOpen }: { notes: Note[]; query: string; onQuery(q: string): void; onOpen(path: string): void }) {
  const wanted = query.trim().toLowerCase()
  const found = !wanted ? [] : notes.flatMap(({ path, text }) => {
    const at = text.toLowerCase().indexOf(wanted)
    if (at < 0 && !titleOf(path).toLowerCase().includes(wanted)) return []
    return [{ path, piece: at < 0 ? '' : text.slice(Math.max(0, at - 40), at + wanted.length + 60) }]
  })
  return (
    <div className="search">
      <input autoFocus type="search" placeholder="Buscar" aria-label="Buscar nas notas" value={query} onChange={e => onQuery(e.target.value)} />
      {wanted && <p className="hint">{found.length} {found.length === 1 ? 'resultado' : 'resultados'}</p>}
      <ul aria-label="Resultados">
        {found.slice(0, 100).map(({ path, piece }) => (
          <li key={path}><button onClick={() => onOpen(path)}><strong>{titleOf(path)}</strong><small>{piece}</small></button></li>
        ))}
      </ul>
    </div>
  )
}
