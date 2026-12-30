declare module 'diff3' {
  export default function diff3Merge(ours: string[], base: string[], theirs: string[]): { ok?: string[]; conflict?: unknown }[]
}
