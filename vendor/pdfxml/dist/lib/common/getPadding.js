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
 * Extracts and converts padding values from element properties.
 * Processes individual padding properties with support for unified padding or specific sides.
 * If Padding is set, it's used as default for all sides, overridden by specific properties.
 *
 * @function
 * @param {BaseProps} props - The element properties containing padding values
 * @returns {Object} Object with padding values in points
 * @returns {number} return.top - Top padding in points
 * @returns {number} return.right - Right padding in points
 * @returns {number} return.bottom - Bottom padding in points
 * @returns {number} return.left - Left padding in points
 *
 * @example
 * const padding = getPadding({ Padding: '10', PaddingTop: '20' });
 * // Returns: { top: 20, right: 10, bottom: 10, left: 10 }
 */
export function getPadding(props) {
    const padding = props.Padding || 0;
    return {
        top: cmToPt(props.PaddingTop ?? padding),
        right: cmToPt(props.PaddingRight ?? padding),
        bottom: cmToPt(props.PaddingBottom ?? padding),
        left: cmToPt(props.PaddingLeft ?? padding),
    };
}
