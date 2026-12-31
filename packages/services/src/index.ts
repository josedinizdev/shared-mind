import git, { type HttpClient, type PromiseFsClient } from 'isomorphic-git'
import type { BrainApi, Change, Commit, Note, Status, SyncError, SyncResult } from '@shared-mind/model'
import { buildMap, byText, descriptionOf, isAttachment, isConvertible, isNote, isSafePath, isValidName, linkResolver, mapFiles, renameLinks, titleOf } from '@shared-mind/utils'
import { defaultFiles, managedFiles } from './defaults.ts'
import { conflictPath, mergeText } from './merge.ts'
import { readBody } from './webview/http.ts'

export interface Platform {
  /** Node's fs, or anything with the same promise calls. */
  fs: PromiseFsClient
  http: HttpClient
  /** Folder that holds the local copy. */
  dir: string
  /** Commit author, so history shows which device wrote. */
  author: string
  /** Turns a document into Markdown. */
  convert(bytes: Uint8Array, extension: string): Promise<string>
  token: { get(): Promise<string | null>; set(token: string): Promise<void> }
}

interface Entry {
  oid: string
  mode: string
}
type Files = Map<string, Entry>
/** Text of a note, null when deleted, or the git object of an attachment. */
type Drafts = Record<string, string | null | { oid: string }>

class BrainError extends Error {
  readonly kind: SyncError
  constructor(kind: SyncError, message: string) {
    super(message)
    this.kind = kind
  }
}

/**
 * Notes live in git objects, with unsynced edits in one drafts file. There is no working tree:
 * thousands of small files are slow on a phone, and names from the AI may not be valid on this system.
 * shortcut: loose objects are never packed, add a re-clone if a brain gets slow after years of edits.
 */
