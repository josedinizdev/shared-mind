import { LayoutBox, NodeElement } from '../types/index.js';
/**
 * Renders a flex container (Row or Column) and all its children.
 * Handles complex layout calculations including:
 * - Child sizing and positioning (fixed and flexible)
 * - Padding and gaps between children
 * - Box styling (background, borders)
 * - Recursive child rendering
 *
 * Layout behavior:
 * - Rows (Row): Children arranged horizontally, height is max of children
 * - Columns (Column): Children stacked vertically, height is sum of children
 * - Flexible children share remaining space proportionally
 * - Empty containers render a horizontal line if BorderColor is specified
 *
 * @async
 * @function
 * @param {PDFKit.PDFDocument} doc - The PDFKit document to render to
 * @param {NodeElement} node - The Row or Column element
 * @param {LayoutBox} box - The layout space for this container
 * @returns {Promise<number>} The total height used by this flex container
 *
 * @example
 * const height = await renderFlex(doc, rowNode, { x: 10, y: 10, width: 400, height: 600 });
 */
export declare function renderFlex(doc: PDFKit.PDFDocument, node: NodeElement, box: LayoutBox): Promise<number>;
//# sourceMappingURL=renderFlex.d.ts.map