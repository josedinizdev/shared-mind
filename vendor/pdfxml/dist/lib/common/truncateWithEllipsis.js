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
 * Truncates text to fit within a maximum width, adding ellipsis ('...') if truncation occurs.
 * Uses character-by-character removal to find the longest text that fits the available width.
 *
 * @function
 * @param {PDFKit.PDFDocument} doc - The PDFKit document (needed for text width measurement)
 * @param {string} text - The text to truncate
 * @param {number} maxWidth - Maximum allowed width in points
 * @param {number} [characterSpacing=0] - Character spacing to consider in width calculation
 * @returns {string} The truncated text with ellipsis, or original text if it fits
 *
 * @example
 * const result = truncateWithEllipsis(doc, 'Hello World', 50);
 * // If text doesn't fit in 50pt: 'He...'
 * // If text fits in 50pt: 'Hello World'
 */
export function truncateWithEllipsis(doc, text, maxWidth, characterSpacing = 0) {
    const ellipsis = '...';
    const ellipsisWidth = doc.widthOfString(ellipsis, {
        characterSpacing,
    });
    if (doc.widthOfString(text, {
        characterSpacing,
    }) <= maxWidth) {
        return text;
    }
    let result = text;
    while (result.length > 0 &&
        doc.widthOfString(result, {
            characterSpacing,
        }) +
            ellipsisWidth >
            maxWidth) {
        result = result.slice(0, -1);
    }
    return result + ellipsis;
}
