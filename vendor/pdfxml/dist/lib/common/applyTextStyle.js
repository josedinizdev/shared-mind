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
import { getFontName } from './getFontName.js';
/**
 * Applies text styling to a PDF document based on element properties.
 * Sets font, font size, and text color on the document context.
 * Supports predefined text types (title, subtitle, caption) with automatic sizing.
 *
 * Font size defaults by TextType:
 * - 'title': 24px
 * - 'subtitle': 18px
 * - 'caption': 10px
 * - default: 14px
 *
 * @function
 * @param {PDFKit.PDFDocument} doc - The PDFKit document to apply styles to
 * @param {NodeElement} node - The element with styling properties
 * @returns {void}
 *
 * @example
 * applyTextStyle(doc, { props: { FontSize: 16, FontFamily: 'Courier', TextColor: 'red' }, ... });
 */
export function applyTextStyle(doc, node) {
    // TextType sizes: absolute (24 / 18 / 10) when there is no base size, otherwise a multiple of the inherited size
    // (so `<Column FontSize="7">` with a title stays in proportion on a small label).
    const TYPE_SCALE = { title: 24 / 14, subtitle: 18 / 14, caption: 10 / 14 };
    const TYPE_SIZE = { title: 24, subtitle: 18, caption: 10 };
    const type = node.props.TextType;
    const fontSize = (type && type in TYPE_SIZE && node.props.FontSizeInherited && node.props.FontSize
        ? Math.round(Number(node.props.FontSize) * TYPE_SCALE[type] * 10) / 10
        : undefined) ||
        node.props.FontSize ||
        (type && type in TYPE_SIZE ? TYPE_SIZE[type] : 14);
    doc.font('Helvetica');
    doc.fontSize(14);
    doc.fillColor('black');
    if (node.props.FontFamily) {
        doc.font(getFontName(node.props.FontFamily));
    }
    doc.fontSize(fontSize);
    if (node.props.TextColor) {
        doc.fillColor(node.props.TextColor);
    }
}
