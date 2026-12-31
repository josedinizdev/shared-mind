import { BaseProps, NodeElement } from '../types/index.js';
/**
 * Converts a parsed XML structure into a normalized NodeElement tree.
 * Transforms the raw parsed XML data into a structured tree format with proper type information
 * and inherited properties (FontFamily, FontSize, etc.).
 *
 * This function performs these key operations:
 * - Extracts element type and attributes from raw parsed data
 * - Converts attribute values to appropriate types (boolean, number, string)
 * - Inherits styling properties from parent elements
 * - Recursively processes child elements
 * - Handles both element and text nodes
 *
 * @function
 * @param {any[]} nodes - Array containing the raw parsed XML node(s)
 * @param {Partial<BaseProps>} [inheritedProps={}] - Properties inherited from parent element
 * @returns {NodeElement} The normalized node element with proper structure
 *
 * @example
 * const parsed = xmlParser.parse('<Text FontSize="14">Hello</Text>');
 * const normalized = normalize(parsed);
 */
export declare function normalize(nodes: any[], inheritedProps?: Partial<BaseProps>): NodeElement;
//# sourceMappingURL=normalize.d.ts.map