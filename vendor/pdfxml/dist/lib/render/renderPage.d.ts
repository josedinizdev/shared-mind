import { LayoutBox, NodeElement } from '../types/index.js';
/**
 * Renders a Page container element.
 * Disables auto page break for page elements and renders all child elements.
 * Accumulates heights to track vertical position within the page.
 *
 * @async
 * @function
 * @param {PDFKit.PDFDocument} doc - The PDFKit document to render to
 * @param {NodeElement} node - The Page element
 * @param {LayoutBox} box - The layout space for this page
 * @returns {Promise<number>} The total height used by all page content
 *
 * @example
 * const height = await renderPage(doc, pageNode, { x: 0, y: 0, width: 595, height: 842 });
 */
export declare function renderPage(doc: PDFKit.PDFDocument, node: NodeElement, box: LayoutBox): Promise<number>;
//# sourceMappingURL=renderPage.d.ts.map