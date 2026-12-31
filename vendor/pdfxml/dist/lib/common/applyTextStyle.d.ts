import { NodeElement } from '../types/index.js';
/**
 * Applies text styling to a PDF document based on element properties.
 * Sets font, font size, and text color on the document context.
 * Supports predefined text types (title, subtitle, caption) with automatic sizing.
 *
 * Font size defaults by TextType:
 * - 'title': 24px
 * - 'subtitle': 18px
 * - 'caption': 10px
 * - default: 14px
 *
 * @function
 * @param {PDFKit.PDFDocument} doc - The PDFKit document to apply styles to
 * @param {NodeElement} node - The element with styling properties
 * @returns {void}
 *
 * @example
 * applyTextStyle(doc, { props: { FontSize: 16, FontFamily: 'Courier', TextColor: 'red' }, ... });
 */
export declare function applyTextStyle(doc: PDFKit.PDFDocument, node: NodeElement): void;
//# sourceMappingURL=applyTextStyle.d.ts.map