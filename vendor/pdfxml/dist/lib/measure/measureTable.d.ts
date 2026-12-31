import { LayoutBox, NodeElement } from '../types/index.js';
/**
 * Measures the total height required for a table including all rows and cells.
 * Processes table structure with optional column width configuration.
 * Calculates maximum row height for proper cell alignment.
 *
 * Measurement process:
 * 1. Extract all table rows
 * 2. Calculate or use provided column widths
 * 3. Measure each cell height
 * 4. Sum all row heights plus padding
 *
 * @async
 * @function
 * @param {PDFKit.PDFDocument} doc - The PDFKit document
 * @param {NodeElement} node - The Table element
 * @param {LayoutBox} box - The available layout space
 * @returns {Promise<number>} The total height required for the entire table
 *
 * @example
 * const height = await measureTable(doc, tableNode, { x: 0, y: 0, width: 400, height: 600 });
 */
export declare function measureTable(doc: PDFKit.PDFDocument, node: NodeElement, box: LayoutBox): Promise<number>;
//# sourceMappingURL=measureTable.d.ts.map