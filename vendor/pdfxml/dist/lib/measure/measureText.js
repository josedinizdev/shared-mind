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
import { applyTextStyle } from '../common/applyTextStyle.js';
import { getPadding } from '../common/getPadding.js';
import { parseInlineMarkdown } from '../common/parseInlineMarkdown.js';
import { resolveSize } from '../common/resolveSize.js';
import { TEXT_VERTICAL_OFFSET } from '../constants.js';
/**
 * Measures the height required for a text element.
 * Accounts for text wrapping, line height, padding, and other text styling properties.
 * Handles both line-breaking text and single-line text (NoLineBreak).
 *
 * Features:
 * - Word wrapping with customizable line break mode
 * - Character spacing support
 * - Line height/gap adjustment
 * - Padding calculations
 * - Inline markdown support via parseInlineMarkdown
 *
 * @function
 * @param {PDFKit.PDFDocument} doc - The PDFKit document
 * @param {NodeElement} node - The Text element to measure
 * @param {LayoutBox} box - The available layout space
 * @returns {number} The required height in points for the text
 *
 * @example
 * const height = measureText(doc, textNode, { x: 0, y: 0, width: 400, height: 600 });
 */
export function measureText(doc, node, box) {
    const padding = getPadding(node.props);
    applyTextStyle(doc, node);
    const rawText = node.children.filter((c) => typeof c === 'string').join(' ');
    const text = parseInlineMarkdown(rawText)
        .map((s) => s.text)
        .join('');
    const resolvedWidth = node.props.Width?.toString().includes('%')
        ? box.width
        : resolveSize(node.props.Width, box.width);
    const innerWidth = (resolvedWidth ?? box.width) - padding.left - padding.right;
    const noLineBreak = node.props.NoLineBreak === true;
    let measuredHeight;
    if (noLineBreak) {
        measuredHeight = doc.currentLineHeight();
    }
    else {
        measuredHeight = doc.heightOfString(text, {
            width: innerWidth,
            align: node.props.HorizontalTextAlignment || 'left',
            lineGap: node.props.LineHeight || 0,
            characterSpacing: node.props.CharacterSpacing || 0,
        });
    }
    return measuredHeight + padding.top + padding.bottom + TEXT_VERTICAL_OFFSET;
}
