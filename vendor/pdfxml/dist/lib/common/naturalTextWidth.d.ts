import { NodeElement } from '../types/index.js';
/**
 * Width, in points, that a `Text` needs to fit on one line (its "natural" width), including horizontal padding.
 *
 * Used by `Row` to size text children that have no `Width` when `JustifyContent` is set, so the text keeps its own
 * size and can be pushed to either end instead of stretching to share the row.
 *
 * @param doc - The PDFKit document
 * @param node - A `Text` element
 * @param paddingX - Horizontal padding (left + right) in points
 * @returns The natural width in points
 */
export declare function naturalTextWidth(doc: PDFKit.PDFDocument, node: NodeElement, paddingX: number): number;
//# sourceMappingURL=naturalTextWidth.d.ts.map