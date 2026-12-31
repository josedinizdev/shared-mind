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
import { getMargin } from '../common/getMargin.js';
import { getPadding } from '../common/getPadding.js';
import { resolveSize } from '../common/resolveSize.js';
import { measureNode } from './measureNode.js';
/** Altura de um Row/Column sem filhos: ele vira uma linha (separador) com a espessura da borda. */
export function emptyContainerHeight(node) {
    let height = node.props.Height || node.props.BorderWidth || 1;
    if (node.props.MarginBottom)
        height += node.props.MarginBottom;
    return height;
}
/**
 * Measures a flex container (Row or Column) and returns its required height.
 * Handles flexbox layout calculation including:
 * - Child sizing (fixed widths, flexible widths, gaps)
 * - Padding and margins
 * - Recursive child measurement
 *
 * Layout algorithm:
 * - Rows (isRow=true): Children arranged horizontally
 *   - Uses FillWidth for flexible sizing
 *   - Height is max of all children
 * - Columns (isRow=false): Children arranged vertically
 *   - Stacks children with gaps
 *   - Height is sum of all children
 *
 * @async
 * @function
 * @param {PDFKit.PDFDocument} doc - The PDFKit document
 * @param {NodeElement} node - The Row or Column element
 * @param {LayoutBox} box - The available layout space
 * @returns {Promise<number>} The total height required by the flex container
 *
 * @example
 * const height = await measureFlex(doc, columnNode, containerBox);
 */
export async function measureFlex(doc, node, box) {
    const isRow = node.type === 'Row';
    const padding = getPadding(node.props);
    const gap = cmToPt(node.props.Gap || 0);
    const innerWidth = box.width - padding.left - padding.right;
    const childNodes = node.children.filter((c) => typeof c !== 'string');
    if (childNodes.length === 0)
        return emptyContainerHeight(node);
    const fixedWidths = childNodes.reduce((acc, child) => {
        const margin = getMargin(child.props);
        if (isRow && child.props.Width) {
            return acc + (resolveSize(child.props.Width, innerWidth) ?? 0) + margin.left + margin.right;
        }
        return acc;
    }, 0);
    const flexibleChildren = childNodes.filter((child) => isRow && !child.props.Width);
    const remainingWidth = innerWidth - fixedWidths - gap * (childNodes.length - 1);
    const flexWidth = flexibleChildren.length > 0 ? remainingWidth / flexibleChildren.length : remainingWidth;
    let usedHeight = 0;
    for (const child of childNodes) {
        const margin = getMargin(child.props);
        const resolvedWidth = resolveSize(child.props.Width, innerWidth);
        const childWidth = isRow ? (resolvedWidth ?? flexWidth) : (resolvedWidth ?? innerWidth);
        const finalWidth = childWidth - margin.left - margin.right;
        const measured = await measureNode(doc, child, {
            x: 0,
            y: 0,
            width: finalWidth,
            height: box.height,
        });
        if (isRow) {
            usedHeight = Math.max(usedHeight, measured + margin.top + margin.bottom);
        }
        else {
            usedHeight += measured + margin.top + margin.bottom + gap;
        }
    }
    if (!isRow && childNodes.length > 0) {
        usedHeight -= gap;
    }
    const measuredHeight = usedHeight + padding.top + padding.bottom;
    return resolveSize(node.props.Height, box.height) ?? measuredHeight;
}
