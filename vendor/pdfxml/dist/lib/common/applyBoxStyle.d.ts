import { LayoutBox, NodeElement } from '../types/index.js';
/**
 * Applies background color and border styling to a rectangular box in the PDF document.
 * Supports rounded corners via BorderRadius property.
 * Saves and restores the document context to avoid affecting subsequent drawing.
 *
 * @function
 * @param {PDFKit.PDFDocument} doc - The PDFKit document to draw on
 * @param {NodeElement} node - The element with styling properties
 * @param {LayoutBox} box - The box dimensions and position to apply styling to
 * @returns {void}
 *
 * @example
 * const box = { x: 10, y: 10, width: 100, height: 50 };
 * applyBoxStyle(doc, {
 *   props: { BackgroundColor: 'lightgray', BorderColor: 'black', BorderWidth: 2, BorderRadius: 5 },
 *   ...
 * }, box);
 */
export declare function applyBoxStyle(doc: PDFKit.PDFDocument, node: NodeElement, box: LayoutBox): void;
//# sourceMappingURL=applyBoxStyle.d.ts.map