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
import { getPadding } from '../common/getPadding.js';
import { resolveSize } from '../common/resolveSize.js';
import bwipjs from 'bwip-js';
import SVGtoPDF from 'svg-to-pdfkit';
/**
 * Renders a Code128 barcode from the specified value.
 * Uses bwip-js library to generate barcode images.
 * Supports Width/Height customization with FillWidth responsive sizing.
 *
 * Barcode generation:
 * - Converts Value property to string
 * - Generates Code128 format barcode
 * - Creates PNG image at 3x scale
 * - Accounts for padding in width calculations
 *
 * @async
 * @function
 * @param {PDFKit.PDFDocument} doc - The PDFKit document to render to
 * @param {NodeElement} node - The BarCode element with Value property
 * @param {LayoutBox} box - The layout space for the barcode
 * @returns {Promise<number>} The height used by the barcode
 *
 * @example
 * const height = await renderBarCode(doc, barcodeNode, { x: 10, y: 50, width: 200, height: 300 });
 */
export async function renderBarCode(doc, node, box) {
    const value = (node.props.Value || '').toString();
    const padding = getPadding(node.props);
    let width = node.props.Width?.toString().includes('%')
        ? box.width
        : (resolveSize(node.props.Width, box.width) ?? (node.props.FillWidth ? box.width : 200));
    if (node.props.FillWidth && padding.left) {
        width -= padding.left;
    }
    if (node.props.FillWidth && padding.right) {
        width -= padding.right;
    }
    const height = resolveSize(node.props.Height || 50, box.height) ?? (node.props.Height || 50);
    // SVG (not PNG): bwip-js' `toSVG` works in Node and in browsers, and the bars stay sharp at any zoom.
    const svg = bwipjs.toSVG({
        bcid: node.props.Type ?? 'code128',
        text: value,
        height: 10,
        includetext: false,
    });
    SVGtoPDF(doc, svg, box.x, box.y, {
        width,
        height,
        preserveAspectRatio: 'none',
        assumePt: true,
    });
    return height;
}
