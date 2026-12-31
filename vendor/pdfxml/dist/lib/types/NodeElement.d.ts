import { BaseProps } from './BaseProps.js';
/**
 * Represents a single node in the document tree structure.
 * Each node corresponds to an XML element and contains type information, styling properties, and child elements.
 * Forms the tree structure used for layout calculation and rendering.
 * @interface
 */
export interface NodeElement {
    type: string;
    props: BaseProps;
    children: Array<NodeElement | string>;
}
//# sourceMappingURL=NodeElement.d.ts.map