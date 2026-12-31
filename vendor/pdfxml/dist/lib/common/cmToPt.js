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
import { CM_PER_IN, MM_PER_IN, PT_PER_IN } from '../constants.js';
import { abnt } from './abnt.js';
/**
 * Converts CSS/XML length values to PDF points.
 * Supports multiple unit types: centimeters, millimeters, inches, pixels, and plain numbers.
 * PDF points (pt): 1 point = 1/72 inch = 0.0352778 cm
 *
 * Supported unit formats:
 * - 'cm': Centimeters (e.g., '1cm' ≈ 28.35 pt)
 * - 'mm': Millimeters (e.g., '10mm' ≈ 28.35 pt)
 * - 'in': Inches (e.g., '1in' = 72 pt)
 * - plain number: Already in points or treated as points
 *
 * @function
 * @param {string|number} value - The length value to convert
 * @returns {number} The converted value in PDF points
 *
 * @example
 * cmToPt('1cm');     // Returns 28.3465
 * cmToPt('10mm');    // Returns 28.346456692913385
 * cmToPt('1in');     // Returns 72
 * cmToPt(72);        // Returns 72
 */
export function cmToPt(value) {
    if (typeof value == 'number')
        return value;
    if (value.endsWith('cm')) {
        return abnt((parseFloat(value) * PT_PER_IN) / CM_PER_IN, 3);
    }
    if (value.endsWith('mm')) {
        return abnt((parseFloat(value) * PT_PER_IN) / MM_PER_IN, 3);
    }
    if (value.endsWith('in')) {
        return abnt(parseFloat(value) * PT_PER_IN, 3);
    }
    return Number(value);
}
