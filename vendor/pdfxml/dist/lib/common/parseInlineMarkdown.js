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
 * Parses inline markdown syntax in text content.
 * Supports markdown-style formatting for bold, italic, and combined bold-italic text.
 *
 * Supported markdown syntax:
 * - `**text**`: Bold text
 * - `*text*`: Italic text
 * - `***text***`: Bold and italic text
 * - `\*`: a literal asterisk (does not start or end a style)
 *
 * @function
 * @param {string} text - The text content to parse
 * @returns {TextSegment[]} Array of text segments with formatting information
 *
 * @example
 * parseInlineMarkdown('Hello **world** *test*');
 * // Returns:
 * // [
 * //   { text: 'Hello ' },
 * //   { text: 'world', bold: true },
 * //   { text: ' ' },
 * //   { text: 'test', italic: true }
 * // ]
 */
export function parseInlineMarkdown(text) {
    const segments = parseMarkers(text.replace(/\\\*/g, ESCAPED_ASTERISK));
    // Devolve os asteriscos escapados (`\*`) como texto comum.
    return segments.map((segment) => ({
        ...segment,
        text: segment.text.split(ESCAPED_ASTERISK).join('*'),
    }));
}
/** Marcador interno (fora de qualquer texto real) para o `*` escrito como `\*`. */
const ESCAPED_ASTERISK = '\u0001';
/** Splits text into plain, italic, bold and bold-italic segments by locating the `*`, `**` and `***` markers. */
function parseMarkers(text) {
    const segments = [];
    const regex = /(\*\*\*.*?\*\*\*|\*\*.*?\*\*|\*.*?\*)/g;
    let lastIndex = 0;
    for (const match of text.matchAll(regex)) {
        const index = match.index || 0;
        if (index > lastIndex) {
            segments.push({
                text: text.slice(lastIndex, index),
            });
        }
        const token = match[0];
        if (token.startsWith('***') && token.endsWith('***')) {
            segments.push({
                text: token.slice(3, -3),
                bold: true,
                italic: true,
            });
        }
        else if (token.startsWith('**') && token.endsWith('**')) {
            segments.push({
                text: token.slice(2, -2),
                bold: true,
            });
        }
        else if (token.startsWith('*') && token.endsWith('*')) {
            segments.push({
                text: token.slice(1, -1),
                italic: true,
            });
        }
        lastIndex = index + token.length;
    }
    if (lastIndex < text.length) {
        segments.push({
            text: text.slice(lastIndex),
        });
    }
    return segments;
}
