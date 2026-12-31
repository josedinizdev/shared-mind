import { LayoutBox, NodeElement } from '../types/index.js';
/**
 * Renders a base64-encoded image at the specified position and size.
 * Extracts image data from the Source property and embeds it in the PDF.
 * Supports Width and Height specifications with padding.
 *
 * @async
 * @function
 * @param {PDFKit.PDFDocument} doc - The PDFKit document to render to
 * @param {NodeElement} node - The Image element with Source property
 * @param {LayoutBox} box - The layout space for the image
 * @returns {Promise<number>} The height used by the image plus padding
 *
 * @example
 * const height = await renderImage(doc, imageNode, { x: 10, y: 20, width: 200, height: 300 });
 */
export declare function renderImage(doc: PDFKit.PDFDocument, node: NodeElement, box: LayoutBox): Promise<number>;
/** Draws a thin crossed frame where an image could not be loaded. */
export declare function drawMissingImage(doc: PDFKit.PDFDocument, x: number, y: number, width: number, height: number): void;
//# sourceMappingURL=renderImage.d.ts.map