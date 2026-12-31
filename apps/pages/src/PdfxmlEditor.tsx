import { useEffect, useState } from 'react'
import { report } from './Popup.tsx'

// Loaded on first use: the library weighs 2.5 MB.
const render = (xml: string) => import('../../../vendor/pdfxml/pdfxml.browser.js').then(module => module.pdfxml(xml))

/** Opens as the PDF the XML makes; a button switches to the XML itself. Saving writes Nome.pdfxml and Nome.pdf next to it. */
export function PdfxmlEditor({ path, onSaved }: { path: string; onSaved(): void }) {
  const [text, setText] = useState<string>()
  const [saved, setSaved] = useState('')
  const [editing, setEditing] = useState(false)
  const [preview, setPreview] = useState<{ url: string } | { error: string }>()

  useEffect(() => {
    setText(undefined)
    setEditing(false)
    window.brain.readFile(path).then(bytes => {
      const read = new TextDecoder().decode(bytes)
      setText(read)
      setSaved(read)
    }, error => report(`Não foi possível abrir: ${error.message}`))
  }, [path])

  useEffect(() => {
    if (text === undefined || editing) return
    let url = ''
    let gone = false
    render(text).then(pdf => {
      if (gone) return
      url = URL.createObjectURL(new Blob([pdf as BlobPart], { type: 'application/pdf' }))
      setPreview({ url })
    }, error => !gone && setPreview({ error: error.message }))
    return () => {
      gone = true
      URL.revokeObjectURL(url)
    }
  }, [text, editing])

  const save = async () => {
    try {
      const pdf = await render(text!)
      await window.brain.save(path, new TextEncoder().encode(text!))
      await window.brain.save(path.replace(/\.pdfxml$/i, '.pdf'), pdf)
      setSaved(text!)
      onSaved()
    } catch (error) {
      report(`Não foi possível salvar: ${(error as Error).message}`)
    }
  }

  if (text === undefined) return null
  return (
    <div className="pdfxml">
      <p>
        <button className="button" onClick={() => setEditing(!editing)}>{editing ? 'Ver PDF' : 'Ver só o XML e editar'}</button>
        <button className="primary" disabled={text === saved} onClick={save}>Salvar XML e PDF</button>
      </p>
      {editing
        ? <textarea aria-label="XML do PDF" value={text} onChange={e => setText(e.target.value)} spellCheck={false} />
        : preview && ('url' in preview
          ? <iframe title="Prévia do PDF" src={preview.url} />
          : <p role="alert" className="hint">{preview.error}</p>)}
    </div>
  )
}
