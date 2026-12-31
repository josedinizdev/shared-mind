import type { ResourcePolicy } from '../common/resources.js';
import { MarginOptions } from './MarginOptions.js';
import { PaperFormat } from './PaperFormat.js';
/**
 * Configuration options for PDF generation.
 * Allows customization of page size, orientation, and margins.
 * @interface
 */
export interface PdfOptions {
    Format?: `${PaperFormat}`;
    Landscape?: boolean;
    MarginOptions?: MarginOptions;
    Width?: number | string;
    /** Altura da página. `'auto'` (com `Width`) ajusta a altura ao conteúdo: cupons e etiquetas contínuas. */
    Height?: number | string;
    Heading?: {
        Height?: number | string;
        Xml: string;
    };
    Footer?: {
        Height?: number | string;
        Xml: string;
    };
    /**
     * Where `Image` and `Svg` may load their `Source` from (local files, remote URLs, size and time limits).
     * Everything is allowed by default; restrict it when the XML comes from an untrusted source.
     */
    Resources?: ResourcePolicy;
    /** Numeração de páginas desenhada em todas as páginas, dentro da margem (ex.: "Folha 1/3"). */
    PageIndicator?: {
        /** Texto com `{page}` (página atual) e `{pages}` (total). Padrão: "Página {page} de {pages}". */
        Format?: string;
        /** Padrão: 'bottom-center'. */
        Position?: 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';
        FontSize?: number;
        FontFamily?: string;
    };
}
//# sourceMappingURL=PdfOptions.d.ts.map