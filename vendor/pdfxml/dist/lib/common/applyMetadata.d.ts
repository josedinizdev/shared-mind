import { PdfMetadata } from "../types/PdfMetadata.js";
/**
 * Copies the `<Metadata>` attributes into the PDF information dictionary.
 *
 * @param doc - The PDFKit document
 * @param metadata - Values read from the `<Metadata>` tag; undefined fields are left untouched
 */
export declare function applyMetadata(doc: PDFKit.PDFDocument, metadata: PdfMetadata): void;
//# sourceMappingURL=applyMetadata.d.ts.map