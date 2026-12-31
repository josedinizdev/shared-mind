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
import { localFilesAllowed, withResourcePolicy } from './common/resources.js';
import { XMLParser } from 'fast-xml-parser';
import { PaperFormat } from './types/index.js';
import { normalize } from './common/normalize.js';
import { cmToPt } from './common/cmToPt.js';
import { getFontName } from './common/getFontName.js';
import PDFDocument from 'pdfkit';
import { renderPage } from './render/renderPage.js';
import { renderNode } from './render/renderNode.js';
import { measureNode } from './measure/measureNode.js';
const AUTO_HEIGHT_PROBE = 200000;
/** Folga (pt) somada à altura medida, para que arredondamentos não empurrem a última linha para uma segunda página. */
const AUTO_HEIGHT_SAFETY = 4;
/**
 * Draws "Page x of y" on every buffered page, inside the page margin.
 * The bottom margin is out of reach while drawing so PDFKit does not break the line into a new page.
 */
function drawPageIndicator(doc, indicator, margins) {
    const range = doc.bufferedPageRange();
    const format = indicator.Format ?? 'Página {page} de {pages}';
    const position = indicator.Position ?? 'bottom-center';
    const fontSize = indicator.FontSize ?? 8;
    const [vertical, horizontal] = position.split('-');
    for (let i = 0; i < range.count; i++) {
        doc.switchToPage(range.start + i);
        const text = format.replaceAll('{page}', String(i + 1)).replaceAll('{pages}', String(range.count));
        const saved = doc.page.margins;
        const width = doc.page.width - margins.left - margins.right;
        const y = vertical === 'top'
            ? Math.max(1, margins.top / 2 - fontSize / 2)
            : doc.page.height - Math.max(fontSize * 1.2, margins.bottom / 2 + fontSize / 2);
        doc.save();
        doc.page.margins = { top: 0, bottom: -AUTO_HEIGHT_PROBE, left: 0, right: 0 };
        doc
            .font(getFontName(indicator.FontFamily ?? 'Helvetica'))
            .fontSize(fontSize)
            .fillColor('#000000')
            .text(text, margins.left, y, { width, align: horizontal, lineBreak: false });
        doc.page.margins = saved;
        doc.restore();
    }
}
const STANDARD_FONT = /^(Helvetica|Courier)(-Bold|-Oblique|-BoldOblique)?$|^Times-(Roman|Bold|Italic|BoldItalic)$|^(Symbol|ZapfDingbats)$/;
/** PDFKit opens any other font name as a file path, so it must obey the same policy as local images. */
function blockFontFiles(doc) {
    if (localFilesAllowed())
        return;
    const font = doc.font.bind(doc);
    doc.font = ((name, ...rest) => {
        if (!STANDARD_FONT.test(String(name)))
            throw new Error(`FontFamily não permitida: ${name}`);
        return font(name, ...rest);
    });
}
/** True for `Height: "auto"` (any case, surrounding spaces ignored). */
const isAutoHeight = (height) => String(height).trim().toLowerCase() === 'auto';
/**
 * Main entry point function for converting XML to PDF.
 *
 * Supports:
 * - Header
 * - Footer
 * - Automatic header/footer height measurement
 * - Explicit header/footer height
 * - Multiple Page elements
 * - Normal XML rendering
 *
 * @async
 * @function
 * @param {string} xml - The XML string to convert to PDF
 * @param {PdfOptions} [options] - Optional PDF generation configuration
 * @returns {Promise<Buffer>} PDF document as a Node.js Buffer
 */
