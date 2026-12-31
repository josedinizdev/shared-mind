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
const doubleRoundLimit = 1e16;
const roundPower10Double = [
    1, 1e1, 1e2, 1e3, 1e4, 1e5, 1e6, 1e7, 1e8, 1e9, 1e10, 1e11, 1e12, 1e13, 1e14, 1e15,
];
/**
 * Rounds a number following ABNT NBR 5891 (the rule used in Brazilian fiscal and technical documents): digits below 5
 * round down, above 5 round up, and an exact 5 rounds to the nearest even digit when it is followed by nothing.
 *
 * @param value - Number to round
 * @param decimalPlaces - How many decimal places to keep
 * @returns The rounded number (`0` for `NaN` and infinities)
 */
export function abnt(value, decimalPlaces) {
    if (!Number.isFinite(value) || Number.isNaN(value)) {
        return 0;
    }
    else if (Math.abs(value) < doubleRoundLimit) {
        let isNegative = value < 0;
        value = Math.abs(value);
        let power10 = roundPower10Double[decimalPlaces];
        value *= power10;
        let decimal = splitNumber(value)[1];
        value = splitNumber(value)[0];
        if (value % 2 != 0 && Math.abs(decimal) * 1000 == 500)
            value += applyFix(decimal);
        else if (Math.abs(decimal) > 0.5) {
            value += applyFix(decimal);
        }
        value /= power10;
        if (isNegative) {
            value *= -1;
        }
    }
    return value;
}
/** Sign of a number: `-1`, `0` or `1`. */
export function applyFix(value) {
    if (value < 0)
        return -1;
    else if (value > 0)
        return 1;
    else
        return 0;
}
/** Splits a number into its integer part and its fractional part: `[3, 0.5]` for `3.5`. */
export function splitNumber(value) {
    return [Math.floor(value / 1), value % 1];
}
