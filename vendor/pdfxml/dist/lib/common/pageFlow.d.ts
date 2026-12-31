/**
 * Page-flow bookkeeping.
 *
 * Containers lay their children out before drawing them, so when a child breaks onto a new page the following
 * siblings would keep the old (now meaningless) Y. Elements that can span pages publish where they ended with
 * `setFlowEnd`, and containers read it with `getFlowEnd` to continue from the right place on the new page.
 */
/** Number of pages created so far (requires `bufferPages`, which `pdf()` always enables). */
export declare function pageCount(doc: PDFKit.PDFDocument): number;
/** Records the absolute Y, on the current page, where the element that was just drawn ended. */
export declare function setFlowEnd(doc: PDFKit.PDFDocument, y: number | undefined): void;
/** Absolute Y, on the current page, where the last drawn element ended (undefined if unknown). */
export declare function getFlowEnd(doc: PDFKit.PDFDocument): number | undefined;
//# sourceMappingURL=pageFlow.d.ts.map