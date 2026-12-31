import { useEffect, useMemo, useRef, useState } from 'react'
import type { RemoteScan } from '@shared-mind/model'
import { messageOf } from './Popup.tsx'

const LIMIT = 50 * 1024 * 1024 // same limit attach() enforces
const size = (bytes: number) => (bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`)
const safe = (name: string) => name.replace(/[\\/:*?"<>|#^[\]\0-\x1f]/g, '_').replace(/^[. ]+|[. ]+$/g, '') || '_'
const kind = (path: string) => (/\.epub$/i.test(path) ? 'EPUB' : 'PDF')

type Stage = 'link' | 'scanning' | 'choose' | 'adding' | 'done'

/**
 * Adds every PDF and EPUB of a public GitHub repository, after the person picks which ones.
 * Each finished download is committed and pushed before the next starts, so a
 * long bulk add lands on GitHub one commit per file instead of all at the end.
 */
export function BulkAdd({ folder, onClose, onDone }: { folder: string; onClose(): void; onDone(): void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const stop = useRef(false)
  const [stage, setStage] = useState<Stage>('link')
  const [link, setLink] = useState('')
  const [error, setError] = useState('')
  const [scan, setScan] = useState<RemoteScan>()
  const [picked, setPicked] = useState<Set<string>>(new Set())
  const [progress, setProgress] = useState({ done: 0, total: 0, current: '', phase: '', added: 0 })
  const [failed, setFailed] = useState<string[]>([])
  useEffect(() => dialog.current!.showModal(), [])

  const files = scan?.files ?? []
  const usable = files.filter(f => f.size <= LIMIT)
  const count = (type: string) => files.filter(f => kind(f.path) === type).length
  // Folders and files in path order; a folder row comes right before what is inside it.
  const rows = useMemo(() => {
    const out: { path: string; depth: number; folder: boolean }[] = []
    const seen = new Set<string>()
    for (const { path } of [...files].sort((a, b) => a.path.localeCompare(b.path))) {
      const parts = path.split('/')
      parts.slice(0, -1).forEach((_, i) => {
        const dir = parts.slice(0, i + 1).join('/')
        if (!seen.has(dir)) { seen.add(dir); out.push({ path: dir, depth: i, folder: true }) }
      })
      out.push({ path, depth: parts.length - 1, folder: false })
    }
    return out
  }, [files])
  const under = (dir: string) => usable.filter(f => f.path.startsWith(`${dir}/`))

  const search = async () => {
    setError('')
    setStage('scanning')
    try {
      const found = await window.brain.scanRepository(link)
      setScan(found)
      setPicked(new Set(found.files.filter(f => f.size <= LIMIT).map(f => f.path)))
      setStage('choose')
    } catch (e) {
      setError(messageOf(e))
      setStage('link')
    }
  }

  const toggle = (paths: string[], on: boolean) => setPicked(old => {
    const next = new Set(old)
    paths.forEach(p => (on ? next.add(p) : next.delete(p)))
    return next
  })

  const add = async () => {
    const chosen = files.filter(f => picked.has(f.path))
    const problems: string[] = []
    let added = 0
    let sent = 0
    stop.current = false
    setStage('adding')
    // Flush whatever was already pending first, so it does not ride along
    // in the first download's commit: from here on, one commit per file.
    setProgress({ done: 0, total: chosen.length, current: '', phase: 'Enviando o que já estava pendente para o GitHub…', added })
    const flushed = await window.brain.sync()
    if (!flushed.ok) {
      problems.push(`Não consegui enviar o que já estava pendente, então nada foi baixado: ${flushed.message}`)
    } else {
      for (const file of chosen) {
        if (stop.current) break
        const dirs = file.path.split('/').slice(0, -1).map(safe)
        try {
          setProgress({ done: sent, total: chosen.length, current: file.path, phase: 'Baixando', added })
          const path = await window.brain.attachLink(file.url, [...folder.split('/'), safe(scan!.repo), ...dirs].join('/'))
          added++
          // Commit only this download (the file and its .desc.md), then push
          // it before the next one starts. The generated map is folded into
          // this same commit by sync(), so history gets one entry per file.
          setProgress({ done: sent, total: chosen.length, current: file.path, phase: 'Enviando para o GitHub', added })
          await window.brain.commit(`Adiciona ${path}`)
          const result = await window.brain.sync()
          if (!result.ok) throw new Error(`baixou, mas não foi para o GitHub: ${result.message}`)
          sent++
          for (const copy of result.conflicts) problems.push(`Cópia de conflito criada ao enviar ${file.path}: ${copy}`)
        } catch (e) {
          problems.push(`${file.path}: ${messageOf(e)}`)
          // A file that downloaded but did not push would be bundled into
          // the next file's commit, so stop instead of carrying on.
          if (added > sent) break
        }
      }
    }
    setProgress({ done: sent, total: chosen.length, current: '', phase: '', added })
    setFailed(problems)
    setStage('done')
    onDone()
  }

  const close = () => { stop.current = true; dialog.current!.close() }
  return (
    <dialog className="popup bulk" ref={dialog} aria-label="Adicionar em massa" onClose={onClose}>
      <h2>Adicionar em massa</h2>
      {stage === 'link' && (
        <form onSubmit={e => { e.preventDefault(); search() }}>
          <p>Endereço de um repositório público do GitHub. Só PDF e EPUB são procurados.</p>
          <input autoFocus value={link} onChange={e => setLink(e.target.value)} placeholder="https://github.com/dono/repositorio" aria-label="Endereço do repositório" />
          {error && <p role="alert">{error}</p>}
          <p className="actions">
            <button type="button" className="button" onClick={close}>Cancelar</button>
            <button className="primary" disabled={!link.trim()}>Procurar</button>
          </p>
        </form>
      )}
      {stage === 'scanning' && (
        <>
          <p>Procurando PDFs e EPUBs…</p>
          <progress aria-label="Procurando" />
          <p className="actions"><button className="button" onClick={close}>Cancelar</button></p>
        </>
      )}
      {stage === 'choose' && (
        <>
          <p>
            Achei <b>{count('PDF')} PDF</b> e <b>{count('EPUB')} EPUB</b> em {scan!.repo} ({scan!.branch}). Marcados: {picked.size} de {files.length}.
            {scan!.truncated && ' O repositório é grande demais para o GitHub listar tudo; esta lista está incompleta.'}
          </p>
          <p className="actions start">
            <button className="button" onClick={() => toggle(usable.map(f => f.path), true)}>Marcar todos</button>
            <button className="button" onClick={() => toggle(usable.map(f => f.path), false)}>Desmarcar todos</button>
          </p>
          <ul className="tree" aria-label="Arquivos encontrados">
            {rows.map(row => {
              const inside = row.folder ? under(row.path) : []
              const marked = inside.filter(f => picked.has(f.path)).length
              const file = files.find(f => f.path === row.path)
              return (
                <li key={row.path} style={{ paddingLeft: row.depth * 18 }}>
                  <label>
                    <input
                      type="checkbox"
                      ref={el => { if (el && row.folder) el.indeterminate = marked > 0 && marked < inside.length }}
                      checked={row.folder ? inside.length > 0 && marked === inside.length : picked.has(row.path)}
                      disabled={row.folder ? inside.length === 0 : file!.size > LIMIT}
                      onChange={e => toggle(row.folder ? inside.map(f => f.path) : [row.path], e.target.checked)}
                    />
                    {row.folder ? <b>{row.path.split('/').pop()}/</b> : row.path.split('/').pop()}
                    {file && <small> {size(file.size)}{file.size > LIMIT && ' (passa de 50 MB)'}</small>}
                  </label>
                </li>
              )
            })}
          </ul>
          <p className="actions">
            <button className="button" onClick={close}>Cancelar</button>
            <button className="primary" disabled={!picked.size} onClick={add}>Adicionar {picked.size}</button>
          </p>
        </>
      )}
      {stage === 'adding' && (
        <>
          <p>{progress.current ? `${progress.phase || 'Adicionando'} ${Math.min(progress.done + 1, progress.total)} de ${progress.total}…` : progress.phase}</p>
          <progress aria-label="Adicionando" max={progress.total} value={progress.done} />
          <p><small>{progress.current}</small></p>
          <p><small>Cada arquivo concluído é enviado ao GitHub na hora, em um commit próprio.</small></p>
          <p className="actions"><button className="button" onClick={() => { stop.current = true }}>Parar</button></p>
        </>
      )}
      {stage === 'done' && (
        <>
          <p>{progress.done} arquivo(s) adicionado(s) em {folder}/{scan!.repo} e enviado(s) ao GitHub, um commit por arquivo.{progress.added > progress.done && ' Um arquivo baixou mas ficou neste aparelho, aguardando Push.'}</p>
          {failed.length > 0 && <><p>Problemas ({failed.length}):</p><ul className="tree">{failed.map(f => <li key={f}><small>{f}</small></li>)}</ul></>}
          <p className="actions"><button className="primary" autoFocus onClick={close}>OK</button></p>
        </>
      )}
    </dialog>
  )
}
