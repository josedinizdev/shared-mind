import { LayoutBox, NodeElement } from '../types/index.js';
/**
 * Measures the height required for an SVG element.
 * Returns the specified height or defaults to 100 points.
 * Includes padding in the total height calculation.
 *
 * @function
 * @param {NodeElement} node - The SVG element
 * @param {LayoutBox} box - The available layout space
 * @returns {number} The required height including padding
 *
 * @example
 * const height = measureSvg(svgNode, { x: 0, y: 0, width: 400, height: 600 });
 */
export declare function measureSvg(node: NodeElement, box: LayoutBox): number;
//# sourceMappingURL=measureSvg.d.ts.map