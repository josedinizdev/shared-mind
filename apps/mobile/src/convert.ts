import { PDFParse } from 'pdf-parse'
import worker from 'pdf-worker?url'

PDFParse.setWorker(worker)
export { convert } from '@shared-mind/services/convert'
