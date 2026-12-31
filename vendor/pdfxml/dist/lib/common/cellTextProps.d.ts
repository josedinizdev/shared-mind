import { BaseProps } from '../types/index.js';
/**
 * Text properties a table cell hands down to the text it contains.
 *
 * The cell already draws its own box (background, border) and applies its own padding and width, so the text must
 * not draw or pad again: that produced a second border inside every cell and doubled the padding.
 *
 * @param props - The cell properties
 * @returns A copy of the properties without box, size and spacing values
 */
export declare function cellTextProps(props: BaseProps): BaseProps;
//# sourceMappingURL=cellTextProps.d.ts.map