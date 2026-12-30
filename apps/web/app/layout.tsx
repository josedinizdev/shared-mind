import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import '@shared-mind/pages/styles.css'

export const metadata: Metadata = { title: 'Shared Mind', description: 'Notas em Markdown, compartilhadas com a sua IA pelo GitHub', robots: 'noindex' }
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' }

export default ({ children }: { children: ReactNode }) => (
  <html lang="pt-BR">
    <body><div id="root">{children}</div></body>
  </html>
)
