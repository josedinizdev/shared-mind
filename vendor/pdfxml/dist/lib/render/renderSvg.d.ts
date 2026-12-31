import { LayoutBox, NodeElement } from '../types/index.js';
/**
 * Renders an SVG graphic element at the specified position and size.
 * The source is a `data:` URI, a URL or a file path. The drawing keeps its aspect ratio inside `Width` x `Height`.
 * A source that cannot be loaded draws the same crossed frame as a missing `Image`.
 *
 * @function
 * @param {PDFKit.PDFDocument} doc - The PDFKit document to render to
 * @param {NodeElement} node - The Svg element with Source or inline content
 * @param {LayoutBox} box - The layout space for the SVG
 * @returns {number} The height used by the SVG
 *
 * @example
 * const height = renderSvg(doc, svgNode, { x: 10, y: 20, width: 300, height: 400 });
 */
export declare function renderSvg(doc: PDFKit.PDFDocument, node: NodeElement, box: LayoutBox): Promise<number>;
//# sourceMappingURL=renderSvg.d.ts.map