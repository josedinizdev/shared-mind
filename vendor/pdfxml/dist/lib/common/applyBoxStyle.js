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
 * Applies background color and border styling to a rectangular box in the PDF document.
 * Supports rounded corners via BorderRadius property.
 * Saves and restores the document context to avoid affecting subsequent drawing.
 *
 * @function
 * @param {PDFKit.PDFDocument} doc - The PDFKit document to draw on
 * @param {NodeElement} node - The element with styling properties
 * @param {LayoutBox} box - The box dimensions and position to apply styling to
 * @returns {void}
 *
 * @example
 * const box = { x: 10, y: 10, width: 100, height: 50 };
 * applyBoxStyle(doc, {
 *   props: { BackgroundColor: 'lightgray', BorderColor: 'black', BorderWidth: 2, BorderRadius: 5 },
 *   ...
 * }, box);
 */
export function applyBoxStyle(doc, node, box) {
    doc.save();
    if (node.props.BackgroundColor) {
        doc
            .fillColor(node.props.BackgroundColor)
            .roundedRect(box.x, box.y, box.width, box.height, node.props.BorderRadius || 0)
            .fill();
    }
    // A border is drawn when a width or a colour is given; the missing one defaults to 1pt / black.
    if (node.props.BorderColor || Number(node.props.BorderWidth) > 0) {
        const width = Number(node.props.BorderWidth) || 1;
        doc
            .lineWidth(width)
            .strokeColor(node.props.BorderColor || '#000000');
        if (node.props.BorderStyle === 'dashed')
            doc.dash(width * 4, { space: width * 3 });
        else if (node.props.BorderStyle === 'dotted')
            doc.dash(width, { space: width * 2 });
        doc.roundedRect(box.x, box.y, box.width, box.height, node.props.BorderRadius || 0).stroke();
    }
    doc.restore();
}
