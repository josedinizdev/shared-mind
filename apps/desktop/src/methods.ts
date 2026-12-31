import type { BrainApi } from '@shared-mind/model'

// A record, so the compiler complains when BrainApi grows and this list does not.
const all: Record<Exclude<keyof BrainApi, 'share'>, true> = {
  repository: true, connect: true, load: true, write: true, rename: true, remove: true, files: true,
  readFile: true, attach: true, attachLink: true, scanRepository: true, save: true, status: true, commit: true, reset: true, history: true, versions: true, pull: true, sync: true,
}
export const methods = Object.keys(all) as (keyof typeof all)[]
