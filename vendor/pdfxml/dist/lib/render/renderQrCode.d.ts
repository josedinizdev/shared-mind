import { LayoutBox, NodeElement } from '../types/index.js';
/**
 * Renders a QR code from the specified value as vector graphics.
 *
 * The module matrix comes from the `qrcode` library and is drawn as filled rectangles (horizontal runs of dark
 * modules are merged), so the code stays sharp at any zoom, the PDF stays small and no canvas or image decoding is
 * needed: it behaves the same in Node and in the browser.
 *
 * - `Width` (or `Height`) sets the side length; `%` fills the available width; default 100pt
 * - `ErrorCorrection` is `L`, `M` (default), `Q` or `H`
 * - The code is drawn without a quiet zone; add `Padding`/`Margin` around it if the scanner needs one
 *
 * @async
 * @function
 * @param {PDFKit.PDFDocument} doc - The PDFKit document to render to
 * @param {NodeElement} node - The QRCode element with Value property
 * @param {LayoutBox} box - The layout space for the QR code
 * @returns {Promise<number>} The height used by the QR code (it is square)
 *
 * @example
 * const height = await renderQrCode(doc, qrNode, { x: 10, y: 10, width: 200, height: 300 });
 */
export declare function renderQrCode(doc: PDFKit.PDFDocument, node: NodeElement, box: LayoutBox): Promise<number>;
//# sourceMappingURL=renderQrCode.d.ts.map