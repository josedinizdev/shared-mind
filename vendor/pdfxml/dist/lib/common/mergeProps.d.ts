import { BaseProps } from '../types/index.js';
/**
 * Merges parent and child element properties using object spread.
 * Child properties override parent properties in case of conflicts.
 *
 * @function
 * @param {BaseProps} parent - The parent element properties
 * @param {BaseProps} current - The child element properties to merge
 * @returns {BaseProps} A new object with merged properties (child overrides parent)
 *
 * @example
 * const parent = { FontSize: 14, TextColor: 'black' };
 * const child = { FontSize: 16 };
 * const merged = mergeProps(parent, child);
 * // Returns: { FontSize: 16, TextColor: 'black' }
 */
export declare function mergeProps(parent: BaseProps, current: BaseProps): BaseProps;
//# sourceMappingURL=mergeProps.d.ts.map