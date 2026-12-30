import { Buffer } from 'buffer'

// isomorphic-git expects Node's global.
Object.assign(globalThis, { Buffer })
