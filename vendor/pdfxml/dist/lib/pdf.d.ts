import { PdfOptions } from './types/index.js';
/**
 * Main entry point function for converting XML to PDF.
 *
 * Supports:
 * - Header
 * - Footer
 * - Automatic header/footer height measurement
 * - Explicit header/footer height
 * - Multiple Page elements
 * - Normal XML rendering
 *
 * @async
 * @function
 * @param {string} xml - The XML string to convert to PDF
 * @param {PdfOptions} [options] - Optional PDF generation configuration
 * @returns {Promise<Buffer>} PDF document as a Node.js Buffer
 */
export declare function pdf(xml: string, options?: PdfOptions): Promise<Buffer>;
//# sourceMappingURL=pdf.d.ts.map