export function createBrain({ fs, http, dir, author, token, convert }: Platform): BrainApi {
  const io = fs.promises as typeof fs.promises & { rename(from: string, to: string): Promise<void> }
  const gitdir = `${dir}/git`
  const draftsFile = `${dir}/drafts.json`
  const remote = 'origin'
  const cache = {}
  const repo = { fs, gitdir, cache }
  const texts = new Map<string, string>()
  /** Commits this app made since the last push, still free to be replaced. */
  const unpushed = new Set<string>()
  /** Conflict copies the person was not told about yet, because the sync failed after making them. */
  const unreported: string[] = []

  // One operation at a time: a write in the middle of a sync could be based on a replaced version.
  let last: Promise<unknown> = Promise.resolve()
  const exclusive = <T>(run: () => Promise<T>): Promise<T> => {
    const result = last.then(run)
    last = result.catch(() => {})
    return result
  }

  const network = {
    ...repo,
    http: {
      request: (request => http.request(request).catch(error => {
        throw new BrainError('offline', String(error?.message ?? error))
      })) as HttpClient['request'],
    },
    onAuth: async () => ({ username: 'x-access-token', password: (await token.get()) ?? '' }),
  }

  const config = (path: string): Promise<string | undefined> => git.getConfig({ ...repo, path }).catch(() => undefined)
  const oidOf = (ref: string) => git.resolveRef({ ...repo, ref }).catch(() => undefined)
  const branch = async () => (await config('sharedmind.branch')) ?? 'main'
  const head = async () => oidOf(`refs/heads/${await branch()}`)

  async function filesOf(commit: string | undefined): Promise<Files> {
    const files: Files = new Map()
    const walk = async (oid: string, prefix: string) => {
      for (const entry of (await git.readTree({ ...repo, oid })).tree) {
        if (entry.type === 'tree') await walk(entry.oid, `${prefix}${entry.path}/`)
        else files.set(prefix + entry.path, { oid: entry.oid, mode: entry.mode })
      }
    }
    if (commit) await walk(commit, '')
    return files
  }

  async function textOf(oid: string) {
    const known = texts.get(oid)
    if (known !== undefined) return known
    const text = new TextDecoder('utf-8', { ignoreBOM: true }).decode((await git.readBlob({ ...repo, oid })).blob)
    texts.set(oid, text)
    return text
  }

  async function entryOf(text: string): Promise<Entry> {
    const oid = await git.writeBlob({ ...repo, blob: new TextEncoder().encode(text) })
    texts.set(oid, text)
    return { oid, mode: '100644' }
  }

  async function writeTree(files: Files): Promise<string> {
    const here: { path: string; oid: string; mode: string; type: 'blob' | 'tree' | 'commit' }[] = []
    const folders = new Map<string, Files>()
    for (const [path, entry] of files) {
      const slash = path.indexOf('/')
      if (slash < 0) {
        here.push({ path, ...entry, type: entry.mode === '160000' ? 'commit' : 'blob' })
        continue
      }
      const folder = path.slice(0, slash)
      if (!folders.has(folder)) folders.set(folder, new Map())
      folders.get(folder)!.set(path.slice(slash + 1), entry)
    }
    for (const [path, inside] of folders) here.push({ path, oid: await writeTree(inside), mode: '040000', type: 'tree' })
    return git.writeTree({ ...repo, tree: here })
  }

  /** Commits only when there is something new, so equal maps do not fill the history. */
  async function commit(files: Files, message: string, parent: string[]) {
    const tree = await writeTree(files)
    if (parent.length === 1 && (await git.readCommit({ ...repo, oid: parent[0] })).commit.tree === tree) return
    unpushed.add(await git.commit({
      ...repo, message, tree, parent,
      ref: `refs/heads/${await branch()}`,
      author: { name: author, email: 'shared-mind@localhost' },
    }))
  }

  const isMissing = (error: unknown) => (error as { code?: string }).code === 'ENOENT'
  async function readDrafts(): Promise<Drafts> {
    // The .new file is the only copy if the app died between the two steps of a rename.
    for (const file of [draftsFile, `${draftsFile}.new`]) {
      try {
        return JSON.parse(await io.readFile(file, 'utf8'))
      } catch (error) {
        // A power cut can leave the file empty. Set it aside: the synced notes must still open.
        if (error instanceof SyntaxError) await io.rename(file, `${draftsFile}.damaged-${Date.now()}`)
        else if (!isMissing(error)) throw error
      }
    }
    return {}
  }
  async function writeDrafts(drafts: Drafts) {
    await io.writeFile(`${draftsFile}.new`, JSON.stringify(drafts), 'utf8')
    await io.rename(`${draftsFile}.new`, draftsFile)
  }

  async function notesIn(files: Files): Promise<Note[]> {
    const notes: Note[] = []
    for (const [path, { oid, mode }] of files) {
      if (isNote(path) && mode.startsWith('100')) notes.push({ path, text: await textOf(oid) })
    }
    return notes
  }

  async function load(): Promise<Note[]> {
    const drafts = await readDrafts()
    const saved = (await notesIn(await filesOf(await head()))).filter(note => !(note.path in drafts))
    const edited = Object.entries(drafts).flatMap(([path, text]) => (typeof text === 'string' ? [{ path, text }] : []))
    return [...saved, ...edited].sort((a, b) => byText(a.path, b.path))
  }

  /** Every path in the brain, with the drafts applied. */
  async function present(): Promise<Files> {
    const files = await filesOf(await head())
    for (const [path, draft] of Object.entries(await readDrafts())) {
      if (draft === null) files.delete(path)
      else files.set(path, { oid: typeof draft === 'string' ? '' : draft.oid, mode: '100644' })
    }
    return files
  }

  async function describe(path: string, oid: string) {
    const name = path.slice(path.lastIndexOf('/') + 1)
    let body: string
    try {
      body = (await convert((await git.readBlob({ ...repo, oid })).blob, name.slice(name.lastIndexOf('.')).toLowerCase())).trim()
      if (!body) body = '_O arquivo não tem texto que possa ser extraído. Pode ser uma digitalização._'
    } catch {
      // One broken document must not stop the sync, nor be retried on every one.
      // The library's message repeats the whole file, so it stays out of the note.
      body = '_Não foi possível converter este arquivo._'
    }
    return `---\nsource: ${name}\nsource-hash: ${oid}\n---\n\n${body}\n`
  }

  function checkNew(path: string, notes: Note[], replacing?: string) {
    if (!isSafePath(path) || !isNote(path) || !path.split('/').every(isValidName)) throw new Error(`Nome de nota inválido: ${path}`)
    // Unique in the whole brain: links carry only the name, and a second one would steal them.
    const same = linkResolver(notes.map(note => note.path).filter(other => other !== replacing))(titleOf(path))
    if (same) throw new Error(`Já existe uma nota com esse nome: ${same}`)
  }

  async function commitDrafts(given?: string) {
    const drafts = await readDrafts()
    const paths = Object.keys(drafts)
    if (!paths.length) return
    const parent = await head()
    const files = await filesOf(parent)
    for (const path of paths) {
      const text = drafts[path]
      if (text === null) files.delete(path)
      else files.set(path, typeof text === 'string' ? await entryOf(text) : { oid: text.oid, mode: '100644' })
    }
    const message = given?.trim() || (paths.length === 1 ? `Atualiza ${titleOf(paths[0])}` : `Atualiza ${paths.length} notas`)
    await commit(files, message, parent ? [parent] : [])
    await writeDrafts({})
  }

  /** Brings the remote branch in. Returns the copies made for conflicting notes. */
  async function mergeRemote(): Promise<string[]> {
    const name = await branch()
    const theirs = await oidOf(`refs/remotes/${remote}/${name}`)
    const ours = await head()
    if (!theirs || theirs === ours) return []
    const adopt = () => git.writeRef({ ...repo, ref: `refs/heads/${name}`, value: theirs, force: true })
    if (!ours) return adopt().then(() => [])
    // No common history gives an empty base: every difference becomes a copy, nothing is dropped.
    const [base] = (await git.findMergeBase({ ...repo, oids: [ours, theirs] })) as string[]
    if (base === theirs) return []
    if (base === ours) return adopt().then(() => [])

    const [our, old, their] = [await filesOf(ours), await filesOf(base), await filesOf(theirs)]
    const merged: Files = new Map(their)
    const copies: string[] = []
    for (const path of new Set([...our.keys(), ...old.keys()])) {
      const [o, b, t] = [our.get(path), old.get(path), their.get(path)]
      if (o?.oid === b?.oid || o?.oid === t?.oid) continue
      if (!o) {
        if (t?.oid === b?.oid) merged.delete(path)
        continue
      }
      if (!t || t.oid === b?.oid || path.startsWith('graph/')) {
        merged.set(path, o)
        continue
      }
      const text = isNote(path) ? mergeText(await textOf(o.oid), b ? await textOf(b.oid) : '', await textOf(t.oid)) : undefined
      if (text !== undefined) {
        merged.set(path, await entryOf(text))
        continue
      }
      const copy = conflictPath(path, other => merged.has(other) || our.has(other))
      merged.set(copy, o)
      copies.push(copy)
    }
    await commit(merged, 'Junta mudanças do GitHub', [ours, theirs])
    return copies
  }

  /** The files the app owns the text of, so a reset puts them back even where the person had edited them. */
  const restored = ['AGENTS.md', 'CLAUDE.md']

  async function writeGenerated(withDefaults: boolean, overwrite = false) {
    const parent = await head()
    const files = await filesOf(parent)
    let added = false
    if (withDefaults) {
      for (const { path, text } of defaultFiles) {
        const folder = path.endsWith('/.gitkeep') && path.slice(0, -'.gitkeep'.length)
        if (overwrite && restored.includes(path) ? (await entryOf(text)).oid !== files.get(path)?.oid : ![...files.keys()].some(file => file === path || (folder && file.startsWith(folder)))) {
          files.set(path, await entryOf(text))
          added = true
        }
      }
    }
    for (const { path, text } of managedFiles) {
      const entry = await entryOf(text)
      if (files.get(path)?.oid !== entry.oid) files.set(path, entry)
    }
    const notes = new Map((await notesIn(files)).map(note => [note.path, note.text]))
    for (const [path, { oid }] of [...files].filter(([path]) => isAttachment(path) && isConvertible(path))) {
      const description = descriptionOf(path, at => notes.get(at))
      const known = description && notes.get(description)
      // Without a hash someone wrote it by hand, and it is not ours to replace.
      if (!description || (known !== undefined && (!known.includes('\nsource-hash: ') || known.includes(`\nsource-hash: ${oid}\n`)))) continue
      const text = await describe(path, oid)
      notes.set(description, text)
      files.set(description, await entryOf(text))
    }
    for (const { path, text } of mapFiles(buildMap(await notesIn(files), [...files.keys()].filter(isAttachment)))) files.set(path, await entryOf(text))
    if (parent && unpushed.has(parent)) {
      // The map goes in the commit that changed it, so history has one entry per change.
      const made = (await git.readCommit({ ...repo, oid: parent })).commit
      if ((await writeTree(files)) !== made.tree) await commit(files, made.message.trim(), made.parent)
    } else await commit(files, added ? 'Prepara o cérebro' : 'Atualiza o mapa', parent ? [parent] : [])
  }

  async function fetch() {
    const name = await branch()
    const refs = await git.listServerRefs({ ...network, url: (await config(`remote.${remote}.url`))!, prefix: `refs/heads/${name}` })
    // An empty repository has nothing to fetch, and git.fetch fails on it.
    if (!refs.some(ref => ref.ref === `refs/heads/${name}`)) return
    await git.fetch({ ...network, remote, ref: name, singleBranch: true, tags: false })
  }

  async function run(push: boolean, withDefaults = false, overwrite = false): Promise<SyncResult> {
    try {
      if (!(await config(`remote.${remote}.url`))) throw new BrainError('failed', 'Nenhum repositório conectado')
      await commitDrafts()
      for (let attempt = 1; ; attempt++) {
        await fetch()
        unreported.push(...(await mergeRemote()))
        if (!push) break
        await writeGenerated(withDefaults, overwrite)
        const name = await branch()
        if ((await head()) === (await oidOf(`refs/remotes/${remote}/${name}`))) break
        try {
          await git.push({ ...network, remote, ref: name })
          unpushed.clear()
          break
        } catch (error) {
          // Someone pushed first: take their work in and try again.
          if (attempt === 3 || !['PushRejectedError', 'GitPushError'].includes((error as { code: string }).code)) throw error
        }
      }
      return { ok: true, conflicts: unreported.splice(0) }
    } catch (error) {
      return failure(error)
    }
  }

  /** One commit as the screens show it: who, when and what it changed, without the generated map. */
  async function summary({ oid, commit }: Awaited<ReturnType<typeof git.log>>[number]): Promise<Commit> {
    const [now, old] = [await filesOf(oid), await filesOf(commit.parent[0])]
    const changes: Change[] = []
    for (const path of new Set([...now.keys(), ...old.keys()])) {
      const [a, b] = [old.get(path)?.oid, now.get(path)?.oid]
      if (a !== b && !path.startsWith('graph/')) changes.push({ path, kind: !a ? 'added' : !b ? 'removed' : 'edited' })
    }
    return {
      id: oid, message: commit.message.trim(), author: commit.author.name, date: commit.author.timestamp * 1000,
      changes: changes.sort((a, b) => byText(a.path, b.path)),
    }
  }

  const brain: BrainApi = {
    repository: () => exclusive(async () => ((await head()) && (await config(`remote.${remote}.url`))) || null),

    connect: (address, newToken) => exclusive(async () => {
      const previous = await token.get().catch(() => null)
      const connected = await head()
      const attempt = async (): Promise<SyncResult> => {
        const url = cleanUrl(address)
        const current = connected && (await config(`remote.${remote}.url`))
        if (current && current !== url) throw new BrainError('other-repo', `Este aparelho já usa ${current}`)
        await token.set(newToken.trim())
        const refs = await git.listServerRefs({ ...network, url, prefix: 'HEAD', symrefs: true })
        if (!current) {
          const name = refs.find(ref => ref.ref === 'HEAD')?.target?.replace('refs/heads/', '') ?? 'main'
          await io.mkdir(dir, { recursive: true })
          await git.init({ ...repo, bare: true, defaultBranch: name })
          await git.addRemote({ ...repo, remote, url, force: true })
          await git.setConfig({ ...repo, path: 'sharedmind.branch', value: name })
        }
        return run(true, true)
      }
      const result = await attempt().catch(failure)
      if (!result.ok) {
        // A refused token must not replace the one that works, nor a mistyped address hold the device.
        if (previous) await token.set(previous)
        if (!connected) for (const ref of await git.listRefs({ ...repo, filepath: 'refs' }).catch(() => [])) await git.deleteRef({ ...repo, ref: `refs/${ref}` })
      }
      return result
    }),

    load: () => exclusive(load),

    write: (path, text) => exclusive(async () => {
      const notes = await load()
      if (!notes.some(note => note.path === path)) checkNew(path, notes)
      await writeDrafts({ ...(await readDrafts()), [path]: text })
    }),

    rename: (from, to) => exclusive(async () => {
      const notes = await load()
      if (!notes.some(note => note.path === from)) throw new Error(`Nota não encontrada: ${from}`)
      if (from === to) return
      checkNew(to, notes, from)
      const drafts: Drafts = { ...(await readDrafts()), [from]: null }
      const paths = notes.map(note => note.path)
      for (const note of notes) {
        const text = renameLinks(note.text, from, to, paths)
        if (note.path === from) drafts[to] = text
        else if (text !== note.text) drafts[note.path] = text
      }
      await writeDrafts(drafts)
    }),

    remove: path => exclusive(async () => {
      if (!(await present()).has(path) || !(isNote(path) || isAttachment(path))) return
      const drafts: Drafts = { ...(await readDrafts()), [path]: null }
      if (isAttachment(path)) {
        const notes = new Map((await load()).map(note => [note.path, note.text]))
        const description = descriptionOf(path, at => notes.get(at))
        if (description && notes.has(description)) drafts[description] = null
      }
      await writeDrafts(drafts)
    }),

    files: () => exclusive(async () => [...(await present()).keys()].filter(isAttachment).sort(byText)),

    readFile: path => exclusive(async () => {
      const file = (await present()).get(path)
      if (!file || !isAttachment(path)) throw new Error(`Arquivo não encontrado: ${path}`)
      return (await git.readBlob({ ...repo, oid: file.oid })).blob
    }),

    attach: (name, bytes, folder = 'files') => exclusive(async () => {
      if (!isValidName(name) || !isAttachment(name) || !isSafePath(folder) || !folder.split('/').every(isValidName) || !isAttachment(`${folder}/${name}`)) throw new Error(`Nome de arquivo inválido: ${folder}/${name}`)
      if (bytes.length > 50 * 1024 * 1024) throw new Error('O arquivo passa de 50 MB')
      const taken = new Set([...(await present()).keys()].map(path => path.toLowerCase()))
      const dot = name.lastIndexOf('.') < 1 ? name.length : name.lastIndexOf('.')
      let path = `${folder}/${name}`
      for (let i = 2; taken.has(path.toLowerCase()); i++) path = `${folder}/${name.slice(0, dot)} ${i}${name.slice(dot)}`
      const oid = await git.writeBlob({ ...repo, blob: bytes })
      const drafts: Drafts = { ...(await readDrafts()), [path]: { oid } }
      if (isConvertible(path)) {
        const notes = new Map((await load()).map(note => [note.path, note.text]))
        const description = descriptionOf(path, at => notes.get(at))
        if (description) drafts[description] = await describe(path, oid)
      }
      await writeDrafts(drafts)
      return path
    }),

    history: after => exclusive(async () => {
      const start = await head()
      if (!start) return []
      const page = 30
      const all = await git.log({ ...repo, ref: start })
      const from = after ? all.findIndex(entry => entry.oid === after) + 1 : 0
      return Promise.all(all.slice(from, from + page).map(summary))
    }),

    status: () => exclusive(async (): Promise<Status> => {
      const [name, ours] = [await branch(), await head()]
      const theirs = await oidOf(`refs/remotes/${remote}/${name}`)
      const [base] = ours && theirs ? ((await git.findMergeBase({ ...repo, oids: [ours, theirs] })) as string[]) : []
      // Commits of a branch that its common ancestor with the other side does not hold.
      const since = async (tip: string | undefined) => {
        const all = tip ? await git.log({ ...repo, ref: tip }) : []
        const stop = base ? all.findIndex(entry => entry.oid === base) : -1
        return stop < 0 ? all : all.slice(0, stop)
      }
      const had = ours ? await filesOf(ours) : new Map()
      const uncommitted = Object.entries(await readDrafts()).flatMap(([path, draft]): Change[] =>
        draft === null ? (had.has(path) ? [{ path, kind: 'removed' }] : []) : [{ path, kind: had.has(path) ? 'edited' : 'added' }])
      return {
        uncommitted: uncommitted.sort((a, b) => byText(a.path, b.path)),
        // shortcut: only the 50 newest unpushed commits are described, to keep the screen quick.
        ahead: await Promise.all((await since(ours)).slice(0, 50).map(summary)),
        behind: (await since(theirs)).length,
      }
    }),

    commit: message => exclusive(() => commitDrafts(message)),

    reset: () => exclusive(async () => {
      try {
        if (!(await config(`remote.${remote}.url`))) throw new BrainError('failed', 'Nenhum repositório conectado')
        // Before throwing anything away: with no connection, or nothing on GitHub, the local work is all there is.
        await fetch()
        const name = await branch()
        const theirs = await oidOf(`refs/remotes/${remote}/${name}`)
        if (!theirs) throw new BrainError('failed', 'O GitHub ainda não tem este branch, então não há o que trazer')
        await writeDrafts({})
        await git.writeRef({ ...repo, ref: `refs/heads/${name}`, value: theirs, force: true })
        unpushed.clear()
        return await run(true, true, true)
      } catch (error) {
        return failure(error)
      }
    }),

    versions: (oid, path) => exclusive(async () => {
      const { commit } = await git.readCommit({ ...repo, oid })
      const at = async (id: string | undefined) => {
        const file = (await filesOf(id)).get(path)
        return file ? textOf(file.oid) : ''
      }
      return { before: await at(commit.parent[0]), after: await at(oid) }
    }),

    save: (path, bytes) => exclusive(async () => {
      if (!isSafePath(path) || !isValidName(path.slice(path.lastIndexOf('/') + 1)) || !isAttachment(path)) throw new Error(`Nome de arquivo inválido: ${path}`)
      if (bytes.length > 50 * 1024 * 1024) throw new Error('O arquivo passa de 50 MB')
      const oid = await git.writeBlob({ ...repo, blob: bytes })
      await writeDrafts({ ...(await readDrafts()), [path]: { oid } })
    }),

    scanRepository: async address => {
      const found = /^(?:https?:\/\/)?(?:www\.)?github\.com\/([^/\s]+)\/([^/\s#?]+)(?:\/tree\/([^/\s#?]+))?/i.exec(address.trim())
      if (!found) throw new Error('Informe o endereço de um repositório do GitHub, como https://github.com/dono/repositorio')
      const [owner, repo] = [found[1], found[2].replace(/\.git$/i, '')]
      const api = async (path: string) => {
        const response = await http.request({ url: `https://api.github.com/repos/${owner}/${repo}${path}`, headers: { Accept: 'application/vnd.github+json' } })
        const text = new TextDecoder().decode(await readBody(response.body))
        if (response.statusCode === 404) throw new Error('Repositório não encontrado. Ele precisa ser público.')
        if (response.statusCode === 403 || response.statusCode === 429) throw new Error('O GitHub limitou as consultas deste aparelho. Tente de novo daqui a pouco.')
        if (response.statusCode !== 200) throw new Error(`O GitHub respondeu ${response.statusCode}`)
        return JSON.parse(text)
      }
      // shortcut: a branch with a slash in its name is read as its first part; use the default branch address then.
      const branch: string = found[3] ?? (await api('')).default_branch
      const tree = await api(`/git/trees/${encodeURIComponent(branch)}?recursive=1`)
      const segments = (path: string) => path.split('/').map(encodeURIComponent).join('/')
      const files = (tree.tree as { type: string; path: string; size?: number }[])
        .filter(entry => entry.type === 'blob' && /\.(pdf|epub)$/i.test(entry.path))
        .map(entry => ({ path: entry.path, size: entry.size ?? 0, url: `https://raw.githubusercontent.com/${owner}/${repo}/${encodeURIComponent(branch)}/${segments(entry.path)}` }))
      return { repo, branch, files, truncated: !!tree.truncated }
    },

    attachLink: async (address, folder) => {
      const url = new URL(address)
      if (!/^https?:$/.test(url.protocol)) throw new Error('Use um link http ou https')
      const name = decodeURIComponent(url.pathname.slice(url.pathname.lastIndexOf('/') + 1))
      if (!isConvertible(name)) throw new Error('O link precisa apontar para um arquivo PDF, DOCX, XLSX, PPTX, EPUB, HTML, CSV ou IPYNB')
      const response = await http.request({ url: url.href })
      if (response.statusCode !== 200) throw new Error(`O link respondeu ${response.statusCode}`)
      return brain.attach(name, await readBody(response.body), folder)
    },

    pull: () => exclusive(() => run(false)),
    sync: () => exclusive(() => run(true)),
  }
  return brain
}

function cleanUrl(address: string) {
  const url = URL.canParse(address.trim()) ? new URL(address.trim()) : undefined
  const local = url?.hostname === 'localhost' || url?.hostname === '127.0.0.1'
  if (!url || (url.protocol !== 'https:' && !(local && url.protocol === 'http:'))) {
    throw new BrainError('not-found', 'Use o endereço HTTPS do repositório')
  }
  return url.origin + url.pathname.replace(/\/+$/, '').replace(/\.git$/, '') + '.git'
}

function failure(error: unknown): SyncResult {
  const { message, kind, data } = error as { message: string; kind?: SyncError; data?: { statusCode?: number } }
  const status = data?.statusCode
  const byStatus: SyncError = status === 401 || status === 403 ? 'auth' : status === 404 ? 'not-found' : 'failed'
  return { ok: false, error: kind ?? byStatus, message }
}
