import { NodeElement } from '../types/index.js';
/**
 * Prepares text content by joining text children and applying text transformations.
 * Supports uppercase, lowercase, and capitalize text transformations.
 *
 * @function
 * @param {NodeElement} node - The element containing text content to prepare
 * @returns {string} The prepared and transformed text
 *
 * @example
 * const node = {
 *   props: { TextTransform: 'uppercase' },
 *   children: ['hello', ' ', 'world']
 * };
 * prepareText(node); // Returns 'HELLO WORLD'
 */
export declare function prepareText(node: NodeElement): string;
//# sourceMappingURL=prepareText.d.ts.map