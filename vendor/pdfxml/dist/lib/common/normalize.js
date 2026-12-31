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
 * Attributes that are always text. Turning them into numbers would corrupt them: `Value="0012345"` would lose its
 * leading zeros and a 44-digit NF-e access key would be rounded to a float.
 */
const TEXT_ATTRIBUTES = new Set([
    'Value',
    'Source',
    'Link',
    'Type',
    'FontFamily',
    'Title',
    'Author',
    'Subject',
    'Keywords',
    'Creator',
    'Producer',
]);
/** Plain decimal numbers only: `10`, `-2`, `0.5`. Not `1e3`, `0x10`, ` ` or `` (which `Number()` would accept). */
const DECIMAL = /^-?\d+(\.\d+)?$/;
/**
 * Converts a raw XML attribute value into the type the renderer expects.
 *
 * @param key - Attribute name
 * @param value - Raw attribute value
 * @returns `true`/`false` for the literals, a number for plain decimals (except text attributes), else the string
 */
function coerceAttribute(key, value) {
    if (value === 'true')
        return true;
    if (value === 'false')
        return false;
    if (typeof value !== 'string' || TEXT_ATTRIBUTES.has(key))
        return value;
    return DECIMAL.test(value) ? Number(value) : value;
}
/**
 * Converts a parsed XML structure into a normalized NodeElement tree.
 * Transforms the raw parsed XML data into a structured tree format with proper type information
 * and inherited properties (FontFamily, FontSize, etc.).
 *
 * This function performs these key operations:
 * - Extracts element type and attributes from raw parsed data
 * - Converts attribute values to appropriate types (boolean, number, string)
 * - Inherits styling properties from parent elements
 * - Recursively processes child elements
 * - Handles both element and text nodes
 *
 * @function
 * @param {any[]} nodes - Array containing the raw parsed XML node(s)
 * @param {Partial<BaseProps>} [inheritedProps={}] - Properties inherited from parent element
 * @returns {NodeElement} The normalized node element with proper structure
 *
 * @example
 * const parsed = xmlParser.parse('<Text FontSize="14">Hello</Text>');
 * const normalized = normalize(parsed);
 */
export function normalize(nodes, inheritedProps = {}) {
    const node = nodes[0];
    const type = Object.keys(node).find((k) => k !== ':@');
    const raw = node[type];
    const props = {
        FontFamily: inheritedProps.FontFamily,
        FontSize: inheritedProps.FontSize,
        AutoPageBreak: inheritedProps.AutoPageBreak,
        LineHeight: inheritedProps.LineHeight,
        NoLineBreak: inheritedProps.NoLineBreak,
    };
    if (node[':@']) {
        for (const [key, value] of Object.entries(node[':@'])) {
            props[key] = coerceAttribute(key, value);
        }
    }
    // A FontSize that came from a parent (not written on this element) must not override the size a TextType implies.
    props.FontSizeInherited = inheritedProps.FontSize !== undefined && !(node[':@'] && 'FontSize' in node[':@']);
    const nextInheritedProps = {
        FontFamily: props.FontFamily,
        AutoPageBreak: props.AutoPageBreak,
        FontSize: props.FontSize,
        NoLineBreak: props.NoLineBreak,
    };
    const children = [];
    for (const item of raw || []) {
        const key = Object.keys(item)[0];
        if (key === '#text') {
            const value = String(item['#text'] ?? '').trim();
            if (value) {
                children.push(value);
            }
            continue;
        }
        children.push(normalize([item], nextInheritedProps));
    }
    return {
        type,
        props,
        children,
    };
}
