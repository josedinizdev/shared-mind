/**
 * Truncates text to fit within a maximum width, adding ellipsis ('...') if truncation occurs.
 * Uses character-by-character removal to find the longest text that fits the available width.
 *
 * @function
 * @param {PDFKit.PDFDocument} doc - The PDFKit document (needed for text width measurement)
 * @param {string} text - The text to truncate
 * @param {number} maxWidth - Maximum allowed width in points
 * @param {number} [characterSpacing=0] - Character spacing to consider in width calculation
 * @returns {string} The truncated text with ellipsis, or original text if it fits
 *
 * @example
 * const result = truncateWithEllipsis(doc, 'Hello World', 50);
 * // If text doesn't fit in 50pt: 'He...'
 * // If text fits in 50pt: 'Hello World'
 */
export declare function truncateWithEllipsis(doc: PDFKit.PDFDocument, text: string, maxWidth: number, characterSpacing?: number): string;
//# sourceMappingURL=truncateWithEllipsis.d.ts.map