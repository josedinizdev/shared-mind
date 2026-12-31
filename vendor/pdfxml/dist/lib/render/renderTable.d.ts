import { LayoutBox, NodeElement } from '../types/index.js';
/**
 * Renders a complete table with headers, body rows, and footers.
 * Implements sophisticated table layout with:
 * - Automatic page breaks when table content exceeds available space
 * - Header repetition on new pages
 * - THead, TBody, and TFoot support
 * - Column width calculation and management
 * - Row and cell height measurement
 * - Background and border styling
 *
 * Page break behavior:
 * - Headers re-render on each new page
 * - Footers appear at page bottom
 * - Body rows break across pages automatically
 * - Table styling applied across all pages
 *
 * @async
 * @function
 * @param {PDFKit.PDFDocument} doc - The PDFKit document to render to
 * @param {NodeElement} node - The Table element
 * @param {LayoutBox} box - The layout space for the table
 * @returns {Promise<number>} The total height used by the table
 *
 * @example
 * const height = await renderTable(doc, tableNode, { x: 10, y: 50, width: 550, height: 700 });
 */
export declare function renderTable(doc: PDFKit.PDFDocument, node: NodeElement, box: LayoutBox): Promise<number>;
//# sourceMappingURL=renderTable.d.ts.map