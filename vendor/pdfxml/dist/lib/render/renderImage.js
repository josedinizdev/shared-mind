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
import { getImageBuffer } from '../common/getImageBuffer.js';
import { getPadding } from '../common/getPadding.js';
import { resolveSize } from '../common/resolveSize.js';
/**
 * Renders a base64-encoded image at the specified position and size.
 * Extracts image data from the Source property and embeds it in the PDF.
 * Supports Width and Height specifications with padding.
 *
 * @async
 * @function
 * @param {PDFKit.PDFDocument} doc - The PDFKit document to render to
 * @param {NodeElement} node - The Image element with Source property
 * @param {LayoutBox} box - The layout space for the image
 * @returns {Promise<number>} The height used by the image plus padding
 *
 * @example
 * const height = await renderImage(doc, imageNode, { x: 10, y: 20, width: 200, height: 300 });
 */
export async function renderImage(doc, node, box) {
    const padding = getPadding(node.props);
    const source = node.props.Source;
    if (!source) {
        return 0;
    }
    const width = node.props.Width?.toString().includes('%')
        ? box.width
        : (resolveSize(node.props.Width, box.width) ?? box.width);
    const height = resolveSize(node.props.Height, box.height) ?? width;
    const x = box.x + padding.left;
    const y = box.y + padding.top;
    const imageFit = node.props.ImageFit || 'stretch';
    // A source that is blocked, missing or not a supported image must not abort the whole document:
    // keep its space and draw an empty frame so the problem is visible in the output.
    try {
        drawImage(doc, await loadImage(doc, source), imageFit, x, y, width, height);
    }
    catch {
        drawMissingImage(doc, x, y, width, height);
    }
    return height + padding.top + padding.bottom;
}
/** Opens a source once per document: a logo repeated on every page is downloaded and embedded a single time. */
async function loadImage(doc, source) {
    const owner = doc;
    const images = (owner.__images ??= new Map());
    let image = images.get(source);
    if (!image) {
        image = owner.openImage(await getImageBuffer(source));
        images.set(source, image);
    }
    return image;
}
/** Draws a thin crossed frame where an image could not be loaded. */
export function drawMissingImage(doc, x, y, width, height) {
    doc
        .save()
        .lineWidth(0.5)
        .strokeColor('#999999')
        .rect(x, y, width, height)
        .moveTo(x, y)
        .lineTo(x + width, y + height)
        .moveTo(x + width, y)
        .lineTo(x, y + height)
        .stroke()
        .restore();
}
/** Draws a decoded image using one of the `ImageFit` modes; throws when PDFKit cannot read the bytes. */
function drawImage(doc, input, imageFit, x, y, width, height) {
    switch (imageFit) {
        case 'cover':
            doc.image(input, x, y, {
                cover: [width, height],
                align: 'center',
                valign: 'center',
            });
            break;
        case 'none':
            doc.image(input, x, y);
            break;
        case 'fit':
            doc.image(input, x, y, {
                fit: [width, height],
                align: 'center',
                valign: 'center',
            });
            break;
        case 'stretch':
        default:
            doc.image(input, x, y, {
                width,
                height,
            });
            break;
    }
}
