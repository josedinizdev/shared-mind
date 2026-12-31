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
import SVGtoPDF from 'svg-to-pdfkit';
import { getPadding } from '../common/getPadding.js';
import { getSvgSize } from '../common/getSvgSize.js';
import { resolveSize } from '../common/resolveSize.js';
import { getSvg } from '../common/getSvg.js';
import { localFilesAllowed } from '../common/resources.js';
import { drawMissingImage } from './renderImage.js';
/**
 * Renders an SVG graphic element at the specified position and size.
 * The source is a `data:` URI, a URL or a file path. The drawing keeps its aspect ratio inside `Width` x `Height`.
 * A source that cannot be loaded draws the same crossed frame as a missing `Image`.
 *
 * @function
 * @param {PDFKit.PDFDocument} doc - The PDFKit document to render to
 * @param {NodeElement} node - The Svg element with Source or inline content
 * @param {LayoutBox} box - The layout space for the SVG
 * @returns {number} The height used by the SVG
 *
 * @example
 * const height = renderSvg(doc, svgNode, { x: 10, y: 20, width: 300, height: 400 });
 */
export async function renderSvg(doc, node, box) {
    const padding = getPadding(node.props);
    const source = node.props.Source;
    if (!source)
        return 0;
    const width = node.props.Width?.toString().includes('%')
        ? box.width
        : (resolveSize(node.props.Width, box.width) ?? box.width);
    const height = resolveSize(node.props.Height, box.height) ?? width;
    const x = box.x + padding.left;
    const y = box.y + padding.top;
    let svg = await getSvg(source);
    if (!/<svg[\s>]/i.test(svg)) {
        drawMissingImage(doc, x, y, width, height);
        return height + padding.top + padding.bottom;
    }
    // SVGtoPDF only scales the drawing to Width x Height when it has a viewBox and no size of its own.
    const original = getSvgSize(svg);
    svg = svg.replace(/<svg(?=[\s>])[^>]*/i, (tag) => {
        const sized = tag.replace(/\s(width|height)\s*=\s*("[^"]*"|'[^']*')/gi, '');
        return /viewBox\s*=/i.test(sized) ? sized : `${sized} viewBox="0 0 ${original.width} ${original.height}"`;
    });
    SVGtoPDF(doc, svg, x, y, {
        width,
        height,
        assumePt: true,
        // An <image> inside the SVG is opened by PDFKit as a file, so it must obey the resource policy too.
        imageCallback: (link) => (link.startsWith('data:') || localFilesAllowed() ? link : ''),
    });
    return height + padding.top + padding.bottom;
}
