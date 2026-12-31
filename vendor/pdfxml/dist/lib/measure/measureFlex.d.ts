import { LayoutBox, NodeElement } from '../types/index.js';
/** Altura de um Row/Column sem filhos: ele vira uma linha (separador) com a espessura da borda. */
export declare function emptyContainerHeight(node: NodeElement): number;
/**
 * Measures a flex container (Row or Column) and returns its required height.
 * Handles flexbox layout calculation including:
 * - Child sizing (fixed widths, flexible widths, gaps)
 * - Padding and margins
 * - Recursive child measurement
 *
 * Layout algorithm:
 * - Rows (isRow=true): Children arranged horizontally
 *   - Uses FillWidth for flexible sizing
 *   - Height is max of all children
 * - Columns (isRow=false): Children arranged vertically
 *   - Stacks children with gaps
 *   - Height is sum of all children
 *
 * @async
 * @function
 * @param {PDFKit.PDFDocument} doc - The PDFKit document
 * @param {NodeElement} node - The Row or Column element
 * @param {LayoutBox} box - The available layout space
 * @returns {Promise<number>} The total height required by the flex container
 *
 * @example
 * const height = await measureFlex(doc, columnNode, containerBox);
 */
export declare function measureFlex(doc: PDFKit.PDFDocument, node: NodeElement, box: LayoutBox): Promise<number>;
//# sourceMappingURL=measureFlex.d.ts.map