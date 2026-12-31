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
import { applyBoxStyle } from '../common/applyBoxStyle.js';
import { cmToPt } from '../common/cmToPt.js';
import { getMargin } from '../common/getMargin.js';
import { getPadding } from '../common/getPadding.js';
import { resolveSize } from '../common/resolveSize.js';
import { measureNode } from '../measure/measureNode.js';
import { renderNode } from './renderNode.js';
import { emptyContainerHeight } from '../measure/measureFlex.js';
import { getFlowEnd, pageCount, setFlowEnd } from '../common/pageFlow.js';
import { naturalTextWidth } from '../common/naturalTextWidth.js';
/**
 * Renders a flex container (Row or Column) and all its children.
 * Handles complex layout calculations including:
 * - Child sizing and positioning (fixed and flexible)
 * - Padding and gaps between children
 * - Box styling (background, borders)
 * - Recursive child rendering
 *
 * Layout behavior:
 * - Rows (Row): Children arranged horizontally, height is max of children
 * - Columns (Column): Children stacked vertically, height is sum of children
 * - Flexible children share remaining space proportionally
 * - Empty containers render a horizontal line if BorderColor is specified
 *
 * @async
 * @function
 * @param {PDFKit.PDFDocument} doc - The PDFKit document to render to
 * @param {NodeElement} node - The Row or Column element
 * @param {LayoutBox} box - The layout space for this container
 * @returns {Promise<number>} The total height used by this flex container
 *
 * @example
 * const height = await renderFlex(doc, rowNode, { x: 10, y: 10, width: 400, height: 600 });
 */
export async function renderFlex(doc, node, box) {
    const isRow = node.type === 'Row';
    const padding = getPadding(node.props);
    const gap = cmToPt(node.props.Gap || 0);
    const innerX = box.x + padding.left;
    const innerY = box.y + padding.top;
    const innerWidth = box.width - padding.left - padding.right;
    const childNodes = node.children.filter((c) => typeof c !== 'string');
    if (childNodes.length === 0) {
        const lineHeight = emptyContainerHeight(node);
        if (node.props.BorderColor) {
            const thickness = node.props.BorderWidth || 1;
            const y = box.y + thickness / 2;
            doc.save();
            doc.lineWidth(thickness).strokeColor(node.props.BorderColor);
            if (node.props.BorderStyle === 'dashed')
                doc.dash(thickness * 4, { space: thickness * 3 });
            else if (node.props.BorderStyle === 'dotted')
                doc.lineCap('round').dash(0.1, { space: thickness * 2.5 });
            doc.moveTo(box.x, y).lineTo(box.x + box.width, y).stroke();
            doc.restore();
        }
        return lineHeight;
    }
    // With JustifyContent, a Text without Width keeps its natural width (so it can be pushed to an end of the row)
    // instead of sharing the free space with its siblings.
    if (isRow && node.props.JustifyContent) {
        for (const child of childNodes) {
            if (child.type === 'Text' && !child.props.Width) {
                const p = getPadding(child.props);
                child.props = { ...child.props, Width: naturalTextWidth(doc, child, p.left + p.right) };
            }
        }
    }
    const fixedWidths = childNodes.reduce((acc, child) => {
        const margin = getMargin(child.props);
        if (isRow && child.props.Width) {
            return acc + (resolveSize(child.props.Width, innerWidth) ?? 0) + margin.left + margin.right;
        }
        return acc;
    }, 0);
    const remainingWidth = innerWidth - fixedWidths - gap * Math.max(childNodes.length - 1, 0);
    const flexibleChildren = childNodes.filter((child) => isRow && !child.props.Width);
    const flexWidth = flexibleChildren.length > 0 ? remainingWidth / flexibleChildren.length : remainingWidth;
    // JustifyContent em Row: só vale quando todos os filhos têm largura definida (não há o que esticar).
    let rowOffset = 0;
    let rowGap = gap;
    if (isRow && flexibleChildren.length === 0 && remainingWidth > 0) {
        const free = remainingWidth;
        const n = childNodes.length;
        switch (node.props.JustifyContent) {
            case 'center':
                rowOffset = free / 2;
                break;
            case 'flex-end':
                rowOffset = free;
                break;
            case 'space-between':
                if (n > 1)
                    rowGap = gap + free / (n - 1);
                break;
            case 'space-around':
                rowOffset = free / n / 2;
                rowGap = gap + free / n;
                break;
            case 'space-evenly':
                rowOffset = free / (n + 1);
                rowGap = gap + free / (n + 1);
                break;
        }
    }
    let cursorX = innerX + rowOffset;
    let cursorY = innerY;
    let contentHeight = 0;
    const renderedChildren = [];
    for (const child of childNodes) {
        const margin = getMargin(child.props);
        const resolvedWidth = resolveSize(child.props.Width, innerWidth);
        const childWidth = isRow ? (resolvedWidth ?? flexWidth) : (resolvedWidth ?? innerWidth);
        const finalWidth = childWidth - margin.left - margin.right;
        const childHeight = resolveSize(child.props.Height, box.height) ??
            (await measureNode(doc, child, {
                x: cursorX + margin.left,
                y: cursorY + margin.top,
                width: finalWidth,
                height: box.height,
            }));
        renderedChildren.push({
            node: child,
            box: {
                x: cursorX + margin.left,
                y: cursorY + margin.top,
                width: finalWidth,
                height: childHeight,
            },
        });
        if (isRow) {
            cursorX += childWidth + margin.left + margin.right + rowGap;
            contentHeight = Math.max(contentHeight, childHeight + margin.top + margin.bottom);
        }
        else {
            cursorY += childHeight + margin.top + margin.bottom + gap;
            contentHeight += childHeight + margin.top + margin.bottom;
        }
    }
    if (!isRow) {
        contentHeight += gap * Math.max(childNodes.length - 1, 0);
    }
    const finalHeight = resolveSize(node.props.Height, box.height) ?? contentHeight + padding.top + padding.bottom;
    applyBoxStyle(doc, node, {
        x: box.x,
        y: box.y,
        width: box.width,
        height: finalHeight,
    });
    // Children are positioned before they are drawn. In a Column, a child that breaks onto a new page (a long table, a
    // block that does not fit) must also move the siblings after it, so each one continues from where the previous
    // one really ended.
    let shift = 0;
    let pageChanged = false;
    for (let index = 0; index < renderedChildren.length; index++) {
        const item = renderedChildren[index];
        const pagesBefore = pageCount(doc);
        await renderNode(doc, item.node, { ...item.box, y: item.box.y + shift });
        if (!isRow && pageCount(doc) > pagesBefore) {
            pageChanged = true;
            const end = getFlowEnd(doc);
            const next = renderedChildren[index + 1];
            if (end !== undefined && next) {
                const bottom = getMargin(item.node.props).bottom;
                shift = end + bottom + gap - next.box.y;
            }
        }
    }
    if (pageChanged) {
        const end = getFlowEnd(doc);
        if (end !== undefined)
            setFlowEnd(doc, end + padding.bottom);
    }
    //if (node.props.Height)
    //  finalHeight = resolveSize(node.props.Height, box.width) ?? finalHeight;
    return finalHeight;
}
