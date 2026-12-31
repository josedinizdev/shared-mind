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
 * Measures the height required for an SVG element.
 * Returns the specified height or defaults to 100 points.
 * Includes padding in the total height calculation.
 *
 * @function
 * @param {NodeElement} node - The SVG element
 * @param {LayoutBox} box - The available layout space
 * @returns {number} The required height including padding
 *
 * @example
 * const height = measureSvg(svgNode, { x: 0, y: 0, width: 400, height: 600 });
 */
export function measureSvg(node, box) {
    const padding = getPadding(node.props);
    const height = resolveSize(node.props.Height, box.height) ?? resolveSize(node.props.Width, box.width) ?? box.width;
    return height + padding.top + padding.bottom;
}
