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
import { renderNode } from './renderNode.js';
/**
 * Renders a Page container element.
 * Disables auto page break for page elements and renders all child elements.
 * Accumulates heights to track vertical position within the page.
 *
 * @async
 * @function
 * @param {PDFKit.PDFDocument} doc - The PDFKit document to render to
 * @param {NodeElement} node - The Page element
 * @param {LayoutBox} box - The layout space for this page
 * @returns {Promise<number>} The total height used by all page content
 *
 * @example
 * const height = await renderPage(doc, pageNode, { x: 0, y: 0, width: 595, height: 842 });
 */
export async function renderPage(doc, node, box) {
    node.props.AutoPageBreak = false;
    const content = node.children.filter((c) => typeof c !== 'string');
    let usedHeight = 0;
    doc.save();
    doc.rect(box.x, box.y, box.width, box.height).clip();
    for (const child of content) {
        if (box.y + usedHeight >= box.y + box.height) {
            break;
        }
        const remainingHeight = box.height - usedHeight;
        usedHeight += await renderNode(doc, child, {
            x: box.x,
            y: box.y + usedHeight,
            width: box.width,
            height: remainingHeight,
        });
    }
    doc.restore();
    return Math.min(usedHeight, box.height);
}
