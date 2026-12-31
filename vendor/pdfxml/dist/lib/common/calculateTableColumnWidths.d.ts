import { NodeElement } from '../types/index.js';
/**
 * Calculates column widths for a table based on explicit widths and flexible fills.
 * Implements a two-pass algorithm:
 * 1. Collect fixed width and Fill property constraints
 * 2. Distribute remaining width proportionally among flexible columns
 *
 * Algorithm:
 * - Fixed-width columns retain their specified widths
 * - Flexible columns (no Width specified) share remaining space proportionally by Fill value
 * - Fill property defaults to 1 and controls proportion of flexible space
 *
 * @function
 * @param {PDFKit.PDFDocument} doc - The PDFKit document (for width calculations)
 * @param {NodeElement[]} rows - Array of table rows to analyze
 * @param {number} tableWidth - Total available table width
 * @returns {number[]} Array of calculated column widths
 *
 * @example
 * const widths = calculateTableColumnWidths(doc, rows, 400);
 * // Returns: [100, 150, 150] for a 400pt wide table
 */
export declare function calculateTableColumnWidths(doc: PDFKit.PDFDocument, rows: NodeElement[], tableWidth: number): number[];
//# sourceMappingURL=calculateTableColumnWidths.d.ts.map