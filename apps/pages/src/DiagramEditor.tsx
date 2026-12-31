import { useEffect, useMemo, useState } from 'react'
import { renderDiagram } from '@shared-mind/utils'
import { report } from './Popup.tsx'

/** JSON on one side, the drawing on the other. Saving writes the JSON and the SVG next to it (Nome.diagram.json and Nome.svg). */
export function DiagramEditor({ path, onSaved }: { path: string; onSaved(): void }) {
  const [text, setText] = useState<string>()
  const [saved, setSaved] = useState('')

  useEffect(() => {
    setText(undefined)
    window.brain.readFile(path).then(bytes => {
      const read = new TextDecoder().decode(bytes)
      setText(read)
      setSaved(read)
    }, error => report(`Não foi possível abrir: ${error.message}`))
  }, [path])

  const drawing = useMemo(() => {
    if (text === undefined) return undefined
    try {
      return { svg: renderDiagram(JSON.parse(text)) }
    } catch (error) {
      return { error: (error as Error).message }
    }
  }, [text])

  const save = async () => {
    if (!drawing?.svg) return
    const encode = (value: string) => new TextEncoder().encode(value)
    try {
      await window.brain.save(path, encode(text!))
      await window.brain.save(path.replace(/\.diagram\.json$/i, '.svg'), encode(drawing.svg))
      setSaved(text!)
      onSaved()
    } catch (error) {
      report(`Não foi possível salvar: ${(error as Error).message}`)
    }
  }

  if (text === undefined) return null
  return (
    <div className="diagram">
      <textarea aria-label="JSON do desenho" value={text} onChange={e => setText(e.target.value)} spellCheck={false} />
      <div>
        {drawing?.svg && <img alt="Prévia do desenho" src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(drawing.svg)}`} />}
        {drawing?.error && <p role="alert" className="hint">{drawing.error}</p>}
        <p><button className="primary" disabled={!drawing?.svg || text === saved} onClick={save}>Salvar desenho</button></p>
      </div>
    </div>
  )
}
