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
import { abnt } from './abnt.js';
import { cmToPt } from './cmToPt.js';
/**
 * Resolves a size value that can be in multiple formats into a numeric pixel value.
 * Handles percentage values, CSS units, or plain numbers.
 *
 * Value formats supported:
 * - Numbers: Returned as-is (already in points)
 * - Percentages: '50%' calculates relative to parentSize
 * - CSS units: Converted via cmToPt() function
 * - undefined/null: Returns undefined
 *
 * @function
 * @param {number|string|undefined} value - The size value to resolve
 * @param {number} parentSize - The parent container size (used for percentage calculations)
 * @returns {number|undefined} The resolved size in points, or undefined if value is null/undefined
 *
 * @example
 * resolveSize('50%', 200);  // Returns 100
 * resolveSize('1cm', 100);  // Returns 28.3465
 * resolveSize(100, 200);    // Returns 100
 * resolveSize(undefined, 200); // Returns undefined
 */
export function resolveSize(value, parentSize) {
    if (value == null) {
        return undefined;
    }
    if (typeof value === 'number') {
        return value;
    }
    if (typeof value === 'string') {
        const trimmed = value.trim();
        if (trimmed.endsWith('%')) {
            return abnt((parentSize * parseFloat(trimmed)) / 100, 3);
        }
        else {
            return cmToPt(trimmed);
        }
    }
    return undefined;
}
