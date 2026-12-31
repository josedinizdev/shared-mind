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
import { applyBoxStyle } from '../common/applyBoxStyle.js';
import { cellTextProps } from '../common/cellTextProps.js';
import { getPadding } from '../common/getPadding.js';
import { renderNode } from './renderNode.js';
import { renderText } from './renderText.js';
/**
 * Renders a single table cell with content clipping and padding.
 * Handles both text children and nested elements.
 * Applies box styling and clips content to cell boundaries.
 *
 * Cell rendering:
 * - Applies background and border styling
 * - Sets up clipping region for content
 * - Renders text as single-line or nested elements
 * - Restores document context after rendering
 *
 * @async
 * @function
 * @param {PDFKit.PDFDocument} doc - The PDFKit document to render to
 * @param {NodeElement} node - The table cell element
 * @param {LayoutBox} box - The layout space for this cell
 * @returns {Promise<number>} The height used within the cell
 *
 * @example
 * const height = await renderTableCell(doc, cellNode, { x: 100, y: 50, width: 100, height: 30 });
 */
export async function renderTableCell(doc, node, box) {
    const padding = getPadding(node.props);
    applyBoxStyle(doc, node, box);
    doc.save();
    doc.rect(box.x, box.y, box.width, box.height).clip();
    let usedHeight = 0;
    for (const child of node.children) {
        if (typeof child === 'string') {
            const textNode = {
                type: 'Text',
                props: cellTextProps(node.props),
                children: [child],
            };
            usedHeight = renderText(doc, textNode, {
                x: box.x + padding.left,
                y: box.y + padding.top,
                width: box.width - padding.left - padding.right,
                height: box.height - padding.top - padding.bottom,
            });
            continue;
        }
        usedHeight = await renderNode(doc, child, {
            x: box.x + padding.left,
            y: box.y + padding.top,
            width: box.width - padding.left - padding.right,
            height: box.height - padding.top - padding.bottom,
        });
    }
    doc.restore();
    return usedHeight + padding.top + padding.bottom;
}
