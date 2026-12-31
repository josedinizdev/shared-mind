import { BaseProps } from '../types/index.js';
/**
 * Extracts and converts margin values from element properties.
 * Processes individual margin properties (MarginTop, MarginRight, etc.) and converts them to PDF points.
 * Returns an object with all four margin sides normalized to points.
 *
 * @function
 * @param {BaseProps} props - The element properties containing margin values
 * @returns {Object} Object with margin values in points
 * @returns {number} return.top - Top margin in points
 * @returns {number} return.right - Right margin in points
 * @returns {number} return.bottom - Bottom margin in points
 * @returns {number} return.left - Left margin in points
 *
 * @example
 * const margin = getMargin({ MarginTop: '1cm', MarginLeft: '0.5cm' });
 * // Returns: { top: 28.3465, right: 0, bottom: 0, left: 14.1732 }
 */
export declare function getMargin(props: BaseProps): {
    top: number;
    right: number;
    bottom: number;
    left: number;
};
//# sourceMappingURL=getMargin.d.ts.map