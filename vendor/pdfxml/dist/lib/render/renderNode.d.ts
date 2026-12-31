import { LayoutBox, NodeElement } from '../types/index.js';
/**
 * Dispatcher function that renders any element type and returns the height used.
 * Determines which rendering function to call based on the element type.
 * Routes different element types to their specialized rendering handlers.
 *
 * Supported element types:
 * - Text: Renders text with styling and inline markdown
 * - Row/Column: Renders flexbox layouts
 * - Table: Renders tables with headers, footers, and auto page breaks
 * - Page: Renders page container
 * - Svg: Renders SVG graphics
 * - Image: Renders base64-encoded images
 * - QRCode/QrCode: Renders QR codes
 * - BarCode: Renders barcodes
 *
 * @async
 * @function
 * @param {PDFKit.PDFDocument} doc - The PDFKit document to render to
 * @param {NodeElement} node - The element to render
 * @param {LayoutBox} box - The layout box defining position and available space
 * @returns {Promise<number>} The height used by this element
 *
 * @example
 * const heightUsed = await renderNode(doc, element, { x: 0, y: 100, width: 400, height: 500 });
 */
export declare function renderNode(doc: PDFKit.PDFDocument, node: NodeElement, box: LayoutBox): Promise<number>;
//# sourceMappingURL=renderNode.d.ts.map