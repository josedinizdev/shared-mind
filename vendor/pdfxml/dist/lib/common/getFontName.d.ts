/**
 * Constructs the proper font name with weight and style modifiers.
 *
 * The 14 standard PDF fonts do not share one naming scheme, so the suffix depends on the family:
 * - Helvetica and Courier: `-Bold`, `-Oblique`, `-BoldOblique`
 * - Times (also written `Times` or `Times-Roman`): `Times-Bold`, `Times-Italic`, `Times-BoldItalic`
 * - Symbol and ZapfDingbats have no variants and are returned untouched.
 * - Any other name (a registered custom font) gets the Helvetica-style suffixes.
 *
 * @function
 * @param {string} baseFont - The base font name (e.g., 'Helvetica', 'Times-Roman')
 * @param {boolean} [bold] - Whether to apply bold weight
 * @param {boolean} [italic] - Whether to apply italic style
 * @returns {string} The complete font name with appropriate modifiers
 *
 * @example
 * getFontName('Helvetica', true, false);   // 'Helvetica-Bold'
 * getFontName('Helvetica', false, true);   // 'Helvetica-Oblique'
 * getFontName('Helvetica', true, true);    // 'Helvetica-BoldOblique'
 * getFontName('Times-Roman', true, false); // 'Times-Bold'
 * getFontName('Times', true, true);        // 'Times-BoldItalic'
 * getFontName('Helvetica', false, false);  // 'Helvetica'
 */
export declare function getFontName(baseFont: string, bold?: boolean, italic?: boolean): string;
//# sourceMappingURL=getFontName.d.ts.map