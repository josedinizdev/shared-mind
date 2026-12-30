export const titleOf = (path: string) => path.slice(path.lastIndexOf('/') + 1).replace(/\.md$/i, '')

export const folderOf = (path: string) => path.slice(0, Math.max(0, path.lastIndexOf('/')))

export const byText = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0)

/** Notes the person sees: every .md except the AI instructions and the generated map. */
export const isNote = (path: string) =>
  /\.md$/i.test(path) && !path.startsWith('graph/') && path !== 'AGENTS.md' && path !== 'CLAUDE.md'

/** Trust boundary: false for anything that could leave the vault or reach .git. */
export const isSafePath = (path: string) =>
  path !== '' &&
  !/[\\\0]|^[a-z]:/i.test(path) &&
  // git~1 and trailing dots or spaces are Windows aliases of .git
  path.split('/').every(part => part !== '' && part !== '.' && part !== '..' && !/^(\.git|git~\d+)[ .]*$/i.test(part))

/** A file name every system accepts and a [[link]] can point to. */
export const isValidName = (name: string) =>
  name.trim() === name && name !== '' && !/[\\/:*?"<>|#^[\]\0-\x1f]|^\.|\.$/.test(name)

/** What the app can turn into Markdown without an AI. */
export const isConvertible = (path: string) => /\.(pdf|docx|xlsx|pptx|html?|csv|ipynb)$/i.test(path)

export const isAttachment = (path: string) =>
  !/\.md$/i.test(path) && !path.startsWith('graph/') && !/(^|\/)\./.test(path)
