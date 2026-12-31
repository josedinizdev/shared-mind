/*
 * Copyright 2026 josedinizdev
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     https://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 *
 * Author: José Diogo Caetano Diniz
 * GitHub: https://github.com/josedinizdev
 * Project: https://github.com/josedinizdev/pdfxml
 *
 */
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
export function getFontName(baseFont, bold, italic) {
    const family = baseFont.replace(/-(Roman|Bold|Italic|Oblique|BoldOblique|BoldItalic)$/i, '');
    if (/^(symbol|zapfdingbats)$/i.test(family)) {
        return baseFont;
    }
    if (/^times$/i.test(family)) {
        if (bold && italic)
            return 'Times-BoldItalic';
        if (bold)
            return 'Times-Bold';
        if (italic)
            return 'Times-Italic';
        return 'Times-Roman';
    }
    if (bold && italic) {
        return `${baseFont}-BoldOblique`;
    }
    if (bold) {
        return `${baseFont}-Bold`;
    }
    if (italic) {
        return `${baseFont}-Oblique`;
    }
    return baseFont;
}
