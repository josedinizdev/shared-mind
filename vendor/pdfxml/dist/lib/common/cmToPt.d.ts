/**
 * Converts CSS/XML length values to PDF points.
 * Supports multiple unit types: centimeters, millimeters, inches, pixels, and plain numbers.
 * PDF points (pt): 1 point = 1/72 inch = 0.0352778 cm
 *
 * Supported unit formats:
 * - 'cm': Centimeters (e.g., '1cm' ≈ 28.35 pt)
 * - 'mm': Millimeters (e.g., '10mm' ≈ 28.35 pt)
 * - 'in': Inches (e.g., '1in' = 72 pt)
 * - plain number: Already in points or treated as points
 *
 * @function
 * @param {string|number} value - The length value to convert
 * @returns {number} The converted value in PDF points
 *
 * @example
 * cmToPt('1cm');     // Returns 28.3465
 * cmToPt('10mm');    // Returns 28.346456692913385
 * cmToPt('1in');     // Returns 72
 * cmToPt(72);        // Returns 72
 */
export declare function cmToPt(value: string | number): number;
//# sourceMappingURL=cmToPt.d.ts.map