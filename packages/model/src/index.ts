export interface Note {
  path: string
  text: string
}

export type SyncError = 'offline' | 'auth' | 'not-found' | 'other-repo' | 'failed'

// A plain value, not an exception: error classes do not survive Electron IPC.
export type SyncResult =
  | { ok: true; conflicts: string[] }
  | { ok: false; error: SyncError; message: string }

export interface Change {
  path: string
  kind: 'added' | 'edited' | 'removed'
}

export interface Commit {
  id: string
  message: string
  author: string
  /** Milliseconds, as Date takes. */
  date: number
  /** What it did, without the generated map. */
  changes: Change[]
}

/** A PDF or EPUB found in a public GitHub repository. */
export interface RemoteFile {
  path: string
  size: number
  /** Where to download it, to hand to attachLink. */
  url: string
}

export interface RemoteScan {
  repo: string
  branch: string
  files: RemoteFile[]
  /** GitHub cut the list because the repository is too big to list whole. */
  truncated: boolean
}

/** What is not on GitHub yet, as of the last time the app asked it. */
export interface Status {
  /** Edits kept on this device that no commit holds yet. */
  uncommitted: Change[]
  /** Commits made here that were not pushed. */
  ahead: Commit[]
  /** Commits on GitHub that were not merged in. */
  behind: number
}

export interface BrainApi {
  /** Address of the connected repository, or null before the first connection. */
  repository(): Promise<string | null>
  connect(url: string, token: string): Promise<SyncResult>
  load(): Promise<Note[]>
  write(path: string, text: string): Promise<void>
  rename(from: string, to: string): Promise<void>
  remove(path: string): Promise<void>
  /** Paths of everything that is not a note: PDFs, documents, images. */
  files(): Promise<string[]>
  readFile(path: string): Promise<Uint8Array>
  /** Adds a file and its .desc.md in the folder (files by default). Returns the path it got. */
  attach(name: string, bytes: Uint8Array, folder?: string): Promise<string>
  /** Replaces the file at this path, or creates it there. Unlike attach, never picks another name. */
  save(path: string, bytes: Uint8Array): Promise<void>
  /** Lists the PDFs and EPUBs of a public GitHub repository, to choose from before adding them with attachLink. */
  scanRepository(url: string): Promise<RemoteScan>
  /** Downloads the file a link points to, if it is a kind that can be converted, and attaches it. */
  attachLink(url: string, folder?: string): Promise<string>
  status(): Promise<Status>
  /**
   * Throws away everything not on GitHub, takes GitHub's branch in, puts AGENTS.md, CLAUDE.md and the .tools files back
   * to the app's version and pushes that as a commit. Nothing is thrown away if GitHub cannot be reached first.
   */
  reset(): Promise<SyncResult>
  /** Commits the pending edits with this message, without pushing. */
  commit(message?: string): Promise<void>
  /** Hands a file to another app. Only where download links do not work. */
  share?(path: string): Promise<void>
  /** Newest first. Pass the last id received to get the next page. */
  history(after?: string): Promise<Commit[]>
  /** Text of a file before and after a commit. */
  versions(commit: string, path: string): Promise<{ before: string; after: string }>
  pull(): Promise<SyncResult>
  sync(): Promise<SyncResult>
}

export interface MapNode {
  path: string
  title: string
  group: number
  degree: number
}

export interface MapEdge {
  from: string
  to: string
  type: 'EXTRACTED' | 'INFERRED'
}

export interface BrainMap {
  nodes: MapNode[]
  edges: MapEdge[]
  broken: { from: string; target: string }[]
}

declare global {
  interface Window {
    brain: BrainApi
  }
}
