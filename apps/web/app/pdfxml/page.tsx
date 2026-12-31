'use client'
import { useEffect, useRef, useState } from 'react'

// Public utility, no login and no server: the XML becomes a PDF in this browser and nothing is uploaded.
type Render = (xml: string, options?: Record<string, unknown>) => Promise<Uint8Array>
declare global {
  interface Window {
    /** For an AI with a browser: renders the XML, shows it on the page and returns the PDF as base64, or the error. */
    gerarPdfxml(xml: string, options?: Record<string, unknown>): Promise<{ ok: true; size: number; base64: string } | { ok: false; error: string }>
  }
}

// Loaded on first use: the library weighs 2.5 MB.
const load = (): Promise<Render> => import('../../../../vendor/pdfxml/pdfxml.browser.js').then(module => module.pdfxml)

// Not inside an effect: an AI that calls it right after the page loads must not wait for React.
let listener: ((outcome: Uint8Array | string) => void) | undefined
async function gerar(source: string, given: Record<string, unknown> = {}) {
  try {
    const pdf = await (await load())(source, given)
    listener?.(pdf)
    return { ok: true as const, size: pdf.length, base64: btoa(Array.from(pdf as ArrayLike<number>, (byte: number) => String.fromCharCode(byte)).join('')) }
  } catch (error) {
    const message = (error as Error).message
    listener?.(message)
    return { ok: false as const, error: message }
  }
}
if (typeof window !== 'undefined') window.gerarPdfxml = gerar

const sample = '<Column Padding="2cm" Gap="8">\n  <Text TextType="title">Olá **mundo**</Text>\n  <Text>Edite este XML e gere o PDF.</Text>\n</Column>'

export default function Page() {
  const [xml, setXml] = useState(sample)
  const [options, setOptions] = useState('{ "Format": "A4" }')
  const [result, setResult] = useState<{ url: string; size: number } | { error: string }>()
  const last = useRef('')

  useEffect(() => {
    listener = outcome => {
      URL.revokeObjectURL(last.current)
      if (typeof outcome === 'string') return setResult({ error: outcome })
      last.current = URL.createObjectURL(new Blob([outcome as BlobPart], { type: 'application/pdf' }))
      setResult({ url: last.current, size: outcome.length })
    }
    const fromLink = new URLSearchParams(location.search).get('xml')
    if (fromLink) {
      setXml(fromLink)
      gerar(fromLink)
    }
    return () => {
      listener = undefined
      URL.revokeObjectURL(last.current)
    }
  }, [])

  const generate = () => {
    try {
      gerar(xml, JSON.parse(options || '{}'))
    } catch {
      setResult({ error: 'As opções precisam ser um JSON válido' })
    }
  }

  return (
    <main style={{ height: '100%', overflow: 'auto', padding: 16, maxWidth: 900, margin: '0 auto', display: 'grid', gap: 12, alignContent: 'start' }}>
      <h1 style={{ margin: 0 }}>pdfxml</h1>
      <p style={{ margin: 0 }}>
        Gera PDF a partir de XML, aqui no navegador, sem login e sem enviar nada. Guias: <a href="/pdfxml/LLM_GUIDE.md">LLM_GUIDE.md</a>, <a href="/pdfxml/TAGS.md">TAGS.md</a>, <a href="/pdfxml/USAGE.md">USAGE.md</a>.
        Uma IA com navegador pode chamar <code>await window.gerarPdfxml(xml, opções)</code> ou abrir <code>?xml=…</code>.
      </p>
      <label>XML<textarea aria-label="XML" value={xml} onChange={e => setXml(e.target.value)} rows={16} spellCheck={false} style={{ display: 'block', width: '100%', font: '13px monospace', boxSizing: 'border-box' }} /></label>
      <label>Opções (JSON)<input aria-label="Opções" value={options} onChange={e => setOptions(e.target.value)} style={{ display: 'block', width: '100%', boxSizing: 'border-box' }} /></label>
      <p style={{ margin: 0 }}><button className="button" style={{ border: '1px solid currentColor' }} onClick={generate}>Gerar PDF</button></p>
      <output aria-live="polite">
        {result && ('error' in result
          ? <span role="alert">Erro: {result.error}</span>
          : <span>PDF gerado ({result.size} bytes). <a href={result.url} target="_blank" rel="noopener">Abrir</a> · <a href={result.url} download="documento.pdf">Baixar</a></span>)}
      </output>
      {result && 'url' in result && <iframe title="Prévia do PDF" src={result.url} style={{ width: '100%', height: '70vh', border: '1px solid currentColor' }} />}
    </main>
  )
}