export async function pdf(xml, options) {
    return withResourcePolicy(options?.Resources, () => render(xml, options));
}
/** Does the actual work of {@link pdf}, inside the resource policy chosen by the caller. */
async function render(xml, options) {
    xml = '<Column FillWidth="true">' + xml + '</Column>';
    const parser = new XMLParser({
        ignoreAttributes: false,
        attributeNamePrefix: '',
        preserveOrder: true,
        trimValues: true,
        parseAttributeValue: false,
        parseTagValue: false,
        htmlEntities: true,
    });
    const parsed = parser.parse(xml);
    const root = normalize(parsed);
    const metadata = root.children.find((c) => typeof c !== 'string' && c.type === 'Metadata');
    if (metadata) {
        root.children = root.children.filter((c) => typeof c === 'string' || c.type !== 'Metadata');
    }
    const margins = {
        top: cmToPt(options?.MarginOptions?.Top ?? '0'),
        bottom: cmToPt(options?.MarginOptions?.Bottom ?? '0'),
        left: cmToPt(options?.MarginOptions?.Left ?? '0'),
        right: cmToPt(options?.MarginOptions?.Right ?? '0'),
    };
    let header;
    if (options?.Heading?.Xml) {
        const headerXml = '<Column FillWidth="true">' + options.Heading.Xml + '</Column>';
        const headerParsed = parser.parse(headerXml);
        header = normalize(headerParsed);
    }
    let footer;
    if (options?.Footer?.Xml) {
        const footerXml = '<Column FillWidth="true">' + options.Footer.Xml + '</Column>';
        const footerParsed = parser.parse(footerXml);
        footer = normalize(footerParsed);
    }
    let size = options?.Format || PaperFormat.A4;
    if (options?.Width && options?.Height) {
        if (isAutoHeight(options.Height)) {
            // Altura automática (cupons e etiquetas contínuas): mede o conteúdo numa página provisória bem alta
            // e cria o documento com exatamente essa altura.
            const width = cmToPt(options.Width);
            const probe = new PDFDocument({ size: [width, AUTO_HEIGHT_PROBE], margins });
            blockFontFiles(probe);
            const availableWidth = width - margins.left - margins.right;
            const box = { x: margins.left, y: margins.top, width: availableWidth, height: AUTO_HEIGHT_PROBE };
            let used = 0;
            const measure = async (node, explicit) => !node ? 0 : explicit !== undefined ? cmToPt(explicit) : await measureNode(probe, node, box);
            const pages = root.children.filter((c) => typeof c !== 'string' && c.type === 'Page');
            used += await measure(header, options.Heading?.Height);
            used += await measure(footer, options.Footer?.Height);
            used += pages.length > 0
                ? (await Promise.all(pages.map((p) => measureNode(probe, p, box)))).reduce((a, b) => Math.max(a, b), 0)
                : await measureNode(probe, root, box);
            size = [width, Math.ceil(margins.top + margins.bottom + used + AUTO_HEIGHT_SAFETY)];
        }
        else {
            size = [cmToPt(options.Width), cmToPt(options.Height)];
        }
    }
    const doc = new PDFDocument({
        size,
        layout: options?.Landscape ? 'landscape' : 'portrait',
        margins,
        bufferPages: true,
    });
    blockFontFiles(doc);
    const chunks = [];
    // Collect the output through PDFKit's own events (no Node `stream` import, so the library also bundles for browsers).
    doc.on('data', (chunk) => chunks.push(Buffer.from(chunk)));
    const finished = new Promise((resolve, reject) => {
        doc.on('end', () => resolve());
        doc.on('error', reject);
    });
    const availableWidth = doc.page.width - margins.left - margins.right;
    const availableHeight = doc.page.height - margins.top - margins.bottom;
    let headerHeight = 0;
    if (header) {
        if (options?.Heading?.Height !== undefined) {
            headerHeight = cmToPt(options.Heading.Height);
        }
        else {
            headerHeight = await measureNode(doc, header, {
                x: margins.left,
                y: margins.top,
                width: availableWidth,
                height: availableHeight,
            });
        }
    }
    let footerHeight = 0;
    if (footer) {
        if (options?.Footer?.Height !== undefined) {
            footerHeight = cmToPt(options.Footer.Height);
        }
        else {
            footerHeight = await measureNode(doc, footer, {
                x: margins.left,
                y: 0,
                width: availableWidth,
                height: availableHeight,
            });
        }
    }
    const contentTop = margins.top + headerHeight;
    const contentHeight = doc.page.height - margins.top - margins.bottom - headerHeight - footerHeight;
    const renderHeader = async () => {
        if (!header) {
            return;
        }
        await renderNode(doc, header, {
            x: margins.left,
            y: margins.top,
            width: availableWidth,
            height: headerHeight,
        });
    };
    const renderFooter = async () => {
        if (!footer) {
            return;
        }
        await renderNode(doc, footer, {
            x: margins.left,
            y: doc.page.height - margins.bottom - footerHeight,
            width: availableWidth,
            height: footerHeight,
        });
    };
    const pages = root.children.filter((c) => typeof c !== 'string' && c.type === 'Page');
    if (pages.length > 0) {
        for (let i = 0; i < pages.length; i++) {
            if (i > 0) {
                doc.addPage();
            }
            await renderPage(doc, pages[i], {
                x: margins.left,
                y: contentTop,
                width: availableWidth,
                height: contentHeight,
            });
        }
    }
    else {
        // Automatic breaks look only at the page margins: reserve the header and footer there, on this page and the next ones.
        const flowMargins = { ...margins, top: contentTop, bottom: margins.bottom + footerHeight };
        doc.page.margins = flowMargins;
        doc.options.margins = flowMargins;
        await renderNode(doc, root, {
            x: margins.left,
            y: contentTop,
            width: availableWidth,
            height: contentHeight,
        });
    }
    if (header || footer) {
        const { count } = doc.bufferedPageRange();
        for (let i = 0; i < count; i++) {
            doc.switchToPage(i);
            const saved = doc.page.margins;
            // No bottom limit while drawing, otherwise a footer taller than its Height would open a new page.
            doc.page.margins = { top: 0, right: 0, bottom: -AUTO_HEIGHT_PROBE, left: 0 };
            await renderHeader();
            await renderFooter();
            doc.page.margins = saved;
        }
    }
    if (options?.PageIndicator) {
        drawPageIndicator(doc, options.PageIndicator, margins);
    }
    doc.end();
    await finished;
    return Buffer.concat(chunks);
}
