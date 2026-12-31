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
import { getPadding } from '../common/getPadding.js';
import { resolveSize } from '../common/resolveSize.js';
/**
 * Measures the height required for an image element.
 * Extracts base64-encoded image data and calculates dimensions.
 * If height is not specified, uses width as height (square aspect ratio).
 *
 * @async
 * @function
 * @param {NodeElement} node - The Image element
 * @param {LayoutBox} box - The available layout space
 * @returns {Promise<number>} The required height for the image plus padding
 *
 * @example
 * const height = await measureImage(imageNode, { x: 0, y: 0, width: 400, height: 600 });
 */
export async function measureImage(node, box) {
    const padding = getPadding(node.props);
    const source = node.props.Source;
    if (!source) {
        return 0;
    }
    const width = node.props.Width?.toString().includes('%')
        ? box.width
        : (resolveSize(node.props.Width, box.width) ?? box.width);
    const height = resolveSize(node.props.Height, box.height) ?? width;
    return height + padding.top + padding.bottom;
}
