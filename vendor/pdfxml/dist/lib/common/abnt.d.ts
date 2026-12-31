/**
 * Rounds a number following ABNT NBR 5891 (the rule used in Brazilian fiscal and technical documents): digits below 5
 * round down, above 5 round up, and an exact 5 rounds to the nearest even digit when it is followed by nothing.
 *
 * @param value - Number to round
 * @param decimalPlaces - How many decimal places to keep
 * @returns The rounded number (`0` for `NaN` and infinities)
 */
export declare function abnt(value: number, decimalPlaces: number): number;
/** Sign of a number: `-1`, `0` or `1`. */
export declare function applyFix(value: number): 0 | 1 | -1;
/** Splits a number into its integer part and its fractional part: `[3, 0.5]` for `3.5`. */
export declare function splitNumber(value: number): number[];
//# sourceMappingURL=abnt.d.ts.map