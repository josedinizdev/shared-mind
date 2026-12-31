import { LayoutBox, NodeElement } from '../types/index.js';
/**
 * Measures the height required for a single table cell.
 * Handles both text children and nested element children.
 * Returns the maximum height needed to accommodate all cell content.
 *
 * Cell measurement:
 * - Text children are wrapped in Text nodes and measured as text
 * - Element children are measured recursively
 * - Padding is added to the total height
 *
 * @async
 * @function
 * @param {PDFKit.PDFDocument} doc - The PDFKit document
 * @param {NodeElement} node - The table cell element
 * @param {LayoutBox} box - The available layout space
 * @returns {Promise<number>} The required height for this cell
 *
 * @example
 * const cellHeight = await measureTableCell(doc, cellNode, { x: 0, y: 0, width: 100, height: 99999 });
 */
export declare function measureTableCell(doc: PDFKit.PDFDocument, node: NodeElement, box: LayoutBox): Promise<number>;
//# sourceMappingURL=measureTableCell.d.ts.map