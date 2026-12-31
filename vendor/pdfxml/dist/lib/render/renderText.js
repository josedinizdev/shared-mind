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
 * Project: https://github.com/josedinizdev/PDFXml
 */
import { applyBoxStyle } from '../common/applyBoxStyle.js';
import { applyTextStyle } from '../common/applyTextStyle.js';
import { cmToPt } from '../common/cmToPt.js';
import { getFontName } from '../common/getFontName.js';
import { getPadding } from '../common/getPadding.js';
import { parseInlineMarkdown } from '../common/parseInlineMarkdown.js';
import { truncateWithEllipsis } from '../common/truncateWithEllipsis.js';
import { TEXT_VERTICAL_OFFSET } from '../constants.js';
import { measureText } from '../measure/measureText.js';
/**
 * Renders a `Text` element.
 *
 * Plain text goes through PDFKit's own wrapping. Text with inline formatting (`**bold**`, `*italic*`) is laid out word
 * by word here, so each word can use its own font, and supports `left`, `center`, `right` and `justify`.
 *
 * @param doc - The PDFKit document
 * @param node - The `Text` element
 * @param box - The space available to it
 * @returns The height used, in points
 */
export function renderText(doc, node, box) {
    doc.save();
    const baseFont = node.props.FontFamily || 'Helvetica';
    const padding = getPadding(node.props);
    const noLineBreak = node.props.NoLineBreak === true;
    const resolvedWidth = node.props.Width?.toString().includes('%')
        ? box.width
        : cmToPt(node.props.Width ?? box.width);
    const innerWidth = (resolvedWidth ?? box.width) - padding.left - padding.right;
    const textDecoration = node.props.TextDecoration || 'none';
    applyTextStyle(doc, node);
    const finalHeight = measureText(doc, node, box);
    const link = typeof node.props.Link === 'string'
        ? node.props.Link.trim()
        : '';
    const applyLink = () => {
        if (!link)
            return;
        doc.link(box.x, box.y, Math.max(0, resolvedWidth ?? box.width), Math.max(0, finalHeight), link);
    };
    const applyTextDecoration = (x, y, width, height) => {
        if (textDecoration === 'none')
            return;
        const lineY = {
            underline: y + height,
            'line-through': y + height / 2,
            overline: y,
        }[textDecoration];
        if (lineY === undefined)
            return;
        doc
            .save()
            .moveTo(x, lineY)
            .lineTo(x + width, lineY)
            .lineWidth(0.5)
            .stroke()
            .restore();
    };
    applyBoxStyle(doc, node, {
        x: box.x,
        y: box.y,
        width: node.props.Width || box.width,
        height: finalHeight,
    });
    const rawText = node.children
        .filter((child) => typeof child === 'string')
        .join(' ');
    if (node.props.Editable === true) {
        const align = node.props.HorizontalTextAlignment || 'left';
        const verticalAlign = node.props.VerticalTextAlignment || 'top';
        const fieldX = box.x + padding.left;
        const fieldY = box.y + padding.top;
        const fieldWidth = Math.max(0, innerWidth);
        const fieldHeight = Math.max(0, finalHeight - padding.top - padding.bottom);
        void verticalAlign;
        doc.formField(node.props.Name || `text_${Date.now()}_${Math.random().toString(36).slice(2)}`, {
            value: rawText,
            fontSize: node.props.FontSize || 12,
            color: node.props.TextColor,
            alignment: align === 'center' ? 'center' : align === 'right' ? 'right' : 'left',
            multiline: !noLineBreak,
            x: fieldX,
            y: fieldY,
            width: fieldWidth,
            height: fieldHeight,
        });
        applyLink();
        applyTextDecoration(fieldX, fieldY, fieldWidth, doc.currentLineHeight());
        doc.restore();
        return finalHeight;
    }
    const segments = parseInlineMarkdown(rawText);
    const align = node.props.HorizontalTextAlignment || 'left';
    const verticalAlign = node.props.VerticalTextAlignment || 'top';
    const characterSpacing = node.props.CharacterSpacing || 0;
    const lineGap = node.props.LineHeight || 0;
    const contentHeight = box.height - padding.top - padding.bottom;
    let verticalOffset = 0;
    switch (verticalAlign) {
        case 'center':
            verticalOffset = (contentHeight - finalHeight) / 2;
            break;
        case 'bottom':
            verticalOffset = contentHeight - finalHeight;
            break;
        case 'top':
        default:
            verticalOffset = 0;
            break;
    }
    verticalOffset = Math.max(0, verticalOffset);
    const innerX = box.x + padding.left;
    const innerY = box.y + padding.top + verticalOffset + TEXT_VERTICAL_OFFSET;
    const applySegmentColor = (segment) => {
        if (segment.color) {
            doc.fillColor(segment.color);
        }
        else if (node.props.TextColor) {
            doc.fillColor(node.props.TextColor);
        }
    };
    const getSegmentWidth = (segment, text = segment.text) => {
        doc.font(getFontName(baseFont, segment.bold, segment.italic));
        return doc.widthOfString(text, {
            characterSpacing,
        });
    };
    const hasMarkdown = segments.some((segment) => segment.bold || segment.italic || !!segment.color);
    if (!hasMarkdown) {
        doc.font(getFontName(baseFont, false, false));
        if (node.props.TextColor) {
            doc.fillColor(node.props.TextColor);
        }
        // Texto sem estilos, mas já sem o escape do asterisco (`\*`).
        let text = segments.map((segment) => segment.text).join('');
        if (noLineBreak) {
            text = truncateWithEllipsis(doc, text, innerWidth, characterSpacing);
        }
        doc.text(text, innerX, innerY, {
            width: innerWidth,
            align,
            lineGap,
            characterSpacing,
            lineBreak: !noLineBreak,
        });
        applyLink();
        applyTextDecoration(innerX, innerY, innerWidth, doc.currentLineHeight());
        doc.restore();
        return finalHeight;
    }
    const paragraphs = rawText.split('\n');
    let currentY = innerY;
    for (const paragraph of paragraphs) {
        const paragraphSegments = parseInlineMarkdown(paragraph);
        const lines = [];
        let currentLine = [];
        let currentLineWidth = 0;
        for (const segment of paragraphSegments) {
            const words = segment.text.split(/(\s+)/);
            for (const word of words) {
                if (!word) {
                    continue;
                }
                const wordWidth = getSegmentWidth(segment, word);
                const exceeds = currentLine.length > 0 && currentLineWidth + wordWidth > innerWidth;
                if (exceeds) {
                    lines.push(currentLine);
                    currentLine = [];
                    currentLineWidth = 0;
                }
                currentLine.push({
                    ...segment,
                    text: word,
                });
                currentLineWidth += wordWidth;
            }
        }
        if (currentLine.length > 0) {
            lines.push(currentLine);
        }
        if (lines.length === 0) {
            lines.push([]);
        }
        for (let lineIndex = 0; lineIndex < lines.length; lineIndex++) {
            const line = lines[lineIndex];
            const lineWidth = line.reduce((total, segment) => total + getSegmentWidth(segment), 0);
            let startX = innerX;
            switch (align) {
                case 'center':
                    startX = innerX + (innerWidth - lineWidth) / 2;
                    break;
                case 'right':
                    startX = innerX + innerWidth - lineWidth;
                    break;
                case 'left':
                case 'justify':
                default:
                    startX = innerX;
                    break;
            }
            // `justify`: spread the free space over the gaps between words (never on the last line of a paragraph).
            let spaceExtra = 0;
            if (align === 'justify' && lineIndex < lines.length - 1) {
                const gaps = line.filter((segment) => /^\s+$/.test(segment.text)).length;
                if (gaps > 0)
                    spaceExtra = Math.max(0, (innerWidth - lineWidth) / gaps);
            }
            let currentX = startX;
            for (const segment of line) {
                if (!segment.text) {
                    continue;
                }
                doc.font(getFontName(baseFont, segment.bold, segment.italic));
                applySegmentColor(segment);
                const segmentWidth = getSegmentWidth(segment);
                doc.text(segment.text, currentX, currentY, {
                    width: segmentWidth,
                    lineBreak: false,
                    characterSpacing,
                });
                currentX += segmentWidth + (spaceExtra && /^\s+$/.test(segment.text) ? spaceExtra : 0);
            }
            // includeGap=true: same line pitch PDFKit uses for plain text (and for measuring), so markdown lines don't touch.
            currentY += doc.currentLineHeight(true) + lineGap;
        }
    }
    applyLink();
    applyTextDecoration(innerX, innerY, innerWidth, doc.currentLineHeight());
    doc.restore();
    return finalHeight;
}
