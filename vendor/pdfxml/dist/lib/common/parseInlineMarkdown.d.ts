import { TextSegment } from '../types/index.js';
/**
 * Parses inline markdown syntax in text content.
 * Supports markdown-style formatting for bold, italic, and combined bold-italic text.
 *
 * Supported markdown syntax:
 * - `**text**`: Bold text
 * - `*text*`: Italic text
 * - `***text***`: Bold and italic text
 * - `\*`: a literal asterisk (does not start or end a style)
 *
 * @function
 * @param {string} text - The text content to parse
 * @returns {TextSegment[]} Array of text segments with formatting information
 *
 * @example
 * parseInlineMarkdown('Hello **world** *test*');
 * // Returns:
 * // [
 * //   { text: 'Hello ' },
 * //   { text: 'world', bold: true },
 * //   { text: ' ' },
 * //   { text: 'test', italic: true }
 * // ]
 */
export declare function parseInlineMarkdown(text: string): TextSegment[];
//# sourceMappingURL=parseInlineMarkdown.d.ts.map