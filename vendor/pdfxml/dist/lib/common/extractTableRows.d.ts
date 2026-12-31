import { NodeElement } from '../types/index.js';
/**
 * Extracts all TRow elements from a table structure.
 * Handles different table organization patterns:
 * - Direct TRow children
 * - TRow elements nested within THead, TBody, or TFoot sections
 *
 * @function
 * @param {NodeElement} node - The table node containing rows
 * @returns {NodeElement[]} Array of all extracted TRow elements
 *
 * @example
 * const rows = extractTableRows(tableNode);
 * // Returns all TRow elements regardless of nesting level
 */
export declare function extractTableRows(node: NodeElement): NodeElement[];
//# sourceMappingURL=extractTableRows.d.ts.map