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
 * Parses SVG dimensions from SVG string content.
 * Attempts to extract size information in this priority order:
 * 1. viewBox attribute (preferred for vector graphics)
 * 2. width and height attributes
 * 3. Default 100x100 if no dimensions found
 *
 * viewBox format: "x y width height"
 *
 * @function
 * @param {string} svg - The SVG string content to parse
 * @returns {Object} Object with extracted dimensions
 * @returns {number} return.width - The SVG width
 * @returns {number} return.height - The SVG height
 *
 * @example
 * getSvgSize('<svg viewBox="0 0 200 150">...</svg>');
 * // Returns: { width: 200, height: 150 }
 *
 * getSvgSize('<svg width="300" height="400">...</svg>');
 * // Returns: { width: 300, height: 400 }
 */
export function getSvgSize(svg) {
    const match = svg.match(/viewBox=["']\s*([\d.-]+)[\s,]+([\d.-]+)[\s,]+([\d.-]+)[\s,]+([\d.-]+)\s*["']/i);
    if (match) {
        return {
            width: Number(match[3]),
            height: Number(match[4]),
        };
    }
    const widthMatch = svg.match(/\swidth=["']([\d.]+)/i);
    const heightMatch = svg.match(/\sheight=["']([\d.]+)/i);
    return {
        width: widthMatch ? Number(widthMatch[1]) : 100,
        height: heightMatch ? Number(heightMatch[1]) : 100,
    };
}
