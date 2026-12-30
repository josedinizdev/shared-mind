import { PDFParse } from 'pdf-parse'

PDFParse.setWorker(new URL('../../../../node_modules/pdf-parse/dist/pdf-parse/web/pdf.worker.mjs', import.meta.url).href)
export { convert } from '../convert.ts'
