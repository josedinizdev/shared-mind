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
import { calculateTableColumnWidths } from '../common/calculateTableColumnWidths.js';
import { getPadding } from '../common/getPadding.js';
import { extractTableRows } from '../common/extractTableRows.js';
import { resolveSize } from '../common/resolveSize.js';
import { measureTableCell } from './measureTableCell.js';
/**
 * Measures the total height required for a table including all rows and cells.
 * Processes table structure with optional column width configuration.
 * Calculates maximum row height for proper cell alignment.
 *
 * Measurement process:
 * 1. Extract all table rows
 * 2. Calculate or use provided column widths
 * 3. Measure each cell height
 * 4. Sum all row heights plus padding
 *
 * @async
 * @function
 * @param {PDFKit.PDFDocument} doc - The PDFKit document
 * @param {NodeElement} node - The Table element
 * @param {LayoutBox} box - The available layout space
 * @returns {Promise<number>} The total height required for the entire table
 *
 * @example
 * const height = await measureTable(doc, tableNode, { x: 0, y: 0, width: 400, height: 600 });
 */
export async function measureTable(doc, node, box) {
    const padding = getPadding(node.props);
    const innerWidth = box.width - padding.left - padding.right;
    const rows = extractTableRows(node);
    let columnWidths = [];
    if (typeof node.props.ColumnWidths == 'string') {
        columnWidths = node.props.ColumnWidths.split(/[,;]/).map((s) => resolveSize(s, innerWidth) ?? 0);
    }
    else {
        columnWidths =
            node.props.ColumnWidths || calculateTableColumnWidths(doc, rows, innerWidth);
    }
    let totalHeight = 0;
    for (const row of rows) {
        const cells = row.children.filter((c) => typeof c !== 'string');
        let rowHeight = 0;
        for (let i = 0; i < cells.length; i++) {
            const cell = cells[i];
            rowHeight = Math.max(rowHeight, await measureTableCell(doc, cell, {
                x: 0,
                y: 0,
                width: columnWidths[i],
                height: 99999,
            }));
        }
        totalHeight += rowHeight;
    }
    return totalHeight + padding.top + padding.bottom;
}
