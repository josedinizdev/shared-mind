/**
 * Represents a rectangular area in the PDF document with position and size information.
 * Used throughout the rendering and measuring process to define the boundaries and layout of elements.
 * @interface
 * @property {number} x - The x-coordinate (horizontal position) of the box
 * @property {number} y - The y-coordinate (vertical position) of the box
 * @property {number} width - The width of the box
 * @property {number} height - The height of the box
 */
export interface LayoutBox {
    x: number;
    y: number;
    width: number;
    height: number;
}
//# sourceMappingURL=LayoutBox.d.ts.map