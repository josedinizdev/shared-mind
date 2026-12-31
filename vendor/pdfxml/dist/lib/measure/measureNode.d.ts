import { LayoutBox, NodeElement } from '../types/index.js';
/**
 * Dispatcher function that measures any element type and returns its required height.
 * Determines which measurement function to call based on the element type.
 * If explicit height is specified, returns it immediately without measuring children.
 *
 * Supported element types:
 * - Text: Measures text with word wrapping and line breaking
 * - Row/Column: Measures flexbox layout
 * - Table: Measures table with all rows and cells
 * - Svg: Measures SVG container
 * - Image: Measures image dimensions
 * - QRCode/QrCode: Returns specified or default size
 * - BarCode: Returns specified or default height
 *
 * @async
 * @function
 * @param {PDFKit.PDFDocument} doc - The PDFKit document
 * @param {NodeElement} node - The element to measure
 * @param {LayoutBox} box - The available layout space
 * @returns {Promise<number>} The required height in points for this element
 *
 * @example
 * const height = await measureNode(doc, textNode, { x: 0, y: 0, width: 400, height: 600 });
 */
export declare function measureNode(doc: PDFKit.PDFDocument, node: NodeElement, box: LayoutBox): Promise<number>;
//# sourceMappingURL=measureNode.d.ts.map