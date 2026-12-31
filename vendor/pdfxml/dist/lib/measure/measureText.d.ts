import { LayoutBox, NodeElement } from '../types/index.js';
/**
 * Measures the height required for a text element.
 * Accounts for text wrapping, line height, padding, and other text styling properties.
 * Handles both line-breaking text and single-line text (NoLineBreak).
 *
 * Features:
 * - Word wrapping with customizable line break mode
 * - Character spacing support
 * - Line height/gap adjustment
 * - Padding calculations
 * - Inline markdown support via parseInlineMarkdown
 *
 * @function
 * @param {PDFKit.PDFDocument} doc - The PDFKit document
 * @param {NodeElement} node - The Text element to measure
 * @param {LayoutBox} box - The available layout space
 * @returns {number} The required height in points for the text
 *
 * @example
 * const height = measureText(doc, textNode, { x: 0, y: 0, width: 400, height: 600 });
 */
export declare function measureText(doc: PDFKit.PDFDocument, node: NodeElement, box: LayoutBox): number;
//# sourceMappingURL=measureText.d.ts.map