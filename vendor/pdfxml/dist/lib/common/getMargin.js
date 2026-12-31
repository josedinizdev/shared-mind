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
import { cmToPt } from './cmToPt.js';
/**
 * Extracts and converts margin values from element properties.
 * Processes individual margin properties (MarginTop, MarginRight, etc.) and converts them to PDF points.
 * Returns an object with all four margin sides normalized to points.
 *
 * @function
 * @param {BaseProps} props - The element properties containing margin values
 * @returns {Object} Object with margin values in points
 * @returns {number} return.top - Top margin in points
 * @returns {number} return.right - Right margin in points
 * @returns {number} return.bottom - Bottom margin in points
 * @returns {number} return.left - Left margin in points
 *
 * @example
 * const margin = getMargin({ MarginTop: '1cm', MarginLeft: '0.5cm' });
 * // Returns: { top: 28.3465, right: 0, bottom: 0, left: 14.1732 }
 */
export function getMargin(props) {
    return {
        top: cmToPt(props.MarginTop ?? 0),
        right: cmToPt(props.MarginRight ?? 0),
        bottom: cmToPt(props.MarginBottom ?? 0),
        left: cmToPt(props.MarginLeft ?? 0),
    };
}
