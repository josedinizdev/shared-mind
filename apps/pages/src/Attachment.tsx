import { useEffect, useState } from 'react'
import { titleOf } from '@shared-mind/utils'
import { report } from './Popup.tsx'
import { DiagramEditor } from './DiagramEditor.tsx'
import { PdfxmlEditor } from './PdfxmlEditor.tsx'

const images: Record<string, string> = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml' }

export function Attachment({ path, description, onOpen, onSaved }: { path: string; description?: string; onOpen(path: string): void; onSaved(): void }) {
  const [url, setUrl] = useState('')
  const type = images[path.slice(path.lastIndexOf('.') + 1).toLowerCase()]

  useEffect(() => {
    let made = ''
    let gone = false
    window.brain.readFile(path).then(bytes => {
      if (gone) return
      made = URL.createObjectURL(new Blob([bytes as BlobPart], { type: type ?? 'application/octet-stream' }))
      setUrl(made)
    }, () => {})
    return () => {
      gone = true
      URL.revokeObjectURL(made)
    }
  }, [path])

  return (
    <div className="attachment">
      {/\.pdfxml$/i.test(path) && <PdfxmlEditor path={path} onSaved={onSaved} />}
      {/\.diagram\.json$/i.test(path) && <DiagramEditor path={path} onSaved={onSaved} />}
      {url && type && <img src={url} alt={titleOf(path)} />}
      <p>
        {description && <button className="primary" onClick={() => onOpen(description)}>Ler em Markdown</button>}
        {window.brain.share && <button className="button" onClick={() => window.brain.share!(path).catch(error => report(`Não foi possível compartilhar: ${error.message}`))}>Compartilhar original</button>}
        {url && !window.brain.share && <a className="button" href={url} download={path.slice(path.lastIndexOf('/') + 1)}>Baixar original</a>}
      </p>
      {!description && <p className="hint">Sem descrição ainda. Sua IA pode criar o arquivo .desc.md ao lado deste.</p>}
    </div>
  )
}
