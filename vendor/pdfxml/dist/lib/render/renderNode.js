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
import { renderBarCode } from './renderBarCode.js';
import { renderFlex } from './renderFlex.js';
import { renderImage } from './renderImage.js';
import { renderPage } from './renderPage.js';
import { renderQrCode } from './renderQrCode.js';
import { renderSvg } from './renderSvg.js';
import { renderTable } from './renderTable.js';
import { renderText } from './renderText.js';
import { renderPosition } from './renderPosition.js';
import { measureNode } from '../measure/measureNode.js';
import { getPadding } from '../common/getPadding.js';
import { getFlowEnd, pageCount, setFlowEnd } from '../common/pageFlow.js';
/**
 * Dispatcher function that renders any element type and returns the height used.
 * Determines which rendering function to call based on the element type.
 * Routes different element types to their specialized rendering handlers.
 *
 * Supported element types:
 * - Text: Renders text with styling and inline markdown
 * - Row/Column: Renders flexbox layouts
 * - Table: Renders tables with headers, footers, and auto page breaks
 * - Page: Renders page container
 * - Svg: Renders SVG graphics
 * - Image: Renders base64-encoded images
 * - QRCode/QrCode: Renders QR codes
 * - BarCode: Renders barcodes
 *
 * @async
 * @function
 * @param {PDFKit.PDFDocument} doc - The PDFKit document to render to
 * @param {NodeElement} node - The element to render
 * @param {LayoutBox} box - The layout box defining position and available space
 * @returns {Promise<number>} The height used by this element
 *
 * @example
 * const heightUsed = await renderNode(doc, element, { x: 0, y: 100, width: 400, height: 500 });
 */
export async function renderNode(doc, node, box) {
    // Page and Position never break; a Table breaks by itself, row by row, repeating its header.
    const canAutoPageBreak = node.type !== 'Page' && node.type !== 'Position' && node.type !== 'Table';
    let renderBox = box;
    if (node.props.AutoPageBreak == false) {
        const pageBottom = doc.page.height - doc.page.margins.bottom;
        const elementHeight = await measureNode(doc, node, box);
        const elementBottom = box.y + elementHeight;
        if (elementBottom > pageBottom && box.y > doc.page.margins.top) {
            return 0;
        }
    }
    else if (canAutoPageBreak) {
        const padding = getPadding(node.props);
        const pageBottom = doc.page.height - doc.page.margins.bottom;
        const elementHeight = await measureNode(doc, node, box);
        const elementBottom = box.y + elementHeight;
        if (elementBottom > pageBottom && box.y > doc.page.margins.top) {
            doc.addPage();
            renderBox = {
                ...box,
                x: doc.page.margins.left,
                y: doc.page.margins.top,
                width: doc.page.width -
                    doc.page.margins.left -
                    doc.page.margins.right -
                    padding.left -
                    padding.right,
                height: doc.page.height -
                    doc.page.margins.top -
                    doc.page.margins.bottom -
                    padding.top -
                    padding.bottom,
            };
        }
    }
    const pagesBefore = pageCount(doc);
    setFlowEnd(doc, undefined);
    const height = await renderByType(doc, node, renderBox);
    // Where the element ended. Containers and tables that broke the page already published it; for everything
    // else it is simply where it started plus its height.
    if (pageCount(doc) === pagesBefore || getFlowEnd(doc) === undefined) {
        setFlowEnd(doc, renderBox.y + height);
    }
    return height;
}
/** Dispatches a node to the renderer of its tag. Unknown tags draw nothing and take no height. */
async function renderByType(doc, node, renderBox) {
    switch (node.type) {
        case 'Text':
            return renderText(doc, node, renderBox);
        case 'Column':
        case 'Row':
            return await renderFlex(doc, node, renderBox);
        case 'Table':
            return await renderTable(doc, node, renderBox);
        case 'Page':
            return await renderPage(doc, node, renderBox);
        case 'Svg':
            return await renderSvg(doc, node, renderBox);
        case 'Image':
            return await renderImage(doc, node, renderBox);
        case 'QRCode':
        case 'QrCode':
            return await renderQrCode(doc, node, renderBox);
        case 'BarCode':
            return await renderBarCode(doc, node, renderBox);
        case 'Position':
            return await renderPosition(doc, node, renderBox);
        default:
            return 0;
    }
}
