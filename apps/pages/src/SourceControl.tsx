import { useEffect, useState } from 'react'
import type { Note, Status } from '@shared-mind/model'
import { titleOf } from '@shared-mind/utils'
import { Confirm } from './Confirm.tsx'
import { report } from './Popup.tsx'

const mark = { added: 'A', edited: 'M', removed: 'D' }

interface Props {
  notes: Note[]
  files: string[]
  busy: boolean
  onOpen(path: string): void
  onCommit(message: string): Promise<unknown>
  onPush(): void
  onMerge(): void
  onReset(): void
}

/** What is not on GitHub yet, and the three ways to move it: commit, push and merge. */
export function SourceControl({ notes, files, busy, onOpen, onCommit, onPush, onMerge, onReset }: Props) {
  const [status, setStatus] = useState<Status>()
  const [message, setMessage] = useState('')
  const [asking, setAsking] = useState(false)
  const refresh = () => window.brain.status().then(setStatus, error => report(`Não foi possível ler o estado do git: ${error.message}`))

  // Typing saves a draft half a second later, so wait a little longer than that.
  useEffect(() => {
    const timer = setTimeout(refresh, 700)
    return () => clearTimeout(timer)
  }, [notes, files, busy])

  const commit = async () => {
    await onCommit(message)
    setMessage('')
    refresh()
  }
  const list = (changes: { path: string; kind: keyof typeof mark }[]) => (
    <ul>
      {changes.map(({ path, kind }) => (
        <li key={path}>
          <button className="row file" disabled={kind === 'removed'} title={path} onClick={() => onOpen(path)}>
            <span>{titleOf(path)}</span><small>{mark[kind]}</small>
          </button>
        </li>
      ))}
    </ul>
  )

  if (!status) return <div className="scm"><p className="hint">Lendo…</p></div>
  const { uncommitted, ahead, behind } = status
  return (
    <div className="scm">
      <textarea aria-label="Mensagem do commit" placeholder="Mensagem do commit (opcional)" value={message} rows={2} onChange={e => setMessage(e.target.value)} />
      <p>
        <button className="primary" disabled={busy || !uncommitted.length} onClick={commit}>Commit</button>
        <button className="button" disabled={busy} title="Envia ao GitHub o que falta, já juntando o que veio de lá" onClick={onPush}>Push</button>
        <button className="button" disabled={busy} title="Traz do GitHub o que você ainda não tem e junta com o seu" onClick={onMerge}>Merge</button>
      </p>
      <h3>Alterações sem commit ({uncommitted.length})</h3>
      {uncommitted.length ? list(uncommitted) : <p className="hint">Nada pendente.</p>}
      <h3>Commits sem push ({ahead.length})</h3>
      {ahead.length ? (
        <ul>{ahead.map(commit => <li key={commit.id} title={commit.changes.map(c => `${mark[c.kind]} ${c.path}`).join('\n')}>{commit.message}</li>)}</ul>
      ) : <p className="hint">Tudo enviado.</p>}
      <h3>Zona de perigo</h3>
      <p><button className="danger" disabled={busy} onClick={() => setAsking(true)}>Reset hard…</button></p>
      {asking && (
        <Confirm title="Reset hard" action="Apagar e trazer do GitHub" onConfirm={onReset} onCancel={() => setAsking(false)}>
          <p>Isto joga fora <b>tudo que ainda não está no GitHub</b>:</p>
          <ul>
            <li>{uncommitted.length} {uncommitted.length === 1 ? 'alteração sem commit' : 'alterações sem commit'}</li>
            <li>{ahead.length} {ahead.length === 1 ? 'commit sem push' : 'commits sem push'}</li>
          </ul>
          <p>Em seguida o app traz tudo do GitHub, restaura o <code>AGENTS.md</code>, o <code>CLAUDE.md</code> e a pasta <code>.tools</code> para a versão do app (edições suas nesses arquivos se perdem) e envia essa atualização como um commit.</p>
          <p><b>Não dá para desfazer.</b></p>
        </Confirm>
      )}
      {behind > 0 && <p className="hint">{behind} {behind === 1 ? 'commit' : 'commits'} no GitHub para trazer. Use Merge.</p>}
    </div>
  )
}
