import { FlexAlign } from './FlexAlign.js';
import { HorizontalTextAlignment } from './HorizontalTextAlignment.js';
import { LineBreakMode } from './LineBreakMode.js';
import { TextTransform } from './TextTransform.js';
import { TextType } from './TextType.js';
import { VerticalTextAlignment } from './VerticalTextAlignment.js';
/**
 * Core properties interface that defines all available styling and layout options.
 * This interface combines flexbox layout properties, sizing, positioning, text styling, and visual properties.
 * All properties are optional and can be inherited from parent elements.
 * @interface
 */
export interface BaseProps {
    AlignItems?: FlexAlign;
    JustifyContent?: FlexAlign;
    Fill?: number;
    Editable?: boolean;
    Name?: string;
    Position?: 'relative' | 'absolute';
    Wrap?: boolean;
    AlignSelf?: FlexAlign;
    Basis?: number;
    Grow?: number;
    Shrink?: number;
    FillWidth?: boolean;
    FillHeight?: boolean;
    Width?: number;
    Height?: number;
    X?: number;
    Y?: number;
    Padding?: number;
    Gap?: number;
    CharacterSpacing?: number;
    AutoPageBreak?: boolean;
    FontFamily?: string;
    FontSize?: number;
    Source?: string;
    NoLineBreak?: boolean;
    HorizontalTextAlignment?: HorizontalTextAlignment;
    VerticalTextAlignment?: VerticalTextAlignment;
    LineBreakMode?: LineBreakMode;
    LineHeight?: number;
    MaxLines?: number;
    TextColor?: string;
    TextTransform?: TextTransform;
    TextType?: TextType;
    BackgroundColor?: string;
    BorderColor?: string;
    BorderWidth?: number;
    BorderRadius?: number;
    /** Estilo da linha de um Row/Column vazio (separador): contínua, tracejada ou pontilhada. */
    /** Internal: true when FontSize was inherited from a parent instead of being set on this element. */
    FontSizeInherited?: boolean;
    /** QRCode: error correction level, `L`, `M` (default), `Q` or `H`. */
    ErrorCorrection?: 'L' | 'M' | 'Q' | 'H';
    BorderStyle?: 'solid' | 'dashed' | 'dotted';
    ColumnWidths?: number[] | string;
    PaddingTop?: number;
    PaddingRight?: number;
    PaddingBottom?: number;
    PaddingLeft?: number;
    MarginTop?: number;
    MarginRight?: number;
    MarginBottom?: number;
    MarginLeft?: number;
    Value?: string;
    ImageFit?: 'cover' | 'none' | 'stretch' | 'fit';
    Type?: string;
    Link?: string;
    TextDecoration?: string;
}
//# sourceMappingURL=BaseProps.d.ts.map