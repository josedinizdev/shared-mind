import { LayoutBox, NodeElement } from '../types/index.js';
/**
 * Measures an absolutely positioned container.
 *
 * Position does not participate in the normal document flow,
 * therefore it always consumes zero height.
 *
 * @async
 * @function
 * @param {PDFKit.PDFDocument} doc - The PDFKit document
 * @param {NodeElement} node - The Position element
 * @param {LayoutBox} box - The parent layout space
 * @returns {Promise<number>} Always returns 0.
 */
export declare function measurePosition(doc: PDFKit.PDFDocument, node: NodeElement, box: LayoutBox): Promise<number>;
//# sourceMappingURL=measurePosition.d.ts.map