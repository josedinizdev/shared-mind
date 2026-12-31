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
import { calculateTableColumnWidths } from '../common/calculateTableColumnWidths.js';
import { getPadding } from '../common/getPadding.js';
import { extractTableRows } from '../common/extractTableRows.js';
import { resolveSize } from '../common/resolveSize.js';
import { measureTableCell } from '../measure/measureTableCell.js';
import { setFlowEnd } from '../common/pageFlow.js';
import { renderTableCell } from './renderTableCell.js';
/**
 * Renders a complete table with headers, body rows, and footers.
 * Implements sophisticated table layout with:
 * - Automatic page breaks when table content exceeds available space
 * - Header repetition on new pages
 * - THead, TBody, and TFoot support
 * - Column width calculation and management
 * - Row and cell height measurement
 * - Background and border styling
 *
 * Page break behavior:
 * - Headers re-render on each new page
 * - Footers appear at page bottom
 * - Body rows break across pages automatically
 * - Table styling applied across all pages
 *
 * @async
 * @function
 * @param {PDFKit.PDFDocument} doc - The PDFKit document to render to
 * @param {NodeElement} node - The Table element
 * @param {LayoutBox} box - The layout space for the table
 * @returns {Promise<number>} The total height used by the table
 *
 * @example
 * const height = await renderTable(doc, tableNode, { x: 10, y: 50, width: 550, height: 700 });
 */
export async function renderTable(doc, node, box) {
    const padding = getPadding(node.props);
    const innerWidth = box.width - padding.left - padding.right;
    const innerBox = {
        x: box.x + padding.left,
        y: box.y + padding.top,
        width: innerWidth,
        height: box.height - padding.top - padding.bottom,
    };
    const rows = extractTableRows(node);
    let columnWidths = [];
    if (typeof node.props.ColumnWidths == 'string') {
        columnWidths = node.props.ColumnWidths.split(/[,;]/).map((s) => resolveSize(s, innerWidth) ?? 0);
    }
    else {
        columnWidths =
            node.props.ColumnWidths || calculateTableColumnWidths(doc, rows, innerWidth);
    }
    const pageBottom = doc.page.height - doc.page.margins.bottom;
    let cursorY = innerBox.y;
    const head = node.children.find((c) => typeof c !== 'string' && c.type === 'THead');
    const foot = node.children.find((c) => typeof c !== 'string' && c.type === 'TFoot');
    let headerRows = [];
    if (head) {
        headerRows = head.children.filter((c) => typeof c !== 'string' && c.type === 'TRow');
    }
    let footerRows = [];
    if (foot) {
        footerRows = foot.children.filter((c) => typeof c !== 'string' && c.type === 'TRow');
    }
    const bodyRows = rows.filter((r) => (!head || !head.children.includes(r)) && (!foot || !foot.children.includes(r)));
    const getRowHeight = async (row) => {
        const cells = row.children.filter((c) => typeof c !== 'string');
        let rowHeight = 0;
        for (let i = 0; i < cells.length; i++) {
            const cell = cells[i];
            const width = columnWidths[i];
            const measuredHeight = await measureTableCell(doc, cell, {
                x: 0,
                y: 0,
                width,
                height: 99999,
            });
            rowHeight = Math.max(rowHeight, measuredHeight);
        }
        return rowHeight;
    };
    const renderRow = async (row, startY, section) => {
        const cells = row.children.filter((c) => typeof c !== 'string');
        const rowHeight = await getRowHeight(row);
        // aplica background/border
        // do THead/TFoot
        if (section) {
            applyBoxStyle(doc, section, {
                x: innerBox.x,
                y: startY,
                width: innerBox.width,
                height: rowHeight,
            });
        }
        let cursorX = innerBox.x;
        for (let i = 0; i < cells.length; i++) {
            await renderTableCell(doc, cells[i], {
                x: cursorX,
                y: startY,
                width: columnWidths[i],
                height: rowHeight,
            });
            cursorX += columnWidths[i];
        }
        return startY + rowHeight;
    };
    const renderHeaders = async () => {
        let headerCursorY = cursorY;
        for (const headerRow of headerRows) {
            const rowHeight = await getRowHeight(headerRow);
            if (headerCursorY + rowHeight > pageBottom && node.props.AutoPageBreak != false) {
                doc.addPage();
                headerCursorY = doc.page.margins.top;
            }
            headerCursorY = await renderRow(headerRow, headerCursorY, head);
        }
        return headerCursorY;
    };
    if (headerRows.length > 0) {
        cursorY = await renderHeaders();
    }
    let tableStartY = innerBox.y;
    /** Moves to a new page when `rowHeight` does not fit: closes the box of this page and repeats the header. */
    const breakPageFor = async (rowHeight) => {
        if (cursorY + rowHeight > pageBottom && node.props.AutoPageBreak != false) {
            const tableHeight = cursorY - tableStartY;
            applyBoxStyle(doc, node, {
                x: box.x,
                y: tableStartY - padding.top,
                width: box.width,
                height: tableHeight + padding.top + padding.bottom,
            });
            doc.addPage();
            cursorY = doc.page.margins.top;
            tableStartY = cursorY;
            if (headerRows.length > 0) {
                cursorY = await renderHeaders();
            }
        }
    };
    for (const row of bodyRows) {
        await breakPageFor(await getRowHeight(row));
        cursorY = await renderRow(row, cursorY);
    }
    // render footer
    for (const footerRow of footerRows) {
        await breakPageFor(await getRowHeight(footerRow));
        cursorY = await renderRow(footerRow, cursorY, foot);
    }
    const finalTableHeight = cursorY - tableStartY;
    // Tells the parent where the table ended (it may be on a later page than where it started).
    setFlowEnd(doc, cursorY + padding.bottom);
    applyBoxStyle(doc, node, {
        x: box.x,
        y: tableStartY - padding.top,
        width: box.width,
        height: finalTableHeight + padding.top + padding.bottom,
    });
    return finalTableHeight + padding.top + padding.bottom;
}
