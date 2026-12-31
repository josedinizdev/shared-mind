import { BaseProps } from '../types/index.js';
/**
 * Extracts and converts padding values from element properties.
 * Processes individual padding properties with support for unified padding or specific sides.
 * If Padding is set, it's used as default for all sides, overridden by specific properties.
 *
 * @function
 * @param {BaseProps} props - The element properties containing padding values
 * @returns {Object} Object with padding values in points
 * @returns {number} return.top - Top padding in points
 * @returns {number} return.right - Right padding in points
 * @returns {number} return.bottom - Bottom padding in points
 * @returns {number} return.left - Left padding in points
 *
 * @example
 * const padding = getPadding({ Padding: '10', PaddingTop: '20' });
 * // Returns: { top: 20, right: 10, bottom: 10, left: 10 }
 */
export declare function getPadding(props: BaseProps): {
    top: number;
    right: number;
    bottom: number;
    left: number;
};
//# sourceMappingURL=getPadding.d.ts.map