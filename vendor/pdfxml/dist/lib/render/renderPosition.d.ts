import { LayoutBox, NodeElement } from '../types/index.js';
/**
 * Renders an absolutely positioned container.
 *
 * Position behaves similarly to CSS position: absolute.
 *
 * X and Y are relative to the parent layout box.
 * The Position element does not participate in the parent's flow.
 *
 * @async
 * @function
 * @param {PDFKit.PDFDocument} doc - The PDFKit document
 * @param {NodeElement} node - The Position element
 * @param {LayoutBox} box - The parent layout space
 * @returns {Promise<number>} Always returns 0 because Position
 * does not consume space in the parent flow.
 */
export declare function renderPosition(doc: PDFKit.PDFDocument, node: NodeElement, box: LayoutBox): Promise<number>;
//# sourceMappingURL=renderPosition.d.ts.map