import { LayoutBox, NodeElement } from '../types/index.js';
/**
 * Measures the height required for an image element.
 * Extracts base64-encoded image data and calculates dimensions.
 * If height is not specified, uses width as height (square aspect ratio).
 *
 * @async
 * @function
 * @param {NodeElement} node - The Image element
 * @param {LayoutBox} box - The available layout space
 * @returns {Promise<number>} The required height for the image plus padding
 *
 * @example
 * const height = await measureImage(imageNode, { x: 0, y: 0, width: 400, height: 600 });
 */
export declare function measureImage(node: NodeElement, box: LayoutBox): Promise<number>;
//# sourceMappingURL=measureImage.d.ts.map