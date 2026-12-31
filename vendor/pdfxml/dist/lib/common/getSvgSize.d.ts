/**
 * Parses SVG dimensions from SVG string content.
 * Attempts to extract size information in this priority order:
 * 1. viewBox attribute (preferred for vector graphics)
 * 2. width and height attributes
 * 3. Default 100x100 if no dimensions found
 *
 * viewBox format: "x y width height"
 *
 * @function
 * @param {string} svg - The SVG string content to parse
 * @returns {Object} Object with extracted dimensions
 * @returns {number} return.width - The SVG width
 * @returns {number} return.height - The SVG height
 *
 * @example
 * getSvgSize('<svg viewBox="0 0 200 150">...</svg>');
 * // Returns: { width: 200, height: 150 }
 *
 * getSvgSize('<svg width="300" height="400">...</svg>');
 * // Returns: { width: 300, height: 400 }
 */
export declare function getSvgSize(svg: string): {
    width: number;
    height: number;
};
//# sourceMappingURL=getSvgSize.d.ts.map