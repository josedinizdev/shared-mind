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
 * Extracts all TRow elements from a table structure.
 * Handles different table organization patterns:
 * - Direct TRow children
 * - TRow elements nested within THead, TBody, or TFoot sections
 *
 * @function
 * @param {NodeElement} node - The table node containing rows
 * @returns {NodeElement[]} Array of all extracted TRow elements
 *
 * @example
 * const rows = extractTableRows(tableNode);
 * // Returns all TRow elements regardless of nesting level
 */
export function extractTableRows(node) {
    const rows = [];
    for (const child of node.children) {
        if (typeof child === 'string') {
            continue;
        }
        if (child.type === 'TRow') {
            rows.push(child);
        }
        if (child.type === 'THead' || child.type === 'TBody' || child.type === 'TFoot') {
            for (const nested of child.children) {
                if (typeof nested !== 'string' && nested.type === 'TRow') {
                    rows.push(nested);
                }
            }
        }
    }
    return rows;
}
