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
import { cellTextProps } from '../common/cellTextProps.js';
import { getPadding } from '../common/getPadding.js';
import { measureNode } from './measureNode.js';
import { measureText } from './measureText.js';
/**
 * Measures the height required for a single table cell.
 * Handles both text children and nested element children.
 * Returns the maximum height needed to accommodate all cell content.
 *
 * Cell measurement:
 * - Text children are wrapped in Text nodes and measured as text
 * - Element children are measured recursively
 * - Padding is added to the total height
 *
 * @async
 * @function
 * @param {PDFKit.PDFDocument} doc - The PDFKit document
 * @param {NodeElement} node - The table cell element
 * @param {LayoutBox} box - The available layout space
 * @returns {Promise<number>} The required height for this cell
 *
 * @example
 * const cellHeight = await measureTableCell(doc, cellNode, { x: 0, y: 0, width: 100, height: 99999 });
 */
export async function measureTableCell(doc, node, box) {
    const padding = getPadding(node.props);
    let usedHeight = 0;
    for (const child of node.children) {
        if (typeof child === 'string') {
            const textNode = {
                type: 'Text',
                props: cellTextProps(node.props),
                children: [child],
            };
            usedHeight = Math.max(usedHeight, measureText(doc, textNode, {
                x: 0,
                y: 0,
                width: box.width - padding.left - padding.right,
                height: box.height,
            }));
            continue;
        }
        usedHeight = Math.max(usedHeight, await measureNode(doc, child, {
            x: 0,
            y: 0,
            width: box.width - padding.left - padding.right,
            height: box.height,
        }));
    }
    return usedHeight + padding.top + padding.bottom;
}
