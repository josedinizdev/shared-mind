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
import { resolveSize } from '../common/resolveSize.js';
import { measureSvg } from './measureSvg.js';
import { measureFlex } from './measureFlex.js';
import { measureImage } from './measureImage.js';
import { measureTable } from './measureTable.js';
import { measureText } from './measureText.js';
import { cmToPt } from '../common/cmToPt.js';
import { measurePosition } from './measurePosition.js';
/**
 * Dispatcher function that measures any element type and returns its required height.
 * Determines which measurement function to call based on the element type.
 * If explicit height is specified, returns it immediately without measuring children.
 *
 * Supported element types:
 * - Text: Measures text with word wrapping and line breaking
 * - Row/Column: Measures flexbox layout
 * - Table: Measures table with all rows and cells
 * - Svg: Measures SVG container
 * - Image: Measures image dimensions
 * - QRCode/QrCode: Returns specified or default size
 * - BarCode: Returns specified or default height
 *
 * @async
 * @function
 * @param {PDFKit.PDFDocument} doc - The PDFKit document
 * @param {NodeElement} node - The element to measure
 * @param {LayoutBox} box - The available layout space
 * @returns {Promise<number>} The required height in points for this element
 *
 * @example
 * const height = await measureNode(doc, textNode, { x: 0, y: 0, width: 400, height: 600 });
 */
export async function measureNode(doc, node, box) {
    const explicitHeight = resolveSize(node.props.Height, box.height);
    if (explicitHeight !== undefined && explicitHeight > 0) {
        return explicitHeight;
    }
    switch (node.type) {
        case 'Text':
            return measureText(doc, node, box);
        case 'Row':
        case 'Column':
            return await measureFlex(doc, node, box);
        case 'Table':
            return await measureTable(doc, node, box);
        case 'Svg':
            if (node.props.Height?.toString().includes('%'))
                return box.height;
            return measureSvg(node, box);
        case 'Image':
            return await measureImage(node, box);
        case 'QRCode':
        case 'QrCode':
            if (node.props.Width?.toString().includes('%') && !node.props.Height)
                return box.width;
            if (node.props.Height?.toString().includes('%'))
                return box.width;
            return cmToPt(node.props.Width || node.props.Height || 100);
        case 'BarCode':
            if (node.props.Height?.toString().includes('%'))
                return box.height;
            return cmToPt(node.props.Height || 50);
        case 'Position':
            return await measurePosition(doc, node, box);
        default:
            return 0;
    }
}
