import { LayoutBox, NodeElement } from '../types/index.js';
/**
 * Renders a `Text` element.
 *
 * Plain text goes through PDFKit's own wrapping. Text with inline formatting (`**bold**`, `*italic*`) is laid out word
 * by word here, so each word can use its own font, and supports `left`, `center`, `right` and `justify`.
 *
 * @param doc - The PDFKit document
 * @param node - The `Text` element
 * @param box - The space available to it
 * @returns The height used, in points
 */
export declare function renderText(doc: PDFKit.PDFDocument, node: NodeElement, box: LayoutBox): number;
//# sourceMappingURL=renderText.d.ts.map