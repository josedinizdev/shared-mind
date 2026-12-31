import { LayoutBox, NodeElement } from '../types/index.js';
/**
 * Renders a single table cell with content clipping and padding.
 * Handles both text children and nested elements.
 * Applies box styling and clips content to cell boundaries.
 *
 * Cell rendering:
 * - Applies background and border styling
 * - Sets up clipping region for content
 * - Renders text as single-line or nested elements
 * - Restores document context after rendering
 *
 * @async
 * @function
 * @param {PDFKit.PDFDocument} doc - The PDFKit document to render to
 * @param {NodeElement} node - The table cell element
 * @param {LayoutBox} box - The layout space for this cell
 * @returns {Promise<number>} The height used within the cell
 *
 * @example
 * const height = await renderTableCell(doc, cellNode, { x: 100, y: 50, width: 100, height: 30 });
 */
export declare function renderTableCell(doc: PDFKit.PDFDocument, node: NodeElement, box: LayoutBox): Promise<number>;
//# sourceMappingURL=renderTableCell.d.ts.map