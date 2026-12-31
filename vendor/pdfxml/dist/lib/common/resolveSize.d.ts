/**
 * Resolves a size value that can be in multiple formats into a numeric pixel value.
 * Handles percentage values, CSS units, or plain numbers.
 *
 * Value formats supported:
 * - Numbers: Returned as-is (already in points)
 * - Percentages: '50%' calculates relative to parentSize
 * - CSS units: Converted via cmToPt() function
 * - undefined/null: Returns undefined
 *
 * @function
 * @param {number|string|undefined} value - The size value to resolve
 * @param {number} parentSize - The parent container size (used for percentage calculations)
 * @returns {number|undefined} The resolved size in points, or undefined if value is null/undefined
 *
 * @example
 * resolveSize('50%', 200);  // Returns 100
 * resolveSize('1cm', 100);  // Returns 28.3465
 * resolveSize(100, 200);    // Returns 100
 * resolveSize(undefined, 200); // Returns undefined
 */
export declare function resolveSize(value: number | string | undefined, parentSize: number): number | undefined;
//# sourceMappingURL=resolveSize.d.ts.map