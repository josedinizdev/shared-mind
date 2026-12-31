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
 * Prepares text content by joining text children and applying text transformations.
 * Supports uppercase, lowercase, and capitalize text transformations.
 *
 * @function
 * @param {NodeElement} node - The element containing text content to prepare
 * @returns {string} The prepared and transformed text
 *
 * @example
 * const node = {
 *   props: { TextTransform: 'uppercase' },
 *   children: ['hello', ' ', 'world']
 * };
 * prepareText(node); // Returns 'HELLO WORLD'
 */
export function prepareText(node) {
    let text = node.children.filter((c) => typeof c === 'string').join(' ');
    switch (node.props.TextTransform) {
        case 'uppercase':
            text = text.toUpperCase();
            break;
        case 'lowercase':
            text = text.toLowerCase();
            break;
        case 'capitalize':
            text = text.replace(/\b\w/g, (l) => l.toUpperCase());
            break;
    }
    return text;
}
