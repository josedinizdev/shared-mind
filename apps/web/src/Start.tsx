import { useEffect, useState } from 'react'
import { App } from '@shared-mind/pages/app'
import { createWebviewBrain, fetchHttp } from '@shared-mind/services/webview'

const TOKEN = 'shared-mind-token'

window.brain = createWebviewBrain({
  author: 'Shared Mind Web',
  http: fetchHttp(url => url.replace(/^https:\/\/github\.com\//, '/git/')),
  token: {
    get: async () => localStorage.getItem(TOKEN),
    set: async token => localStorage.setItem(TOKEN, token),
  },
})

export function Start() {
  const [mine, setMine] = useState<boolean>()
  useEffect(() => {
    // Asks the browser not to clear the notes when the disk gets full.
    navigator.storage?.persist?.()
    // Two tabs on the same storage would overwrite each other's edits. The lock lasts as long as the tab.
    const leaving = new AbortController()
    navigator.locks.request('shared-mind', { ifAvailable: true }, async lock => {
      setMine(!!lock)
      if (lock) await new Promise(done => leaving.signal.addEventListener('abort', done))
    })
    return () => leaving.abort()
  }, [])
  if (mine === undefined) return null
  if (mine) return <App />
  return (
    <main className="connect">
      <div>
        <h1>Shared Mind</h1>
        <p>O app já está aberto em outra aba.</p>
        <button className="primary" onClick={() => location.reload()}>Tentar de novo</button>
      </div>
    </main>
  )
}
