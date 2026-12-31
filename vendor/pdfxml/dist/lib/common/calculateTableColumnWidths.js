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
/**
 * Calculates column widths for a table based on explicit widths and flexible fills.
 * Implements a two-pass algorithm:
 * 1. Collect fixed width and Fill property constraints
 * 2. Distribute remaining width proportionally among flexible columns
 *
 * Algorithm:
 * - Fixed-width columns retain their specified widths
 * - Flexible columns (no Width specified) share remaining space proportionally by Fill value
 * - Fill property defaults to 1 and controls proportion of flexible space
 *
 * @function
 * @param {PDFKit.PDFDocument} doc - The PDFKit document (for width calculations)
 * @param {NodeElement[]} rows - Array of table rows to analyze
 * @param {number} tableWidth - Total available table width
 * @returns {number[]} Array of calculated column widths
 *
 * @example
 * const widths = calculateTableColumnWidths(doc, rows, 400);
 * // Returns: [100, 150, 150] for a 400pt wide table
 */
export function calculateTableColumnWidths(doc, rows, tableWidth) {
    const columnCount = Math.max(...rows.map((r) => r.children.filter((c) => typeof c !== 'string').length));
    const widths = new Array(columnCount).fill(0);
    const fills = new Array(columnCount).fill(1);
    // Primeiro pass:
    // pega Width fixa e Fill
    for (const row of rows) {
        const cells = row.children.filter((c) => typeof c !== 'string');
        cells.forEach((cell, index) => {
            if (cell.props.Width) {
                widths[index] = Math.max(widths[index], cell.props.Width);
            }
            fills[index] = cell.props.Fill || fills[index];
        });
    }
    const fixedWidth = widths.reduce((a, b) => a + b, 0);
    const flexibleColumns = widths.map((w, i) => ({
        index: i,
        fill: fills[i],
        flexible: w === 0,
    }));
    const totalFill = flexibleColumns.filter((c) => c.flexible).reduce((acc, c) => acc + c.fill, 0);
    const remainingWidth = tableWidth - fixedWidth;
    for (const column of flexibleColumns) {
        if (!column.flexible) {
            continue;
        }
        widths[column.index] = remainingWidth * (column.fill / totalFill);
    }
    return widths;
}
