import { LayoutBox, NodeElement } from '../types/index.js';
/**
 * Renders a Code128 barcode from the specified value.
 * Uses bwip-js library to generate barcode images.
 * Supports Width/Height customization with FillWidth responsive sizing.
 *
 * Barcode generation:
 * - Converts Value property to string
 * - Generates Code128 format barcode
 * - Creates PNG image at 3x scale
 * - Accounts for padding in width calculations
 *
 * @async
 * @function
 * @param {PDFKit.PDFDocument} doc - The PDFKit document to render to
 * @param {NodeElement} node - The BarCode element with Value property
 * @param {LayoutBox} box - The layout space for the barcode
 * @returns {Promise<number>} The height used by the barcode
 *
 * @example
 * const height = await renderBarCode(doc, barcodeNode, { x: 10, y: 50, width: 200, height: 300 });
 */
export declare function renderBarCode(doc: PDFKit.PDFDocument, node: NodeElement, box: LayoutBox): Promise<number>;
//# sourceMappingURL=renderBarCode.d.ts.map