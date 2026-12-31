interface Item { id: string; label?: string; sublabel?: string; type?: string; row?: number; col?: number; lane?: string }
interface Edge { from: string; to: string; label?: string; variant?: string }
export interface Diagram { meta?: { title?: string }; lanes?: { id: string }[]; components?: Item[]; nodes?: Item[]; connections?: Edge[]; edges?: Edge[] }

/**
 * Draws an archify-style architecture or workflow as an SVG.
 * Self-contained on purpose: the script that goes into every notes repository is made from this function's source.
 * shortcut: links are straight lines between box centers, so they cross boxes in between; put linked nodes in neighbouring cells.
 */
export function renderDiagram(diagram: Diagram): string {
  const lanes = (diagram.lanes ?? []).map(lane => lane.id)
  const nodes = (diagram.components ?? diagram.nodes ?? []).map(node => ({ ...node, row: node.row ?? lanes.indexOf(node.lane ?? ''), col: node.col }))
  const edges = diagram.connections ?? diagram.edges ?? []
  const byId = new Map(nodes.map(node => [node.id, node]))
  if (!nodes.length) throw new Error('O desenho não tem nós')

  for (const node of nodes) {
    if (!Number.isInteger(node.row) || node.row! < 0 || !Number.isInteger(node.col) || node.col! < 0) throw new Error('O nó "' + node.id + '" precisa de row e col inteiros (ou lane e col, em fluxos)')
  }
  for (const edge of edges) {
    for (const end of [edge.from, edge.to]) if (!byId.has(end)) throw new Error('A ligação aponta para um nó que não existe: ' + end)
  }

  const W = 170, H = 64, GX = 70, GY = 56, PAD = 32, TOP = 60
  const colors: Record<string, string> = { frontend: '#06b6d4', backend: '#10b981', database: '#8b5cf6', external: '#64748b', messagebus: '#f59e0b', security: '#f43f5e' }
  const esc = (text: unknown) => String(text ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)
  const cut = (text: unknown, max: number) => (String(text ?? '').length > max ? String(text).slice(0, max - 1) + '…' : String(text ?? ''))
  type Placed = (typeof nodes)[number]
  const x = (node: Placed) => PAD + node.col! * (W + GX)
  const y = (node: Placed) => TOP + node.row! * (H + GY)
  const cx = (node: Placed) => x(node) + W / 2
  const cy = (node: Placed) => y(node) + H / 2

  const width = PAD * 2 + (Math.max(...nodes.map(n => n.col!)) + 1) * (W + GX) - GX
  const height = TOP + PAD + (Math.max(...nodes.map(n => n.row!)) + 1) * (H + GY) - GY

  /** Where the line from a to b leaves the box of a. */
  const edgePoint = (a: Placed, b: Placed) => {
    const dx = cx(b) - cx(a), dy = cy(b) - cy(a)
    const scale = 1 / Math.max(Math.abs(dx) / (W / 2), Math.abs(dy) / (H / 2), 1e-9)
    return [cx(a) + dx * scale, cy(a) + dy * scale]
  }

  const lines = edges.map(edge => {
    const a = byId.get(edge.from)!, b = byId.get(edge.to)!
    const [x1, y1] = edgePoint(a, b), [x2, y2] = edgePoint(b, a)
    const dash = edge.variant === 'dashed' ? ' stroke-dasharray="6 5"' : ''
    const strong = edge.variant === 'emphasis' ? ' stroke-width="2.5"' : ''
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2
    const text = cut(edge.label, 22)
    const label = edge.label ? '<rect class="chip" x="' + (mx - text.length * 3.4 - 5) + '" y="' + (my - 9) + '" width="' + (text.length * 6.8 + 10) + '" height="18" rx="4"/><text class="edge" x="' + mx + '" y="' + (my + 4) + '" text-anchor="middle">' + esc(text) + '</text>' : ''
    return '<line class="link" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"' + dash + strong + ' marker-end="url(#arrow)"/>' + label
  })

  const boxes = nodes.map(node => {
    const color = colors[node.type ?? ''] ?? '#94a3b8'
    return '<g><rect class="box" x="' + x(node) + '" y="' + y(node) + '" width="' + W + '" height="' + H + '" rx="10" stroke="' + color + '"/>' +
      '<rect x="' + x(node) + '" y="' + y(node) + '" width="6" height="' + H + '" rx="3" fill="' + color + '"/>' +
      '<text class="title" x="' + (x(node) + 18) + '" y="' + (y(node) + (node.sublabel ? 28 : 38)) + '">' + esc(cut(node.label ?? node.id, 18)) + '</text>' +
      (node.sublabel ? '<text class="sub" x="' + (x(node) + 18) + '" y="' + (y(node) + 47) + '">' + esc(cut(node.sublabel, 24)) + '</text>' : '') + '</g>'
  })

  const style = '.bg{fill:#fff}.box{fill:#f8fafc;stroke-width:1.5}.title{font:600 14px system-ui,sans-serif;fill:#0f172a}.sub{font:12px system-ui,sans-serif;fill:#475569}' +
    '.head{font:700 18px system-ui,sans-serif;fill:#0f172a}.link{stroke:#64748b;stroke-width:1.5;fill:none}.arrow{fill:#64748b}.chip{fill:#fff;opacity:.9}.edge{font:11px system-ui,sans-serif;fill:#334155}' +
    '@media (prefers-color-scheme:dark){.bg{fill:#0f172a}.box{fill:#1e293b}.title,.head{fill:#f1f5f9}.sub{fill:#94a3b8}.link{stroke:#94a3b8}.arrow{fill:#94a3b8}.chip{fill:#0f172a}.edge{fill:#cbd5e1}}'

  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + width + ' ' + height + '" width="' + width + '" height="' + height + '" role="img" aria-label="' + esc(diagram.meta?.title) + '">' +
    '<style>' + style + '</style><defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path class="arrow" d="M0 0L10 5L0 10z"/></marker></defs>' +
    '<rect class="bg" width="100%" height="100%"/>' + (diagram.meta?.title ? '<text class="head" x="' + PAD + '" y="34">' + esc(diagram.meta.title) + '</text>' : '') +
    lines.join('') + boxes.join('') + '</svg>\n'
}
