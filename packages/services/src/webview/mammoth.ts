import mammoth from '../../../../node_modules/mammoth/lib/index.js'

// In a browser mammoth takes an ArrayBuffer, but markitdown-ts always gives it a Node Buffer.
export default {
  convertToHtml: ({ buffer }: { buffer: Uint8Array }, options: object) =>
    mammoth.convertToHtml({ arrayBuffer: new Uint8Array(buffer).buffer }, options),
}
