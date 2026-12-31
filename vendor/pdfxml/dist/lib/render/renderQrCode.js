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
import { cmToPt } from '../common/cmToPt.js';
import QRCode from 'qrcode';
/**
 * Renders a QR code from the specified value as vector graphics.
 *
 * The module matrix comes from the `qrcode` library and is drawn as filled rectangles (horizontal runs of dark
 * modules are merged), so the code stays sharp at any zoom, the PDF stays small and no canvas or image decoding is
 * needed: it behaves the same in Node and in the browser.
 *
 * - `Width` (or `Height`) sets the side length; `%` fills the available width; default 100pt
 * - `ErrorCorrection` is `L`, `M` (default), `Q` or `H`
 * - The code is drawn without a quiet zone; add `Padding`/`Margin` around it if the scanner needs one
 *
 * @async
 * @function
 * @param {PDFKit.PDFDocument} doc - The PDFKit document to render to
 * @param {NodeElement} node - The QRCode element with Value property
 * @param {LayoutBox} box - The layout space for the QR code
 * @returns {Promise<number>} The height used by the QR code (it is square)
 *
 * @example
 * const height = await renderQrCode(doc, qrNode, { x: 10, y: 10, width: 200, height: 300 });
 */
export async function renderQrCode(doc, node, box) {
    const value = (node.props.Value || '').toString();
    let width = 0;
    if (node.props.Width?.toString().includes('%'))
        width = box.width;
    else {
        width = cmToPt(node.props.Width || node.props.Height || 100);
    }
    const level = String(node.props.ErrorCorrection ?? 'M').toUpperCase();
    const qr = QRCode.create(value, {
        errorCorrectionLevel: (['L', 'M', 'Q', 'H'].includes(level) ? level : 'M'),
    });
    const size = qr.modules.size;
    const data = qr.modules.data;
    const module = width / size;
    doc.save().fillColor('#000000');
    for (let row = 0; row < size; row++) {
        let col = 0;
        while (col < size) {
            if (!data[row * size + col]) {
                col++;
                continue;
            }
            const start = col;
            while (col < size && data[row * size + col])
                col++;
            // A hair wider than the module avoids hairline seams between neighbours in some viewers.
            doc.rect(box.x + start * module, box.y + row * module, (col - start) * module + 0.02, module + 0.02);
        }
    }
    doc.fill().restore();
    return width;
}
