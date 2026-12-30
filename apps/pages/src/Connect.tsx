import { useState, type FormEvent } from 'react'
import type { SyncResult } from '@shared-mind/model'

export const explain = (result: SyncResult & { ok: false }) =>
  ({
    offline: 'Sem conexão. Suas notas estão salvas neste aparelho.',
    auth: 'O GitHub recusou o token. Informe um token válido.',
    'not-found': 'Repositório não encontrado. Confira o endereço e o acesso do token.',
    'other-repo': result.message,
    failed: `Não foi possível sincronizar: ${result.message}`,
  })[result.error]

export function Connect({ url, reason, onDone, onCancel }: { url?: string; reason?: string; onDone(result: SyncResult & { ok: true }): void; onCancel?(): void }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(reason ?? '')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    const result = await window.brain.connect(String(data.get('url')), String(data.get('token')))
    setBusy(false)
    if (result.ok) onDone(result)
    else setError(explain(result))
  }

  return (
    <main className="connect">
      <form onSubmit={submit}>
        <h1>Shared Mind</h1>
        <p>Conecte o repositório do GitHub que guarda seu cérebro.</p>
        <label>
          Repositório
          <input name="url" type="url" required placeholder="https://github.com/voce/cerebro" autoComplete="off" defaultValue={url} readOnly={!!url} />
        </label>
        <label>
          Token de acesso
          <input name="token" type="password" required autoFocus={!!url} autoComplete="off" />
        </label>
        <p className="hint">
          No GitHub: Settings, Developer settings, Fine-grained tokens. Escolha só esse repositório e dê a permissão Contents: Read and write.
        </p>
        {error && <p role="alert">{error}</p>}
        <button className="primary" disabled={busy}>{busy ? 'Conectando…' : 'Conectar'}</button>
        {onCancel && <button type="button" onClick={onCancel}>Cancelar</button>}
      </form>
    </main>
  )
}
